// PILOTO: como os rivais dirigem. Traçado de corrida, vácuo, bote, defesa de posição e erro de gente.
import { P, PASSO, Z, ponto, limite, adiante, segura, estica, MU } from './pista.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);
// agr: o quanto força a barra; frio: o quanto não erra; tarde: o quanto adia a freada; rua: gosto por caminho alternativo
// pavio: quão rápido se irrita; medo: quanto espaço deixa; chuva, larga e fim: ritmo no molhado, no começo e no final; nit: quando gasta o nitro
export const JEITO = { 'Dona Fumaça': { agr: .85, frio: .45, tarde: .8, rua: .9, pavio: 1.3, medo: .1, chuva: .965, larga: 1.03, fim: .985, nit: 'saida' }, 'Zé Caldeira': { agr: .6, frio: .35, tarde: 1, rua: 1.3, pavio: .9, medo: .2, chuva: .95, larga: 1.01, fim: .995, nit: 'sempre' }, 'Maré Alta': { agr: .45, frio: .85, tarde: .5, rua: .8, pavio: .5, medo: .5, chuva: 1.03, larga: .98, fim: 1.035, nit: 'fim' }, 'Tia do Grave': { agr: 1, frio: .55, tarde: .7, rua: 1, pavio: 1.6, medo: 0, chuva: .98, larga: 1.01, fim: 1.005, nit: 'ataque' }, 'Seu Bandeira': { agr: .25, frio: .95, tarde: .3, rua: .6, pavio: .3, medo: 1, chuva: 1.04, larga: .985, fim: 1.015, nit: 'reta' } }, NORMAL = { agr: .5, frio: .7, tarde: .5, rua: 1, pavio: 1, medo: .3, chuva: 1, larga: 1, fim: 1, nit: 'sempre' };
// o traçado: um elástico esticado dentro da rua, que abre antes da curva, beija o lado de dentro e abre na saída.
// Ele segue a rota do dia inteira: rua principal, desvio pelo bairro e estreitamento.
export function tracado() {
  if (P.lin?.de === P.x && P.lin.ev === P.evs) return P.lin; const N = P.t, L = new Float32Array(N), M = new Float32Array(N), Lo = new Float32Array(N), Hi = new Float32Array(N), rota = [];
  { const D = [...P.desvios].sort((a, b) => a.r.de - b.r.de); let i = 0; for (const d of D) { while (i <= d.r.de + 1) rota.push(i++); for (let j = d.r.b0; j < d.r.b1; j++) rota.push(j); i = d.r.ate - 1; } while (i < P.n) rota.push(i++); }
  for (let i = 0; i < N; i++) { const m = M[i] = Math.max(.6, (P.pista.pedagio ? Math.min(20, P.w[i]) : P.w[i]) / 2 - P.rua[i] * (P.ramo[i] < 0 ? 1 : .55) - 1.75); let a = -m, b = m; if (P.lo && i < P.n) { a = Math.max(a, P.lo[i] + 2.05); b = Math.min(b, P.hi[i] - 2.05); if (b > 40) b = m; if (a > b - .2) a = b = (a + b) / 2; } Lo[i] = a; Hi[i] = b; }
  for (const D of P.desvios) { /* na boca do desvio e na volta dele, a calçada da esquina vira pista */ const r = D.r; for (const [c, d] of [[r.de + 1, -1], [r.ate - 1, 1]]) for (let q = 0; q < 4; q++) { const i = c + d * q, m = P.w[i] / 2 - (q < 2 ? .9 : 1.9); if (r.lado > 0) Hi[i] = Math.max(Hi[i], m); else Lo[i] = Math.min(Lo[i], -m); } }
  const n = rota.length, X = new Float64Array(n), Y = new Float64Array(n), C = rota.map(i => Math.cos(P.a[i])), S = rota.map(i => Math.sin(P.a[i])), l = new Float32Array(n), pos = () => { for (let q = 0; q < n; q++) { const i = rota[q]; X[q] = P.x[i] + C[q] * l[q]; Y[q] = P.z[i] + S[q] * l[q]; } };
  for (const s of [12, 6, 3, 1]) for (let q = 0; q < 70; q++) { pos(); for (let k = s; k < n - s; k++) { const i = rota[k], mx = (X[k - s] + X[k + s]) / 2 - X[k], mz = (Y[k - s] + Y[k + s]) / 2 - Y[k]; l[k] = cl(l[k] + (mx * C[k] + mz * S[k]) * .5, Lo[i], Hi[i]); } for (let k = 1; k < n - 1; k++) if (Math.abs(rota[k + 1] - rota[k - 1]) === 2) l[k] = cl((l[k - 1] + 2 * l[k] + l[k + 1]) / 4, Lo[rota[k]], Hi[rota[k]]); }
  pos(); const K = new Float32Array(n), ds = new Float32Array(n); for (let i = 1; i < n; i++) ds[i - 1] = Math.max(.5, Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1])); for (let i = 3; i < n - 3; i++) { const ax = X[i] - X[i - 3], az = Y[i] - Y[i - 3], bx = X[i + 3] - X[i], bz = Y[i + 3] - Y[i], la = Math.hypot(ax, az), lb = Math.hypot(bx, bz); K[i] = Math.atan2(ax * bz - az * bx, ax * bx + az * bz) / Math.max(6, (la + lb) / 2); }
  // velocidade que cada ponto aguenta, e a freada contada de trás para a frente
  const V = [0, 1].map(m => { const v = new Float32Array(n).fill(99), o = new Float32Array(N).fill(99); for (let q = 0; q < n; q++) { const i = rota[q], est = i < P.n && P.lo && (P.lo[i] > -P.w[i] / 2 + 3 || P.hi[i] < P.w[i] / 2 - 3), k = est ? Math.max(Math.abs(K[q]), Math.abs(K[Math.max(0, q - 2)]), Math.abs(K[Math.min(n - 1, q + 2)])) * 1.15 : Math.abs(K[q]) * .8 + Math.abs(P.k[i]) * .2; if (k > .004) v[q] = Math.sqrt(MU * .98 * segura(i, m) / k); if (est || P.kj[i] > .02) v[q] = Math.min(v[q] * .92, P.kj[i] > .02 ? 99 : 38); } for (let q = n - 2; q >= 0; q--) v[q] = Math.min(v[q], Math.sqrt(v[q + 1] ** 2 + 2 * 9.8 * segura(rota[q], m) * ds[q])); for (let i = P.n; i < N; i++) o[i] = 0; for (let q = 0; q < n; q++) o[rota[q]] = v[q]; return o; });
  for (let q = 0; q < n; q++) L[rota[q]] = l[q]; for (const D of P.desvios) for (let i = D.ate; i < D.r.ate - 1; i++) { L[i] = L[D.r.ate - 1]; for (const v of V) v[i] = v[D.r.ate - 1]; }
  return P.lin = { de: P.x, ev: P.evs, L, V, M, Lo, Hi };
}
export function pilotar(C, c, dt) {
  const I = c.in, s = c.l.s, raw = c.l.raw, v = c.vf || 0, T = tracado(), J = c.jeito ||= JEITO[c.nomeReal || c.nome] || NORMAL, niv = C.nivel, eu = c === C.eu, des = c.l.r >= 0 && P.desvios.some(D => D.r.id === c.l.r), i = des ? c.l.i : cl(c.l.e, 0, P.n - 2), t = C.t, no = c.l.r < 0 || des, es = des ? estica(s) : 1, UM = PASSO * es;
  let vaoPerto = 0, km = 0; for (let j = 0; j < 26; j++) { const k = adiante(raw, j) | 0; if (P.vao[k]) { vaoPerto = 1; break; } km = Math.max(km, Math.abs(P.k[k]) * (1 - j / 60)); }
  // próxima curva: para que lado, e a que distância
  if (!(c.tv > t)) { c.tv = t + .4; c.cv = 0; c.dc = 99; for (let j = 2; j < 42; j++) { const u = adiante(raw, j) | 0; if (Math.abs(P.k[u]) > .009) { c.cv = Math.sign(P.k[u]); c.dc = j * PASSO; break; } } if (!(c.tf > t)) { c.tf = t + rnd(3, 7); c.faixa = rnd(-1, 1) * 1.3; } }
  const M = T.M[i], fr = (u => P.ramo[u] === P.ramo[i] ? u : i)(adiante(i, 3 + v * .12) | 0); let alvo = no ? T.L[fr] * (P.lo && fr < P.n && (P.lo[fr] > -90 || P.hi[fr] < 90) ? 1 : .88) + c.faixa * (P.ramo[i] < 0 ? 1 : .4) : c.faixa * .3, folga = 1, freia = 0;
  if (vaoPerto) alvo = c.faixa * .4;
  // quem está perto na mesma rua
  let A = null, B = null, da = 1e9, db = 1e9; for (const o of C.carros) { if (o === c || o.caiu || o.l.r !== c.l.r) continue; const d = (o.l.s - s) * UM; if (d > 0 && d < da) { da = d; A = o; } if (d <= 0 && -d < db) { db = -d; B = o; } }
  const time = C.equipe, rival = o => o && !(time && o.time === c.time);
  // REAÇÃO AO QUE VOCÊ FAZ: revida ultrapassagem, tira o seu vácuo, pisca o farol e buzina quando você segura a fila
  const E = C.eu, contra = !eu && !E.fim && rival(E), dE = (s - E.l.s) * PASSO, junto = contra && E.l.r === c.l.r; if (contra) {
    c.raiva = Math.max(c.raiva0 || 0, (c.raiva || 0) - dt * .005 / J.pavio); if (c.dE0 !== undefined && c.dE0 > .5 && dE < -.5 && dE > -12 && t > 12 && !(c.troco > t - 8)) { if (Math.random() < .3 + J.agr * .45) c.troco = t + 6; } if (Math.abs(dE) < 90) c.dE0 = Math.abs(dE) < .5 && c.dE0 !== undefined ? c.dE0 : dE; else c.dE0 = undefined;
    // você colado no vácuo dele por muito tempo: ele muda de linha uma vez para te deixar no vento
    c.colado = junto && dE > 4 && dE < 17 && Math.abs(E.l.lat - c.l.lat) < 1.6 ? (c.colado || 0) + dt : Math.max(0, (c.colado || 0) - dt * 2); if (c.colado > 3.2 - niv * .5 && J.frio > .5 && !(c.tira > t - 7)) { c.tira = t + 1.9; c.tl2 = c.l.lat > 0 ? -1 : 1; }
    // ele atrás, com pressa: farol e buzina
    c.fila = junto && dE < -4 && dE > -15 && Math.abs(E.l.lat - c.l.lat) < 2.2 && v > 9 ? (c.fila || 0) + dt : 0; if (c.fila > 2.6 - J.agr && !(c.pisca > t - (13 - J.pavio * 4)) && J.agr > .4) { c.pisca = t + .95; C.avisaFarol?.(c); }
  }
  // no estreito ou chegando na esquina do desvio ninguém tenta passar: forma fila
  let aperta = 0; if (P.lo && c.l.r < 0) for (let k = 0; k < 11; k += 2) { const u = Math.min(P.n - 1, i + k); if (P.lo[u] > -P.w[u] / 2 + 2.5 || P.hi[u] < P.w[u] / 2 - 2.5) { aperta = 1; break; } }
  if (no && !vaoPerto && !aperta) {
    // BOTE: cola no vácuo, escolhe o lado e vai; de preferência por dentro da próxima curva
    if (A && da < 34 && !(c.bote > t)) { const ch = v - (A.vf || 0); if (da > 9 + Math.max(0, ch) * 1.1 && ch > -4 && km < .008) { alvo = A.l.lat; } else if (ch > -2 && !(c.pens > t)) { const h = c.cv || (A.l.lat > 0 ? -1 : 1), cabe = l => M - l * A.l.lat; let l = cabe(h) > 2.6 ? h : cabe(-h) > 2.6 ? -h : 0; if (l) { c.bote = t + 3.2; c.lado = l; c.quem = A; } else c.pens = t + .8; } }
    if (c.bote > t && c.quem && !c.quem.caiu) { const d = (c.quem.l.s - s) * PASSO; if (d < -6 || d > 40) c.bote = 0; else { alvo = c.quem.l.lat + c.lado * 3; folga = 1 + .05 * J.tarde; } }
    // DEFESA: um movimento só, para o lado de dentro, quando alguém chega embalado
    else if (rival(B) && db < 20 && db > 4 && (B.vf || 0) > v - 1.5) { if (!(c.def > t) && !(c.defp > t)) { c.defp = t + rnd(5, 9); if (Math.random() < J.agr * [.35, .65, .95][niv] + (B === C.eu ? (c.raiva || 0) * .5 : 0)) { c.def = t + 2.6; c.dl = cl(c.cv && c.dc < 130 ? c.cv * M * .75 : B.l.lat, -M, M); } } if (c.def > t) alvo = alvo * .3 + c.dl * .7; }
    if (c.tira > t && !(c.bote > t)) alvo = cl(c.l.lat + c.tl2 * 2.4, -M, M);
    // lado a lado: respeita a largura do outro; quem é bravo encosta
    for (const o of C.carros) { if (o === c || o.caiu || o.l.r !== c.l.r) continue; const d = Math.abs(o.l.s - s) * UM; if (d > 5.2) continue; const dl = c.l.lat - o.l.lat, q = o === C.eu && c.raiva > .55 && (t % 7) < 2.6 || c.bronca === o && c.broncaT > t ? 1.35 : J.agr > .8 && niv === 2 && rival(o) ? 1.75 : 2.3 + J.medo * .4; if (Math.abs(alvo - o.l.lat) < q || Math.sign(alvo - o.l.lat) !== Math.sign(dl || 1)) alvo = o.l.lat + (dl >= 0 ? 1 : -1) * q; }
  }
  // ERRO: chega tarde na freada e espalha; mais comum com alguém pressionando
  const vb = T.V[c.molhado ? 1 : 0], vmA = no ? vb[adiante(i, 1) | 0] : limite(raw, c.molhado) * 1.02, freada = no && v > vmA * .97 && v > 17;
  if (freada && !(c.errou > t) && !eu) { c.errou = t + 9; const p = [.2, .12, .06][niv] * (1.5 - J.frio) * (B && db < 14 ? 1.8 : 1) * (B === C.eu && c.colado > 2 ? 1.5 - J.frio * .5 : 1) * (c.molhado ? 1.6 : 1); if (Math.random() < p) { c.er = t + rnd(.35, .7); c.el = -(c.cv || 1); } }
  if (c.er > t) { folga = 1.35; alvo += c.el * 2.2; }
  // caminho livre: compara faixas e foge de quem vai fechar a passagem nos próximos segundos
  if (no) {
    if (!(c.tl > t)) { c.tl = t + .12; let mel = 1e9, bom = alvo, seco = 0; const obs = []; const ve = (d, l, w, vo) => { const ch = v - vo; if (d < -3 || ch < 1.5 && d > 3) return; const tt = Math.max(0, d - 4) / Math.max(1.5, ch); if (tt < (vo < -2 ? 3.8 : 2.7)) obs.push([tt, l, w + (vo < -2 ? .25 : 0)]); };
      for (const o of C.traf) if (o.m.visible && o.lat < 50 && (o.rm ?? -1) === c.l.r) { const d = (o.s - s) * UM; if (d < 210) ve(d - (o.meio || 2), o.pre || o.la === undefined || o.la === null ? o.lat : o.lat * .6 + o.la * .4, o.bus || o.bau ? 2.5 : o.moto ? 1.6 : 2.1, o.cr ? 0 : (o.va ?? o.v)); }
      for (const o of C.carros) if (o !== c && !o.caiu && o.l.r === c.l.r) ve((o.l.s - s) * UM, o.l.lat, o.destruido > 0 || o.solto3 ? 2.9 : 2.15, o.vf || 0);
      for (let k = -4; k <= 4; k++) for (const base of k ? [0] : [0, alvo]) { const l = k ? M * k / 4 : cl(base, -M, M); let q = (l > (c.vhi ?? 99) - 1.4 || l < (c.vlo ?? -99) + 1.4 ? 70 : 0) + Math.abs(l - alvo) * 1.1 + Math.abs(l - c.l.lat) * .35 + (P.rua[i] > 0 && l < -1.4 ? 1.6 : 0), p = 9; for (const [tt, lo, w] of obs) { const f = Math.abs(l - lo); if (f < w) { q += (w - f + .6) * 26 / (tt + .35); p = Math.min(p, tt); } const e = c.l.lat; if (tt < .9 && (lo - e) * (lo - l) < 0 && Math.abs(lo - e) > .4) q += 60; } if (q < mel) { mel = q; bom = l; seco = p; } } c.bom = bom; c.seco = seco; }
    // barreira de evento: enxerga o estreitamento de longe e vai fechando para o lado aberto
    if (P.lo && !des) { let a = -99, b = 99; for (let k = -1; k < 2 + v * .1; k++) { const u = cl(i + k, 0, P.n - 1) | 0; if (P.desvios.some(D => i < D.r.ate - 2 && u > D.r.de - 3)) break; a = Math.max(a, P.lo[u]); b = Math.min(b, P.hi[u]); } c.vlo = a; c.vhi = b; } else c.vlo = -99, c.vhi = 99;
    // só sai do traçado quando precisa
    if (c.seco < 9 || Math.abs(c.bom - alvo) > .3) alvo = c.bom; if (c.seco < (aperta ? 1.6 : 1.25)) freia = 1;
    alvo = C.briga.desviar(c, alvo); if (!des) for (const o of C.ofis) if ((c.furo || c.perdeu > 3 && c.pecas < 6) && o.s > s && o.s - s < 14) alvo = o.lat;
    alvo = cl(alvo, -M - .5, M + .5); if (c.vlo > -90 || c.vhi < 90) alvo = c.vhi - c.vlo < 3.4 ? (c.vlo + c.vhi) / 2 : cl(alvo, c.vlo + 1.6, c.vhi - 1.6);
    // pedágio: escolhe uma cabine de longe e não troca mais
    const pd = P.pista.pedagio; if (pd && s > pd - 46 && s < pd + 5) { const dx = (P.w[pd] - 2) / 5; if (c.guiche === undefined) c.guiche = cl(Math.round(c.l.lat / dx + rnd(-.3, .3)), -2, 2); alvo = c.guiche * dx; if (s > pd - 22 && Math.abs(c.l.lat - alvo) > 1.6) freia = v > 24 ? 1 : 0; } else c.guiche = undefined;
  }
  c.mira = c.mira === undefined || c.mr !== c.l.r ? (des || c.mr >= 0 ? cl(c.l.lat, T.L[i] - 1.5, T.L[i] + 1.5) : c.l.lat) : c.mira + cl(alvo - c.mira, -1, 1) * Math.min(1, Math.abs(alvo - c.mira)) * dt * (2.6 + v * .07); c.mr = c.l.r;
  // rival esperto também conhece os atalhos
  let q; if (c.l.r < 0) for (const r of P.ramos) if (c.l.i > r.de - 24 && c.l.i < r.de + 6 && !r.fora && !P.desvios.some(D => D.r === r)) { if (q) break; if (!c.sorte?.has?.(r)) (c.sorte = c.sorte?.has ? c.sorte : new Map()).set(r, c.forca ?? Math.random() < [.08, .16, .26][niv] * J.rua * (A && da < 22 ? 1.5 : 1) * (contra && dE < -60 ? 1.4 : 1)); if (c.sorte.get(r)) q = c.l.i < r.de - 9 ? ponto(raw + 2.6 + v * .1, r.lado * (P.w[r.de] / 2 - 2.4)) : ponto(r.b0 + Math.max(2, raw - r.de + 3 + v * .06)); }
  const porR = !!q; if (!q) { const u = adiante(raw, 2.6 + v * .1), j = u | 0; q = ponto(u, P.ramo[j] === (P.ramo[c.l.i] ?? -1) ? c.mira : cl(T.L[j] + (c.mira - T.L[i]) * .4, T.Lo[j], T.Hi[j])); } const d = Math.atan2(q.x - c.p.x, -(q.z - c.p.z)) - c.yaw, e = Math.atan2(Math.sin(d), Math.cos(d)); I.dir = cl(e * 2.6, -1, 1);
  const vm = (porR ? Math.min(vmA, limite(raw, c.molhado)) : vmA) * (eu ? C.euRitmo || .95 : [.86, .95, 1.02][niv] + (J.tarde - .5) * .025 + cl(-(s - E.l.s) * .0009, -[.05, .035, .02][niv], [.03, .05, .06][niv])) * folga;
  I.ac = v < vm && !freia ? 1 : 0; I.fr = v > vm + 2 || freia && v > 9 ? 1 : 0; I.drift = 0; const quer = A && da < 60 || B && db < 25 || i > P.fim - 160;
  I.nitro = c.nitro > (quer ? .3 : .75) && km < .004 && !vaoPerto && !freia && v < vm - 3 ? 1 : (I.nitro && c.nitro > .05 && km < .006 && !freia ? 1 : 0);
  // cada um gasta o nitro na sua hora
  if (I.nitro && !eu && !(c.troco > t)) { const pg = s / P.fim, N = J.nit; if (N === 'fim' && pg < .62 && c.nitro < .97 || N === 'ataque' && !(A && da < 45) && c.nitro < .95 && i < P.fim - 160 || N === 'reta' && c.dc < 110 || N === 'saida' && v > vm - 7 && !c.ligN) I.nitro = 0; } c.ligN = I.nitro; if (c.troco > t && c.nitro > .08 && km < .005 && !freia && !vaoPerto) I.nitro = 1;
  c.garra = eu ? C.euGarra || 1.1 : [1.1, 1.16, 1.22][niv]; const dif = s - C.eu.l.s, pg = cl(s / P.fim, 0, 1); c.elastico = eu ? 1 : c.hab * cl(1 - dif * (dif > 0 ? .0009 : .0016), [.91, .93, .96][niv], [1.06, 1.1, 1.13][niv]) * (J.larga + (J.fim - J.larga) * pg) * (c.molhado ? J.chuva : 1) * (c.troco > t ? 1.03 : 1);
}
