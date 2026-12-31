// MODOS: contra o relógio com o fantasma do recorde, eliminação e passeio livre
import { T, MATC } from './geo.js';
import { P, PASSO } from './pista.js';
import { Carro, MODELOS } from './carro.js';
import { efeito } from './som.js';
import { Fuga } from './fuga.js';
const HZ = 10, cl = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const MODOS = ['corrida', 'tempo', 'elimina', 'passeio', 'fuga', 'dupla'], NOMES = ['Corrida', 'Contra o relógio', 'Eliminação', 'Passeio livre', 'Fuga da polícia', 'Em dupla'];
export const chave = k => 'bonde-fantasma-r2-' + k;
// ---------- fantasma: posição em centímetros, só a diferença de um quadro para o outro ----------
export class Gravador {
  constructor() { this.q = []; this.ac = 0; }
  passo(c, dt) { this.ac += dt; if (this.ac < 1 / HZ && this.q.length) return; this.ac = this.q.length ? this.ac - 1 / HZ : 0; if (this.q.length < HZ * 900) this.q.push([c.p.x, c.p.y, c.p.z, c.yaw, c.pit, c.l.e]); }
  // devolve texto pronto para guardar
  fecha(c, t) { const q = this.q, o = q[0]; if (!o || q.length < 30) return null; const d = new Int16Array(q.length * 6); let a = [0, 0, 0]; q.forEach((f, i) => { for (let j = 0; j < 3; j++) { const v = cl(Math.round((f[j] - o[j]) * 100) - a[j], -32000, 32000); d[i * 6 + j] = v; a[j] += v; } d[i * 6 + 3] = Math.round(wrap(f[3]) * 1e4); d[i * 6 + 4] = Math.round(cl(f[4], -1, 1) * 1e4); d[i * 6 + 5] = Math.round(f[5] * 10); }); const b = new Uint8Array(d.buffer); let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096)); return JSON.stringify({ n: P.n, m: c.m.id, t, o: o.slice(0, 3).map(v => +v.toFixed(2)), d: btoa(s) }); }
}
export const guardado = k => { try { const f = JSON.parse(localStorage.getItem(chave(k))); return f && f.n === P.n && f.t > 0 ? f : null; } catch { return null; } };
export class Fantasma {
  constructor(C, f) {
    this.C = C; this.t = f.t; const s = atob(f.d), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); const d = new Int16Array(b.buffer), n = d.length / 6 | 0, a = [0, 0, 0]; this.q = []; for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) a[j] += d[i * 6 + j]; this.q.push([f.o[0] + a[0] / 100, f.o[1] + a[1] / 100, f.o[2] + a[2] / 100, d[i * 6 + 3] / 1e4, d[i * 6 + 4] / 1e4, d[i * 6 + 5] / 10]); }
    const c = this.c = new Carro(C.cena, MODELOS.find(m => m.id === f.m) || MODELOS[0], 'Fantasma', C.efx), m = this.mat = MATC.clone(); m.onBeforeCompile = MATC.onBeforeCompile; m.customProgramCacheKey = () => MATC.customProgramCacheKey() + 'fant'; Object.assign(m, { transparent: true, opacity: .34, color: new T.Color('#9fd4ff') }); c.largar(4, 0); c.g.traverse(o => { if (o.isMesh) { o.castShadow = false; if (o.material === MATC) o.material = m; else o.visible = false; } }); this.k = 0; this.dif = null;
  }
  // o carro transparente na posição do recorde neste mesmo tempo de prova
  passo(t, dt) {
    const c = this.c, x = Math.max(0, t) * HZ, i = Math.min(this.q.length - 2, x | 0), u = Math.min(1, x - i), A = this.q[i], B = this.q[i + 1]; for (const [j, k] of [[0, 'x'], [1, 'y'], [2, 'z']]) c.p[k] = A[j] + (B[j] - A[j]) * u; c.yaw = A[3] + wrap(B[3] - A[3]) * u; c.pit = A[4]; c.q.setFromAxisAngle(new T.Vector3(0, 1, 0), -c.yaw); c.l.i = c.l.e = A[5]; c.vf = Math.hypot(B[0] - A[0], B[2] - A[2]) * HZ; c.in.fr = 0; const e = this.C.eu, d = c.p.distanceTo(e.p); c.g.visible = d < 420 && t < this.t + .5; c.desenhar(dt, t); c.sombra.visible = c.facho.visible = c.lb.visible = false; if (c.neon) c.neon.visible = false; this.mat.opacity = .36 * cl((d - 2.5) / 7, .12, 1);
    // diferença de tempo no mesmo ponto da pista
    const s = e.l.e; while (this.k < this.q.length - 1 && this.q[this.k][5] < s) this.k++; if (e.l.r < 0) { const a = this.q[Math.max(0, this.k - 1)][5], b = this.q[this.k][5]; this.dif = t - (this.k - 1 + (b > a ? cl((s - a) / (b - a), 0, 1) : 0)) / HZ; }
  }
  tira() { this.C.cena.remove(this.c.g); this.C.cena.remove(this.c.sombra); this.mat.dispose(); }
}
// ---------- eliminação: a cada volta do relógio, quem está por último sai ----------
export function comecaModo(C) {
  C.fant?.tira(); C.fant = null; C.grav = null; const eu = C.eu; C.corte = 0; C.vivos = C.carros.length; for (const c of C.carros) c.fora = 0;
  if (C.modo === 'elimina') { C.gap = cl((P.fim - 10) * PASSO / 34 * .8 / Math.max(1, C.carros.length - 1), 16, 40); C.corte = C.gap + 8; }
  if (C.modo === 'tempo' && !C.rede) { C.grav = new Gravador(); const f = guardado(P.num); if (f) C.fant = new Fantasma(C, f); }
  if (C.modo === 'passeio') eu.livre = 1; if (P.aberto) eu.largar(C.ondeLivre ?? 1238, C.ondeLivre === undefined ? 1.8 : 0, 0);
  if (C.modo === 'fuga') C.fuga = new Fuga(C);
}
// quem saiu encosta na direita e para
export function encosta(c) { const lado = P.w[c.l.i] / 2 - (P.rua[c.l.i] || 0) - 1.1, k = (lado - c.l.lat) * .22 - (c.yaw - c.l.a); c.in.dir = cl(wrap(k), -.7, .7); c.in.ac = 0; c.in.fr = c.vf > 9 ? .45 : c.vf > .5 && c.l.lat > lado - 1.6 ? .8 : 0; if (c.vf < 7 && c.l.lat < lado - 1.6) c.in.ac = .5; c.in.nitro = 0; c.in.drift = 0; }
// aplica um corte: no jogo com amigos quem decide é o dono da sala, e os outros só recebem
export function corta(C, c, vivos) {
  if (!c || c.fora) return; const eu = C.eu; c.fora = C.t || 1; C.vivos = vivos; C.classificar(); const so = vivos === 1 && !eu.fora && !eu.fim;
  if (c === eu) { eu.fim ||= C.t; if (C.estado !== 'fim') C.acabou(eu, vivos + 1); } else if (so) { eu.fim = C.t; C.acabou(eu, 1); } else if (C.estado === 'corre') C.ui.aviso(`${c.nomeReal || c.nome} saiu. Restam ${vivos}`);
}
export function passoModo(C, dt) {
  const eu = C.eu, corre = C.estado === 'corre';
  if (corre && C.modo === 'tempo') C.grav?.passo(eu, dt);
  if (corre && C.modo === 'passeio') { eu.casco = Math.max(eu.casco ?? 100, 25); if (!P.aberto && eu.l.r < 0 && eu.l.i >= P.fim + 2 && eu.chao) { eu.largar(12, 2, 8); C.ui.aviso('Fim da rua. De volta ao começo'); } }
  C.fuga?.passo(dt);
  if (C.modo !== 'elimina' || !corre && !C.rede?.host) return; C.corte -= dt;
  if (C.corte > 0) { const s = Math.ceil(C.corte); if (corre && s <= 3 && s !== C.cs) { C.cs = s; efeito('conta'); } return; }
  if (C.rede && !C.rede.host) { C.corte = 0; return; }
  const v = C.ord.filter(c => !c.fora && !c.fim), ult = v.at(-1); C.corte += C.gap; C.cs = 0; if (!ult || v.length < 2) return; C.rede?.manda({ t: 'corte', b: ult.rid, n: v.length - 1, c: C.corte }); corta(C, ult, v.length - 1);
}
