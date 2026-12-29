// BAIRROS: o som de cada lugar. Tudo calculado na hora, sem gravação: gente falando ao longe, torcida, sino, trem, avião, maritaca, grilo.
// E o eco: o ronco bate na parede dos prédios e volta, mais cedo quanto mais perto; some na esquina e cresce no túnel.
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
  centro: { gente: .5, rua: .34, ac: { buzina: 3, apito: 1, freio: 3, sino: 1, grito: 2, porta: 2 } },
  boemia: { gente: .6, rua: .2, ac: { buzina: 1, pandeiro: 3, risada: 3, garrafa: 2, cao: 1 } },
  orla: { gente: .3, rua: .22, ac: { gaivota: 3, buzina: 1, grito: 2, freio: 1, apito: 1, maritaca: 1 } },
  costa: { gente: 0, rua: .05, ac: { gaivota: 3, rajada: 3 } },
  barra: { gente: .1, rua: .24, ac: { buzina: 1, gaivota: 1, freio: 2, quero: 2 } },
  mata: { gente: 0, rua: 0, ac: { passaro: 6, maritaca: 2, macaco: 1, galho: 1 } },
  ladeira: { gente: .16, rua: .06, ac: { cao: 4, passaro: 2, maritaca: 1, galo: 1, porta: 1 } },
  morro: { gente: .4, rua: .1, ac: { cao: 4, galo: 2, baile: 4, mototaxi: 3, risada: 2, grito: 1, porta: 2 } },
  subur: { gente: .22, rua: .2, ac: { cao: 4, buzina: 1, freio: 2, galo: 1, portao: 2, pandeiro: 1 } },
  via: { gente: 0, rua: .46, ac: { carreta: 4, freio: 3, buzina: 1, aviao: 2 } },
  porto: { gente: .1, rua: .2, ac: { navio: 2, gaivota: 3, guindaste: 2, freio: 1 } },
  tijuca: { gente: .34, rua: .3, ac: { buzina: 2, freio: 4, maritaca: 2, sino: 1, porta: 2, cao: 1 } },
  estadio: { gente: .5, rua: .26, ac: { apito: 1, corneta: 4, grito: 3, buzina: 2, freio: 1 } },
  tunel: { gente: 0, rua: .3, ac: { buzina: 2 } },
};
const DE = Object.fromEntries([['centro', 'RIOBRANCO MARCO CASTELO CINE CHILE SAARA SAL NITCENTRO'], ['boemia', 'LAPA ARCOS LAVRADIO'], ['orla', 'COPA IPANEMA LEBLON COPAIN IPAIN SCONRADO CONRADO BEIRAMAR ICARAI'], ['costa', 'NIEMEYER JOA PONTE JOATINGA BOAVIAGEM'], ['barra', 'BARRA RECREIO BARRINHA'], ['mata', 'FLORESTA CASCATA VISTA CONDO ALTO SILV SERRA HORTO'], ['ladeira', 'SANTA GAVEA'], ['morro', 'ROCINHA PRAZERES GROTA CRUZEIRO'], ['subur', 'RAMOS PENHA INHAUMA ENCANTADO'], ['via', 'VERMELHA BRASIL AMARELA JACARE MARE'], ['porto', 'PORTO MAUA'], ['tijuca', 'TIJUCA GRAGOATA'], ['estadio', 'MARACANA'], ['tunel', 'TUNEL']].flatMap(([b, l]) => l.split(' ').map(z => [Z[z], b])));
export const bairroDe = z => DE[z] || 'subur';
// ---------- vozes ----------
// uma boca: pulso da garganta passando por três ressonâncias. Muitas bocas juntas viram conversa de calçada ou coro
const VOG = [[730, 1090, 2440], [530, 1840, 2480], [390, 1990, 2550], [570, 840, 2410], [440, 1020, 2240]];
function boca(d, S, f0s, vog, t0, dur, g, sopro = .06) {
  const N = d.length, a = t0 * S | 0, n = dur * S | 0, R = VOG[vog].map((f, i) => { const r = Math.exp(-Math.PI * [90, 110, 170][i] / S), w = 2 * Math.PI * f / S; return [2 * r * Math.cos(w), -r * r, (1 - r) * [1, .55, .22][i], 0, 0]; }); let fa = Math.random();
  for (let i = 0; i < n; i++) { const u = i / n, f = f0s[0] + (f0s[1] - f0s[0]) * u + Math.sin(i / S * 34) * f0s[0] * .008; fa += f / S; if (fa > 1) fa -= 1; const e = (fa < .5 ? Math.sin(fa * 6.283) : 0) * (1 - fa) + (Math.random() - .5) * sopro, v = Math.min(1, u * 9, (1 - u) * 5) * g; let o = 0; for (const r of R) { const y = e * r[2] * 9 + r[0] * r[3] + r[1] * r[4]; r[4] = r[3]; r[3] = y; o += y; } d[(a + i) % N] += o * v; }
}
const norma = (d, v = .8) => { let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); if (m) for (let i = 0; i < d.length; i++) d[i] *= v / m; };
// o canto da torcida: melodia curta inventada para o jogo, sem letra
const CANTO = [[0, 0, .9], [1, 2, .4], [1.5, 4, .9], [2.5, 2, .4], [3, 0, .9], [4, -3, .9], [5, -1, .4], [5.5, 0, 1.4]];
function* fazVozes(A) {
  const S = 22050, conversa = A.createBuffer(1, S * 5, S), c = conversa.getChannelData(0); for (let k = 0; k < 16; k++) { const f = L(95, 235); let t = L(0, 2); while (t < 5) { const n = 2 + Math.random() * 7 | 0; for (let i = 0; i < n; i++) { const d = L(.09, .22), q = f * L(.85, 1.25); boca(c, S, [q, q * L(.85, 1.05)], Math.random() * 5 | 0, t % 5, d, L(.3, 1)); t += d * L(.8, 1.1); } t += L(.3, 1.4); } yield; } norma(c);
  const coro = A.createBuffer(1, S * 8, S), o = coro.getChannelData(0); for (let k = 0; k < 14; k++) { const f = (k % 3 ? 131 : 262) * L(.975, 1.025), a = L(0, .09); for (const [t, n, d] of CANTO) { const q = f * 2 ** (n / 12); boca(o, S, [q * .97, q], 3, t + a, d, L(.6, 1), .16); } yield; } for (const t of [0, 1.5, 3, 4, 5.5, 6.5, 7, 7.25]) for (let k = 0; k < 26; k++) { const i = (t + L(-.03, .035) + 8) % 8 * S | 0; for (let j = 0; j < 260; j++) o[(i + j) % o.length] += (Math.random() - .5) * .16 * Math.exp(-j / 55); } norma(o);
  return { conversa, coro };
}
export class Bairros {
  constructor(A, sai, ruido, fontes, sopro, bip, leve) {
    this.A = A; this.sai = sai; this.ru = ruido; this.sopro = sopro; this.bip = bip; this.px = 1; this.b = ''; this.tq = 0; this.fr = new WeakMap(); this.leve = leve;
    // eco de parede: o som sai, bate no prédio e volta do lado dele, sem os agudos
    this.eco = [-1, 1].map(s => { const e = A.createDelay(.5), f = A.createBiquadFilter(), h = A.createBiquadFilter(), g = A.createGain(), r = A.createGain(), p = A.createStereoPanner?.(); e.delayTime.value = .1; f.type = 'lowpass'; f.frequency.value = 2300; h.type = 'highpass'; h.frequency.value = 170; g.gain.value = 0; r.gain.value = 0; for (const x of fontes) x.connect(e); e.connect(h); h.connect(f); f.connect(g); f.connect(r); r.connect(e); if (p) { p.pan.value = s * .75; g.connect(p); p.connect(sai); } else g.connect(sai); return { e, g, r }; });
    this.rua = this.leito(ruido, 'lowpass', 150, .9, .5); this.trilho = this.leito(ruido, 'bandpass', 190, .8, .8); this.chia = this.leito(ruido, 'bandpass', 2600, 6, .9); this.grilo = this.pulsa(4300, 27); this.sapo = this.pulsa(980, 5.5);
    // as vozes entram aos pouquinhos, para não engasgar a largada
    const G = fazVozes(A), faz = () => { const r = G.next(); if (!r.done) return A.startRendering ? faz() : setTimeout(faz, 24); this.gente = this.leito(r.value.conversa, 'bandpass', 900, .35, 1); this.gente2 = this.leito(r.value.conversa, 'bandpass', 700, .35, .83); this.coro = this.leito(r.value.coro, 'lowpass', 1500, .4, 1); }; faz();
  }
  leito(buf, tipo, f, Q, vel = 1) { const A = this.A, s = A.createBufferSource(), k = A.createBiquadFilter(), g = A.createGain(), p = A.createStereoPanner?.(); s.buffer = buf; s.loop = true; s.playbackRate.value = vel; k.type = tipo; k.frequency.value = f; k.Q.value = Q; g.gain.value = 0; s.connect(k); k.connect(g); if (p) { g.connect(p); p.connect(this.sai); } else g.connect(this.sai); s.start(0, Math.random()); return { g, k, p }; }
  // bicho que canta em pulsos: grilo e sapo-martelo
  pulsa(f, r) { const A = this.A, o = A.createOscillator(), m = A.createGain(), l = A.createOscillator(), h = A.createGain(), l2 = A.createOscillator(), h2 = A.createGain(), m2 = A.createGain(), g = A.createGain(); o.frequency.value = f; m.gain.value = .5; l.frequency.value = r; h.gain.value = .5; l.connect(h); h.connect(m.gain); m2.gain.value = .5; l2.frequency.value = L(.9, 1.6); h2.gain.value = .5; l2.connect(h2); h2.connect(m2.gain); g.gain.value = 0; o.connect(m); m.connect(m2); m2.connect(g); g.connect(this.sai); for (const x of [o, l, l2]) x.start(); return { g }; }
  // ---------- o que acontece de vez em quando ----------
  faz(n) {
    const s = L(-.95, .95), w = L(.5, 1), b = (...a) => this.bip(...a), v = (...a) => this.sopro(...a);
    switch (n) {
      case 'buzina': { const f = L(330, 450), d = L(.1, .45), k = Math.random() < .4 ? 2 : 1; for (let i = 0; i < k; i++) for (const u of [1, 1.26]) b(f * u, f * u, d, .026 * w, 'sawtooth', s, i * (d + .09)); break; }
      case 'freio': v(4200, .55, .05 * w, s, 'highpass', .5); v(900, .25, .04 * w, s, 'bandpass', 2, .1); break; // ar do freio do ônibus
      case 'carreta': for (const f of [138, 174]) b(f, f * .985, L(.7, 1.3), .045 * w, 'sawtooth', s); break;
      case 'apito': b(2700, 2850, .28, .03 * w, 'square', s); b(2750, 2650, .42, .03 * w, 'square', s, .36); break;
      case 'sino': for (let k = 0; k < 3; k++) for (const [m, g, d] of [[.5, .5, 2.6], [1, .8, 2], [1.19, .6, 1.6], [1.5, .35, 1.2], [2, .5, .9], [2.74, .22, .5]]) b(392 * m, 392 * m, d, .022 * g * w, 'sine', s, k * 1.55); break;
      case 'grito': { const f = L(190, 330); b(f, f * 1.25, .16, .022 * w, 'sawtooth', s); b(f * 1.25, f * .9, .38, .024 * w, 'sawtooth', s, .15); v(1300, .4, .02, s, 'bandpass', 5, .12); break; }
      case 'risada': { const f = L(220, 380); for (let i = 0; i < 5; i++) { b(f * (1.2 - i * .06), f * (1 - i * .05), .1, .02 * w, 'triangle', s, i * .16); v(1500, .09, .02 * w, s, 'bandpass', 3, i * .16); } break; }
      case 'garrafa': b(3100, 3080, .5, .016 * w, 'sine', s); b(4700, 4680, .3, .01 * w, 'sine', s); break;
      case 'porta': v(230, .14, .16 * w, s, 'lowpass', 1); v(1700, .05, .04 * w, s, 'bandpass', 2); break;
      case 'portao': for (let i = 0; i < 9; i++) v(1500 + i * 60, .07, .035 * w, s, 'bandpass', 7, i * .075); break; // porta de aço enrolando
      case 'cao': { const f = L(380, 720), k = 2 + Math.random() * 4 | 0; for (let i = 0; i < k; i++) { b(f, f * .62, .12, .035 * w, 'sawtooth', s, i * L(.24, .3)); v(f * 2.4, .1, .05 * w, s, 'bandpass', 2.5, i * .27); } break; }
      case 'galo': { const f = L(560, 680); for (const [t, d, a, z] of [[0, .16, 1, 1.12], [.2, .16, 1.1, 1.25], [.4, .3, 1.35, 1.6], [.72, .75, 1.55, 1.05]]) b(f * a, f * z, d, .022 * w, 'sawtooth', s, t); break; }
      case 'baile': for (let i = 0; i < 16; i++) { if ([0, 3, 6, 10, 12].includes(i)) b(72, 42, .13, .12 * w, 'sine', s, i * .1); if ([3, 6, 10, 14].includes(i)) v(420, .05, .05 * w, s, 'bandpass', 2, i * .1); } break; // batida abafada vindo do alto
      case 'mototaxi': b(92, 210, 1.1, .035 * w, 'sawtooth', s); b(205, 120, .9, .03 * w, 'sawtooth', cl(s * 1.4, -1, 1), 1.1); break;
      case 'pandeiro': for (let i = 0; i < 12; i++) { v(6200, .05, (i % 4 ? .02 : .034) * w, s, 'highpass', .6, i * .14); if (i % 4 === 0) b(160, 110, .1, .06 * w, 'sine', s, i * .14); } break;
      case 'gaivota': for (let i = 0; i < 3; i++) b(1500, 900, .17, .024 * w, 'triangle', s, i * .23); break;
      case 'quero': for (let i = 0; i < 4; i++) { b(1900, 2600, .08, .02 * w, 'triangle', s, i * .2); b(2600, 1800, .09, .02 * w, 'triangle', s, i * .2 + .08); } break;
      case 'passaro': { const f = L(2300, 4900), k = 2 + Math.random() * 5 | 0; for (let i = 0; i < k; i++) b(f * L(1, 1.1), f * L(.75, 1.25), L(.06, .15), .032 * w, 'sine', s, i * .13); break; }
      case 'maritaca': { const k = this.leve ? 8 : 18; for (let i = 0; i < k; i++) { const f = L(2100, 3400); b(f, f * L(.7, .95), L(.05, .1), .014 * w, 'sawtooth', cl(s + i / k * .9 - .4, -1, 1), i * .085 + L(0, .05)); } break; } // bando passando
      case 'macaco': for (let i = 0; i < 4; i++) b(3600, 5400, .14, .015 * w, 'sine', s, i * .2); break; // mico
      case 'galho': v(1800, .05, .08 * w, s, 'bandpass', 2); v(900, .3, .03 * w, s, 'bandpass', .8, .06); break;
      case 'rajada': v(420, 2.4, .13 * w, s, 'bandpass', .7); break;
      case 'navio': b(116, 113, 2.2, .07 * w, 'sawtooth', s); b(174, 170, 2.2, .03 * w, 'sawtooth', s); break;
      case 'guindaste': b(640, 640, .3, .014, 'square', s); b(640, 640, .3, .014, 'square', s, .6); v(300, .5, .16 * w, s, 'bandpass', 3, 1.1); break;
      case 'aviao': v(260, 9, .24 * w, s, 'bandpass', .5); v(1500, 7, .05 * w, s, 'bandpass', .6, .6); break; // descendo para o Galeão
      case 'corneta': for (const u of [1, 1.5]) b(233 * u, 228 * u, L(.5, 1.1), .022 * w, 'sawtooth', s); break;
    }
  }
  // chamado a cada quadro, depois do motor
  passo(C, dt, cam, on) {
    const A = this.A, t = A.currentTime, c = C.eu, z = P.zona[c.l.i ?? 0], nb = bairroDe(z), b = B[nb], set = (l, x, h = .5) => l?.g.gain.setTargetAtTime(Math.max(0, x), t, h), v = Math.abs(c.vf || 0), noite = C.cen.noite || 0, chove = C.cen.chove || 0, seca = 1 - chove * .7; this.b = nb;
    // eco: de dez em dez quadros mede a rua de cada lado
    if (this.tq++ % 8 === 0) { const s = Math.sin(c.l.a ?? c.yaw), k = Math.cos(c.l.a ?? c.yaw), tn = nb === 'tunel', w = (P.w[c.l.i] || 12) / 2; this.eco.forEach((e, j) => { const q = j ? 1 : -1, d = tn ? Math.max(2, w - q * (c.l.lat || 0)) : c.chao || c.solto3 ? distMuro(c.p.x, c.p.z, k * q, s * q) : 44, x = d < 44 ? 1 / (1 + (d / 11) ** 2) : 0; e.d = d; e.g.gain.setTargetAtTime(on ? (tn ? .32 : .62 * x) : 0, t, .07); e.e.delayTime.setTargetAtTime(cl(d * 2 / 340, .008, .3), t, .09); }); const g = this.eco[0].d < 30 && this.eco[1].d < 30 ? .34 : .06; for (const e of this.eco) e.r.gain.setTargetAtTime(tn ? .4 : g, t, .2); }
    // trânsito perto encorpa o fundo da rua
    let per = 0; if (on) for (const o of C.traf) { if (!o.m.visible) continue; const d = o.m.position.distanceTo(cam.position); if (d > 90) continue; per += (o.bus || o.bau ? 2 : 1) * (1 - d / 90); const u = Math.abs(o.va ?? o.v), a = this.fr.get(o); if (o.bus && a > 3.2 && u <= 3.2 && d < 45) this.sopro(4200, .7, .16 * (1 - d / 50), C.ladoDe(o.m.position.x, o.m.position.z), 'highpass', .5); this.fr.set(o, u); }
    set(this.rua, (b.rua * .7 + Math.min(.3, per * .05)) * (on ? 1 : .6), .6);
    const ab = 1 / (1 + (v / 26) ** 2); /* correndo, o vento cobre a conversa */ set(this.gente, b.gente * .17 * ab * seca, .7); set(this.gente2, b.gente * .13 * ab * seca, .9);
    const bicho = noite * seca * ({ mata: 1, ladeira: .7, subur: .3, costa: .25, morro: .25, barra: .3 }[nb] || 0); set(this.grilo, bicho * .02, 1); set(this.sapo, (nb === 'mata' ? bicho : 0) * (.02 + chove * .02), 1);
    // o estádio canta em dia de jogo e resmunga nos outros
    const M = P.estadio; if (M && this.coro) { const dx = M[0] - cam.position.x, dz = M[1] - cam.position.z, d = Math.max(0, Math.hypot(dx, dz) - 130), jogo = P.evs?.some(e => e.t === 'jogo') ? 1 : .45, g = jogo * .5 / (1 + (d / 90) ** 2); set(this.coro, g, .4); this.coro.k.frequency.setTargetAtTime(700 + 2200 / (1 + d / 60), t, .3); this.coro.p?.pan.setTargetAtTime(cl(C.ladoDe(M[0], M[1]), -1, 1) * .7, t, .3); } else set(this.coro, 0);
    const T = P.trem; if (T?.on) { const d = Math.hypot(T.x - cam.position.x, T.y - cam.position.y, T.z - cam.position.z), g = 1 / (1 + (d / 26) ** 2), l = C.ladoDe(T.x, T.z); set(this.trilho, g * .7, .15); set(this.chia, g * .035, .15); this.trilho.p?.pan.setTargetAtTime(l * .8, t, .2); this.tr = (this.tr || 0) - dt; if (this.tr < 0 && g > .04) { this.tr = .74; for (const q of [0, .11]) this.sopro(210, .07, .3 * g, l, 'lowpass', 1.4, q); } if (g > .1 && !(this.bz > t)) { this.bz = t + 26; for (const f of [311, 392]) this.bip(f, f, .9, .06 * g + .02, 'sawtooth', l); } } else { set(this.trilho, 0, .3); set(this.chia, 0, .3); }
    // rua fechada junta fila e buzina
    if (on && !(this.fz > t) && P.evs?.some(e => !e.r && Math.abs(e.a - c.l.s) < 26)) { this.fz = t + L(1.4, 4); this.faz('buzina'); }
    // vida do bairro
    this.px -= dt; if (this.px < 0 && on) { this.px = L(.9, 3.1) * (this.leve ? 1.5 : 1); const l = Object.entries(b.ac).filter(([n]) => (noite > .6 ? !['maritaca', 'gaivota', 'passaro', 'macaco', 'quero', 'galo', 'portao'].includes(n) : !['garrafa'].includes(n)) && (n !== 'aviao' || !(this.av > t)) && (n !== 'sino' || !(this.si > t))); let r = Math.random() * l.reduce((a, [, p]) => a + p, 0); for (const [n, p] of l) if ((r -= p) < 0) { if (n === 'aviao') this.av = t + 50; if (n === 'sino') this.si = t + 45; this.faz(n); break; } }
  }
  cala() { for (const l of [this.rua, this.trilho, this.chia, this.gente, this.gente2, this.coro, this.grilo, this.sapo]) l?.g.gain.setTargetAtTime(0, this.A.currentTime, .1); }
}
