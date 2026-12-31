// SOM: batidas e efeitos gravados, e a rádio do carro. O motor e o ambiente ficam em ronco.js.
import { Ronco, MOTORES } from './ronco.js';
import { Pancadas } from './pancadas.js';
import { Fita, adianta } from './fita.js';
if (typeof window !== 'undefined') setTimeout(adianta, 900);
export const eletrico = id => !!MOTORES[id]?.ev;
let panc = null, abafa = null; let A, mestre, ronco, fita, prox = 0; export const BPM = 150; let t0 = 0; export let mudo = false;
export const batida = () => (A ? Math.max(0, A.currentTime - t0) : performance.now() / 1000) * BPM / 60;
export function ligar(ctx) {
  if (A) { A.resume?.(); return; } const K = window.AudioContext || window.webkitAudioContext; if (!ctx && !K) return; A = ctx || new K(); mestre = A.createGain(); mestre.gain.value = mudo ? 0 : .8; const c = A.createDynamicsCompressor(); c.threshold.value = -20; c.ratio.value = 9; c.attack.value = .002; c.release.value = .09; const sai = A.createGain(); sai.gain.value = .82; abafa = A.createBiquadFilter(); abafa.type = 'lowpass'; abafa.frequency.value = 20000; abafa.Q.value = .4; mestre.connect(abafa); abafa.connect(c); c.connect(sai); sai.connect(A.destination);
  fita = new Fita(A, mestre); ronco = new Ronco(A, mestre, fita); panc = new Pancadas(A, mestre, fita); panc.sai.connect(ronco.rev); for (const e of ronco.bai.eco) panc.sai.connect(e.e); t0 = prox = A.currentTime + .08; radio.comeca();
}
export function calar(v) { mudo = v; if (mestre) mestre.gain.value = v ? 0 : .8; if (radio.el && !radio.sai) radio.el.volume = v ? 0 : radio.vol; }
export const pausar = v => { if (A) v ? A.suspend() : A.resume(); radio.pausa(v); };
// tipo: lata, muro, onibus, moto, teto, plast, caco, trinca
// na garagem: uma acelerada para ouvir o escapamento escolhido
export function prova(id, n) { if (A && A.state === 'running') ronco.prova(id + '|' + n); }
let calado = 0; export const surdo = v => { calado = v; };
export function pancada(tipo, v = 1, lado = 0) { if (calado || !A || A.state !== 'running' || !panc || v < .05) return; panc.toca(tipo, Math.min(1.1, v), lado); }
export function motor(C, dt, cam, on, dentro = false) { if (!A || A.state !== 'running') return; ronco.passo(C, dt, cam, on); panc.passo(C.eu, dentro, on); radio.mistura(C.eu, false, on); }
// ---------- rádio: faixas autorizadas do jogo e arquivos do próprio aparelho (nunca saem dele) ----------
// quando houver autorização por escrito do artista: { artista, faixa, url }
export const FAIXAS = [];
export const radio = { l: [], i: 0, el: null, on: true, vol: .55, aviso: null,
  // as músicas ficam guardadas no navegador deste aparelho: na próxima vez a rádio já abre cheia
  banco(f) { return new Promise((ok, no) => { const q = indexedDB.open('bonde-radio', 1); q.onupgradeneeded = () => q.result.createObjectStore('m'); q.onerror = () => no(q.error); q.onsuccess = () => { const t = q.result.transaction('m', 'readwrite'), p = f(t.objectStore('m')); t.oncomplete = () => { q.result.close(); ok(p?.result); }; t.onerror = t.onabort = () => { q.result.close(); no(t.error); }; }; }); },
  async guarda(fs) { try { let tot = 0; const l = fs.filter(f => (tot += f.size) < 9e8); await this.banco(o => o.put(l, 'l')); return true; } catch { return false; } },
  async lembra() { try { const l = await this.banco(o => o.get('l')); if (l?.length && !this.l.length) this.abrir(l, 1); return this.l.length; } catch { return 0; } },
  esquece() { this.el?.pause(); const b = this.buf; this.buf = null; b?.stop(); for (const o of this.l) if (o.sol) URL.revokeObjectURL(o.url); this.l = []; this.banco(o => o.clear()).catch(() => { }); },
  comeca() { if (this.on && this.l.length && !this.el) this.toca(); },
  abrir(fs, quieto) { for (const o of this.l) if (o.sol) URL.revokeObjectURL(o.url); this.l = [...FAIXAS, ...[...fs].filter(f => !f.name.startsWith('._') && (/^audio/.test(f.type) || /\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(f.name))).slice(0, 200).map(f => { const n = f.name.replace(/\.[^.]+$/, '').replace(/^\d+[ ._-]+/, '').replace(/_/g, ' ').trim(), k = n.split(' - '); return { artista: k.length > 1 ? k[0] : '', faixa: k.length > 1 ? k.slice(1).join(' - ') : n, url: URL.createObjectURL(f), sol: 1, arq: f }; })]; for (let i = this.l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [this.l[i], this.l[j]] = [this.l[j], this.l[i]]; } this.i = 0; this.on = true; if (this.l.length && !quieto) this.toca(); return this.l.length; },
  // alto-falante de porta: corta as pontas, o grave ressoa na lataria, os lados se misturam e a cabine devolve um eco curtinho
  cabine() { if (!A) return; const s = A.createMediaElementSource(this.el), n = (t, f, g, Q = .7) => { const b = A.createBiquadFilter(); b.type = t; b.frequency.value = f; b.gain.value = g; b.Q.value = Q; return b; }, hp = n('highpass', 58, 0), gr = n('peaking', 118, 5, 1.1), md = n('peaking', 1700, 2.5, .8), oco = n('peaking', 420, -3, .9), lp = this.lp = n('lowpass', 6800, 0, .5), ws = A.createWaveShaper(), cv = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 1.5) / Math.tanh(1.5); } ws.curve = cv; const nv = this.nv = A.createGain(), me = this.me = A.createAnalyser(); me.fftSize = 2048; this.am = new Float32Array(2048); this.md = 0; s.connect(nv); nv.connect(hp); s.connect(me); this.ent = nv; hp.connect(gr); gr.connect(oco); oco.connect(md); md.connect(ws); ws.connect(lp);
    const g = this.sai = A.createGain(); g.gain.value = this.vol; const sp = A.createChannelSplitter(2), mg = A.createChannelMerger(2), es = A.createGain(); es.channelCount = 2; es.channelCountMode = 'explicit'; lp.connect(es); es.connect(sp); for (const [a, b, v] of [[0, 0, .72], [1, 1, .72], [0, 1, .28], [1, 0, .28]]) { const k = A.createGain(); k.gain.value = v; sp.connect(k, a); k.connect(mg, 0, b); } mg.connect(g);
    const N = A.sampleRate * .13 | 0, ir = A.createBuffer(2, N, A.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < N; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / N, 5); } const rv = A.createConvolver(), rg = A.createGain(); rv.buffer = ir; rg.gain.value = .3; mg.connect(rv); rv.connect(rg); rg.connect(g); g.connect(mestre); },
  // o motor cobre um pouco a música quando grita; do lado de fora, com a cabeça na janela, ela chega mais abafada
  mistura(c, fora, on) { if (!this.sai) return; const t = A.currentTime; { /* música gravada baixa sobe, gravada alta desce, devagar */ this.me.getFloatTimeDomainData(this.am); let q = 0; for (const x of this.am) q += x * x; q /= 2048; if (q > 1e-5) { this.md += (q - this.md) * (this.md ? .012 : 1); this.nv.gain.setTargetAtTime(Math.max(.35, Math.min(2.6, .17 / Math.sqrt(this.md))), t, .5); } } const k = on ? (c.in?.ac || 0) * Math.min(1, c.rpm || 0) : 0, v = Math.min(1, Math.abs(c.vf || 0) / 45); this.sai.gain.setTargetAtTime(this.vol * (1 - .3 * k - .1 * v) * (c.destruido > 0 ? .15 : 1), t, .18); this.lp.frequency.setTargetAtTime(c.destruido > 0 ? 500 : fora ? 3400 : 6800, t, .15); },
  toca() { const f = this.l[this.i]; if (!f) return; if (!this.el) { this.el = new Audio(); this.cabine(); this.el.onended = () => this.prox(); this.el.onerror = () => { const f = this.l[this.i]; if (f?.arq && this.ent && !this.dec) { this.dec = 1; this.toca(); return; } this.l.splice(this.i, 1); if (this.l.length) { this.i %= this.l.length; this.toca(); } else this.aviso?.('Não consegui tocar esses arquivos'); }; } { const b = this.buf; this.buf = null; b?.stop(); } if (this.dec && f.arq) { /* onde o navegador barra o arquivo no tocador, decodifica na memória */ const n = this.vez = (this.vez || 0) + 1; this.md = 0; f.arq.arrayBuffer().then(b => A.decodeAudioData(b)).then(b => { if (n !== this.vez || !this.on) return; const s = A.createBufferSource(); s.buffer = b; s.connect(this.ent); s.connect(this.me); s.onended = () => { if (this.buf === s) { this.buf = null; this.prox(); } }; this.buf = s; s.start(); this.aviso?.((f.artista ? f.artista + ' · ' : '') + f.faixa); }).catch(() => { this.l.splice(this.i, 1); if (this.l.length) { this.i %= this.l.length; this.toca(); } else this.aviso?.('Não consegui tocar esses arquivos'); }); return; } this.md = 0; this.el.src = f.url; this.el.volume = this.sai ? 1 : mudo ? 0 : this.vol; if (this.on) this.el.play().then(() => this.aviso?.((f.artista ? f.artista + ' · ' : '') + f.faixa)).catch(() => { }); },
  prox() { if (!this.l.length) return this.aviso?.('Rádio vazia. Escolha as músicas em Ajuda e opções'); efeito('radio'); this.i = (this.i + 1) % this.l.length; this.on = true; this.toca(); }, liga() { if (!this.l.length) return this.prox(); this.on = !this.on; efeito('radio'); if (this.on) this.toca(); else { this.el?.pause(); const b = this.buf; this.buf = null; b?.stop(); } if (!this.on) this.aviso?.('Rádio desligada'); }, pausa(v) { if (!this.el || !this.l.length || this.dec) return; v ? this.el.pause() : this.on && this.el.play().catch(() => { }); } };
const cl2 = v => Math.max(-1, Math.min(1, v));
export function efeito(n, v = 1, lado = 0) {
  if (calado || n === 'buzina' || n === 'buzina2') return; // sem buzina no jogo: tocava demais e cansava
  if (!A || A.state !== 'running') return; const t = A.currentTime, F = fita, p = { pan: cl2(lado) }; v = Math.min(1, v);
  // batida forte: o mundo fica abafado por um instante e volta
  if (n === 'zumbe') { const f = abafa.frequency; f.cancelScheduledValues(t); f.setValueAtTime(520 + (1 - v) * 1600, t + .05); f.exponentialRampToValueAtTime(20000, t + .9 + v * .9); return; }
  switch (n) {
    case 'bate': F.tiro('media', .8 * v, p); break;
    case 'vulto': F.trecho('via', .9 * v, .5, { pan: p.pan, ate: p.pan * .3, vel: 1.8, hp: 200, sobe: .25 }); break; // o ar entre dois carros
    case 'detrito': for (let i = 0; i < 3 + v * 4; i++) F.tiro(Math.random() < .5 ? 'caco' : 'metal', (.1 + .22 * v) * (1 - i * .1), { ...p, at: .14 + i * .13 + Math.random() * .15 }); break;
    case 'poca': F.tiro('agua', .7 * v, p); F.trecho('chuva', .8 * v, .5, { ...p, sobe: .15 }); break;
    case 'porta': F.tiro('porta', .3 * v, p); break;
    case 'pisa': F.tiro('caco', .3 * v, p); break;
    case 'surdo': F.tiro('surdo', .8 * v, p); break; case 'caixa': F.tiro('caixa', .4 * v, p); break; case 'tamborim': F.tiro('tamborim', .3 * v, p); break;
    case 'trovao': F.tiro('trovao', .9 * v, { ...p, vel: .92 }); break;
    case 'lataria': F.tiro('lata', .4 * v, p); break;
    case 'pneu': F.tiro('estalo', .9 * v, { ...p, vel: .75 }); break;
    case 'tiro': F.tiro('estalo', 1.35 * v, { ...p, vel: 1.45, hp: 180 }); F.tiro('leve', .7 * v, { ...p, vel: 1.7, hp: 900, dur: .16 }); F.tiro('trovao', .22 * v, { ...p, vel: 1.9, at: .05, dur: 1.1, lp: 1500 }); break; // estouro de escapamento, lata seca e eco: tudo gravação
    case 'corpo': F.tiro('corpo', .8 * v, p); break;
    case 'grito': F.tiro('grito', .4 * v, p); break;
    case 'lata': F.tiro('media', .8 * v, p); break;
    case 'vidro': F.tiro('vidro', .45 * v, p); break;
    case 'tabua': F.tiro('tabua', .9 * v, p); F.tiro('tabua', .5 * v, { ...p, at: .07 }); break;
    case 'peca': F.tiro('metal', .5 * v, p); break;
    case 'pouso': F.tiro('leve', .8 * v, { ...p, vel: .72, lp: 1800 }); F.tiro('lata', .25 * v, { ...p, at: .03 }); break;
    case 'rojao': F.tiro('estalo', .6 * v, { ...p, vel: .8 }); F.tiro('estalo', .5 * v, { ...p, vel: .9, at: .22 }); break;
    case 'oleo': F.tiro('agua', .3, { ...p, vel: .7, lp: 1200 }); break;
    case 'item': F.tiro('ferro', .3, p); break;
    case 'conta': F.tiro('surdo', .8, { vel: 1.05 }); break;
    case 'vai': F.tiro('surdo', 1, { vel: .92 }); F.tiro('caixa', .6); for (let i = 1; i < 6; i++) F.tiro('caixa', .3 + i * .05, { at: i * .07 }); break;
    case 'vapor': F.trecho('chuva', .9 * v, .9, { ...p, vel: 1.4, hp: 1500, sobe: .1 }); break;
    case 'turbina': F.trecho('vento', .9, .7, { vel: 1.9 }); break;
    case 'radio': F.tiro('ferro', .14, { hp: 1500, dur: .12 }); break;
    case 'oficina': for (let i = 0; i < 4; i++) F.tiro('ferro', .45, { at: i * .5 }); break;
    case 'onda': F.trecho('mar', 1.1 * v, 2.2, p); break;
    case 'marcha': F.tiro('ferro', .1 + .06 * v, { vel: .8, lp: 1500, dur: .16 }); break;
    case 'papel': F.trecho('brita', .3, .16, p); break;
  }
}
export const _t = () => ({ A, fita, ronco, panc });
