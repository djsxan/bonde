// PRINCIPAL: tela, câmera, controles (toque, teclado e controle) e painel
import { simples } from './real.js';
import { T } from './geo.js';
import { P, ZONAS, PASSO, PISTAS, carregar, adiante, pisoEm } from './pista.js';
import { criarCenario, ambiente } from './cenario.js';
import { MODELOS, FAROL } from './carro.js';
import { criarLente } from './luz.js';
import { Corrida, TIMES } from './corrida.js';
import * as som from './som.js';
import { Rede } from './rede.js';
const $ = i => document.getElementById(i), cl = (v, a, b) => v < a ? a : v > b ? b : v, V = T.Vector3;
const toque = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const guarda = { ler() { try { return JSON.parse(localStorage.getItem('bonde')) || {}; } catch { return {}; } }, por(o) { try { localStorage.setItem('bonde', JSON.stringify({ ...this.ler(), ...o })); } catch { } } };
let salvo = guarda.ler(), sel = cl(salvo.carro | 0, 0, MODELOS.length - 1), pista = cl(salvo.pista | 0, 0, 6), ajuda = salvo.aj2 ?? 1, modoT = salvo.modoT | 0; const achados = new Set(salvo.achados || []); let nivel = cl(salvo.nivel ?? 0, 0, 2), pausa = false;
document.body.classList.toggle('toque', toque);
await Promise.race([Promise.all([document.fonts.load('40px Bungee'), document.fonts.load('40px Anton')]), new Promise(r => setTimeout(r, 2500))]).catch(() => { });
await new Promise(r => setTimeout(r, 30));
const rend = new T.WebGLRenderer({ canvas: $('tela'), antialias: !toque, powerPreference: 'high-performance' }), cena = new T.Scene(), cam = new T.PerspectiveCamera(65, 1, .25, 3200); rend.toneMapping = T.ACESFilmicToneMapping; rend.toneMappingExposure = 1.18; rend.shadowMap.enabled = true; rend.shadowMap.type = T.PCFSoftShadowMap;
let esc = Math.min(devicePixelRatio || 1, toque ? 1.5 : 1.75); const escMax = esc;
const medir = () => { const w = innerWidth, h = innerHeight; rend.setPixelRatio(esc); rend.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (corrida) corrida.pt.mat.uniforms.esc.value = h * esc * .8; };
const tempo = s => `${s / 60 | 0}:${(s % 60).toFixed(1).padStart(4, '0').replace('.', ',')}`;
let novos = 0, avT = 0, coT = 0, znT = 0;
const ui = {
  aviso(t) { $('aviso').textContent = t; $('aviso').classList.add('on'); avT = 1.7; },
  conta(t) { $('conta').textContent = t; $('conta').classList.remove('on'); void $('conta').offsetWidth; $('conta').classList.add('on'); coT = .95; },
  zona(z) { $('zn').textContent = ZONAS[z].nome; $('zf').textContent = ZONAS[z].nome + ': ' + ZONAS[z].frase; $('zona').classList.add('on'); znT = 2; },
  atalho(r) { const n = achados.has(r.nome); ui.aviso((n ? 'Atalho: ' : 'Atalho descoberto: ') + r.nome); if (!n) { achados.add(r.nome); guarda.por({ achados: [...achados] }); novos++; } },
  fim(r, c) {
    $('denovo').textContent = !rede ? 'De novo' : rede.host ? 'Correr de novo' : 'Voltar à sala'; $('trocar').textContent = rede ? 'Voltar à sala' : 'Voltar ao início'; $('denovo').hidden = !!rede && !rede.host;
    const ch = 'melhor' + pista + 'd', m = salvo[ch]; if (!m || r.t < m) { salvo[ch] = r.t; guarda.por({ [ch]: r.t }); } $('rt').textContent = ['Dono da rua', 'Faltou um palmo', 'Subiu no pódio', 'Chegou inteiro?', 'Chegou, tá valendo', 'O baile é que importa'][r.pos - 1]; $('rp').textContent = `${r.pos}º`;
    $('rl').replaceChildren(...[['Tempo', tempo(r.t)], ['Melhor tempo', tempo(salvo[ch])], ['Atalhos novos', novos], ['Peças perdidas', r.perdeu], ['Rodas no fim', `${r.rodas} de 4`], ['Maior voo', r.voo ? `${r.voo.toFixed(1).replace('.', ',')} s` : 'nenhum']].flatMap(([a, b]) => { const x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = a; y.textContent = b; return [x, y]; }));
    setTimeout(() => { if (corrida.estado === 'fim') tela('fim'); }, 2600);
  },
};
const leve = toque || (navigator.hardwareConcurrency || 4) <= 4;
const envs = ambiente(rend); let cenario, corrida, qual = salvo.qual ?? (toque ? 1 : 2), sombras = qual > 0 ? 1 : 0; const lente = criarLente(rend), GQ = ['leve', 'médio', 'alto'], qualidade = q => { qual = q; simples(q === 0); sombras = q ? 1 : 0; if (cenario) { cenario.sol.castShadow = !!sombras; cenario.postes(q > 0); } }, holofote = new T.SpotLight('#ffe6be', 0, 70, .5, 1, 1.3); cena.add(holofote, holofote.target); holofote.visible = qual === 2; const luzSombra = () => { const s = cenario.sol, r = leve ? 38 : 56; s.castShadow = !!sombras; cenario.postes(qual > 0); s.shadow.mapSize.setScalar(leve ? 1536 : 3072); s.shadow.radius = 2.2; Object.assign(s.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 5, far: 260 }); s.shadow.camera.updateProjectionMatrix(); s.shadow.bias = -.0012; s.shadow.normalBias = .08; };
function abrir(k) { pista = k; guarda.por({ pista }); if (corrida) { corrida.livrar(); cenario.livrar(); } carregar(k); cenario = criarCenario(cena, leve, envs); corrida = new Corrida(cena, cenario, ui, leve); corrida.ajuda = ajuda; luzSombra(); medir(); tracar(); }
addEventListener('resize', medir);
function tela(t) { document.body.dataset.tela = t; soltar(); }
// ---------- menu ----------
const pinos = (id, v) => { $(id).innerHTML = [1, 2, 3, 4, 5, 6].map(k => `<b class="${k <= Math.round(cl(v, .1, 1) * 6) ? 'on' : ''}"></b>`).join(''); };
function escolher(k) { sel = (k + MODELOS.length) % MODELOS.length; const m = MODELOS[sel]; $('cn').textContent = m.nome; $('cd').textContent = m.desc; pinos('bv', (m.vmax - 44.8) / 8.1); pinos('ba', (m.acel - 4.6) / 2.8); pinos('bu', (m.curva - .86) / .2); pinos('bc', m.casca / 1.6); guarda.por({ carro: sel }); corrida.vitrine(sel); }
function dif(n) { nivel = n; guarda.por({ nivel }); document.querySelectorAll('#niv button').forEach((b, i) => b.setAttribute('aria-pressed', i === n)); }
$('ant').onclick = () => { som.efeito('papel'); escolher(sel - 1); }; $('prox').onclick = () => { som.efeito('papel'); escolher(sel + 1); }; document.querySelectorAll('#niv button').forEach((b, i) => b.onclick = () => dif(i));
function correr() { if (rede) { rede.host ? rede.largar(pista, nivel) : verSala(); return; } som.ligar(); pausa = false; novos = 0; corrida.comecar(sel, nivel); camP.set(0, 0, 0); tela('jogo'); }
const sair = () => { if (rede) { if (rede.host) rede.correndo = false; verSala(); return; } menu(); }, menu = () => { pausa = false; som.pausar(false); escolher(sel); mapa(); tela('menu'); };
$('correr').onclick = correr; $('denovo').onclick = correr; $('trocar').onclick = $('sair').onclick = sair;
const pausar = v => { if (document.body.dataset.tela !== 'jogo' && document.body.dataset.tela !== 'pausa') return; pausa = v && !rede; if (!rede) som.pausar(v); tela(v ? 'pausa' : 'jogo'); };
$('bp').onclick = () => pausar(true); $('volta').onclick = () => pausar(false); $('recomeca').onclick = () => { som.pausar(false); correr(); };
const mudo = () => { som.calar(!som.mudo); $('bs').setAttribute('aria-pressed', som.mudo); }; $('bs').onclick = mudo;
// ---------- com amigos ----------
// dentro do Claude a página não pode falar com outros aparelhos, então o botão só aparece no site do jogo
let rede = null, esperaT = 0; const podeRede = !/claude/i.test(location.hostname) && window.top === window; $('amigos').hidden = !podeRede; $('snome').value = salvo.nome || '';
const erroSala = t => { $('serr').textContent = t || ''; };
function verSala() { pausa = false; som.pausar(false); if (corrida.estado !== 'menu') escolher(sel); erroSala(''); pintaSala(); tela('sala'); }
function pintaSala() { const d = !!rede?.vivo; $('sfora').hidden = d; $('sdent').hidden = !d; $('sfora').style.display = d ? 'none' : 'grid'; $('sdent').style.display = d ? 'grid' : 'none'; $('ssai').textContent = d ? 'Sair da sala' : 'Voltar ao início'; if (!d) return; $('scod').textContent = rede.codigo; $('slis').replaceChildren(...rede.jogs.map(j => { const l = document.createElement('li'), a = document.createElement('span'), b = document.createElement('small'); a.textContent = j.nome + (j.id === rede.id ? ' (você)' : ''); const t = rede.equipe ? TIMES[j.time | 0] : null; b.textContent = MODELOS[j.carro]?.nome || ''; l.append(a, b); if (t) { l.style.borderLeft = `6px solid ${t.cor}`; b.textContent += ', ' + t.nome; if (j.id === rede.id) { const k = document.createElement('button'); k.className = 'bl'; k.textContent = 'Trocar'; k.setAttribute('aria-label', 'Trocar de time'); k.onclick = () => rede.trocar(); l.append(k); } } return l; })); $('svai').hidden = !rede.host; $('smod').hidden = !rede.host; document.querySelectorAll('#smod button').forEach((b, i) => b.setAttribute('aria-pressed', i === (rede.equipe | 0))); $('smsg').textContent = (rede.equipe ? 'Em equipe: cada um no seu carro, e a chegada de cada um soma pontos para o time. ' : 'Cada um por si, cada um no seu carro. ') + (rede.host ? `Pista: ${PISTAS[pista].nome}. As vagas que sobrarem ficam com rivais do jogo.` : 'Esperando o dono da sala dar a largada.'); }
document.querySelectorAll('#smod button').forEach((b, i) => b.onclick = () => rede?.modo(i));
// placar das equipes, atualizado até o último carro chegar
function placar() { const e = $('rq'), on = !!corrida.equipe; e.hidden = !on; if (!on) return; const { p, fim } = corrida.placar(); if (e.dataset.k === p + '' + fim) return; e.dataset.k = p + '' + fim; const g = p[0] === p[1] ? (corrida.ord[0].time | 0) : p[0] > p[1] ? 0 : 1; e.replaceChildren(...TIMES.map((t, i) => { const d = document.createElement('div'), b = document.createElement('b'); d.style.borderColor = t.cor; d.textContent = t.nome; b.textContent = p[i]; d.append(b); return d; }), Object.assign(document.createElement('p'), { textContent: fim ? `${TIMES[g].nome} ganhou` : 'Parcial: ainda tem carro na pista' })); }
const evs = {
  sala() { pintaSala(); }, caiu() { rede = null; if (corrida.estado !== 'menu') escolher(sel); pintaSala(); tela('sala'); erroSala('A sala foi encerrada.'); },
  msg(m) {
    if (m.t === 'larga') { if (!Array.isArray(m.l) || !PISTAS[m.pista]) return; const r = rede; $('abre').firstElementChild.textContent = PISTAS[m.pista].nome; $('abre').classList.add('on'); setTimeout(() => { if (rede !== r) return; if (m.pista !== pista) { abrir(m.pista); mapa(); } novos = 0; corrida.comecarRede(rede, m); camP.set(0, 0, 0); $('abre').classList.remove('on'); tela('jogo'); ui.aviso('Esperando todo mundo'); rede.pronto(); }, 80); return; }
    if (m.t === 'vai') { corrida.vai(); return; } if (corrida.rede) corrida.receber(m); },
};
const ocupa = async f => { erroSala(''); som.ligar(); guarda.por({ nome: $('snome').value }); $('scria').disabled = $('sent').disabled = true; $('scria').textContent = 'Conectando…'; const r = rede = new Rede(evs); try { await f(r); if (rede !== r) r.fechar(); } catch (e) { r.fechar(); if (rede === r) { rede = null; erroSala(Rede.erro(e)); } } $('scria').disabled = $('sent').disabled = false; $('scria').textContent = 'Criar sala'; pintaSala(); };
const eu = () => ({ nome: $('snome').value, carro: sel });
$('amigos').onclick = verSala; $('scria').onclick = () => ocupa(r => r.criar(eu())); $('sent').onclick = () => ocupa(r => r.entrar($('sin').value, eu())); $('sin').onkeydown = e => { if (e.key === 'Enter') $('sent').click(); };
$('svai').onclick = () => rede?.largar(pista, nivel); $('ssai').onclick = () => { if (rede) { rede.fechar(); rede = null; pintaSala(); } menu(); };
$('scon').onclick = async () => { const u = location.origin + location.pathname + '?sala=' + rede.codigo; try { if (navigator.share && toque) await navigator.share({ title: 'Bonde', text: 'Bora correr? Sala ' + rede.codigo, url: u }); else { await navigator.clipboard.writeText(u); $('scon').textContent = 'Link copiado'; setTimeout(() => { $('scon').textContent = 'Convidar'; }, 1800); } } catch { } };
// mapa do Rio: escolher a pista
const MX = lon => (lon + 43.49) / .35 * 340 + 5, MY = lat => (-22.835 - lat) / .21 * 190 + 5;
function mapa() { document.querySelectorAll('#rio .rota').forEach((g, i) => { const d = 'M' + PISTAS[i].mapa.map(([a, b]) => MX(a).toFixed(1) + ' ' + MY(b).toFixed(1)).join('L'); g.querySelectorAll('path').forEach(p => p.setAttribute('d', d)); g.classList.toggle('on', i === pista); }); document.querySelectorAll('#pistas button').forEach((b, i) => b.setAttribute('aria-pressed', i === pista)); const p = PISTAS[pista], n = p.atalhos.filter(a => achados.has(a.nome)).length, t = salvo['melhor' + pista + 'd']; $('ps').textContent = p.sub; $('pa').textContent = t ? `Melhor ${tempo(t)}, atalhos ${n}/${p.atalhos.length}` : `Atalhos ${n}/${p.atalhos.length}`; }
let abrindo = 0; function trocarPista(k) { if (k === pista || abrindo) return; abrindo = 1; $('abre').firstElementChild.textContent = PISTAS[k].nome; $('abre').classList.add('on'); setTimeout(() => { abrir(k); escolher(sel); mapa(); $('abre').classList.remove('on'); abrindo = 0; }, 80); }
document.querySelectorAll('#pistas button').forEach((b, i) => b.onclick = () => trocarPista(i)); document.querySelectorAll('#rio .rota').forEach((g, i) => g.addEventListener('click', () => trocarPista(i)));
function opcoes() { corrida.ajuda = ajuda; if (corrida.eu && !corrida.eu.ia) corrida.eu.ajuda = ajuda; document.body.classList.toggle('setas', modoT === 1); document.querySelectorAll('.oa').forEach(b => b.textContent = 'Ajuda: ' + ['nenhuma', 'pouca', 'muita'][ajuda]); document.querySelectorAll('.ot').forEach(b => b.textContent = 'Virar: ' + (modoT ? 'botões' : 'arrastar')); document.querySelectorAll('.os').forEach(b => b.textContent = 'Gráficos: ' + GQ[qual]); guarda.por({ aj2: ajuda, modoT }); }
document.querySelectorAll('.oa').forEach(b => b.onclick = () => { ajuda = (ajuda + 1) % 3; opcoes(); }); document.querySelectorAll('.ot').forEach(b => b.onclick = () => { modoT = modoT ? 0 : 1; opcoes(); }); document.querySelectorAll('.os').forEach(b => b.onclick = () => { qualidade((qual + 1) % 3); holofote.visible = qual === 2; guarda.por({ qual }); opcoes(); });
$('como').onclick = () => tela('ajuda'); som.radio.aviso = t => ui.aviso('♪ ' + t); $('mus').onchange = e => { som.ligar(); const n = som.radio.abrir(e.target.files); $('musn').textContent = n ? `${n} ${n > 1 ? 'músicas' : 'música'} na rádio` : 'Nenhum arquivo de áudio'; }; $('bra').onclick = () => som.radio.prox(); { let tm = 0; $('bra').addEventListener('pointerdown', () => { tm = setTimeout(() => { tm = 0; som.radio.liga(); }, 550); }); $('bra').addEventListener('click', e => { if (!tm) e.stopImmediatePropagation(); clearTimeout(tm); }, true); } $('fecha').onclick = () => tela('menu');
document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(true); });
// ---------- controles ----------
const tec = {}, tq = { dir: 0, ac: 0, drift: 0, nitro: 0, freio: 0 }; let camModo = 0;
const teclas = { ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd', ArrowUp: 'a', KeyW: 'a', ArrowDown: 'f', KeyS: 'f', Space: 'x', ShiftLeft: 'n', ShiftRight: 'n' };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; const t = document.body.dataset.tela; if (teclas[e.code]) { tec[teclas[e.code]] = 1; if (t === 'jogo') e.preventDefault(); } if (e.repeat) return; if (t === 'menu') { if (e.code === 'ArrowLeft') escolher(sel - 1); if (e.code === 'ArrowRight') escolher(sel + 1); if (e.code === 'Enter' && e.target.tagName !== 'BUTTON') correr(); } if (t === 'jogo') { const b = { KeyE: 'mala', KeyF: 'oleo' }[e.code]; if (b) corrida.briga.usar(corrida.eu, b); if (e.code === 'KeyC') camModo = (camModo + 1) % 3; if (e.code === 'KeyR') voltar(); } if (e.code === 'Escape' || e.code === 'KeyP') pausar(!pausa); if (e.code === 'KeyM') mudo(); if (e.code === 'KeyN') som.radio.prox(); if (e.code === 'KeyB') som.radio.liga(); });
addEventListener('keyup', e => { if (teclas[e.code]) tec[teclas[e.code]] = 0; }); addEventListener('blur', () => soltar());
function voltar() { const c = corrida.eu; if (c.rem || c.destruido > 0) return; if (corrida.estado === 'corre' && !c.caiu && (c.chao || c.solto3)) c.largar(c.l.e, 0, 10); }
function soltar() { for (const k in tec) tec[k] = 0; tq.dir = tq.ac = tq.drift = tq.nitro = tq.freio = 0; if (typeof dedos !== 'undefined') { dedos.clear(); pisar(); } vol = null; if (typeof ls !== 'undefined') ls.se = ls.sd = 0; $('manche').style.transform = ''; }
let vol = null; const zonaV = $('volante');
zonaV.addEventListener('pointerdown', e => { vol = { id: e.pointerId, x: e.clientX }; try { zonaV.setPointerCapture(e.pointerId); } catch { } e.preventDefault(); });
zonaV.addEventListener('pointermove', e => { if (!vol || vol.id !== e.pointerId) return; const d = e.clientX - vol.x; if (d > 62) vol.x = e.clientX - 62; if (d < -62) vol.x = e.clientX + 62; const k = cl(d / 50, -1, 1); tq.dir = Math.sign(k) * Math.pow(Math.abs(k), 1.15); $('manche').style.transform = `translateX(${k * 46}px)`; });
for (const n of ['pointerup', 'pointercancel']) zonaV.addEventListener(n, e => { if (vol && vol.id === e.pointerId) { vol = null; tq.dir = 0; $('manche').style.transform = ''; } });
// pedais: o dedo pode escorregar de um para o outro sem levantar
const dedos = new Map(), PD = [['pni', 'nitro'], ['pmao', 'drift'], ['pfr', 'freio'], ['pac', 'ac']];
function pisar() { for (const k of ['ac', 'drift', 'nitro', 'freio']) tq[k] = 0; for (const d of dedos.values()) { if (d.k === 'nitro') tq.ac = tq.nitro = 1; else if (d.k === 'drift') { tq.drift = 1; if (d.veio === 'ac') tq.ac = Math.max(tq.ac, .55); } else if (d.k) tq[d.k] = 1; } for (const [id, k] of PD) $(id).classList.toggle('on', !!(k === 'ac' ? tq.ac : tq[k])); }
const qualPedal = e => { let m = 1e9, r = null; for (const [id, k] of PD) { const b = $(id).getBoundingClientRect(), dx = Math.max(b.left - e.clientX, 0, e.clientX - b.right), dy = Math.max(b.top - e.clientY, 0, e.clientY - b.bottom), d = Math.hypot(dx, dy); if (d < m) { m = d; r = k; } } return m < 46 ? r : null; };
{ const p = $('pedais'); p.addEventListener('pointerdown', e => { const k = qualPedal(e); if (!k) return; dedos.set(e.pointerId, { k, veio: k }); try { p.setPointerCapture(e.pointerId); } catch { } pisar(); e.preventDefault(); }); p.addEventListener('pointermove', e => { const d = dedos.get(e.pointerId); if (!d) return; const k = qualPedal(e); if (k && k !== d.k) { if (d.k === 'ac' || d.k === 'nitro') d.veio = 'ac'; d.k = k; pisar(); } }); for (const n of ['pointerup', 'pointercancel']) p.addEventListener(n, e => { dedos.delete(e.pointerId); pisar(); }); }
const ls = { se: 0, sd: 0 }; for (const id of ['se', 'sd']) { const b = $(id), f = v => { ls[id] = v; tq.dir = ls.sd - ls.se; b.classList.toggle('on', !!v); }; b.addEventListener('pointerdown', e => { f(1); try { b.setPointerCapture(e.pointerId); } catch { } e.preventDefault(); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => f(0)); }
$('bc2').onclick = () => { camModo = (camModo + 1) % 3; };
for (const k of ['mala', 'oleo']) $('b' + k).addEventListener('pointerdown', e => { corrida.briga.usar(corrida.eu, k); e.preventDefault(); e.stopPropagation(); });
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchmove', e => { if (document.body.dataset.tela === 'jogo') e.preventDefault(); }, { passive: false });
let gpAnt = {}, dirS = 0;
function ler(dt) {
  const c = corrida.eu, I = c.in; let d = (tec.d ? 1 : 0) - (tec.e ? 1 : 0), an = 0, ac = tec.a ? 1 : tq.ac, fr = tec.f ? 1 : 0, dr = tec.x, ni = tec.n; const gp = (navigator.getGamepads?.() || []).find(Boolean);
  if (gp) { const b = k => gp.buttons[k]?.pressed, x = gp.axes[0]; if (Math.abs(x) > .12) { d = x; an = 1; } ac = Math.max(ac, gp.buttons[7]?.value || 0); fr = Math.max(fr, gp.buttons[6]?.value || 0); dr ||= b(0); ni ||= b(1); if (b(4) && !gpAnt.m) corrida.briga.usar(c, 'mala'); if (b(5) && !gpAnt.o) corrida.briga.usar(c, 'oleo'); if (b(3) && !gpAnt.c) camModo = (camModo + 1) % 3; if (b(9) && !gpAnt.p) pausar(true); gpAnt = { m: b(4), o: b(5), c: b(3), p: b(9) }; }
  if (tq.dir) { d = tq.dir; an = 1; } dirS += (d - dirS) * (1 - Math.exp(-(an ? (modoT ? 10 : 24) : 9) * dt)); if (Math.abs(dirS) < .01) dirS = 0;
  I.dir = dirS; I.quer = d; const su = (a, b, s) => a + (b - a) * (1 - Math.exp(-s * dt)); I.ac = ac < .02 ? 0 : su(I.ac, ac, 14); fr = Math.max(fr, tq.freio); I.fr = fr < .02 ? 0 : su(I.fr, fr, 12); I.drift = dr || tq.drift ? 1 : 0; I.nitro = ni || tq.nitro ? 1 : 0;
}
// ---------- câmera ----------
const camP = new V(), camO = new V(), alvo = new V(), dirC = new V(0, 0, -1), t1 = new V(); let fov = 65, olha = 0;
function camera(dt, t) {
  const c = corrida.eu, ret = cam.aspect < .8;
  if (corrida.estado === 'menu') { const a = t * .35 + 1.1, r = ret ? 8.8 : 5.8; cam.position.set(c.p.x + Math.sin(a) * r, c.p.y + 1.5, c.p.z + Math.cos(a) * r); if (ret) cam.lookAt(c.p.x, c.p.y - 1.75, c.p.z); else { t1.set(Math.cos(a), 0, -Math.sin(a)); cam.lookAt(c.p.x + t1.x * 1.1, c.p.y + .75, c.p.z + t1.z * 1.1); } cam.fov = ret ? 58 : 46; cam.updateProjectionMatrix(); return; }
  const fx = Math.sin(c.yaw), fz = -Math.cos(c.yaw), h = Math.hypot(c.v.x, c.v.z); t1.set(fx, 0, fz); if (h > 6) t1.lerp(alvo.set(c.v.x / h, 0, c.v.z / h), .55).normalize(); if (!camP.lengthSq()) dirC.copy(t1); dirC.lerp(t1, 1 - Math.exp(-7 * dt)).normalize();
  const D = [ret ? 5.7 : 5, ret ? 7.4 : 6.8, c.solto3 ? 6 : -.6][camModo] + (c.solto3 ? 1.6 : 0), A = [2, 2.7, 1.28][camModo], ar = c.chao || camModo === 2 ? 0 : Math.min(1.6, c.arT) * 1.1, sl = c.chao && !c.l.vao ? c.l.sl : cl(c.v.y / 50, -.5, .3);
  alvo.set(c.p.x - dirC.x * (D + ar), c.p.y + A + (camModo === 2 ? 0 : c.m.cam || 0) + ar * .7 - sl * D * .75, c.p.z - dirC.z * (D + ar)); if (!camP.lengthSq() || camP.distanceTo(alvo) > 45) { camP.copy(alvo); camO.set(0, 0, 0); }
  if (c.caiu) alvo.y = Math.max(alvo.y, camP.y - 6 * dt); camP.x = alvo.x; camP.z = alvo.z; camP.y += (alvo.y - camP.y) * (1 - Math.exp(-13 * dt)); if (!c.l.vao && c.chao) camP.y = Math.max(camP.y, alvo.y - 1.4);
  cam.position.copy(camP); const tr = calmo ? 0 : corrida.tremor * .5 + (c.turbo ? .025 : 0) + (c.chao && ['pedra', 'trilho', 'terra'].includes(pisoEm(c.l.i)) ? Math.min(.022, (c.vf || 0) * .0009) : 0) + (c.travF ? .018 : 0) + (c.l.rua && c.chao && Math.abs(c.l.lat) > c.l.w / 2 - c.l.rua ? .02 : 0); cam.position.x += (Math.random() - .5) * tr; cam.position.y += (Math.random() - .5) * tr;
  const kf = P.k[adiante(c.l.raw, 7 + (c.vf || 0) * .12) | 0] || 0; olha += (cl(kf * 230, -2.6, 2.6) - olha) * (1 - Math.exp(-2.6 * dt)); const ox = -dirC.z * olha, oz = dirC.x * olha, AL = camModo === 2 ? 20 : 9; cam.lookAt(c.p.x + dirC.x * AL + ox, c.p.y + [1.02, 1.1, 1.2][camModo] + sl * AL * .9, c.p.z + dirC.z * AL + oz); c.g.visible = camModo !== 2 || !!c.solto3; if (!calmo) cam.rotateZ(-c.guin * .012); const f = (ret ? 72 : 56) + Math.min(16, (c.vf || 0) * .2 + Math.max(0, (c.vf || 0) - 32) * .18) + (c.turbo ? 7 : 0); fov += (f - fov) * (1 - Math.exp(-4 * dt)); cam.fov = fov; cam.updateProjectionMatrix();
}
// ---------- painel ----------
const pc = {}; document.querySelectorAll('#diag [data-p]').forEach(e => pc[e.dataset.p] = e); let hudT = 0, itA = '';
function painel(dt) {
  avT -= dt; coT -= dt; znT -= dt; if (avT < 0) $('aviso').classList.remove('on'); if (coT < 0) $('conta').classList.remove('on'); if (znT < 0) $('zona').classList.remove('on'); hudT -= dt; if (hudT > 0) return; hudT = .066;
  const c = corrida.eu; if (corrida.estado === 'fim') placar(); $('pos').textContent = c.pos || 1; $('rel').textContent = tempo(corrida.t); $('vel').textContent = Math.round(Math.max(0, c.vf || 0) * 3.6); $('mar').textContent = (c.vf || 0) < -.5 ? 'R' : c.mar; $('gir').firstElementChild.style.width = `${cl(c.rpm, 0, 1) * 100}%`; if (c.trocou) { c.trocou = 0; if (!som.eletrico(c.m.id)) som.efeito('marcha'); } $('nb').style.width = `${c.nitro * 100}%`; const pr = cl(c.l.s / P.fim, 0, 1); $('eu').style.left = `${pr * 100}%`; corrida.carros.forEach((r, i) => { const e = $('rv' + i); if (e) e.style.left = `${cl(r.l.s / P.fim, 0, 1) * 100}%`; });
  { const k = cl((c.casco ?? 100) / 100, 0, 1), e = $('casco'); e.firstElementChild.style.width = k * 100 + '%'; e.classList.toggle('ruim', k < .35); }
  mini(); { const B = corrida.briga, a = !!B.atras(c), ch = [c.malas, c.oleos, a].join(); if (ch !== itA) { itA = ch; $('nmala').textContent = c.malas; $('noleo').textContent = c.oleos; for (const [k, tem, ja] of [['mala', c.malas > 0, a], ['oleo', c.oleos > 0, a]]) { $('b' + k).classList.toggle('vaz', !tem); $('b' + k).classList.toggle('ja', tem && ja); } } }
  for (const k in pc) { const r = c.vida[k], m = k[0] === 'r' ? 46 : 20; pc[k].setAttribute('class', r <= 0 ? 'foi' : c.furo && k === 'r' + c.furo.r ? 'furo' : r < m * .55 ? 'mal' : ''); }
}
// minimapa: a pista à frente, com os atalhos que você já achou
const mm = $('mini').getContext('2d'); function tracar() { }
function mini() { const c = corrida.eu, S = 176, k = .42, g = mm; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S); g.save(); g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 3, 0, 7); g.clip(); g.translate(S / 2, S * .68); g.rotate(-c.yaw); g.scale(k, k); g.translate(-c.p.x, -c.p.z); g.lineCap = g.lineJoin = 'round'; const tr = (a, b, cor, l) => { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); for (let i = Math.max(0, a); i < b; i += 3) g[i === Math.max(0, a) ? 'moveTo' : 'lineTo'](P.x[i], P.z[i]); g.stroke(); }; for (const r of P.ramos) if (achados.has(r.nome) && Math.abs(r.de - c.l.s) < 170) tr(r.b0, r.b1, '#ff9a2a', 11); tr(c.l.e - 40, Math.min(P.n, c.l.e + 105), '#f4ead6', 17); for (const o of corrida.carros) if (o !== c) { g.fillStyle = corrida.equipe ? TIMES[o.time].cor : '#e2402c'; g.beginPath(); g.arc(o.p.x, o.p.z, 13, 0, 7); g.fill(); } g.restore(); g.fillStyle = '#ffc42e'; g.beginPath(); g.moveTo(S / 2, S * .68 - 11); g.lineTo(S / 2 + 8, S * .68 + 9); g.lineTo(S / 2 - 8, S * .68 + 9); g.fill(); }
// ---------- laço ----------
let ult = 0, acu = 0, T0 = 0, fps = 60, fT = 0;
function passo(dt) { if (corrida.estado === 'corre') ler(dt); corrida.passo(dt); }
function quadro(dt, ms) { T0 += dt; corrida.desenhar(dt); camera(dt, T0); for (const o of corrida.carros) if (o !== corrida.eu && o.p.distanceToSquared(cam.position) < 12) o.g.visible = false; for (const o of corrida.traf) if (o.m.visible && o.m.position.distanceToSquared(cam.position) < (o.bus ? 40 : 12)) o.m.visible = false; const b = som.batida(); cenario.atualiza(T0, b, corrida.eu.l.e, cam.position, corrida.eu.p, cam.getWorldDirection(vista)); FAROL.noite(cenario.noite); if (holofote.visible) { const c = corrida.eu, s = Math.sin(c.yaw), k = -Math.cos(c.yaw); holofote.position.set(c.p.x + s * 1.6, c.p.y + 1, c.p.z + k * 1.6); holofote.target.position.set(c.p.x + s * 24, c.p.y + .2, c.p.z + k * 24); holofote.intensity = corrida.estado === 'menu' ? 0 : 300 * cenario.noite ** 2; } painel(dt); }
const vista = new V(); function pinta() { const c = corrida.eu; lente.pinta(cena, cam, qual, { tempo: T0, noite: cenario.noite, vel: calmo || corrida.estado === 'menu' ? 0 : cl(((c.vf || 0) - 27) / 28, 0, 1) * .16 + (c.turbo ? .1 : 0) }); }
function laco(ag) {
  requestAnimationFrame(laco); const dt = Math.min(.1, (ag - ult) / 1000 || 0); ult = ag; if (pausa) return; acu = Math.min(acu + dt, .085); while (acu >= 1 / 60) { passo(1 / 60); acu -= 1 / 60; }
  quadro(dt); pinta(); const c = corrida.eu, on = corrida.estado !== 'menu'; som.motor(corrida, dt, cam, on && !c.fim);
  if (dt > 0) fps += (1 / dt - fps) * .05; fT += dt; if (fT > 2.5) { fT = 0; if (fps < 36 && qual === 2) { qualidade(1); opcoes(); } else if (fps < 30 && qual && esc <= .85) { qualidade(0); opcoes(); } else if (fps < 42 && esc > .8) { esc = Math.max(.8, esc * .87); medir(); } else if (fps < 30 && cenario.alcance > 1) { cenario.alcance = 1; cenario.longe = 330; cena.fog.near = 60; } else if (fps > 57 && esc < escMax * .9) { esc = Math.min(escMax, esc * 1.06); medir(); } }
}
for (let i = 0; i < 5; i++) { const e = document.createElement('i'); e.id = 'rv' + i; $('prog').prepend(e); }
simples(qual === 0); abrir(pista); opcoes(); mapa(); dif(nivel); escolher(sel); tela('menu'); $('carga').remove();
{ const s = new URLSearchParams(location.search).get('sala'); if (s && podeRede) { $('sin').value = s.slice(0, 5).toUpperCase(); verSala(); } }
if (window.__teste) window.J = { pinta, get qual() { return qual; }, qualidade(q) { qualidade(q); holofote.visible = q === 2; }, get corrida() { return corrida; }, get cenario() { return cenario; }, abrir, opcoes, set ajuda(v) { ajuda = v; opcoes(); }, set camModo(v) { camModo = v; }, passo, quadro, rend, cena, cam, P, tela, correr, ui, set pausa(v) { pausa = v; } }; else requestAnimationFrame(laco);
window.claude?.hot?.snapshot?.(() => ({ carro: sel, nivel, pista }));
