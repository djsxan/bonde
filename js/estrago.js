// ESTRAGO: o que fica depois da pancada. Vidro trincado preso no carro, faísca que quica no chão e peça pendurada raspando no asfalto.
import { T, MATC, tela } from './geo.js';
const V = T.Vector3, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v;
let texT = null, gT = null, mT = null;
const desenho = () => texT ||= tela(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = '#fff'; const c = w / 2, N = 17, R = []; for (let k = 0; k < N; k++) { let a = (k + rnd(-.3, .3)) / N * 6.283, r = 3, x = c, y = c; const L = rnd(.55, 1) * c, p = []; g.beginPath(); g.moveTo(c, c); while (r < L) { r += rnd(8, 18); a += rnd(-.09, .09); x = c + Math.cos(a) * r; y = c + Math.sin(a) * r; g.lineTo(x, y); p.push([x, y]); } g.lineWidth = 1.5; g.globalAlpha = .9; g.stroke(); R.push(p); } g.globalAlpha = .6; g.lineWidth = 1; for (let k = 0; k < N; k++) for (let j = 0; j < 6; j++) { const a = R[k][j], b = R[(k + 1) % N][j]; if (a && b && Math.random() < .75 - j * .09) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } } g.globalAlpha = 1; const gr = g.createRadialGradient(c, c, 0, c, c, 26); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#fff0'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
// para-brisa é laminado: trinca, fica branco, e só cai numa pancada muito forte
export function trincar(c, dv, rx) {
  const D = c.D.cond, l = c.trincas ||= []; if (!D || !c.vidro) return; const L = cl(.16 + (dv - 5) * .04, .16, .62); if (l.length >= 4) { const k = l[Math.random() * 4 | 0]; k[2] = Math.min(.7, k[2] + L * .3); return; }
  const a = new V(0, D.yc, D.zv), b = new V(0, D.ym, D.zp).sub(a), h = b.length(); b.normalize(); const x = cl(rx * .5 + rnd(-.3, .3), -.5, .5), y = rnd(.12, .75) * h; l.push([x, y, L, Math.random()]);
  gT ||= new T.PlaneGeometry(1, 1); mT ||= new T.MeshBasicMaterial({ map: desenho(), transparent: true, opacity: .8, depthWrite: false, side: T.DoubleSide, color: '#dfe6ea' }); const m = new T.Mesh(gT, mT), n = new V(0, b.z, -b.y); if (n.z > 0) n.negate(); m.position.copy(a).addScaledVector(b, y).addScaledVector(n, .05 + .11 * (1 - (x / .7) ** 2)); m.position.x = x; m.rotation.x = Math.atan2(b.z, b.y); m.rotation.z = 0; m.scale.set(L * 1.7, L * 1.7, 1); m.renderOrder = 7; m.userData.fixo = 1; m.layers.mask = c.vidro.layers.mask; c.vidro.add(m); (c.trM ||= []).push(m);
}
export function vidroNovo(c) { c.trincas = []; for (const m of c.trM || []) m.removeFromParent(); c.trM = []; }
// faíscas: riscos de ferro em brasa que caem, quicam e apagam
export class Faiscas {
  constructor(cena, n) { this.n = n; this.k = 0; this.l = Array.from({ length: n }, () => ({ t: 0, T: 1, p: new V(0, -99, 0), v: new V(), y: 0 })); const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 6), 3)); this.m = new T.LineSegments(g, new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); this.m.frustumCulled = false; this.m.visible = false; cena.add(this.m); this.viva = 0; }
  solta(x, y, z, vx, vy, vz, chao, vida = .6) { const s = this.l[this.k = (this.k + 1) % this.n]; s.p.set(x, y, z); s.v.set(vx, vy, vz); s.t = s.T = vida * rnd(.5, 1.2); s.y = chao; this.viva = Math.max(this.viva, 1.6); }
  // jorro: n faíscas saindo do ponto, na direção dada, abrindo em leque
  jorro(n, x, y, z, vx, vy, vz, leque, chao, vida) { for (let i = 0; i < n; i++) this.solta(x, y, z, vx + rnd(-leque, leque), vy + rnd(0, leque * .7), vz + rnd(-leque, leque), chao, vida); }
  passo(dt) {
    this.viva -= dt; this.m.visible = this.viva > 0; if (!this.m.visible) return; const p = this.g.attributes.position.array, c = this.g.attributes.color.array;
    this.l.forEach((s, i) => { const o = i * 6; if (s.t <= 0) { p[o + 1] = p[o + 4] = -999; return; } s.t -= dt; s.v.y -= 11 * dt; s.v.multiplyScalar(1 - 1.1 * dt); s.p.addScaledVector(s.v, dt); if (s.p.y < s.y + .02 && s.v.y < 0) { s.p.y = s.y + .02; s.v.y *= -rnd(.25, .5); s.v.x *= .7; s.v.z *= .7; } const f = cl(s.t / s.T, 0, 1), q = .022; p[o] = s.p.x; p[o + 1] = s.p.y; p[o + 2] = s.p.z; p[o + 3] = s.p.x - s.v.x * q; p[o + 4] = s.p.y - s.v.y * q; p[o + 5] = s.p.z - s.v.z * q; const r = 7 * f, g = 3.6 * f * f, b = 1.1 * f * f * f; c[o] = r; c[o + 1] = g; c[o + 2] = b; c[o + 3] = r * .3; c[o + 4] = g * .2; c[o + 5] = b * .1; });
    this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true;
  }
}
// CACOS: vidro, lanterna e plástico que voam na batida, quicam e ficam no asfalto até o fim da corrida (os mais velhos dão lugar aos novos)
const cc = new T.Color(), cM = new T.Matrix4(), cE = new T.Euler(), cQ = new T.Quaternion(), cS = new V();
export class Cacos {
  constructor(cena, n) { this.n = n; this.k = 0; this.l = Array.from({ length: n }, () => ({ e: 0, p: new V(0, -99, 0), v: new V(), r: new V(), w: new V(), s: new V(1, 1, 1), y: 0 })); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, -.35, .5, .02, -.2, .1, .05, .5, .5, .02, -.2, -.5, 0, -.35, .35, -.06, -.6], 3)); g.computeVertexNormals(); this.m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .22, metalness: .1, envMapIntensity: 1.4 }), n); this.m.frustumCulled = false; this.m.count = 0; this.m.setColorAt(0, cc.set('#fff')); cena.add(this.m); this.vivos = 0; }
  limpar() { for (const c of this.l) c.e = 0; this.k = 0; this.m.count = 0; this.vivos = 0; }
  joga(n, x, y, z, vx, vy, vz, leque, chao, cor, tam) { for (let i = 0; i < n; i++) { const j = this.k = (this.k + 1) % this.n, c = this.l[j]; c.e = 1; c.t = 0; c.p.set(x + rnd(-.3, .3), y + rnd(-.15, .25), z + rnd(-.3, .3)); c.v.set(vx * rnd(.3, 1) + rnd(-leque, leque), vy + rnd(0, leque * .8), vz * rnd(.3, 1) + rnd(-leque, leque)); c.w.set(rnd(-14, 14), rnd(-14, 14), rnd(-14, 14)); c.r.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); const s = tam * rnd(.5, 1.4); c.s.set(s, s, s * rnd(.5, 1.2)); c.y = chao; this.m.count = Math.max(this.m.count, j + 1); this.m.setColorAt(j, cc.set(cor)); this.vivos++; } this.m.instanceColor.needsUpdate = true; }
  passo(dt, eu) { const v = Math.abs(eu.vf || 0); let mu = 0, chuta = 0; for (let i = 0; i < this.m.count; i++) { const c = this.l[i]; if (!c.e) { cM.makeScale(0, 0, 0); if (!c.z) { this.m.setMatrixAt(i, cM); c.z = 1; mu = 1; } continue; } c.z = 0;
      if (c.e === 2) { if (v > 5 && eu.chao && Math.abs(c.p.x - eu.p.x) < 1.3 && Math.abs(c.p.z - eu.p.z) < 1.3) { c.e = 1; c.t = 0; c.v.set(eu.v.x * rnd(.2, .6) + rnd(-3, 3), rnd(1, 3.4), eu.v.z * rnd(.2, .6) + rnd(-3, 3)); c.w.set(rnd(-14, 14), rnd(-9, 9), rnd(-14, 14)); chuta++; } continue; }
      c.t += dt; c.v.y -= 11 * dt; c.p.addScaledVector(c.v, dt); c.r.addScaledVector(c.w, dt); if (c.p.y < c.y + .02 && c.v.y < 0) { c.p.y = c.y + .02; c.v.y *= -rnd(.2, .42); c.v.x *= .62; c.v.z *= .62; c.w.multiplyScalar(.6); if (c.v.lengthSq() < .5 || c.t > 5) { c.e = 2; c.r.x = 0; c.r.z = 0; } } cM.compose(c.p, cQ.setFromEuler(cE.set(c.r.x, c.r.y, c.r.z)), c.s); this.m.setMatrixAt(i, cM); mu = 1; } if (mu) this.m.instanceMatrix.needsUpdate = true; return chuta; }
}
// para-choque solto de um lado só: fica pendurado, balança e vai raspando até cair
export function pendura(c, k, o) {
  if (c.arrasta || !['paraF', 'paraT'].includes(k)) return false; const g = o.geometry; g.computeBoundingBox(); const b = g.boundingBox, s = Math.random() < .5 ? -1 : 1, px = s * Math.max(Math.abs(b.min.x), Math.abs(b.max.x)) * .82, py = (b.min.y + b.max.y) / 2, pz = k === 'paraF' ? b.min.z + .12 : b.max.z - .12, e = new T.Group(), m = new T.Mesh(g, MATC); m.castShadow = true; m.userData.fixo = 1; m.position.set(-px, -py, -pz); e.position.set(px, py, pz); e.add(m); c.corpo.add(e); const L = Math.abs(px) * 1.9; c.arrasta = { e, m, k, s, L, an: Math.asin(cl((py - .07) / L, .05, .6)), t: rnd(7, 15), f: Math.random() * 9, o }; return true;
}
export function solta(c) { const a = c.arrasta; if (!a) return null; c.arrasta = null; a.e.removeFromParent(); return a; }
const w = new V(), w2 = new V();
export function balanca(c, dt, F, dq) {
  const a = c.arrasta; if (!a) return; const v = Math.abs(c.vf || 0); a.t -= dt * (v > 3 ? 1 : .2); a.f += dt * (6 + v); a.e.rotation.set(Math.sin(a.f * 1.7) * .06 * Math.min(1, v / 12), a.s * (a.k === 'paraF' ? -1 : 1) * Math.min(.5, v * .018), a.s * (a.an + Math.abs(Math.sin(a.f)) * .035 * Math.min(1, v / 8)));
  if (c.chao && v > 5 && dq) { w.set(-a.s * a.L, 0, 0).applyEuler(a.e.rotation).add(a.e.position).applyMatrix4(c.corpo.matrixWorld); const y = c.p.y + .02, n = Math.random() < v / 26 ? 1 + (v > 22 ? 2 : 0) : 0; if (n) F.jorro(n, w.x, y + .03, w.z, c.v.x * .55, rnd(.4, 1.6), c.v.z * .55, 1.5, y, .5); c.v.multiplyScalar(1 - .035 * dt); }
  return a.t < 0 || c.solto3 && a.t < 5;
}
