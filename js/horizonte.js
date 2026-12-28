// HORIZONTE: os morros do Rio no lugar e na altura certos (relevo aberto da Prefeitura, levantamento a laser de 2019).
// A malha é desenhada encolhida em volta da câmera: o ângulo de cada morro continua exato e cabe dentro do céu.
import { T, SOLN } from './geo.js';
import { P } from './pista.js';
import { RELEVO } from './rio.js';
const K = .068, VERDE = new T.Color('#3b4d2c'), ROCHA = new T.Color('#77695c'), CASA = new T.Color('#8a7565'); let geo = null;
function malha() {
  if (geo) return geo; const p = [], c = [], n = [], C = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), N = new T.Vector3();
  for (const [x0, z0, d, w, h, txt] of RELEVO) { const s = atob(txt), H = (i, j) => { i = Math.max(0, Math.min(w - 1, i)); j = Math.max(0, Math.min(h - 1, j)); return s.charCodeAt(j * w + i) * 4.1 - 4; }, nor = (i, j) => N.set(H(i - 1, j) - H(i + 1, j), 2 * d, H(i, j - 1) - H(i, j + 1)).normalize();
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { if (Math.max(H(i, j), H(i + 1, j), H(i, j + 1), H(i + 1, j + 1)) < 34) continue; for (const [u, v] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const y = H(i + u, j + v), q = nor(i + u, j + v), r = Math.sin((i + u) * 12.9 + (j + v) * 78.2) * .5 + .5; p.push(x0 + (i + u) * d, y > 20 ? y : -30, z0 + (j + v) * d); n.push(q.x, q.y, q.z); C.copy(VERDE).lerp(ROCHA, Math.min(1, Math.max(0, (.86 - q.y) * 3.6 + r * .2 - .1))); if (y < 90) C.lerp(CASA, .35 * r); C.multiplyScalar(.82 + r * .3); c.push(C.r, C.g, C.b); } } }
  geo = new T.BufferGeometry(); for (const [k, v] of [['position', p], ['normal', n], ['color', c]]) geo.setAttribute(k, new T.Float32BufferAttribute(v, 3)); return geo;
}
// onde a câmera está no mapa real: exato no Centro e na Lapa, pelo traçado do mapa nas outras pistas
function rota() { const m = P.pista.mapa.map(([o, a]) => [(o + 43.178) * 102546, -(a + 22.903) * 110747]), L = [0]; for (let i = 1; i < m.length; i++) L.push(L[i - 1] + Math.min(500, Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]))); return f => { const s = Math.max(0, Math.min(1, f)) * L.at(-1); let i = 1; while (i < m.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / Math.max(1, L[i] - L[i - 1]); return [m[i - 1][0] + (m[i][0] - m[i - 1][0]) * t, m[i - 1][1] + (m[i][1] - m[i - 1][1]) * t]; }; }
export function horizonte(raiz, uCeu, cena) {
  const u = { ce: { value: new T.Vector3() }, corB: { value: null }, solR: { value: SOLN }, K: { value: K }, h: uCeu.h }, mt = new T.ShaderMaterial({ uniforms: u, vertexColors: true, side: T.FrontSide, fog: false, vertexShader: 'varying vec3 vC,vN;varying float vD,vY;uniform vec3 ce;void main(){vC=color;vN=normal;vec3 d=position-ce;vD=length(d);vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 vC,vN;varying float vD,vY;uniform vec3 corB,solR;uniform float h;void main(){if(vD<1500.)discard;float l=.5+.75*max(0.,dot(normalize(vN),normalize(solR)));vec3 c=vC*l*mix(vec3(1.),vec3(.4,.36,.5),h);float f=1.-exp(-vD/6200.);f=mix(f,1.,.55*exp(-max(vY,0.)/70.));gl_FragColor=vec4(mix(c,corB,clamp(f,0.,.94)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const m = new T.Mesh(malha(), mt); m.frustumCulled = false; m.renderOrder = -2; m.scale.setScalar(K); m.matrixAutoUpdate = true; m.onAfterRender = r => r.clearDepth(); raiz.add(m); const R = rota(); let cx = null, cz = 0;
  return { passo(i, pos) { let x, z, y; if (P.ct && i < P.cfim && P.num !== 3 || P.num === 3 && i >= P.i0) { x = pos.x - P.org.x; z = pos.z - P.org.z; cx = x; cz = z; } else { const [a, b] = R(P.eq[i] / P.n); if (cx === null || Math.hypot(a - cx, b - cz) > 3000) { cx = a; cz = b; } cx += (a - cx) * .03; cz += (b - cz) * .03; x = cx; z = cz; } y = Math.max(6, pos.y - P.pista.mar); u.ce.value.set(x, y, z); u.corB.value = cena.fog.color; m.position.set(pos.x - x * K, pos.y - y * K, pos.z - z * K); } };
}
