// OCUPANTES: quem anda dentro dos veículos da rua. As mesmas pessoas da calçada, sentadas, em pé no ônibus, ao volante ou na moto.
import { T } from './geo.js';
import { GENTES } from './multidao.js';
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, hx = c => { const q = new T.Color(c); return [q.r, q.g, q.b]; };
const CAM = ['#b8452f', '#d8d2c2', '#2f5a7a', '#c9a13a', '#3f6b52', '#24272b', '#a86a86', '#e6e2d8', '#6a2320', '#5a7a9a'], CAL = ['#26314a', '#1d1f22', '#5a5346', '#3a4658'], PEL = ['#4a2a1c', '#7a4c34', '#a06f4e', '#c69672', '#5e3a28'], CAB = ['#15100d', '#1c1410', '#3a2a1e', '#5f5a55'];
// dobra as juntas de uma pessoa em pé. ângulos em radianos, para a frente (−z)
export function dobra(g, { coxa = 0, joelho = 0, ombro = 0, cotovelo = 0, abre = 0, tronco = 0, dentro = 0 }) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, o = g.attributes.osso.array, gira = (i, y0, z0, a) => { const c = Math.cos(a), s = Math.sin(a), y = p[i + 1] - y0, z = p[i + 2] - z0, ny = n[i + 1], nz = n[i + 2]; p[i + 1] = y0 + y * c - z * s; p[i + 2] = z0 + y * s + z * c; n[i + 1] = ny * c - nz * s; n[i + 2] = ny * s + nz * c; };
  for (let v = 0; v < o.length; v++) { const i = v * 3, q = o[v];
    if (q === 1) { const y = p[i + 1]; if (joelho) gira(i, .5, 0, -joelho * cl((.56 - y) / .12)); if (coxa) gira(i, .9, .01, coxa * cl((.97 - y) / .12)); if (abre) p[i] += Math.sign(p[i]) * abre * cl((.9 - y) / .4) * .2; }
    else if (q >= 2 && ombro) { const y = p[i + 1], s = Math.sign(p[i]); if (cotovelo) gira(i, 1.09, .02, cotovelo * cl((1.13 - y) / .08)); gira(i, 1.33, .02, ombro * cl((1.37 - y) / .08)); p[i] += s * dentro * cl((-.1 - p[i + 2]) / .3); }
    if (tronco && q !== 1) gira(i, .93, .0, tronco); }
  return g;
}
const POSES = { senta: { coxa: 1.5, joelho: 1.45, tronco: .06 }, volante: { coxa: 1.35, joelho: .95, ombro: .82, cotovelo: .62, tronco: .08, dentro: -.05 }, moto: { coxa: 1.18, joelho: 1.5, ombro: 1.07, cotovelo: .4, tronco: -.22, abre: .42, dentro: .05 } }, MEMO = {};
// põe uma pessoa dentro do desenho do veículo. acima = corta o que fica escondido abaixo dessa altura (medida do pé)
export function ocupa(g, k, { pose, x = 0, y = 0, z = 0, ry = 0, e = 1, acima = -9, nivel = 1, semCabeca, camisa, nome }) {
  // braço solto dos dois lados é o que dobra bem: as poses de volante e moto usam só os tipos que têm
  nome ||= pose === 'volante' || pose === 'moto' ? ['genteA6', 'genteA3', 'gente2A3'][k % 3] : [`genteA${[6, 1, 5, 3][k % 4]}`, `gente2A${[0, 3, 5, 4][k % 4]}`][(k * 7 >> 2) % 2];
  const ch = nome + (pose || '') + nivel, b = MEMO[ch] ||= (() => { const q = GENTES[nome][nivel].clone(); for (const a of ['position', 'normal']) q.setAttribute(a, q.attributes[a].clone()); return pose ? dobra(q, POSES[pose]) : q; })(), orig = GENTES[nome][nivel].attributes.position.array;
  const P = b.attributes.position.array, N = b.attributes.normal.array, C = b.attributes.color.array, Z = b.attributes.zona.array, L = b.attributes.lus.array, I = b.index.array, c = Math.cos(ry) * e, s = Math.sin(ry) * e, pal = [[1, 1, 1], hx(camisa || CAM[k * 3 % 10]), hx(CAL[k * 5 % 4]), hx(PEL[k * 7 % 5]), hx(CAB[k * 3 % 4]), [1, 1, 1], [1, 1, 1]];
  for (let t = 0; t < I.length; t += 3) { const [i, j, l] = [I[t], I[t + 1], I[t + 2]]; if (Math.max(P[i * 3 + 1], P[j * 3 + 1], P[l * 3 + 1]) < acima) continue; if (semCabeca && Math.min(orig[i * 3 + 1], orig[j * 3 + 1], orig[l * 3 + 1]) > 1.47) continue; for (const v of [i, j, l]) { const a = P[v * 3], d = P[v * 3 + 2], na = N[v * 3], nd = N[v * 3 + 2], q = pal[Z[v]] || pal[0]; g.p.push(x + a * c + d * s, y + P[v * 3 + 1] * e, z - a * s + d * c); g.n.push((na * c + nd * s) / e, N[v * 3 + 1], (nd * c - na * s) / e); g.c.push(C[v * 3] * q[0], C[v * 3 + 1] * q[1], C[v * 3 + 2] * q[2]); g.g.push(0); g.l.push(L[v]); } }
}
