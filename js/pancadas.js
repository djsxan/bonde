// PANCADAS: o som de cada tipo de batida, calculado na hora por ressonância (sem gravação).
// Uma rajada curta de ruído e estalos bate em dezenas de modos que vibram e morrem, como lata, concreto ou plástico de verdade.
const L = (a, b) => a + Math.random() * (b - a), LG = (a, b) => a * Math.pow(b / a, Math.random());
// modos: [frequência, volume, tempo em que morre]
function toca(A, dur, modos, excita, graos = null) {
  const S = A.sampleRate, N = dur * S | 0, e = new Float32Array(N), b = A.createBuffer(1, N, S), o = b.getChannelData(0); excita(e, S, N);
  for (const [f, g, d] of modos) { const r = Math.exp(-1 / (d * S)), w = 2 * Math.PI * f / S, a1 = 2 * r * Math.cos(w), a2 = -r * r, k = g * (1 - r) * 2.2; let y1 = 0, y2 = 0; for (let n = 0; n < N; n++) { const y = e[n] * k * 14 + a1 * y1 + a2 * y2; y2 = y1; y1 = y; o[n] += y * Math.sin(w); } }
  graos?.(o, S, N); let m = 0, h = 0, x0 = 0; for (let n = 0; n < N; n++) { h = .9985 * (h + o[n] - x0); x0 = o[n]; o[n] = h; m = Math.max(m, Math.abs(h)); } for (let n = 0; n < N; n++) o[n] = Math.tanh(o[n] / m * 2.4) * .92 * Math.min(1, (N - n) / (S * .03)); return b;
}
const M = (n, f0, f1, d0, d1, g = 1, caida = .5) => Array.from({ length: n }, () => { const f = LG(f0, f1); return [f, g * L(.4, 1) * Math.pow(f0 / f, caida), LG(d0, d1)]; });
const ruido = (e, S, t0, d, g) => { const a = t0 * S | 0, n = Math.min(e.length - a, d * 5 * S | 0); for (let i = 0; i < n; i++) e[a + i] += (Math.random() * 2 - 1) * g * Math.exp(-i / (d * S)); };
// estalos: a lata dobrando faz muitos estalinhos cada vez mais raros
const estalos = (e, S, n, t, g, p = 2) => { for (let k = 0; k < n; k++) { const u = Math.pow(Math.random(), p), i = u * t * S | 0, v = g * (1 - u) * L(.2, 1), c = L(6, 60) | 0; for (let j = 0; j < c && i + j < e.length; j++) e[i + j] += (Math.random() * 2 - 1) * v; } };
const TIPOS = {
  lata: A => toca(A, .95, [...M(6, 62, 150, .05, .11, 2.2), ...M(26, 190, 3600, .014, .075, 1)], (e, S) => { ruido(e, S, 0, .012, 1); ruido(e, S, .012, .05, .45); estalos(e, S, 55, .42, .8); }),
  muro: A => toca(A, .8, [...M(6, 44, 96, .06, .13, 3), ...M(12, 260, 1700, .006, .018, .9)], (e, S) => { ruido(e, S, 0, .008, 1); ruido(e, S, .01, .03, .4); estalos(e, S, 12, .2, .4); }, (o, S, N) => { let y = 0; for (let n = 0; n < N; n++) { const t = n / S, k = Math.random(); if (k < .06 * Math.exp(-t * 5)) y = L(-1, 1); y *= .72; o[n] += y * .9 * Math.exp(-t * 6); } }),
  onibus: A => toca(A, 1.7, [...M(7, 34, 110, .16, .36, 3.4), ...M(16, 170, 1100, .05, .17, 1.1), ...M(8, 1200, 3200, .01, .04, .4)], (e, S) => { ruido(e, S, 0, .02, 1); ruido(e, S, .03, .07, .35); estalos(e, S, 46, 1, .55, 1.5); }),
  moto: A => toca(A, 1.1, [...M(18, 520, 4200, .012, .06, 1, .3), ...M(3, 90, 160, .04, .07, 1.2)], (e, S) => { for (const [t, g] of [[0, 1], [.13, .6], [.24, .75], [.41, .4], [.55, .3], [.72, .18]]) ruido(e, S, t + L(0, .03), .006, g); estalos(e, S, 30, .8, .3, 1.3); }),
  teto: A => toca(A, 1.05, [...M(9, 78, 420, .06, .2, 2, .8), ...M(18, 500, 3000, .012, .05, .7)], (e, S) => { ruido(e, S, 0, .015, 1); ruido(e, S, .06, .04, .5); estalos(e, S, 40, .55, .7); }),
  plast: A => toca(A, .8, [...M(16, 210, 2100, .008, .035, 1, .35)], (e, S) => { for (const [t, g] of [[0, 1], [.16, .55], [.27, .38], [.35, .24], [.4, .14]]) ruido(e, S, t, .004, g); }),
  caco: A => toca(A, 1.2, M(34, 2300, 9200, .008, .05, 1, .1), (e, S) => { ruido(e, S, 0, .004, 1); estalos(e, S, 26, .1, 1, 1); for (let k = 0; k < 60; k++) { const i = (.08 + Math.pow(Math.random(), 1.6) * .95) * S | 0; if (i < e.length) e[i] += L(-1, 1) * 9 * (1 - i / e.length); } }),
  trinca: A => toca(A, .5, [...M(16, 1500, 7000, .004, .022, 1, .2), ...M(3, 240, 420, .02, .03, 1)], (e, S) => { ruido(e, S, 0, .0015, 1); for (const t of [.02, .05, .11, .19]) ruido(e, S, t + L(0, .02), .001, L(.15, .5)); }),
};
export class Pancadas {
  constructor(A, saida, ruidoB) {
    this.A = A; this.b = {}; this.ult = {}; this.sai = A.createGain(); this.f = A.createBiquadFilter(); this.f.type = 'lowpass'; this.f.frequency.value = 16000; this.sai.connect(this.f); this.f.connect(saida);
    // um tipo por vez, para não engasgar a largada
    const l = Object.keys(TIPOS), faz = () => { const k = l.shift(); if (!k) return; this.b[k] = [TIPOS[k](A), TIPOS[k](A)]; setTimeout(faz, 30); }; faz();
    // raspagem: ferro no asfalto e lataria no muro, o tom sobe com a velocidade
    const raspa = (...fs) => { const s = A.createBufferSource(), g = A.createGain(); s.buffer = ruidoB; s.loop = true; g.gain.value = 0; const qs = fs.map(([f, Q, v]) => { const k = A.createBiquadFilter(), h = A.createGain(); k.type = 'bandpass'; k.frequency.value = f; k.Q.value = Q; h.gain.value = v; s.connect(k); k.connect(h); h.connect(g); return [k, f]; }); g.connect(this.sai); s.start(); return { g, qs }; };
    this.ferro = raspa([2300, 14, 2.4], [3650, 18, 1.8], [5200, 12, 1], [900, 3, .5]); this.muro = raspa([420, 1.2, 1.2], [1500, 2.5, .8], [2900, 9, .8]);
  }
  toca(k, v = 1, lado = 0, tom = 1) {
    const b = this.b[k], A = this.A, t = A.currentTime; if (!b || t - (this.ult[k] || 0) < .06) return; this.ult[k] = t; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b[Math.random() * 2 | 0]; s.playbackRate.value = tom * L(.88, 1.12) * (1.12 - Math.min(1, v) * .2); g.gain.value = Math.min(1.25, .12 + v); s.connect(g); if (A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, lado)); g.connect(p); p.connect(this.sai); } else g.connect(this.sai); s.start();
  }
  // de dentro do carro tudo chega mais abafado, menos o que é do próprio carro
  passo(e, dentro, liga) { const t = this.A.currentTime, v = Math.abs(e.vf || 0), a = liga && e.arrasta && e.chao ? Math.min(1, v / 24) : 0, m = liga ? e.raspaS || 0 : 0; this.f.frequency.setTargetAtTime(dentro ? 5200 : 16000, t, .1); this.ferro.g.gain.setTargetAtTime(a * (.1 + Math.random() * .1), t, .025); this.muro.g.gain.setTargetAtTime(Math.min(.5, m * .5), t, .03); for (const [q, f] of this.ferro.qs) q.frequency.setTargetAtTime(f * (.62 + v * .013) * (1 + Math.random() * .05), t, .04); e.raspaS = m * .86; }
}
