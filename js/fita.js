// FITA: toca as gravações reais (js/gravacoes.js). Nada aqui é gerado por sintetizador.
const cl = (v, a, b) => v < a ? a : v > b ? b : v, FOLGA = .06;
let bruto = null; const puxa = () => bruto ||= import('./gravacoes.js').then(m => ({ i: m.INDICE, f: m.FITA })).catch(() => { bruto = null; return null; });
export const adianta = () => { puxa(); };
export class Fita {
  constructor(A, saida) { this.A = A; this.sai = saida; this.pronta = false; this.cb = []; this.vez = {}; this.tocando = 0; this.carrega(); }
  quando(f) { this.pronta ? f() : this.cb.push(f); }
  async carrega() {
    const g = await puxa(); if (!g) return; this.i = g.i; const A = this.A;
    const abre = async (b64, listas) => { const s = atob(b64), u = new Uint8Array(s.length); for (let k = 0; k < u.length; k++) u[k] = s.charCodeAt(k); const b = await A.decodeAudioData(u.buffer), d = b.getChannelData(0), sr = b.sampleRate, e = sr / this.i.sr; let z = 0; while (z < sr && Math.abs(d[z]) < .3) z++; /* o clique do começo diz quanto silêncio o mp3 pôs na frente */ const z0 = z - Math.round(.05 * sr);
      for (const [l, laco] of listas) for (const o of l) { const p = laco ? Math.round(FOLGA * sr) : 0, a = Math.max(0, z0 + Math.round(o[0] * e) - p), n = Math.round(o[1] * e) + p * 2, x = A.createBuffer(1, n, sr); x.getChannelData(0).set(d.subarray(a, a + n)); o.b = x; o.a = p / sr; o.z = p / sr + o[1] / this.i.sr; } };
    const mo = [], ch = new Map(); this.mot = {}; for (const [k, v] of Object.entries(this.i.motor)) { this.mot[k] = {}; for (const c of ['on', 'off']) this.mot[k][c] = v[c].map(q => { let o = ch.get(q[1]); if (!o) { ch.set(q[1], o = [q[1], q[2]]); o.rpm = q[0]; mo.push(o); } return o; }); }
    this.lei = {}; for (const [k, v] of Object.entries(this.i.leito)) this.lei[k] = v.slice(); this.tir = {}; for (const [k, v] of Object.entries(this.i.tiro)) this.tir[k] = v.map(o => o.slice());
    try { await abre(g.f.motor, [[mo, 1]]); await abre(g.f.rua, [[Object.values(this.lei), 1], [Object.values(this.tir).flat(), 0]]); } catch { return; } this.pronta = true; for (const f of this.cb.splice(0)) f();
  }
  laco(o, dst, vel = 1, desde = Math.random()) { const s = this.A.createBufferSource(); s.buffer = o.b; s.loop = true; s.loopStart = o.a; s.loopEnd = o.z; s.playbackRate.value = vel; s.connect(dst); s.start(0, o.a + desde * (o.z - o.a)); return s; }
  // leito: som que fica. Devolve um controle que já funciona antes de a gravação chegar
  leito(k, { lp = 0, hp = 0, vel = 1, sai = this.sai, pan = false } = {}) {
    const A = this.A, g = A.createGain(), e = A.createGain(), r = { g, k: null, p: null, s: null, vel(v) { this.s && this.s.playbackRate.setTargetAtTime(v, A.currentTime, .12); } }; g.gain.value = 0; let u = e; for (const [t, f] of [['highpass', hp], ['lowpass', lp]]) if (f) { const b = A.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = .5; u.connect(b); u = b; r.k = b; } u.connect(g); if (pan && A.createStereoPanner) { r.p = A.createStereoPanner(); g.connect(r.p); r.p.connect(sai); } else g.connect(sai); this.quando(() => { r.s = this.laco(this.lei[k], e, vel); }); return r;
  }
  // tiro: som que acontece uma vez. Cada repetição usa outra tomada, com tom um pouco diferente
  tiro(k, v = 1, { pan = 0, vel = 1, lp = 0, hp = 0, at = 0, dur = 0, sai = this.sai, q = null } = {}) {
    const l = this.tir?.[k]; if (!this.pronta || !l || v < .012 || this.tocando > 34) return; const A = this.A, t = A.currentTime + at, n = this.vez[k] = l.length > 1 ? ((this.vez[k] ?? -1) + 1 + (Math.random() * (l.length - 1) | 0)) % l.length : 0, s = A.createBufferSource(), g = A.createGain(), o = l[q ?? n]; s.buffer = o.b; s.playbackRate.value = vel * (.94 + Math.random() * .12); g.gain.setValueAtTime(cl(v, 0, 1.5), t); if (dur) g.gain.setTargetAtTime(0, t + dur * .5, dur * .2);
    let u = s; for (const [y, f] of [['highpass', hp], ['lowpass', lp]]) if (f) { const b = A.createBiquadFilter(); b.type = y; b.frequency.value = f; u.connect(b); u = b; } u.connect(g); if (pan && A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = cl(pan, -1, 1); g.connect(p); p.connect(sai); } else g.connect(sai); this.tocando++; s.onended = () => { this.tocando--; g.disconnect(); }; s.start(t); if (dur) s.stop(t + dur);
  }
  // trecho: um pedaço curto de um leito, subindo e descendo (vento de um carro que passa, onda, água)
  trecho(k, v, d, { pan = 0, ate = pan, vel = 1, lp = 0, hp = 0, sobe = .3, at = 0, sai = this.sai } = {}) {
    if (!this.pronta || this.tocando > 34) return; const A = this.A, t = A.currentTime + at, g = A.createGain(), s = A.createBufferSource(), o = this.lei[k]; s.buffer = o.b; s.loop = true; s.loopStart = o.a; s.loopEnd = o.z; s.playbackRate.value = vel; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * sobe); g.gain.linearRampToValueAtTime(0, t + d); let u = s; for (const [y, f] of [['highpass', hp], ['lowpass', lp]]) if (f) { const b = A.createBiquadFilter(); b.type = y; b.frequency.value = f; u.connect(b); u = b; } u.connect(g); if (A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.setValueAtTime(cl(pan, -1, 1), t); p.pan.linearRampToValueAtTime(cl(ate, -1, 1), t + d); g.connect(p); p.connect(sai); } else g.connect(sai); this.tocando++; s.onended = () => { this.tocando--; g.disconnect(); }; s.start(t, o.a + Math.random() * (o.z - o.a)); s.stop(t + d + .05);
  }
}
