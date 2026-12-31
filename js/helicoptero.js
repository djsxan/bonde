// HELICÓPTERO: segue a rua por cima, com um holofote que persegue o seu carro. Debaixo de teto ele perde você.
// Pintura e emblema inventados, na mesma linha das viaturas.
import { T, Geo } from './geo.js';
import { P, PASSO, ponto } from './pista.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, V = T.Vector3, suave = (dt, k) => 1 - Math.exp(-k * dt);
const PR = '#17181a';
function corpo(AZ = '#1d3f7d', BR = '#e7e8e4') {
  const g = new Geo(); g.lu = .5;
  // seções da fuselagem, do nariz para a cauda: [z, largura, y de baixo, y de cima]
  const S = [[-2.55, .12, .95, 1.1], [-2.35, .5, .72, 1.42], [-1.8, .82, .55, 1.86], [-1, .95, .46, 2.16], [0, .98, .44, 2.24], [.9, .92, .5, 2.2], [1.7, .66, .82, 2.02], [2.4, .3, 1.32, 1.86], [6.6, .13, 1.66, 1.94]], N = 14;
  const an = ([z, w, a, b]) => Array.from({ length: N }, (_, k) => { const t = k / N * 6.2832, c = Math.cos(t), s = Math.sin(t), q = 1.35, m = Math.pow(Math.pow(Math.abs(c), 2 * q) + Math.pow(Math.abs(s), 2 * q), -1 / (2 * q)); return new V(c * m * w, (a + b) / 2 + s * m * (b - a) / 2, z); }), A = S.map(an);
  for (let i = 0; i < A.length - 1; i++) for (let k = 0; k < N; k++) { const j = (k + 1) % N, a = A[i][k], b = A[i][j], c = A[i + 1][j], d = A[i + 1][k], y = (a.y + b.y + c.y + d.y) / 4, z = (a.z + c.z) / 2, x = Math.abs(a.x + b.x + c.x + d.x) / 4, vid = z < -.9 && y > 1.12 && y < 2.02 || z > -.9 && z < .9 && y > 1.36 && y < 1.98 && x > .7, cor = vid ? '#141b22' : y < 1.02 && z < 2 || i === A.length - 2 && k % 2 < 0 ? AZ : BR; g.tri(a, c, b, cor).tri(a, d, c, cor); }
  { const c = new V(0, 1.02, -2.6); for (let k = 0; k < N; k++) g.tri(c, A[0][k], A[0][(k + 1) % N], BR); }
  // faixa da cauda, deriva, estabilizador, carenagem do motor e mastro
  g.box(0, 1.8, 4.3, .5, .34, .5, AZ).box(0, 2.35, 6.65, .07, 1.35, .62, AZ, { rx: -.35 }).box(0, 1.35, 6.75, .06, .6, .4, AZ, { rx: .3 }).box(0, 1.8, 5.6, 1.9, .05, .4, BR).box(-.95, 1.85, 5.6, .04, .4, .46, AZ).box(.95, 1.85, 5.6, .04, .4, .46, AZ);
  g.box(0, 2.34, .35, .78, .34, 1.7, BR, { tx: .8, tz: .82 }).box(-.34, 2.36, 1.05, .16, .16, .34, PR).box(.34, 2.36, 1.05, .16, .16, .34, PR).cil([0, 2.4, .1], [0, 2.94, .1], .09, .07, 8, PR).cil([0, 2.84, .1], [0, 2.93, .1], .2, .2, 10, '#33363a');
  // esquis, câmera e farol de busca
  for (const s of [-1, 1]) { g.cil([s * 1.02, .02, -1.7], [s * 1.02, .02, 1.5], .045, .045, 6, PR).cil([s * 1.02, .02, -1.7], [s * 1, .2, -2.05], .045, .035, 6, PR); for (const z of [-.95, .8]) g.cil([s * .5, .62, z], [s * 1.02, .04, z], .04, .04, 6, PR); }
  g.bola(-.42, .4, -1.7, .17, .17, .17, PR, 1).cil([.42, .5, -1.5], [.42, .26, -1.75], .17, .2, 12, PR);
  return g.malha();
}
const disco = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 3, 64, 64, 63); r.addColorStop(0, '#fff'); r.addColorStop(.62, '#fffd'); r.addColorStop(.82, '#fff6'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); };
export class Helicoptero {
  constructor(C, calmo, op = {}) {
    this.C = C; this.calmo = calmo; this.op = op; const g = this.g = new T.Group(); g.visible = false; g.add(corpo(op.faixa, op.corpo)); this.lixo = []; if (op.placa) for (const s of [-1, 1]) { const mt = new T.MeshLambertMaterial({ map: op.placa }), m = new T.Mesh(new T.PlaneGeometry(2.5, .62), mt); m.position.set(s * .995, 1.08, .35); m.rotation.y = s * Math.PI / 2; this.lixo.push(mt); g.add(m); }
    const pa = new Geo(); pa.lu = .3; for (let k = 0; k < 3; k++) { const a = k * 2.0944; pa.box(Math.cos(a) * 2.55, 0, Math.sin(a) * 2.55, 5, .035, .2, '#26282b', { ry: -a }); } this.rot = pa.malha(); this.rot.position.set(0, 2.95, .1); g.add(this.rot);
    const tr = new Geo(); for (let k = 0; k < 2; k++) tr.box(0, 0, 0, .03, 1.7, .1, '#26282b', { rx: k * 1.571 }); this.cau = tr.malha(); this.cau.position.set(.14, 2.05, 6.75); g.add(this.cau);
    const bo = this.bo = new T.Mesh(new T.CircleGeometry(5.05, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#30343a', transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false })); bo.position.copy(this.rot.position); g.add(bo);
    this.lz = [['#ff2a1c', -1, 1.2, 0], ['#37ff6a', 1, 1.2, 0], ['#ffffff', 0, 1.6, 6.9]].map(([k, x, y, z]) => { const m = new Geo().bola(x, y, z, .07, .07, .07, k, 1).malha(); m.material = new T.MeshBasicMaterial({ color: k, toneMapped: false }); this.lixo.push(m.material); g.add(m); return m; }); g.scale.setScalar(1.12); C.cena.add(g);
    // facho e mancha: cone de luz da barriga até o chão
    const cg = new T.CylinderGeometry(.16, 1, 1, 26, 1, true).translate(0, -.5, 0); this.u = { f: { value: 0 } }; this.co = new T.Mesh(cg, new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false, vertexShader: 'varying float a,b;void main(){vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);b=pow(abs(dot(n,normalize(-v.xyz))),1.7);a=1.+position.y;gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform float f;varying float a,b;void main(){gl_FragColor=vec4(vec3(.86,.93,1.)*b*(.25+.75*a)*f,1.);}' })); this.co.frustumCulled = false; this.co.visible = false; C.cena.add(this.co);
    const t = this.tx = disco(); this.ma = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: t, color: '#dfeaff', transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); this.ma.renderOrder = 2; this.ma.visible = false; C.cena.add(this.ma);
    this.estado = 0; this.p = new V(); this.alvo = new V(); this.yaw = 0; this.v0 = new V(); this.cur = 0;
  }
  // entra de longe, por trás e do alto; nunca surge pronto na tela
  chega() { if (this.estado) return; const E = this.C.eu; this.estado = 1; this.s = E.l.e - 95; this.h = 96; this.vs = 58; this.t = 0; this.alvo.copy(E.p); this.lat = 0; this.poe(1); this.g.visible = true; }
  vai() { if (this.estado === 1) this.estado = 2; }
  poe(q) { const s = cl(this.s, 1, P.fim + 20 < P.n - 3 ? P.fim + 20 : P.fim - 1), a = ponto(s, this.lat), b = ponto(Math.min(s + 2, P.n - 2), this.lat), y = a.y + this.h, k = q >= 1 ? 1 : q; if (k === 1) this.p.set(a.x, y, a.z); else { this.p.x += (a.x - this.p.x) * k; this.p.z += (a.z - this.p.z) * k; this.p.y += (y - this.p.y) * k; } return b; }
  // vê o carro? só com linha de visão: longe demais ou debaixo de teto, não
  ve(coberto) { return this.estado === 1 && this.t > 4 && !coberto && Math.hypot(this.p.x - this.C.eu.p.x, this.p.z - this.C.eu.p.z) < 120 ? 1 : 0; }
  passo(dt, vendo, noite) {
    if (!this.estado) return; const C = this.C, E = C.eu; this.t += dt;
    // corre pelo eixo da rua, um pouco à frente de você, para aparecer no alto da tela
    const quer = this.estado === 1 ? E.l.e + (this.op.frente || 13) + Math.max(0, E.vf || 0) * .2 : this.s + 60, vq = this.estado === 1 ? cl((quer - this.s) * PASSO * .9 + Math.max(0, E.vf || 0), -8, 74) : 9; this.vs += (vq - this.vs) * suave(dt, 1.3); this.s += this.vs * dt / PASSO; if (this.s > P.fim) this.s = P.fim;
    this.h += ((this.estado === 1 ? (this.op.alto || 27) + Math.sin(this.t * .23) * 3 : 130) - this.h) * suave(dt, this.estado === 1 ? .55 : .24); this.lat = Math.sin(this.t * .31) * 2.4; const x0 = this.p.x, z0 = this.p.z; this.poe(suave(dt, 5));
    if (this.estado === 2 && this.h > 104) { this.estado = 0; this.g.visible = this.co.visible = this.ma.visible = false; return; }
    const vx = (this.p.x - x0) / dt, vz = (this.p.z - z0) / dt, vh = Math.hypot(vx, vz), qy = vh > 4 ? Math.atan2(-vx, -vz) : this.yaw, dy = Math.atan2(Math.sin(qy - this.yaw), Math.cos(qy - this.yaw)); this.yaw += dy * suave(dt, 1.6); this.cur += (cl(dy * .5, -.32, .32) - this.cur) * suave(dt, 2); this.inc = (this.inc || 0) + (-cl(vh / 60, 0, 1) * .2 - (this.inc || 0)) * suave(dt, 1.4);
    this.g.position.copy(this.p); this.g.rotation.set(this.inc, this.yaw, this.cur, 'YXZ'); this.rot.rotation.y += dt * (this.calmo ? 0 : 31); this.cau.rotation.x += dt * (this.calmo ? 0 : 47); this.lz[2].visible = this.calmo || this.t % 1.1 < .14;
    if (this.op.placa) return;
    // holofote: atrasa um pouco atrás do carro; sem ver, varre a rua devagar
    if (vendo) t0.copy(E.p).addScaledVector(E.v, .1); else { const q = ponto(cl(this.s - 5 + Math.sin(this.t * .7) * 9, 1, P.n - 3), Math.sin(this.t * 1.13) * 6); t0.set(q.x, q.y, q.z); } this.alvo.lerp(t0, suave(dt, vendo ? 4.2 : 1.6));
    const f = this.estado === 1 ? .1 + noite * .9 : .1 * noite; t1.set(.45, .3, -1.7).applyEuler(this.g.rotation).multiplyScalar(1.12).add(this.p); t2.copy(this.alvo).sub(t1); const L = t2.length(), R = 3.6; this.co.visible = f > .3 && L < 140; this.u.f.value = f * .2; this.co.position.copy(t1); this.co.scale.set(R, L, R); this.co.quaternion.setFromUnitVectors(DN, t2.normalize());
    this.ma.visible = f > .05 && L < 140; this.ma.material.opacity = f * (vendo ? .36 : .26); this.ma.position.copy(this.alvo); this.ma.position.y += .07; const sl = E.l.sl || 0; this.ma.rotation.set(0, -E.l.a, 0); this.ma.rotateX(Math.atan(sl)); this.ma.scale.set(R * 1.15, 1, R * 1.35);
  }
  tira() { for (const o of [this.g, this.co, this.ma]) { o.removeFromParent(); o.traverse(m => m.geometry?.dispose()); } this.co.material.dispose(); this.ma.material.dispose(); this.bo.material.dispose(); this.tx.dispose(); this.lixo.forEach(m => m.dispose()); }
}
const t0 = new V(), t1 = new V(), t2 = new V(), DN = new V(0, -1, 0);
