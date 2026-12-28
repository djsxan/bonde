// CAPRICHO: o que se vê de perto na frente das casas da Rocinha. Laje, viga, sacada, grade, ar, cano, toldo, moto na porta e muro de arrimo.
import { T, Geo, sorteio } from './geo.js';
import { P, Z, ponto } from './pista.js';
import { moto } from './frota.js';
const V = T.Vector3, cl = (v, a, b) => v < a ? a : v > b ? b : v, CONC = ['#9d968a', '#8f897e', '#a8a195'], ROUPA = ['#c8423a', '#e8e2d4', '#3f6f94', '#e0b02e', '#5a8a5a', '#d8d2c8', '#7a4a7a', '#2b2d33'], TOLDO = ['#a8322a', '#2f5f8a', '#3f7a4a', '#c9902a', '#7a4a2a'];
export class Capricho {
  constructor(add, leve) { this.add = add; this.leve = leve; this.g = new Map(); this.R = sorteio(711); this.motos = 0; this.muros = 0; }
  geo(i) { const k = i / 16 | 0; return this.g.get(k) || this.g.set(k, new Geo()).get(k); }
  // uma casa: p = planta, y = chão da rua, h = altura, ht = altura da loja (0 = sem loja), i = ponto da pista
  casa({ p, y, h, ht, tij, i, q }) {
    const R = this.R, rr = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0], g = this.geo(i), top = y + h; g.lu = 0;
    for (let e = 0; e < p.length; e++) {
      const a = p[e], b = p[(e + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2.2) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = uz, nz = -ux, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, rua = q(mx, mz); if (rua.d > 25 || (P.x[rua.i] - mx) * nx + (P.z[rua.i] - mz) * nz < rua.d * .3) continue;
      const ry = Math.atan2(nx, nz), bx = (s, Y, o, sx, sy, sz, c, x = {}) => g.box(a[0] + ux * s + nx * o, Y, a[1] + uz * s + nz * o, sx, sy, sz, c, { ry, ...x }), cano = (s, y0, y1, o, r, c) => { const X = a[0] + ux * s + nx * o, Zz = a[1] + uz * s + nz * o; g.cil([X, y0, Zz], [X, y1, Zz], r, r, 6, c, 0, false); }, cc = pick(CONC), y0 = y + ht, na = Math.max(1, Math.round((h - ht) / 3)), an = (h - ht) / na, nv = Math.max(1, Math.round(L / 3.05)), vv = L / nv;
      // estrutura aparente: cinta de concreto em cada andar e pilar nas pontas
      for (let f = ht ? 0 : 1; f <= na; f++) bx(L / 2, y0 + f * an - .1, .05, L + .12, .26, f === na ? .3 : .16, cc); if (tij) for (const s of [.12, L - .12]) bx(s, y0 + (h - ht) / 2, .03, .24, h - ht, .1, cc);
      // cano de água e caixa de luz
      if (R() < .75) { const s = R() < .5 ? .42 : L - .42; cano(s, y, top - .2, .1, .055, pick(['#cfcac0', '#8a5a3a', '#d8d4ca'])); } if (R() < .6) { const s = rr(.8, L - .8); bx(s, y + 1.6, .1, .42, .56, .16, '#8f938f'); bx(s, y + 1.62, .19, .22, .2, .02, '#d5dde0'); cano(s, y + 1.9, y0 + rr(.4, 2.2), .08, .025, '#2a2a2a'); }
      for (let f = 0; f < na; f++) for (let k = 0; k < nv; k++) {
        if (!ht && !f) continue; const s = (k + .5) * vv, Y = y0 + f * an, r = R();
        if (r < .2 && vv > 2.4) { // sacada: laje em balanço, com guarda-corpo de ferro ou de bloco
          const w = vv * .92, d = .72; bx(s, Y + .02, d / 2, w, .14, d, cc); if (R() < .5) { for (let n = 0; n <= 9; n++) bx(s - w / 2 + n * w / 9, Y + .55, d - .04, .03, .95, .03, '#26282b'); bx(s, Y + 1.03, d - .04, w, .05, .06, '#26282b'); for (const e2 of [-1, 1]) bx(s + e2 * w / 2, Y + 1.03, d / 2, .05, .05, d, '#26282b'); } else { bx(s, Y + .52, d - .05, w, .9, .1, tij ? '#a9674b' : '#d8d0c0'); bx(s, Y + .99, d - .05, w + .05, .06, .16, cc); for (const e2 of [-1, 1]) bx(s + e2 * (w / 2 - .05), Y + .52, d / 2, .1, .9, d, tij ? '#a9674b' : '#d8d0c0'); }
          if (R() < .55) { const n = 2 + R() * 4 | 0; for (let j = 0; j < n; j++) bx(s - w * .35 + j * w * .7 / n, Y + .72, d + .02, rr(.3, .5), rr(.4, .7), .03, pick(ROUPA)); } else if (R() < .5) for (let j = 0; j < 3; j++) { bx(s - .5 + j * .5, Y + 1.12, d - .06, .2, .2, .2, '#8f4a32'); bx(s - .5 + j * .5, Y + 1.32, d - .06, .26, .24, .24, pick(['#3f6a2e', '#5a8a3a'])); }
        } else if (r < .4) { bx(s + rr(-.3, .3), Y + .72, .22, .72, .46, .4, '#d6d3ca'); bx(s, Y + .72, .43, .4, .36, .02, '#5f6260'); bx(s, Y + .44, .2, .8, .05, .36, '#55585a'); }
        else if (r < .55) { const w = 1.15; for (let n = 0; n <= 7; n++) bx(s - w / 2 + n * w / 7, Y + 1.72, .1, .025, 1.25, .025, '#2a2c2f'); for (const v of [1.1, 1.72, 2.34]) bx(s, Y + v, .1, w + .04, .035, .03, '#2a2c2f'); }
        else if (r < .7) bx(s, Y + 2.52, .3, 1.5, .05, .62, pick(['#8f938f', '#a5a098', '#7a5a42']), { rx: .32 });
        else if (r < .78) { const X = a[0] + ux * s + nx * .5, Zz = a[1] + uz * s + nz * .5; bx(s, Y + 2.1, .22, .05, .05, .5, '#777'); g.cil([X, Y + 2.1, Zz], [X + nx * .16, Y + 2.2, Zz + nz * .16], .08, .4, 12, '#c9c6bd', 0, true); }
      }
      if (ht) { // loja: toldo, placa de lado, degrau e mercadoria na porta
        const tc = pick(TOLDO); if (R() < .7) { bx(L / 2, y + 3.05, .42, L * .96, .05, .92, tc, { rx: .34 }); bx(L / 2, y + 2.8, .86, L * .96, .2, .03, tc); for (let n = 0; n < L * .96 / .8; n++) if (n % 2) bx(L * .02 + n * .8 + .4, y + 3.06, .425, .4, .052, .93, '#e6e0d2', { rx: .34 }); } if (R() < .6) { const s = rr(.6, L - .6); bx(s, y + rr(4.9, 5.4), .5, .1, .8, .78, pick(['#c9302a', '#e0a81e', '#2f6a9a', '#2f8a5a']), { }); bx(s, y + 5.1, .5, .13, .5, .5, '#f0ead8'); }
        bx(L / 2, y + .06, .22, L, .14, .44, '#8f897e'); if (R() < .6) for (let n = 0, m = 2 + R() * 3 | 0; n < m; n++) { const s = rr(.6, L - .6), c = pick(['#c9462a', '#2f6aa0', '#d8a82e', '#3f7a4a']); bx(s, y + .28, .42, .5, .3, .36, c); if (R() < .5) bx(s, y + .58, .42, .5, .3, .36, c); }
      } else { bx(L * .5, y + .08, .3, 1.3, .18, .6, '#8f897e'); bx(L * .5, y + 1.15, .03, .95, 2.15, .07, pick(['#5a3f2c', '#4a5a5f', '#7a2f24', '#8a8d8a'])); }
      // moto e saco de lixo encostados na parede
      if (L > 4 && R() < .5 && this.motos < (this.leve ? 40 : 90)) { const n = 1 + (R() * 2.4 | 0); for (let k = 0; k < n; k++) { const s = L * .25 + k * 2.1; if (s > L - 1) break; this.motos++; this.add('motoP' + (R() * 3 | 0), i, a[0] + ux * s + nx * .62, y + .1, a[1] + uz * s + nz * .62, 1, 1, 1, Math.atan2(ux, uz) + (R() < .5 ? Math.PI : 0)); } } else if (R() < .3) for (let k = 0; k < 4; k++) { const s = L * .7 + rr(-.6, .6), X = a[0] + ux * s + nx * rr(.3, .6), Zz = a[1] + uz * s + nz * rr(.3, .6); g.bola(X, y + .22, Zz, .3, .28, .28, pick(['#1a1b1d', '#22242a', '#2f4f8a']), 1); }
      // em cima da laje: mureta, ferro esperando o próximo andar, varal e telhado de zinco
      const mu = R(); if (mu < .55) { const w = L * rr(.5, 1), s = w / 2 + R() * (L - w); bx(s, top + .45, -.08, w, .9, .14, tij ? '#a3644a' : '#cfc7b8'); } if (mu > .4) for (const s of [.2, L - .2]) for (const d of [-.1, .1]) { cano(s + d, top, top + rr(.6, 1.1), -.2, .018, '#6b3f2a'); cano(s + d, top, top + rr(.6, 1.1), -.4, .018, '#6b3f2a'); }
      if (R() < .45) { const w = Math.min(L * .9, 5), s = L / 2; for (const e2 of [-1, 1]) { cano(s + e2 * w / 2, top, top + 2.3, -.5, .04, '#77736a'); cano(s + e2 * w / 2, top, top + 2, -3, .04, '#77736a'); } bx(s, top + 2.25, -1.75, w + .5, .06, 3.1, pick(['#8f9492', '#a3a19a', '#7f6a58']), { rx: .1 }); } else if (R() < .6) { const w = Math.min(L * .8, 4), s = L / 2; for (const e2 of [-1, 1]) cano(s + e2 * w / 2, top, top + 1.9, -.8, .03, '#8a8a86'); bx(s, top + 1.85, -.8, w, .015, .015, '#ddd'); for (let j = 0; j < w / .55; j++) if (R() < .8) bx(s - w / 2 + .3 + j * .55, top + 1.5, -.8, rr(.34, .5), rr(.5, .75), .02, pick(ROUPA)); }
      if (R() < .16) this.add('gente', i, mx - nx * 1.1, top + .02, mz - nz * 1.1, 1, 1, 1, ry + Math.PI, pick(ROUPA));
    }
  }
  // barranco sem casa ganha muro de arrimo; do lado que despenca, guarda-corpo de concreto. Tudo acompanha a ladeira, sem degrau
  encosta(alt, tem, livre) {
    const R = sorteio(88), v = (q, y) => new V(q.x, y, q.z), faixa = (g, a, b, c, d, y0, y1, cor) => { /* a-b face da rua, c-d fundo */ const [A, B, C, D] = [a, b, c, d]; g.quad(v(A, A.y + y0), v(B, B.y + y0), v(B, B.y + y1), v(A, A.y + y1), cor).quad(v(D, B.y + y0), v(C, A.y + y0), v(C, A.y + y1), v(D, B.y + y1), cor).quad(v(A, A.y + y1), v(B, B.y + y1), v(D, B.y + y1), v(C, A.y + y1), cor); };
    for (const s of [-1, 1]) { const tipo = [], alti = []; for (let i = P.i0 + 4; i < P.cfim - 6; i++) { let t = 0, H = 0; if (P.zona[i] === Z.ROCINHA && !P.vao[i]) { const w = P.w[i] / 2, m = ponto(i, s * (w + .9)), f = ponto(i, s * (w + 3.4)); if (livre(m.x, m.z, .2) && !tem(m.x, m.z, 2.6) && !tem(f.x, f.z, 1.6)) { const d5 = ponto(i, s * (w + 5)), d9 = ponto(i, s * (w + 9)), h5 = alt(d5.x, d5.z) - P.y[i], h9 = alt(d9.x, d9.z) - P.y[i]; if (h5 > 1.5 || h9 > 3.5) { t = 1; H = cl(Math.max(h5, h9 * .6) * .85, 1.6, 4.4); } else if (h5 < -1.1) t = 2; } } tipo[i] = t; alti[i] = H; }
      for (let i = P.i0 + 6; i < P.cfim - 8; i++) { const t = tipo[i]; if (!t || tipo[i - 1] !== t && tipo[i + 1] !== t) continue; const w = P.w[i] / 2, w2 = P.w[i + 1] / 2, g = this.geo(i), a = ponto(i, s * (w + .3)), b = ponto(i + 1, s * (w2 + .3)), at = o => s > 0 ? [ponto(i, s * (w + .3 + o)), ponto(i + 1, s * (w2 + .3 + o))] : [ponto(i + 1, s * (w2 + .3 + o)), ponto(i, s * (w + .3 + o))]; g.lu = 0; const [A, B] = at(0), y = P.y[i];
        if (t === 1) { const h = Math.max(1.5, (alti[i - 1] || alti[i]) * .25 + alti[i] * .5 + (alti[i + 1] || alti[i]) * .25), [C, D] = at(.5); this.muros++; faixa(g, A, B, C, D, -.5, h, CONC[(i >> 3) % 3]); const [E, F] = at(-.06), [Q, S] = at(.56); faixa(g, E, F, Q, S, h, h + .13, '#8a857b'); if (i % 2) { const c = ponto(i, s * (w + .28)); g.box(c.x, c.y + h / 2 - .1, c.z, .22, h + .2, .3, '#8d877c', { ry: -P.a[i] }); } if (i % 3 === 0) { const c = ponto(i + .5, s * (w + .3)), e = ponto(i + .5, s * (w + .08)); g.cil([c.x, c.y + .9, c.z], [e.x, e.y + .87, e.z], .06, .06, 7, '#5a5650'); } if (R() < .35) { const c = ponto(i + .5, s * (w + .6)); this.add('samambaia', i, c.x, c.y + h, c.z, .7, .6, .7, R() * 6); } }
        else { const [C, D] = at(.2), [E, F] = at(-.06), [Q, S] = at(.26); faixa(g, A, B, C, D, -.4, .72, '#a39d91'); faixa(g, E, F, Q, S, .72, .82, '#8f897e'); }
      } }
  }
  montar(G, somb) { const l = []; for (const g of this.g.values()) if (g.p.length) { const m = somb(g.malha()); m.userData.det = 1; G.add(m); l.push(m); } return l; }
}
export const motoParada = (g, k) => moto(g, { cor: ['#a3221b', '#1d1b1a', '#27518a'][k], seg: 10, bau: k === 1 ? '#b8442a' : 0 });
