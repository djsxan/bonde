// BRIGA: o que um carro faz com o outro. Óleo na pista e pneu que estoura na pancada.
import { T, Geo, MAT, MATC, sorteio, tela } from './geo.js';
import { P, ponto } from './pista.js';
import { efeito } from './som.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a), V = T.Vector3;
const CARGAS = 2, FURADO = 15, MANCHA = 26;
let matOleo; const mancha = () => matOleo ||= new T.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .08, metalness: .35, envMapIntensity: 1.2, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -4, map: tela(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const R = sorteio(9); for (let k = 0; k < 16; k++) { const a = R() * 6.28, d = R() * 34, r = 12 + R() * 18, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(8,7,9,.95)'); q.addColorStop(.75, 'rgba(12,10,14,.85)'); q.addColorStop(1, 'rgba(14,12,16,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }, 1) });
export class Briga {
  constructor(c) {
    this.c = c; this.coisas = [];
  }
  vestir(c) { c.oleos = CARGAS; c.bt = rnd(4, 9); c.imuneF = 0; }
  limpar() { for (const o of this.coisas) this.c.cena.remove(o.m); this.coisas.length = 0; this.ult = -9; }
  // posição de "o" vista de "c": x para a direita, z para a frente
  rel(c, o) { const dx = o.p.x - c.p.x, dz = o.p.z - c.p.z, s = Math.sin(c.yaw), k = Math.cos(c.yaw); return [dx * k + dz * s, dx * s - dz * k, o.p.y - c.p.y]; }
  atras(c, a = 2, b = 11, lat = 3) { let m = null; for (const o of this.c.carros) { if (o === c || o.caiu || o.fim || o.l.r !== c.l.r) continue; const d = c.l.s - o.l.s; if (d > a && d < b && Math.abs(o.l.lat - c.l.lat) < lat && (!m || d < c.l.s - m.l.s)) m = o; } return m; }
  usar(c, k) {
    const C = this.c; if (!c || c.rem || c.caiu || c.fim || C.estado !== 'corre') return false; const eu = c === C.eu;
    if (k === 'oleo') { if (!(c.oleos > 0)) { if (eu) C.ui.aviso('Acabou o óleo'); return false; } c.oleos--; }
    const m = { t: 'br', k, c: c.rid, raw: Math.round(c.l.raw * 100) / 100, lat: Math.round(c.l.lat * 100) / 100, s: Math.random() * 1e6 | 0 }; C.rede?.manda(m); this.soltar(c, m); return true;
  }
  // a mesma semente deixa caixas e manchas no mesmo lugar em todos os aparelhos
  soltar(c, m) {
    const C = this.c, R = sorteio(m.s), raw = cl(+m.raw || 0, 0, P.t - 3), lat = +m.lat || 0, r0 = P.ramo[raw | 0], lo = r0 < 0 ? 0 : P.ramos[r0].b0, hi = (r0 < 0 ? P.n : P.ramos[r0].b1) - 2;
    const por = (rw, la, o, m3) => { const i = cl(rw, lo, hi), w = P.w[i | 0] / 2 - .9, l = cl(la, -w, w), q = ponto(i, l); if (P.vao[i | 0]) return; m3.position.set(q.x, q.y, q.z); C.cena.add(m3); this.coisas.push({ ...o, m: m3, x: q.x, y: q.y, z: q.z, dono: c, raw: i, r: r0, lat: l, t: 0, viu: new Map() }); };
    if (m.k === 'oleo') { this.go ||= new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); for (let k = 0; k < 5; k++) { const g = new T.Mesh(this.go, mancha()); g.rotation.y = R() * 6; const ta = 3.6 + R() * 1.3; g.scale.set(.01, 1, .01); g.renderOrder = 3; por(raw - .7 - k * .55, lat + (R() - .5) * 1.3, { k: 'oleo', ta, at: k * .13 }, g); } if (this.perto(c)) efeito('onda', .25); }
  }
  perto(c) { return c.p.distanceToSquared(this.c.eu.p) < 3600; }
  furar(o, r) {
    const C = this.c; if (o.rem || o.furo || o.caiu || o.imuneF > C.t) return; if (!(o.vida['r' + r] > 0)) r = [0, 1, 2, 3].find(k => o.vida['r' + k] > 0) ?? -1; if (r < 0) return;
    o.furo = { r, t: FURADO }; o.imuneF = C.t + FURADO + 8; if (this.perto(o)) efeito('pneu', .9); if (!o.solto3 && Math.abs(o.vf || 0) > 17) { o.guin += (r % 2 ? 1 : -1) * rnd(.7, 1.5); o.v.multiplyScalar(.9); } for (let k = 0; k < 14; k++) C.pt.solta(o.p.x + rnd(-1, 1), o.p.y + .4, o.p.z + rnd(-1, 1), o.v.x * .6 + rnd(-3, 3), rnd(1, 4), o.v.z * .6 + rnd(-3, 3), .5, .5, 1.4, .75, .74, .72, .5);
    if (o === C.eu) { C.tremor = Math.max(C.tremor, .4); C.ui.aviso('A pancada furou o pneu!'); }
  }
  receber(m, ac) { const c = ac(m.c); if (!c) return; if (m.k === 'oleo' && c.rem) this.soltar(c, m); }
  passo(dt) {
    const C = this.c, eu = C.eu;
    for (const c of C.carros) {
      if (c.furo && !c.rem) { c.furo.t -= dt; if (c.furo.t <= 0) { c.furo = null; if (c === eu) C.ui.aviso('A espuma segurou o pneu'); } }
      if (c.ia && !c.rem && !c.fim && !c.caiu && c !== eu) this.pensar(c, dt);
      if (c.furo && c.vf > 7 && c.chao && this.perto(c) && Math.random() < .5) { const r = c.furo.r, x = r % 2 ? .85 : -.85, z = r < 2 ? 1.3 : -1.3, s = Math.sin(c.yaw), k = Math.cos(c.yaw); C.pt.solta(c.p.x + k * x + s * z, c.p.y + .1, c.p.z + s * x - k * z, c.v.x * .4 + rnd(-2, 2), rnd(.5, 2.5), c.v.z * .4 + rnd(-2, 2), .35, .13, .04, 1, .7, .3, 1, 12); }
    }
    for (let n = this.coisas.length - 1; n >= 0; n--) this.coisa(this.coisas[n], n, dt);
  }
  coisa(o, n, dt) {
    const C = this.c, eu = C.eu; o.t += dt;
    {
      const f = cl((o.t - o.at) * 2.6, .01, 1) * cl((MANCHA - o.t) / 3, .01, 1); o.m.scale.set(o.ta * f, 1, o.ta * f);
      if (!o.pos) { o.pos = 1; const i = o.raw | 0, a = P.a[i], N = new V(-Math.sin(a) * P.sl[i] + Math.cos(a) * P.b[i], 1, Math.cos(a) * P.sl[i] + Math.sin(a) * P.b[i]).normalize(); o.m.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), N)); o.m.position.addScaledVector(N, .06 + n % 5 * .004); }
    }
    if (o.t > MANCHA) { C.cena.remove(o.m); this.coisas.splice(n, 1); return; }
    o.m.visible = o.m.position.distanceToSquared(eu.p) < 90000; if (o.t < o.at + .2) return;
    const raio = o.ta * .5 + .35;
    for (const c of C.carros) {
      if (c.caiu || !c.chao || (c === o.dono && o.t < 2.5) || Math.abs(c.p.y - o.y) > 1.6) continue; const dx = c.p.x - o.x, dz = c.p.z - o.z, s = Math.sin(c.yaw), k = -Math.cos(c.yaw), f = cl(-(dx * s + dz * k), -1.5, 1.5); if (Math.hypot(dx + s * f, dz + k * f) > raio) continue;
        if ((c.oleoAte || 0) > C.t || Math.abs(c.vf || 0) < 7) continue; c.oleoAte = C.t + 3;
        if (!c.rem) { c.oleo = 1.05; c.guin += (Math.sign(c.in.dir) || (Math.random() < .5 ? -1 : 1)) * rnd(.5, .9); if (c === eu) { C.ui.aviso('Óleo na pista!'); C.tremor = Math.max(C.tremor, .12); } } this.pegou(o, c, 'escorregou no seu óleo');
    }
  }
  pegou(o, c, t) { const C = this.c; if (o.dono === C.eu && c !== C.eu) C.lembra(c); if (o.dono === C.eu && c !== C.eu && !(this.falou > C.t)) { this.falou = C.t + 1.5; C.ui.aviso(`${c.nomeReal || c.nome} ${t}`); C.eu.nitro = Math.min(1, C.eu.nitro + .12); } }
  // rivais: usam quando faz sentido, com calma, e sem perseguir sempre o mesmo
  pensar(c, dt) {
    if ((c.bt -= dt) > 0) return; c.bt = .35; const C = this.c, n = C.nivel; if (C.t < 10 || C.t - this.ult < [7, 4.5, 2.5][n] || Math.random() > [.12, .24, .42][n] + (c.raiva || 0) * .25) return; const livre = o => o && !(o.poupa > C.t) && !(C.equipe && o.time === c.time); let o, k = '';
    if (c.oleos > 0 && livre(o = this.atras(c, 3, 12, 2.6))) k = 'oleo';
    if (k && this.usar(c, k)) { this.ult = C.t; o.poupa = C.t + [16, 11, 7][n]; c.bt = rnd(5, 10); }
  }
  // desvio dos rivais: quanto mais difícil, melhor eles enxergam
  desviar(c, lat) {
    for (const o of this.coisas) { if (o.r !== c.l.r) continue; const d = o.raw - c.l.raw; if (d < .5 || d > 17 || Math.abs(o.lat - lat) > 2.8) continue; if (!o.viu.has(c)) o.viu.set(c, Math.random() < [.45, .65, .85][this.c.nivel]); if (!o.viu.get(c)) continue; const w = c.l.w / 2 - 2; lat = cl(o.lat + (lat >= o.lat ? 3.4 : -3.4), -w, w); if (Math.abs(lat - o.lat) < 2) lat = o.lat + (o.lat > 0 ? -3.4 : 3.4); }
    return lat;
  }
  desenhar() { }
}
