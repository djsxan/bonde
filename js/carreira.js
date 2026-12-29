// CARREIRA: dinheiro, oficina, garagem e rivais que lembram do que você fez com eles
import { MODELOS } from './carro.js';
import { PISTAS } from './pista.js';
import { RIVAIS } from './corrida.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
export const reais = v => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
// pista, dificuldade, ritmo dos rivais, prêmio do primeiro, chuva, hora, modo. Etapa nova entra sempre no fim, para não mexer em carreira salva
export const ETAPAS = [[4, 0, .76, 1500], [3, 0, .79, 1900], [6, 0, .82, 2400], [1, 1, .85, 3000], [0, 1, .88, 3600], [7, 1, .9, 4400, 0, 1], [3, 1, .93, 5000, 1, 4], [5, 1, .96, 6200, 0, 2], [2, 2, .99, 7400], [6, 2, 1.02, 8600, 1], [1, 2, 1.05, 10000, 0, 4], [7, 2, 1.08, 14000, 1, 4], [8, 2, 1.1, 18000],
  [9, 2, 1.03, 19000], [4, 2, 1.05, 15000, 0, 4, 'elimina'], [8, 2, 1.07, 16000, 0, 0, 'duelo'], [2, 2, 1.04, 21000, 1, 4], [0, 2, 1.07, 18000, 0, 0, 'elimina'], [1, 2, 1.07, 19000, 0, 1, 'duelo'], [5, 2, 1.07, 23000, 1], [3, 2, 1.08, 21000, 0, 4, 'elimina'], [7, 2, 1.1, 22000, 1, 0, 'duelo'], [6, 2, 1.1, 26000, 0, 4], [10, 2, 1.08, 28000, 0, 0], [11, 2, 1.07, 32000, 0, 0], [9, 2, 1.06, 60000, 0, 4, 'final']].map(([pista, nivel, hab, premio, chuva, hora, modo]) => ({ modo: modo || 'corrida', pista, nivel, hab, premio, chuva: !!chuva, hora: hora | 0 }));
export const TIPO = { corrida: '', elimina: 'Eliminação. ', duelo: 'Duelo, só a vitória vale. ', final: 'Final, só a vitória vale. ' }, precisa = i => ['duelo', 'final'].includes(ETAPAS[i].modo) ? 1 : 3;
// capítulos da lista de corridas
export const CAPS = [[0, 'Primeiras corridas'], [4, 'A cidade inteira'], [8, 'Gente grande'], [13, 'Linha Vermelha em diante'], [20, 'Reta final']];
export const PARTE = [1, .6, .4, .22, .14, .1];
export const PECAS_OF = [
  ['motor', 'Motor', 'Arranca mais e corre mais', 1400], ['pneu', 'Pneus', 'Seguram mais na curva', 1100], ['freio', 'Freios', 'Param antes e travam menos', 900],
  ['susp', 'Suspensão', 'O carro balança e tomba menos', 900], ['casca', 'Reforço', 'Aguenta mais pancada', 800], ['nitro', 'Nitro', 'O cilindro dura mais', 1200], ['aero', 'Aerodinâmica', 'Gruda no chão em alta velocidade', 1000]];
// o que muda no carro a cada nível
export const VISTO = { motor: ['grelha no capô', 'tomada de ar', 'tomada de ar grande e radiador de ar'], pneu: ['pneu mais largo', 'roda de liga', 'roda dourada e pneu bem largo'], freio: ['disco e pinça', 'pinça amarela', 'pinça vermelha'], susp: ['um dedo mais baixo', 'dois dedos mais baixo', 'três dedos mais baixo'], casca: ['tubo na frente e lataria refeita', 'estribo de tubo', 'tubo atrás e trava'], nitro: ['ponteira inox', 'ponteira dupla', 'quatro saídas e cilindro à vista'], aero: ['lábio na frente', 'rabicho atrás', 'asa'] };
const FATOR = [1, 2.2, 4.4];
export const PRECOS = { marmita: 0, vovo: 9500, laje: 11000, fujao: 12500, amarelinho: 16000, gato: 24000, rabiola: 28000 };
export const CORES = [['Vinho', '#9c2119'], ['Branco', '#dcd9d0'], ['Preto', '#17181b'], ['Prata', '#9a9fa3'], ['Azul', '#1d4482'], ['Verde', '#1f5a3c'], ['Amarelo', '#dba512'], ['Laranja', '#c9581a']], PINTAR = 450;
const NOVO = () => ({ din: 900, carro: 'marmita', tem: { marmita: { up: {} } }, feitas: {}, riv: {}, n: 0, v25: 1, v26: 1, volta: 1, vit: 0, pod: 0, ganho: 0 });
const vazio = () => ({ raiva: 0, bat: 0, g: 0, p: 0, seq: 0, extra: 0 });
export class Carreira {
  constructor(guarda) { this.guarda = guarda; const s = guarda.ler().carreira; this.e = s && s.tem && s.tem[s.carro] && MODELOS.some(m => m.id === s.carro) ? s : NOVO(); for (const [n] of RIVAIS) this.e.riv[n] ||= vazio(); if (!this.e.v25) { this.e.v25 = 1; if (this.e.feitas[23]) { this.e.feitas[24] = this.e.feitas[23]; delete this.e.feitas[23]; } } if (!this.e.v26) { this.e.v26 = 1; if (this.e.feitas[24]) { this.e.feitas[25] = this.e.feitas[24]; delete this.e.feitas[24]; } } for (const [k, v] of [['volta', 1], ['vit', 0], ['pod', 0], ['ganho', 0]]) this.e[k] ??= v; this.etapa = this.proxima(); }
  salvar() { this.guarda.por({ carreira: this.e }); }
  zerar() { this.e = NOVO(); for (const [n] of RIVAIS) this.e.riv[n] = vazio(); this.etapa = 0; this.salvar(); }
  aberta(i) { return i === 0 || this.passou(i - 1); }
  passou(i) { return (this.e.feitas[i] || 9) <= precisa(i); }
  get zerou() { return this.passou(ETAPAS.length - 1); }
  // de novo, com o mesmo carro e o mesmo dinheiro, contra rivais mais rápidos
  outraVolta() { this.e.volta++; this.e.feitas = {}; this.etapa = 0; this.salvar(); }
  // no duelo vem quem tem mais raiva de você; empate decide quem mais ganhou
  desafio() { return RIVAIS.map(([n]) => n).sort((a, b) => (this.e.riv[b].raiva * 10 + this.e.riv[b].g * .1) - (this.e.riv[a].raiva * 10 + this.e.riv[a].g * .1))[0]; }
  proxima() { let i = 0; while (i < ETAPAS.length - 1 && this.passou(i)) i++; return i; }
  premio(i) { return ETAPAS[i].premio * (this.passou(i) ? .5 : 1) * (1 + .25 * (this.e.volta - 1)); }
  meu(id = this.e.carro) { return this.e.tem[id]; }
  nivel(k, id) { return this.meu(id)?.up[k] || 0; }
  // o carro com as peças instaladas
  modelo(id = this.e.carro) {
    const b = MODELOS.find(m => m.id === id), t = this.meu(id); if (!t) return b; const u = k => t.up[k] || 0;
    return { ...b, cor: t.cor || b.cor, vis: Object.values(t.up).some(Boolean) ? t.up : null, ...(u('casca') ? { remendo: 0, velho: 0 } : {}), aero: .035 * u('aero'), acel: b.acel * (1 + .062 * u('motor')), vmax: b.vmax + 1.25 * u('motor') - .15 * u('aero'), curva: b.curva + .027 * u('pneu') + .006 * u('susp'), mole: b.mole * (1 - .13 * u('susp')), cg: b.cg * (1 - .09 * u('susp')), casca: b.casca * (1 + .22 * u('casca')), ref: 1 + .2 * u('casca'), fre: 1 + .06 * u('freio'), nit: 1 - .16 * u('nitro') };
  }
  preco(k) { const n = this.nivel(k); return n > 2 ? 0 : Math.round(PECAS_OF.find(p => p[0] === k)[3] * FATOR[n] / 50) * 50; }
  gasta(v) { if (this.e.din < v) return false; this.e.din -= v; return true; }
  instalar(k) { const v = this.preco(k); if (!v || !this.gasta(v)) return false; this.meu().up[k] = this.nivel(k) + 1; this.salvar(); return true; }
  comprar(id) { if (this.e.tem[id]) { this.e.carro = id; this.salvar(); return true; } if (!this.gasta(PRECOS[id])) return false; this.e.tem[id] = { up: {} }; this.e.carro = id; this.salvar(); return true; }
  pintar(c) { const t = this.meu(); if ((t.cor || MODELOS.find(m => m.id === this.e.carro).cor) === c) return true; if (!this.gasta(PINTAR)) return false; t.cor = c; this.salvar(); return true; }
  // o que entra na corrida: carro montado e o humor de cada rival
  largada() {
    const E = ETAPAS[this.etapa], riv = {}; for (const [n] of RIVAIS) { const r = this.e.riv[n]; riv[n] = { raiva: r.raiva, hab: r.extra * .012 }; }
    const so = E.modo === 'duelo' ? this.desafio() : null; return { so, modo: E.modo === 'elimina' ? 'elimina' : 'corrida', modelo: this.modelo(), hab: E.hab + .02 * (this.e.volta - 1), chuva: E.chuva, riv, bate: {}, etapa: this.etapa };
  }
  humor(n) {
    const r = this.e.riv[n], b = r.raiva; if (b > .65) return 'Na bronca com você. Vai jogar o carro em cima'; if (b > .3) return 'Lembra das batidas. Fecha a porta mais cedo'; if (r.extra > 0) return `Cansou de perder e mexeu no carro${r.extra > 1 ? ` ${r.extra} vezes` : ''}`; if (r.g + r.p === 0) return 'Vocês ainda não correram'; return 'Sem briga com você';
  }
  // fecha a conta da corrida
  terminar(res, corrida) {
    const op = corrida.op, i = op.etapa, bruto = Math.round(this.premio(i) * PARTE[res.pos - 1]), eu = corrida.eu; let con = 0; for (const k in eu.vida) if (!(eu.vida[k] > 0)) con += k[0] === 'r' ? 130 : 60; con += Math.round((100 - (eu.casco ?? 100)) * 2.5); con = Math.min(con, Math.round(bruto * .6)); const liq = bruto - con, novas = []; let mexeu = 0;
    this.e.din += liq; this.e.n++; const an = this.e.feitas[i] || 9, ok = res.pos <= precisa(i), antes = this.passou(i), abriu = !antes && ok && i < ETAPAS.length - 1; this.e.ganho += liq; if (res.pos === 1) this.e.vit++; if (res.pos <= 3 && !op.so) this.e.pod++; this.e.feitas[i] = Math.min(an, ok || precisa(i) === 3 ? res.pos : 9);
    for (const [n] of [...RIVAIS].sort(() => Math.random() - .5)) {
      const r = this.e.riv[n], c = corrida.carros.find(o => o.nome === n), b = op.bate[n] || 0; if (!c) continue; const antes = r.raiva; r.bat += b; r.raiva = cl(r.raiva * .72 + b * .17, 0, 1);
      if (c.pos < eu.pos) { r.g++; r.seq = 0; } else { r.p++; if (++r.seq >= 3 && r.extra < 5 && !mexeu) { mexeu = 1; r.extra++; r.seq = 0; novas.push(`${n} perdeu três seguidas para você e mexeu no carro`); } }
      if (r.raiva > .3 && antes <= .3) novas.push(`${n} vai lembrar ${b > 1 ? `das ${b} batidas` : 'da batida'}`); else if (antes > .3 && r.raiva <= .3) novas.push(`${n} esfriou a cabeça`);
    }
    if (abriu) this.etapa = i + 1; this.salvar(); return { bruto, con, liq, novas: novas.slice(0, 2), abriu, din: this.e.din, ok, fechou: !antes && ok && i === ETAPAS.length - 1 };
  }
  nomeEtapa(i) { return PISTAS[ETAPAS[i].pista].nome; }
}
