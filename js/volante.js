// VOLANTE: volante e pedais de computador. Cada marca põe os eixos num lugar, então a pessoa ensina: gira, pisa e o jogo guarda.
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const PASSOS = [['st', 'Gire o volante todo para a direita e segure'], ['ac', 'Solte o volante. Pise fundo no acelerador'], ['fr', 'Solte. Pise fundo no freio'], ['mao', 'Aperte o botão do freio de mão'], ['nitro', 'Aperte o botão do nitro'], ['cam', 'Aperte o botão da câmera'], ['pausa', 'Aperte o botão da pausa']];
export class Volante {
  constructor(guarda) { this.g = guarda; this.c = guarda.ler().volante || null; this.ant = {}; }
  gp() { return [...(navigator.getGamepads?.() || [])].filter(Boolean); }
  ler() {
    const c = this.c; if (!c || this.p !== undefined) return null; const g = this.gp().find(g => g.id === c.id); if (!g) return null;
    const eixo = q => { if (!q) return 0; const v = q.b !== undefined ? g.buttons[q.b]?.value || 0 : g.axes[q.a] ?? q.r; return q.b !== undefined ? v : cl((v - q.r) / (q.p - q.r), -1, 1); }, bt = k => c[k] ? !!g.buttons[c[k].b]?.pressed : false, uma = k => { const v = bt(k), a = this.ant[k]; this.ant[k] = v; return v && !a; };
    let d = eixo(c.st); d = Math.abs(d) < .012 ? 0 : cl(d * (c.sens || 1.6), -1, 1); return { d: Math.sign(d) * Math.pow(Math.abs(d), 1.12), ac: cl(eixo(c.ac), 0, 1), fr: cl(eixo(c.fr), 0, 1), mao: bt('mao'), nitro: bt('nitro'), cam: uma('cam'), pausa: uma('pausa') };
  }
  // painel dentro de "Ajuda e opções"
  montar(el) {
    const cr = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }, msg = cr('p'), l = cr('div', 'ops'), b1 = cr('button', 'bl'), b2 = cr('button', 'bl', 'Pular'), b3 = cr('button', 'bl'), pinta = () => { const w = this.gp().length; b1.textContent = this.c ? 'Ensinar de novo' : 'Configurar volante'; b2.hidden = this.p === undefined || this.p < 3; b3.hidden = !this.c || this.p !== undefined; b3.textContent = 'Giro: ' + ({ 1: 'inteiro', 1.6: 'médio', 2.6: 'curto' })[this.c?.sens || 1.6]; msg.textContent = this.p !== undefined ? PASSOS[this.p][1] : this.c ? 'Volante configurado neste aparelho.' : w ? 'Volante ou controle ligado. Controle comum já funciona sozinho.' : 'Ligue o volante no computador e aperte qualquer botão dele.'; };
    b2.onclick = () => this.prox(pinta); b1.onclick = () => { const w = this.gp(); if (!w.length) { msg.textContent = 'Não achei volante. Ligue o cabo, aperte um botão dele e tente de novo.'; return; } this.p = 0; this.n = { sens: this.c?.sens || 1.6 }; this.base = new Map(w.map(g => [g.index, { a: [...g.axes], b: g.buttons.map(b => b.value) }])); this.seg = 0; pinta(); this.vigia(pinta); };
    b3.onclick = () => { this.c.sens = this.c.sens === 1 ? 1.6 : this.c.sens === 1.6 ? 2.6 : 1; this.g.por({ volante: this.c }); pinta(); }; l.append(b1, b2, b3); el.append(msg, l); addEventListener('gamepadconnected', pinta); addEventListener('gamepaddisconnected', pinta); pinta();
  }
  prox(pinta) { this.p++; this.seg = 0; this.solta = 1; if (this.p >= PASSOS.length) { this.p = undefined; this.c = this.n; this.g.por({ volante: this.c }); } pinta(); }
  // espera o eixo que mais se mexeu ficar parado no fim do curso
  vigia(pinta) {
    if (this.p === undefined) return; const k = PASSOS[this.p][0], bot = this.p > 2; for (const g of this.gp()) { if (this.n.id && g.id !== this.n.id) continue; const b0 = this.base.get(g.index); if (!b0) continue; let m = 0, q = null;
      g.buttons.forEach((b, i) => { const d = b.value - b0.b[i]; if (d > (bot ? .5 : .6) && d > m && k !== 'st') { m = d; q = { b: i }; } }); if (!bot) g.axes.forEach((v, i) => { const usado = ['st', 'ac'].some(x => x !== k && this.n[x]?.a === i && x !== 'ac') && k !== 'st', d = Math.abs(v - b0.a[i]); if (!usado && d > .35 && d > m) { m = d; q = { a: i, r: b0.a[i], p: v }; } });
      if (this.solta) { if (!q || q.a !== undefined && q.a === this.n.st?.a) this.solta = 0; continue; } if (!q) { this.seg = 0; continue; } const id = JSON.stringify([q.a, q.b, g.index]); if (id !== this.uid || q.a !== undefined && Math.abs(q.p - this.up) > .03) { this.uid = id; this.up = q.p; this.seg = 0; } if (++this.seg > (bot ? 3 : 30)) { this.n.id = g.id; this.n[k] = q; this.prox(pinta); break; } }
    requestAnimationFrame(() => this.vigia(pinta));
  }
}
