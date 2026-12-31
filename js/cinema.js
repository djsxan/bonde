// CINEMA: a apresentação antes da contagem e a linha de chegada filmada da beira da pista.
// Tudo curto e dá para pular. Durante a corrida a câmera continua sempre sua.
import { T } from './geo.js';
import { P, ponto } from './pista.js';
import { andarAtor } from './real.js';
import { corpoPiloto } from './elenco.js';
import { FALAS } from './provoca.js';
const V = T.Vector3, cl = (v, a, b) => v < a ? a : v > b ? b : v, suave = u => u * u * (3 - 2 * u), a1 = new V(), a2 = new V(), um = l => l[Math.random() * l.length | 0];
const noCarro = (c, x, y, z, o) => { const S = Math.sin(c.yaw), K = Math.cos(c.yaw); return o.set(c.p.x + K * x - S * z, c.p.y + y, c.p.z + S * x + K * z); };
const naPista = (s, lat, y, o) => { const q = ponto(cl(s, 0, P.n - 2), lat); return o.set(q.x, q.y + y, q.z); };
// lado livre e altura segura: nenhuma câmera entra no chão
const lente = (cam, pos, olho, fov, near = .2) => { cam.up.set(0, 1, 0); cam.position.copy(pos); cam.fov = cam.aspect < 1 ? Math.min(78, fov * 1.55) : fov; cam.near = near; cam.updateProjectionMatrix(); cam.lookAt(olho); };
// quem dirige, do lado de fora do carro. jeito: o que o corpo faz enquanto espera
const JEITO = ['calmo', 'soco', 'aceno', 'chama'];
const vai = (t, a, b) => suave(cl((t - a) / .28, 0, 1)) * (1 - suave(cl((t - b) / .35, 0, 1)));
export function gesto(u, o, jeito, t, y0 = 0) {
  u.amp.value = 0; let ab = .02 + Math.sin(t * 1.3) * .02, y = 0, x = 0, p = t % 3.4;
  // parado, e de vez em quando um gesto só
  if (jeito === 'soco') { const k = vai(p, .9, 1.5); ab += k * 1.75; y = k * .04; }
  if (jeito === 'aceno') { const k = vai(p, .7, 2); ab += k * (1.92 + Math.sin(t * 9) * .15); }
  if (jeito === 'chama') { const k = vai(p, .8, 2.1); ab += k * (.42 + Math.max(0, Math.sin(t * 8)) * .16); x = -k * .05; }
  if (jeito === 'palma') ab = .2 + Math.abs(Math.sin(t * 8)) * .16;
  if (jeito === 'festa') { ab = 1.75 + Math.sin(t * 5) * .35; y = Math.abs(Math.sin(t * 5)) * .09; }
  if (jeito === 'bronca') { const k = t % 2.6; ab = k < .35 ? k * 3.4 : k < .6 ? 1.2 - (k - .35) * 4.8 : 0; x = k < .7 ? -.06 : .1; }
  if (jeito === 'cabisbaixo') { ab = .05; x = .13; }
  u.ab.value = ab; o.position.y = y0 + y; o.rotation.x = x;
}
export function pilotoFora(C, c, k) {
  if (!C.povo) return null; const [m, u, d] = andarAtor(C.povo.g.mat, 1), gm = corpoPiloto(c.m), o = new T.Mesh(gm, m);
  o.customDepthMaterial = d; o.castShadow = o.receiveShadow = true; if (!gm.boundingSphere) { gm.computeBoundingSphere(); gm.boundingSphere.radius += .5; } u.sem.value = gm.userData.sem; return { o, u, livra() { o.removeFromParent(); m.dispose(); d.dispose(); } };
}
const LAR = { publico: 2.7, rival: 2.3, meu: 2.6 };
export class Largada {
  // fala: função que escreve a legenda
  constructor(C, legenda) {
    this.C = C; this.leg = legenda; this.t = 0; this.k = -1; this.gente = []; const eu = C.eu, w = P.w[10] / 2;
    const riv = C.carros.filter(c => c !== eu), pr = C.op?.rival && riv.find(c => c.nome === C.op.rival), br = riv.slice().sort((a, b) => (b.raiva || 0) - (a.raiva || 0))[0], esc = [pr || (br?.raiva > .3 ? br : riv[0])]; const o2 = riv.find(c => c !== esc[0]); if (o2 && !C.leve) esc.push(o2);
    C.carros.forEach((c, k) => { const q = pilotoFora(C, c, k); if (!q) return; const sg = c.l.lat > 0 ? -1 : 1; c.partes.piloto && (c.partes.piloto.visible = false); noCarro(c, sg * 1.32, 0, -.25, q.o.position); const l = ponto(Math.max(1, c.l.s ?? 8), (c.l.lat || 0) + sg * 1.32); q.y = l.y; q.o.position.y = l.y; q.x = q.o.position.x; q.z = q.o.position.z; q.at = Math.random() * .35; q.o.rotation.y = -c.yaw - sg * .55; q.c = c; q.sg = sg; q.j = c === eu ? 'calmo' : c.raiva > .3 ? 'chama' : JEITO[1 + k % 3]; C.cena.add(q.o); this.gente.push(q); });
    this.cenas = [['publico', null], ...esc.filter(Boolean).map(c => ['rival', c]), ['meu', eu]]; this.lado = w > 4 ? 1 : -1; C.torcida = 1;
  }
  get fim() { return this.k >= this.cenas.length; }
  passo(dt) {
    this.t += dt; const C = this.C; C.torcida = 1; this.tt = (this.tt || 0) + dt; if (this.k < 0 || this.t > LAR[this.cenas[this.k][0]]) { this.k++; this.t = 0; if (this.fim) return false; const [n, c] = this.cenas[this.k]; this.leg(n === 'publico' ? [P.pista.nome, P.pista.sub || ''] : n === 'meu' ? ['Você', c.m.nome] : [c.nomeReal || c.nome, C.op?.camp && FALAS[c.nome]?.larga ? `“${um(FALAS[c.nome].larga)}”` : c.raiva > .3 ? 'Não esqueceu de você' : c.m.nome]); }
    for (const q of this.gente) this.k ? gesto(q.u, q.o, q.j, this.t, q.y) : this.chega(q); const [n, c] = this.cenas[this.k]; for (const o of C.carros) if (!o.m.ev) o.rpm = o === c && n === 'rival' ? .2 + .55 * Math.max(0, Math.sin(this.t * 4.6)) ** 2 : .14; return true;
  }
  // enquanto a câmera mostra o público, cada um vem andando até a porta do seu carro
  chega(q) { const D = 3.4, f = cl((this.t - q.at) / 2.1, 0, 1), an = f < 1 ? 1 : 0, c = q.c, S = Math.sin(c.yaw), K = Math.cos(c.yaw), r = D * (1 - f); q.o.position.set(q.x + S * r, q.y, q.z - K * r); q.o.rotation.x = 0; const v = suave(cl((f - .82) / .18, 0, 1)); q.o.rotation.y = -c.yaw + Math.PI * (1 - v) * q.sg - q.sg * .55 * v; q.u.ab.value = 0; q.u.amp.value = f > 0 && an ? .85 * Math.min(1, (1 - f) * 6 + .15) : 0; q.u.fase.value = f * D * 3.6; }
  camera(cam, calmo) {
    if (this.k < 0 || this.fim) return; const [n, c] = this.cenas[this.k], u = suave(calmo ? .5 : cl(this.t / LAR[n], 0, 1)), w = P.w[12] / 2;
    if (n === 'publico') { const L = -1, l = Math.max(1.2, w - Math.max(1.1, P.rua[14] || 0)); naPista(17.5 - u * 2.6, L * l, 1.55 + u * .5, a1); naPista(7.5, .6 - L * 1.4, 1.1, a2); lente(cam, a1, a2, 46); return; }
    const g = this.gente.find(q => q.c === c), sg = g?.sg || 1;
    if (n === 'rival') { noCarro(c, sg * (2.5 + .55 * u), 1.32 - .12 * u, -3.9 + 1.0 * u, a1); noCarro(c, sg * .72, .98, -.15, a2); lente(cam, a1, a2, 38); return; }
    const an = .55 + u * 2.05, r = 5.4 + Math.sin(u * Math.PI) * .2; noCarro(c, sg * Math.sin(an) * r * .72, 1.05 + u * .85, -Math.cos(an) * r, a1); noCarro(c, sg * .2, .85, 0, a2); lente(cam, a1, a2, 44);
  }
  livrar() { for (const q of this.gente) { if (q.c.partes.piloto) q.c.partes.piloto.visible = true; q.livra(); } this.gente = []; this.C.torcida = Math.min(this.C.torcida || 0, .8); this.leg(null); }
}
// a chegada: primeiro da calçada, em câmera lenta; depois de frente, com quem vem atrás no fundo
export class Chegada {
  constructor(C, rede) {
    this.C = C; this.t = 0; this.rede = rede; const c = C.eu, i = this.i = Math.min(P.n - 8, P.fim + 5); this.L = (c.l.lat || 0) > 0 ? -1 : 1; const w = P.w[i] / 2; this.pos = naPista(i, this.L * Math.max(1.6, P.rua[i] >= 2 ? w - P.rua[i] - .4 : w - .8), 1.15, new V()); C.torcida = 1; this.vivo = 1;
  }
  // quanto o tempo corre
  get ritmo() { return this.rede || this.t > 1.35 ? 1 : .32 + .68 * suave(cl((this.t - .75) / .6, 0, 1)); }
  passo(dt) { this.t += dt; if (this.t > 3) this.vivo = 0; return this.vivo; }
  camera(cam, calmo) {
    const c = this.C.eu; if (c.solto3 || c.caiu) return false;
    if (this.t < 1.45) { a2.set(c.p.x, c.p.y + .7, c.p.z); lente(cam, this.pos, a2, calmo ? 50 : 52 - 10 * cl(this.t / 1.4, 0, 1)); return true; }
    const u = suave(cl((this.t - 1.45) / 1.5, 0, 1)), z = -5.2 - u * 1.6; noCarro(c, this.L * (1.9 - u * .7), .95 + u * .5, z, a1); const s = Math.min(P.n - 3, c.l.s + 2), q = ponto(s, cl(c.l.lat || 0, -P.w[s | 0] / 2 + .6, P.w[s | 0] / 2 - .6)); a1.y = Math.max(a1.y, q.y + .5); noCarro(c, 0, .85, .6, a2); lente(cam, a1, a2, 44); return true;
  }
}
