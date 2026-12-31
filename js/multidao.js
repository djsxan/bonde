// MULTIDÃO: abre as pessoas da rua guardadas em gentes.js. [0] de perto, [1] a meia distância; "gente" e "gente2" são os vultos de longe.
import { T } from './geo.js';
import { INDICE, DADOS } from './gentes.js';
const abre = async () => {
  const s = atob(DADOS), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); const B = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), G = {};
  const soma = (A, o, n, k) => { const u = new A(B, o, n * k), r = new A(n * k); for (let q = 0; q < k; q++) { let v = 0; for (let i = q, j = q * n; i < n * k; i += k, j++) r[i] = v = (v + u[j]) << (A === Uint8Array || A === Int8Array ? 24 : 16) >> (A === Uint8Array || A === Int8Array ? 24 : 16) & (A === Int8Array ? -1 : A === Uint8Array ? 255 : 65535); } return r; };
  for (const [nome, l] of Object.entries(INDICE)) G[nome] = l.map(([n, m, p, q, c, z, i]) => {
    const P = soma(Uint16Array, p, n, 3), N = soma(Int8Array, q, n, 3), C = soma(Uint8Array, c, n, 3), Z = soma(Uint8Array, z, n, 1), I = soma(Uint16Array, i, m, 1), g = new T.BufferGeometry(), f = (k, w, h) => { const a = new Float32Array(n * w); for (let j = 0; j < a.length; j++) a[j] = h(j); g.setAttribute(k, new T.BufferAttribute(a, w)); };
    f('position', 3, j => P[j] / 65535 * 3 - 1); f('normal', 3, j => N[j] / 127); f('color', 3, j => (C[j] / 255) ** 2 * 1.4); f('zona', 1, j => Z[j] & 7); f('osso', 1, j => Z[j] >> 3); f('lus', 1, j => [.1, .06, .06, .22, .12, .9, .3][Z[j] & 7]); f('glow', 1, () => 0); g.setIndex(new T.BufferAttribute(I, 1)); g.name = nome; g.computeBoundingSphere(); return g;
  }); return G;
};
export const GENTES = await abre(); export const NV = 7;
