// TRÂNSITO: cada motorista enxerga quem vai na frente, guarda distância, freia, dá seta e troca de faixa
import { T } from './geo.js';
import { P, PASSO, ponto, ZONAS, naRota, estica, desvioEm } from './pista.js';
import { efeito } from './som.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
let gl = null, mF, mS;
export function luzes(o) { // lanternas de freio e setas: quadradinhos que brilham
  gl ||= new T.PlaneGeometry(1, 1); mF ||= new T.MeshBasicMaterial({ color: new T.Color(5, .22, .1), side: T.DoubleSide }); mS ||= new T.MeshBasicMaterial({ color: new T.Color(5, 1.7, .15), side: T.DoubleSide });
  const b = o.m.children[0].geometry; b.computeBoundingBox(); const { min, max } = b.boundingBox, L = max.z + .02, F = min.z - .02, W = o.moto ? 0 : o.m.children[0].userData.luz ? .68 : Math.min(1.15, max.x - .22), y = o.bus ? 1.1 : o.bau ? .95 : o.moto ? .82 : .78, q = (mt, x, z, s) => { const k = new T.Mesh(gl, mt); k.position.set(x, y, z); k.scale.set(s, s * .55, 1); k.visible = false; o.m.add(k); return k; };
  const lu = o.m.children[0].userData.luz; if (lu) { const k = new T.Mesh(lu[0], mF); k.visible = false; k.renderOrder = 6; o.m.add(k); o.fr = [k]; } else o.fr = (W ? [-W, W] : [0]).map(x => q(mF, x, L, o.moto ? .15 : .28)); o.st = W ? [-1, 1].map(s => [q(mS, s * W, L + .01, .2), q(mS, s * W, F, .2)]) : null; o.meio = (max.z - min.z) / 2;
}
const dirL = o => o.lat < 0 ? 1 : -1, H = i => P.w[i] / 2 - P.rua[i];
// faixas de quem vai em cada mão, na posição lateral
function faixas(i, contra, moto) { const h = H(i); if (!(P.rua[i] > 0) && h > 7.4) { const f = [-.7, -.25, .22, .66].map(x => x * h); return contra ? f.slice(0, 2) : f.slice(2); } if (h < 6.9) { const c = h * .54; return [contra ? -c : c]; } const s = contra ? -1 : 1; return [s * h * .25, s * h * .68]; }
// trecho em que a rua principal está fechada: não tem trânsito
const noFechado = (s, o) => { if (o?.contra || o?.trem) for (const D of P.desvios) if (s > D.a + 1 && s < D.r.ate) return true; if (o?.contra && P.evs) for (const e of P.evs) if (!e.r && s > e.a - 3 && s < e.b + 13 && P.rua[e.a] > 0) return true; return false; };
export function mover(C, dt) {
  const e = C.eu.l.s, T2 = C.traf, mostra = P.ct === 'barra' || P.ct === 'teresa' || P.ct === 'penha' ? 13 : 14.8;
  for (const o of T2) {
    if (o.cr) { C.escorrega(o, dt); if (o.cr) { for (const k of o.fr || []) k.visible = false; continue; } o.fx0 = null; }
    const i0 = naRota(cl(o.s, 0, P.n - 1)) | 0, es = estica(o.s); o.rm = P.ramo[i0]; const mao2 = o.contra && P.rua[i0] > 0 && o.rm < 0, dir = mao2 ? -1 : 1, base = Math.abs(o.v);
    // velocidade que ele quer: a dele, menos nas curvas
    let v0 = mao2 ? Math.min(base, 12) : base; for (const j of [2, 5]) { const k = Math.abs(P.k[o.rm < 0 ? cl(i0 + j * dir, 0, P.n - 1) : i0 + j] || 0); if (k > .004) v0 = Math.min(v0, Math.sqrt(3.6 / k)); } if (C.cen.chuva) v0 *= .82; if (o.assusta > C.t) v0 *= .55;
    let v = o.v2 !== undefined && o.v2 !== 0 && o.v2 !== null ? Math.abs(o.v2) : o.vel ?? v0; o.v2 = 0;
    const L = o.trem ? [(o.contra ? -1 : 1) * .3125 * H(i0)] : faixas(i0, o.contra, o.moto); if (o.fx0 == null || o.fx0 >= L.length) { o.fx0 = o.fx0 == null ? (o.moto ? L.length - 1 : (o.s * 7 | 0) % L.length) : L.length - 1; o.la = null; }
    // o bonde encosta em cada parada, espera gente subir e descer e segue
    if (o.trem && P.pontosBonde) { if (o.para > 0) { o.para -= dt; v0 = .01; } else for (const p of P.pontosBonde) { const d = (p[0] - o.s) * PASSO * dir; if (d > -1 && d < 46 && o.foi !== p) { v0 = Math.min(v0, Math.sqrt(1.7 * Math.max(0, d)) + .35); if (d < .9) { o.foi = p; o.para = 7; C.vida?.parada(o, p); } } } }
    // evento: quem vem de frente espera a vez; quem ia para a rua fechada para antes do funil; no estreito todo mundo reduz
    let alto = 0, aperto = null, fila = 0; for (const e of P.evs || []) { if (e.tapa) continue; if (e.r) { if (!mao2) { if (o.s > e.a - 20 && o.s < e.b) { v0 = Math.min(v0, 11); if (o.s < e.r.de) aperto = e.lado * H(i0) * .4; } continue; } const r = (o.s - e.b - 20) * PASSO; if (r > -6 && r < 70) { v0 = Math.min(v0, Math.sqrt(2.2 * Math.max(0, r - 2))); fila = 1; aperto = mao2 ? -(H(i0) - .95 - (o.bus || o.bau ? .5 : 0)) : r < 46 ? -e.lado * H(i0) * .66 : aperto; if (r < 3) alto = 1; } } else if (mao2) { const r = (o.s - e.b - 15) * PASSO; if (r > -6 && r < 90) { fila = 1; aperto = -(H(i0) - .95 - (o.bus || o.bau ? .5 : 0)); v0 = Math.min(v0, Math.sqrt(2.2 * Math.max(0, r - 1))); if (r < 2) alto = 1; } } else if (o.s > e.a - 16 && o.s < e.b) { v0 = Math.min(v0, 12); if (o.s > e.a - 6) aperto = -e.lado * (H(i0) - .95 - (o.bus || o.bau ? .5 : 0)); } }
    // sinal fechado: para antes da linha, sem trocar de faixa para furar a fila
    if (!o.trem && C.sinais) { const d = C.sinais.falta(o, dir, v); if (d < 1e8) { fila = 1; v0 = Math.min(v0, Math.sqrt(3.4 * Math.max(0, d - .5)) + (d > .8 ? .4 : 0)); if (d < .8) { alto = 1; o.sinalT = C.t; } } else if (o.sinalT > C.t - 1) o.esp = 0; }
    // ônibus encosta no ponto, abre a porta e segue
    let ponto1 = 0; if (o.bus && !o.trem && !mao2 && P.pontos.length) { if (o.para > 0) { o.para -= dt; v0 = .01; ponto1 = 1; if (o.para <= 0) efeito('porta', .3); } else for (const p of P.pontos) { const d = (p - o.s) * PASSO - 2; if (d < -1 || d > 60 || o.foi === p || (p * 7 + (o.id2 ||= 1 + (Math.random() * 90 | 0))) % 3 === 0) continue; ponto1 = 1; v0 = Math.min(v0, Math.sqrt(2.1 * Math.max(0, d)) + .35); if (d < .9) { o.foi = p; o.para = 5.5; C.vida?.parada(o, [p]); } break; } }
    // quem está na frente dentro da minha largura
    const meu = o.bus || o.bau ? 1.35 : o.moto ? .45 : .95, olha = (lat, tras) => { let gap = 90, vl = 99, atras = 99, quem = null; const ver = (d, l2, larg, vv, c) => { if (Math.abs(l2 - lat) > meu + larg + .25) return; if (d > 0 && d < gap) { gap = d; vl = vv; quem = c; } else if (d <= 0 && -d < atras) atras = -d - Math.max(0, vv - v) * 1.6; };
      for (const x of T2) if (x !== o && Math.abs(x.s - o.s) < 24 && x.lat < 50 && !x.off) { const d = (x.s - o.s) * PASSO * es * dir, m = (o.meio || 2) + (x.meio || 2); ver(d > 0 ? Math.max(.1, d - m) : Math.min(0, d + m), x.lat, x.bus || x.bau ? 1.35 : x.moto ? .45 : .95, x.cr ? 0 : (x.va ?? x.v) * dir, x); }
      for (const c of C.carros) if (!c.caiu && c.l.r === o.rm && Math.abs(c.l.s - o.s) < 24) { const d = (c.l.s - o.s) * PASSO * es * dir, m = (o.meio || 2) + 2.1; ver(d > 0 ? Math.max(.1, d - m) : Math.min(0, d + m), c.l.lat, .95, (c.vf || 0) * dir * Math.cos(c.yaw - c.l.a), c); }
      return { gap, vl: Math.max(-3, vl), atras, quem }; };
    const lat = o.la ?? L[o.fx0], fr = olha(o.lat < 50 ? o.lat : lat);
    if (fr.quem?.sinalT > C.t - .6 && fr.gap < 11 && v < 2.5) { o.sinalT = C.t; o.esp = 0; }
    // modelo de motorista: acelera livre, guarda 1,3 s de distância, freia forte só se precisa
    const am = o.moto ? 3.2 : o.bus || o.bau ? 1.2 : 2.2, dv = v - fr.vl, s2 = 2.4 + Math.max(0, v * (o.moto ? .8 : 1.25) + v * dv / (2 * Math.sqrt(am * 3.4))); let ac = am * (1 - Math.pow(v / Math.max(2, v0), 4) - (s2 / Math.max(.6, fr.gap)) ** 2); ac = cl(ac, o.bus || o.bau ? -6 : -8.5, am); v = Math.max(0, v + ac * dt); if (alto) v = 0; o.vel = v;
    o.freio = ac < -.9 || v < .4 ? .25 : Math.max(0, (o.freio || 0) - dt); if (v < .5 && fr.gap < 9) { o.esp = (o.esp || 0) + dt; } else o.esp = 0;
    if (fr.quem === C.eu && fr.gap < 12 && ac < -3 && !(o.bz > C.t)) { o.bz = C.t + 5; efeito('buzina', .4); }
    // troca de faixa: gente lenta na frente, ou carro de corrida colado atrás
    if (L.length > 1 && !fila && !ponto1 && !(o.tr > C.t) && P.w[i0] > 13 && o.lat < 50) { const u = 1 - o.fx0, al = L[u], pe = olha(al), colado = C.carros.some(c => { const d = (o.s - c.l.s) * PASSO * dir; return c.l.r === o.rm && d > 6 && d < 34 && Math.abs(c.l.lat - o.lat) < 2 && (c.vf || 0) * dir > v + 7; }), lento = fr.gap < 26 && fr.vl < v0 - 2.5 && pe.gap > fr.gap + 10; if ((lento && pe.atras > 8 || colado && pe.atras > 12 && pe.gap > 12 && !o.bus) ) { o.pre = C.t + (o.moto || colado ? .25 : .8); o.alvo = u; o.tr = C.t + 5 + (o.s * 13 % 4); } }
    if (o.pre && C.t > o.pre) { const pe = olha(L[Math.min(o.alvo, L.length - 1)]); if (pe.atras > 5 && pe.gap > 4) o.fx0 = Math.min(o.alvo, L.length - 1); o.pre = 0; }
    // obstáculo parado e nenhuma faixa: contorna devagar depois de esperar
    let alvo = L[Math.min(o.fx0, L.length - 1)]; if (o.esp > 1.6 && fr.quem && !o.trem && !fila && !ponto1 && !(fr.quem.sinalT > C.t - 1)) { const l2 = fr.quem.lat ?? fr.quem.l?.lat ?? 0, h = H(i0) - meu - .2; alvo = cl(l2 + (l2 > 0 ? -1 : 1) * (meu + 1.75), -h, h); o.vel = v = Math.max(v, 2.2); }
    if (ponto1) alvo = H(i0) - meu - .25; if (aperto !== null) alvo = aperto; if (P.lo && !o.trem && o.rm < 0) { let a = -99, b = 99; for (let k = -1; k < 12; k++) { const u = cl(i0 + k * dir, 0, P.n - 1); a = Math.max(a, P.lo[u]); b = Math.min(b, P.hi[u]); } if ((a > -90 || b < 90) && b - a > 3) alvo = cl(alvo, a + meu + .5, b - meu - .5); }
    // carro de corrida vindo de frente: buzina e se espreme no meio-fio
    if (!o.trem && fr.quem?.l && fr.vl < -1 && fr.gap < 88) { const h = H(i0) - meu - .1, l2 = fr.quem.l.lat; alvo = l2 > o.lat + .3 || Math.abs(o.lat) > h - 1 ? -dirL(o) * h : l2 < o.lat - .3 ? cl(l2 + meu + 1.5, -h, h) : (o.lat < 0 ? -h : h); o.aperta = C.t + .5; if (fr.quem === C.eu && !(o.bz > C.t)) { o.bz = C.t + 4; efeito('buzina', .45); } }
    o.em = (o.em || 0) * Math.exp(-dt); const la0 = o.la ?? alvo, passoL = (o.aperta > C.t ? 3.4 : o.moto ? 3 : o.bus ? 1.1 : 1.7) * Math.min(1, v / 5) * dt, dl = alvo - la0; o.la = la0 + cl(dl * Math.min(1, dt * (o.aperta > C.t ? 4 : 1.6)), -passoL, passoL);
    o.va = v * dir; o.s += o.va * dt / PASSO / es;
    /* contra o relógio: rua mais vazia */ if (C.modo === 'tempo' && T2.indexOf(o) % 5 > 1) { o.m.visible = false; o.lat = 99; o.s = 1e6; continue; }
    if (o.s < e - 22 || o.s > e + 210 || o.s > P.fim - 30 || (o.s < e && o.s > P.fim - 40)) { let s0 = 0; for (let k = 0; k < 12; k++) { s0 = e + (C.t < 4 ? 40 : 95) + Math.random() * 135; if (T2.every(x => x === o || !noFechado(s0, o) && Math.abs(x.s - s0) > (o.moto || x.moto ? 4 : !!x.contra === !!o.contra ? 9 : 5))) break; s0 = 1e6; } o.s = s0; o.em = 0; o.la = o.fx0 = null; o.vel = undefined; o.pre = 0; o.esp = 0; if (o.torto) C.desentorta(o); o.off = o.s > P.fim - 34; }
    if (o.s > P.n - 3 || o.s < 0) { o.m.visible = false; o.lat = 99; o.s = o.off || e > P.fim - 150 ? 1e6 : Math.max(1, e - 30); continue; }
    const D = desvioEm(o.s), i = naRota(o.s) | 0, h = H(i); o.rm = D ? D.r.id : -1; o.lat = cl(o.la ?? alvo, -h + meu, h - meu) + o.em;
    if (P.lo && !D && o.lat < 50) o.lat = cl(o.lat, Math.min(P.lo[i] + meu, 40), Math.max(P.hi[i] - meu, -40)); if (noFechado(o.s, o)) { o.m.visible = false; o.lat = 99; o.la = null; o.s = 1e6; continue; } const mal = o.off || o.trem && P.zona[i] === 32 || (D ? o.bus || o.bau : P.w[i] < mostra) || P.zona[i] === 3 || P.vao.slice(Math.max(0, i - 14), i + 20).some(Boolean) || C.arm.some(a => a.tipo === 'pedagio' && Math.abs(a.s - i) < 9) || !D && C.ofis.some(f => Math.abs(f.s - i) < 5 && Math.sign(o.lat) === f.L);
    o.m.visible = !mal && Math.abs(o.s - e) < 170; if (mal) { o.lat = 99; continue; }
    let q = ponto(naRota(o.s), o.lat); for (const D of P.desvios) { /* dobra a esquina aos poucos, sem pular de uma rua para a outra */ const r = D.r, ini = Math.abs(o.s - r.de - 3) < 6, fim = Math.abs(o.s - r.ate + 3) < 6; if (!ini && !fim) continue; const u = cl((o.s - (ini ? r.de - 3 : r.ate - 9)) / 12, 0, 1), w = u * u * (3 - 2 * u), k = (r.b1 - r.b0 - 1) / (r.ate - r.de - 4), c = ini ? r.de + 2 : r.ate - 2, A = ini ? ponto(Math.min(o.s, c + 4), cl(o.lat, P.lo[o.s | 0] + 1.6, P.hi[o.s | 0] - 1.6)) : ponto(Math.min(r.b1 - 1.1, r.b1 - 1 + (o.s - c) * k), o.lat), B = ini ? ponto(Math.max(r.b0, r.b0 + (o.s - c) * k), o.lat) : ponto(o.s, o.lat), da = Math.atan2(Math.sin(B.a - A.a), Math.cos(B.a - A.a)); q = { x: A.x + (B.x - A.x) * w, y: A.y + (B.y - A.y) * w, z: A.z + (B.z - A.z) * w, a: A.a + da * w, i: (u < .5 ? A : B).i }; } const vl = cl(dl * 1.6, -1.7, 1.7) / Math.max(5, v); o.gy = (o.gy || 0) + (cl(vl, -.16, .16) - (o.gy || 0)) * Math.min(1, dt * 4); o.nar = (o.nar || 0) + (cl(-ac * .0045, -.012, .035) - (o.nar || 0)) * Math.min(1, dt * 6);
    o.an = q.a; o.m.position.set(q.x, q.y, q.z); o.m.rotation.set(0, -q.a + (mao2 ? Math.PI : 0) - o.gy * dir, 0); o.m.rotateX(Math.atan(P.sl[q.i]) * dir - (o.moto ? 0 : o.nar)); if (o.moto) o.m.rotateZ(-o.gy * 1.6);
    const seta = o.pre || Math.abs(dl) > .5 ? Math.sign((o.pre ? L[o.alvo] ?? alvo : alvo) - o.la) * dir : 0, pisca = (C.t * 1.5 + o.s * 0) % 1 < .55; for (const k of o.fr) k.visible = o.freio > 0; if (o.st) o.st.forEach((p, k) => { const on = pisca && (seta === (k ? 1 : -1) || o.esp > 2); for (const x of p) x.visible = on; });
  }
}
