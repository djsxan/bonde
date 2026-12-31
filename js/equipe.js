// EQUIPE: corrida em duplas contra o computador. O parceiro corre no carro dele, ouve a sua ordem e responde quando dá para cumprir.
import { P, PASSO } from './pista.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, nome = c => c.nomeReal || c.nome, um = l => l[Math.random() * l.length | 0];
export const ORDENS = [['livre', 'Livre'], ['protege', 'Protege'], ['abre', 'Abre caminho'], ['ataca', 'Ataca']];
const SIM = { livre: ['Fechado, vou na minha', 'Cada um no seu ritmo'], protege: ['Deixa que eu seguro atrás', 'Pode ir, ninguém passa por mim'], abre: ['Vem na minha traseira', 'Vou na frente, cola em mim'], ataca: ['Vou para cima dele', 'Deixa esse comigo'] };
// quem corre com quem: o parceiro escolhido fica com você e os outros quatro formam duas duplas
export function duplas(C, parceiro) {
  const L = C.carros, par = L.find(c => c.nome === parceiro && c !== C.eu) || L.find(c => c !== C.eu); let k = 0; C.equipe = 3; C.par = par; C.ordem = 'livre'; C.duT = 0; for (const c of L) { c.time = c === C.eu || c === par ? 0 : 1 + (k++ >> 1); c.ordem = 'livre'; c.manT = c.solT = 0; } par.ordT = -99; par.falT = 6;
}
// o parceiro sai do lado de você
export const poeAoLado = (l, n) => { const i = l.findIndex(c => c.nome === n), j = l.length - 2; if (i >= 0 && j > 0) [l[i], l[j]] = [l[j], l[i]]; return l; };
export const PARCEIROS = ['Zé Caldeira', 'Dona Fumaça', 'Maré Alta', 'Tia do Grave', 'Seu Bandeira'];
export function mandar(C, o) { const c = C.par; if (!c || C.estado !== 'corre' || c.fim || !SIM[o]) return false; if (c.ordem === o) return true; c.ordem = C.ordem = o; c.ordT = C.t; c.manT = c.solT = 0; c.fecha = undefined; const d = (C.eu.l.s - c.l.s) * PASSO; C.narr?.fala(`${nome(c)}: ${d > 160 && o !== 'livre' ? 'estou longe, já chego' : um(SIM[o]).replace(/^./, x => x.toLowerCase())}`, 3); return true; }
const inimigos = (C, c) => C.carros.filter(o => o.time !== c.time && !o.fim && !o.caiu && !(o.destruido > 0));
export function guia(C, c, dt) {
  if (!C.equipe || C.rede || c === C.eu || c.fim) return; const t = C.t, I = c.in, meu = c === C.par, L = C.carros.find(o => o !== c && o.time === c.time); if (!L) return;
  // as outras duplas também jogam juntas: quem está pior ajuda quem está melhor
  if (!meu && !(c.penT > t)) { c.penT = t + 1.2; const d = (L.l.s - c.l.s) * PASSO; c.ordem = C.nivel && d > 0 && d < 75 && !L.fim && inimigos(C, c).some(o => { const q = (L.l.s - o.l.s) * PASSO; return q > 0 && q < 45; }) ? 'protege' : 'livre'; }
  c.fecha = undefined; c.embalo = 1; if (c.solto3 || L.fim || c.jog) return; const v = c.vf || 0, vl = L.vf || 0, d = (c.l.s - L.l.s) * PASSO, teto = x => { if (v > x) { I.ac = 0; I.nitro = 0; if (v > x + 3.5) I.fr = 1; } }, ajuda = k => { c.elastico *= k; c.garra += .06; }, op = inimigos(C, c);
  // com uma ordem na mão ele não some: longe atrás, vem no limite do carro; longe na frente, espera
  if (meu && c.ordem !== 'livre') { if (d < -22) { const k = cl((-d - 22) / 150, 0, 1); c.embalo = 1.03 + .1 * k; c.elastico *= 1 + .13 * k; c.garra += .15 * k; if (d < -45 && Math.abs(P.k[c.l.e] || 0) < .005 && !I.fr) { c.nitro = Math.max(c.nitro, .2); I.nitro = 1; } } else if (d > 60 && c.ordem !== 'ataca') { teto(Math.max(9, Math.min(vl * .8, 26))); return; } }
  if (c.l.r !== L.l.r && c.ordem !== 'ataca') return;
  const atras = op.filter(o => o.l.r === L.l.r && o.l.s < L.l.s && (L.l.s - o.l.s) * PASSO < 60).sort((a, b) => b.l.s - a.l.s)[0];
  if (c.ordem === 'protege') {
    // fica entre você e quem vem atrás, no lado por onde ele tenta passar
    if (d > -5) { teto(Math.max(vl > 9 ? 9 : 5, vl - cl(d + 9, 2, 9))); if (Math.abs(c.l.lat - L.l.lat) < 2.6 && d < 9) c.fecha = L.l.lat + (c.l.lat > L.l.lat ? 3 : -3); }
    else if (d < -17) ajuda(meu ? cl(1.05 - d * .0009, 1.05, 1.2) : 1.03);
    else { teto(Math.max(10, vl + cl((-9 - d) * .6, -4, 6))); if (atras && atras.l.s < c.l.s && (c.l.s - atras.l.s) * PASSO < 26) { c.manT += dt; c.fecha = c.mFe = (c.mFe ?? c.l.lat) + cl(atras.l.lat - (c.mFe ?? c.l.lat), -3 * dt, 3 * dt); if (c.manT > 2) C.segurou = (C.segurou || 0) + (meu ? dt : 0); } else { c.mFe = c.l.lat; c.manT = 0; } }
  } else if (c.ordem === 'abre') {
    // vai na frente, puxa o vácuo e faz o trânsito encostar
    if (d < 11) { ajuda(cl(1.12 - d * .001, 1.1, 1.24)); if (d > -10 && Math.abs(c.l.lat - L.l.lat) < 2.4) c.fecha = L.l.lat + (c.l.lat > L.l.lat ? 2.9 : -2.9); if (d < -6 && c.nitro > .15 && Math.abs(P.k[c.l.e] || 0) < .004 && !I.fr) I.nitro = 1; } else if (d > 19) teto(Math.max(13, vl + cl((21 - d) * .4, -8, 3)));
  } else if (c.ordem === 'ataca') {
    // alcança quem está na sua frente, passa e segura; solta depois de uns segundos para não travar a pista
    const A = op.filter(o => o.l.s > L.l.s - 1 && (o.l.s - L.l.s) * PASSO < 260).sort((a, b) => a.l.s - b.l.s)[0] || atras; if (!A) { if (d < -12) ajuda(1.08); return; } const q = (c.l.s - A.l.s) * PASSO; c.alvoE = A;
    if (q < 5) { ajuda(cl(1.08 - q * .0008, 1.08, 1.22)); c.bronca = A; c.broncaT = t + .5; if (c.nitro > .2 && q < -4 && Math.abs(P.k[c.l.e] || 0) < .004 && !I.fr) I.nitro = 1; } else if (c.solT > t) { if (d > 30) teto(Math.max(14, vl)); } else if (q < 26) { c.manT += dt; c.fecha = A.l.lat; teto(Math.max(13, (A.vf || 0) * .93)); if (meu) C.segurou = (C.segurou || 0) + dt; if (c.manT > 5) { c.manT = 0; c.solT = t + 6; } } else teto(Math.max(14, vl));
  }
}
// o que ele fala pelo rádio
export function radio(C) {
  const c = C.par, E = C.eu; if (!c || C.rede || C.estado !== 'corre' || C.t < c.falT || c.fim) return; const n = nome(c), op = inimigos(C, c), ds = o => (E.l.s - o.l.s) * PASSO; let f = '';
  const B = op.filter(o => o.l.r === E.l.r && ds(o) > 3 && ds(o) < 16).sort((a, b) => ds(a) - ds(b))[0]; if (B && Math.abs(B.l.lat - E.l.lat) > 1.5) f = `${n}: ${nome(B)} vem pela ${B.l.lat > E.l.lat ? 'direita' : 'esquerda'}`;
  else if (c.ordem === 'ataca' && c.manT > 1.4 && c.alvoE) f = `${n}: segurei ${nome(c.alvoE)}, passa agora`; else if (c.ordem === 'protege' && c.manT > 2.5) f = `${n}: tem gente presa atrás de mim, some daqui`; if (f && C.narr?.fala(f, 2)) c.falT = C.t + 13; else c.falT = C.t + .5;
}
