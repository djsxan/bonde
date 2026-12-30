// DESCIDA DA ROCINHA: a Estrada da Gávea de verdade, feita de cima para baixo, até a praia de São Conrado.
// O topo, a favela, a avenida e a praia usam os traçados reais (Rocinha e Costa da Barra). Só a ligação de 280 m
// entre a avenida e a praia, ao lado do campo de golfe, é criação do jogo.
import { TRACO_GAVEA } from './gavea.js';
import { TRACO_BARRA } from './barra.js';
export const TOPO = 935, VIRA = 200, MARB = 118, FIMB = 318;
const pontos = T => { let a = T.rumo, x = T.x, z = T.z, y = T.y; return T.da.map((d, i) => { a += d * Math.PI / 1800; const p = [x, z, y]; x += Math.sin(a) * 4; z -= Math.cos(a) * 4; y += (T.dy[i] || 0) / 100; return p; }); };
export const TRACO_DESCIDA = (() => {
  const G = pontos(TRACO_GAVEA), B = pontos(TRACO_BARRA), P1 = G[VIRA], P2 = B[MARB], r = [], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), bez = (A, C, D, n) => { for (let i = 0; i <= n; i++) { const t = i / n; r.push(mix(mix(A, C, t), mix(C, D, t), t)); } }, K = 10, L = Math.hypot(P2[0] - P1[0], P2[1] - P1[1]), f = K * 4 / L;
  for (let i = TOPO; i > VIRA + K; i--) r.push(G[i]); const desce = r.length; bez(G[VIRA + K], P1, mix(P1, P2, f), 24); const ligacao = r.length; for (let t = f; t < 1 - f; t += .01) r.push(mix(P1, P2, t)); bez(mix(P1, P2, 1 - f), P2, B[MARB + K], 24); for (let i = MARB + K; i <= FIMB; i++) r.push(B[i]);
  // passo igual de 4 m
  const o = [r[0]], marca = {}; let ac = 0, k = 1; for (let i = 1; i < r.length; i++) { let a = r[i - 1], b = r[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d > 1e-6 && ac + d >= 4) { const t = (4 - ac) / d; a = mix(a, b, t); o.push(a); d = Math.hypot(b[0] - a[0], b[1] - a[1]); ac = 0; } ac += d; if (i === desce) marca.vira = o.length; if (i === ligacao) marca.rua = o.length; if (i === r.length - (FIMB - MARB - K) - 1) marca.praia = o.length; }
  const n = o.length - 1, h = []; for (let i = 0; i < n; i++) { let a = Math.atan2(o[i + 1][0] - o[i][0], -(o[i + 1][1] - o[i][1])); if (i) a = h[i - 1] + Math.atan2(Math.sin(a - h[i - 1]), Math.cos(a - h[i - 1])); h.push(a); }
  return { x: o[0][0], z: o[0][1], y: o[0][2], rumo: h[0], da: h.map((a, i) => i ? (a - h[i - 1]) * 1800 / Math.PI : 0), dy: Array.from({ length: n }, (_, i) => (o[i + 1][2] - o[i][2]) * 100), marca, ramos: [], cruz: [] };
})();
// posição da pista antiga (subindo) nesta descida; fora do trecho comum devolve -1
export const desce = i => i > VIRA + 10 && i < TOPO ? TOPO - i : -1;
