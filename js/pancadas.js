// PANCADAS: cada tipo de batida é uma gravação de lata, vidro ou carro batendo de verdade. A força escolhe a gravação.
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const TIPO = { lata: [1, 0], muro: [.94, 0], onibus: [.82, .15], moto: [1.18, -.1], teto: [.9, .05], plast: [1.12, -.4] };
export class Pancadas {
  constructor(A, saida, fita) {
    this.A = A; this.fita = fita; this.ult = {}; this.sai = A.createGain(); this.f = A.createBiquadFilter(); this.f.type = 'lowpass'; this.f.frequency.value = 16000; this.sai.connect(this.f); this.f.connect(saida);
    this.ferro = fita.leito('raspa', { sai: this.sai, hp: 500 }); this.muro = fita.leito('raspa', { sai: this.sai, vel: .8 });
  }
  toca(k, v = 1, lado = 0) {
    const t = this.A.currentTime, F = this.fita; if (t - (this.ult[k] || 0) < .06) return; this.ult[k] = t; const o = { pan: cl(lado, -1, 1), sai: this.sai };
    if (k === 'caco') return F.tiro('vidro', .25 + v * .55, o); if (k === 'trinca') return F.tiro('caco', .2 + v * .4, o);
    const [vel, mais] = TIPO[k] || [1, 0], f = v + mais, q = Math.min(1.15, .16 + v * .95); if (f > .78) { F.tiro('forte', q, { ...o, vel }); F.tiro('leve', q * .5, { ...o, vel: vel * .8 }); } else if (f > .36) F.tiro('media', q, { ...o, vel }); else F.tiro('leve', q, { ...o, vel });
    if (k === 'moto' && v > .3) F.tiro('metal', q * .5, { ...o, at: .15 });
  }
  // de dentro do carro tudo chega mais abafado, menos o que é do próprio carro
  passo(e, dentro, liga) { const t = this.A.currentTime, v = Math.abs(e.vf || 0), a = liga && e.arrasta && e.chao ? Math.min(1, v / 24) : 0, m = liga ? e.raspaS || 0 : 0; this.f.frequency.setTargetAtTime(dentro ? 5200 : 16000, t, .1); this.ferro.g.gain.setTargetAtTime(a * .4, t, .03); this.muro.g.gain.setTargetAtTime(Math.min(.8, m * .8), t, .03); this.ferro.vel(.8 + v * .012); this.muro.vel(.7 + v * .01); e.raspaS = m * .86; }
}
