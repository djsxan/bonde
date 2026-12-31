// CHOQUES: colisão de verdade entre tudo que tem roda, andando, rodando, tombado ou parado.
// Cada veículo é uma caixa girada; se duas se cruzam, elas se separam e trocam impulso conforme a massa.
import { T } from './geo.js';
import { P } from './pista.js';
import { massa, choque, MASSA, Avulso } from './batida.js';
import { pancada } from './som.js';
import { alarme } from './transito.js';
const V = T.Vector3, cl = (v, a, b) => v < a ? a : v > b ? b : v, f = new V(), rnd = (a, b) => a + Math.random() * (b - a);
const TAM = { carro: [.86, 2.05, 1.45], bus: [1.25, 5.5, 3.1], bau: [1.05, 3, 3], moto: [.32, 1, 1.5] }, tp = o => o.bus ? 'bus' : o.bau ? 'bau' : o.moto ? 'moto' : 'carro';
function caixa(o, k, B) { // k: 0 carro da corrida, 1 trânsito, 2 estacionado
  const m = k ? o.m : null, p = k ? (o.cr ? o.cr.p : m.position) : o.p, q = k ? (o.cr ? o.cr.q : m.quaternion) : o.solto3 ? o.q : null; B.o = o; B.k = k; B.x = p.x; B.y = p.y; B.z = p.z;
  if (q) { f.set(0, 0, -1).applyQuaternion(q); let h = Math.hypot(f.x, f.z); if (h < .25) { f.set(0, 1, 0).applyQuaternion(q); h = Math.hypot(f.x, f.z) || 1; } B.s = f.x / h; B.c = -f.z / h; } else { B.s = Math.sin(o.yaw); B.c = Math.cos(o.yaw); }
  const t = k ? tp(o) : 'carro', [w, l, h] = TAM[t]; B.w = k ? w : o.D.W; B.l = l; B.h = h; B.t = t; B.m = k ? MASSA[t] : massa(o);
  if (!k) { B.vx = o.v.x; B.vz = o.v.z; } else if (o.cr) { B.vx = o.cr.v.x; B.vz = o.cr.v.z; } else if (k === 1) { const a = o.an ?? P.a[cl(o.s | 0, 0, P.n - 1)], u = o.va ?? o.v; B.vx = Math.sin(a) * u; B.vz = -Math.cos(a) * u; } else B.vx = B.vz = 0;
  B.solto = !k || !!o.cr; return B;
}
const R = {}, pega = (A, B) => { // eixos separadores; devolve a normal de A para B
  const dx = B.x - A.x, dz = B.z - A.z; let pen = 1e9, nx = 0, nz = 0; for (const [ax, az] of [[A.s, -A.c], [A.c, A.s], [B.s, -B.c], [B.c, B.s]]) { const d = dx * ax + dz * az, ra = A.l * Math.abs(A.s * ax - A.c * az) + A.w * Math.abs(A.c * ax + A.s * az), rb = B.l * Math.abs(B.s * ax - B.c * az) + B.w * Math.abs(B.c * ax + B.s * az), e = ra + rb - Math.abs(d); if (e <= 0) return null; if (e < pen - .02) { pen = e; const k = d < 0 ? -1 : 1; nx = ax * k; nz = az * k; } }
  let n = 0, x = 0, z = 0; for (const [U, W] of [[A, B], [B, A]]) for (const i of [-1, 1]) for (const j of [-1, 1]) { const X = U.x + U.s * U.l * i + U.c * U.w * j, Z = U.z - U.c * U.l * i + U.s * U.w * j, ex = X - W.x, ez = Z - W.z; if (Math.abs(ex * W.s - ez * W.c) <= W.l + .03 && Math.abs(ex * W.c + ez * W.s) <= W.w + .03) { x += X; z += Z; n++; } } if (n) { x /= n; z /= n; } else { x = (A.x + B.x) / 2; z = (A.z + B.z) / 2; } R.nx = nx; R.nz = nz; R.pen = pen; R.x = x; R.z = z; return R; };
const move = (B, x, z) => { const o = B.o; if (!B.k) { o.p.x += x; o.p.z += z; if (o.solto3) { o.solto3.cm.x += x; o.solto3.cm.z += z; } } else if (o.cr) { o.cr.p.x += x; o.cr.p.z += z; if (o.cr.solto3) { o.cr.solto3.cm.x += x; o.cr.solto3.cm.z += z; } } B.x += x; B.z += z; };
export function trombadas(C) {
  const L = [], perto = C.eu.p; for (const c of C.carros) if (!c.caiu) L.push(caixa(c, 0, {})); const nc = L.length; for (const o of C.traf) if (o.m.visible && o.m.position.distanceToSquared(perto) < 40000) L.push(caixa(o, 1, {}));
  const at = L.filter(b => b.solto); for (const t of C.tralha) if (t.carro && t.m.visible && (t.cr || !t.fora) && at.some(b => Math.abs(b.x - t.m.position.x) < 9 && Math.abs(b.z - t.m.position.z) < 9)) L.push(caixa(t, 2, {}));
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const A = L[i], B = L[j]; const trilho = !A.solto && !B.solto; /* dois carros da rua só se batem quando um deles freou no susto ou acabou de levar pancada */ if (trilho && !(A.k === 1 && B.k === 1 && !A.o.trem && !B.o.trem && (A.o.sT > C.t - 2.4 || B.o.sT > C.t - 2.4) && Math.hypot(A.vx - B.vx, A.vz - B.vz) > 2.2)) continue; if (!A.k && B.k === 1 && A.o.solta4) continue; if (j < nc && !A.o.solto3 && !B.o.solto3 && Math.abs(A.s * B.s + A.c * B.c) > .9) continue; // lado a lado: quem cuida é colidir()
    const al = A.l + B.l + .6; if (Math.abs(A.x - B.x) > al || Math.abs(A.z - B.z) > al || A.y > B.y + B.h || B.y > A.y + A.h) continue; const r = pega(A, B); if (!r) continue; bate(C, A, B, r); }
}
function bate(C, A, B, { nx, nz, pen, x, z }) {
  const ra = !A.k && A.o.rem, rb = !B.k && B.o.rem, livre = q => q.solto && !(!q.k && q.o.rem), la = livre(A), lb = livre(B), u = la && lb ? B.m / (A.m + B.m) : la ? 1 : 0, e = Math.min(pen, .9) * .85; if (la) move(A, -nx * e * u, -nz * e * u); if (lb) move(B, nx * e * (1 - u), nz * e * (1 - u));
  const vr = (A.vx - B.vx) * nx + (A.vz - B.vz) * nz; if (vr < .5) return;
  const loc = q => { const ex = x - q.x, ez = z - q.z; return [cl(ex * q.c + ez * q.s, -q.w, q.w), cl(ex * q.s - ez * q.c, -q.l, q.l)]; }, [xa, fa] = loc(A), [xb, fb] = loc(B), br = (q, X, F) => (F * (nx * q.c + nz * q.s) - X * (nx * q.s - nz * q.c)) / (q.l / 2.05), [da, db] = choque(vr, A.m, br(A, xa, fa), B.m, br(B, xb, fb), .15);
  if (C.op && vr > 4 && !A.k && !B.k && (A.o === C.eu || B.o === C.eu)) { const a = A.vx * nx + A.vz * nz, b = -(B.vx * nx + B.vz * nz); if (A.o === C.eu ? a > b : b > a) C.lembra(A.o === C.eu ? B.o : A.o); }
  if (vr > 3.2 && (A.k || B.k)) { alarme(C, x, A.y, z, vr, A.k === 1 ? A.o : B.o); for (const q of [A, B]) if (q.k === 1) q.o.sT = C.t - .01; }
  leva(C, A, -nx, -nz, da, xa, fa, x, z, B, ra); leva(C, B, nx, nz, db, xb, fb, x, z, A, rb);
  if (vr > 3 && f.set(x, A.y, z).distanceToSquared(C.eu.p) < 6400) { if (A.k && B.k) pancada(A.t === 'bus' || B.t === 'bus' ? 'onibus' : A.t === 'moto' || B.t === 'moto' ? 'moto' : 'lata', vr / 22, C.ladoDe(x, z)); C.fa.jorro(Math.min(26, vr * 1.6 | 0), x, A.y + .5, z, (A.vx + B.vx) * .35, 1.6, (A.vz + B.vz) * .35, 2 + vr * .22, A.y); for (let i = 0; i < Math.min(14, 2 + vr); i++) C.pt.solta(x, A.y + rnd(.4, 1), z, (A.vx + B.vx) * .3 + rnd(-5, 5), rnd(1, 5), (A.vz + B.vz) * .3 + rnd(-5, 5), .4, .15, .04, 1, .75, .3, 1, 12); }
}
function leva(C, Q, nx, nz, d, X, F, x, z, outro, rem) {
  const o = Q.o; if (!Q.k) { if (rem) return; if (d < .25) return; o.batN = outro.t === 'carro' ? 'lata' : outro.t === 'bau' ? 'onibus' : outro.t; const q = o.tranco(nx, nz, d, X, F); if (o.destruido > 0) { if (d > 2.4) { o.imuneB = 0; o.amassar(d, X, F, q.nr, q.nf, .7); o.fx.batida?.(o, d, X, F); } if (!o.solto3 && !o.l.vao && d > 1) o.desgovernar(6, q.nr, q.nf); } else { if (o.solto3 && d > 3) { o.imuneB = 0; const S = o.solto3; S.t = Math.min(S.t, 2); S.par = 0; o.v.y += Math.min(3, d * .16); S.w.addScaledVector(f.set(Q.s, 0, -Q.c), -q.nr * Math.min(d, 14) * .22); } o.pancada(d, X, F, q.nr, q.nf, outro.t === 'bus' || outro.t === 'bau' ? .8 : .55); } Q.vx = o.v.x; Q.vz = o.v.z; if (o === C.eu && outro.t === 'bus' && d > 5) C.ui.aviso('O ônibus nem sentiu'); return; }
  const gira = (F * (nx * Q.c + nz * Q.s) - X * (nx * Q.s - nz * Q.c)) / Q.l; if (d > 3 && !o.moto) { o.torto = 1; C.amassaRua(o.m, x, z, nx, nz, d, Q.w, Q.l); }
  if (o.cr) { const k = o.cr; k.v.x += nx * d; k.v.z += nz * d; if (d > 3) k.v.y += Math.min(3, d * .12); if (k.solto3) { k.solto3.w.y -= gira * d * .7; k.solto3.par = 0; } k.parou = 0; Q.vx = k.v.x; Q.vz = k.v.z; return; }
  if (Q.k === 2) { if (d < .4) return; o.fora = 1; o.cr = new Avulso(o.m, 'carro', new V(nx * d, Math.min(4, d * .1), nz * d), cl(gira * d * .7, -5, 5), 0, Math.max(0, (o.rm ? o.i : o.s) | 0), C.efx); Q.solto = true; Q.vx = nx * d; Q.vz = nz * d; return; }
  const a = o.an ?? P.a[cl(o.s | 0, 0, P.n - 1)], v = o.va ?? o.v, ao = nx * Math.sin(a) - nz * Math.cos(a), la = nx * Math.cos(a) + nz * Math.sin(a);
  if (d > (o.moto ? 1.5 : 4.5)) { C.soltarTraf(o, nx * d, nz * d, cl(gira * d * .7, -5, 5), cl(la * Math.max(0, d - 5) * .3, -4, 4)); Q.solto = true; Q.vx = o.cr.v.x; Q.vz = o.cr.v.z; if (o.moto && outro.o === C.eu) C.ui.aviso('Motoboy no chão! Ele levanta xingando'); } else { o.em = cl((o.em || 0) + la * d * .5, -2, 2); o.v2 = cl(v + ao * d, -14, 14) || .01; if (d > 1.1 && !o.trem) o.batido = 1; }
}
