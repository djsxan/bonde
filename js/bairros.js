// BAIRROS: o som de cada lugar. Gravações reais: trânsito, gente ao longe, torcida, trem, bichos, batucada.
// E o eco: o ronco bate na parede dos prédios e volta, mais cedo quanto mais perto; some na esquina e cresce no túnel.
import { turnoEm } from './turno.js';
import { P, Z } from './pista.js';
const L = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v;
// ---------- paredes ----------
// as fachadas ficam numa malha de 8 m; daqui sai a distância do carro até a parede de cada lado
const chave = (x, z) => ((x >> 3) + 8192) * 16384 + (z >> 3) + 8192;
export function muro(ax, az, bx, bz) { const s = P.casa; if (!s) return; const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 6) || 1; for (let k = 0; k <= n; k++) s.add(chave(ax + (bx - ax) * k / n, az + (bz - az) * k / n)); }
export function distMuro(x, z, dx, dz, max = 44) { const s = P.casa; if (!s?.size) return max; for (let d = 5; d < max; d += 5) if (s.has(chave(x + dx * d, z + dz * d))) return d; return max; }
// ---------- jeito de cada bairro ----------
// gente: conversa; ac: o que se ouve de vez em quando e com que peso; rua: ônibus e carro ao longe
const B = {
  centro: { gente: .5, rua: .34, ac: { porta: 2, metal: 1 } }, boemia: { gente: .6, rua: .2, ac: { samba: 3, garrafa: 2, porta: 1 } }, orla: { gente: .3, rua: .22, ac: { porta: 1, samba: .5 } }, costa: { gente: 0, rua: .05, ac: { rajada: 2 } }, barra: { gente: .1, rua: .24, ac: { porta: 1 } }, mata: { gente: 0, rua: 0, ac: { rajada: 1 } },
  ladeira: { gente: .16, rua: .06, ac: { porta: 1, metal: 1 } }, morro: { gente: .4, rua: .1, ac: { samba: 2, porta: 2, metal: 2 } }, subur: { gente: .22, rua: .2, ac: { metal: 2, porta: 1, samba: 1 } }, via: { gente: 0, rua: .46, ac: {} }, porto: { gente: .1, rua: .2, ac: { metal: 3 } }, tijuca: { gente: .34, rua: .3, ac: { porta: 2, metal: 1 } }, estadio: { gente: .5, rua: .26, ac: { samba: 2 } }, tunel: { gente: 0, rua: .3, ac: {} },
};
const DE = Object.fromEntries([['centro', 'RIOBRANCO MARCO CASTELO CINE CHILE SAARA SAL NITCENTRO'], ['boemia', 'LAPA ARCOS LAVRADIO'], ['orla', 'COPA IPANEMA LEBLON COPAIN IPAIN SCONRADO CONRADO BEIRAMAR ICARAI'], ['costa', 'NIEMEYER JOA PONTE JOATINGA BOAVIAGEM'], ['barra', 'BARRA RECREIO BARRINHA'], ['mata', 'FLORESTA CASCATA VISTA CONDO ALTO SILV SERRA HORTO'], ['ladeira', 'SANTA GAVEA'], ['morro', 'ROCINHA PRAZERES GROTA CRUZEIRO'], ['subur', 'RAMOS PENHA INHAUMA ENCANTADO'], ['via', 'VERMELHA BRASIL AMARELA JACARE MARE'], ['porto', 'PORTO MAUA'], ['tijuca', 'TIJUCA GRAGOATA'], ['estadio', 'MARACANA'], ['tunel', 'TUNEL']].flatMap(([b, l]) => l.split(' ').map(z => [Z[z], b])));
export const bairroDe = z => DE[z] || 'subur';
export class Bairros {
  constructor(A, sai, fita, fontes, leve) {
    this.A = A; this.sai = sai; this.fita = fita; this.px = 1; this.b = ''; this.tq = 0; this.fr = new WeakMap(); this.leve = leve;
    // eco de parede: o som sai, bate no prédio e volta do lado dele, sem os agudos
    this.eco = [-1, 1].map(s => { const e = A.createDelay(.5), f = A.createBiquadFilter(), h = A.createBiquadFilter(), g = A.createGain(), r = A.createGain(), p = A.createStereoPanner?.(); e.delayTime.value = .1; f.type = 'lowpass'; f.frequency.value = 2300; h.type = 'highpass'; h.frequency.value = 170; g.gain.value = 0; r.gain.value = 0; for (const x of fontes) x.connect(e); e.connect(h); h.connect(f); f.connect(g); f.connect(r); r.connect(e); if (p) { p.pan.value = s * .75; g.connect(p); p.connect(sai); } else g.connect(sai); return { e, g, r }; });
    const le = (k, o) => fita.leito(k, { sai, pan: true, ...o }); this.rua = le('via', { lp: 900, vel: .85 }); this.trilho = le('trem'); this.gente = le('gente', { hp: 220 }); this.coro = le('torcida', { lp: 1500 }); this.grilo = le('cigarra', { vel: .8 });
  }
  // ---------- o que acontece de vez em quando ----------
  faz(n) {
    const s = L(-.95, .95), w = L(.5, 1), F = this.fita, o = { pan: s, sai: this.sai };
    if (n === 'porta') F.tiro('porta', .16 * w, { ...o, lp: 2600 });
    if (n === 'metal') F.tiro('metal', .1 * w, { ...o, lp: 3200 });
    if (n === 'garrafa') F.tiro('caco', .08 * w, o);
    if (n === 'rajada') F.trecho('vento', .5 * w, 2.6, { ...o, ate: -s, vel: 1.3, sobe: .5 });
    if (n === 'samba') for (let i = 0; i < 32; i++) { const at = i * .13 + L(0, .008), p = { ...o, at, lp: 2400 }; if (i % 8 === 0) F.tiro('surdo', .1 * w, { ...p, vel: 1.12 }); if (i % 8 === 4) F.tiro('surdo', .16 * w, { ...p, vel: .92 }); F.tiro('caixa', (i % 4 === 3 ? .07 : .03) * w, p); if ('1011011010110101'[i % 16] === '1') F.tiro('tamborim', .05 * w, p); }
  }
  roda(g) { for (let i = 0; i < 32; i++) { const o = { sai: this.sai, pan: L(-.2, .2), at: i * .13 + L(0, .008), lp: 3800 }, k = .5 * g; if (i % 8 === 0) this.fita.tiro('surdo', .5 * k, { ...o, vel: 1.12 }); if (i % 8 === 4) this.fita.tiro('surdo', .75 * k, { ...o, vel: .92 }); this.fita.tiro('caixa', (i % 4 === 3 ? .3 : .13) * k, o); if ('1011011010110101'[i % 16] === '1') this.fita.tiro('tamborim', .28 * k, o); } }
  // chamado a cada quadro, depois do motor
  passo(C, dt, cam, on) {
    const A = this.A, t = A.currentTime, c = C.eu, z = P.zona[c.l.i ?? 0], nb = bairroDe(z), tu = turnoEm(c.l.i ?? 0), b = { ...B[nb], gente: B[nb].gente * [.75, 1, { centro: .3, porto: .3, boemia: 1.5, morro: 1.1, orla: .8 }[nb] || .6][tu], rua: B[nb].rua * [1.15, 1, .7][tu], ac: { ...B[nb].ac, ...(tu === 0 && B[nb].ac.porta ? { metal: 3, porta: 3 } : {}) } }, set = (l, x, h = .5) => l?.g.gain.setTargetAtTime(Math.max(0, x), t, h), v = Math.abs(c.vf || 0), noite = C.cen.noite || 0, chove = C.cen.chove || 0, seca = 1 - chove * .7; this.b = nb;
    // eco: de dez em dez quadros mede a rua de cada lado
    if (this.tq++ % 8 === 0) { const s = Math.sin(c.l.a ?? c.yaw), k = Math.cos(c.l.a ?? c.yaw), tn = nb === 'tunel', w = (P.w[c.l.i] || 12) / 2; this.eco.forEach((e, j) => { const q = j ? 1 : -1, d = tn ? Math.max(2, w - q * (c.l.lat || 0)) : c.chao || c.solto3 ? distMuro(c.p.x, c.p.z, k * q, s * q) : 44, x = d < 44 ? 1 / (1 + (d / 11) ** 2) : 0; e.d = d; e.g.gain.setTargetAtTime(on ? (tn ? .32 : .62 * x) : 0, t, .07); e.e.delayTime.setTargetAtTime(cl(d * 2 / 340, .008, .3), t, .09); }); const g = this.eco[0].d < 30 && this.eco[1].d < 30 ? .34 : .06; for (const e of this.eco) e.r.gain.setTargetAtTime(tn ? .4 : g, t, .2); }
    // trânsito perto encorpa o fundo da rua
    let per = 0; if (on) for (const o of C.traf) { if (!o.m.visible) continue; const d = o.m.position.distanceTo(cam.position); if (d > 90) continue; per += (o.bus || o.bau ? 2 : 1) * (1 - d / 90); const u = Math.abs(o.va ?? o.v), a = this.fr.get(o); this.fr.set(o, u); }
    set(this.rua, (b.rua * .7 + Math.min(.3, per * .05)) * (on ? 1 : .6), .6);
    const ab = 1 / (1 + (v / 26) ** 2); /* correndo, o vento cobre a conversa */ set(this.gente, b.gente * .42 * ab * seca, .7);
    const bicho = noite * seca * ({ mata: 1, ladeira: .7, subur: .3, costa: .25, morro: .25, barra: .3 }[nb] || 0); set(this.grilo, bicho * .09, 1);
    // o estádio canta em dia de jogo e resmunga nos outros
    const M = P.estadio; if (M && this.coro) { const dx = M[0] - cam.position.x, dz = M[1] - cam.position.z, d = Math.max(0, Math.hypot(dx, dz) - 130), jogo = P.evs?.some(e => e.t === 'jogo') ? 1 : .45, g = jogo * .8 / (1 + (d / 90) ** 2); set(this.coro, g, .4); this.coro.k.frequency.setTargetAtTime(700 + 2200 / (1 + d / 60), t, .3); this.coro.p?.pan.setTargetAtTime(cl(C.ladoDe(M[0], M[1]), -1, 1) * .7, t, .3); } else set(this.coro, 0);
    const T = P.trem; if (T?.on) { const d = Math.hypot(T.x - cam.position.x, T.y - cam.position.y, T.z - cam.position.z), g = 1 / (1 + (d / 26) ** 2), l = C.ladoDe(T.x, T.z); set(this.trilho, g * 1.1, .15); this.trilho.p?.pan.setTargetAtTime(l * .8, t, .2); } else { set(this.trilho, 0, .3); }
    // roda de samba na calçada: toca enquanto você passa por perto
    if (on && C.vida?.samba > .15 && !(this.sb > t)) { this.sb = t + 4.1; this.roda(C.vida.samba); }
    // vida do bairro
    this.px -= dt; if (this.px < 0 && on) { this.px = L(3, 8) * (this.leve ? 1.5 : 1); const l = Object.entries(b.ac).filter(([n]) => (noite > .6 ? !['metal'].includes(n) : !['garrafa', 'samba'].includes(n) || C.cen.noite > .3 || nb === 'morro') && (n !== 'samba' || C.vida?.samba !== undefined ? n !== 'samba' && true : !(this.sb > t))); let r = Math.random() * l.reduce((a, [, p]) => a + p, 0); for (const [n, p] of l) if ((r -= p) < 0) { if (n === 'samba') this.sb = t + 14; this.faz(n); break; } }
  }
  cala() { for (const l of [this.rua, this.trilho, this.gente, this.coro, this.grilo]) l?.g.gain.setTargetAtTime(0, this.A.currentTime, .1); }
}
