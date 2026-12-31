// REPORTAGEM: a equipe do Cidade no Talo na rua. Repórter e cinegrafista na calçada, furgão com antena e o helicóptero que filma a corrida de cima.
import { T, Geo, MATC, MATG, tela } from './geo.js';
import { P, PASSO, ponto } from './pista.js';
import { macio } from './miolo.js';
import { ocupa } from './ocupantes.js';
import { Helicoptero } from './helicoptero.js';
const V = T.Vector3, cl = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), W = 256, H = 144;
let gR = null, gC = null, gA = null, faixa = null;
const placa = () => faixa ||= tela(512, 128, (g, w, h) => { g.fillStyle = '#c9201c'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; g.fillRect(0, h - 16, w, 16); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '64px Anton, Impact, sans-serif'; g.fillText('CIDADE NO TALO', w / 2, 56, w - 30); });
function pecas() {
  if (gR) return;
  // repórter: blazer vermelho, microfone com cubo do programa
  { const g = new Geo(); ocupa(g, 6, { nome: 'gente2A0', camisa: '#b3201c' }); const x = -.135, y = 1.16, z = -.35; g.lu = .3; g.cil([x, y - .06, z + .02], [x + .02, y + .13, z - .01], .012, .014, 10, '#17181a'); g.lu = .6; g.box(x + .017, y + .1, z - .006, .052, .05, .052, '#c9201c').box(x + .017, y + .1, z - .006, .054, .018, .054, '#f2c230'); g.lu = .1; g.bola(x + .026, y + .165, z - .016, .026, .032, .026, '#1a1b1d', 2); gR = g.fim(); }
  // cinegrafista: câmera de ombro, com luz, parasol e bateria
  { const g = new Geo(); ocupa(g, 9, { nome: 'genteA5', camisa: '#1f2c4e' }); const x = -.17, y = 1.53, z = -.12; g.lu = .35; macio(g, x, y, z, .12, .16, .34, '#1b1c1e', .25, 14, 6); macio(g, x, y + .01, z + .22, .1, .13, .12, '#26282b', .25, 12, 5); g.lu = .5; g.cil([x, y + .01, z - .16], [x, y + .01, z - .32], .045, .055, 18, '#101112').cil([x, y + .01, z - .32], [x, y + .01, z - .37], .062, .07, 18, '#0c0c0d', 0, false); g.lu = 1; g.cil([x, y + .01, z - .3], [x, y + .01, z - .305], .05, .05, 18, '#2a3a5a'); g.lu = .4; g.box(x, y + .13, z - .06, .02, .05, .02, '#2a2c2e').box(x, y + .185, z - .09, .13, .07, .05, '#1b1c1e').box(x, y + .185, z - .118, .11, .052, .006, '#fff6e2', { g: 1.6 }).box(x + .07, y + .03, z - .02, .05, .05, .09, '#17181a').box(x - .064, y, z, .004, .05, .2, '#c9201c'); gC = g.fim(); }
  // mastro do furgão: degraus, prato e luz
  { const g = new Geo(); g.lu = .6; g.box(0, 2.13, .5, 1.3, .05, 1.9, '#8b8e90'); for (let k = 0; k < 4; k++) g.cil([.3, 2.1 + k * .72, .9], [.3, 2.86 + k * .72, .9], .07 - k * .012, .068 - k * .012, 12, k % 2 ? '#a9adaf' : '#c6c9ca'); const c = new V(.3, 5.1, .9); for (let r = 0; r < 4; r++) for (let i = 0; i < 20; i++) { const f = (q, j) => { const a = j / 20 * 6.283, R = q * .2, u = Math.cos(a) * R, v = Math.sin(a) * R, d = R * R * .42; return new V(c.x + u, c.y + v * .8 + d * .6, c.z - d + v * .6); }; g.quad(f(r, i), f(r, i + 1), f(r + 1, i + 1), f(r + 1, i), '#e8eaea'); } g.cil([.3, 5.1, .9], [.3, 5.42, .48], .012, .012, 6, '#77797c').bola(.3, 5.44, .45, .05, .05, .05, '#2a2c2e', 1); g.box(-.4, 2.3, .2, .5, .28, .5, '#d8dadb').box(-.4, 2.3, .95, .4, .24, .3, '#b9bcbe'); gA = g.fim(); }
}
export class Reportagem {
  constructor(C) {
    this.C = C; this.l = []; pecas(); const F = C.frota().car[6], ok = i => { if (i < 12 || i > P.n - 12 || !(P.rua[i] >= 1.5) || Math.abs(P.k[i]) > .01 || P.livre[i] > 1 || Math.abs(P.sl[i]) > .09) return false; for (let k = -5; k < 6; k++) if (P.vao[i + k] || P.ab[1][i + k] || P.cruza?.[1][i + k]) return false; return !C.ofis.some(o => Math.abs(o.s - i) < 12) && !C.cen.trav.some(t => Math.abs(t.i - i) < 6) && !(P.par || []).some(t => Math.abs(t.i - i) < 4 && P.ramo[t.i] < 0); };
    for (const s0 of P.aberto ? [1296, 1600, 1790, 2240] : [.27, .66, .9].map(f => P.fim * f | 0)) { let i = -1; for (let k = 0; k < 60 && i < 0; k++) { const j = s0 + (k % 2 ? 1 : -1) * (k >> 1) * 2; if (ok(j)) i = j; } if (i < 0) continue; this.poe(i, F); }
    this.cam = new T.PerspectiveCamera(20, W / H, 1, 700); this.t = 0; this.fr = 0; this.ate = 0; this.prox = 34;
  }
  poe(i, F) {
    const C = this.C, w = P.w[i] / 2, ru = P.rua[i], G = new T.Group(); C.cena.add(G); const q = ponto(i, w - ru + .15), m = new T.Mesh(F.g, MATC); m.position.set(q.x, q.y + .06, q.z); m.rotation.y = -q.a; m.rotateX(Math.atan(P.sl[i])); m.castShadow = true; if (F.v) { const e = new T.Mesh(F.v, MATG); e.renderOrder = 4; m.add(e); } const a = new T.Mesh(gA, MATC); a.castShadow = true; m.add(a); this.mat ||= new T.MeshLambertMaterial({ map: placa() }); for (const s of [-1, 1]) { const p = new T.Mesh(this.gp ||= new T.PlaneGeometry(2.1, .52), this.mat); p.position.set(s * 1.005, 1.42, .75); p.rotation.y = s * Math.PI / 2; m.add(p); } C.cena.add(m);
    const t = { m, s: i, i, lat: w - ru + .15, o: m.position.clone(), rot: m.quaternion.clone(), fora: 0, carro: 1, r2: 4.2 }; C.tralha.push(t); P.par?.push(t);
    const gente = [[gR, 2.6, w - .75, 0], [gC, 3.15, w - .7, Math.PI]].map(([g, d, l, r], k) => { const q = ponto(i + d, Math.min(l, w - .55)), o = new T.Mesh(g, MATC); o.castShadow = true; o.position.set(q.x, q.y, q.z); G.add(o); return { o, b: o.position.clone(), a: 0, q, k, rec: 0 }; }); this.l.push({ i, G, m, gente, disse: 0, x: q.x, z: q.z });
  }
  zera() { for (const e of this.l) e.disse = 0; this.t = 0; this.prox = 34; this.ate = 0; this.heli?.tira(); this.heli = null; this.vivo = 0; }
  livrar() { this.heli?.tira(); for (const e of this.l) e.G.removeFromParent(); this.rt?.dispose(); this.mat?.dispose(); this.gp?.dispose(); }
  passo(dt) {
    const C = this.C, E = C.eu, n = C.nar; this.t += dt; if (n && C.modo === 'passeio') n.t += dt;
    for (const e of this.l) {
      const d2 = (e.x - E.p.x) ** 2 + (e.z - E.p.z) ** 2; e.G.visible = d2 < 48000; if (d2 > 48000) continue; let alvo = E, m = 1e9; for (const c of C.carros) { const d = (c.p.x - e.x) ** 2 + (c.p.z - e.z) ** 2; if (d < m) { m = d; alvo = c; } }
      for (const g of e.gente) { const b = g.b, dx = alvo.p.x - b.x, dz = alvo.p.z - b.z, d = Math.hypot(dx, dz); /* a repórter fala para a câmera; quando o carro chega, os dois viram para ele */ const outro = e.gente[1 - g.k].b, quer = d < 34 ? Math.atan2(-dx, -dz) + (g.k ? 0 : .5) : Math.atan2(-(outro.x - b.x), -(outro.z - b.z)); g.a += cl(wrap(quer - g.a), -4 * dt, 4 * dt); const foge = d < 6.5 && Math.hypot(alvo.v.x, alvo.v.z) > 4 ? 1 : 0; g.rec += ((foge ? 1 : 0) - g.rec) * Math.min(1, dt * (foge ? 7 : .8)); const c = Math.cos(g.q.a), s = Math.sin(g.q.a); g.o.position.set(b.x + c * g.rec * 1.5, b.y + Math.sin(g.rec * 3.14) * .08, b.z + s * g.rec * 1.5); g.o.rotation.y = g.a + (g.k ? 0 : Math.sin(C.t * 1.3) * .06); }
      if (!e.disse && d2 < 1500 && C.estado === 'corre') { e.disse = 1; n?.diz(P.aberto || C.modo === 'passeio' ? 'solto' : 'rua', E.pos || 1, E.m?.nome || 'O carro'); }
    }
    // Falcão 7: entra depois da largada e acompanha a corrida; de tempos em tempos a imagem dele vai para o cartão da TV
    const vale = !P.aberto && !['passeio', 'tempo', 'fuga'].includes(C.modo) && C.estado === 'corre' && !C.semTV; if (vale && !this.heli && C.t > 17) { this.heli = new Helicoptero(C, matchMedia('(prefers-reduced-motion:reduce)').matches, { faixa: '#b3201c', corpo: '#f0efe9', alto: 40, frente: 24, placa: placa() }); this.heli.chega(); } if (this.heli) { if (!vale) this.heli.vai(); this.heli.passo(dt, 0, C.cen.noite || 0); }
    if (this.vivo && C.t > this.ate) this.vivo = 0; if (vale && !C.leve && this.heli?.estado === 1 && this.heli.t > 6 && C.t > this.prox && !(C.cen.escuro > .4)) { if (n?.diz('ar', E.pos || 1) === 1) { this.vivo = 1; this.ate = C.t + 7; this.prox = C.t + 44 + Math.random() * 14; } else this.prox = C.t + 3; }
  }
  // desenha a imagem do helicóptero num quadro pequeno, umas dez vezes por segundo, sem travar o jogo
  filma(rend, cena, cv) {
    if (!this.vivo || !this.heli || this.lendo) return; const n = performance.now(); if (n - this.fr < 95) return; this.fr = n; const rt = this.rt ||= new T.WebGLRenderTarget(W, H, { samples: 0 }), k = this.cam, C = this.C, E = C.eu, p = this.heli.p, o = C.carros.filter(c => c !== E && c.g.visible && c.p.distanceToSquared(E.p) < 2500).sort((a, b) => a.p.distanceToSquared(E.p) - b.p.distanceToSquared(E.p))[0]; const m = t.copy(E.p); if (o) m.lerp(o.p, .4); (this.mira ||= m.clone()).lerp(m, .5); k.position.set(p.x, p.y - 1.4, p.z); const d = k.position.distanceTo(this.mira); k.fov = cl(2 * Math.atan(9.5 / d) * 57.3, 8, 60); k.updateProjectionMatrix(); k.lookAt(this.mira.x + Math.sin(C.t * 1.9) * .25, this.mira.y + .6, this.mira.z + Math.cos(C.t * 1.4) * .25); k.updateMatrixWorld();
    const a = rend.getRenderTarget(), au = rend.shadowMap.autoUpdate, v = this.heli.g.visible; this.heli.g.visible = false; rend.shadowMap.autoUpdate = false; rend.setRenderTarget(rt); rend.clear(); rend.render(cena, k); rend.setRenderTarget(a); rend.shadowMap.autoUpdate = au; this.heli.g.visible = v;
    this.lendo = 1; const b = this.buf ||= new Uint8Array(W * H * 4); (rend.readRenderTargetPixelsAsync ? rend.readRenderTargetPixelsAsync(rt, 0, 0, W, H, b) : Promise.resolve(rend.readRenderTargetPixels(rt, 0, 0, W, H, b))).then(() => { this.lendo = 0; const g = cv.getContext('2d'), I = this.im ||= g.createImageData(W, H), D = I.data; if (!this.lut) { this.lut = new Uint8Array(256); for (let i = 0; i < 256; i++) { const x = i / 255 * .82; this.lut[i] = 255 * Math.pow(cl(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1), 1 / 2.2); } } for (let y = 0; y < H; y++) for (let x = 0, s = (H - 1 - y) * W * 4, d = y * W * 4; x < W * 4; x += 4) { D[d + x] = this.lut[b[s + x]]; D[d + x + 1] = this.lut[b[s + x + 1]]; D[d + x + 2] = this.lut[b[s + x + 2]]; D[d + x + 3] = 255; } g.putImageData(I, 0, 0); }).catch(() => { this.lendo = 0; });
  }
}
const t = new V();
