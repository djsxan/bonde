// PRIMEIRA CORRIDA: uma dica de cada vez, no lugar dos avisos, sem parar o jogo nem tampar a rua.
// A dica só some quando a pessoa faz; se o momento não chega (curva, reta), ela espera calada.
import { P } from './pista.js';
const curvaEm = s => { let m = 0; for (let k = 4; k < 26; k++) m = Math.max(m, Math.abs(P.k[Math.min(P.n - 2, (s | 0) + k)] || 0)); return m; };
const T3 = (c, t, g) => ({ tecla: c, toque: t, controle: g });
export const PASSOS = [
  { id: 'anda', txt: T3('Segure W para acelerar. A e D viram.', 'Segure o pedal da direita. Arraste o polegar esquerdo para virar.', 'RT acelera, a alavanca esquerda vira.'), quando: () => 1, feito: (c, m) => c.vf > 14, max: 30 },
  { id: 'freia', txt: T3('Vem curva: freie antes, com S.', 'Vem curva: solte o acelerador e pise no freio antes.', 'Vem curva: freie antes, com LT.'), quando: (c, m) => c.vf > 12 && (curvaEm(c.l.e) > .009 || m.espera > 14), feito: (c, m, dt) => (m.a += c.in.fr > .25 && c.vf > 5 ? dt : 0) > .35, max: 26 },
  { id: 'desliza', txt: T3('Curva fechada: vire e dê um toque no Espaço. O carro desliza.', 'Curva fechada: vire e dê um toque no freio de mão. O carro desliza.', 'Curva fechada: vire e dê um toque no A. O carro desliza.'), quando: (c, m) => c.vf > 13 && (curvaEm(c.l.e) > .014 || m.espera > 22), feito: (c, m, dt) => (m.a += c.der ? dt : 0) > .45, max: 30 },
  { id: 'nitro', txt: T3('Rua reta: segure Shift para o nitro.', 'Rua reta: escorregue o dedo do acelerador para cima. É o nitro.', 'Rua reta: segure B para o nitro.'), quando: (c, m) => c.vf > 12 && !c.der && (curvaEm(c.l.e) < .006 || m.espera > 14), entra: c => { c.nitro = Math.max(c.nitro, .6); }, feito: (c, m, dt) => (m.a += c.turbo ? dt : 0) > .5, max: 26 },
  { id: 'conserta', txt: T3('Bateu e o carro ficou ruim? Aperte T. Ele para uns 3 segundos e volta inteiro.', 'Bateu e o carro ficou ruim? Toque na chave. Ele para uns 3 segundos e volta inteiro.', 'Bateu e o carro ficou ruim? Aperte X. Ele para uns 3 segundos e volta inteiro.'), quando: (c, m) => c.ruim || (c.casco ?? 100) < 75 || m.espera > 9, feito: (c, m, dt) => (m.a += dt) > 7, max: 8, so: 1 },
];
export class Tutor {
  constructor(mostra, modo) { this.mostra = mostra; this.modo = modo; this.on = 0; }
  comeca() { this.on = 1; this.i = -1; this.fala = 0; this.prox(); }
  para() { if (!this.on) return; this.on = 0; this.mostra(''); }
  prox() { this.i++; this.m = { a: 0, t: 0, espera: 0, viva: 0 }; if (this.i >= PASSOS.length) { this.fim = 3.2; this.mostra('É isso. O resto é com você.'); } }
  // devolve 1 quando termina, para o jogo guardar que a pessoa já viu
  passo(c, dt) {
    if (!this.on) return 0; if (this.fala > 0) { this.fala -= dt; if (this.fala <= 0) { this.mostra(''); this.prox(); } return 0; }
    if (this.i >= PASSOS.length) { this.fim -= dt; if (this.fim < 0) { this.para(); return 1; } return 0; }
    const p = PASSOS[this.i], m = this.m; if (p.id === 'conserta' && c.reparo && c.destruido > 0) { this.fala = .1; return 0; } if (c.solto3 || c.caiu || c.destruido > 0) return 0;
    if (!m.viva) { m.espera += dt; if (m.espera > .8 && p.quando(c, m)) { m.viva = 1; p.entra?.(c); this.mostra(p.txt[this.modo()]); } return 0; }
    m.t += dt; if (p.feito(c, m, dt)) { this.fala = p.so ? .1 : 1; if (!p.so) this.mostra('Boa!', 1); } else if (m.t > p.max) { this.mostra(''); this.prox(); } return 0;
  }
}
