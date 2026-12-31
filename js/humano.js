// HUMANO: a cabeça de cada rival. Sente pressão, erra de jeitos diferentes, guarda bronca, cobra e briga com os outros.
import { P, PASSO } from './pista.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a), um = l => l[Math.random() * l.length | 0], nome = c => c.nomeReal || c.nome;
const perto = (C, c, m = 200) => Math.abs(c.l.s - C.eu.l.s) * PASSO < m;
const fala = (C, t, p = 1) => C.estado === 'corre' && C.narr?.fala(t, p);
// PRESSÃO: sobe com alguém grudado atrás, mais ainda sendo você, e no fim da corrida; com pista livre, desce
export function sente(C, c, { A, da, B, db, J, niv, v, t, dt, km }) {
  const cola = B && !B.caiu && db < 15 && v > 11 ? 1 - db / 15 : 0, fim = c.l.s > P.fim * .82 ? 1.35 : 1, sobe = cola * (1.25 - J.frio) * (B === C.eu ? .3 : .16) * fim * [1.15, 1, .8][niv];
  c.pr = cl((c.pr || 0) + (cola ? sobe : -.09 * (.6 + J.frio)) * dt, 0, 1);
  // susto: batida logo à frente faz tirar o pé, uns mais, outros quase nada
  if (C.sustos?.length) for (const s of C.sustos) if (!s.viu.has(c)) { const dx = s.x - c.p.x, dz = s.z - c.p.z, f = dx * Math.sin(c.yaw) - dz * Math.cos(c.yaw); if (f > 6 && f < 55 && Math.abs(dx * Math.cos(c.yaw) + dz * Math.sin(c.yaw)) < 7) { s.viu.add(c); if (Math.random() < .35 + J.medo * .6) c.medoT = t + .2 + J.medo * .5; } }
  // ERRO de quem está pressionado, fora da freada: marcha perdida, correção brusca de volante. Quem é frio quase não cai nessa
  if (!c.erro && t > 14 && c.pr > .5 && c.l.r < 0 && !(c.erT > t)) { c.erT = t + 1; if (Math.random() < (c.pr - .4) * [.2, .13, .075][niv] * (1.35 - J.frio)) erra(C, c, km > .006 ? 'volante' : 'marcha', t, B); }
  // cobrança: com a vítima ao alcance, vai para cima
  const q = c.bronca; if (q && c.broncaT > t && !q.caiu && q.l.r === c.l.r) { const d = (q.l.s - c.l.s) * PASSO; if (d > 5 && d < 45 && km < .01) { c.troco = Math.max(c.troco || 0, t + .3); if (d < 26 && !(c.bote > t)) c.pens = 0; } if (d < -4 && d > -24) { c.def = Math.max(c.def || 0, t + .4); c.dl = cl(q.l.lat, -5, 5); } }
}
export function erra(C, c, tipo, t, B) {
  c.erro = { tipo, ate: t + { marcha: .62, volante: 1.1, trava: .8 }[tipo], t0: t, l: Math.random() < .5 ? -1 : 1 }; c.erT = t + 11; c.pr *= .35; c.nErro = (c.nErro || 0) + 1;
  if (perto(C, c, 90)) { const eu = B === C.eu; fala(C, { marcha: [`${nome(c)} errou a marcha`], volante: [`${nome(c)} quase perde a traseira`], trava: [`${nome(c)} travou as rodas na freada`] }[tipo][0] + (eu ? ': sentiu a sua pressão' : ''), 2); }
}
// depois que o piloto decidiu, a mão erra
export function maos(C, c, t) {
  const I = c.in, e = c.erro; if (c.larg0 > t) { I.ac = 0; I.nitro = 0; }
  if (c.medoT > t && c.vf > 12) { I.ac = 0; I.nitro = 0; }
  if (!e) return; if (e.ate < t || c.solto3 || c.caiu) { c.erro = null; return; } const u = t - e.t0; I.nitro = 0;
  if (e.tipo === 'marcha') I.ac = 0; else if (e.tipo === 'volante') { I.dir = cl(I.dir + e.l * Math.sin(u * 7.4) * .42 * (1 - u / 1.25), -1, 1); I.ac *= u > .25 ? .35 : 1; } else if (e.tipo === 'trava') { I.ac = 0; I.fr = 1; I.dir *= .45; if (c.vf > 9 && c.p.distanceToSquared(C.eu.p) < 8100) C.poeira(c, .8); if (c.vf < 11) e.ate = 0; }
}
// largada: cada um solta a embreagem no seu tempo; de vez em quando alguém patina
export function larga(c, J, niv) { c.pr = 0; c.erro = null; c.erT = 0; c.nErro = 0; c.medoT = 0; c.deve = 0; c.bronca = null; c.broncaT = 0; c.larg0 = Math.random() < .09 ? rnd(.6, .95) : rnd(.03, [.5, .36, .22][niv]) * (1.3 - J.frio * .6); }
// bateram: quem levou guarda; se quem bateu já estava devendo o troco, a conta fecha
export function toque(C, quem, vitima, r) {
  const t = C.t, eu = C.eu; if (quem.ia && (quem.bronca === vitima && quem.broncaT > t || vitima === eu && quem.deve > 0 && quem.raiva > .4)) {
    if (!(quem.pagoT > t)) { quem.pagoT = t + 6; if (vitima === eu) { quem.deve--; quem.raiva = Math.max(quem.raiva0 || 0, quem.raiva - .34); fala(C, um([`${nome(quem)} deu o troco em você`, `${nome(quem)} cobrou a batida`]), 2); } else { quem.bronca = null; quem.broncaT = 0; if (perto(C, quem)) fala(C, `${nome(quem)} deu o troco em ${nome(vitima)}`); } } if (vitima.ia && Math.random() < .5) return; }
  if (vitima.ia && vitima !== eu) { if (quem === eu) vitima.deve = Math.min(3, (vitima.deve || 0) + 1); else { const novo = vitima.bronca !== quem || !(vitima.broncaT > t); vitima.bronca = quem; vitima.broncaT = t + 16 + r; if (novo && perto(C, vitima, 160)) fala(C, um([`${nome(quem)} bateu em ${nome(vitima)}. Vai ter volta`, `${nome(vitima)} não gostou da pancada de ${nome(quem)}`])); } }
}
// DUELO: dois rivais juntos por alguns segundos passam a disputar entre si, trocam de posição e perdem um pouco de tempo com isso
export function duelos(C, dt) {
  if (C.modo !== 'corrida' && C.modo !== 'elimina' || C.rede) return; const t = C.t, D = C.duelo;
  if (D) { const { a, b } = D, d = Math.abs(a.l.s - b.l.s) * PASSO, vivo = !a.fim && !b.fim && !a.caiu && !b.caiu && !(a.destruido > 0) && !(b.destruido > 0); const f = a.l.s > b.l.s ? a : b; if (f !== D.f && d > 5) { D.f = f; D.n++; if (D.n === 2 && perto(C, f, 160)) fala(C, `${nome(f)} devolve a ultrapassagem`); } if (t > D.ate || !vivo || d > 34) { a.duelo = b.duelo = null; C.duelo = null; C.dueT = t + rnd(9, 18); } return; }
  if (t < 12 || C.dueT > t) return; C.dq = (C.dq || 0) - dt; if (C.dq > 0) return; C.dq = .5; const L = C.ord, ant = C.dPar ||= new Map();
  for (let k = 0; k < L.length - 1; k++) { const a = L[k], b = L[k + 1], id = nome(a) < nome(b) ? nome(a) + nome(b) : nome(b) + nome(a); if (a === C.eu || b === C.eu || a.fim || b.fim || a.l.r !== b.l.r || C.equipe && a.time === b.time) continue; const d = (a.l.s - b.l.s) * PASSO; if (d > 15) { ant.delete(id); continue; } const n = (ant.get(id) || 0) + 1; ant.set(id, n); if (n > 5) { ant.clear(); C.duelo = { a, b, f: a, n: 0, ate: t + rnd(14, 24) }; a.duelo = b; b.duelo = a; C.nDuelo = (C.nDuelo || 0) + 1; if (perto(C, a, 260)) fala(C, um([`${nome(b)} e ${nome(a)} brigam pelo ${k + 1}º lugar`, `${nome(b)} cola em ${nome(a)}: vale o ${k + 1}º`])); return; } }
}
