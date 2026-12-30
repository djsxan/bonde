// PROVOCAÇÃO: no campeonato cada rival fala do seu jeito e tem uma jogada só dele.
// Toda jogada avisa antes, dura poucos segundos e tem resposta: quem reage bem ganha nitro.
import { P, PASSO } from './pista.js';
import { efeito, pancada } from './som.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a), um = l => l[Math.random() * l.length | 0];
// passa: quando ultrapassa você; perde: quando você ultrapassa; larga: na largada, se for o rival principal; frente e atras: na tabela
export const FALAS = {
  'Dona Fumaça': { larga: ['Hoje ninguém enxerga a minha traseira.'], passa: ['Quem vem atrás engole fumaça.', 'Pode ficar aí, que o ar é meu.'], perde: ['Aproveita, que eu já esquento.', 'Isso foi só o aquecimento.'], frente: 'Olha a tabela. Eu gosto de ver de cima.', atras: 'Essa diferença eu tiro numa reta.' },
  'Zé Caldeira': { larga: ['A caldeira já está no vermelho.'], passa: ['Pressão no máximo!', 'Segura que eu estou fervendo.'], perde: ['Baixou a pressão. Já volta.', 'Espera a próxima reta.'], frente: 'Reta comprida tem dono.', atras: 'Guardei pressão para a próxima.' },
  'Maré Alta': { larga: ['Sem pressa. A curva resolve.'], passa: ['Na curva eu subo.', 'A maré virou.'], perde: ['A maré vai e volta.', 'Ainda tem curva até o fim.'], frente: 'Eu não corro, eu subo.', atras: 'Maré baixa não dura.' },
  'Tia do Grave': { larga: ['Chega mais perto, que eu mostro o grave.'], passa: ['Sentiu o grave?', 'Licença, que eu vim de lado.'], perde: ['Volta aqui do meu lado.', 'Fugir não vale.'], frente: 'Ninguém fica do meu lado por muito tempo.', atras: 'Na próxima eu encosto.' },
  'Seu Bandeira': { larga: ['Regra número um: não passa.'], passa: ['Porta fechada.', 'Agora é fila.'], perde: ['Passou, mas não fecha a conta.', 'Vou anotar essa.'], frente: 'Daqui para trás, fila.', atras: 'Uma porta aberta não é a casa toda.' } };
// quando: d é a distância dele até você em metros (positivo: ele na frente); lado: distância lateral
const JOGADA = {
  'Dona Fumaça': { nome: 'fumaceiro', aviso: 'Dona Fumaça vai soltar o fumaceiro: saia de trás dela', dur: 2.8, pode: s => s.d > 7 && s.d < 28 && s.lado < 2.4 && s.v > 14 },
  'Zé Caldeira': { nome: 'caldeira', aviso: 'Zé Caldeira abriu a caldeira: não dê vácuo na reta', dur: 3.6, pode: s => s.d > -70 && s.d < 12 && s.reta > 130 && s.v > 16 },
  'Maré Alta': { nome: 'ressaca', aviso: 'Maré Alta vem por fora: feche a curva', dur: 4.2, pode: s => s.d > -45 && s.d < 6 && s.reta < 45 && s.v > 12 },
  'Tia do Grave': { nome: 'encostão', aviso: 'Tia do Grave vai encostar: freie ou abra', dur: 1.5, pode: s => Math.abs(s.d) < 5 && s.lado < 4.6 && s.lado > 1.5 && s.v > 13 && s.folga > 2.2 },
  'Seu Bandeira': { nome: 'porta fechada', aviso: 'Seu Bandeira fechou a porta: vá pelo outro lado', dur: 3.4, pode: s => s.d > 5 && s.d < 24 && s.v > 13 } };
export class Provoca {
  constructor(C, rival) { this.C = C; this.rival = rival; this.livre = 14; this.ant = new Map(); this.calado = 6; this.n = 0; }
  fala(c, tipo, peso = 2) { const C = this.C, F = FALAS[c.nome]; if (!F?.[tipo] || C.t < this.calado) return; if (C.narr?.fala(`${c.nome}: “${um([].concat(F[tipo]))}”`, peso)) this.calado = C.t + 11; }
  premia(c, t) { const e = this.C.eu; e.nitro = Math.min(1, e.nitro + .25); this.C.ui.aviso(t); this.calado = this.C.t + 4; }
  passo(dt) {
    const C = this.C, e = C.eu; if (C.estado !== 'corre' || e.fim) { for (const c of C.carros) this.solta(c); return; } if (e.sujo > 0) e.sujo -= dt;
    if (!this.abriu && C.t > 7.5) { this.abriu = 1; const r = C.carros.find(c => c.nome === this.rival); if (r) this.fala(r, 'larga', 3); }
    for (const c of C.carros) {
      if (c === e || c.rem || c.fim || c.caiu || !FALAS[c.nome]) continue; const d = (c.l.s - e.l.s) * PASSO, junto = c.l.r === e.l.r && !e.caiu && !c.solto3 && !e.solto3;
      // troca de posição firme com você
      const a = this.ant.get(c); if (!a) this.ant.set(c, { d, l: d > 0 ? 1 : -1, t: 0 }); else { const l = d > 6 ? 1 : d < -6 ? -1 : a.l; if (l !== a.l) { a.l = l; if (C.t > 9 && (c.nome === this.rival || Math.random() < .4)) this.fala(c, l > 0 ? 'passa' : 'perde'); } }
      const J = JOGADA[c.nome]; if (c.jog) { this.joga(c, J, d, junto, dt); continue; }
      if (C.t < this.livre || C.t < (c.jogT || 0) || !junto || e.l.r >= 0 || P.vao[e.l.i | 0]) continue;
      let reta = 200; for (let j = 1; j < 50; j++) if (Math.abs(P.k[Math.min(P.n - 1, (c.l.i | 0) + j)]) > .009) { reta = j * PASSO; break; }
      if (!J.pode({ d, lado: Math.abs(c.l.lat - e.l.lat), v: c.vf || 0, reta, folga: e.l.w / 2 - Math.abs(e.l.lat) })) continue;
      const pr = c.nome === this.rival; c.jog = { t: -1, lat: e.l.lat, d0: d, bateu: 0 }; this.n++; this.livre = C.t + [15, 11, 8][C.nivel]; c.jogT = C.t + (pr ? rnd(17, 26) : rnd(34, 52)); C.ui.aviso(J.aviso); this.calado = C.t + 5;
    }
  }
  joga(c, J, d, junto, dt) {
    const C = this.C, e = C.eu, j = c.jog; j.t += dt; if (j.t < 0) return; const f = [.75, 1, 1.25][C.nivel]; if (j.t > J.dur || c.solto3) { this.acaba(c, J, d, j); return; }
    switch (J.nome) {
      case 'fumaceiro': { /* rente ao chão, para não tampar a visão; a fuligem deixa o asfalto mais liso para quem está dentro dela */ const s = Math.sin(c.yaw), k = Math.cos(c.yaw); for (let q = 0; q < (C.leve ? 1 : 3); q++) C.pt.solta(c.p.x - s * 2.3 + k * rnd(-.6, .6), c.p.y + rnd(.1, .3), c.p.z + k * 2.3 + s * rnd(-.6, .6), c.v.x * .12 + rnd(-.8, .8), rnd(-.05, .16), c.v.z * .12 + rnd(-.8, .8), rnd(1, 1.7), .35, 1.05, .1, .1, .11, .3); if (junto && d > 2 && d < 30 && Math.abs(c.l.lat - e.l.lat) < 1.8) { e.sujo = .5; j.dentro = (j.dentro || 0) + dt; } break; }
      case 'caldeira': c.nitro = Math.max(c.nitro, .5); c.extra = { gana: 1 + .3 * f, vel: 1 + .07 * f }; break;
      case 'ressaca': c.extra = { garra: .16 * f, vel: 1.02, gana: 1.1 }; c.fecha = -(Math.sign(P.k[c.l.i | 0]) || 1) * (c.l.w / 2 - 2.6); break;
      case 'encostão': { const L = Math.sign(e.l.lat - c.l.lat) || 1; c.fecha = e.l.lat; if (!j.bateu && junto && Math.abs(d) < 4.2 && Math.abs(c.l.lat - e.l.lat) < 2.9) { j.bateu = 1; const a = c.l.a, F = 2.3 + f; e.v.x += Math.cos(a) * L * F; e.v.z += Math.sin(a) * L * F; e.vaz = (e.vaz || 0) + L * .03; c.v.multiplyScalar(.97); C.golpe.l -= L * 5; C.tremor = Math.max(C.tremor, .3); pancada('lata', .45, -L * .6); efeito('surdo', .5); } break; }
      case 'porta fechada': c.fecha = j.lat += cl(e.l.lat - j.lat, -2.6 * f * dt, 2.6 * f * dt); c.extra = { vel: .97, gana: 1 }; break;
    }
  }
  // fim da jogada: escapou dela, leva nitro
  acaba(c, J, d, j) {
    this.solta(c); if (Math.abs(d) > 160) return;
    if (J.nome === 'fumaceiro' && !(j.dentro > .5)) this.premia(c, 'Você saiu do fumaceiro a tempo. Ganhou nitro'); else if (J.nome === 'encostão' && !j.bateu) this.premia(c, 'Você escapou do encostão. Ganhou nitro'); else if (J.nome === 'porta fechada' && d < 0) this.premia(c, 'Você passou pela porta. Ganhou nitro'); else if (['caldeira', 'ressaca'].includes(J.nome) && j.d0 < 0 && d < -2) this.premia(c, `Você segurou ${c.nome}. Ganhou nitro`); else if (c.nome === this.rival) { this.calado = 0; this.fala(c, 'passa', 3); }
  }
  solta(c) { c.jog = null; c.extra = null; c.fecha = undefined; }
}
