// PILOTO: como os rivais dirigem. Traçado de corrida, vácuo, bote, defesa de posição e erro de gente.
import { P, PASSO, Z, ponto, limite, adiante, segura, MU } from './pista.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);
// agr: o quanto força a barra; frio: o quanto não erra; tarde: o quanto adia a freada; rua: gosto por caminho alternativo
// pavio: quão rápido se irrita; medo: quanto espaço deixa; chuva, larga e fim: ritmo no molhado, no começo e no final; nit: quando gasta o nitro
export const JEITO = { 'Dona Fumaça': { agr: .85, frio: .45, tarde: .8, rua: .9, pavio: 1.3, medo: .1, chuva: .965, larga: 1.03, fim: .985, nit: 'saida' }, 'Zé Caldeira': { agr: .6, frio: .35, tarde: 1, rua: 1.3, pavio: .9, medo: .2, chuva: .95, larga: 1.01, fim: .995, nit: 'sempre' }, 'Maré Alta': { agr: .45, frio: .85, tarde: .5, rua: .8, pavio: .5, medo: .5, chuva: 1.03, larga: .98, fim: 1.035, nit: 'fim' }, 'Tia do Grave': { agr: 1, frio: .55, tarde: .7, rua: 1, pavio: 1.6, medo: 0, chuva: .98, larga: 1.01, fim: 1.005, nit: 'ataque' }, 'Seu Bandeira': { agr: .25, frio: .95, tarde: .3, rua: .6, pavio: .3, medo: 1, chuva: 1.04, larga: .985, fim: 1.015, nit: 'reta' } }, NORMAL = { agr: .5, frio: .7, tarde: .5, rua: 1, pavio: 1, medo: .3, chuva: 1, larga: 1, fim: 1, nit: 'sempre' };
// o traçado: um elástico esticado dentro da rua, que abre antes da curva, beija o lado de dentro e abre na saída
function tracado() {
  if (P.lin?.de === P.x) return P.lin; const n = P.n, L = new Float32Array(n), M = new Float32Array(n), X = new Float64Array(n), Y = new Float64Array(n), C = P.a.map(Math.cos), S = P.a.map(Math.sin);
  for (let i = 0; i < n; i++) M[i] = Math.max(.6, (P.pista.pedagio ? Math.min(20, P.w[i]) : P.w[i]) / 2 - P.rua[i] - 1.75);
  for (const s of [12, 6, 3, 1]) for (let q = 0; q < 70; q++) { for (let i = 0; i < n; i++) { X[i] = P.x[i] + C[i] * L[i]; Y[i] = P.z[i] + S[i] * L[i]; } for (let i = s; i < n - s; i++) { const mx = (X[i - s] + X[i + s]) / 2 - X[i], mz = (Y[i - s] + Y[i + s]) / 2 - Y[i]; L[i] = cl(L[i] + (mx * C[i] + mz * S[i]) * .5, -M[i], M[i]); } for (let i = 1; i < n - 1; i++) L[i] = (L[i - 1] + 2 * L[i] + L[i + 1]) / 4; }
  for (let i = 0; i < n; i++) { X[i] = P.x[i] + C[i] * L[i]; Y[i] = P.z[i] + S[i] * L[i]; } const K = new Float32Array(n); for (let i = 3; i < n - 3; i++) { const ax = X[i] - X[i - 3], az = Y[i] - Y[i - 3], bx = X[i + 3] - X[i], bz = Y[i + 3] - Y[i], la = Math.hypot(ax, az), lb = Math.hypot(bx, bz); K[i] = Math.atan2(ax * bz - az * bx, ax * bx + az * bz) / ((la + lb) / 2); }
  // velocidade que cada ponto aguenta, e a freada contada de trás para a frente
  const V = [0, 1].map(m => { const v = new Float32Array(n).fill(99); for (let i = 0; i < n; i++) { const k = Math.abs(K[i]) * .72 + Math.abs(P.k[i]) * .28; if (k > .004) v[i] = Math.sqrt(MU * .98 * segura(i, m) / k); } for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * 9.4 * segura(i, m) * PASSO)); return v; });
  return P.lin = { de: P.x, L, V, M };
}
export function pilotar(C, c, dt) {
  const I = c.in, s = c.l.s, raw = c.l.raw, v = c.vf || 0, T = tracado(), J = c.jeito ||= JEITO[c.nomeReal || c.nome] || NORMAL, niv = C.nivel, eu = c === C.eu, i = cl(c.l.e, 0, P.n - 2), t = C.t, no = c.l.r < 0;
  let vaoPerto = 0, km = 0; for (let j = 0; j < 26; j++) { const k = adiante(raw, j) | 0; if (P.vao[k]) { vaoPerto = 1; break; } km = Math.max(km, Math.abs(P.k[k]) * (1 - j / 60)); }
  // próxima curva: para que lado, e a que distância
  if (!(c.tv > t)) { c.tv = t + .4; c.cv = 0; c.dc = 99; for (let j = 2; j < 42 && i + j < P.n; j++) if (Math.abs(P.k[i + j]) > .009) { c.cv = Math.sign(P.k[i + j]); c.dc = j * PASSO; break; } if (!(c.tf > t)) { c.tf = t + rnd(3, 7); c.faixa = rnd(-1, 1) * 1.3; } }
  const M = T.M[i], fr = Math.min(P.n - 2, i + 3 + v * .12 | 0); let alvo = no ? T.L[fr] * .85 + c.faixa : c.faixa * .3, folga = 1, freia = 0;
  if (vaoPerto) alvo = c.faixa * .4;
  // quem está perto na mesma rua
  let A = null, B = null, da = 1e9, db = 1e9; for (const o of C.carros) { if (o === c || o.caiu || o.l.r !== c.l.r) continue; const d = (o.l.s - s) * PASSO; if (d > 0 && d < da) { da = d; A = o; } if (d <= 0 && -d < db) { db = -d; B = o; } }
  const time = C.equipe, rival = o => o && !(time && o.time === c.time);
  // REAÇÃO AO QUE VOCÊ FAZ: revida ultrapassagem, tira o seu vácuo, pisca o farol e buzina quando você segura a fila
  const E = C.eu, contra = !eu && !E.fim && rival(E), dE = (s - E.l.s) * PASSO, junto = contra && E.l.r === c.l.r; if (contra) {
    c.raiva = Math.max(c.raiva0 || 0, (c.raiva || 0) - dt * .005 / J.pavio); if (c.dE0 !== undefined && c.dE0 > .5 && dE < -.5 && dE > -12 && t > 12 && !(c.troco > t - 8)) { if (Math.random() < .3 + J.agr * .45) c.troco = t + 6; } if (Math.abs(dE) < 90) c.dE0 = Math.abs(dE) < .5 && c.dE0 !== undefined ? c.dE0 : dE; else c.dE0 = undefined;
    // você colado no vácuo dele por muito tempo: ele muda de linha uma vez para te deixar no vento
    c.colado = junto && dE > 4 && dE < 17 && Math.abs(E.l.lat - c.l.lat) < 1.6 ? (c.colado || 0) + dt : Math.max(0, (c.colado || 0) - dt * 2); if (c.colado > 3.2 - niv * .5 && J.frio > .5 && !(c.tira > t - 7)) { c.tira = t + 1.9; c.tl2 = c.l.lat > 0 ? -1 : 1; }
    // ele atrás, com pressa: farol e buzina
    c.fila = junto && dE < -4 && dE > -15 && Math.abs(E.l.lat - c.l.lat) < 2.2 && v > 9 ? (c.fila || 0) + dt : 0; if (c.fila > 2.6 - J.agr && !(c.pisca > t - (13 - J.pavio * 4)) && J.agr > .4) { c.pisca = t + .95; C.avisaFarol?.(c); }
  }
  if (no && !vaoPerto) {
    // BOTE: cola no vácuo, escolhe o lado e vai; de preferência por dentro da próxima curva
    if (A && da < 34 && !(c.bote > t)) { const ch = v - (A.vf || 0); if (da > 9 + Math.max(0, ch) * 1.1 && ch > -4 && km < .008) { alvo = A.l.lat; } else if (ch > -2 && !(c.pens > t)) { const h = c.cv || (A.l.lat > 0 ? -1 : 1), cabe = l => M - l * A.l.lat; let l = cabe(h) > 2.6 ? h : cabe(-h) > 2.6 ? -h : 0; if (l) { c.bote = t + 3.2; c.lado = l; c.quem = A; } else c.pens = t + .8; } }
    if (c.bote > t && c.quem && !c.quem.caiu) { const d = (c.quem.l.s - s) * PASSO; if (d < -6 || d > 40) c.bote = 0; else { alvo = c.quem.l.lat + c.lado * 3; folga = 1 + .05 * J.tarde; } }
    // DEFESA: um movimento só, para o lado de dentro, quando alguém chega embalado
    else if (rival(B) && db < 20 && db > 4 && (B.vf || 0) > v - 1.5) { if (!(c.def > t) && !(c.defp > t)) { c.defp = t + rnd(5, 9); if (Math.random() < J.agr * [.35, .65, .95][niv] + (B === C.eu ? (c.raiva || 0) * .5 : 0)) { c.def = t + 2.6; c.dl = cl(c.cv && c.dc < 130 ? c.cv * M * .75 : B.l.lat, -M, M); } } if (c.def > t) alvo = alvo * .3 + c.dl * .7; }
    if (c.tira > t && !(c.bote > t)) alvo = cl(c.l.lat + c.tl2 * 2.4, -M, M);
    // lado a lado: respeita a largura do outro; quem é bravo encosta
    for (const o of C.carros) { if (o === c || o.caiu || o.l.r >= 0) continue; const d = Math.abs(o.l.s - s) * PASSO; if (d > 5.2) continue; const dl = c.l.lat - o.l.lat, q = o === C.eu && c.raiva > .55 && (t % 7) < 2.6 || c.bronca === o && c.broncaT > t ? 1.35 : J.agr > .8 && niv === 2 && rival(o) ? 1.75 : 2.3 + J.medo * .4; if (Math.abs(alvo - o.l.lat) < q || Math.sign(alvo - o.l.lat) !== Math.sign(dl || 1)) alvo = o.l.lat + (dl >= 0 ? 1 : -1) * q; }
  }
  // ERRO: chega tarde na freada e espalha; mais comum com alguém pressionando
  const vb = T.V[c.molhado ? 1 : 0], vmA = no ? vb[Math.min(P.n - 2, i + 1)] : limite(raw, c.molhado) * 1.02, freada = no && v > vmA * .97 && v > 17;
  if (freada && !(c.errou > t) && !eu) { c.errou = t + 9; const p = [.2, .12, .06][niv] * (1.5 - J.frio) * (B && db < 14 ? 1.8 : 1) * (B === C.eu && c.colado > 2 ? 1.5 - J.frio * .5 : 1) * (c.molhado ? 1.6 : 1); if (Math.random() < p) { c.er = t + rnd(.35, .7); c.el = -(c.cv || 1); } }
  if (c.er > t) { folga = 1.35; alvo += c.el * 2.2; }
  // caminho livre: compara faixas e foge de quem vai fechar a passagem nos próximos segundos
  if (no) {
    if (!(c.tl > t)) { c.tl = t + .12; let mel = 1e9, bom = alvo, seco = 0; const obs = []; const ve = (d, l, w, vo) => { const ch = v - vo; if (d < -3 || ch < 1.5 && d > 3) return; const tt = Math.max(0, d - 4) / Math.max(1.5, ch); if (tt < (vo < -2 ? 3.8 : 2.7)) obs.push([tt, l, w + (vo < -2 ? .25 : 0)]); };
      for (const o of C.traf) if (o.m.visible && o.lat < 50) { const d = (o.s - s) * PASSO; if (d < 210) ve(d - (o.meio || 2), o.pre || o.la === undefined || o.la === null ? o.lat : o.lat * .6 + o.la * .4, o.bus || o.bau ? 2.5 : o.moto ? 1.6 : 2.1, o.cr ? 0 : (o.va ?? o.v)); }
      for (const o of C.carros) if (o !== c && !o.caiu && o.l.r < 0) ve((o.l.s - s) * PASSO, o.l.lat, o.destruido > 0 || o.solto3 ? 2.9 : 2.15, o.vf || 0);
      for (let k = -4; k <= 4; k++) for (const base of k ? [0] : [0, alvo]) { const l = k ? M * k / 4 : cl(base, -M, M); let q = (l > (c.vhi ?? 99) - 1.4 || l < (c.vlo ?? -99) + 1.4 ? 70 : 0) + Math.abs(l - alvo) * 1.1 + Math.abs(l - c.l.lat) * .35 + (P.rua[i] > 0 && l < -1.4 ? 1.6 : 0), p = 9; for (const [tt, lo, w] of obs) { const f = Math.abs(l - lo); if (f < w) { q += (w - f + .6) * 26 / (tt + .35); p = Math.min(p, tt); } const e = c.l.lat; if (tt < .9 && (lo - e) * (lo - l) < 0 && Math.abs(lo - e) > .4) q += 60; } if (q < mel) { mel = q; bom = l; seco = p; } } c.bom = bom; c.seco = seco; }
    // barreira de evento: enxerga o estreitamento de longe e vai fechando para o lado aberto
    if (P.lo) { let a = -99, b = 99; for (let k = -1; k < 5 + v * .5; k++) { const u = cl(i + k, 0, P.n - 1) | 0; if (P.desvio && u > P.desvio.r.de - 3) break; a = Math.max(a, P.lo[u]); b = Math.min(b, P.hi[u]); } c.vlo = a; c.vhi = b; } else c.vlo = -99, c.vhi = 99;
    // só sai do traçado quando precisa
    if (c.seco < 9 || Math.abs(c.bom - alvo) > .3) alvo = c.bom; if (c.seco < 1.25) freia = 1;
    alvo = C.briga.desviar(c, alvo); for (const o of C.ofis) if ((c.furo || c.perdeu > 3 && c.pecas < 6) && o.s > s && o.s - s < 14) alvo = o.lat;
    alvo = cl(alvo, -M - .5, M + .5); if (c.vlo > -90 || c.vhi < 90) alvo = c.vhi - c.vlo < 3.4 ? (c.vlo + c.vhi) / 2 : cl(alvo, c.vlo + 1.6, c.vhi - 1.6);
    // pedágio: escolhe uma cabine de longe e não troca mais
    const pd = P.pista.pedagio; if (pd && s > pd - 46 && s < pd + 5) { const dx = (P.w[pd] - 2) / 5; if (c.guiche === undefined) c.guiche = cl(Math.round(c.l.lat / dx + rnd(-.3, .3)), -2, 2); alvo = c.guiche * dx; if (s > pd - 22 && Math.abs(c.l.lat - alvo) > 1.6) freia = v > 24 ? 1 : 0; } else c.guiche = undefined;
  }
  c.mira = c.mira === undefined || c.mr !== c.l.r ? c.l.lat : c.mira + cl(alvo - c.mira, -1, 1) * Math.min(1, Math.abs(alvo - c.mira)) * dt * (2.6 + v * .07); c.mr = c.l.r;
  // rival esperto também conhece os atalhos
  let q; if (no) for (const r of P.ramos) if (c.l.i > r.de - 24 && c.l.i < r.de + 6) { if (q) break; if (P.lo && P.desvio?.r !== r && P.desvio && r.de > P.desvio.a - 4 && r.de < P.desvio.ate + 20) continue; if (!c.sorte?.has?.(r)) (c.sorte = c.sorte?.has ? c.sorte : new Map()).set(r, c.forca ?? Math.random() < [.08, .16, .26][niv] * J.rua * (A && da < 22 ? 1.5 : 1) * (contra && dE < -60 ? 1.4 : 1)); if (c.sorte.get(r) || P.desvio?.r === r) q = c.l.i < r.de - 9 ? ponto(raw + 2.6 + v * .1, r.lado * (P.w[r.de] / 2 - 2.4)) : ponto(r.b0 + Math.max(2, raw - r.de + 3 + v * .06)); }
  const porR = !!q; q ||= ponto(adiante(raw, 2.6 + v * .1), c.mira); const d = Math.atan2(q.x - c.p.x, -(q.z - c.p.z)) - c.yaw, e = Math.atan2(Math.sin(d), Math.cos(d)); I.dir = cl(e * 2.6, -1, 1);
  const vm = (porR ? Math.min(vmA, limite(raw, c.molhado)) : vmA) * (eu ? .95 : [.78, .87, .96][niv] + (J.tarde - .5) * .025) * folga;
  I.ac = v < vm && !freia ? 1 : 0; I.fr = v > vm + 2 || freia && v > 9 ? 1 : 0; I.drift = 0; const quer = A && da < 60 || B && db < 25 || i > P.fim - 160;
  I.nitro = c.nitro > (quer ? .3 : .75) && km < .004 && !vaoPerto && !freia && v < vm - 3 ? 1 : (I.nitro && c.nitro > .05 && km < .006 && !freia ? 1 : 0);
  // cada um gasta o nitro na sua hora
  if (I.nitro && !eu && !(c.troco > t)) { const pg = s / P.fim, N = J.nit; if (N === 'fim' && pg < .62 && c.nitro < .97 || N === 'ataque' && !(A && da < 45) && c.nitro < .95 && i < P.fim - 160 || N === 'reta' && c.dc < 110 || N === 'saida' && v > vm - 7 && !c.ligN) I.nitro = 0; } c.ligN = I.nitro; if (c.troco > t && c.nitro > .08 && km < .005 && !freia && !vaoPerto) I.nitro = 1;
  const dif = s - C.eu.l.s, pg = cl(s / P.fim, 0, 1); c.elastico = eu ? 1 : c.hab * cl(1 - dif * .0009, .92, 1.08) * (J.larga + (J.fim - J.larga) * pg) * (c.molhado ? J.chuva : 1) * (c.troco > t ? 1.03 : 1);
}
