// CARRO: modelo montado em peças, física arcade e desmonte
import { T, Geo } from './geo.js';
import { P, PASSO, G, local, ponto, adiante, limite, segura, pisoEm, MU } from './pista.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, V = T.Vector3;
export const MODELOS = [
  { id: 'marmita', pesoF: .61, tr: 0, mole: 1.15, cg: .22, nome: 'Marmita', desc: 'Hatch popular dos anos 90, de quarta mão. Honesto: faz tudo mais ou menos.', cor: '#9c2119', cor2: '#c9c3b4', velho: 1, remendo: 1, vmax: 49.7, acel: 6.6, curva: 1.02, casca: 1, extra: 'bagageiro', roupa: '#d8d2c2', cap: '#1f4f7a', pele: '#7a4c34' },
  { id: 'laje', pesoF: .57, tr: 0, mole: 1.2, cg: .25, nome: 'Laje Móvel', desc: 'Picapinha de obra com paredão. Força em baixo giro, traseira que pula e curva preguiçosa.', cor: '#c4c1b7', cor2: '#2d6f77', velho: 1, vmax: 48.1, acel: 6, curva: .97, casca: 1.6, cam: .3, extra: 'paredao', roupa: '#c2662a', cap: '#d8b23a', pele: '#5f3a28' },
  { id: 'rabiola', pesoF: .6, tr: 0, mole: .55, cg: .18, nome: 'Rabiola', desc: 'Sedã rebaixado e turbinado. Duro, arisco, e a turbina demora a encher.', cor: '#14224a', cor2: '#c9962c', vmax: 52.4, acel: 7.3, curva: 1.06, casca: .65, extra: 'aerofolio', roupa: '#1b1816', pele: '#9a6a4a', neon: 1 },
  { id: 'fujao', pesoF: .54, tr: 0, mole: 1.45, cg: .31, nome: 'Lotação Fujona', desc: 'Van de lotação. Balança, demora a trocar de marcha e não para fácil.', cor: '#e2ddd0', cor2: '#d8a01c', velho: 1, faixa: 1, vmax: 48.6, acel: 6.1, curva: .95, casca: 1.35, cam: .62, extra: 'teto', roupa: '#4a7a96', pele: '#6a4430' },
  { id: 'amarelinho', pesoF: .6, tr: 0, mole: 1, cg: .22, nome: 'Amarelinho', desc: 'Táxi de praça. Equilibrado, perdoa erro. Bandeira dois sempre.', cor: '#e0a800', cor2: '#1a3f86', faixa: 1, vmax: 50.2, acel: 6.8, curva: 1, casca: 1.05, extra: 'taxi', roupa: '#e8e4da', pele: '#8a5a3e' },
  { id: 'vovo', pesoF: .43, tr: 1, mole: 1.2, cg: .22, nome: 'Vovô Garoto', desc: 'Compacto dos anos 60, motor atrás: a traseira sai fácil. Herança de família.', cor: '#4f9a8e', cor2: '#ece4d0', cromo: 1, saia: 1, redondo: 1, vmax: 49.1, acel: 7, curva: 1.08, casca: .9, extra: 'mala', roupa: '#7a5a3a', cap: '#8a7a5a', pele: '#b98a6a' },
  { id: 'gato', pesoF: .55, tr: 0, mole: .8, cg: .18, nome: 'Gato de Luz', desc: 'Elétrico carregado na gambiarra. Arranca calado e segura sozinho ao soltar o pé.', cor: '#c9d0d2', cor2: '#1d2226', vmax: 47.4, acel: 8.6, curva: 1.03, casca: 1.1, ev: 1, placa: 's2', extra: 'gambiarra', roupa: '#2b4a5a', pele: '#7a4c34' },
];
// JEITO DE CADA CARRO. in: preguiça para girar; vol: rapidez da direção; mar: marcha curta (<1) ou longa; troca: segundos sem força
// pico: em que giro o motor rende; seca: quanto ele cai fora dali; lag: turbina que demora; mola e amo: dureza e amortecedor; salto: quanto pula no buraco
const DN = { in: 1, vol: 1, mar: 1, troca: .25, pico: .66, seca: .5, lag: 0, mola: 90, amo: 6.2, salto: 1, estalo: 0, regen: 0 };
export const JEITO = { marmita: { in: .98, vol: .94, troca: .28, pico: .6, seca: .55, mola: 80, amo: 5.4, salto: 1.05, estalo: .35 }, laje: { in: 1.26, vol: .8, mar: .9, troca: .36, pico: .42, seca: .6, mola: 60, amo: 4.5, salto: 1.3 }, rabiola: { in: .9, vol: 1.25, mar: 1.05, troca: .15, pico: .86, seca: .8, lag: .75, mola: 175, amo: 10.5, salto: .5, estalo: 1 }, fujao: { in: 1.4, vol: .72, mar: .88, troca: .42, pico: .4, seca: .8, mola: 46, amo: 3.7, salto: 1.35 }, amarelinho: { troca: .24 }, vovo: { in: .93, vol: .9, mar: .95, troca: .38, pico: .54, seca: .45, mola: 64, amo: 4.4, salto: 1.2, estalo: .5 }, gato: { in: 1.16, vol: 1.1, troca: 0, mola: 125, amo: 8, salto: .75, regen: 2.4 } };
for (const k in JEITO) { const d = JEITO[k] = { ...DN, ...JEITO[k] }; let s = 0; for (let i = 0; i < 10; i++) s += 1 - d.seca * 1.6 * (.55 + i * .05 - d.pico) ** 2; d.n = 1.025 / (s / 10); }
const jeito = m => JEITO[m.id] || (JEITO.x ||= { ...DN, n: 1.04 });
const NOMESP = ['capo', 'paraF', 'paraT', 'portaE', 'portaD', 'teto', 'mala', 'extra', 'r0', 'r1', 'r2', 'r3'];
export const PECAS = { capo: [0, -1, .5], paraF: [0, -1.15, 0], paraT: [0, 1.15, 0], portaE: [-1, 0, .3], portaD: [1, 0, .3], teto: [0, .1, 1.2], mala: [0, 1, .5], extra: [0, .8, 1], r0: [-.8, -.8, -.2], r1: [.8, -.8, -.2], r2: [-.8, .8, -.2], r3: [.8, .8, -.2] };
const RODA = [[-.72, -1.3], [.72, -1.3], [-.72, 1.3], [.72, 1.3]];
const modeloGeo = {};
const gerar = m => modeloGeo[m.id + m.cor] ||= (() => { const k = montarCarro(m); return { ...k, g: Object.fromEntries(Object.entries(k.g).map(([n, v]) => [n, v.fim()])), r: k.r.fim(), r2: k.r2?.fim(), luz: { f: k.luz.f.fim(), t: k.luz.t.fim(), b: k.luz.b.fim() }, dec: Object.entries(k.dec).map(([n, d]) => [n, d.fim()]) }; })();
import { MATC, MATG } from './geo.js';
import { pocaEm } from './real.js';
import { BATIDA, choque, massa } from './batida.js';
import { montarCarro, matDec, CARROS } from './lataria.js';
export { montarCarro };
const sombraTex = (() => { const c = document.createElement('canvas'); c.width = 48; c.height = 96; const g = c.getContext('2d'), d = g.createImageData(48, 96); for (let y = 0; y < 96; y++) for (let x = 0; x < 48; x++) { const a = Math.max(0, Math.abs(x - 23.5) - 11) / 12, b = Math.max(0, Math.abs(y - 47.5) - 32) / 15, r = Math.min(1, Math.hypot(a, b)); d.data[(y * 48 + x) * 4 + 3] = 225 * (1 - r) * (1 - r); } g.putImageData(d, 0, 0); return new T.CanvasTexture(c); })();
export const matSombra = new T.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false }), geoSombra = new T.PlaneGeometry(2.9, 5.4).rotateX(-Math.PI / 2);
const MARCHA = [0, 10.5, 18.5, 27.5, 37, 58], FORCA = [0, 1.12, 1.01, .93, .87, .82], lerpN = (a, b, t) => a + (b - a) * t, aux = {}, X = new V(1, 0, 0), Y = new V(0, 1, 0), N = new V(), F = new V(), L = new V(), t1 = new V(), t2 = new V(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), m4 = new T.Matrix4();

// faróis, facho no asfalto e luz de freio, iguais para todos (o cenário diz se está escuro)
export const FAROL = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), d = g.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const v = 1 - y / 127, u = (x / 63 - .5) * 2, f = 1 - v; let k = 0; for (const s of [-.34, .34]) k += Math.exp(-(((u - s * (1 + (1 - f) * .3)) / (.13 + (1 - f) * .42)) ** 2)); k *= Math.pow(Math.max(0, y / 127), 1.2) * Math.min(1, (127 - y) / 12) * .8; const i = (y * 64 + x) * 4; d.data[i] = 255 * Math.min(1, k); d.data[i + 1] = 232 * Math.min(1, k); d.data[i + 2] = 190 * Math.min(1, k); d.data[i + 3] = 255; } g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c), o = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false };
  return { facho: new T.MeshBasicMaterial({ map: t, ...o, polygonOffset: true, polygonOffsetFactor: -5 }), lente: new T.MeshBasicMaterial({ color: '#ffe9c2', ...o }), tras: new T.MeshBasicMaterial({ color: '#ff1a10', ...o }), freio: new T.MeshBasicMaterial({ color: new T.Color('#ff0a05').multiplyScalar(1.7), ...o }), geo: new T.PlaneGeometry(6.4, 24).rotateX(-Math.PI / 2).translate(0, .07, -14),
    gneon: new T.PlaneGeometry(3.3, 5.6).rotateX(-Math.PI / 2).translate(0, .06, 0), neon: new T.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.55, '#666'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })(), ...o, polygonOffset: true, polygonOffsetFactor: -5 }),
    noite(n) { this.neon.color.set('#5a1fff').multiplyScalar(.35 + 1.1 * n); this.facho.color.setScalar(1.05 * n); this.lente.color.set('#ffe9c2').multiplyScalar(2.6 * n); this.tras.color.set('#ff0a05').multiplyScalar(.45 * n); } }; })();
export const FIS = { vol0: 22, vol1: 16, in: 1.25, am: 1.7, folga: .1, alin: .72, alin0: .5, fB: 13, tB: 14, aj: .22 };
// derrapagem: ângulo máximo, quanto a curva fecha, quanto o carro perde de velocidade, rapidez para entrar e sair
export const DER = { ang: .56, curva: 1.95, perde: 13, entra: 6.5, sai: 3, solta: .3, giro: .95 };
export class Carro {
  constructor(cena, modelo, nome, fx) {
    this.m = modelo; this.nome = nome; this.fx = fx; this.cena = cena; this.g = new T.Group(); this.corpo = new T.Group(); this.g.add(this.corpo); cena.add(this.g);
    const { g, r, r2, dec, luz, RR, xr, D } = gerar(modelo); this.partes = {}; this.vida = {}; this.RR = RR; this.D = D; this.altM = Math.max(...D.cab.topo.map(t => t[1])) + .04; this.ez = RODA.map(r => r[1]); this.nRec = 0;
    for (const k in g) { if (k === 'vidro') continue; const o = new T.Mesh(g[k], MATC); this.corpo.add(o); o.castShadow = ['nucleo', 'teto', 'capo', 'mala', 'extra'].includes(k); if (k === 'nucleo') this.nucleo = o; else this.partes[k] = o; }
    { const v = this.vidro = new T.Mesh(g.vidro, MATG); v.renderOrder = 4; this.partes.teto.add(v); for (const [k, d] of dec) { const o = new T.Mesh(d, matDec()); o.renderOrder = k === 'teto' ? 5 : 1; (k === 'nucleo' ? this.nucleo : this.partes[k]).add(o); } }
    this.eixos = RODA.map(([x, z], i) => { const e = new T.Group(); e.position.set(Math.sign(x) * xr, RR, z); const w = new T.Mesh(i === 1 && r2 ? r2 : r, MATC); if (x < 0) w.scale.x = -1; e.add(w); this.g.add(e); this.partes['r' + i] = e; e.roda = w; return e; });
    { const par = (g, m) => { const o = new T.Mesh(g, m); o.renderOrder = 6; this.corpo.add(o); return o; };
      this.lf = par(luz.f, FAROL.lente); this.lt = par(luz.t, FAROL.tras); this.lb = par(luz.b, FAROL.freio); this.lb.visible = false; this.facho = new T.Mesh(FAROL.geo, FAROL.facho); this.facho.renderOrder = 2; this.g.add(this.facho); if (modelo.neon) { const n = this.neon = new T.Mesh(FAROL.gneon, FAROL.neon); n.renderOrder = 2; this.g.add(n); } }
    this.sombra = new T.Mesh(geoSombra, matSombra); cena.add(this.sombra);
    this.p = new V(); this.v = new V(); this.q = new T.Quaternion(); this.l = {}; this.in = { dir: 0, ac: 0, fr: 0, drift: 0, nitro: 0 };
    this.zerar();
  }
  zerar() { this.solto3 = null; this.axm = this.pe = 0; this.patina = 0; this.travF = this.travT = false; this.imuneB = 0; this.motor = 0; this.puxa = 0; this.mar = 1; this.troca = 0; this.rpm = .1; this.soltou = 0; this.vaz = 0; this.nitro = .5; this.vol = 0; this.dl = 0; this.beta = 0; this.chao = true; this.drift = 0; this.boost = 0; this.oleo = 0; this.giro = 0; this.rolo = 0; this.arT = 0; this.fim = 0; this.inv = 0; this.caiu = 0; this.perdeu = 0; this.guin = 0; this.rolV = 0; this.pit = 0; this.pitV = 0; this.der = 0; this.sorte = null; this.consertar(99); }
  largar(s, lat, vel = 0) { this.solto3 = null; this.axm = this.pe = 0; this.atalho = null; const q = ponto(s, lat); this.p.set(q.x, q.y, q.z); this.yaw = q.a; this.v.set(Math.sin(q.a), 0, -Math.cos(q.a)).multiplyScalar(vel); this.i = s | 0; local(q.x, q.z, this.i, this.l, 9, 9); this.chao = true; this.mar = vel > 27 ? 4 : vel > 18 ? 3 : vel > 10 ? 2 : 1; this.arT = 0; this.giro = 0; this.rolo = 0; this.guin = 0; this.vol = 0; this.beta = 0; this.der = 0; this.oleo = 0; this.q.setFromAxisAngle(Y, -q.a); }
  consertar(n) { this.furo = null; if (n >= 6) this.desamassar(); for (const k of Object.keys(PECAS).reverse()) { if (n <= 0) break; const max = k[0] === 'r' ? 46 : 20; if (this.vida[k] !== max) { if (!(this.vida[k] > 0)) n--; this.vida[k] = max; this.partes[k].visible = true; } } this.contar(); }
  contar() { this.rodas = 0; this.pecas = 0; for (const k in PECAS) if (this.vida[k] > 0) k[0] === 'r' ? this.rodas++ : this.pecas++; }
  // carro ruim: qualquer coisa que atrapalhe a direção ou a força
  get ruim() { return !!this.furo || this.rodas < 4 || this.motor > .3 || Math.abs(this.puxa) > .035; }
  soltar(k) { /* no máximo uma roda se perde: com menos que isso ninguém termina a corrida */ if (k[0] === 'r' && this.rodas < 4 && !this.rem && this.partes[k].visible) { this.vida[k] = 12; return; } this.vida[k] = 0; const o = this.partes[k]; if (o.visible) { o.visible = false; this.fx.destroco(this, o, k); this.perdeu++; } this.contar(); }
  // dano: dx/dz = de onde veio a pancada, no referencial do carro
  dano(forca, dx, dz) {
    if (this.inv > 0 || forca < 3) return; let r = forca * 1.1 / this.m.casca, q = 0; this.nitro = Math.min(1, this.nitro + .03);
    while (r > 0 && q++ < 3) { let m = 1e9, a = null; for (const k in PECAS) if (this.vida[k] > 0) { const e = PECAS[k], d = Math.hypot(e[0] - dx, e[1] - dz) + e[2] * .5 + (k[0] === 'r' ? .75 : 0) + Math.random() * .5; if (d < m) { m = d; a = k; } } if (!a) return; const t = Math.min(r, this.vida[a]); this.vida[a] -= t; r -= t; if (this.vida[a] <= .01) this.soltar(a); }
    this.inv = .35;
  }
  passo(dt) {
    if (this.solto3) return this.tombar(dt); this.imuneB -= dt;
    const { in: I, m, l, v, p } = this; this.inv -= dt; this.boost -= dt; this.oleo -= dt; this.giro = Math.max(0, this.giro - dt);
    local(p.x, p.z, this.i, l); this.i = l.i;
    N.set(0, 1, 0); { const c = Math.cos(l.a), s = Math.sin(l.a); N.set(-s * l.sl + c * l.b, 1, c * l.sl + s * l.b).normalize(); }
    const faltam = 4 - this.rodas, leveza = 1 + (8 - this.pecas) * .008;
    if (this.chao) {
      F.set(Math.sin(this.yaw), 0, -Math.cos(this.yaw)); F.addScaledVector(N, -F.dot(N)).normalize(); L.crossVectors(F, N);
      let porta = null; if (l.r < 0) for (const r of P.ramos) if (l.i > r.de - 13 && l.i < r.de + 9 && l.lat * r.lado > l.w / 2 - 7.5 && I.dir * r.lado > .3 && !this.ia) porta = r;
      let vf = v.dot(F), vl = v.dot(L); const vel = Math.hypot(vf, vl); if (Math.abs(vl) > 10 && Math.abs(vl) > Math.abs(vf) * 1.3 && !this.der) { this.desgovernar(6, 0, 0); return this.tombar(dt); }
      // POÇA: a mesma mancha de água que aparece no asfalto. Rápido, o pneu flutua; só uma roda na água puxa o carro para aquele lado
      const po = this.pocas || 0, ag = this.agua ||= [0, 0]; let flu = 0; if (po > .05 && vf > 6 && !['terra', 'areia'].includes(pisoEm(l.i)) && !l.vao) { const fx = p.x + F.x * 1.2, fz = p.z + F.z * 1.2; ag[0] = pocaEm(fx - L.x * .72, fz - L.z * .72) * po; ag[1] = pocaEm(fx + L.x * .72, fz + L.z * .72) * po; flu = cl((vf - 16) / 20, 0, 1) * (this.ia ? .4 : this.ajuda === 2 ? .45 : 1); } else ag[0] = ag[1] = 0; const puxaA = (ag[1] - ag[0]) * .13 * flu; if (flu) vf *= 1 - (ag[0] + ag[1]) * .045 * flu * dt;
      const fu = this.furo, dir = cl(I.dir + puxaA + cl(this.puxa * .6 + (fu ? (fu.r % 2 ? .05 : -.05) : 0), -.07, .07), -1, 1), /* avaria pesa, mas nunca impede de guiar */ pior = Math.max(.82, (1 - faltam * .06) * (fu ? .9 : 1) * (1 - this.motor * .12));
      const volta = this.livre && Math.cos(l.a - this.yaw) < -.1, AJ = volta || this.livre && Math.abs(vf) < 6 ? 0 : [0, FIS.aj, 1][this.ajuda | 0] || 0, turbo = I.nitro && this.nitro > 0 && I.ac > 0; if (turbo) this.nitro = Math.max(0, this.nitro - dt * .3 * (m.nit || 1)); this.turbo = turbo || this.boost > 0;
      const J = jeito(m), vm = (m.vmax * leveza + (turbo ? 9 : 0)) * pior * (this.elastico || 1);
      // câmbio automático de 5 marchas: força cai marcha a marcha, com um respiro na troca
      const MR = g => g > 0 && g < 5 ? MARCHA[g] * J.mar : MARCHA[g], mx = MR(this.mar); this.troca -= dt; if (vf > mx * .97 && this.mar < 5) { this.mar++; this.troca = J.troca; this.trocou = 1; } else if (this.mar > 1 && vf < MR(this.mar - 1) * .72) { this.mar--; this.troca = .08; } this.rpm = cl(Math.abs(vf) / MR(this.mar), .12, 1.05); if (J.lag) this.tb = (this.tb || 0) + ((I.ac > .5 ? Math.min(1, this.rpm * 1.4) : 0) - (this.tb || 0)) * Math.min(1, dt / (I.ac > .5 ? J.lag : .2));;
      const pot = m.acel * .84 * (turbo ? 1.7 : 1) * (m.ev ? cl(1.12 - Math.abs(vf) * .0125, .5, 1.12) : FORCA[this.mar] / (this.mar < 5 ? J.mar : 1) * J.n * (1 - J.seca * 1.6 * (Math.max(.3, this.rpm) - J.pico) ** 2) * (J.lag ? .8 + .3 * (this.tb || 0) : 1) * (this.troca > 0 ? .2 : 1)) * (1 - this.motor * .22); let ac = I.ac, fr = I.fr;
      if (AJ === 1) { const lm = limite(l.raw, this.molhado) * .97 + (this.der ? 4 : 0); if (vf > lm + 1) { ac = 0; fr = Math.max(fr, cl((vf - lm) / 6, 0, .9)); } }
      // PISO E PESO: a aderência vem do chão embaixo do carro, e se divide entre os eixos conforme o peso anda.
      // Freou, o peso vai para a frente e a traseira fica leve; acelerou, volta para trás.
      const piso = this.piso = segura(l.i, this.molhado), av = Math.max(4, Math.abs(vf)), aG = MU * piso * m.curva * (1 - faltam * .04) * (this.ia ? 1.1 : 1) * (fu ? .9 : 1) * (this.oleo > 0 ? .3 : 1) * (1 - .24 * (ag[0] + ag[1]) * flu), pF0 = m.pesoF, LA = 2.6 * (1 - pF0), LB = 2.6 * pF0;
      const pF = this.pesoF = cl(pF0 - this.axm / G * m.cg, .28, .86), lado = Math.min(1, Math.abs(this.guin * vf) / MU), mu2 = aG * (1 - .07 * lado * m.mole), uF = mu2 * pF, uT = mu2 * (1 - pF) * 1.06;
      // FREIO: a pressão sobe enquanto o pé fica no pedal. Passou do que o pneu segura, a roda trava, escorrega e não vira mais
      const solto = this.ia || this.ajuda === 2 || AJ === 1, teto = solto ? .9 * piso : 1.22, ra = this.ajuda === 0 && !this.ia ? 9 : this.pe < .8 * piso ? 6 : .32; this.pe = fr > .03 && vf > .5 ? Math.min(teto, fr * 1.22, (this.pe || 0) + ra * dt) : 0;
      const kf = m.fre || 1, bF = this.pe * MU * .78, bT = this.pe * MU * .22; this.travF = !solto && vf > 3 && (this.travF ? bF > uF * .86 * kf : bF > uF * .99 * kf); this.travT = vf > 3 && (!!I.drift || !solto && (this.travT ? bT > uT * .86 : bT > uT * .99));
      // MOTOR: só empurra o que o eixo de tração aguenta. Passou disso, patina
      let emp = ac ? pot * ac * (vf < vm ? Math.max(.05, 1 - Math.pow(Math.max(0, vf) / vm, 2.9)) : -.25) : -Math.sign(vf) * Math.min(Math.abs(vf) / dt, .5 + (m.ev ? J.regen : 1.5 * this.rpm * FORCA[this.mar]) + Math.abs(vf) * .035); const uM = m.tr ? uT : uF; this.patina = emp > uM * .96 && !this.der ? 1 : 0; if (this.patina) emp = uM * (this.ajuda === 2 || this.ia ? .94 : .84);
      const re = fr && vf <= .5 && vf > -7 ? 4.5 * fr : 0, fF = this.travF ? .78 * uF : Math.min(bF * kf, uF * .97 * kf), fT = this.travT ? .74 * uT : Math.min(bT * kf, uT * .97 * kf), v00 = vf; let fre = vf > 0 ? fF + fT : 0; if (this.der) fre = vf > 0 ? bF + bT + (I.drift ? 4.5 : 0) : 0;
      vf += (emp - re) * dt; if (fre) vf = Math.max(0, vf - fre * dt);
      if (this.boost > 0 && vf < this.boostV) vf = Math.min(this.boostV, vf + 9 * dt);
      const ax = cl((vf - v00) / dt, -22, 14); this.axm += (ax - this.axm) * (1 - Math.exp(-dt / .13));
      // o que o pneu gasta freando ou empurrando falta para virar (círculo de aderência)
      const sobra = (u, f) => u * Math.sqrt(Math.max(.05, 1 - Math.min(1, f / u) ** 2)), gF = sobra(uF, fF * (vf > 0 && fr ? 1 : 0) + (m.tr ? 0 : Math.max(0, emp))), gT = sobra(uT, fT * (vf > 0 && fr ? 1 : 0) + (m.tr ? Math.max(0, emp) : 0)), beta0 = Math.atan2(vl, av), dMax = Math.min(.58, Math.atan(2.6 * aG / (av * av)) + FIS.folga);
      this.vol += (dir - this.vol) * (1 - Math.exp(-lerpN(FIS.vol0, FIS.vol1, cl(av / 50, 0, 1)) * J.vol * dt)); let dl = this.vol * dMax + beta0 * (this.ia ? .8 : AJ ? FIS.alin : FIS.alin0);
      if (porta) dl = cl(Math.atan2(Math.sin(l.a + porta.lado * .5 - this.yaw), Math.cos(l.a + porta.lado * .5 - this.yaw)) * .8, -.35, .35);
      else if (AJ && vf > 6) { const f = adiante(l.raw, vf * .12 / PASSO), kf = P.k[f | 0] || 0, er = Math.atan2(Math.sin(P.a[f | 0] - this.yaw), Math.cos(P.a[f | 0] - this.yaw)), livre = 1 - Math.min(1, Math.abs(dir)), bd = l.w / 2 - 3, fora = Math.abs(l.lat) - bd; dl += AJ * (kf * 2.6 + er * dMax * (AJ === 1 ? .8 + 1.8 * livre : 2.2 * livre)); if (AJ === 1 && fora > 0 && dir * l.lat <= .05 && !(P.ramos.length && P.ab[l.lat < 0 ? 0 : 1][l.i])) dl -= Math.sign(l.lat) * Math.min(.7, fora * .4) * dMax; }
      this.dl = dl = cl(dl, -.62, .62); let r = this.guin, eF = 0, eT = 0;
      // DERRAPAGEM: freio de mão + volante solta a traseira. Daí em diante o volante manda no ângulo:
      // segurar para dentro fecha a curva, soltar endireita, virar ao contrário endireita mais rápido
      // vale a direção que o jogador está pedindo agora (I.quer), e apertar um pouco antes de virar também conta
      this.pediu = I.drift ? .35 : Math.max(0, (this.pediu || 0) - dt); const quer = I.quer ?? dir;
      if (this.pediu > 0 && Math.abs(quer) > .25 && vf > 9 && !porta && (!this.der || (this.der * quer < 0 && Math.abs(this.beta) < .22))) { this.der = Math.sign(quer); this.pediu = 0; this.solto = 0; }
      if (this.der) {
        const s0 = this.der, S = Math.hypot(vf, vl), b0 = Math.atan2(vl, vf), ds = dir * s0, alvo = -s0 * DER.ang * (ds > 0 ? .12 + .88 * ds : .12 + .5 * ds), dentro = Math.abs(alvo) > Math.abs(b0) && alvo * b0 >= 0;
        const b = b0 + (alvo - b0) * (1 - Math.exp(-(dentro ? DER.entra : DER.sai * (ds < -.3 ? 1.7 : 1)) * dt)), forca = cl(-b * s0 / DER.ang, 0, 1);
        const w = s0 * Math.min(DER.giro, aG * DER.curva * (.25 * Math.max(0, ds) + .75 * forca) / Math.max(8, S)), S1 = Math.max(0, S - DER.perde * Math.abs(b) * dt);
        r = w - (b - b0) / dt; this.yaw += r * dt; vf = S1 * Math.cos(b); vl = S1 * Math.sin(b); this.beta = b; eT = Math.abs(b) * .55; this.dl = dl = cl(b * .8 + dir * .12, -.55, .55);
        this.solto = !I.drift && ds < .2 && Math.abs(b) < .15 ? (this.solto || 0) + dt * (ds < -.3 ? 2.5 : 1) : 0;
        if (S < 7 || this.solto > DER.solta) { this.der = 0; r = w; }
      }
      else if (vf > 3.5) { const h = dt / 4, cd = Math.cos(dl), sd = Math.sin(dl); for (let k = 0; k < 4; k++) { const wF = vl + LA * r, wT = vl - LB * r; eF = Math.atan2(wF, av) - (this.travF ? 0 : dl); eT = Math.atan2(wT, av); const yF = this.travF ? -.78 * uF * wF / Math.hypot(wF, av) : -gF * Math.sin(1.5 * Math.atan(FIS.fB * eF)), yT = this.travT ? -.74 * uT * wT / Math.hypot(wT, av) : -gT * Math.sin(1.5 * Math.atan(FIS.tB * eT)), v0 = vf; vf += (r * vl * .55 - (this.travF ? 0 : yF * sd * .75)) * h; vl += (yF * cd + yT - r * v0) * h; r += (LA * yF * (this.travF ? 1 : cd) - LB * yT) / (FIS.in * J.in) * h; r *= 1 - FIS.am * h; this.yaw += r * h; }
        const be = Math.atan2(vl, av); if (Math.abs(be) > .5) r += Math.sign(be) * (Math.abs(be) - .5) * 22 * dt; this.beta = be; }
      else { r = vf * Math.tan(dl) / 2.6; vl *= Math.exp(-10 * dt); this.yaw += r * dt; this.beta = 0; }
      this.guin = r; this.drift = Math.abs(this.beta) > .15 && vf > 10 ? Math.sign(-this.beta) : 0;
      if (this.drift) { this.nitro = Math.min(1, this.nitro + dt * .14); }
      this.derrapa = vf > 8 ? Math.max(0, Math.max(Math.abs(eF), Math.abs(eT)) - .12) * 55 + (this.travF ? 7 : this.travT && !I.drift ? 4 : 0) + (this.patina ? 5 : 0) : this.patina && ac ? 6 : 0; if (this.derrapa > 16) this.derrapa = 16;
      vf -= l.sl * 9.5 * dt; F.set(Math.sin(this.yaw), 0, -Math.cos(this.yaw)); F.addScaledVector(N, -F.dot(N)).normalize(); L.crossVectors(F, N);
      v.copy(F).multiplyScalar(vf).addScaledVector(L, vl); this.vf = vf;
      /* suspensão: a carroceria mergulha, senta e tomba conforme a força, e balança quando ela some */ this.pitV += (cl(this.axm, -16, 11) * .0046 * m.mole - this.pit) * J.mola * dt; this.rolV += (-this.guin * vel * .0044 * m.mole - this.vaz) * J.mola * dt; /* buraco, meio-fio e mudança de rampa: a mola devolve cada um do seu jeito */ { const na = l.rua && Math.abs(l.lat) > l.w / 2 - l.rua ? 1 : 0, ru = { pedra: 1, trilho: .9, escada: 1.6, terra: 1.3, beco: .45, laje: .35 }[P.tipo[l.i]] ?? (P.zona[l.i] === 1 || P.zona[l.i] === 45 ? 1 : .12); if (na !== (this.na0 || 0)) { this.na0 = na; if (vel > 3) { this.hvV = (this.hvV || 0) + (na ? .5 : -.35) * J.salto; this.rolV += Math.sign(l.lat) * (na ? -.35 : .25) * J.salto; } } const ds = l.sl - (this.sl0 ?? l.sl); this.sl0 = l.sl; this.hvV = (this.hvV || 0) - cl(ds * vf * 1.6, -.6, .6) * J.salto + (Math.random() - .5) * Math.min(1, vel / 22) * ru * J.salto * dt * 34; this.pitV += (Math.random() - .5) * Math.min(1, vel / 22) * ru * J.salto * dt * 7; }
    } else {
      this.arT += dt; this.axm *= Math.exp(-4 * dt); this.travF = this.travT = false; this.patina = 0; v.y -= G * dt; this.yaw += I.dir * .2 * dt; this.beta = 0; this.guin *= Math.exp(-2 * dt); const h = Math.hypot(v.x, v.z); this.vf = h; this.derrapa = 0; this.der = 0; this.turbo = false;
      // correção leve no ar para ninguém errar o pouso por pouco
      const c = Math.cos(l.a), s = Math.sin(l.a), vl = v.x * c + v.z * s, a = cl(-l.lat * .7 - vl, -6, 6) * dt * .9; v.x += c * a; v.z += s * a; this.yaw += Math.atan2(Math.sin(l.a - this.yaw), Math.cos(l.a - this.yaw)) * 1.4 * dt;
    }
    this.pit += this.pitV * dt; const JA = jeito(this.m); this.pitV *= Math.exp(-JA.amo * dt); this.hvV = ((this.hvV || 0) - (this.hv || 0) * JA.mola * dt) * Math.exp(-JA.amo * dt); this.hv = cl((this.hv || 0) + this.hvV * dt, -.06, .075); this.vaz += this.rolV * dt; this.rolV *= Math.exp(-JA.amo * dt);
    const era = this.chao, antes = l.vao ? null : l.y; p.addScaledVector(v, dt); local(p.x, p.z, this.i, l); this.i = l.i;
    const c = Math.cos(l.a), s = Math.sin(l.a);
    if (!l.vao) {
      const lim = l.w / 2 - .95, d = p.y - l.y; let passa = 0;
      if (P.ramos.length && l.r < 0 && Math.abs(l.lat) > lim - .2) { const id = P.ab[l.lat < 0 ? 0 : 1][l.i]; if (id) { const r = P.ramos[id - 1], ent = Math.abs(l.i - r.de) < 24; if (ent) { this.i = r.b0 + 1; local(p.x, p.z, this.i, l, 2, 14); this.i = l.i; this.atalho = r; this.fx.atalho?.(this, r); } passa = 1; } }
      else if (l.r >= 0) { const r = P.ramos[l.r], fim = l.i >= r.b1 - 9, com = l.i < r.b0 + 9, c0 = fim ? r.ate - 2 : r.de + 2; if (fim || com) { local(p.x, p.z, c0, aux, 14, 14); const dentro = Math.abs(aux.lat) < aux.w / 2 - .6; if ((fim && (dentro || l.i >= r.b1 - 3)) || (com && Math.abs(l.lat) > l.w / 2 - .95 && dentro)) { Object.assign(l, aux); this.i = l.i; passa = 1; if (fim) { this.atalho = null; this.fx.saiu?.(this, r); } } else if (com && l.i < r.b0 + 5) passa = 1; } }
      if (Math.abs(l.lat) > lim + (passa ? 1.6 : 0) && d > -3 && d < 7) { const sg = Math.sign(l.lat), li = lim + (passa ? 1.6 : 0), ex = Math.abs(l.lat) - li, vl = v.x * c + v.z * s; p.x -= c * sg * ex; p.z -= s * sg * ex; if (vl * sg > 0) { v.x -= c * vl * 1.12; v.z -= s * vl * 1.12; const f = Math.abs(vl), vt = Math.hypot(v.x, v.z), k = vt > 1 ? 1 - Math.min(.6, .3 * 1.12 * Math.max(0, f - 1.2) / vt) : 1; v.x *= k; v.z *= k; const av = l.a + (this.livre && Math.cos(l.a - this.yaw) < 0 ? Math.PI : 0), da = Math.atan2(Math.sin(av - this.yaw), Math.cos(av - this.yaw)); if (f < 9) this.yaw += da * Math.min(.5, .1 + f * .03); this.guin *= .5; if (f > 5) this.der = 0; if (f > 4) { const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), nx = -c * sg, nz = -s * sg, nr = nx * cy + nz * sy, nf = nx * sy - nz * cy, rf = Math.abs(nf) > .25 ? -Math.sign(nf) * 1.95 : 1.2, rx = Math.abs(nr) > .2 ? -Math.sign(nr) * .85 : 0; if (f >= 9) this.guin = cl(this.guin + (rf * nr - rx * nf) * f * .55 / 1.57, -5, 5); this.pancada(f * 1.12, rx, rf, nr, nf); } if (f > 1.5) this.fx.raspa(this, sg, f); } local(p.x, p.z, this.i, l); }
      const dy = p.y - l.y, vn = v.dot(N.set(-s * l.sl + c * l.b, 1, c * l.sl + s * l.b).normalize());
      if (dy <= 0 ? dy > (era ? -9 : -3.4) : era && dy < .55 && vn < 5) {
        if (!era) { const f = -vn; if (this.arT > .35) this.fx.pouso(this, f, this.arT); if (this.arT > .6) this.nitro = Math.min(1, this.nitro + .1); this.pitV -= Math.min(4, f * .16); if (f > 15) this.dano((f - 9) * .6, Math.random() - .5, Math.random() * 2 - 1); this.arT = 0; }
        this.chao = true; p.y = l.y; if (vn < 0 || era) v.addScaledVector(N, -vn);
      } else if (dy > 0) this.chao = false; else this.chao = false;
    } else this.chao = false;
    if (l.vao || !this.chao) { if (p.y < (l.vao ? P.y[l.i] - 9 - P.livre[l.i] * .35 : l.y - 4)) this.caiu = 1; }
    if (this.giro > 0) this.yawVis = this.giro * 11; else this.yawVis = 0;
    // orientação
    if (this.chao) t1.copy(N); else { t2.copy(v).normalize(); const pit = cl(v.y / Math.max(12, Math.hypot(v.x, v.z)), -.45, .35); t1.set(-Math.sin(this.yaw) * pit, 1, Math.cos(this.yaw) * pit).normalize(); }
    F.set(Math.sin(this.yaw), 0, -Math.cos(this.yaw)); F.addScaledVector(t1, -F.dot(t1)).normalize(); L.crossVectors(F, t1); m4.makeBasis(L, t1, t2.copy(F).negate()); q1.setFromRotationMatrix(m4); this.q.slerp(q1, 1 - Math.exp(-(this.chao ? 16 : 3.2) * dt));
  }
  // rede: estado compacto do carro, para mandar aos outros jogadores
  estado() { const r = v => Math.round(v * 100) / 100, I = this.in; let m = 0; NOMESP.forEach((k, i) => { if (this.vida[k] > 0) m |= 1 << i; }); return [r(this.p.x), r(this.p.y), r(this.p.z), Math.round(this.yaw * 1e3) / 1e3, r(this.v.x), r(this.v.y), r(this.v.z), this.l.i, (I.ac > .1 ? 1 : 0) | (I.fr > .1 ? 2 : 0) | (I.drift ? 4 : 0) | (this.turbo ? 8 : 0) | (this.chao ? 16 : 0) | (this.giro > 0 ? 32 : 0) | (this.furo ? 64 : 0) | (this.solto3 ? 256 : 0) | (this.travF ? 512 : 0) | (this.travT ? 1024 : 0) | (this.patina ? 2048 : 0), r(this.dl || 0), m, r(Math.min(16, this.derrapa || 0)), this.furo ? this.furo.r : 0, ...(this.solto3 ? this.q.toArray().map(v => Math.round(v * 1e3) / 1e3) : [0, 0, 0, 0]), ...(this.ultAm || [0, 0, 0, 0, 0, 0, 0]), Math.round(this.casco ?? 100), this.destruido > 0 ? 1 : 0]; }
  receber(e) { if (e.length < 12) return; const i = Math.max(0, Math.min(P.t - 3, e[7] | 0)); this.alvo = e; this.idade = 0; if (e.length > 23) { if (e[17] > this.nRec && e[17] - this.nRec < 9 && e.slice(18, 24).every(Number.isFinite)) this.amassar(cl(e[18], 0, 30), e[19], e[20], e[21], e[22], e[23]); this.nRec = e[17]; } if (e.length > 25) { this.casco = e[24]; const D = e[25] & 1; if (D && !this.destruido) { this.destruido = 1; this.fx.explodiu?.(this); } else if (!D && this.destruido) { this.destruido = 0; this.desamassar(); } } if (!this.viu || Math.hypot(e[0] - this.p.x, e[2] - this.p.z) > 25) { this.p.set(e[0], e[1], e[2]); this.yaw = e[3]; this.viu = 1; } this.i = i; NOMESP.forEach((k, j) => { const tem = e[10] >> j & 1; if (!tem && this.vida[k] > 0) this.soltar(k); else if (tem && !(this.vida[k] > 0)) { this.vida[k] = k[0] === 'r' ? 46 : 20; this.partes[k].visible = true; this.contar(); } }); }
  // carro de outro jogador: não simula nada, só persegue suavemente a última posição recebida
  seguir(dt) {
    const e = this.alvo, l = this.l; if (e) { this.idade += dt; const t = Math.min(.35, this.idade), I = this.in, f = e[8], k = 1 - Math.exp(-11 * dt); this.v.set(e[4], e[5], e[6]); this.p.addScaledVector(this.v, dt); this.p.x += (e[0] + e[4] * t - this.p.x) * k; this.p.z += (e[2] + e[6] * t - this.p.z) * k; this.p.y += (e[1] + e[5] * t - this.p.y) * k; const d = Math.atan2(Math.sin(e[3] - this.yaw), Math.cos(e[3] - this.yaw)); this.yaw += d * k; if (this.idade > .6) this.v.multiplyScalar(Math.max(0, 1.6 - this.idade)); I.ac = f & 1; I.fr = f & 2 ? 1 : 0; I.drift = f & 4 ? 1 : 0; this.turbo = !!(f & 8); this.chao = !!(f & 16); this.travF = !!(f & 512); this.travT = !!(f & 1024); this.patina = f & 2048 ? 1 : 0; this.yawVis = f & 32 ? (this.yawVis || 0) + 9 * dt : 0; this.dl = e[9]; this.derrapa = e[11]; this.furo = f & 64 ? { r: cl(e[12] | 0, 0, 3), t: 9 } : null; }
    local(this.p.x, this.p.z, this.i, l); this.i = l.i; F.set(Math.sin(this.yaw), 0, -Math.cos(this.yaw)); this.vf = this.v.dot(F); const c = Math.cos(l.a), s = Math.sin(l.a); if (this.chao && !l.vao) t1.set(-s * l.sl + c * l.b, 1, c * l.sl + s * l.b).normalize(); else t1.set(0, 1, 0); F.addScaledVector(t1, -F.dot(t1)).normalize(); L.crossVectors(F, t1); m4.makeBasis(L, t1, t2.copy(F).negate()); q1.setFromRotationMatrix(m4); if (e && e[8] & 256 && e.length > 16) { q1.set(e[13], e[14], e[15], e[16]); q1.lengthSq() > .5 ? q1.normalize() : q1.identity(); } this.q.slerp(q1, 1 - Math.exp(-14 * dt));
  }
  desenhar(dt, t) {
    this.lb.visible = this.in.fr > .1 || !!(this.in.drift && this.vf > 3); if (this.neon) this.neon.visible = this.chao; this.facho.visible = this.chao && this.vida.paraF > 0 || this.chao && this.vida.capo > 0;
    this.g.position.copy(this.p); this.g.quaternion.copy(this.q); if (this.yawVis) this.g.quaternion.multiply(q2.setFromAxisAngle(Y, this.yawVis));
    let x = 0, z = 0, y = 0; RODA.forEach(([a, b], i) => { if (!this.vida['r' + i]) { x += b * .055; z -= a * .09; y -= .07; } else { const f = this.furo?.r === i; if (f) { x += b * .02; z -= a * .035; y -= .025; } this.eixos[i].position.y = f ? this.RR - .075 : this.RR; } }); const tr = this.chao ? Math.sin(t * 41 + this.p.x) * .008 * (1 + 4 - this.rodas) + (['pedra', 'trilho', 'terra', 'escada'].includes(pisoEm(this.l.i)) ? Math.sin(t * 67 + this.p.z) * Math.min(.017, Math.abs(this.vf || 0) * .0012) : 0) : 0;
    this.corpo.position.y = y + tr + (this.hv || 0); this.corpo.rotation.set(-x + this.pit, 0, z + this.vaz); this.eixos.forEach((e, i) => { if (i < 2) e.rotation.y = -cl(this.dl || 0, -.5, .5); const par = i < 2 ? this.travF : this.travT; if (!par) e.roda.rotation.x -= ((this.vf || 0) + (this.patina && (i < 2) === !this.m.tr ? 9 : 0)) / this.RR * dt; });
    const l = this.l; this.sombra.visible = !l.vao; if (!l.vao) { this.sombra.position.set(this.p.x, l.y + .05, this.p.z); this.sombra.rotation.set(Math.atan(l.sl), 0, 0); this.sombra.quaternion.copy(q1.setFromAxisAngle(Y, -this.yaw)).premultiply(q2.setFromUnitVectors(Y, N.set(-Math.sin(l.a) * l.sl + Math.cos(l.a) * l.b, 1, Math.cos(l.a) * l.sl + Math.sin(l.a) * l.b).normalize())); this.sombra.scale.setScalar(1 + Math.max(0, this.p.y - l.y) * .06); }
  }
}
Object.assign(Carro.prototype, BATIDA);
export function colidir(a, b) {
  const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, dy = b.p.y - a.p.y; if (Math.abs(dy) > 1.7 || dx * dx + dz * dz > 22 || a.solto3 || b.solto3 || Math.cos(a.yaw - b.yaw) < .9 && Math.cos(a.yaw - b.yaw) > -.9) return 0;
  const s = Math.sin(a.yaw), c = Math.cos(a.yaw), lx = dx * c + dz * s, lz = dx * s - dz * c, px = 1.86 - Math.abs(lx), pz = 4.1 - Math.abs(lz); if (px <= 0 || pz <= 0) return 0;
  let nx, nz, pen; const lado = px < pz * .8; if (lado) { const k = Math.sign(lx) || 1; nx = c * k; nz = s * k; pen = px; } else { const k = Math.sign(lz) || 1; nx = s * k; nz = -c * k; pen = pz; }
  const ma = massa(a), mb = massa(b), u = mb / (ma + mb), move = (o, k) => { o.p.x += nx * k; o.p.z += nz * k; if (o.solto3) { o.solto3.cm.x += nx * k; o.solto3.cm.z += nz * k; } }; move(a, -pen * u); move(b, pen * (1 - u));
  // ponto de contato: meio da área em que os dois se sobrepõem, visto de cada carro
  const vr = (a.v.x - b.v.x) * nx + (a.v.z - b.v.z) * nz; if (vr <= 0) return 0; const X = lado ? Math.sign(lx) * .86 : cl(lx / 2, -.8, .8), Zf = lado ? cl(lz / 2, -1.9, 1.9) : Math.sign(lz) * 2, wx = a.p.x + c * X + s * Zf, wz = a.p.z + s * X - c * Zf, sb = Math.sin(b.yaw), cb = Math.cos(b.yaw), ex = wx - b.p.x, ez = wz - b.p.z, Xb = cl(ex * cb + ez * sb, -.9, .9), Zb = cl(ex * sb - ez * cb, -2, 2);
  const br = (rx, rf, S, C) => rf * (nx * C + nz * S) - rx * (nx * S - nz * C), [da, db] = choque(vr, ma, br(X, Zf, s, c), mb, br(Xb, Zb, sb, cb), .2), A = a.tranco(-nx, -nz, da, X, Zf), B = b.tranco(nx, nz, db, Xb, Zb); if (!a.rem) a.pancada(da, X, Zf, A.nr, A.nf); if (!b.rem) b.pancada(db, Xb, Zb, B.nr, B.nf); return vr;
}
