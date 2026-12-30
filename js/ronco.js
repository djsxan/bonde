// RONCO: motores gravados de verdade. Cada giro tem a sua gravação, com o pé no acelerador e sem; o jogo passa de uma para a outra.
// Rivais e trânsito têm som próprio, com distância, lado e efeito Doppler. O ambiente muda com o lugar.
import { turnoEm } from './turno.js';
import { P, Z } from './pista.js';
import { JEITO } from './carro.js';
import { Bairros } from './bairros.js';
import { comEscape } from './estilo.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
// g = gravação, tom = afinação, brilho = até onde vai o agudo, lim = giro máximo, corpo = reforço de grave (dB)
export const MOTORES = {
  // hatch velho de escape furado: rouco e áspero
  marmita: { g: 'dois', tom: 1, brilho: 6800, corpo: 4, rouco: 1.6, saida: .3, meio: [520, 4], lim: 6200, vol: 1 },
  // picape de obra: grave, preguiçosa, ronca no peito
  laje: { g: 've', tom: .86, brilho: 3600, corpo: 9, rouco: .7, saida: .23, meio: [240, 3], lim: 5000, vol: 1.12 },
  // sedã turbinado: agudo, esportivo, sopra quando tira o pé
  rabiola: { g: 'mini', tom: 1.06, brilho: 11000, corpo: 3, rouco: .8, saida: .31, meio: [1500, 4], turbo: 1, lim: 6900, vol: 1.12 },
  // van a diesel: bate pino e vibra
  fujao: { g: 'diesel', tom: .56, g2: 'dois', v2: .3, tom2: .72, brilho: 4200, corpo: 6, rouco: .3, saida: .32, meio: [900, 3], lim: 4100, vol: 1.15 },
  // táxi bem cuidado: liso e discreto
  amarelinho: { g: 'quatro', tom: .95, brilho: 3000, corpo: 3, rouco: 0, meio: [2300, -7], lim: 6000, vol: 1.6 },
  // compacto antigo de motor atrás: metálico e oco
  vovo: { g: 'dois', tom: 1.2, g2: 'quatro', v2: .4, tom2: 1.1, brilho: 5200, corpo: -5, rouco: 1, saida: .36, meio: [1050, 8], lim: 5000, vol: .95 },
  gato: { ev: 1, lim: 9000, vol: 2 },
  onibus: { g: 'diesel', tom: 1, brilho: 3200, corpo: 6, lim: 2400, vol: 1.2 }, moto: { g: 'moto', tom: 1, brilho: 7000, corpo: 0, lim: 7200, vol: .8 },
};
/* viaturas: a gravação dos dois sedãs */ MOTORES.executivo = MOTORES.amarelinho; MOTORES.jipao = MOTORES.rabiola;
const CURVA = new Map(), rasga = k => { let c = CURVA.get(k); if (!c) { c = new Float32Array(513); for (let i = 0; i < 513; i++) { const x = i / 256 - 1, d = 1 + k * 2.6; c[i] = (Math.tanh(x * d + k * .12) - Math.tanh(k * .12)) / Math.tanh(d) * (1 - k * .1); } CURVA.set(k, c); } return c; };
class Voz { // um motor tocando
  constructor(A, id, saida, rico, fita) {
    this.A = A; this.id = id; { const [q, n] = id.split('|'); this.m = comEscape(MOTORES[q], q, +n); } this.fita = fita; const m = this.m; this.e = A.createGain(); this.f = A.createBiquadFilter(); this.f.type = 'lowpass'; this.f.Q.value = .4; this.f.frequency.value = 5000; this.gr = A.createBiquadFilter(); this.gr.type = 'lowshelf'; this.gr.frequency.value = 160; this.gr.gain.value = m.corpo || 0; this.g = A.createGain(); this.g.gain.value = 0; let u = this.e; if (rico && m.rouco) { /* escape aberto: a gravação satura como num cano furado */ const w = A.createWaveShaper(), n = A.createGain(); w.curve = rasga(m.rouco); n.gain.value = 2.2; u.connect(n); n.connect(w); const z = A.createGain(); z.gain.value = m.saida || .3; w.connect(z); u = z; } if (m.meio) { const b = A.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = m.meio[0]; b.Q.value = .8; b.gain.value = m.meio[1]; u.connect(b); u = b; } u.connect(this.gr); this.gr.connect(this.f); this.f.connect(this.g); this.pan = A.createStereoPanner?.(); if (this.pan) { this.g.connect(this.pan); this.pan.connect(saida); } else this.g.connect(saida); this.l = [];
    fita.quando(() => { if (this.morta) return; if (m.ev) { /* elétrico: zunido de trem de verdade, gravado de dentro do vagão */ const s = fita.laco(fita.lei.trem, this.e, 1); this.l.push({ s, on: 1 }); return; } const pega = (l, on, v = 1, tom = m.tom) => { const x = rico ? l : l.filter((o, i) => !(i % 3) || i === l.length - 1); x.forEach((o, i) => { const g = A.createGain(); g.gain.value = 0; g.connect(this.e); this.l.push({ s: fita.laco(o, g, 1, 0), g, on, v, tom, r: o.rpm, a: i ? x[i - 1].rpm : 0, b: i < x.length - 1 ? x[i + 1].rpm : 1e6 }); }); }; for (const [n, v, tom] of [[m.g, 1, m.tom], ...(m.g2 && rico ? [[m.g2, m.v2, m.tom2]] : [])]) { pega(fita.mot[n].on, 1, v, tom); if (rico) pega(fita.mot[n].off, 0, v, tom); } });
  }
  toca(rpm, carga, vol, dop = 1, pan = 0, abafa = 1) {
    const t = this.A.currentTime, h = .04, m = this.m; this.g.gain.setTargetAtTime(vol * m.vol, t, h); this.pan?.pan.setTargetAtTime(cl(pan, -1, 1), t, h); if (m.ev) { this.f.frequency.setTargetAtTime((700 + rpm * .35) * (m.brilho || 1) * abafa, t, h); for (const l of this.l) l.s.playbackRate.setTargetAtTime(cl(.55 + rpm / 5200, .4, 2.6) * dop, t, .06); return; }
    this.f.frequency.setTargetAtTime(cl(m.brilho * (.45 + carga * .55 + rpm / m.lim * .35) * abafa, 250, 15000), t, h); const L = Math.log, so = this.l.some(l => !l.on);
    for (const l of this.l) { const e = rpm * l.tom; let w = e < l.r ? l.a ? cl((L(e) - L(l.a)) / (L(l.r) - L(l.a)), 0, 1) : 1 : l.b > 1e5 ? 1 : cl((L(l.b) - L(e)) / (L(l.b) - L(l.r)), 0, 1); w = Math.sin(w * Math.PI / 2); if (so) w *= l.on ? Math.sqrt(carga) : Math.sqrt(1 - carga) * .72; l.g.gain.setTargetAtTime(w * l.v, t, h); l.s.playbackRate.setTargetAtTime(cl(e / l.r * dop, .35, 2.6), t, .025); }
  }
  fim() { this.morta = 1; this.g.gain.setTargetAtTime(0, this.A.currentTime, .05); setTimeout(() => { for (const l of this.l) try { l.s.stop(); } catch { } (this.pan || this.g).disconnect(); }, 400); }
}
// ---------- ambiente ----------
const LUG = z => z === Z.TUNEL || P.fundo || P.dentro ? 'tunel' : [Z.FLORESTA, Z.CASCATA, Z.VISTA, Z.CONDO, Z.ALTO, Z.SILV, Z.SERRA].includes(z) ? 'mata' : [Z.COPA, Z.IPANEMA, Z.LEBLON, Z.NIEMEYER, Z.CONRADO, Z.JOA, Z.BARRA, Z.RECREIO, Z.PONTE, Z.PORTO, Z.MAUA, Z.BOAVIAGEM, Z.ICARAI].includes(z) ? 'mar' : [Z.ROCINHA, Z.PRAZERES, Z.RAMOS, Z.GROTA, Z.CRUZEIRO].includes(z) ? 'morro' : [Z.VERMELHA, Z.BRASIL, Z.AMARELA, Z.JACARE].includes(z) ? 'via' : 'cidade';
export class Ronco {
  constructor(A, saida, fita) {
    this.A = A; this.fita = fita; this.sai = A.createGain(); this.sai.connect(saida); this.mot = A.createGain(); this.mot.gain.value = .95; this.mot.connect(this.sai); this.amb = A.createGain(); this.amb.gain.value = .9; this.amb.connect(this.sai); this.outros = []; this.px = 0; this.ac = 0; this.rpm = 900;
    // túnel e prédios: eco curto gerado, sem gravação
    const n = A.sampleRate * 2.3 | 0, ir = A.createBuffer(2, n, A.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) * (i < 900 ? i / 900 : 1); } this.rev = A.createConvolver(); this.rev.buffer = ir; this.revG = A.createGain(); this.revG.gain.value = 0; this.mot.connect(this.rev); { const g = A.createGain(); g.gain.value = .4; this.amb.connect(g); g.connect(this.rev); } this.rev.connect(this.revG); this.revG.connect(this.sai);
    const le = (k, o) => fita.leito(k, { sai: this.amb, ...o });
    this.L = { cidade: le('cidade'), via: le('via'), voz: le('gente', { hp: 250 }), mar: le('mar'), cig: le('cigarra', { lp: 5200 }), ave: le('ave'), vento: le('vento', { vel: 1.5, hp: 90 }), vento2: le('via', { vel: 1.7, hp: 1100 }), rola: le('trem', { vel: 1.25, lp: 420 }), rola2: le('via', { vel: 1.3, lp: 1800 }), brita: le('brita'), chuva: le('chuva'), pinga: le('pinga'), torcida: le('torcida'), pneu: le('pneu'), arrasta: le('arrasta') };
    this.bai = new Bairros(A, this.amb, fita, [this.mot], !!window.matchMedia?.('(pointer:coarse)').matches);
  }
  prova(id) { this.pv?.fim(); clearInterval(this.pt); const v = this.pv = new Voz(this.A, id, this.mot, 1, this.fita), L = v.m.lim, t0 = this.A.currentTime, ev = v.m.ev; this.pt = setInterval(() => { const t = this.A.currentTime - t0, g = t < .5 ? 0 : t < 1.1 ? (t - .5) / .6 : t < 1.5 ? 1 - (t - 1.1) * 1.6 : t < 2.4 ? .36 + (t - 1.5) * .72 : Math.max(0, 1 - (t - 2.4) * 1.5); if (t > 3.6) { clearInterval(this.pt); v.fim(); this.pv = null; return; } v.toca(ev ? g * 5200 : L * (.14 + .8 * g), t > .5 && t < 1.1 || t > 1.5 && t < 2.4 ? 1 : .1, (ev ? .12 : .3) + g * .4); if (v.m.estalo && !v.pip && t > 2.5) { v.pip = 1; for (let i = 0; i < 1 + v.m.estalo * 3; i++) this.fita.tiro('estalo', .35, { vel: 1.1, at: i * .13, sai: this.mot }); } }, 30); }
  // chamado a cada quadro com a corrida inteira
  passo(C, dt, cam, on) {
    const A = this.A, t = A.currentTime, c = C.eu, v = Math.abs(c.vf || 0), set = (g, x, h = .12) => g.gain.setTargetAtTime(Math.max(0, x), t, h); const vid = c.m.id + '|' + (c.m.est?.[2] || 0); if (this.id !== vid) { this.voz?.fim(); this.voz = new Voz(A, vid, this.mot, 1, this.fita); this.id = vid; }
    const m = this.voz.m, morto = c.destruido > 0 || c.caiu, ac = on && !morto ? c.in.ac : 0, tr = c.troca > 0; this.ac += ((tr ? .1 : ac) - this.ac) * Math.min(1, 14 * dt); const alvo = !on ? 850 * m.lim / 6300 : m.ev ? v * 160 : cl(c.rpm * m.lim * (.94 + (c.derrapa > 6 && ac ? .1 : 0)), 820 * m.lim / 6300, m.lim * 1.03) * (1 + this.ac * .01); this.rpm += (alvo - this.rpm) * Math.min(1, (alvo < this.rpm ? 11 : 9) * m.lim / 6200 * dt);
    this.voz.toca(this.rpm * (1 - (c.motor || 0) * .03 + (c.motor > .4 ? Math.random() * .05 : 0)), this.ac, morto ? 0 : on ? m.ev ? .06 + Math.min(.34, v * .008) + this.ac * .2 : .36 + this.ac * .5 : .2, 1, 0, 1);
    // turbina: enche com o pé embaixo e solta o ar quando ele sai
    if (m.turbo && on) { this.press = (this.press || 0) + (this.ac * c.rpm - (this.press || 0)) * Math.min(1, 2.4 * dt); if (this.press > .5 && ac < .2 && !(this.esp > t)) { this.esp = t + .7; this.fita.trecho('chuva', .5 * this.press, .38, { vel: 1.5, hp: 1800, sobe: .08, sai: this.mot }); this.press *= .2; } }
    // estalo no escape ao tirar o pé com giro alto
    if (on && !m.ev && ac < .15 && this.antAc > .6 && c.rpm > .62) this.pip = Math.random() < (m.estalo ?? JEITO[c.m.id]?.estalo ?? 0) + .1 ? 1 + Math.random() * 5 * (m.estalo ?? JEITO[c.m.id]?.estalo ?? .2) | 0 : 0; this.antAc = ac; if (this.pip > 0 && Math.random() < dt * 13) { this.pip--; this.fita.tiro('estalo', .3 + Math.random() * .25, { vel: 1.1, sai: this.mot }); }
    const l = c.l, z = P.zona[l.i ?? 0], lug = LUG(z), ti = P.tipo[l.i ?? 0], L = this.L, k = (a, b = 0) => lug === a ? 1 : b;
    set(this.revG, lug === 'tunel' ? .75 : [Z.RIOBRANCO, Z.CASTELO, Z.CHILE].includes(z) ? .16 : lug === 'cidade' || lug === 'morro' ? .07 : 0, .3); const q = lug === 'tunel' ? .1 : 1;
    const mata = k('mata'), noite = C.cen.noite || 0, chove = C.cen.chove || 0; set(L.cidade.g, (k('cidade') * .34 + k('morro') * .2 + k('mar') * .1) * q, .5); set(L.via.g, k('via') * .3 * q, .5); set(L.voz.g, (C.vida?.bar || 0) * .3, .4); set(L.mar.g, k('mar') * .5 * (P.fundo ? 0 : 1), .6); set(L.ave.g, (mata * .16 + k('morro') * .04 + (C.vida?.sol && turnoEm(c.l.i ?? 0) === 0 ? .07 : 0)) * (1 - noite) * (1 - chove), .8); set(L.cig.g, mata * .05 * (1 - chove), .8); C.torcida = Math.max(0, (C.torcida || 0) - dt * .22); set(L.torcida.g, C.torcida * .55, .3); set(L.pinga.g, P.fundo ? 1.1 : 0, .4);
    set(L.vento.g, Math.min(.5, v * v / 4600) * (lug === 'tunel' ? .6 : 1) + (c.chao ? 0 : .2)); set(L.vento2.g, Math.min(.34, v * v / 7600)); L.vento.vel(1.2 + v * .014); L.vento2.vel(1.4 + v * .012);
    const ped = ['pedra', 'beco'].includes(ti) || z === Z.SANTA || z === Z.SILV, ter = ['terra', 'areia'].includes(ti), chao = c.chao && on ? 1 : 0; set(L.rola.g, chao * Math.min(.55, v * .013)); set(L.rola2.g, chao * (ter ? .3 : 1) * Math.min(.32, v * .007)); set(L.brita.g, chao * (ter ? Math.min(.9, v * .05) : 0)); L.rola.vel(.8 + v * .016); L.rola2.vel(.8 + v * .016); L.brita.vel(.75 + v * .012);
    this.junta = (this.junta || 0) + v * dt; if (chao && this.junta > (ped ? 1.5 : lug === 'via' || z === Z.PONTE ? 12 : 40)) { this.junta = 0; if (v > 4) { this.fita.tiro('leve', ped ? .07 : .12, { vel: .7, lp: ped ? 420 : 260, q: 0, sai: this.amb }); if (!ped) this.fita.tiro('leve', .1, { vel: .66, lp: 260, q: 0, at: 2.6 / v, sai: this.amb }); } }
    // pneu: canta no asfalto, arrasta quando a roda trava, espalha pedra na terra
    { const d = on && c.chao && !(c.destruido > 0) ? Math.max(0, (c.derrapa || 0) - 1.2) : 0, tr2 = c.travT || c.travF, mol = ter ? 0 : 1 - chove * .7, a = Math.min(.8, d * .062) * mol; set(L.pneu.g, a * (tr2 ? .35 : 1), .06); set(L.arrasta.g, tr2 ? Math.min(.8, d * .09) * mol : 0, .05); L.pneu.vel(.86 + Math.min(.26, d * .016) + Math.random() * .02); L.arrasta.vel(.9 + Math.min(.2, v * .005)); if (ter && d) set(L.brita.g, Math.min(1.1, .3 + d * .08), .06); if (chove > .3 && d) set(L.chuva.g, .5 + Math.min(.4, d * .05), .1); if (c.patina && !this.pat && mol > .5) this.fita.tiro('canto', .4); this.pat = c.patina; }
    if (!(chove > .3 && c.derrapa > 1.2)) set(L.chuva.g, chove * .62 * (P.fundo ? .15 : 1), .8);
    this.bai.passo(C, dt, cam, on);
    // rivais e trânsito por perto: quatro vozes no celular, seis no PC
    const X = cam.position, e = cam.matrixWorld.elements, rx = e[0], rz = e[2], per = []; if (on) { for (const o of C.carros) if (o !== c && !o.caiu && !(o.destruido > 0)) per.push([o, o.p, o.v, o.m.id + '|' + (o.m.est?.[2] || 0), .25 + Math.min(1, o.rpm || .5) * .75, 1]); for (const o of C.traf) if (o.m.visible && !(o.cr?.parou)) { const a = o.an ?? P.a[cl(o.s | 0, 0, P.n - 1)], u = o.va ?? o.v; per.push([o, o.m.position, o.cr ? o.cr.v : { x: Math.sin(a) * u, z: -Math.cos(a) * u }, o.bus || o.bau ? 'onibus' : o.moto ? 'moto' : 'amarelinho', .42, o.bus ? 1 : .6]); } } for (const p of per) p.d = Math.hypot(p[1].x - X.x, p[1].y - X.y, p[1].z - X.z); per.sort((a, b) => a.d - b.d); const per4 = per.filter(p => p.d < 70).slice(0, C.leve ? 4 : 6);
    for (const o of this.outros) if (o.q && !per4.some(p => p[0] === o.q)) { o.q = null; o.v.toca(1500, 0, 0); o.ocio = 0; } for (const p of per4) { let o = this.outros.find(o => o.q === p[0]); if (!o) { o = this.outros.find(o => !o.q && o.v.id === p[3]); if (!o) { if (this.outros.length > 9) { const i = this.outros.findIndex(o => !o.q); if (i < 0) continue; this.outros[i].v.fim(); this.outros.splice(i, 1); } if (this.novo > t) continue; this.novo = t + .12; o = { v: new Voz(A, p[3], this.mot, 0, this.fita) }; this.outros.push(o); } o.q = p[0]; o.ld = p.d; } const dx = (p[1].x - X.x) / (p.d || 1), dz = (p[1].z - X.z) / (p.d || 1), vr = (p[2].x - c.v.x) * dx + (p[2].z - c.v.z) * dz, dop = cl(340 / (340 + vr * 1.2), .8, 1.28), vol = .62 * p[5] / (1 + (p.d / 6.5) ** 1.5); o.v.toca(p[4] * o.v.m.lim, .75, vol, dop, dx * rx + dz * rz, cl(1.4 - p.d / 60, .25, 1)); if (o.ld < 6 && p.d >= o.ld && !o.pas && Math.abs(vr) > 11) { o.pas = 1; this.fita.trecho('via', .75, .6, { pan: dx * rx + dz * rz, vel: 1.7, hp: 250, sai: this.amb }); } if (p.d > 12) o.pas = 0; o.ld = p.d; }
  }
  cala() { for (const l of Object.values(this.L)) l.g.gain.setTargetAtTime(0, this.A.currentTime, .1); this.outros.forEach(o => { o.v.toca(1500, 0, 0); o.q = null; }); }
}
