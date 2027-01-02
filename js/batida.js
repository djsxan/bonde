// BATIDA: o que acontece com o carro num acidente.
// 1) choque: impulso com massa e momento de inércia; quem é mais pesado muda menos de velocidade
// 2) lataria: amassa perto do ponto da pancada, conforme a mudança de velocidade; a cabine é mais rígida
// 3) capotagem: acima de certo limite o carro vira corpo rígido, com atrito em cada canto, até parar
import { T } from './geo.js';
import { trincar, vidroNovo } from './estrago.js';
import { P, G, local } from './pista.js';
const V = T.Vector3, cl = (v, a, b) => v < a ? a : v > b ? b : v, K2 = 1.57, CM = .58, DIM = [1, 1, 1, CM], IX = new V();
// massas em toneladas
export const MASSA = { carro: 1.15, bau: 5.5, bus: 11, moto: .25, trilho: 14 };
// toneladas de cada carro com o motorista dentro; o reforço da oficina pesa um pouco
const PESO = { marmita: .98, laje: 1.3, rabiola: 1.24, fujao: 1.78, amarelinho: 1.14, vovo: .86, gato: 1.52, executivo: 1.42, jipao: 1.7 };
export const pesoDe = m => 1.2 * ((PESO[m.id] || 1.15) / 1.2) ** .7 * (1 + (m.vis?.casca || 0) * .035);
export const massa = c => c.peso ||= pesoDe(c.m);
// FORMA de quem bateu: muro achata a frente inteira, carro afunda um pedaço, ônibus pega mais alto, moto só marca. r: largura, d: fundura, e: quanto a marca é plana
const FORMA = { muro: { r: 1.55, d: .82, e: .7 }, lata: { r: 1, d: 1, e: 1.4 }, onibus: { r: 1.4, d: 1.12, e: .8, y: .28 }, bus: { r: 1.4, d: 1.12, e: .8, y: .28 }, moto: { r: .6, d: .7, e: 1.8 }, teto: { r: 1.2, d: 1, e: 1 } };
// farol ou lanterna de um lado só: os triângulos daquele lado somem, o outro continua aceso
function cega(o, s) { if (!o) return; if (!o.original) { o.original = o.geometry; o.geometry = o.geometry.clone(); } const g = o.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, at = i => ix ? ix.getX(i) : i; for (let t = 0; t < n; t += 3) { const [a, b, d] = [at(t), at(t + 1), at(t + 2)]; if ((p.getX(a) + p.getX(b) + p.getX(d)) * s <= 0) continue; if (ix) { ix.setX(t + 1, a); ix.setX(t + 2, a); } else for (const q of [b, d]) p.setXYZ(q, p.getX(a), p.getY(a), p.getZ(a)); } (ix || p).needsUpdate = true; }
// chapa que sai do encaixe: gira em volta da dobradiça sem sair do lugar
const eixoP = new V();
function entorta(o, x, y, z, rx, ry) { o.rotation.set(rx, ry, 0); eixoP.set(x, y, z).applyEuler(o.rotation); o.position.set(x - eixoP.x, y - eixoP.y, z - eixoP.z); }
const a1 = new V(), a2 = new V(), a3 = new V(), a4 = new V(), a5 = new V(), dq = new T.Quaternion(), iq = new T.Quaternion();
// pontos que tocam o chão ou a parede: [x, y, z, é roda?]
const PT = []; for (const x of [-1, 1]) for (const z of [-1, 1]) PT.push([x * .8, -CM, z * 1.3, 1], [x * .82, -.05, z * 2, 0], [x * .62, .82, z * .75 + .15, 0], [x * .86, .2, z * .9, 0]);
// cada janela quebra sozinha: F para-brisa, T vidro de trás, E e D as laterais
export function quebraVidro(c, onde) {
  c.jan ||= {}; if (c.jan[onde] === 2 || !c.vidro.visible) return false; c.jan[onde] = 2; const m = c.vidro; if (!m.original) { m.original = m.geometry; m.geometry = m.geometry.clone(); } const g = m.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, W = c.D.W * .62, at = i => ix ? ix.getX(i) : i; const zm = (c.D.cab.zp + c.D.cab.zt) / 2;
  for (let t = 0; t < n; t += 3) { const [a, b, d] = [at(t), at(t + 1), at(t + 2)], x1 = p.getX(b) - p.getX(a), y1 = p.getY(b) - p.getY(a), z1 = p.getZ(b) - p.getZ(a), x2 = p.getX(d) - p.getX(a), y2 = p.getY(d) - p.getY(a), z2 = p.getZ(d) - p.getZ(a), nx = Math.abs(y1 * z2 - z1 * y2), nz = Math.abs(x1 * y2 - y1 * x2), cx = p.getX(a) + p.getX(b) + p.getX(d), cz = (p.getZ(a) + p.getZ(b) + p.getZ(d)) / 3, k = nx > nz * 1.3 ? cx > 0 ? 'D' : 'E' : cz < zm ? 'F' : 'T'; if (k !== onde) continue; if (ix) { ix.setX(t + 1, a); ix.setX(t + 2, a); } else for (const q of [b, d]) p.setXYZ(q, p.getX(a), p.getY(a), p.getZ(a)); }
  (ix || p).needsUpdate = true; if (c.tri) { (c.triK || []).forEach((k, i) => { if (k === onde) c.tri.setMatrixAt(i, new T.Matrix4().makeScale(0, 0, 0)); }); c.tri.instanceMatrix.needsUpdate = true; } c.fx?.estilhaco?.(c); return true;
}
export const BATIDA = {
  // empurrão: n = direção (mundo, unitária), dv = mudança de velocidade do centro (m/s), rx/rf = onde pegou (direita, frente)
  tranco(nx, nz, dv, rx, rf) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw), nr = nx * c + nz * s, nf = nx * s - nz * c; this.v.x += nx * dv; this.v.z += nz * dv; const w = (rf * nr - rx * nf) * dv / K2; if (this.solto3) this.solto3.w.y -= w; else this.guin = cl(this.guin + w, -7, 7); return { nr, nf, w }; },
  // consequências de uma mudança de velocidade
  pancada(dv, rx, rf, nr, nf, y = .55) {
    if (this.imuneB > 0 && dv < 6) return; if (dv > 2.4) { /* encostou de lado inteiro: a marca cai em qualquer ponto da lateral, não sempre no mesmo */ this.amassar(dv, rx, rf === 1.2 ? 1.5 - Math.random() * 2.9 : rf, nr, nf, y + (Math.random() - .5) * .16); this.fx.batida?.(this, dv, rx, rf); }
    if (rf > .8 && dv > 5) { this.motor = Math.min(1, this.motor + (dv - 5) * .016); this.puxa = cl(this.puxa + rx * dv * .002, -.07, .07); }
    if (dv > 6 && this.casco !== undefined && !(this.imuneT > 0)) this.casco -= (dv - 6) * 1.15 / (this.m.ref || 1);
    if (dv > 3) { this.inv = 0; this.dano(dv * (dv > 9 ? 1.25 : .9), rx, -rf); }
    if (!this.solto3 && !this.l.vao && !this.caiu && (dv > 13 || (dv > 8.5 && Math.abs(nr) > .6))) this.desgovernar(dv, nr, nf);
  },
  // ---------- lataria ----------
  amassar(dv, rx, rf, nr, nf, y) {
    const D = this.D, perto = !this.fx.perto || this.fx.perto(this), d = cl((dv - 2) * .034 / (.55 + this.m.casca * .45), .02, .62), teto = nr === 0 && nf === 0;
    this.nAm = (this.nAm || 0) + 1; this.ultAm = [this.nAm, ...[dv, rx, rf, nr, nf, y].map(v => Math.round(v * 100) / 100)]; if (!perto) return;
    // direção para dentro e ponto na casca, no referencial do modelo (frente = -z)
    const n = teto ? a1.set(0, -1, 0) : a1.set(nr, 0, -nf).normalize(), c = a2.set(cl(rx, -D.W, D.W), y, cl(-rf, D.zf, D.zr)); if (teto) c.y = this.altM || 1.4; else if (Math.abs(n.z) > Math.abs(n.x)) c.z = n.z > 0 ? D.zf - .06 : D.zr + .06; else c.x = n.x > 0 ? -D.W : D.W;
    const F = teto ? FORMA.teto : FORMA[this.batN || 'muro'] || FORMA.lata; if (F.y && !teto) c.y += F.y; const zp = D.cab.zp - .2, zt = D.cab.zt, fino = d > .06 && this.fx.fino?.(this) ? 1 : 0; this.corpo.traverse(o => { if (o.isMesh && !o.userData.fixo) amassaMalha(o, n, c, d * F.d, teto, zp, zt, fino, F); }); if (dv > 5 && this.vidro.visible) { const on = teto || Math.abs(nf) > Math.abs(nr) && nf < 0 ? 'F' : Math.abs(nf) > Math.abs(nr) ? 'T' : nr < 0 ? 'D' : 'E'; if (dv > 20) { this.vidro.visible = false; this.fx.estilhaco?.(this); } else if (on === 'F') { trincar(this, dv, rx, teto); this.fx.trincou?.(this, dv); if (dv > 15 && Math.random() < .5) quebraVidro(this, 'F'); } else { if (dv > 7) quebraVidro(this, on); if (dv > 11) trincar(this, dv * .7, rx, 0, 1); } }
    if (!teto && Math.abs(nf) > .6) this.eixos.forEach((e, i) => { if ((i < 2) === (nf < 0) && Math.sign(e.position.x) * rx > -.5) { e.position.z = cl(e.position.z + (nf < 0 ? 1 : -1) * d * .22, this.ez[i] - .16, this.ez[i] + .16); e.rotation.z = cl(e.rotation.z + d * .3 * Math.sign(e.position.x), -.2, .2); } });
    if (!teto) this.solta1(d, dv, rx, nr, nf);
  },
  // o que quebra ou sai do lugar conforme o canto que levou: farol, lanterna, capô, porta-malas, porta
  solta1(d, dv, rx, nr, nf) {
    const D = this.D, pt = this.partes, K = this.solto1 ||= {}, luz = (k, m, s) => { if (K[k + s]) return; K[k + s] = 1; for (const o of m) cega(o, s); this.fx.lente?.(this, k === 'f' ? 1 : -1, s, dv); }; if (!pt?.capo) return;
    if (Math.abs(nf) > .5 && d > .07) for (const s of rx > .28 ? [1] : rx < -.28 ? [-1] : d > .17 ? [-1, 1] : []) nf < 0 ? luz('f', [this.lf, this.lc], s) : luz('t', [this.lt, this.lb], s);
    /* o capô empena e abre um palmo, nunca o bastante para tampar o para-brisa */ if (nf < -.5 && d > .13 && this.vida.capo > 0) { K.capo = Math.min(.115, (K.capo || 0) + d * .22); entorta(pt.capo, 0, D.cond.yc, D.cab.z0, K.capo, rx * .05); }
    if (nf > .5 && d > .13 && this.vida.mala > 0 && !D.van) { K.mala = Math.min(.42, (K.mala || 0) + d * .8); entorta(pt.mala, 0, D.cond.yc, D.cab.z1, -K.mala, rx * .06); }
    if (Math.abs(nr) > .6 && d > .1) { const s = nr < 0 ? 1 : -1, k = s > 0 ? 'portaD' : 'portaE'; if (this.vida[k] > 0) { K[k] = Math.min(.3, (K[k] || 0) + d * .5); entorta(pt[k], s * D.W, .6, D.porta?.[0] ?? -.6, 0, s * K[k]); } }
  },
  desamassar() { this.motor = 0; this.puxa = 0; if (!this.corpo) return; this.solto1 = null; for (const k of ['capo', 'mala', 'portaE', 'portaD']) this.partes?.[k]?.position.set(0, 0, 0), this.partes?.[k]?.rotation.set(0, 0, 0); this.corpo.traverse(o => { tiraFila(o); if (o.original) { o.geometry.dispose(); o.geometry = o.original; o.original = null; } }); if (this.vidro) { this.vidro.visible = true; this.jan = {}; vidroNovo(this); } this.fx?.arrumou?.(this); if (this.lf) this.lf.visible = true; this.eixos?.forEach((e, i) => { e.position.z = this.ez[i]; e.rotation.z = 0; }); },
  // ---------- corpo rígido ----------
  desgovernar(dv, nr, nf, vy = 0) {
    const w = new V(0, -this.guin, 0), f = a1.set(Math.sin(this.yaw), 0, -Math.cos(this.yaw)), d = a2.set(Math.cos(this.yaw), 0, Math.sin(this.yaw)), k = cl(dv - 6, 0, 16);
    // a pancada pega abaixo do centro de massa e o para-choque sobe no obstáculo: rola para o lado de onde veio, ou empina
    w.addScaledVector(f, -nr * k * .3); w.addScaledVector(d, nf * k * .055); this.v.y = Math.max(this.v.y, 0) + k * .16 + vy;
    this.solto3 = { w, cm: this.p.clone().addScaledVector(a3.set(0, 1, 0).applyQuaternion(this.q), this.dim?.[3] ?? CM), t: 0, par: 0, toque: 0 }; this.der = 0; this.giro = 0; this.rolV = this.pitV = 0; this.vaz *= .3; this.capotou = 0; this.fx.solto?.(this, dv);
  },
  tombar(dt) {
    const [sx, sy, sz, CM] = this.dim || DIM, IN = IX.set(1.5 * sz * sz, K2 * sz * sz, .46 * sx * sx * Math.max(1, sy * .8)); const S = this.solto3, { w, cm } = S, v = this.v, l = this.l, h = dt / 4; S.t += dt; S.toque -= dt; this.imuneB -= dt; this.inv -= dt; this.boost = 0; this.turbo = false; this.derrapa = 0; let bat = 0, bp = null, bn = null, chao = 0;
    local(cm.x, cm.z, this.i, l); this.i = l.i; const gx = cm.x, gz = cm.z, c = Math.cos(l.a), s = Math.sin(l.a), N = a5.set(-s * l.sl + c * l.b, 1, c * l.sl + s * l.b).normalize(), lim = l.w / 2 + .15, y0 = l.y;
    const bate = (r, n, pen, mu, muF, roda) => { // impulso com atrito de Coulomb no ponto r
      const u = a2.copy(w).cross(r).add(v), vn = u.dot(n); if (vn < 0) { const inv = q => { a3.copy(r).cross(q).applyQuaternion(iq); a3.x /= IN.x; a3.y /= IN.y; a3.z /= IN.z; a3.applyQuaternion(this.q).cross(r); return 1 + a3.dot(q); }, e = vn < -2.5 ? .18 : 0, jn = -(1 + e) * vn / inv(n), t = a4.copy(u).addScaledVector(n, -vn), vt = t.length(); let jt = 0; if (vt > .02) { t.divideScalar(vt); let m = mu; if (roda) { const f = Math.abs(a3.set(0, 0, 1).applyQuaternion(this.q).dot(t)); m = mu * (vt > 6.5 ? 1.45 : 1) * (1 - f) + muF * f; } /* de lado e rápido, a borda da roda crava no asfalto e o carro tropeça */  jt = Math.min(m * jn, vt / inv(t)); }
        const J = a2.copy(n).multiplyScalar(jn).addScaledVector(t, -jt); v.add(J); const dw = a3.copy(r).cross(J).applyQuaternion(iq); dw.x /= IN.x; dw.y /= IN.y; dw.z /= IN.z; w.add(dw.applyQuaternion(this.q)); if (!roda && -vn > bat) { bat = -vn; bp = r.clone().applyQuaternion(iq); bn = n.clone().applyQuaternion(iq); } } if (pen > 0) cm.addScaledVector(n, pen * .5); };
    const r = new V(), nw = new V();
    for (let k = 0; k < 4; k++) { v.y -= G * h; cm.addScaledVector(v, h); const wl = w.length(); if (wl > 11) w.multiplyScalar(11 / wl); if (wl > 1e-4) { dq.setFromAxisAngle(a1.copy(w).divideScalar(wl), wl * h); this.q.premultiply(dq).normalize(); } iq.copy(this.q).invert(); w.multiplyScalar(1 - .25 * h);
      for (const [x, y, z, roda] of PT) { r.set(x * sx, roda ? -CM : y * sy, z * sz).applyQuaternion(this.q); const X = cm.x + r.x - gx, Zz = cm.z + r.z - gz, Yy = cm.y + r.y - y0, alt = X * N.x + Yy * N.y + Zz * N.z; if (!l.vao && alt < 0 && alt > -3) { chao = 1; bate(r, N, -alt, roda ? 1.28 : .52, .12, roda); }
        const la = l.lat + r.x * c + r.z * s + (cm.x - gx) * c + (cm.z - gz) * s; if (Math.abs(la) > lim && Yy < 2.6 * Math.max(1, sy)) { const g = Math.sign(la); nw.set(-c * g, 0, -s * g); bate(r, nw, Math.min(.4, Math.abs(la) - lim), .35, .35, 0); } } }
    this.p.copy(cm).addScaledVector(a1.set(0, 1, 0).applyQuaternion(this.q), -CM); this.vf = Math.hypot(v.x, v.z); this.chao = !!chao; const up = a1.set(0, 1, 0).applyQuaternion(this.q).y; if (up < .15) this.capotou = 1;
    if (bat > 3.6 && S.toque <= 0) { S.toque = .12; const tt = Math.abs(bn.y) > .75; this.batN = tt ? 'teto' : 'muro'; this.imuneB = 0; this.amassar(bat, bp.x, -bp.z, tt ? 0 : bn.x, tt ? 0 : -bn.z, bp.y + CM); this.fx.batida?.(this, bat, bp.x, -bp.z); if (bat > 6) { this.inv = 0; this.dano(bat * .6, bp.x, bp.z); } }
    const W = w.length(), f = a1.set(0, 0, -1).applyQuaternion(this.q), volta = () => { if (this.fixo) { this.solto3 = null; this.parou = 1; v.set(0, 0, 0); return; } this.yaw = Math.atan2(f.x, -f.z); this.guin = cl(-w.y, -1.2, 1.2); this.solto3 = null; this.chao = true; this.i = l.i; this.mar = this.vf > 27 ? 4 : this.vf > 18 ? 3 : this.vf > 10 ? 2 : 1; this.imuneB = .6; };
    if (up > .86 && S.t > .45 && Math.hypot(w.x, w.z) < 1.1 && chao && cm.y - y0 < CM + .25 && !(this.destruido > 0)) { if (W < 2.6 || S.t > 2.2) return volta(); }
    S.par = this.vf < 2.2 && W < 1.2 ? S.par + dt : 0; if (S.par > .7 || S.t > 7) { if (this.fixo || this.destruido > 0) { S.par = 0; S.t = .6; w.set(0, 0, 0); v.set(0, 0, 0); if (this.fixo) { this.solto3 = null; this.parou = 1; } return; } const v0 = up > .8; volta(); if (!v0) { this.desvirado = 1; this.fx.desvirou?.(this); const lat = cl(l.lat, -l.w / 2 + 2.4, l.w / 2 - 2.4); if (l.r < 0) this.largar(Math.min(l.i, P.n - 6), lat, 6); else this.largar(l.i, 0, 6); this.imuneB = 1.5; } }
    if (this.p.y < y0 - 5) { this.solto3 = null; this.caiu = 1; }
  },
};
// REFINO: a chapa perto da pancada é cortada em pedaços menores antes de dobrar. O corte é decidido por aresta, então os vizinhos cortam no mesmo ponto e não abre fresta
export function refina(o, c, R, lim = .115, teto = 26000, voltas = 3) {
  let g = o.geometry; if (g.index || !g.attributes.position) return 0; for (let volta = 0; volta < voltas; volta++) {
    const N = Object.entries(g.attributes), A = g.attributes.position.array, n = A.length / 9; if (n > teto) return 0; const L2 = lim * lim, R2 = R * R, corta = (a, b) => { const x = A[a] - A[b], y = A[a + 1] - A[b + 1], z = A[a + 2] - A[b + 2]; if (x * x + y * y + z * z < L2) return 0; const u = (A[a] + A[b]) / 2 - c.x, v = (A[a + 1] + A[b + 1]) / 2 - c.y, w = (A[a + 2] + A[b + 2]) / 2 - c.z; return u * u + v * v + w * w < R2 ? 1 : 0; };
    const out = []; let q = 0; for (let t = 0; t < n; t++) { const i = t * 9, k = corta(i, i + 3) | corta(i + 3, i + 6) << 1 | corta(i + 6, i) << 2; if (k) q++; out.push(k); } if (!q) return 0;
    // 0,1,2 são os cantos; 3,4,5 os meios das arestas 01, 12 e 20
    const F = [[0, 1, 2], [0, 3, 2, 3, 1, 2], [0, 1, 4, 0, 4, 2], [0, 3, 2, 3, 4, 2, 3, 1, 4], [0, 1, 5, 5, 1, 2], [0, 3, 5, 3, 1, 5, 5, 1, 2], [0, 1, 4, 0, 4, 5, 5, 4, 2], [0, 3, 5, 3, 1, 4, 5, 4, 2, 3, 4, 5]], M = [[0, 1], [1, 2], [2, 0]]; let nv = 0; for (const k of out) nv += F[k].length;
    const nova = (S, s) => { const D = new Float32Array(nv * s); let p = 0; for (let t = 0; t < n; t++) for (const v of F[out[t]]) { if (v < 3) { const b = (t * 3 + v) * s; for (let j = 0; j < s; j++) D[p++] = S[b + j]; } else { const a = (t * 3 + M[v - 3][0]) * s, b = (t * 3 + M[v - 3][1]) * s; for (let j = 0; j < s; j++) D[p++] = (S[a + j] + S[b + j]) / 2; } } return D; };
    const h = new T.BufferGeometry(); for (const [k, a] of N) h.setAttribute(k, new T.BufferAttribute(nova(a.array, a.itemSize), a.itemSize)); h.userData = { ...g.userData, rep: nova(g.userData.rep || o.original.attributes.position.array, 3), fino: 1 }; g.dispose(); o.geometry = g = h; } return 1;
}
// a chapa dobrada continua lisa: a normal vem da média das faces vizinhas, menos onde o vinco é forte
function alisa(A, B, l) {
  const N = new Float32Array(l.length * 3), M = new Map(), ch = j => (Math.round(A[j] * 400) + 2000) * 16777216 + (Math.round(A[j + 1] * 400) + 2000) * 4096 + Math.round(A[j + 2] * 400) + 2048;
  l.forEach((i, t) => { const ux = A[i + 3] - A[i], uy = A[i + 4] - A[i + 1], uz = A[i + 5] - A[i + 2], vx = A[i + 6] - A[i], vy = A[i + 7] - A[i + 1], vz = A[i + 8] - A[i + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const s = x * B[i] + y * B[i + 1] + z * B[i + 2] < 0 ? -1 : 1; N[t * 3] = x * s; N[t * 3 + 1] = y * s; N[t * 3 + 2] = z * s; for (let k = 0; k < 9; k += 3) { const c = ch(i + k), v = M.get(c); if (v) v.push(t); else M.set(c, [t]); } });
  l.forEach((i, t) => { const x = N[t * 3], y = N[t * 3 + 1], z = N[t * 3 + 2], L = Math.hypot(x, y, z) || 1; for (let k = 0; k < 9; k += 3) { let X = 0, Y = 0, Z = 0; for (const o of M.get(ch(i + k))) { const a = N[o * 3], b = N[o * 3 + 1], c = N[o * 3 + 2], m = Math.hypot(a, b, c) || 1; if ((a * x + b * y + c * z) / (m * L) > .5) { X += a; Y += b; Z += c; } } const m = Math.hypot(X, Y, Z) || 1; B[i + k] = X / m; B[i + k + 1] = Y / m; B[i + k + 2] = Z / m; } });
}
// AMASSADO EM FATIAS: dobrar a lataria de uma vez travava o jogo por um instante a cada batida. Agora cada batida entra numa fila
// e o trabalho pesado (copiar a malha, refinar em volta do impacto, dobrar) é feito um pedaço por quadro.
const FILA = [], tiraFila = o => { for (let i = FILA.length - 1; i >= 0; i--) if (FILA[i].o === o) FILA.splice(i, 1); };
export function amassaMalha(o, n, c, d, teto = false, zp = -.6, zt = .9, fino = 0, F = null) {
  if (!o.geometry?.attributes.position) return; if (FILA.length > 90) FILA.splice(0, 30); FILA.push({ o, n: { x: n.x, y: n.y, z: n.z }, c: { x: c.x, y: c.y, z: c.z }, d, teto, zp, zt, fino, F, f: 0, v: 0 });
}
export function amassaFila(ms = 3) {
  const t0 = performance.now(); while (FILA.length) { const j = FILA[0], o = j.o; if (!o.geometry?.attributes.position || ++j.v > 400) { FILA.shift(); continue; }
    if (j.f === 0) { j.f = 1; if (!o.original) { o.original = o.geometry; o.geometry = o.original.clone(); } }
    else if (j.f < 4) { const R = (.6 + j.d * 1.5) * (j.F?.r || 1); j.f = j.fino && refina(o, j.c, R * 1.05, .115, 26000, 1) ? j.f + 1 : 4; }
    else { amassaJa(o, j.n, j.c, j.d, j.teto, j.zp, j.zt, j.fino, j.F); FILA.shift(); }
    if (performance.now() - t0 > ms) break; }
}
export const amassaTudo = () => { while (FILA.length) amassaFila(1e9); };
function amassaJa(o, n, c, d, teto = false, zp = -.6, zt = .9, fino = 0, F = null) {
  const R = (.6 + d * 1.5) * (F?.r || 1), EX = F?.e || 1.4, L = .3 + d * 1.5; if (!o.geometry?.attributes.position) return; if (!o.original) { o.original = o.geometry; o.geometry = o.original.clone(); } const rep = o.geometry.userData.rep || o.original.attributes.position.array, fn = fino && o.geometry.userData.fino, cr = fn && o.geometry.attributes.color?.array, gw = o.geometry.attributes.glow?.array, lu = o.geometry.attributes.lus?.array; let pint = false; const p = o.geometry.attributes.position, m = o.geometry.attributes.normal, A = p.array, B = m?.array; let mexeu = false; const tocados = [];
      for (let i = 0; i < A.length; i += 9) { let k3 = 0; for (let k = 0; k < 9; k += 3) { const x = A[i + k], Y = A[i + k + 1], z = A[i + k + 2], dx = x - c.x, dy = (Y - c.y) * .72, dz = z - c.z, s = dx * n.x + dy * n.y + dz * n.z; if (s > L * 3) continue; const u = Math.hypot(dx - s * n.x, dy - s * n.y, dz - s * n.z); if (u > R) continue;
          // célula de sobrevivência: portas e teto cedem bem menos que capô e porta-malas
          const cab = teto ? .55 : 1 - .55 * cl(Math.min(z - zp, zt - z) / .5 + .5, 0, 1), w = Math.pow(1 - (u / R) ** 2, EX), f = Math.exp(-Math.max(0, s) / L), h = d * w * f * cab - (fn && !lu ? .014 : 0); if (h < .003) continue; const r = Math.sin(x * 4.6 + Y * 9.4 + z * 5.3), q = Math.sin(x * 6.7 - Y * 5.1 + z * 4.2); A[i + k] += n.x * h * (1 + r * .16) + q * h * .1 * Math.abs(n.z); A[i + k + 1] += n.y * h + (q * .16 + .07 * Math.abs(n.z)) * h; A[i + k + 2] += n.z * h * (1 + r * .16) + q * h * .1 * Math.abs(n.x); k3 = 1;
          if (fn) { /* sanfona: a chapa fina dobra em ondas curtas; no miolo a tinta sai e aparece o ferro */ const O = i + k, a = Math.min(.05, Math.max(0, h - .03) * .22), e = Math.sin(s * 15 + r * 1.3) * a, f2 = Math.sin(u * 13 + q * 1.6) * a * .8, cz2 = z > zp && z < zt ? .4 : 1; A[O + 1] += e * cz2 * (Math.abs(n.z) > .5 ? 1 : .3); A[O] += n.x * f2 * cz2; A[O + 2] += n.z * f2 * cz2; for (const [t, m] of [[0, .3], [1, .13], [2, .62]]) A[O + t] = cl(A[O + t], rep[O + t] - m, rep[O + t] + m); if (cr && lu && !(gw?.[(i + k) / 3] > 0) && lu[(i + k) / 3] > .3 && lu[(i + k) / 3] <= 1) { const j = (i + k) / 3, m2 = cl((h / d - .52) * 2.4 + Math.sin(x * 41 + Y * 13) * .3 + Math.sin(Y * 57 - z * 37) * .3, 0, .85) * Math.min(1, d * 5); if (m2 > .05) { const F = Math.sin(x * 23 + z * 29) > .2 ? [.3, .29, .28] : [.12, .1, .09]; for (let t = 0; t < 3; t++) cr[i + k + t] += (F[t] - cr[i + k + t]) * m2; lu[j] += (.34 - lu[j]) * m2; pint = true; } } } /* a gaiola da cabine segura: coluna e teto não invadem o lugar do motorista */ if (z > zp - .45 && z < zt + .1 && Y > .8) { const O = rep; for (const [j, m] of [[0, .1], [1, .13], [2, .1]]) { const a = O[i + k + j]; A[i + k + j] = A[i + k + j] < a - m ? a - m : A[i + k + j] > a + m ? a + m : A[i + k + j]; } } }
        if (k3) { mexeu = true; if (fn) { tocados.push(i); continue; } if (B) { const ux = A[i + 3] - A[i], uy = A[i + 4] - A[i + 1], uz = A[i + 5] - A[i + 2], vx = A[i + 6] - A[i], vy = A[i + 7] - A[i + 1], vz = A[i + 8] - A[i + 2]; let X = uy * vz - uz * vy, Yy = uz * vx - ux * vz, Zz = ux * vy - uy * vx; const l = Math.hypot(X, Yy, Zz) || 1, sg = X * B[i] + Yy * B[i + 1] + Zz * B[i + 2] < 0 ? -1 / l : 1 / l; X *= sg; Yy *= sg; Zz *= sg; for (let k = 0; k < 9; k += 3) { B[i + k] = B[i + k] * .35 + X * .65; B[i + k + 1] = B[i + k + 1] * .35 + Yy * .65; B[i + k + 2] = B[i + k + 2] * .35 + Zz * .65; } } } }
      if (tocados.length && B) alisa(A, B, tocados); if (pint) { o.geometry.attributes.color.needsUpdate = o.geometry.attributes.lus.needsUpdate = true; } if (mexeu) { p.needsUpdate = true; if (m) m.needsUpdate = true; } }
export const inteira = o => { tiraFila(o); if (o.original) { o.geometry.dispose(); o.geometry = o.original; o.original = null; } };
// veículo da rua ou estacionado que levou pancada: o mesmo corpo rígido dos corredores
const DIMS = { carro: [1, 1, 1, .58], bau: [1.25, 2.3, 1.5, 1.15], bus: [1.5, 2.35, 2.7, 1.2], moto: [.4, 1, .52, .55] };
export class Avulso { constructor(m, tipo, v, wy, wr, i, fx) { this.g = m; this.tipo = tipo; this.dim = DIMS[tipo]; this.fixo = 1; this.fx = fx; this.p = m.position.clone(); this.q = m.quaternion.clone(); this.v = v; this.l = {}; this.i = i; this.t = 0; this.imuneB = 0; this.vaz = 0; const f = a1.set(0, 0, -1).applyQuaternion(this.q); this.yaw = Math.atan2(f.x, -f.z); this.guin = 0; local(this.p.x, this.p.z, i, this.l, 20, 20); this.desgovernar(6, 0, 0); this.solto3.w.y = -wy; this.solto3.w.addScaledVector(a1.set(Math.sin(this.yaw), 0, -Math.cos(this.yaw)), wr); }
  passo(dt) { this.t += dt; if (this.solto3) this.tombar(dt); else if (this.v.lengthSq() > .5) { this.parou = 0; this.desgovernar(6, 0, 0); } // passou do chão numa batida forte ou numa emenda de ruas: volta para cima do asfalto. Só some quem cai num vão de verdade
    if (this.l.vao) this.noVao = 1; const y = this.l.y; if (this.p.y < y - 1.2 || this.caiu) { if (this.noVao) { if (this.p.y < y - 14 || this.caiu) { this.sumiu = this.parou = 1; this.solto3 = null; this.v.set(0, 0, 0); } } else { const h = y + .1 - this.p.y; this.p.y += h; this.caiu = 0; this.v.y = Math.max(0, this.v.y); if (this.solto3) this.solto3.cm.y += h; } } else if (!this.l.vao) this.noVao = 0;
    this.g.position.copy(this.p); this.g.quaternion.copy(this.q); } }
Object.assign(Avulso.prototype, BATIDA, { dano() { }, amassar() { }, largar() { }, desgovernar(dv, nr, nf, vy = 0) { BATIDA.desgovernar.call(this, dv, nr, nf, vy); }, pancada() { } });
// choque entre dois corpos: devolve a mudança de velocidade de cada um
export function choque(vr, m1, k1, m2, k2, e = .15) { const j = (1 + e) * vr / ((1 + k1 * k1 / K2) / m1 + (1 + k2 * k2 / K2) / m2); return [j / m1, j / m2]; }
