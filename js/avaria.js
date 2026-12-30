// AVARIA: carro que apanhou demais para, solta fumaça e volta remendado poucos segundos depois.
import { T } from './geo.js';
import { P, local } from './pista.js';
import { efeito, pancada } from './som.js';
const EY = new T.Vector3(0, 1, 0), rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v;
export const FORA = 3.5, REPARO = 2.6; // segundos parado: motor morto e remendo pedido pelo piloto
export class Avaria {
  constructor(c) { this.c = c; }
  perto(p) { return p.distanceToSquared(this.c.eu.p) < 6400; }
  vestir(c) { c.casco = 100; c.destruido = 0; c.imuneT = 0; }
  // vapor e fumaça do motor: nada de bola de fogo
  vapor(c) { const C = this.c; if (!this.perto(c.p)) return; const s = Math.sin(c.yaw), k = Math.cos(c.yaw); for (let i = 0; i < 26; i++) C.pt.solta(c.p.x + s * 1.6 + rnd(-.6, .6), c.p.y + .8, c.p.z - k * 1.6 + rnd(-.6, .6), rnd(-2, 2), rnd(1.5, 5), rnd(-2, 2), rnd(.8, 1.7), .5, 2.8, .72, .72, .73, .5); pancada('lata', .8, C.ladoDe(c.p.x, c.p.z)); efeito('vapor', .7); C.povo?.susto(c.p, 18, .5); }
  quebrar(c) {
    const C = this.c; if (c.destruido > 0 || c.fim) return; c.casco = 0; c.destruido = FORA; c.furo = null; c.motor = 1; this.vapor(c); for (const k of ['capo', 'paraF', 'mala']) if (c.vida[k] > 0 && Math.random() < .5) c.soltar(k); if (c === C.eu) { C.tremor = Math.max(C.tremor, .8); C.ui.aviso('O motor morreu'); }
  }
  // remendo na hora: encosta, a galera ajeita e volta. Custa poucos segundos e serve em qualquer ponto da rua
  remendar(c) { const C = this.c; if (c.destruido > 0 || c.fim || c.fora || c.caiu || c.solto3 || C.estado !== 'corre' || !(c.ruim || c.casco < 70 || c.pecas < 8)) return false; c.destruido = REPARO; c.reparo = 1; if (this.perto(c.p)) efeito('oficina'); if (c === C.eu) C.ui.aviso('Remendando na rua…'); return true; }
  esperar(c, dt) {
    const C = this.c; c.destruido -= dt; if (c.reparo && !c.solto3) { /* conserta onde parou: só alinha com a rua, sem andar de lado */ const a = c.l.a; c.yaw += Math.atan2(Math.sin(a - c.yaw), Math.cos(a - c.yaw)) * Math.min(1, dt * 4); c.q.setFromAxisAngle(EY, -c.yaw); } if (this.perto(c.p) && Math.random() < .45) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), e = Math.random() < .4 ? .2 : .66; C.pt.solta(c.p.x + s * 1.6 + rnd(-.3, .3), c.p.y + 1, c.p.z - k * 1.6 + rnd(-.3, .3), rnd(-.5, .5), rnd(1.6, 3), rnd(-.5, .5), 1.7, .5, 3, e, e, e, .45); }
    if (c.solto3) c.passo(dt); else { const k = Math.exp(-(c.reparo ? 7 : 3) * dt); c.v.multiplyScalar(k); c.vf *= k; c.p.addScaledVector(c.v, dt); /* não deixa a sobra de velocidade levar o carro para cima da calçada */ const l = local(c.p.x, c.p.z, c.l.i, c.l, 4, 4), m = l.w / 2 - (P.rua[l.i] || 0) * .6 - 1; if (c.chao && Math.abs(l.lat) > m && c.v.lengthSq() > .04) { c.v.set(0, 0, 0); c.vf = 0; } }
    if (c.destruido <= 0) { c.destruido = 0; const rp = c.reparo; c.reparo = 0; c.consertar(99); c.casco = 100; let i = c.l.i; while (P.vao[i]) i++; if (c.l.r < 0) i = Math.min(i, P.n - 6); c.largar(i, rp ? cl(c.l.lat, -(P.w[i] / 2 - (P.rua[i] || 0) - 1.6), P.w[i] / 2 - (P.rua[i] || 0) - 1.6) : 0, rp ? 9 : 14); c.imuneT = 3; if (c === C.eu) C.ui.aviso('Carro inteiro de novo, bora!'); }
  }
  passo(dt) {
    const C = this.c; for (const c of C.carros) { if (c.imuneT > 0) c.imuneT -= dt; if (c.rem || c.destruido > 0) continue; /* o motor esfria e a direção assenta sozinhos, se parar de bater */ if (c.motor > .2) c.motor = Math.max(.2, c.motor - dt * .02); if (c.puxa) c.puxa *= Math.exp(-dt * .04);
      c.tRuim = c.ruim ? (c.tRuim || 0) + dt : 0; if (c.ia && c.tRuim > 9 && !(c.pensaR > C.t)) { c.pensaR = C.t + 4; if (Math.random() < .5 && !C.ofis.some(o => o.s > c.l.s && o.s - c.l.s < 120)) this.remendar(c); }
      if (c === C.eu && !c.ia && c.tRuim > 1.2 && !(c.avR > C.t)) { c.avR = C.t + 14; C.ui.aviso(document.body.classList.contains('toque') ? 'Carro ruim: toque na chave para consertar' : 'Carro ruim: aperte T para consertar'); } }
  }
}
