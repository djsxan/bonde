// AVARIA: carro que apanhou demais para, solta fumaça e volta remendado poucos segundos depois.
import { T } from './geo.js';
import { P } from './pista.js';
import { efeito, pancada } from './som.js';
const rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v;
export const FORA = 5; // segundos parado
export class Avaria {
  constructor(c) { this.c = c; }
  perto(p) { return p.distanceToSquared(this.c.eu.p) < 6400; }
  vestir(c) { c.casco = 100; c.destruido = 0; c.imuneT = 0; }
  // vapor e fumaça do motor: nada de bola de fogo
  vapor(c) { const C = this.c; if (!this.perto(c.p)) return; const s = Math.sin(c.yaw), k = Math.cos(c.yaw); for (let i = 0; i < 26; i++) C.pt.solta(c.p.x + s * 1.6 + rnd(-.6, .6), c.p.y + .8, c.p.z - k * 1.6 + rnd(-.6, .6), rnd(-2, 2), rnd(1.5, 5), rnd(-2, 2), rnd(.8, 1.7), .5, 2.8, .72, .72, .73, .5); pancada('lata', .8, C.ladoDe(c.p.x, c.p.z)); efeito('vapor', .7); C.povo?.susto(c.p, 18, .5); }
  quebrar(c) {
    const C = this.c; if (c.destruido > 0 || c.fim) return; c.casco = 0; c.destruido = FORA; c.furo = null; c.motor = 1; this.vapor(c); for (const k of ['capo', 'paraF', 'mala']) if (c.vida[k] > 0 && Math.random() < .5) c.soltar(k); if (c === C.eu) { C.tremor = Math.max(C.tremor, .8); C.ui.aviso('O motor morreu'); }
  }
  esperar(c, dt) {
    const C = this.c; c.destruido -= dt; if (this.perto(c.p) && Math.random() < .45) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), e = Math.random() < .4 ? .2 : .66; C.pt.solta(c.p.x + s * 1.6 + rnd(-.3, .3), c.p.y + 1, c.p.z - k * 1.6 + rnd(-.3, .3), rnd(-.5, .5), rnd(1.6, 3), rnd(-.5, .5), 1.7, .5, 3, e, e, e, .45); }
    if (c.solto3) c.passo(dt); else c.v.multiplyScalar(Math.exp(-3 * dt)), c.p.addScaledVector(c.v, dt), c.vf *= Math.exp(-3 * dt);
    if (c.destruido <= 0) { c.destruido = 0; c.consertar(99); c.casco = 100; let i = c.l.r < 0 ? c.l.i : c.l.e; while (P.vao[i]) i++; c.largar(Math.min(i, P.n - 6), 0, 12); c.imuneT = 3; if (c === C.eu) C.ui.aviso('Carro remendado, bora!'); }
  }
  passo(dt) { for (const c of this.c.carros) if (c.imuneT > 0) c.imuneT -= dt; }
}
