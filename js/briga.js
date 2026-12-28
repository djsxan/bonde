// BRIGA: o que um carro faz com o outro. Ponteira que fura pneu, mala que despeja carga e óleo na pista.
import { T, Geo, MAT, MATC, sorteio, tela } from './geo.js';
import { P, ponto } from './pista.js';
import { efeito } from './som.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a), V = T.Vector3;
const CARGAS = 2, DUR = 1.5, ESPERA = 6, FURADO = 15, MANCHA = 26, CAIXA = 45;
// o que cada carro leva na mala
const GE = {};
function carga(id) {
  if (GE[id]) return GE[id]; const g = new Geo(), R = sorteio(5);
  if (id === 'laje') g.box(0, .2, 0, .95, .34, .6, '#b9b3a6', { rz: .05 }).box(.05, .5, .03, .9, .3, .56, '#a8a294', { rz: -.06 }).box(0, .22, .305, .4, .16, .01, '#a33a28');
  else if (id === 'rabiola') g.cil([0, 0, 0], [0, .24, 0], .4, .4, 16, '#191716').cil([0, .24, 0], [0, .245, 0], .2, .2, 12, '#4a4643').cil([.06, .25, .03], [.06, .49, .03], .4, .4, 16, '#1d1b1a').cil([.06, .49, .03], [.06, .495, .03], .2, .2, 12, '#4a4643');
  else if (id === 'vovo') for (const [x, y, z] of [[-.3, .27, 0], [.3, .27, .1], [0, .27, -.42], [.02, .68, -.05]]) g.bola(x, y, z, .3, .27, .3, '#2f6a2c', 1).bola(x + .02, y + .02, z, .29, .272, .22, '#4f8a3a', 1);
  else if (id === 'amarelinho') g.box(0, .34, 0, 1, .66, .36, '#39506a').box(0, .34, 0, 1.02, .05, .38, '#1b1816').box(0, .72, 0, .3, .07, .06, '#1b1816').box(.1, .84, 0, .7, .3, .32, '#7a3a2a');
  else { for (const y of [.08, .3, .52]) for (const s of [-1, 1]) g.box(0, y, s * .32, 1, .15, .04, '#a07a4c').box(s * .5, y, 0, .04, .15, .64, '#8a6640'); g.box(0, .04, 0, 1, .05, .64, '#6b4e34'); for (let k = 0; k < 9; k++) g.bola((k % 3 - 1) * .3, .55 + R() * .1, ((k / 3 | 0) - 1) * .2, .14, .14, .14, id === 'fujao' ? '#5f8f2e' : '#e08a1e', 0); }
  return GE[id] = g.fim();
}
let matOleo; const mancha = () => matOleo ||= new T.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .08, metalness: .35, envMapIntensity: 1.2, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -4, map: tela(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const R = sorteio(9); for (let k = 0; k < 16; k++) { const a = R() * 6.28, d = R() * 34, r = 12 + R() * 18, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(8,7,9,.95)'); q.addColorStop(.75, 'rgba(12,10,14,.85)'); q.addColorStop(1, 'rgba(14,12,16,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }, 1) });
export class Briga {
  constructor(c) {
    this.c = c; this.coisas = []; const g = new Geo();
    for (const x of [-1, 1]) for (const z of [-1.3, 1.3]) { g.cil([x * .8, .385, z], [x * 1.02, .385, z], .085, .07, 8, '#6b6863').cil([x * 1.02, .385, z], [x * 1.42, .385, z], .07, .008, 8, '#b9bcb8'); for (let k = 0; k < 3; k++) { const a = k * 2.09; g.cil([x * 1.06, .385 + Math.cos(a) * .05, z + Math.sin(a) * .05], [x * 1.18, .385 + Math.cos(a) * .19, z + Math.sin(a) * .19], .025, .004, 5, '#9a9d99'); } }
    this.gp = g.fim();
  }
  vestir(c) { c.malas = c.oleos = CARGAS; c.pont = c.pontC = 0; c.bt = rnd(4, 9); c.imuneF = 0; c.pm = new T.Mesh(this.gp, MATC); c.pm.visible = false; c.pm.position.y = c.RR - .385; c.g.add(c.pm); }
  limpar() { for (const o of this.coisas) this.c.cena.remove(o.m); this.coisas.length = 0; this.ult = -9; }
  // posição de "o" vista de "c": x para a direita, z para a frente
  rel(c, o) { const dx = o.p.x - c.p.x, dz = o.p.z - c.p.z, s = Math.sin(c.yaw), k = Math.cos(c.yaw); return [dx * k + dz * s, dx * s - dz * k, o.p.y - c.p.y]; }
  lado(c, x = 3.4, z = 4.4) { let m = null, d = 99; for (const o of this.c.carros) { if (o === c || o.caiu || o.fim || o.furo) continue; const [a, b, h] = this.rel(c, o), e = Math.hypot(a, b); if (Math.abs(a) < x && Math.abs(a) > .9 && Math.abs(b) < z && Math.abs(h) < 1.5 && e < d) { d = e; m = o; } } return m; }
  atras(c, a = 2, b = 11, lat = 3) { let m = null; for (const o of this.c.carros) { if (o === c || o.caiu || o.fim || o.l.r !== c.l.r) continue; const d = c.l.s - o.l.s; if (d > a && d < b && Math.abs(o.l.lat - c.l.lat) < lat && (!m || d < c.l.s - m.l.s)) m = o; } return m; }
  usar(c, k) {
    const C = this.c; if (!c || c.rem || c.caiu || c.fim || C.estado !== 'corre') return false; const eu = c === C.eu;
    if (k === 'pneu') { if (c.pontC > 0) return false; c.pont = DUR; c.pontC = ESPERA; if (eu) efeito('papel'); return true; }
    if (k === 'mala') { if (!(c.malas > 0)) { if (eu) C.ui.aviso(c.vida.mala > 0 ? 'Mala vazia' : 'Você está sem mala'); return false; } c.malas--; }
    if (k === 'oleo') { if (!(c.oleos > 0)) { if (eu) C.ui.aviso('Acabou o óleo'); return false; } c.oleos--; }
    const m = { t: 'br', k, c: c.rid, raw: Math.round(c.l.raw * 100) / 100, lat: Math.round(c.l.lat * 100) / 100, s: Math.random() * 1e6 | 0 }; C.rede?.manda(m); this.soltar(c, m); return true;
  }
  // a mesma semente deixa caixas e manchas no mesmo lugar em todos os aparelhos
  soltar(c, m) {
    const C = this.c, R = sorteio(m.s), raw = cl(+m.raw || 0, 0, P.t - 3), lat = +m.lat || 0, r0 = P.ramo[raw | 0], lo = r0 < 0 ? 0 : P.ramos[r0].b0, hi = (r0 < 0 ? P.n : P.ramos[r0].b1) - 2;
    const por = (rw, la, o, m3) => { const i = cl(rw, lo, hi), w = P.w[i | 0] / 2 - .9, l = cl(la, -w, w), q = ponto(i, l); if (P.vao[i | 0]) return; m3.position.set(q.x, q.y, q.z); C.cena.add(m3); this.coisas.push({ ...o, m: m3, x: q.x, y: q.y, z: q.z, dono: c, raw: i, r: r0, lat: l, t: 0, viu: new Map() }); };
    if (m.k === 'mala') { c.abre = 1.1; for (let k = 0; k < 5; k++) { const o = new T.Mesh(carga(c.m.id), MAT); o.castShadow = true; por(raw - 1.1 - k * .5 - R() * .4, lat + (R() - .5) * 5.4, { k: 'caixa', de: c.p.clone(), dur: .45 + k * .09, gira: (R() - .5) * 9, ry: R() * 6.28 }, o); } if (this.perto(c)) efeito('peca'); }
    if (m.k === 'oleo') { this.go ||= new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); for (let k = 0; k < 5; k++) { const g = new T.Mesh(this.go, mancha()); g.rotation.y = R() * 6; const ta = 3.6 + R() * 1.3; g.scale.set(.01, 1, .01); g.renderOrder = 3; por(raw - .7 - k * .55, lat + (R() - .5) * 1.3, { k: 'oleo', ta, at: k * .13 }, g); } if (this.perto(c)) efeito('onda', .25); }
  }
  perto(c) { return c.p.distanceToSquared(this.c.eu.p) < 3600; }
  furar(o, r, de) {
    const C = this.c; if (o.rem || o.furo || o.caiu || o.imuneF > C.t) return; if (!(o.vida['r' + r] > 0)) r = [0, 1, 2, 3].find(k => o.vida['r' + k] > 0) ?? -1; if (r < 0) return;
    o.furo = { r, t: FURADO }; o.imuneF = C.t + FURADO + 8; if (this.perto(o)) efeito('pneu', .9); if (!o.solto3 && Math.abs(o.vf || 0) > 17) { o.guin += (r % 2 ? 1 : -1) * rnd(.7, 1.5); o.v.multiplyScalar(.9); } for (let k = 0; k < 14; k++) C.pt.solta(o.p.x + rnd(-1, 1), o.p.y + .4, o.p.z + rnd(-1, 1), o.v.x * .6 + rnd(-3, 3), rnd(1, 4), o.v.z * .6 + rnd(-3, 3), .5, .5, 1.4, .75, .74, .72, .5);
    if (o === C.eu) { C.tremor = Math.max(C.tremor, .4); C.ui.aviso(`${de.nomeReal || de.nome} furou seu pneu!`); }
  }
  receber(m, ac) { const c = ac(m.c); if (!c) return; if (m.k === 'furo') { const o = ac(m.o); if (o) this.furar(o, cl(m.r | 0, 0, 3), c); } else if (['mala', 'oleo'].includes(m.k) && c.rem) this.soltar(c, m); }
  passo(dt) {
    const C = this.c, eu = C.eu;
    for (const c of C.carros) {
      c.pontC = Math.max(0, (c.pontC || 0) - dt); if (!c.rem) c.pont = Math.max(0, c.pont - dt);
      if (c.furo && !c.rem) { c.furo.t -= dt; if (c.furo.t <= 0) { c.furo = null; if (c === eu) C.ui.aviso('A espuma segurou o pneu'); } }
      if (c.pont > 0 && !c.rem && c.pont < DUR - .15) for (const o of C.carros) {
        if (o === c || o.caiu || o.furo || o.fim) continue; const [x, z, h] = this.rel(c, o); if (Math.abs(x) > 2.45 || Math.abs(x) < .9 || Math.abs(z) > 3.3 || Math.abs(h) > 1.2) continue;
        const [a, b] = this.rel(o, c), r = (a > 0 ? 1 : 0) + (b > 0 ? 0 : 2); c.pont = 0; if (o.rem) C.rede?.manda({ t: 'br', k: 'furo', c: c.rid, o: o.rid, r }); else this.furar(o, r, c);
        if (c === eu) { C.ui.aviso(`Pneu de ${o.nomeReal || o.nome} já era`); efeito('peca'); } break;
      }
      if (c.ia && !c.rem && !c.fim && !c.caiu && c !== eu) this.pensar(c, dt);
      if (c.furo && c.vf > 7 && c.chao && this.perto(c) && Math.random() < .5) { const r = c.furo.r, x = r % 2 ? .85 : -.85, z = r < 2 ? 1.3 : -1.3, s = Math.sin(c.yaw), k = Math.cos(c.yaw); C.pt.solta(c.p.x + k * x + s * z, c.p.y + .1, c.p.z + s * x - k * z, c.v.x * .4 + rnd(-2, 2), rnd(.5, 2.5), c.v.z * .4 + rnd(-2, 2), .35, .13, .04, 1, .7, .3, 1, 12); }
    }
    for (let n = this.coisas.length - 1; n >= 0; n--) this.coisa(this.coisas[n], n, dt);
  }
  coisa(o, n, dt) {
    const C = this.c, eu = C.eu, ox = o.k === 'oleo'; o.t += dt;
    if (ox) {
      const f = cl((o.t - o.at) * 2.6, .01, 1) * cl((MANCHA - o.t) / 3, .01, 1); o.m.scale.set(o.ta * f, 1, o.ta * f);
      if (!o.pos) { o.pos = 1; const i = o.raw | 0, a = P.a[i], N = new V(-Math.sin(a) * P.sl[i] + Math.cos(a) * P.b[i], 1, Math.cos(a) * P.sl[i] + Math.sin(a) * P.b[i]).normalize(); o.m.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), N)); o.m.position.addScaledVector(N, .06 + n % 5 * .004); }
    } else if (o.t < o.dur + .5) {
      const f = Math.min(1, o.t / o.dur), g = f < 1 ? Math.sin(f * Math.PI) * 1.3 + (1 - f) * .9 : Math.abs(Math.sin((o.t - o.dur) * 6.28)) * .28 * (1 - (o.t - o.dur) * 2);
      o.m.position.set(o.de.x + (o.x - o.de.x) * f, o.de.y + (o.y - o.de.y) * f + Math.max(0, g), o.de.z + (o.z - o.de.z) * f); o.m.rotation.set(f < 1 ? o.gira * (1 - f) : 0, o.ry, f < 1 ? o.gira * .6 * (1 - f) : 0);
    } else if (!o.pos) { o.pos = 1; o.m.position.set(o.x, o.y, o.z); o.m.rotation.set(0, o.ry, 0); }
    if (o.t > (ox ? MANCHA : CAIXA) || o.fora) { C.cena.remove(o.m); this.coisas.splice(n, 1); return; }
    o.m.visible = o.m.position.distanceToSquared(eu.p) < 90000; if (o.t < (ox ? o.at + .2 : o.dur)) return;
    const raio = ox ? o.ta * .5 + .35 : 1.55;
    for (const c of C.carros) {
      if (c.caiu || !c.chao || (c === o.dono && o.t < 2.5) || Math.abs(c.p.y - o.y) > 1.6) continue; const dx = c.p.x - o.x, dz = c.p.z - o.z, s = Math.sin(c.yaw), k = -Math.cos(c.yaw), f = cl(-(dx * s + dz * k), -1.5, 1.5); if (Math.hypot(dx + s * f, dz + k * f) > raio) continue;
      if (ox) {
        if ((c.oleoAte || 0) > C.t || Math.abs(c.vf || 0) < 7) continue; c.oleoAte = C.t + 3;
        if (!c.rem) { c.oleo = 1.05; c.guin += (Math.sign(c.in.dir) || (Math.random() < .5 ? -1 : 1)) * rnd(.5, .9); if (c === eu) { C.ui.aviso('Óleo na pista!'); C.tremor = Math.max(C.tremor, .12); } } this.pegou(o, c, 'escorregou no seu óleo');
      } else {
        o.fora = 1; if (!c.rem) { c.v.multiplyScalar(.8); C.acertar(c, 7); } if (this.perto(c)) efeito('bate', .6); const cor = o.dono.m.id === 'laje' ? [.75, .73, .7] : o.dono.m.id === 'vovo' ? [.75, .2, .15] : [.62, .45, .25];
        for (let q = 0; q < 16; q++) C.pt.solta(o.x + rnd(-.5, .5), o.y + .5, o.z + rnd(-.5, .5), c.v.x * .6 + rnd(-5, 5), rnd(1, 6), c.v.z * .6 + rnd(-5, 5), .7, .28, .1, ...cor, 1, 13); this.pegou(o, c, 'bateu na sua carga'); break;
      }
    }
  }
  pegou(o, c, t) { const C = this.c; if (o.dono === C.eu && c !== C.eu && !(this.falou > C.t)) { this.falou = C.t + 1.5; C.ui.aviso(`${c.nomeReal || c.nome} ${t}`); C.eu.nitro = Math.min(1, C.eu.nitro + .12); } }
  // rivais: usam quando faz sentido, com calma, e sem perseguir sempre o mesmo
  pensar(c, dt) {
    if ((c.bt -= dt) > 0) return; c.bt = .35; const C = this.c, n = C.nivel; if (C.t < 10 || C.t - this.ult < [7, 4.5, 2.5][n] || Math.random() > [.12, .24, .42][n]) return; const livre = o => o && !(o.poupa > C.t); let o, k = '';
    if (c.pontC <= 0 && livre(o = this.lado(c, 2.9, 3.4))) k = 'pneu'; else if (c.malas > 0 && livre(o = this.atras(c, 2.5, 9, 2.6)) && Math.random() < .5) k = 'mala'; else if (c.oleos > 0 && livre(o = this.atras(c, 3, 12, 2.6))) k = 'oleo';
    if (k && this.usar(c, k)) { this.ult = C.t; o.poupa = C.t + [16, 11, 7][n]; c.bt = rnd(5, 10); }
  }
  // desvio dos rivais: quanto mais difícil, melhor eles enxergam
  desviar(c, lat) {
    for (const o of this.coisas) { if (o.r !== c.l.r) continue; const d = o.raw - c.l.raw; if (d < .5 || d > 17 || Math.abs(o.lat - lat) > 2.8) continue; if (!o.viu.has(c)) o.viu.set(c, Math.random() < [.45, .65, .85][this.c.nivel]); if (!o.viu.get(c)) continue; const w = c.l.w / 2 - 2; lat = cl(o.lat + (lat >= o.lat ? 3.4 : -3.4), -w, w); if (Math.abs(lat - o.lat) < 2) lat = o.lat + (o.lat > 0 ? -3.4 : 3.4); }
    return lat;
  }
  desenhar(dt) {
    for (const c of this.c.carros) {
      if (!c.pm) continue; c.pmF = cl((c.pmF || 0) + (c.pont > 0 ? 9 : -6) * dt, 0, 1); c.pm.visible = c.pmF > .02; c.pm.scale.x = .62 + .38 * c.pmF; const l = c.partes.mala;
      if (!(c.abre > 0) || !(c.vida.mala > 0)) continue; c.abre -= dt; if (!l.dob) { l.geometry.computeBoundingBox(); const b = l.geometry.boundingBox; l.dob = new V(0, b.max.y, b.min.z); }
      if (c.abre <= 0) { l.rotation.x = 0; l.position.set(0, 0, 0); continue; } const a = -1.05 * Math.sin(cl(c.abre / 1.1, 0, 1) * Math.PI) ** .5, y = l.dob.y, z = l.dob.z; l.rotation.x = a; l.position.set(0, y - (y * Math.cos(a) - z * Math.sin(a)), z - (y * Math.sin(a) + z * Math.cos(a)));
    }
  }
}
