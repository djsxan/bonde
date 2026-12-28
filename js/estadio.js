// ESTÁDIO DO ENGENHO DE DENTRO: anel de arquibancada, cobertura em arcos e pista azul, no lugar certo ao lado da Linha Amarela
import { T, Geo } from './geo.js';
const V = T.Vector3;
export function estadio(G, alt, somb, mundo) {
  const g = new Geo(), [cx, cz] = mundo(-11722, -1082), y = Math.max(20, alt(cx, cz)) + .2, rot = .35, n = 72, p = (a, rx, rz, h) => { const x = Math.cos(a) * rx, z = Math.sin(a) * rz; return new V(cx + x * Math.cos(rot) - z * Math.sin(rot), y + h, cz + x * Math.sin(rot) + z * Math.cos(rot)); };
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, q = (r0, h0, r1, h1, c) => g.quad(p(a, r0[0], r0[1], h0), p(b, r0[0], r0[1], h0), p(b, r1[0], r1[1], h1), p(a, r1[0], r1[1], h1), c), f = e => [48 + e, 82 + e];
    q(f(48), 0, f(52), 24, i % 2 ? '#d8d4ca' : '#c9c4b8'); q(f(52), 24, f(48), 25, '#e8e4da'); q(f(52), 24, f(20), 33, i % 3 ? '#eceae2' : '#dcd9cf'); q(f(20), 32.6, f(51), 23.6, '#a8a59c'); q(f(12), 2, f(46), 22, i % 4 < 2 ? '#2f5f96' : '#c9c6bc'); q(f(0), .6, f(12), .7, '#2f6aa0'); g.tri(p(0, 0, 0, .6), p(b, 48, 82, .6), p(a, 48, 82, .6), i % 2 ? '#3f7a34' : '#478539'); if (i % 3 === 0) { const A = p(a, 102, 136, 0), B = p(a, 100, 134, 24); g.cil([A.x, A.y - 3, A.z], [B.x, B.y, B.z], .8, .6, 6, '#b8b2a4'); } }
  // os quatro mastros e os arcos que seguram a cobertura
  for (const s of [-1, 1]) for (const e of [-1, 1]) { const A = p(Math.atan2(e, s * .45), 104, 126, 0), B = p(Math.atan2(e, s * .45), 104, 126, 62); g.cil([A.x, A.y, A.z], [B.x, B.y, B.z], 2.2, 1.6, 9, '#e4e1d8'); }
  for (const s of [-1, 1]) { let u = null; for (let k = 0; k <= 16; k++) { const t = k / 16, a = Math.atan2(1, s * .45) * (1 - 2 * t) , q = p(s > 0 ? a : Math.PI - (Math.PI - Math.atan2(1, -.45)) * (1 - 2 * t), 86, 116, 36 + 34 * Math.sin(Math.PI * t)); if (u) g.cil(u.toArray(), q.toArray(), .9, .9, 6, '#efece4'); u = q; } }
  const m = somb(g.malha()); m.userData.ch = 'estadio'; G.add(m);
}
