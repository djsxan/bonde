// NARRAÇÃO EM TEXTO: uma linha curta de cada vez, no lugar dos avisos, e só quando não tem aviso na tela.
import { P, PASSO } from './pista.js';
const um = l => l[Math.random() * l.length | 0];
export class Narrador {
  constructor(C) { this.C = C; this.t = 0; this.livre = 2.5; this.pos = 0; this.vista = 0; this.lider = null; this.marco = 0; this.dito = new Set(); }
  fala(t, peso = 1) { const C = this.C; if (this.t < this.livre && peso < 3) return false; if (!C.ui.narra?.(t, peso)) return false; this.livre = this.t + (peso > 1 ? 4 : 7); return true; }
  passo(dt) {
    const C = this.C, eu = C.eu; if (C.modo === 'passeio' || C.modo === 'tempo' || C.modo === 'fuga' || C.carros.length < 2) return; this.t += dt; const no = c => c === eu ? 'você' : c.nomeReal || c.nome, No = c => c === eu ? 'Você' : c.nomeReal || c.nome;
    // chegada dos outros, depois da sua
    for (const c of C.ord) if (c.fim && c !== eu && !this.dito.has(c)) { this.dito.add(c); const p = C.ord.indexOf(c) + 1; if (C.estado === 'fim') this.fala(`${No(c)} cruza em ${p}º`, 3); else this.fala(p === 1 ? `${No(c)} vence. Você ainda briga pelo ${eu.pos}º` : `${No(c)} já chegou, em ${p}º`, 3); }
    if (C.estado !== 'corre' || eu.fora) return; const L = C.ord[0], f = eu.l.s / P.fim, falta = (P.fim - eu.l.s) * PASSO;
    if (this.marco === 0 && this.t > 4) { this.marco = 1; this.pos = eu.pos; this.lider = L; this.fala(L === eu ? um(['Largada limpa: você puxa a fila', 'Você sai na frente']) : `${No(L)} sai na frente, você em ${eu.pos}º`, 2); return; } if (!this.marco) return;
    if (this.marco < 2 && f > .5) { this.marco = 2; const g = L === eu ? C.ord[1] : L, d = Math.abs(g.l.s - eu.l.s) * PASSO | 0; this.fala(L === eu ? `Metade da corrida: ${no(g)} a ${d} metros de você` : `Metade da corrida: ${no(L)} na frente, a ${d} metros`, 2); }
    if (this.marco < 3 && falta < 500) { this.marco = 3; this.fala(eu.pos === 1 ? 'Últimos 500 metros, e a ponta é sua' : `Últimos 500 metros. Você em ${eu.pos}º`, 3); }
    if (this.marco < 4 && falta < 170) { this.marco = 4; const o = C.ord[eu.pos === 1 ? 1 : eu.pos - 2], d = o && Math.abs(o.l.s - eu.l.s) * PASSO; if (o && !o.fim && d < 14) this.fala(eu.pos === 1 ? `${No(o)} vai decidir na linha com você` : `Dá para buscar ${no(o)} na linha`, 3); }
    // ultrapassagem só conta depois de um tempo firme na posição
    if (eu.pos !== this.pos) { if (this.vista !== eu.pos) { this.vista = eu.pos; this.vt = this.t; } else if (this.t - this.vt > 1.1) { const subiu = eu.pos < this.pos, o = C.ord[subiu ? eu.pos : eu.pos - 2]; this.pos = eu.pos; if (o && !o.fim) { if (eu.pos === 1) { this.lider = eu; this.fala(um([`Passou ${no(o)}: a ponta é sua`, 'Você assume a ponta']), 2); } else this.fala(subiu ? um([`Passou ${no(o)}. Agora é ${eu.pos}º`, `${no(o)} ficou para trás: ${eu.pos}º`]) : um([`${No(o)} passou você: ${eu.pos}º`, `Perdeu o lugar para ${no(o)}`]), 2); } } } else this.vista = 0;
    if (L !== this.lider && L !== eu && L.l.s - C.ord[1].l.s > 1.5) { this.lider = L; this.fala(`${No(L)} assume a ponta`); }
    for (const c of C.carros) { if (c === eu || c.reparo || this.t < (this.azar || 0)) continue; const q = c.destruido > 0 ? 'q' : c.solto3 ? 'c' : ''; if (q && q !== c.narr) { if (this.fala(q === 'q' ? um([`${No(c)} parou com o carro quebrado`, `O carro de ${no(c)} não aguentou`]) : um([`${No(c)} capotou!`, `${No(c)} perdeu o controle`]))) { c.narr = q; this.azar = this.t + 32; } } else if (!q) c.narr = ''; }
    // perseguição no fim da corrida
    if (this.t > this.livre + 9 && eu.pos > 1) { const o = C.ord[eu.pos - 2], d = (o.l.s - eu.l.s) * PASSO; if (!o.fim && d < 28 && d > 4) this.fala(`${No(o)} logo ali, a ${Math.round(d)} metros`); else this.livre = this.t - 5; } else if (this.t > this.livre + 9 && eu.pos === 1) { const o = C.ord[1], d = (eu.l.s - o.l.s) * PASSO; if (d < 24 && d > 3) this.fala(`${No(o)} na sua cola`); else this.livre = this.t - 5; }
  }
}
