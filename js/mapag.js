// MAPA GRANDE do Rio Aberto: as ruas como são, os pontos de corrida e o caminho até onde a pessoa tocou
import { P } from './pista.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
export function mapaAberto($, qual, nomeP) {
  const c = $('grande'), g = c.getContext('2d'), pt = new Map(); let gr = null, mexeu = 0, dist = 0; const on = () => !$('mapag').hidden;
  const pinta = () => {
    const d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight, corrida = qual(), liv = corrida?.livre; if (!W || !liv) return; c.width = W * d; c.height = H * d; const e = corrida.eu, esc = gr?.esc || Math.min(W, H) / 1500; gr = { esc, cx: gr?.solto ? gr.cx : e.p.x, cz: gr?.solto ? gr.cz : e.p.z, solto: gr?.solto };
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#1a1f1c'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2); g.scale(esc, esc); g.translate(-gr.cx, -gr.cz); g.lineCap = g.lineJoin = 'round';
    const tr = (a, b, cor, l) => { g.strokeStyle = cor; g.lineWidth = Math.max(l, 2.2 / esc); g.beginPath(); for (let i = a; i < b; i += 2) g[i === a ? 'moveTo' : 'lineTo'](P.x[i], P.z[i]); g.lineTo(P.x[b - 1], P.z[b - 1]); g.stroke(); }, L = [[0, P.n, 1], ...P.ramos.filter(r => !r.segredo).map(r => [r.b0, r.b1, r.solta])];
    for (const [a, b, s] of L) tr(a, b, '#0b0d0c', (s ? P.w[a + 9] : 6) + 9); for (const [a, b, s] of L) tr(a, b, s ? '#d9d3c4' : '#8f8a7c', s ? P.w[a + 9] : 5);
    if (liv.rota) { g.strokeStyle = '#ffc42e'; g.lineWidth = Math.max(11, 4 / esc); g.beginPath(); liv.rota.slice(liv.noi).forEach((j, k) => g[k ? 'lineTo' : 'moveTo'](P.x[j], P.z[j])); g.stroke(); } g.restore();
    const em = (x, z) => [W / 2 + (x - gr.cx) * esc, H / 2 + (z - gr.cz) * esc], usado = []; g.font = '600 13px "Archivo Narrow", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const p of liv.pts) { const [x, y] = em(p.x, p.z), s = nomeP(p.k), l = g.measureText(s).width + 18; let u = y - 22; while (usado.some(q => Math.abs(q[0] - x) < q[2] + l / 2 && Math.abs(q[1] - u) < 23)) u -= 24; g.fillStyle = '#c9201c'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillRect(x - l / 2, u - 11, l, 21); g.fillStyle = '#fff'; g.fillText(s, x, u); usado.push([x, u, l / 2]); }
    const nome = (s, i) => { const [x, y] = em(P.x[i], P.z[i]), l = g.measureText(s).width / 2 + 5; if (x < l || x > W - l || y < 12 || y > H - 74 || usado.some(u => Math.abs(u[0] - x) < u[2] + l && Math.abs(u[1] - y) < 19)) return; usado.push([x, y, l]); g.lineWidth = 4; g.strokeStyle = '#141714'; g.strokeText(s, x, y); g.fillStyle = '#fff'; g.fillText(s, x, y); };
    nome('Avenida Rio Branco', 1690); nome('Santa Teresa', 640); nome('Rua Almirante Alexandrino', 420); for (const r of P.ramos) if (r.solta) nome(r.nome, (r.b0 + r.b1) >> 1);
    const [x, y] = em(e.p.x, e.p.z); g.save(); g.translate(x, y); g.rotate(e.yaw); g.fillStyle = '#ffc42e'; g.strokeStyle = '#141714'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.stroke(); g.fill(); g.restore();
  };
  const abre = v => { if (v && !P.aberto) return; $('mapag').hidden = !v; document.body.classList.toggle('commapa', v); if (v) pinta(); };
  const XY = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, zoom = (k, x, y) => { const W = c.clientWidth, H = c.clientHeight, wx = gr.cx + (x - W / 2) / gr.esc, wz = gr.cz + (y - H / 2) / gr.esc; gr.esc = cl(gr.esc * k, .06, 1.6); gr.cx = wx - (x - W / 2) / gr.esc; gr.cz = wz - (y - H / 2) / gr.esc; gr.solto = 1; pinta(); };
  c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch { } pt.set(e.pointerId, XY(e)); mexeu = pt.size > 1 ? 99 : 0; });
  c.addEventListener('pointermove', e => { const a = pt.get(e.pointerId); if (!a) return; const b = XY(e); if (pt.size > 1) { pt.set(e.pointerId, b); const [p, q] = [...pt.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dist) zoom(d / dist, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); dist = d; return; } mexeu += Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (mexeu > 7) { gr.cx -= (b[0] - a[0]) / gr.esc; gr.cz -= (b[1] - a[1]) / gr.esc; gr.solto = 1; pinta(); } pt.set(e.pointerId, b); });
  const fim = e => { const a = pt.get(e.pointerId); pt.delete(e.pointerId); dist = 0; if (!a || e.type !== 'pointerup' || mexeu > 7 || pt.size) return; qual().livre?.traca(gr.cx + (a[0] - c.clientWidth / 2) / gr.esc, gr.cz + (a[1] - c.clientHeight / 2) / gr.esc); pinta(); };
  c.addEventListener('pointerup', fim); c.addEventListener('pointercancel', fim); c.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.18 : .85, ...XY(e)); }, { passive: false });
  $('mfecha').onclick = () => abre(false); $('mlimpa').onclick = () => { const l = qual().livre; if (l) { l.rota = null; l.alvo = undefined; } pinta(); }; $('meu').onclick = () => { gr = null; pinta(); }; $('mini').addEventListener('click', () => abre(true)); addEventListener('resize', () => on() && pinta());
  return { abre, on, pinta };
}
// o mapinha: tudo que está a uns 300 metros, com o caminho em destaque
export function miniAberto(g, c, liv) {
  const E = c.p; g.strokeStyle = '#f4ead6'; g.lineWidth = 15; g.beginPath(); let ab = 0; for (let j = 0; j < P.t; j += 2) { const q = P.x[j] - E.x, w = P.z[j] - E.z; if (P.and[j] || q * q + w * w > 105000) { ab = 0; continue; } g[ab && P.ramo[j] === P.ramo[j - 2] ? 'lineTo' : 'moveTo'](P.x[j], P.z[j]); ab = 1; } g.stroke();
  if (liv?.rota) { g.strokeStyle = '#ffa61e'; g.lineWidth = 17; g.beginPath(); for (let k = liv.noi, n = 0; k < Math.min(liv.rota.length, liv.noi + 140); k++) g[n++ ? 'lineTo' : 'moveTo'](P.x[liv.rota[k]], P.z[liv.rota[k]]); g.stroke(); }
  g.fillStyle = '#e2402c'; for (const p of liv?.pts || []) { g.beginPath(); g.arc(p.x, p.z, 20, 0, 7); g.fill(); }
}
