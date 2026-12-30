// CAMPEONATO: várias pistas seguidas com o mesmo carro, pontos por chegada e um rival principal.
// O rival principal é sempre o mais bem colocado depois de você: chegar na frente dele vale ponto extra, e ele corre mais e marca você.
import { MODELOS } from './carro.js';
import { PISTAS } from './pista.js';
import { RIVAIS } from './corrida.js';
// pista, hora (0 a do percurso), chuva
export const COPAS = [
  { id: 'orla', nome: 'Copa da Orla', desc: 'Praia, costão e a descida da Rocinha', et: [[1, 0, 0], [5, 0, 0], [11, 0, 0], [12, 0, 0]] },
  { id: 'morro', nome: 'Copa do Morro', desc: 'Ladeira, laje, mata e trilho', et: [[0, 0, 0], [8, 0, 0], [7, 1, 0], [6, 0, 1], [12, 0, 0]] },
  { id: 'asfalto', nome: 'Copa do Asfalto', desc: 'Via expressa, Centro e Maracanã', et: [[4, 0, 0], [9, 0, 0], [3, 4, 0], [10, 0, 0], [2, 4, 1], [13, 0, 1]] },
  { id: 'volta', nome: 'Volta ao Rio', desc: 'Todas as pistas, de dia, de noite e na chuva', et: [[4, 0, 0], [8, 0, 0], [7, 1, 0], [0, 0, 0], [10, 0, 0], [9, 4, 0], [2, 0, 1], [3, 4, 0], [11, 0, 0], [5, 2, 0], [1, 0, 0], [6, 0, 1], [12, 0, 0], [13, 0, 1]] }];
export const PONTOS = [12, 9, 7, 5, 3, 1], EXTRA = 2, NIVEIS = ['De boa', 'Pega fogo', 'Caos'];
export class Campeonato {
  constructor(guarda) { this.g = guarda; const s = guarda.ler().camp; this.e = s && COPAS[s.copa] && Array.isArray(s.res) && MODELOS[s.carro] ? s : null; this.tacas = guarda.ler().tacas || {}; }
  salvar() { this.g.por({ camp: this.e, tacas: this.tacas }); }
  comecar(copa, carro, nivel) { this.e = { copa, carro, nivel, res: [], pts: Object.fromEntries([['Você', 0], ...RIVAIS.map(([n]) => [n, 0])]), vit: {} }; this.salvar(); }
  largar() { this.e = null; this.salvar(); }
  get copa() { return this.e && COPAS[this.e.copa]; }
  get fim() { return !!this.e && this.e.res.length >= this.copa.et.length; }
  get etapa() { return this.e.res.length; }
  tabela() { const { pts, vit } = this.e; return Object.keys(pts).map(n => ({ n, eu: n === 'Você', p: pts[n], v: vit[n] || 0, carro: MODELOS[n === 'Você' ? this.e.carro : RIVAIS.find(r => r[0] === n)[1]].nome })).sort((a, b) => b.p - a.p || b.v - a.v || (a.eu ? -1 : b.eu ? 1 : 0)); }
  // antes da primeira corrida ainda não existe rival principal
  get rival() { return this.e?.res.length ? this.tabela().find(t => !t.eu).n : null; }
  largada() { const [, hora, chuva] = this.copa.et[this.etapa], n = this.e.nivel, r = this.rival, riv = {}; for (const [k] of RIVAIS) riv[k] = { raiva: k === r ? [.35, .5, .62][n] : 0, hab: k === r ? [.015, .03, .045][n] : 0 }; return { camp: 1, modo: 'corrida', modelo: MODELOS[this.e.carro], hab: [.9, 1, 1.09][n], chuva: !!chuva, hora, riv, bate: {}, rival: r }; }
  terminar(res, corrida) {
    const e = this.e, r = this.rival, ord = corrida.carros.slice().sort((a, b) => a.pos - b.pos), eu = corrida.eu, g = {}; ord.forEach((c, i) => { const n = c === eu ? 'Você' : c.nome; g[n] = PONTOS[i] || 0; if (!i) e.vit[n] = (e.vit[n] || 0) + 1; });
    const cR = r && corrida.carros.find(c => c.nome === r), bateu = cR && eu.pos < cR.pos; if (bateu) g['Você'] += EXTRA; for (const n in g) e.pts[n] = (e.pts[n] || 0) + g[n]; e.res.push([eu.pos, g['Você']]); const t = this.tabela(), lugar = t.findIndex(x => x.eu) + 1, novo = this.rival;
    if (this.fim && lugar === 1) this.tacas[this.copa.id] = Math.max(this.tacas[this.copa.id] ?? -1, e.nivel); this.salvar(); return { ganhou: g['Você'], bateu, rival: r, novo, trocou: !!r && novo !== r, lugar, t, fim: this.fim };
  }
}
