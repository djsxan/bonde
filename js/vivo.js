// REFLEXO VIVO: um cubo de seis fotos da rua em volta do carro, uma face por quadro. A lataria e as fachadas de vidro refletem
// o que existe de verdade ali: prédio, céu, poste, letreiro e os outros carros. Só na qualidade máxima.
import { T, MATC, MATG, VIVO } from './geo.js';
const V = T.Vector3, DIR = [[1, 0, 0, 0, -1, 0], [-1, 0, 0, 0, -1, 0], [0, 1, 0, 0, 0, 1], [0, -1, 0, 0, 0, -1], [0, 0, 1, 0, -1, 0], [0, 0, -1, 0, -1, 0]];
export class Vivo {
  constructor(rend) { this.r = rend; this.on = false; this.f = 0; this.pos = [new V(), new V()]; this.k = 0; this.cheio = 0; }
  monta() {
    const op = { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }; this.c = [0, 1].map(() => new T.WebGLCubeRenderTarget(256, op)); this.pm = new T.PMREMGenerator(this.r); this.pr = null;
    // a câmera do cubo usa mão trocada, como manda a convenção dos mapas de cubo
    this.cam = DIR.map(d => { const c = new T.PerspectiveCamera(-90, 1, .4, 230); c.up.set(d[3], d[4], d[5]).multiplyScalar(-1); return c; });
  }
  liga(v) { if (v === this.on) return; this.on = v; if (!v) { MATC.envMap = MATG.envMap = null; VIVO.on.value = 0; VIVO.cubo.value = VIVO.nada; if (this.c) { this.c.forEach(c => c.dispose()); this.pr?.dispose(); this.pm.dispose(); this.c = this.pr = null; } this.cheio = 0; return; } this.monta(); this.f = 0; }
  passo(cena, eu, esconde = []) {
    if (!this.on) return; const r = this.r, n = this.cheio ? 1 : 6, tudo = [eu.g, eu.sombra, ...esconde].filter(Boolean), vis = tudo.map(o => o.visible), auto = r.shadowMap.autoUpdate, tm = r.toneMapping, alvo = r.getRenderTarget(); tudo.forEach(o => { o.visible = false; }); r.shadowMap.autoUpdate = !this.cheio; r.toneMapping = T.NoToneMapping; const rt = this.c[this.k];
    for (let q = 0; q < n; q++) { if (this.f === 0) this.pos[this.k].set(eu.p.x, eu.p.y + 1.05, eu.p.z); const p = this.pos[this.k], c = this.cam[this.f], d = DIR[this.f]; c.position.copy(p); c.up.set(d[3], d[4], d[5]); c.lookAt(p.x + d[0], p.y + d[1], p.z + d[2]); c.updateMatrixWorld(); rt.texture.generateMipmaps = this.f === 5; r.setRenderTarget(rt, this.f); r.render(cena, c); r.shadowMap.autoUpdate = false; this.f = (this.f + 1) % 6; }
    tudo.forEach((o, i) => { o.visible = vis[i]; }); r.toneMapping = tm;
    if (this.f === 0) { // o cubo fechou: vira o que todo mundo vê, e a próxima volta é desenhada no outro
      this.pr = this.pm.fromCubemap(rt.texture, this.pr); MATC.envMap = MATG.envMap = this.pr.texture; if (!this.cheio) MATC.needsUpdate = MATG.needsUpdate = true; VIVO.cubo.value = rt.texture; VIVO.centro.value.copy(this.pos[this.k]); VIVO.on.value = 1; this.cheio = 1; this.k ^= 1; }
    r.setRenderTarget(alvo); r.shadowMap.autoUpdate = auto;
  }
}
