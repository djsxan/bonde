// LARGADA E CHEGADA: gente atrás da grade, paredão de caixa de som, varal de lâmpada e, no fim, o pódio com os carros do jeito que chegaram.
import { T, Geo } from './geo.js';
import { P, ponto } from './pista.js';
import { pilotoFora, gesto } from './cinema.js';
const V = T.Vector3, ROUPA = ['#a8493c', '#c9a452', '#4f7f7c', '#e2ddd0', '#5d5478', '#8f8a84', '#d8d2c2', '#3d5a78', '#b5553f', '#2f3338', '#7f9a6a', '#c98f9a'];
const h = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
// onde o público fica: na calçada quando tem calçada, em cima de um tablado quando a rua é estreita
const faixas = () => [[1, 17, 0], [P.fim - 15, Math.min(P.n - 6, P.fim + 17), 1]];
const lugar = (i, L) => { const w = P.w[i] / 2, r = P.rua[i]; return r >= 2 ? { g: w - r + .42, a: w - r + .95, b: w - .35, y: .12, t: 0 } : { g: w + .35, a: w + .95, b: w + 3.1, y: .55, t: 1 }; };
const cabe = (i, livre, L, d) => { if (P.vao[i] || P.livre[i] > 2 || P.ramos.some(r => i > r.de - 3 && i < r.de + 6 || i > r.ate - 6 && i < r.ate + 3)) return false; if (P.rua[i] >= 2) return true; const q = ponto(i, L * (P.w[i] / 2 + d)); return livre(q.x, q.z, .3); };
export function plateia({ add, livre, naTrav, leve }) {
  let n = 0; for (const [a, b, fim] of faixas()) for (let i = Math.max(1, a); i < b; i++) for (const L of [-1, 1]) {
    if (!cabe(i, livre, L, 2)) continue; const o = lugar(i, L), ry = -P.a[i] - L * Math.PI / 2, q = ponto(i, L * o.g); if (naTrav(q.x, q.z, .5)) continue;
    add('gradil', i, q.x, q.y + (o.t ? .02 : .1), q.z, 1.04, 1, 1, ry);
    const N = leve ? 3 : fim ? 9 : 7; for (let k = 0; k < N; k++) { n++; const u = h(n), s = i + (k + u * .8) / N - .5, l = o.a + (k % 2 ? .75 : 0) + h(n + .3) * .45; if (l > o.b) continue; const p = ponto(s, L * l); if (naTrav(p.x, p.z, .5)) continue; /* escala x abaixo de 0,99 faz vibrar */ add('gente', i + k % 3, p.x, p.y + o.y - (o.t ? .02 : 0), p.z, h(n + .6) < (fim ? .62 : .45) ? .98 : 1, .92 + h(n + .1) * .15, 1, ry + (h(n + .2) - .5) * .7, ROUPA[h(n + .4) * 12 | 0]); }
  }
}
export function chegada({ bl, somb, livre, leve, lumes }) {
  // tablado de compensado sob o público das ruas sem calçada
  for (const [a, b] of faixas()) { const g = new Geo(); let n = 0; for (let i = Math.max(1, a); i < b; i++) for (const L of [-1, 1]) { if (P.rua[i] >= 2 || !cabe(i, livre, L, 2)) continue; const q = ponto(i, L * (P.w[i] / 2 + 2)); g.box(q.x, q.y - .05, q.z, 2.6, 1.15, 4.1, ['#8a6f4c', '#7f6646', '#937853'][i % 3], { ry: -q.a }); n++; } if (n) bl(Math.max(a, 1)).add(somb(g.malha())); }
  // paredão: caixa preta de madeira, falante de cone escuro, corneta e tweeter
  const cx = new Geo(), bra = new Geo(), w0 = P.fim; for (const [d, L] of leve ? [[4, -1], [4, 1]] : [[-9, -1], [-9, 1], [6, -1], [6, 1]]) { const i = w0 + d, q = ponto(i, L * (P.w[i] / 2 + 1.7 + (P.rua[i] >= 2 ? 0 : 2.6))); if (!livre(q.x, q.z, .6) || P.vao[i] || P.livre[i] > 2) continue; const A = -q.a - L * Math.PI / 2, c = Math.cos(A), s = Math.sin(A), y0 = q.y + .1, at = (x, y, z) => [q.x + x * c + z * s, y0 + y, q.z - x * s + z * c];
    cx.box(...at(0, .1, 0), 6.6, .5, 2, '#4c3a28', { ry: A }); for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { const X = x * 1.56 - 2.34, Y = 1.12 + y * 1.5; cx.box(...at(X, Y, 0), 1.52, 1.46, 1.5, ['#17181a', '#1c1d1f', '#141416'][(x + y) % 3], { ry: A }); if (y < 2) { cx.cil(at(X, Y, .75), at(X, Y, .8), .66, .64, 20, '#3a3c3e').cil(at(X, Y, .8), at(X, Y, .62), .57, .2, 20, '#0c0c0d').bola(...at(X, Y, .68), .17, .17, .1, '#46484a', 1); } else { cx.box(...at(X, Y - .3, .76), 1.2, .5, .05, '#0a0a0b', { ry: A }).box(...at(X, Y - .3, .8), 1.05, .06, .08, '#5b5e60', { ry: A }); for (const t of [-.4, 0, .4]) cx.cil(at(X + t, Y + .35, .75), at(X + t, Y + .35, .82), .13, .11, 10, '#5b5e60'); } }
    for (let x = -3; x <= 3; x += .5) bra.box(...at(x, 5.02, .7), .3, .06, .06, '#ffffff', { ry: A }); for (const x of [-3.3, 3.3]) cx.cil(at(x, 0, -.6), at(x, 6.2, -.6), .06, .06, 8, '#8b8f92'); cx.cil(at(-3.3, 6.1, -.6), at(3.3, 6.1, -.6), .06, .06, 8, '#8b8f92'); for (const x of [-2.4, -.8, .8, 2.4]) { cx.cil(at(x, 6.05, -.6), at(x, 5.75, -.3), .14, .2, 10, '#1b1c1d'); bra.bola(...at(x, 5.73, -.27), .16, .16, .1, '#ffffff', 1); } }
  // varal de lâmpada de um lado ao outro da rua, depois da linha
  const fio = [], lam = new Geo(); for (let i = P.fim + 2; i < Math.min(P.n - 5, P.fim + 18); i += 3) { if (P.vao[i]) continue; const w = P.w[i] / 2 + .3; for (const L of [-1, 1]) { const b = ponto(i, L * w); cx.cil([b.x, b.y - .5, b.z], [b.x, b.y + 6.6, b.z], .06, .05, 6, '#6e5a42'); } let an = null; for (let k = 0; k <= 16; k++) { const u = k / 16 * 2 - 1, p = ponto(i, u * w), y = p.y + 5.5 + u * u * 1.05, v = new V(p.x, y, p.z); if (an) fio.push(an, v); an = v; if (k && k < 16) lam.bola(p.x, y - .12, p.z, .075, .095, .075, '#ffffff', 1); } }
  const B = bl(P.fim); if (cx.p.length) B.add(somb(cx.malha())); if (fio.length) B.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(fio), new T.LineBasicMaterial({ color: '#15110e' })));
  if (lam.p.length) { const m = new T.MeshBasicMaterial({ color: '#ffd59a' }); B.add(new T.Mesh(lam.malha().geometry, m)); lumes.push([m, 1.5]); } if (bra.p.length) { const m = new T.MeshBasicMaterial({ color: '#fff0d4' }); B.add(new T.Mesh(bra.malha().geometry, m)); lumes.push([m, 1.5]); }
}
// PÓDIO: três degraus de estrutura metálica no meio da rua. Só o desenho dos carros muda de lugar; a corrida segue rodando por baixo.
const ALT = [1.05, .62, .3], ORD = [0, -1, 1];
const pano = (nome, tex) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#14181c'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 1024, 12); g.fillRect(0, 244, 1024, 12); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '118px Bungee, Impact, sans-serif'; g.fillText('BONDE', 512, 98); let f = 46; g.fillStyle = '#f2ece0'; do g.font = `${f--}px Bungee, Impact, sans-serif`; while (g.measureText(nome).width > 940); g.fillText(nome, 512, 194); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
export class Podio {
  constructor(C, nome) {
    this.C = C; this.t = 0; const i = this.i = Math.min(P.n - 12, P.fim + 10), q = this.q = ponto(i), W = P.w[i] - (P.rua[i] >= 1.5 ? P.rua[i] * 2 : 0) - .6, b = this.b = Math.min(3.9, W / 3), g = new Geo(), G = this.G = new T.Group(), luz = new Geo();
    for (let k = 0; k < 3; k++) { const x = ORD[k] * b, a = ALT[k]; g.box(x, a - .04, 0, b - .06, .08, 5.6, '#54432f').box(x, a / 2 - .05, 2.76, b - .1, a - .06, .06, k ? '#23272a' : '#2b2f32'); for (const s of [-1, 1]) for (const z of [-2.6, 0, 2.6]) g.cil([x + s * (b / 2 - .12), -.3, z], [x + s * (b / 2 - .12), a, z], .045, .045, 7, '#9a9ea0'); for (let z = -2.4; z < 2.6; z += 1.2) g.box(x, a + .004, z, b - .1, .012, .05, '#3d3022'); g.box(x, a + .012, 2.7, b - .06, .03, .12, ['#e0b02c', '#b9bec2', '#b0713a'][k]); const n = [1, 2, 3][k]; /* número do degrau */ const nx = document.createElement('canvas'); nx.width = nx.height = 128; const c = nx.getContext('2d'); c.fillStyle = ['#ffd23a', '#d5dade', '#d08a4c'][k]; c.font = '104px Bungee, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 64, 70); const m = new T.Mesh(new T.PlaneGeometry(Math.min(a * .82, .8), Math.min(a * .82, .8)), new T.MeshBasicMaterial({ map: new T.CanvasTexture(nx), transparent: true, color: '#cfcfcf' })); m.position.set(x, a / 2 - .04, 2.8); G.add(m); }
    // estrutura de trás com o pano e os refletores
    const w = b * 1.5 + .2, H = 6.2; for (const s of [-1, 1]) { for (const [dx, dz] of [[0, 0], [.4, 0], [0, .4], [.4, .4]]) g.cil([s * (w + dx), -.3, -3.3 - dz], [s * (w + dx), H, -3.3 - dz], .035, .035, 6, '#9a9ea0'); for (let y = 0; y < H - .5; y += .6) g.cil([s * w, y, -3.3], [s * (w + .4), y + .6, -3.3], .02, .02, 5, '#9a9ea0'); } for (const y of [H - .4, H]) for (const z of [-3.3, -3.7]) g.cil([-w - .4, y, z], [w + .4, y, z], .035, .035, 6, '#9a9ea0'); for (let x = -w; x < w; x += .6) g.cil([x, H - .4, -3.3], [x + .3, H, -3.3], .02, .02, 5, '#9a9ea0').cil([x + .3, H, -3.3], [x + .6, H - .4, -3.3], .02, .02, 5, '#9a9ea0');
    for (const x of [-.8, -.45, 0, .45, .8]) { g.cil([x * w, H - .3, -3.2], [x * w, H - .55, -2.85], .13, .19, 12, '#1b1c1d'); luz.bola(x * w, H - .56, -2.83, .16, .16, .1, '#ffffff', 1); }
    const m = g.malha(); m.castShadow = m.receiveShadow = true; G.add(m, new T.Mesh(luz.malha().geometry, new T.MeshBasicMaterial({ color: new T.Color('#ffe9c8').multiplyScalar(2.2) }))); const p = new T.Mesh(new T.PlaneGeometry(w * 2 - .1, w * .5), new T.MeshBasicMaterial({ map: pano(nome), color: '#b9b9b9', side: T.DoubleSide })); p.position.set(0, H - .55 - w * .25, -3.42); G.add(p);
    // quem dirigiu fica do lado do carro
    // os três do pódio ficam ao lado do carro; os outros batem palma embaixo
    this.gente = C.carros.map((c, k) => { const q = pilotoFora(C, c, k); if (q) { q.c = c; q.o.rotation.y = Math.PI; q.o.visible = false; G.add(q.o); } return q; }).filter(Boolean);
    // o chão pode ser inclinado: a base acompanha a rua
    G.position.set(q.x, q.y + .02, q.z); G.rotation.set(0, -q.a, 0); G.updateMatrixWorld(true); C.cena.add(G); this.dir = new V(Math.sin(q.a), 0, -Math.cos(q.a)); this.lado = new V(Math.cos(q.a), 0, Math.sin(q.a)); this.qq = new T.Quaternion(); this.e = new T.Euler(0, 0, 0, 'YXZ');
  }
  // quem já terminou e em que degrau
  prontos() { return this.C.ord.slice(0, 3).filter(c => c.fim); }
  get cheio() { const n = Math.min(3, this.C.carros.length); return this.C.ord.slice(0, n).every(c => c.fim); }
  // depois que a corrida desenhou tudo, põe os três no lugar e tira o resto da frente
  veste(dt) {
    this.t += dt; const C = this.C, tp = this.prontos(); for (const c of C.carros) c.g.visible = false; for (const o of C.traf) if (Math.abs(o.s - this.i) < 40) o.m.visible = false;
    tp.forEach((c, k) => { c.g.visible = true; if (c.facho) c.facho.visible = false; const an = [.0, .16, -.16][k]; c.g.position.set(ORD[k] * this.b - .28, ALT[k], -.35).applyMatrix4(this.G.matrixWorld); c.g.quaternion.setFromEuler(this.e.set(0, -this.q.a + Math.PI + an, 0)); });
    let fora = 0; for (const q of this.gente) { const k = tp.indexOf(q.c), eu = q.c === C.eu; if (k >= 0) { q.o.visible = true; q.o.position.set(ORD[k] * this.b + (this.b / 2 - .42), ALT[k], 1.9); q.o.rotation.y = Math.PI; const j = k === 0 ? 'festa' : !eu && (q.c.raiva > .3 || q.c.nome === C.op?.rival && C.eu.pos < q.c.pos) ? 'bronca' : k === 1 ? 'aceno' : 'palma'; gesto(q.u, q.o, j, this.t + k * 1.1, ALT[k]); } else if (q.c.fim) { const n = fora++, L = n % 2 ? 1 : -1; q.o.visible = true; q.o.position.set(L * (this.b * 1.5 + .75 + (n >> 1) * .7), 0, 2.2 - (n >> 1) * .8); q.o.rotation.y = Math.PI + L * .5; gesto(q.u, q.o, q.c.raiva > .45 || eu ? 'cabisbaixo' : 'palma', this.t + n); } else q.o.visible = false; }
  }
  // câmera: passa rente ao primeiro e abre para os três
  camera(cam, calmo) {
    // antes do plano aberto, o terceiro, o segundo e o vencedor de perto
    const np = this.prontos().length, T1 = 1.5; if (!calmo && np > 2) this.perto ??= this.t; const tp = this.perto === undefined ? 9 : this.t - this.perto;
    if (tp < T1 * 3) { const k = 2 - (tp / T1 | 0), f = tp % T1 / T1, q = this.q, X = ORD[k] * this.b, r = cam.aspect < 1, D = (r ? 8.6 : 6.2) - f * .5, x = X + 1.5 + f * .5, y = ALT[k] + 1.25; cam.position.set(q.x - this.dir.x * D + this.lado.x * x, q.y + y, q.z - this.dir.z * D + this.lado.z * x); cam.fov = r ? 58 : 40; cam.near = .25; cam.updateProjectionMatrix(); const lx = X + (r ? .7 : .45); cam.lookAt(q.x + this.lado.x * lx, q.y + ALT[k] + (r ? .3 : .75), q.z + this.lado.z * lx); return; }
    this.largo(cam); }
  largo(cam) { const t = this.perto === undefined ? this.t : this.t - this.perto - 4.5 + .6, r = cam.aspect < 1, e = 1 - Math.exp(-t * .75), D = (r ? 16.5 : 10.5) - (1 - e) * (r ? 5 : 4.4), X = -5.2 * (1 - e) + Math.sin(t * .22) * 1.5 * e, Y = 1.35 + e * 1.15, q = this.q; cam.position.set(q.x - this.dir.x * (D + 2.2) + this.lado.x * X, q.y + Y, q.z - this.dir.z * (D + 2.2) + this.lado.z * X); cam.fov = r ? 68 : 42; cam.near = .25; cam.updateProjectionMatrix(); cam.lookAt(q.x, q.y + (r ? 2.2 : 1.75) + (1 - e) * .1, q.z); }
  luz(s, noite) { const q = this.q; s.position.set(q.x - this.dir.x * 11 - this.lado.x * 5, q.y + 6.5, q.z - this.dir.z * 11 - this.lado.z * 5); s.target.position.set(q.x, q.y + 1, q.z); s.intensity = 150 * noite; }
  livrar() { for (const c of this.C.carros) if (c.facho) c.facho.visible = true; this.C.cena.remove(this.G); this.G.traverse(m => { if (!this.gente.some(g => g.o === m)) m.geometry?.dispose(); if (m.material?.map) { m.material.map.dispose(); m.material.dispose(); } }); this.gente.forEach(g => g.livra()); }
}
