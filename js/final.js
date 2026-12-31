// FINAL: a foto da linha de chegada e a lista dos melhores momentos da corrida, para o replay montar sozinho.
import { T } from './geo.js';
import { P, PASSO, ponto } from './pista.js';
const V = T.Vector3, nome = c => c.nomeReal || c.nome, a = new V(), b = new V();
export const seg = d => d.toFixed(d < 1 ? 3 : 2).replace('.', ',') + ' s';
// ---------- foto ----------
export class Foto {
  constructor() { this.cv = document.createElement('canvas'); this.cv.width = 960; this.cv.height = 540; this.cam = new T.PerspectiveCamera(50, 1, .25, 900); this.zera(); }
  zera() { this.par = null; this.pronta = false; this.pede = null; this.leg = ''; this.url = ''; }
  // alguém cruzou: se você está nessa disputa, a câmera da linha dispara
  cruzou(C, c) {
    const E = C.eu; if (this.pronta || this.pede) return; const perto = o => { const d = (c.l.s - o.l.s) * PASSO; return o !== c && !o.fora && !o.caiu && o.l.r < 0 && !(o.fim && c.fim - o.fim > .6) && d > -14 && d < 13; }; let o = null; if (c === E) o = C.carros.filter(perto).sort((x, y) => y.l.s - x.l.s)[0] || null; else if (perto(E)) o = E; else return;
    const s = Math.max(0, (c.l.s - P.fim) * PASSO); this.par = [c, o]; this.pede = [c, o].filter(Boolean).map(q => ({ q, p: q.p.clone().add(a.set(-Math.sin(q.yaw) * s, 0, Math.cos(q.yaw) * s)) }));
  }
  tira(C, desenha, tela, aspecto) {
    if (!this.pede) return; const L = this.pede; this.pede = null; const i = P.fim, w = P.w[i] / 2, m = L[0].q, lado = (m.l.lat || 0) > 0 ? -1 : 1, k = this.cam, q = ponto(i + .1, lado * Math.min(w - .5, 5.5)), lm = L.reduce((x, o) => x + (o.q.l.lat || 0), 0) / L.length, z = ponto(i - (L[1] ? Math.max(-1, Math.min(1.5, (this.par[0].l.s - this.par[1].l.s) / 2 + .1)) : .1), lm);
    const volta = []; for (const { q, p } of L) { volta.push([q.g, q.g.position.clone(), q.g.visible]); q.g.position.add(a.copy(p).sub(q.p)); q.g.visible = true; q.g.updateMatrixWorld(true); }
    k.aspect = aspecto; k.position.set(q.x, q.y + 3.4, q.z); const h = 2 * Math.atan(Math.tan(L[1] ? .62 : .5) / Math.min(aspecto, 16 / 9)); k.fov = h * 57.3; k.updateProjectionMatrix(); k.up.set(0, 1, 0); k.lookAt(z.x, z.y + .35, z.z); k.updateMatrixWorld();
    try { desenha(k); const g = this.cv.getContext('2d'), W = tela.width, H = tela.height, c = Math.min(W, H * 16 / 9), d = c * 9 / 16; g.drawImage(tela, (W - c) / 2, (H - d) / 2, c, d, 0, 0, 960, 540);
      // a linha de verdade, traçada por cima como nas fotos de cronometragem
      const cx = p => { const v = b.set(p.x, p.y + .03, p.z).project(k); return [((v.x * .5 + .5) * W - (W - c) / 2) / c * 960, ((.5 - v.y * .5) * H - (H - d) / 2) / d * 540]; }, A = cx(ponto(i, lado * (w - 3))), B = cx(ponto(i, -lado * w)); g.strokeStyle = 'rgba(255,60,40,.75)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); this.pronta = true; this.url = this.cv.toDataURL('image/jpeg', .86);
    } finally { for (const [o, p, v] of volta) { o.position.copy(p); o.visible = v; o.updateMatrixWorld(true); } }
  }
  // a diferença só existe quando os dois já passaram
  legenda(C) { const [c, o] = this.par || []; if (!c) return ''; const E = C.eu; if (!o) return `Você cruza em ${E.pos}º`; if (!c.fim || !o.fim) return 'Conferindo a linha'; const [g, p] = c.fim <= o.fim ? [c, o] : [o, c], d = seg(Math.max(.001, p.fim - g.fim)); return g === E ? `Você passou ${d} antes de ${nome(p)}` : `${nome(g)} passou ${d} antes de você`; }
}
// ---------- momentos ----------
export class Momentos {
  constructor() { this.zera(); }
  zera() { this.l = []; this.pos = 0; this.v = 0; this.ar = 0; this.der = 0; this.cap = new Set(); this.fino = 0; this.jaFino = -9; }
  poe(q, peso, txt, alvo, com) { this.l.push({ q, peso, txt, alvo, com }); }
  passo(C, rep, dt) {
    const E = C.eu, q = rep.tot; if (C.estado !== 'corre' || !E) return; const no = nome;
    // ultrapassagem firme, para cima ou para baixo
    if (!this.pos || C.t < 9) this.pos = E.pos; if (E.pos !== this.pos && C.t > 9) { if (this.v !== E.pos) { this.v = E.pos; this.vq = q; this.vt = C.t; } else if (C.t - this.vt > .9) { const sobe = E.pos < this.pos, o = C.ord[sobe ? E.pos : E.pos - 2], fim = E.l.s / P.fim > .8 ? 1.4 : 0; if (o && !o.fim) this.poe(this.vq, (sobe ? 3 + (E.pos === 1 ? 2 : 0) : 1.4) + fim, sobe ? E.pos === 1 ? `Passou ${no(o)} e assumiu a ponta` : `Passou ${no(o)}: ${E.pos}º` : `${no(o)} passou você`, sobe ? E : o, o); this.pos = E.pos; this.v = 0; } } else this.v = 0;
    // voo, derrapagem longa, capotagem e fino no trânsito
    if (!E.chao && !E.caiu && !E.solto3) this.ar += dt; else { if (this.ar > .75 && this.ar < 5) this.poe(q - this.ar * 8 | 0, 2 + this.ar * 1.3, `${this.ar.toFixed(1).replace('.', ',')} s no ar`, E); this.ar = 0; }
    if (E.chao && (E.derrapa || 0) > .32 && E.vf > 11) this.der += dt; else { if (this.der > 1.5) this.poe(q - this.der * 9 | 0, 1.6 + this.der * .5, 'Derrapagem longa', E); this.der = 0; }
    for (const c of C.carros) { const f = c.solto3 || c.destruido > 0; if (f && !this.cap.has(c)) { this.cap.add(c); if (c === E || c.p.distanceToSquared(E.p) < 4900) this.poe(q, c === E ? 3.6 : 2.7, c.solto3 ? `${c === E ? 'Você' : no(c)} ${c === E ? 'perdeu' : 'perde'} o controle` : `${c === E ? 'Seu carro' : 'O carro de ' + no(c)} não aguentou`, c); } else if (!f) this.cap.delete(c); }
    if (E.vf > 20 && C.t - this.jaFino > 9) for (const o of C.traf) if (o.contra && !o.cr && o.m.visible && o.lat < 50 && (o.rm ?? -1) === E.l.r) { const d = Math.abs(o.s - E.l.s) * PASSO, l = Math.abs(o.lat - E.l.lat); if (d < 1.6 && l > 1.6 && l < 2.7) { this.jaFino = C.t; this.poe(q, 1.9 + E.vf * .02 + (o.bus ? .6 : 0), o.bus ? 'No fio com o ônibus' : 'No fio, na contramão', E); break; } }
  }
  // os cinco melhores, com folga entre eles, na ordem em que aconteceram; a chegada fecha
  escolhe(rep, foto, C) {
    const L = []; for (const m of [...this.l].sort((x, y) => y.peso - x.peso)) { const t = (m.q - rep.cort) / rep.hz; if (t < 1 || t > rep.dur - 6 || L.some(o => Math.abs(o.t - t) < 5 || o.txt === m.txt) || L.filter(o => o.com && o.com === m.com).length > 1) continue; L.push({ ...m, t }); if (L.length === 5) break; } L.sort((x, y) => x.t - y.t);
    if (this.fim !== undefined) L.push({ t: (this.fim - rep.cort) / rep.hz, txt: foto?.par?.[1] ? foto.legenda(C) : 'A chegada', alvo: C.eu, linha: 1 }); return L;
  }
}
