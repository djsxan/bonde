// CABINE: o lado de dentro do carro visto pelo motorista. Painel, relógios, volante que gira com as mãos,
// retrovisor que mostra quem vem atrás e uma fitinha pendurada que balança com as curvas.
import { T, Geo, MATC, tela } from './geo.js';
import { torno } from './lataria.js';
import { tubo } from './gente.js';
const V = T.Vector3, cl = (v, a, b) => v < a ? a : v > b ? b : v, A = new V(), B = new V(), Y = new V(0, 1, 0);
const mostrador = ev => tela(512, 256, (g, w, h) => {
  g.fillStyle = '#0a0a0b'; g.fillRect(0, 0, w, h); const roda = (cx, max, passo, rot, cor) => { g.save(); g.translate(cx, 132); g.strokeStyle = '#3a3a3c'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 108, 0, 7); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e9e4d6'; for (let k = 0; k <= max; k++) { const a = -2.2 + 4.4 * k / max, f = k % passo === 0; g.save(); g.rotate(a); g.fillStyle = cor && k >= cor ? '#ff5038' : '#e9e4d6'; g.fillRect(-(f ? 3 : 1.5), -102, f ? 6 : 3, f ? 20 : 11); g.restore(); if (f) { g.font = '700 23px "Arial Narrow",Arial'; g.fillText(rot(k), Math.sin(a) * 66, -Math.cos(a) * 66); } } g.restore(); };
  roda(128, 8, 1, k => k, 6); roda(384, 22, 4, k => k * 10); g.fillStyle = '#a9a496'; g.font = '700 16px Arial'; g.textAlign = 'center'; g.fillText(ev ? 'carga' : 'x1000 rpm', 128, 190); g.fillText('km/h', 384, 190); });
export class Cabine {
  constructor(m, D) {
    const c = this.c = D.cond, g = new Geo(), W = D.W, gr = this.g = new T.Group(), zp = c.vz - .2, van = D.van, y0 = c.yc + (van ? -.07 : .005); this.id = m.id + m.cor;
    // painel: tampo que vai do para-brisa ao motorista, com quina arredondada e frente
    g.lu = .12; const L = W * .86, cor = m.velho ? '#2b2623' : '#1e1e20', perf = [[c.zv + (van ? .1 : .06), y0 - .03], [zp - .22, y0 + .025], [zp - .05, y0 + .02], [zp, y0 - .03], [zp + .015, y0 - .1], [zp - .04, y0 - .24], [zp - .1, y0 - .5]]; for (let k = 0; k < perf.length - 1; k++) for (let j = 0; j < 8; j++) { const x = q => -L + 2 * L * q / 8, bx = q => .03 * (1 - ((q - 4) / 4) ** 2), [za, ya] = perf[k], [zb, yb] = perf[k + 1], p = (q, z, y) => new V(x(q), y + (z < zp + .1 ? .012 * (1 - ((q - 4) / 4) ** 2) : 0), z - bx(q)); g.quad(p(j, za, ya), p(j, zb, yb), p(j + 1, zb, yb), p(j + 1, za, ya), k < 1 ? cor : k < 4 ? cor : m.velho ? '#3a322c' : '#2a2a2d'); }
    // saídas de ar, rádio com visor, porta-luvas
    g.lu = .25; for (const x of [.02, .2, L - .1]) { g.box(x, y0 - .075, zp + .012, .14, .06, .02, '#0d0d0e'); for (let k = -2; k < 3; k++) g.box(x, y0 - .075 + k * .011, zp + .024, .13, .003, .008, '#3b3b3e'); }
    g.box(.11, y0 - .17, zp - .002, .2, .062, .02, '#111213').box(.11, y0 - .163, zp + .009, .12, .026, .004, '#e08a2a', { g: .9 }).box(L - .22, y0 - .2, zp - .012, .36, .13, .012, '#262120').box(L - .22, y0 - .15, zp - .002, .07, .014, .012, '#8a857b'); for (const s of [-.085, .085]) g.cil([.11 + s, y0 - .172, zp], [.11 + s, y0 - .172, zp + .024], .011, .01, 10, '#77736b');
    // capelinha dos relógios
    g.lu = .1; const my = Math.max(y0 + .055, c.vy + .135), mz = zp - .06; if (!van) for (let k = 0; k < 12; k++) { const f = q => { const a = Math.PI * q / 12; return [c.px - Math.cos(a) * .185, my - .055 + Math.sin(a) * .125]; }, [x1, y1] = f(k), [x2, y2] = f(k + 1); g.quad(new V(x1, y1, mz + .07), new V(x1, y1, mz - .08), new V(x2, y2, mz - .08), new V(x2, y2, mz + .07), cor).quad(new V(x1, y1, mz - .08), new V(x1, y1, mz + .07), new V(x2, y2, mz + .07), new V(x2, y2, mz - .08), '#121213'); }
    g.box(c.px, my - .125, mz - .01, .37, .06, .15, cor);
    // haste e corpo do retrovisor
    const rx = 0, ry = this.ry = c.ym - .13, rz = this.rz = c.zv + (van ? .5 : (c.vz - c.zv) * .62); g.cil([rx, ry + .02, rz - .03], [rx, ry + .13, rz - .06], .008, .008, 6, '#111').box(rx, ry, rz - .016, .25, .068, .03, '#141414', { ry: -.16 });
    const p = g.malha(); p.material = MATC; gr.add(p);
    const q = this.q = new T.Mesh(new T.PlaneGeometry(.34, .17), new T.MeshBasicMaterial({ map: mostrador(m.ev), toneMapped: false })); q.position.set(c.px, my - .005, mz + .005); q.rotation.x = -.28; q.scale.setScalar(.98); gr.add(q);
    const ag = new T.PlaneGeometry(.0032, .062).translate(0, .024, 0), am = new T.MeshBasicMaterial({ color: '#ff4a2a', toneMapped: false }); this.ag = [-.085, .085].map(x => { const n = new T.Mesh(ag, am); n.position.set(x, -.0027, .003); q.add(n); return n; });
    // volante: aro, miolo e raios, inclinado como em carro de rua
    const v = this.v = new T.Group(), gv = new Geo(); torno(gv, [[-.013, .172], [0, .187, '#161413', .25], [.013, .172, '#1b1917', .25], [0, .158, '#161413', .25], [-.013, .172, '#161413', .25]], 40, [0, 0, 0], 1); gv.lu = .15; for (const a of [-1.75, 1.75, Math.PI]) gv.box(Math.sin(a) * .1, Math.cos(a) * .1, -.008, .034, .13, .014, '#23201e', { rz: -a, tx: .8 }); torno(gv, [[.0, .062], [.022, .054, '#23201e', .2], [.03, .03, '#2a2624', .2], [.032, 0, '#2a2624', .2]], 20, [0, 0, -.008], 1); gv.lu = .6; torno(gv, [[.022, .016], [.026, .014, '#b9b2a2', .7], [.026, 0, m.cor, .7]], 14, [0, 0, 0], 1);
    // mãos: punho fechado em volta do aro, polegar por cima
    for (const s of [-1, 1]) { const a = s * 1.32, x = Math.sin(a) * .172, y = Math.cos(a) * .172, pe = m.pele || '#8a5a3e'; gv.lu = .15; for (let k = 0; k < 4; k++) { const b = a + s * (k - 1.4) * .115, X = Math.sin(b) * .172, Yy = Math.cos(b) * .172; tubo(gv, [[X * .86, Yy * .86, .012], [X * .97, Yy * .97, .026], [X * 1.1, Yy * 1.1, .014], [X * 1.1, Yy * 1.1, -.014]], [.0105, .011, .0105, .008], 7, pe); } tubo(gv, [[x * 1.06, y - .05, .04], [x * 1.05, y - .015, .044], [x * 1.0, y + .025, .036]], [.026, .03, .024], 10, pe); tubo(gv, [[x * .98, y - .012, .04], [x * .84, y + .03, .03], [x * .8, y + .055, .016]], [.0125, .0115, .008], 7, pe); }
    { const k = gv.malha(); k.material = MATC; v.add(k); } this.eixo = new T.Group(); this.eixo.position.set(c.px, c.vy + .01, c.vz); this.eixo.rotation.x = -.42; this.eixo.add(v); gr.add(this.eixo);
    // antebraços: cada um liga o cotovelo parado à mão que acompanha o volante
    this.br = [-1, 1].map(s => { const gb = new Geo(); gb.lu = .12; tubo(gb, [[0, 0, 0], [0, .45, 0], [0, .8, 0], [0, 1, 0]], [.052, .05, .041, .031], 12, m.pele || '#8a5a3e'); tubo(gb, [[0, -.02, 0], [0, .16, 0], [0, .3, 0]], [.068, .064, .061], 12, m.roupa || m.cor2); const k = gb.malha(); k.material = MATC; gr.add(k); return { k, s, o: new V(c.px + s * .3, c.vy - .22, c.vz + .34) }; });
    // espelho: mostra a imagem de trás quando a qualidade deixa; senão, um reflexo parado do céu
    this.rt = new T.WebGLRenderTarget(384, 104, { samples: 0 }); this.rt.texture.colorSpace = T.NoColorSpace; const eg = new T.PlaneGeometry(.236, .056), uv = eg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); this.esp = new T.Mesh(eg, new T.MeshStandardMaterial({ color: '#0d0f12', roughness: .02, metalness: 1, envMapIntensity: 1.2 })); this.vivo = new T.MeshBasicMaterial({ map: this.rt.texture, toneMapped: false }); this.morto = this.esp.material; this.esp.position.set(rx, ry, rz + .002); this.esp.rotation.y = -.16; gr.add(this.esp); this.cam = new T.PerspectiveCamera(17, 3.7, 3.4, 3200);
    // fitinha
    const f = this.f = new T.Group(), gf = new Geo(); gf.lu = .1; gf.cil([0, 0, 0], [0, -.05, 0], .0012, .0012, 4, '#d8d2c4'); for (const [x, k, a] of [[-.006, m.cor2 || '#e0b13a', .07], [.006, '#2f8a6a', -.09]]) gf.box(x, -.1, 0, .009, .11, .0015, k, { rz: a }); gf.bola(0, -.05, 0, .006, .006, .006, '#d8d2c4', 1); { const k = gf.malha(); k.material = MATC; f.add(k); } f.position.set(rx, ry - .03, rz); gr.add(f); this.a = this.av = this.b = this.bv = 0; this.giro = 0; this.olho = new V(c.px, van ? c.yo + .66 : Math.min(c.yo + .6, c.ym - .185), c.z - .1); gr.traverse(o => { o.frustumCulled = false; o.userData.fixo = 1; });
  }
  passo(c, dt) {
    // o volante dá quase uma volta para cada lado; a mão acompanha até onde o braço deixa
    const al = -cl((c.dl || 0) * 3.1, -1.75, 1.75); this.giro += (al - this.giro) * (1 - Math.exp(-14 * dt)); this.v.rotation.z = this.giro; this.eixo.updateMatrix(); this.v.updateMatrix();
    for (const b of this.br) { const a = b.s * 1.36; A.set(Math.sin(a) * .178, Math.cos(a) * .178 - .02, .045).applyMatrix4(this.v.matrix).applyMatrix4(this.eixo.matrix); B.subVectors(A, b.o); const L = B.length(); b.k.position.copy(b.o); b.k.quaternion.setFromUnitVectors(Y, B.divideScalar(L)); b.k.scale.set(1, L, 1); }
    const v = Math.abs(c.vf || 0) * 3.6; this.ag[1].rotation.z = 2.2 - 4.4 * cl(v / 220, 0, 1); const r = c.m.ev ? c.in.ac * .7 : cl(c.rpm || 0, .1, 1.05) * .82 + Math.random() * .006; this.ag[0].rotation.z = 2.2 - 4.4 * r;
    const ax = cl(c.axm || 0, -14, 10), ay = cl((c.guin || 0) * (c.vf || 0), -14, 14); for (let k = 0; k < 2; k++) { const h = dt / 2; this.av += (-this.a * 90 - ay * 6.5 - this.av * 1.6) * h; this.a += this.av * h; this.bv += (-this.b * 90 - ax * 6.5 - this.bv * 1.6) * h; this.b += this.bv * h; } this.f.rotation.set(cl(this.b, -1, 1), 0, cl(-this.a, -1, 1));
  }
  // imagem de trás: metade do alcance, sem refazer sombras, um quadro sim e dois não
  reflete(rend, cena, carro, liga, n) {
    if (this.esp.material !== (liga ? this.vivo : this.morto)) this.esp.material = liga ? this.vivo : this.morto; if (!liga || n % 3) return; const k = this.cam; carro.g.updateMatrixWorld(); k.position.set(0, this.ry + .1, 1).applyMatrix4(carro.g.matrixWorld); B.set(0, this.ry - .3, 12).applyMatrix4(carro.g.matrixWorld); k.up.set(0, 1, 0); k.lookAt(B);
    const vis = carro.g.visible, sh = rend.shadowMap.autoUpdate, tm = rend.toneMapping; carro.g.visible = false; rend.shadowMap.autoUpdate = false; rend.setRenderTarget(this.rt); rend.render(cena, k); rend.setRenderTarget(null); rend.toneMapping = tm; rend.shadowMap.autoUpdate = sh; carro.g.visible = vis;
  }
  livrar() { this.g.removeFromParent(); this.g.traverse(o => { o.geometry?.dispose(); }); this.rt.dispose(); this.q.material.map.dispose(); }
}
