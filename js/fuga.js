// FUGA: a polícia vem atrás e você escolhe por onde escapar. Ninguém tem arma: ela cerca, fecha e encosta.
// O desenho das viaturas é deste jogo: as cores lembram as da polícia do Rio, o emblema e o nome do batalhão não existem.
import { T, Geo, MATC, MAT } from './geo.js';
import { P, PASSO, ponto } from './pista.js';
import { Carro } from './carro.js';
import { montarCarro, matDec } from './lataria.js';
import { juntar } from './corrida.js';
import { efeito } from './som.js';
import { Helicoptero } from './helicoptero.js';
import { bairroDe } from './bairros.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const FARDA = { roupa: '#1c2a45', cap: '#18233a', cor: '#e7e8e4', cor2: '#1d3f7d', extra: '', remendo: 0, faixa: 0, saia: 0, velho: 0, vol: 1 };
export const VIATURAS = [
  { ...FARDA, id: 'executivo', nome: 'Ronda', est: [0, 1, 0, 0], pesoF: .6, tr: 0, mole: .8, cg: .2, vmax: 51.6, acel: 7, curva: 1.03, casca: 1.15, pele: '#7a4c34' },
  { ...FARDA, id: 'jipao', nome: 'Ronda', est: [0, 1, 0, 0], pesoF: .57, tr: 4, mole: 1.05, cg: .3, vmax: 50.4, acel: 6.9, curva: .97, casca: 1.4, pele: '#a8784f' },
];
export const NIVEL = [{ ini: 2, max: 3, some: 5, hab: .95, preso: 3.4 }, { ini: 2, max: 4, some: 6, hab: 1.02, preso: 2.8 }, { ini: 3, max: 5, some: 7, hab: 1.08, preso: 2.3 }];
export const VEZES = 3;
// debaixo de teto: galeria, garagem, dentro de prédio ou túnel
const teto = i => P.sub[i] === 2 || P.sub[i] === 3 || P.sub[i] === 5 || bairroDe(P.zona[i]) === 'tunel';
let brilho; const matLuz = () => { if (brilho) return brilho; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#fff'); r.addColorStop(.4, '#fff7'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); return brilho = ['#2f62ff', '#ff2a1c'].map(k => new T.MeshBasicMaterial({ map: t, color: k, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, fog: false })); };
// giroflex: duas lentes que se alternam e a cor delas batendo no asfalto
export function giro(c) {
  const y = c.altM - .03, b = new Geo().box(0, y + .03, 0, 1.2, .05, .28, '#17181a').box(-.46, y - .01, 0, .05, .06, .2, '#17181a').box(.46, y - .01, 0, .05, .06, .2, '#17181a').malha(), zt = (c.D.cab.zp + (c.D.cab.zt ?? c.D.cab.z1)) / 2 || 0, g = new T.Group(); g.position.z = zt; c.partes.teto.add(g); g.add(b);
  c.sinal = [[-.31, '#2a5cff', 0], [.31, '#ff2a1c', 1]].map(([x, k, n]) => { const l = new Geo().box(x, y + .11, 0, .54, .11, .24, k, { g: 9 }).malha(), a = new Geo().box(x, y + .11, 0, .54, .11, .24, n ? '#5a1210' : '#141f4a').malha(), h = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), matLuz()[n]); h.scale.set(6.4, 1, 6.4); h.position.set(x * 6, .06, 0); h.renderOrder = 2; g.add(l, a); c.g.add(h); return { l, a, h }; });
}
export class Fuga {
  constructor(C) {
    this.C = C; const N = this.N = NIVEL[C.nivel] || NIVEL[1]; this.t = 0; this.some = 0; this.vezes = 0; this.calma = 0; this.cerco = 0; this.ramo = -1; this.fim = 0; this.parado = calmo(); this.bl = []; this.dito = new Set(); this.postas = []; this.vista = 1; this.rota = null;
    this.pol = C.carros.filter(c => c !== C.eu); this.pol.forEach((c, k) => { c.policia = 1; c.dorme = k >= N.ini; c.hab = N.hab - k * .008; c.extra = { vel: 1.03, gana: [1.05, 1.15, 1.25][C.nivel], garra: .04 }; c.sorte = new Map(); giro(c); });
    // PROCURADO: de 1 a 5. Sobe enquanto elas te veem e a cada batida; cai quando você some
    this.calor = this.pico = [1, 1.5, 2.4][C.nivel] ?? 1.5; this.heli = new Helicoptero(C, this.parado); this.hT = 12; this.vagas = []; this.esc = new Set(P.ramos.filter(r => { let n = 0; for (let i = r.b0; i < r.b1; i++) if (P.sub[i] === 2 || P.sub[i] === 5) n++; return n > 15; }));
    this.bloqueios(); this.esconderijos();
  }
  // bloqueio: dois carros atravessados no meio de um trecho que tem saída antes. Sobra uma fresta para quem quiser arriscar
  bloqueios() {
    const C = this.C, R = Math.random, l = P.ramos.filter(r => !r.segredo && !r.fora && r.ate - r.de > 34 && r.de > 70 && r.ate < P.fim - 40).sort((a, b) => a.de - b.de), quer = [3, 4, 5][C.nivel]; let ult = -99; const cand = [];
    for (const r of l) { if (r.de < ult + 130) continue; const livre = i => { for (let k = -7; k <= 7; k++) if (P.vao[i + k] || P.sub[i + k] || Math.abs(P.k[i + k]) > .012 || P.w[i + k] < 11) return false; return !P.ramos.some(q => Math.abs(q.de - i) < 12 || Math.abs(q.ate - i) < 9) && !(P.esq || []).some(e => i > e.i - 5 && i < e.f + 5) && !C.cen.trav.some(t => Math.abs(t.i - i) < 5); }; let at = 0; for (let i = r.de + 16; i < Math.min(r.ate - 10, r.de + 60); i++) if (livre(i)) { at = i; break; } if (at) { cand.push([r, at]); ult = r.de; } }
    while (cand.length > quer) cand.splice(R() * cand.length | 0, 1); if (!cand.length) return;
    const gs = this.gs = VIATURAS.map(m => { const k = montarCarro(m), topo = Math.max(...k.D.cab.topo.map(t => t[1])) + .04; return { g: juntar(k), dec: Object.entries(k.dec).map(([n, d]) => [n, d.fim()]), topo, D: k.D }; }), cone = this.gc = new Geo().box(0, .02, 0, .36, .04, .36, '#17181a').cil([0, .04, 0], [0, .62, 0], .14, .03, 10, '#e0591c').cil([0, .26, 0], [0, .38, 0], .1, .075, 10, '#f2efe6').fim();
    const veste = (q, t) => { for (const [, d] of q.dec) { const o = new T.Mesh(d, matDec()); o.renderOrder = 1; t.m.add(o); } const f = { altM: q.topo, D: q.D, partes: { teto: t.m }, g: t.m }; giro(f); this.postas.push(f); return t; };
    for (const [r, i] of cand) { const w = P.w[i] / 2 - (P.rua[i] || 0), fresta = R() < .5 ? -1 : 1, b = { r, i, fresta, ms: [] }, poe = (g, mt, s, lat, ry, o) => { const q = ponto(s, lat), m = new T.Mesh(g, mt); m.position.set(q.x, q.y + .01, q.z); m.rotation.set(0, -q.a + ry, 0); m.rotateX(Math.atan(P.sl[s | 0] || 0) * Math.cos(ry)); m.castShadow = true; C.cena.add(m); const t = { m, s, i: s | 0, lat, o: m.position.clone(), rot: m.quaternion.clone(), fora: 0, tmp: 1, ...o }; C.tralha.push(t); b.ms.push(t); return t; };
      // da ponta oposta à fresta até sobrarem uns 4 metros
      const util = w * 2 - 4, n = Math.max(1, Math.round(util / 4.9)); for (let k = 0; k < Math.min(3, n); k++) { const t = veste(gs[k % 2], poe(gs[k % 2].g, MATC, i + (k % 2) * .5, -fresta * (w - 2.3 - k * 4.9), 1.35 * (k % 2 ? 1 : -1), { carro: 1, r2: 5.4 })); P.par.push(t); }
      for (let k = 0; k < 6; k++) poe(cone, MAT, i - 7 + k * .9, -fresta * (w - .6 - k * (util / 6)), 0, {}); this.bl.push(b); }
    P.lin = null;
  }
  get nivel() { return Math.min(5, this.calor | 0); }
  bateu(dv) { if (this.fim || dv < 4 || this.t < (this.tb || 0)) return; this.tb = this.t + 1.4; this.calor = Math.min(5, this.calor + Math.min(.4, dv * .022)); }
  // vaga de esconderijo: chão pintado e uma luminária de obra com lâmpada verde, encostada na parede
  esconderijos() {
    const g = new Geo(); let n = 0; g.lu = .4; for (const r of this.esc) { const l = []; for (let i = r.b0 + 3; i < r.b1 - 3; i++) if ((P.sub[i] === 2 || P.sub[i] === 5) && P.sub[i - 2] === P.sub[i] && P.sub[i + 2] === P.sub[i] && P.w[i] > 5.4 && Math.abs(P.dy[i] - P.dy[i + 1]) < .3) l.push(i); if (!l.length) continue; const i = l[l.length >> 1], L = r.segredo ? 1 : -r.lado || 1, w = P.w[i] / 2, c0 = L * (w - 1.75), Q = (s, lat, h) => { const a = ponto(s, lat); return [a.x, a.y + h, a.z]; }, V = a => new T.Vector3(...a), faixa = (s0, s1, a, b, cor, gl) => { const k = [V(Q(s0, a, .035)), V(Q(s0, b, .035)), V(Q(s1, b, .035)), V(Q(s1, a, .035))]; g.quad(k[0], k[1], k[2], k[3], cor, gl).quad(k[3], k[2], k[1], k[0], cor, gl); };
      for (const e of [-1, 1]) faixa(i - .75, i + .75, c0 + e * 1.25 - .07, c0 + e * 1.25 + .07, '#3fd08a', .35); for (const e of [-.75, .72]) faixa(i + e, i + e + .03, c0 - 1.25, c0 + 1.25, '#3fd08a', .35); for (let k = 0; k < 5; k++) faixa(i - .6 + k * .27, i - .56 + k * .27, c0 - .9, c0 + .9, '#2c8f60', .15);
      const b = Q(i + 1.05, L * (w - .45), 0); for (let k = 0; k < 3; k++) { const a = k * 2.094; g.cil([b[0] + Math.cos(a) * .3, b[1], b[2] + Math.sin(a) * .3], [b[0], b[1] + .75, b[2]], .016, .016, 5, '#c9a02a'); } g.cil([b[0], b[1] + .7, b[2]], [b[0], b[1] + 1.6, b[2]], .018, .018, 5, '#c9a02a').box(b[0], b[1] + 1.72, b[2], .3, .24, .3, '#2a2c2e').bola(b[0], b[1] + 1.72, b[2], .19, .1, .19, '#8dffc0', 1, 2.2); n++; this.vagas.push([i, Q(i, c0, 0), r]); }
    if (n) { this.vg = g.malha(); this.C.cena.add(this.vg); }
  }
  livrar() { this.heli.tira(); if (this.vg) { this.vg.removeFromParent(); this.vg.geometry.dispose(); this.vg = null; } for (const b of this.bl) for (const t of b.ms) { t.m.removeFromParent(); const k = P.par.indexOf(t); if (k >= 0) P.par.splice(k, 1); } this.C.tralha = this.C.tralha.filter(t => !this.bl.some(b => b.ms.includes(t))); this.gs?.forEach(q => { q.g.dispose(); q.dec.forEach(d => d[1].dispose()); }); this.gc?.dispose(); this.bl = []; P.lin = null; }
  // enxerga? de perto sempre; de longe só na mesma rua
  ve(c) { const E = this.C.eu, d = c.p.distanceTo(E.p); if (c.dorme || c.caiu || c.destruido > 0 || c.solto3) return 0; const mesma = c.l.r === E.l.r; return d < (mesma ? 62 : 15) && Math.abs(c.p.y - E.p.y) < (mesma ? 14 : 2.5) ? 1 : 0; }
  // volta à perseguição longe da vista: atrás de você, já rodando
  chama(c) { const E = this.C.eu, i = (E.l.r < 0 ? E.l.i : E.l.e) - 27 - (this.nc = (this.nc || 0) + 1) % 3 * 3; if (i < 4 || P.vao[i] || P.vao[i + 2] || P.vao[i - 2] || this.C.carros.some(o => o !== c && !o.dorme && Math.abs(o.l.e - i) < 3)) return false; c.dorme = 0; if (c.destruido > 0 || c.casco < 60) { c.desamassar(); c.consertar?.(99); c.casco = 100; c.destruido = 0; } c.largar(i, (this.nc % 2 ? 1 : -1) * 1.8, Math.max(16, Math.min(40, (E.vf || 0) + 7))); c.sorte = new Map(); c.preso = 0; return true; }
  // decide a ação de cada viatura depois que o piloto já escolheu a linha dela
  guia(c, dt) {
    const C = this.C, E = C.eu, I = c.in, v = c.vf || 0, ds = (c.l.s - E.l.s) * PASSO, junto = c.l.r === E.l.r, ve = E.vf || 0; c.fecha = undefined;
    const para = () => { I.ac = 0; I.nitro = 0; I.fr = v > .6 ? 1 : 0; c.preso = 0; }, teto = x => { if (v > x) { I.ac = 0; I.nitro = 0; I.fr = v > x + 3 ? .7 : 0; } };
    if (this.fim) { para(); return; }
    if (this.calma > 0) { /* perdeu você de vista: roda devagar, procurando */ teto(junto && ds > -40 && ds < 0 ? 6 : 13); c.preso = 0; return; }
    // você entrou numa rua lateral e ela não: vai esperar na saída
    if (E.l.r >= 0 && c.l.r < 0) { const r = P.ramos.find(q => q.id === E.l.r); if (r && c.l.s > r.de + 4) { const f = (r.ate + 5 - c.l.s) * PASSO; if (c.viu) { if (f < 3) para(); else if (f < v * v / 13 + 6) teto(Math.max(4, Math.sqrt(f * 11))); return; } teto(17); return; } }
    if (!junto) { if (ds > 60) teto(9); return; }
    if (ds > 90) { teto(Math.max(4, ve - 14)); c.preso = 0; return; }
    // bote: cada uma tem a sua vez de passar e fechar; fora dela, fica atrás, na pressão
    const vez = (this.t * .9 + this.pol.indexOf(c) * 5.3) % 13 < 6.2 && !this.pol.some(o => o !== c && !o.dorme && o.l.r === E.l.r && (o.l.s - E.l.s) * PASSO > 2 && (o.l.s - E.l.s) * PASSO < 40);
    if (!vez && ds < -2 && ds > -26 && ve > 6) { teto(ve + (ds < -13 ? 2.5 : -.5)); if (ds > -13) I.nitro = 0; return; }
    if (ds > 3.5) { c.fecha = E.l.lat; teto(!vez && ds < 24 ? ve + 3 : Math.max(ve < 5 ? 0 : 9, ve - (ds > 26 ? 7 : ds < 9 ? 1.2 : 3))); if (ve < 4 && ds < 11) para(); if (v < 1.5) c.preso = 0; return; }
    if (ds > -5.5) { /* ao lado: aperta um pouco, solta, aperta de novo */ const s = Math.sign(c.l.lat - E.l.lat) || 1, ap = (this.t + c.hab * 40) % 5 < 2.4; c.fecha = E.l.lat + s * (ap ? 1.55 : 2.5); if (ve < 4.5) { if (v > ve + 1) para(); c.preso = 0; } return; }
    if (ds > -14 && ve < 4) { teto(5); c.preso = 0; }
  }
  passo(dt) {
    const C = this.C, E = C.eu, N = this.N; this.pinta(); if (C.estado !== 'conta') this.heli.passo(dt, this.hve, C.cen.noite || 0); if (C.estado !== 'corre' || this.fim) return; this.t += dt; if (this.t > 1.6 && !this.abriu) { this.abriu = 1; C.ui.aviso('Suma da vista delas 3 vezes. Rua coberta é esconderijo'); } const ativos = this.pol.filter(c => !c.dorme);
    // entrou numa rua lateral: quem estava colado vai atrás ou dá a volta; quem não viu passa reto
    if (E.l.r !== this.ramo) { const r = P.ramos.find(q => q.id === E.l.r); this.ramo = E.l.r; if (r) { let k = 0; for (const c of ativos) { const d = (E.l.s - c.l.s) * PASSO; c.viu = c.l.r < 0 && d > -20 && d < 55 && this.calma <= 0; c.sorte.set(r, c.viu && c.l.i < r.de + 2 && (k++ % 2 === 0 || Math.random() < .25)); } } }
    // um ramo que você não pegou também não interessa a elas
    if (E.l.r < 0) for (const r of P.ramos) if (r.de > E.l.i - 40 && r.de < E.l.i + 30) for (const c of ativos) if (!c.sorte.has(r)) c.sorte.set(r, false);
    const cob = this.cob = teto(E.l.i), hv = this.calma > 0 ? 0 : this.heli.ve(cob), quem = this.calma > 0 ? 0 : ativos.filter(c => this.ve(c)).length + hv; this.vista = quem; this.hve = hv; const lv0 = this.nivel;
    // parado debaixo de teto, sem ninguém vendo: escondido
    this.oculto = cob && !quem && this.calma <= 0 && Math.abs(E.vf || 0) < 2.6 ? (this.oculto || 0) + dt : 0; const naVaga = this.oculto && this.vagas.some(v => Math.hypot(v[1][0] - E.p.x, v[1][2] - E.p.z) < 4.5);
    if (quem) this.calor = Math.min(5, this.calor + dt / 45); this.pico = Math.max(this.pico, this.nivel);
    // helicóptero: a partir do nível 3, em voltas; não entra em trecho de túnel
    { const i = E.l.e, tn = (() => { for (let k = -20; k < 130; k += 6) if (bairroDe(P.zona[cl(i + k, 0, P.fim)]) === 'tunel') return 1; return 0; })(), H = this.heli; this.hT -= dt; if (!H.estado && this.nivel >= 3 && this.hT <= 0 && !tn && this.calma <= 0 && i > 100 && i < P.fim - 130) { H.chega(); this.hT = 40; if (this.nivel === lv0) C.ui.aviso('Helicóptero a caminho: suma debaixo de teto'); efeito('radio', .8); } else if (H.estado === 1 && (tn || this.hT <= 0)) { H.vai(); this.hT = 28; } }
    if (this.calma > 0) { this.calma -= dt; if (this.calma <= 0) { this.some = 0; for (const c of ativos) if ((c.l.s - E.l.s) * PASSO < -150 || c.destruido > 0) this.chama(c); C.ui.aviso(this.vezes === VEZES - 1 ? 'Última perseguição: elas voltaram' : 'A polícia achou você de novo'); efeito('radio', .7); } }
    else {
      const esc = this.oculto ? naVaga ? 2.5 : 1.8 : E.l.r >= 0 ? (P.ramos.find(q => q.id === E.l.r)?.segredo ? 1.9 : 1.3) : 1; if (quem) this.contato = 1; else if (!this.contato) this.sem = (this.sem || 0) + dt; if (this.contato || this.sem > 16) this.some = cl(this.some + (quem ? -dt * .45 : dt * esc / N.some), 0, 1);
      if (this.some >= 1) { this.vezes++; this.some = 0; if (this.vezes >= VEZES) { this.acaba(1); return; } this.calor = Math.max(1, this.calor - (this.oculto ? 1.6 : 1)); this.calma = this.oculto ? 13 : 9; this.contato = 0; this.sem = 0; C.ui.aviso(`Despistou! Falta${VEZES - this.vezes > 1 ? 'm' : ''} ${VEZES - this.vezes}`); efeito('vai'); }
      // reforço: quem quebrou ou ficou muito para trás volta por trás, fora da vista
      if (this.t > 14 && !((this.tr -= dt) > 0)) { this.tr = 1; for (const c of ativos) { const d = (c.l.s - E.l.s) * PASSO; if (d < -230 && E.l.r < 0 && this.some < .15) { if (this.chama(c)) { this.tr = 9; break; } } } }
    }
    // cada nível põe mais viatura na rua, sempre vindo de longe
    if (this.calma <= 0 && this.t > 5 && ativos.length < Math.min(this.pol.length, N.ini + [0, 1, 1, 2, 3][this.nivel - 1]) && !((this.tn = (this.tn || 0) - dt) > 0)) { this.tn = 1; const c = this.pol.find(c => c.dorme); if (c && E.l.r < 0) this.chama(c); }
    if (this.nivel > lv0) C.ui.aviso(`Procurado ${this.nivel}: ${['', '', 'mais uma viatura', 'helicóptero na busca', 'reforço chegando', 'todas atrás de você'][this.nivel]}`);
    for (const [k, c] of this.pol.entries()) c.hab = N.hab - k * .008 + (this.nivel - 1) * .013;
    // cercado: quase parado com viatura encostada
    const perto = this.calma > 0 ? 0 : ativos.filter(c => c.p.distanceTo(E.p) < 7.5 && !(c.destruido > 0) && !c.caiu).length; this.cerco = perto && Math.abs(E.vf || 0) < 3.2 && !E.caiu && this.t > 9 ? this.cerco + dt * (perto > 1 ? 1.25 : 1) : Math.max(0, this.cerco - dt * 1.6); if (this.cerco > N.preso) { this.acaba(0); return; }
    if (E.l.r < 0 && E.l.i >= P.fim - 1) { this.acaba(2); return; }
    // longe, a viatura recupera; perto, anda no seu ritmo
    for (const c of ativos) { const d = (E.l.s - c.l.s) * PASSO, f = cl((d - 35) / 90, 0, 1); c.extra.vel = 1.03 + f * .16; c.extra.gana = [1.05, 1.15, 1.25][C.nivel] + f * .5; }
    // próximas saídas e bloqueio à frente
    const i = E.l.i; this.rota = null; if (E.l.r < 0) { const b = this.bl.find(b => b.i > i && b.i - i < 85 && !this.dito.has(b)); if (b && i > b.r.de - 62 && i < b.r.de + 2) { this.dito.add(b); C.ui.aviso(`Bloqueio na frente. Saia pela ${b.r.lado > 0 ? 'direita' : 'esquerda'}`); efeito('radio', .8); }
      let m = 1e9; for (const r of P.ramos) if (!r.segredo && !r.fora && r.de > i && r.de - i < 60 && r.de < m) { m = r.de; this.rota = [r.lado, r.nome, Math.round((r.de - i) * PASSO / 10) * 10, this.bl.some(b => b.r === r), this.esc.has(r)]; } }
  }
  // 0 preso, 1 despistou, 2 chegou ao fim
  acaba(como) { const C = this.C, E = C.eu; this.fim = 1; if (como) this.heli.vai(); this.como = como; E.fim = C.t; if (!como) { E.fora = C.t; E.v.multiplyScalar(.3); } for (const c of this.pol) c.fora ||= 0; C.acabou(E, como ? 1 : 2); }
  // luzes: alternam; com movimento reduzido ficam acesas, sem piscar
  pinta() { const t = this.C.t2 || this.t, noite = this.C.cen.noite || 0; brilho?.forEach(m => m.opacity = .07 + noite * .2); for (const [k, c] of [...this.pol, ...this.postas].entries()) { const on = !c.policia || !c.dorme && !(this.calma > 0) && !(c.destruido > 0) && c.vida.teto !== 0; c.sinal?.forEach((g, n) => { const q = on && (this.parado || ((t * 1.9 + k * .37) % 1 < .5) === !n); g.l.visible = q; g.a.visible = !q; g.h.visible = q; }); } }
  get texto() { return this.calma > 0 ? ['Elas te procuram', 'ga'] : this.oculto > .3 ? ['Escondido, fique parado', 'ga'] : this.cerco > .4 ? ['Cercado! Saia daí', 'pe'] : this.hve && this.vista === 1 ? ['Helicóptero te vê', 'pe'] : this.vista ? ['Na sua cola', 'pe'] : ['Sumindo de vista', 'ga']; }
}
export function montaFuga(C) { const N = NIVEL[C.nivel] || NIVEL[1]; return Array.from({ length: C.leve ? Math.min(3, N.max) : N.max }, (_, k) => new Carro(C.cena, { ...VIATURAS[k % 2] }, 'Ronda ' + (k + 1), C.efx)); }
