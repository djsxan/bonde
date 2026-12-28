// ELEVADO DO JOÁ: os dois tabuleiros pendurados entre a pedra e o mar, na linha real do mapa
import { T, Geo } from './geo.js';
import { P } from './pista.js';
import { TRACO_BARRA } from './barra.js';
export function elevado(G, alt, somb, leve) {
  const V = T.Vector3; TRACO_BARRA.elevado.forEach((L, k) => {
    const L2 = L.map(([x, z]) => [x + P.org.x, z + P.org.z]), n = L2.length, W = 5.2, y = i => (k ? 25 : 32) + 3 * Math.sin(Math.PI * i / n), lado = i => { const a = L2[Math.max(0, i - 1)], b = L2[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }, p = (i, l, h) => { const s = lado(i); return new V(L2[i][0] + s[0] * l, y(i) + h, L2[i][1] + s[1] * l); };
    const pd = 12; for (let b = 0; b < n - 1; b += pd) { const g = new Geo(); for (let i = b; i < Math.min(n - 1, b + pd); i++) { const q = (l0, h0, l1, h1, c) => g.quad(p(i, l0, h0), p(i + 1, l0, h0), p(i + 1, l1, h1), p(i, l1, h1), c);
        q(-W, 0, W, 0, '#4b4a48'); q(-W + .5, .02, -W + .7, .02, '#d8d4c8'); q(W - .7, .02, W - .5, .02, '#d8d4c8'); if (i % 3) q(-.08, .02, .08, .02, '#d8d4c8');
        for (const s of [-1, 1]) { q(s * W, 0, s * W, .95, '#b9b3a6'); q(s * (W + .3), .95, s * W, .95, '#c6c0b3'); q(s * (W + .3), -1.1, s * (W + .3), .95, i % 5 ? '#a9a294' : '#978f81'); q(s * (W + .3), -1.1, s * 2.6, -2.3, '#8d8578'); } q(-2.6, -2.3, 2.6, -2.3, '#7d766a');
        if (i % 7 === 3) { const s = lado(i); for (const l of [-3, 3]) { const X = L2[i][0] + s[0] * l, Z = L2[i][1] + s[1] * l, pe = Math.min(alt(X, Z), y(i) - 4) - 3; g.cil([X, pe, Z], [X, y(i) - 2.2, Z], 1.05, .95, leve ? 7 : 11, '#a59e90'); } const a = p(i, -4.4, -2.9), c = p(i, 4.4, -2.9); g.cil([a.x, a.y, a.z], [c.x, c.y, c.z], .75, .75, 6, '#9c9587'); }
        if (i % 9 === 4) { const s = lado(i), a = p(i, W + .1, .9); g.cil([a.x, a.y, a.z], [a.x, a.y + 7, a.z], .09, .06, 5, '#8d908e').cil([a.x, a.y + 7, a.z], [a.x - s[0] * 2, a.y + 7.4, a.z - s[1] * 2], .05, .05, 5, '#8d908e'); } }
      const m = somb(g.malha()); m.userData.ch = 'joa' + k + b; G.add(m); }
    // boca de túnel nas pontas, encostada na pedra
    for (const [i, s] of [[0, 1], [n - 1, -1]]) { const a = L2[i], b = L2[i + s], ry = Math.atan2(b[0] - a[0], b[1] - a[1]), sh = new T.Shape(), h = new T.Path(); sh.moveTo(-9, -8); sh.lineTo(9, -8); sh.lineTo(9, 6); sh.lineTo(6, 9.5); sh.lineTo(-6, 9.5); sh.lineTo(-9, 6); h.moveTo(-5.6, -.2); for (let q = 0; q <= 12; q++) { const t = Math.PI * q / 12; h.lineTo(-Math.cos(t) * 5.6, 1.4 + Math.sin(t) * 5); } h.lineTo(5.6, -.2); sh.holes.push(h); const m = somb(new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }), new T.MeshLambertMaterial({ color: '#8f887b' }))), f = new T.Mesh(new T.PlaneGeometry(14, 12), new T.MeshBasicMaterial({ color: '#0c0b0a' })); m.position.set(a[0], y(i), a[1]); m.rotation.y = ry; f.position.set(0, 2, -.4); m.add(f); m.userData.ch = 'boca' + k + i; G.add(m); }
  });
}
