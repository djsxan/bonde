// SINAL DE TRÂNSITO: fica na esquina de verdade, abre e fecha, segura o trânsito dos dois lados e deixa o povo atravessar na faixa.
// Quem corre não é obrigado a parar: fura o sinal por sua conta e risco.
import { T, Geo } from './geo.js';
import { P, PASSO, Z, ponto } from './pista.js';
import { ESQ, esqs } from './oeste.js';
const V = T.Vector3, VERDE = 15, AMARELO = 3, VERM = 11, CICLO = VERDE + AMARELO + VERM, ROUPA = ['#c8423a', '#e2b33a', '#3f8a86', '#e8e2d4', '#5a4a8a', '#4a6a8a', '#d8d2c2', '#2f3a48'];
let MT = null;
const semSinal = z => [Z.FLORESTA, Z.CASCATA, Z.VISTA, Z.CONDO, Z.TUNEL, Z.AMARELA, Z.VERMELHA, Z.BRASIL, Z.PONTE, Z.JACARE, Z.ENCANTADO, Z.MARE, Z.NIEMEYER, Z.JOA, Z.ALTO, Z.SERRA, Z.SILV, Z.JOATINGA, Z.GROTA, Z.CRUZEIRO, Z.ROCINHA, Z.SANTA].includes(z);
export class Sinais {
  constructor(C) {
    this.C = C; this.l = []; this.k = 0; P.sinais = this.l; const leve = C.leve, bom = i => { if (i < 90 || i > P.fim - 60 || !(P.rua[i] >= 1.5) || P.livre[i] > 1 || Math.abs(P.k[i]) > .012 || Math.abs(P.sl[i]) > .07 || semSinal(P.zona[i])) return false; for (let j = i - 4; j < i + 5; j++) if (P.vao[j]) return false; return !P.ramos.some(r => Math.abs(r.de - i) < 17 || Math.abs(r.ate - i) < 17) && !C.ofis.some(o => Math.abs(o.s - i) < 13); };
    const cand = ESQ[P.ct] ? esqs().map(e => e[0]) : Array.from({ length: P.n / 90 | 0 }, (_, k) => 100 + k * 90), max = leve ? 7 : 12; let ult = -99; const pos = []; for (const c of cand.sort((a, b) => a - b)) for (const d of [-2, -4, 2, 4, -7]) { const i = c + d; if (i - ult < 62 || !bom(i)) continue; pos.push(i); ult = i; break; }
    while (pos.length > max) { let m = 1e9, k = 1; for (let j = 1; j < pos.length - 1; j++) if (pos[j + 1] - pos[j - 1] < m) { m = pos[j + 1] - pos[j - 1]; k = j; } pos.splice(k, 1); }
    MT ||= [['#ff3420', 5], ['#ffb020', 4.4], ['#28e07a', 3.6]].map(([c, f]) => [new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f) }), new T.MeshLambertMaterial({ color: new T.Color(c).multiplyScalar(.16) })]);
    for (const i of pos) { const g = new Geo(), lp = [new Geo(), new Geo(), new Geo()], G = new T.Group(), w = P.w[i] / 2, h = w - P.rua[i], q0 = ponto(i), Y = (s, l) => ponto(s, l).y, loc = (dz, l, y = 0) => { const q = ponto(i + dz / PASSO, l); return new V(q.x - q0.x, q.y - q0.y + y, q.z - q0.z); };
      const piso = (z0, z1, l0, l1, c) => g.quad(loc(z0, l0, .035), loc(z0, l1, .035), loc(z1, l1, .035), loc(z1, l0, .035), c);
      // faixa de pedestre e linha de retenção
      for (let l = -h + .5; l < h - .5; l += 1.05) piso(-2, 2, l, l + .55, '#dcd9ce'); piso(-5.4, -4.95, .25, h - .2, '#dcd9ce'); piso(4.95, 5.4, -h + .2, -.25, '#dcd9ce');
      // um poste com braço para cada mão, focos virados para quem chega
      for (const s of [1, -1]) { const z = s * 2.9, b = loc(z, s * (w - .55)), a = q0.a, cs = Math.cos(a), sn = Math.sin(a), at = (l, y, f) => [b.x - cs * s * l + sn * f, b.y + y, b.z - sn * s * l - cs * f]; g.lu = .3; g.cil(at(0, -.3, 0), at(0, 6.1, 0), .11, .085, 8, '#54585a').cil(at(0, 5.9, 0), at(4.9, 6.35, 0), .075, .05, 7, '#54585a').cil(at(0, 0, 0), at(0, .5, 0), .17, .15, 8, '#3f4244');
        for (const [l, y] of [[4.6, 5.7], [.02, 3]]) { const c = at(l, y, 0); g.box(...c, .42, 1.2, .3, '#161718', { ry: -a }).box(...at(l, y, s * .05), .62, 1.42, .03, '#1d1f20', { ry: -a }); for (let k = 0; k < 3; k++) { const o = at(l, y + .37 - k * .37, -s * .17); lp[k].bola(...o, .125, .125, .06, '#ffffff', 1); g.box(...at(l, y + .49 - k * .37, -s * .24), .3, .025, .2, '#161718', { ry: -a }); } }
        // foco do pedestre
        g.box(...at(.02, 2.15, s * .22), .26, .5, .2, '#161718', { ry: -a }); g.lu = 0; }
      const m = g.malha(); m.castShadow = !leve; m.receiveShadow = true; m.geometry.computeBoundingSphere(); G.add(m); const lz = lp.map((x, k) => { const u = new T.Mesh(x.malha().geometry, MT[k][1]); G.add(u); return u; }); G.position.set(q0.x, q0.y, q0.z); G.visible = false; C.cena.add(G); this.l.push({ i, G, lz, f: this.l.length * 11.3 % CICLO, e: -1, h, w }); }
  }
  // 0 vermelho, 1 amarelo, 2 verde
  estado(n, t) { const u = (t + n.f) % CICLO; return u < VERDE ? 2 : u < VERDE + AMARELO ? 1 : 0; }
  passo() {
    const C = this.C, s = C.eu.l.s; this.k++;
    for (const n of this.l) { const d = n.i - s, on = d > -34 && d < 190 && C.modo !== 'tempo' && !(P.evs || []).some(e => n.i > e.a - 22 && n.i < e.b + 18); n.vivo = on; if (n.G.visible !== on) n.G.visible = on; if (!on) { n.e = -1; continue; } const e = this.estado(n, C.t); if (e === n.e) continue; const a = n.e; n.e = e; n.lz.forEach((m, k) => { m.material = MT[k][k === e ? 0 : 1]; });
      // fechou para os carros: abre para o povo
      if (e === 0 && a !== -1 && C.povo && d < 46 && d > -6 && P.sinais === this.l) { const q = C.leve ? 2 : 4; for (let k = 0; k < q; k++) { const L = k % 2 ? 1 : -1, z = (k - (q - 1) / 2) * .22, A = ponto(n.i + z, L * (n.h + .5)), B = ponto(n.i + z * 1.2, -L * (n.h + .7)); C.povo.anda(new V(A.x, A.y + .1, A.z), new V(B.x, B.y + .1, B.z), .8 + k * .75 + Math.random(), false, ROUPA[(n.i + k * 3) % 8], n.i + k); } } }
  }
  // quanto falta para a linha de retenção, para quem vai na direção dir; infinito se está aberto ou longe
  falta(o, dir, v) { let r = 1e9; for (const n of this.l) { if (!n.vivo || n.e === 2 || n.e === -1) continue; const d = (n.i - o.s) * PASSO * dir - 5.8 - (o.meio || 2); if (d < -2.2 || d > 62) continue; if (n.e === 1 && d < v * v / 6.4) continue; r = Math.min(r, d); } return r; }
  livrar() { for (const n of this.l) { this.C.cena.remove(n.G); n.G.traverse(m => m.geometry?.dispose()); } this.l.length = 0; }
}
