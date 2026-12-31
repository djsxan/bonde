// REPLAY: grava a corrida inteira em números e filma de novo com câmeras de beira de pista
import { T } from './geo.js';
import { P, PASSO, ponto, local } from './pista.js';
import { PECAS } from './carro.js';
const V = T.Vector3, cl = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, HZ = 15, MAX = HZ * 480, KS = Object.keys(PECAS), NC = 20, NT = 9;
const qa = new T.Quaternion(), qb = new T.Quaternion(), va = new V(), vb = new V(), vis = new V();
export const CAMS = ['Automática', 'Beira da pista', 'Atrás', 'Roda', 'De cima', 'De frente', 'Dentro do carro'];
export class Replay {
  constructor() { this.q = []; this.t = this.ac = this.fecha = 0; this.tot = this.cort = 0; this.hz = HZ; this.fila = null; }
  zera(C) { this.C = C; this.q.length = 0; this.ac = 0; this.fecha = 0; this.tot = this.cort = 0; }
  get tem() { return this.q.length > HZ * 4; }
  foto(C) {
    const F = new Float32Array(C.carros.length * NC + C.traf.length * NT); let o = 0;
    for (const c of C.carros) { let m = 0; KS.forEach((k, i) => { if (c.partes[k]?.visible) m |= 1 << i; }); const f = (c.in.fr > .1 ? 1 : 0) | (c.in.drift ? 2 : 0) | (c.turbo ? 4 : 0) | (c.chao ? 8 : 0) | (c.travF ? 16 : 0) | (c.travT ? 32 : 0) | (c.patina ? 64 : 0) | (c.solto3 ? 128 : 0) | (c.destruido > 0 ? 256 : 0); F.set([c.p.x, c.p.y, c.p.z, c.q.x, c.q.y, c.q.z, c.q.w, c.yaw, c.pit, c.vaz, c.dl || 0, c.vf || 0, c.rpm || 0, c.in.ac, c.derrapa || 0, m, f, c.l.i, c.motor || 0, c.guin || 0], o); o += NC; }
    for (const t of C.traf) { const m = t.m; F.set([m.position.x, m.position.y, m.position.z, m.quaternion.x, m.quaternion.y, m.quaternion.z, m.quaternion.w, m.visible ? 1 : 0, t.va ?? t.v ?? 0], o); o += NT; } return F;
  }
  grava(C, dt) { if (C.estado === 'fim') { if ((this.fecha += dt) > 5) return; } else if (C.estado !== 'corre') return; if ((this.ac += dt) < 1 / HZ) return; this.ac -= 1 / HZ; if (this.q.length >= MAX) { this.q.shift(); this.cort++; } this.q.push(this.foto(C)); this.tot++; }
  get dur() { return (this.q.length - 1) / HZ; }
  abre(C) { this.C = C; this.antes = { q: this.foto(C) }; this.t = Math.max(0, this.dur - 45); this.modo = 0; this.lento = 0; this.corte = 0; this.tomada = 1; this.alvo = C.eu; this.tv = null; this.sorte = 0; this.alto = this.tapa = 0; this.fila = null; this.fixa = 0; }
  // os melhores momentos, um atrás do outro: cada um com a sua câmera e o auge em câmera lenta
  abreMelhores(C, L) { this.abre(C); this.fila = L; this.k = -1; this.proximo(); }
  proximo() { const m = this.fila[++this.k]; if (!m) return false; this.t = cl(m.t - (m.linha ? 2.6 : 2.3), 0, this.dur - .2); this.ate = Math.min(this.dur - .1, m.t + (m.linha ? 2.4 : 2)); this.auge = m.t; this.alvo = m.alvo || this.C.eu; this.fixa = m.linha ? 1 : [1, 5, 1, 2, 4][this.k % 5]; this.tv = null; this.olho = null; this.corte = 0; this.modo = 0; this.novo = 1; if (m.linha) { const i = P.fim + 1, L = (this.alvo.l.lat || 0) > 0 ? -1 : 1, q = ponto(i, L * (P.w[i] / 2 - .9)); this.tv = { i, L, x: q.x, y: q.y + 1.5, z: q.z, fixa: 1 }; } return true; }
  get ritmo() { if (!this.fila) return this.lento ? .3 : 1; const u = Math.abs(this.t - this.auge - .1); return this.lento ? .3 : .38 + .62 * cl((u - .35) / .45, 0, 1); }
  fechar() { const C = this.C; this.poe(this.antes.q, this.antes.q, 0, 0); for (const c of C.carros) c.v.set(0, 0, 0); }
  poe(A, B, k, dt) {
    const C = this.C; let o = 0;
    for (const c of C.carros) {
      const salto = Math.hypot(B[o] - A[o], B[o + 2] - A[o + 2]) > 9, u = salto ? 0 : k, L = j => lerp(A[o + j], B[o + j], u); c.p.set(L(0), L(1), L(2)); qa.set(A[o + 3], A[o + 4], A[o + 5], A[o + 6]); qb.set(B[o + 3], B[o + 4], B[o + 5], B[o + 6]); c.q.copy(qa).slerp(qb, u); c.yaw = A[o + 7] + Math.atan2(Math.sin(B[o + 7] - A[o + 7]), Math.cos(B[o + 7] - A[o + 7])) * u;
      c.pit = L(8); c.vaz = L(9); c.dl = L(10); c.vf = L(11); c.rpm = L(12); c.in.ac = L(13); c.derrapa = L(14); c.motor = L(18); c.guin = L(19); const m = A[o + 15] | 0, f = A[o + 16] | 0; KS.forEach((q, i) => { const v = !!(m >> i & 1); if (c.partes[q]) c.partes[q].visible = v; c.vida[q] = v ? Math.max(c.vida[q], 1) : 0; });
      c.in.fr = f & 1; c.in.drift = f & 2 ? 1 : 0; c.turbo = !!(f & 4); c.chao = !!(f & 8); c.travF = !!(f & 16); c.travT = !!(f & 32); c.patina = f & 64 ? 1 : 0; c.yawVis = 0; if (dt > 0) c.v.set((B[o] - A[o]) * HZ, (B[o + 1] - A[o + 1]) * HZ, (B[o + 2] - A[o + 2]) * HZ); if (salto) c.v.set(0, 0, 0); c.i = A[o + 17] | 0; local(c.p.x, c.p.z, c.i, c.l, 9, 9); o += NC;
    }
    for (const t of C.traf) { const m = t.m, salto = Math.hypot(B[o] - A[o], B[o + 2] - A[o + 2]) > 9, u = salto ? 0 : k; m.position.set(lerp(A[o], B[o], u), lerp(A[o + 1], B[o + 1], u), lerp(A[o + 2], B[o + 2], u)); qa.set(A[o + 3], A[o + 4], A[o + 5], A[o + 6]); qb.set(B[o + 3], B[o + 4], B[o + 5], B[o + 6]); m.quaternion.copy(qa).slerp(qb, u); t.visR = m.visible = !!A[o + 7]; o += NT; }
  }
  pula(s) { this.t = cl(this.t + s, 0, this.dur); this.tv = null; this.corte = 0; }
  passo(dt) {
    const C = this.C, d = dt * this.ritmo; this.t += d; if (this.fila && this.t >= this.ate) { if (!this.proximo()) return false; } if (this.t >= this.dur) return false; const x = this.t * HZ, i = Math.min(this.q.length - 2, x | 0); this.poe(this.q[i], this.q[i + 1], x - i, d); C.t2 = (C.t2 || 0) + d; C.t = Math.max(0, C.t); C.tremor = 0; for (const c of C.carros) if (d > 0 && Math.random() < d * 60) C.rastro(c); C.pt.passo(d); return true;
  }
  // devolve o nome da câmera em uso; 'dentro' fica por conta da cabine
  camera(cam, dt) {
    const c = this.fila ? this.alvo : this.C.eu, v = Math.abs(c.vf || 0), i = c.l.e | 0; let m = this.modo || this.fixa;
    if (!m) { this.corte -= dt * this.ritmo; if (this.corte <= 0) { const ord = [1, 1, 3, 1, 4, 1, 2, 1, 5]; this.tomada = ord[this.sorte++ % ord.length]; this.corte = this.tomada === 1 ? 7.5 : 4.2; this.tv = null; } m = this.tomada; }
    const S = Math.sin(c.yaw), K = Math.cos(c.yaw), loc = (x, y, z, o) => o.set(c.p.x + K * x + S * z, c.p.y + y, c.p.z + S * x - K * z); let fov = 50; cam.up.set(0, 1, 0);
    if (m === 6) return 'dentro';
    if (m === 1) {
      const T0 = this.tv, ds = T0 ? (i - T0.i) * PASSO : 0; if (!T0 || !T0.fixa && (ds > 34 || ds < -150)) { let j = i + 5; const ate = i + 6 + v * 1.7 / PASSO; while (j < ate && j < P.n - 3 && Math.abs(P.a[j] - P.a[i]) < (this.morro || .5)) j++; j = cl(j, 2, P.n - 3); const L = T0 ? -T0.L : 1, al = this.alto ? 6.5 : [3.2, 5.4, 2.1, 6.5][this.sorte++ % 4], q = ponto(j, L * (P.w[j] / 2 - (P.rua[j] ? P.rua[j] * .75 : 1.5))); this.tv = { i: j, L, x: q.x, y: q.y + (P.rua[j] && P.ct !== 'teresa' ? al : Math.min(al, 3.2)), z: q.z }; this.olho = null; }
      const q = this.tv; cam.position.set(q.x, q.y, q.z); va.set(c.p.x, c.p.y + .7, c.p.z); this.olho ? this.olho.lerp(va, 1 - Math.exp(-11 * dt)) : this.olho = va.clone(); if (this.olho.distanceTo(va) > 6) this.olho.copy(va); const d = Math.max(3, cam.position.distanceTo(va)); fov = cl(2 * Math.atan((cam.aspect < 1 ? 7 : 4.2) / d) * 57.3, 9, 68); cam.lookAt(this.olho); { /* ônibus na frente da lente: troca de lado e sobe */ let tapa = 0; /* barranco na frente: procura um ponto mais perto, antes da curva */ if ((this.vz = (this.vz || 0) + 1) % 8 === 0 && this.C.cen?.alt && P.zona[i] !== 18) { let b = 0; for (let k = 1; k < 8; k++) { const u = k / 8, yy = q.y + (va.y - q.y) * u; if (this.C.cen.alt(q.x + (va.x - q.x) * u, q.z + (va.z - q.z) * u) > yy + .5) b++; } if (b && !q.fixa) { this.morro = this.morro ? Math.max(.06, this.morro * .5) : .25; this.tv = null; this.vz = -50; return CAMS[1]; } if (this.morro) this.morro = Math.min(.5, this.morro * 1.02); } for (const t of this.C.traf) if (t.visR) { vb.copy(t.m.position); vb.y += 1.2; const ux = va.x - q.x, uz = va.z - q.z, L2 = ux * ux + uz * uz, u = ((vb.x - q.x) * ux + (vb.z - q.z) * uz) / L2; if (u > .02 && u < .93 && Math.hypot(q.x + ux * u - vb.x, q.z + uz * u - vb.z) < (t.bus || t.bau ? 2.6 : 1.5) && q.y + (va.y - q.y) * u < P.y[c.l.e | 0] + (t.bus || t.bau ? 3 : 1.4)) tapa = 1; } this.tapa = tapa ? (this.tapa || 0) + dt : 0; if (this.tapa > .4) { this.tapa = 0; if (!this.modo && this.alto) { this.tomada = 2; this.corte = 3; this.alto = 0; } else { this.alto = 1; this.tv = null; } } else if (this.tapa === 0 && this.alto) this.alto = Math.max(0, this.alto - dt * .2); }
      const tr = .0016; cam.rotateX(Math.sin(this.t * 2.3) * tr); cam.rotateY(Math.sin(this.t * 1.7 + 1) * tr);
    } else if (m === 2) { loc(1.1, 1.35, -6.4, cam.position); cam.lookAt(loc(0, .9, 4, va)); fov = 52; }
    else if (m === 3) { loc(1.42, .42, -2.5, cam.position); cam.lookAt(loc(1.0, .55, 5, va)); fov = 66; cam.position.y += Math.sin(this.t * 71) * .004 * v / 30; }
    else if (m === 4) { loc(5, 9, -13, vb); cam.position.lerp(vb, cam.position.distanceTo(vb) > 30 ? 1 : 1 - Math.exp(-3 * dt)); cam.lookAt(loc(0, .5, 5, va)); fov = 48; }
    else { loc(-1.3, .85, 7.2, cam.position); cam.lookAt(loc(0, .75, 0, va)); fov = 40; }
    if (m !== 1) { const l = {}; local(cam.position.x, cam.position.z, c.l.i, l, 9, 9); if (!l.vao && Number.isFinite(l.y)) cam.position.y = Math.max(cam.position.y, l.y + .35); }
    cam.fov = this.fv = m === 1 && this.fv && this.olho ? lerp(this.fv, fov, 1 - Math.exp(-6 * dt)) : fov; cam.updateProjectionMatrix(); return CAMS[m];
  }
}
