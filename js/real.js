// REAL: o que tira a cara de plástico das superfícies. Tudo no shader, sem baixar imagem:
// sujeira e variação no espaço do mundo, janelas com fundo e reflexo, poças, folha contra a luz e gente andando.
import { T, SOLN, sorteio, brilho } from './geo.js';
export const tempo = { value: 0 }, molhado = { value: 0 }, noiteU = { value: 0 };
// ruído contínuo em 4 canais: [largo, médio, fino, riscos verticais]
const ruido = (() => {
  const N = 256, d = new Uint8Array(N * N * 4), R = sorteio(91), camada = (gx, gy) => { const v = Float32Array.from({ length: gx * gy }, () => R()); return (x, y) => { const a = x / N * gx, b = y / N * gy, i = a | 0, j = b | 0; let u = a - i, w = b - j; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); const q = (p, r) => v[(j + r) % gy * gx + (i + p) % gx]; return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - w) + (q(0, 1) * (1 - u) + q(1, 1) * u) * w; }; };
  const soma = l => (x, y) => { let s = 0, t = 0; for (const [f, k] of l) { s += f(x, y) * k; t += k; } return s / t; }, F = [soma([[camada(4, 4), 1], [camada(9, 9), .6], [camada(21, 21), .35]]), soma([[camada(16, 16), 1], [camada(37, 37), .7], [camada(80, 80), .4]]), soma([[camada(64, 64), 1], [camada(128, 128), .9], [camada(256, 256), .7]]), soma([[camada(40, 3), 1], [camada(96, 4), .8], [camada(200, 7), .5]])];
  for (let c = 0; c < 4; c++) { let a = 9, b = 0; const o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = o[y * N + x] = F[c](x, y); a = Math.min(a, v); b = Math.max(b, v); } for (let i = 0; i < N * N; i++) d[i * 4 + c] = (o[i] - a) / (b - a) * 255; }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();
// no gráfico leve, sujeira, poça, fundo de janela e reflexo saem do shader
let leveS = false; const todos = new Set(); export const simples = v => { if (v === leveS) return; leveS = v; for (const m of todos) m.needsUpdate = true; };
const emenda = (m, chave, f, pula) => { const a = m.onBeforeCompile, k = Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey : (m.onBeforeCompile + ''); m.onBeforeCompile = (s, r) => { a?.call(m, s, r); if (!(leveS && pula)) f(s); }; m.customProgramCacheKey = () => (typeof k === 'function' ? k() : k) + (leveS && pula ? '' : chave) + (leveS ? '-' : ''); todos.add(m); return m; };
const MUNDO_V = '\nvec4 mw=vec4(transformed,1.);vec3 nw=normal;\n#ifdef USE_INSTANCING\nmw=instanceMatrix*mw;nw=mat3(instanceMatrix)*nw;\n#endif\nvMW=(modelMatrix*mw).xyz;vNW=normalize(mat3(modelMatrix)*nw);';
const comMundo = s => { s.uniforms.ru = { value: ruido }; s.vertexShader = 'varying vec3 vMW,vNW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + MUNDO_V); s.fragmentShader = 'varying vec3 vMW,vNW;uniform sampler2D ru;\n' + s.fragmentShader; };
// concreto, muro, pedra, madeira pintada: manchas largas, grão e escorrido de chuva nas paredes
export const sujar = (m, f = 1) => emenda(m, 'suj' + f, s => { comMundo(s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{float tp=smoothstep(.35,.75,abs(vNW.y));vec4 b=texture2D(ru,mix(vec2(vMW.x+vMW.z,vMW.y)*vec2(.05,.045),vMW.xz*.027,tp));float g=texture2D(ru,mix(vec2((vMW.x+vMW.z)*.7,vMW.y),vMW.xz,tp)*.33).b;
float k=mix(b.a*.55+b.g*.45,b.r*.5+b.g*.5,tp);diffuseColor.rgb*=1.+${f.toFixed(2)}*((k-.5)*.5+(g-.5)*.34);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.8,.74,.64),${f.toFixed(2)}*.4*smoothstep(.5,.85,k));}`); }, 1);
// asfalto: a repetição some, o meio da faixa é mais liso e a chuva junta poça
export const asfaltar = m => emenda(m, 'asf', s => { comMundo(s); s.uniforms.molhado = molhado; s.fragmentShader = 'uniform float molhado;float poca,rug;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{vec4 a=texture2D(ru,vMW.xz*.0083),b=texture2D(ru,vMW.xz*.047);diffuseColor.rgb*=.74+a.r*.3+b.g*.24;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.34)))*vec3(1.03,1.,.95),.25);rug=b.g;poca=smoothstep(.54,.64,b.r*.6+a.g*.4)*molhado;diffuseColor.rgb*=1.-poca*.45;}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor+(rug-.5)*.16,.04,poca);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize(vNormal)*faceDirection,poca*.95));'); }, 1);
export const relevoMapa = (c, f, mask) => { // relevo no RGB e vidro no A
  const w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data, mk = mask?.getContext('2d').getImageData(0, 0, w, h).data, L = new Float32Array(w * h), d = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) L[i] = (s[i * 4] + s[i * 4 + 1] + s[i * 4 + 2]) / 765;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = y * w, i = e + x, v = mk ? mk[i * 4] : 0, k = v > 128 ? .15 : 1, dx = (L[e + (x + w - 1) % w] - L[e + (x + 1) % w]) * f * k, dy = (L[(y + 1) % h * w + x] - L[(y + h - 1) % h * w + x]) * f * k, m = 1 / Math.hypot(dx, dy, 1); d[i * 4] = (dx * m * .5 + .5) * 255; d[i * 4 + 1] = (-dy * m * .5 + .5) * 255; d[i * 4 + 2] = (m * .5 + .5) * 255; d[i * 4 + 3] = v; }
  const t = new T.DataTexture(d, w, h, T.RGBAFormat); t.flipY = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
};
// fachada: a janela fica "fundo" metros para dentro, o batente aparece de lado e o vidro reflete céu e sol.
// lx, ly: largura e altura em metros que a textura representa (0 = a malha já traz o tamanho certo)
export const fachadear = (m, { fundo = .2, lx = 0, ly = 0, brilho = 1 } = {}) => emenda(m, ['fac', fundo, lx, ly, brilho].join(), s => {
  comMundo(s);
  if (lx) s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
#ifdef USE_INSTANCING
if(abs(normal.y)<.5&&abs(uv.x-.002)>.0005){vec3 es=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));float la=abs(normal.x)>.5?es.z:es.x;vec2 k=vec2(max(1.,floor(la/${lx.toFixed(2)}+.5)),${ly ? `es.y/${ly.toFixed(2)}` : '1.'});if(la<3.)k.x=.02;vec2 z=vec2(uv.x*k.x,1.-(1.-uv.y)*k.y);vMapUv=vNormalMapUv=vEmissiveMapUv=z;}
#endif`);
  if (leveS) { s.fragmentShader = 'float gl=0.;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ngl=step(.5,texture2D(normalMap,vMapUv).a);').replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,fogColor*.5,gl*.22);\n#include <opaque_fragment>'); return; }
  s.uniforms.noiteU = noiteU; s.fragmentShader = 'uniform float noiteU;vec4 ruf;float gl=0.,jan0=0.;vec2 uvF;\n' + s.fragmentShader.replace('#include <map_fragment>', `{vec3 N=normalize(vNormal),p=-vViewPosition,q0=dFdx(p),q1=dFdy(p);vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv);vec3 a=cross(q1,N),b=cross(N,q0);float dt=dot(q0,a);dt=abs(dt)<1e-9?1e-9:dt;vec3 gu=(a*s0.x+b*s1.x)/dt,gv=(a*s0.y+b*s1.y)/dt,V=normalize(p);float nv=max(abs(dot(V,N)),.16);vec3 e=(V-N*dot(V,N))/nv*${fundo.toFixed(3)};vec2 duv=vec2(dot(gu,e),dot(gv,e));float longe=smoothstep(130.,60.,vViewPosition.z);uvF=vMapUv+duv*longe;
float m0=texture2D(normalMap,vMapUv).a,m1=texture2D(normalMap,uvF).a;float jan=smoothstep(.4,.6,m0);jan0=jan;gl=jan*smoothstep(.4,.6,m1);vec3 pa=texture2D(map,vMapUv).rgb,vi=texture2D(map,uvF).rgb,ba=pa*0.+vec3(.3,.27,.235)*(.55+.45*smoothstep(0.,1.,abs(duv.y)/(abs(duv.x)+abs(duv.y)+1e-5)));diffuseColor.rgb*=mix(pa,ba,jan*(1.-gl));diffuseColor.rgb=mix(diffuseColor.rgb,vi*.8,gl);
vec4 r=texture2D(ru,vec2(vMW.x+vMW.z,vMW.y)*vec2(.043,.03));float k=r.a*.6+r.g*.4;ruf=r;diffuseColor.rgb*=1.+(1.-gl)*(k-.5)*.42;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.66,.57),(1.-gl)*.5*smoothstep(.55,.9,k));}`)
    .replace('#include <emissivemap_fragment>', '#ifdef USE_EMISSIVEMAP\n{vec3 em=mix(texture2D(emissiveMap,vMapUv).rgb*step(jan0,.5),texture2D(emissiveMap,uvF).rgb,gl);totalEmissiveRadiance*=em*em;}\n#endif')
    .replace('#include <opaque_fragment>', `{vec3 W=normalize(vMW-cameraPosition),N=normalize(vNW);N=normalize(N+(vec3(ruf.r,ruf.g,ruf.a)-.5)*.05);vec3 r=reflect(W,N);float f=(.1+.75*pow(1.-max(dot(-W,N),0.),3.))*gl*${brilho.toFixed(2)};
#ifdef USE_FOG
vec3 ce=mix(fogColor*1.05,fogColor*vec3(.36,.5,.82),smoothstep(0.,.5,r.y));ce=mix(ce,fogColor*.22,smoothstep(.12,.05,r.y+sin(r.x*9.+r.z*7.)*.05+sin(r.x*23.)*.02));ce+=vec3(1.9,1.25,.65)*pow(max(dot(r,normalize(solR)),0.),260.)*(1.-noiteU);outgoingLight=mix(outgoingLight,ce,min(f,.85));
#endif
}
#include <opaque_fragment>`); s.uniforms.solR = { value: SOLN }; s.fragmentShader = 'uniform vec3 solR;\n' + s.fragmentShader;
});
// folhagem: por baixo é escura, contra o sol a folha acende, e nenhuma árvore tem o mesmo verde
export const folhear = m => emenda(m, 'folha', s => { s.uniforms.ru = { value: ruido }; s.uniforms.solR = { value: SOLN }; s.uniforms.noiteU = noiteU; s.vertexShader = 'uniform sampler2D ru;uniform vec3 solR;uniform float noiteU;varying vec4 vTom;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
{vec4 mw=vec4(transformed,1.);vec3 nw=normal;
#ifdef USE_INSTANCING
mw=instanceMatrix*mw;nw=mat3(instanceMatrix)*nw;
#endif
vec3 w=(modelMatrix*mw).xyz;vec4 a=textureLod(ru,w.xz*.019,0.),b=textureLod(ru,(w.xz+w.y*.7)*.14,0.);vTom.rgb=mix(vec3(.8,.88,.86),vec3(1.2,1.06,.74),a.r)*(.74+b.g*.5)*mix(.42,1.,smoothstep(-.7,.45,normalize(nw).y));vTom.a=pow(max(dot(normalize(w-cameraPosition),normalize(solR)),0.),5.)*(1.-noiteU*.6);}`); s.fragmentShader = 'varying vec4 vTom;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vTom.rgb;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(.07+vTom.a*vec3(1.5,1.25,.5));'); });
// gente: escala x acima de 1,015 anda de lá para cá; a escala z guarda a ladeira
const PASSO_V = `
float hp=0.,an=0.,vo=1.,fa=0.,ld=0.;
#ifdef USE_INSTANCING
hp=fract(dot(instanceMatrix[3].xz,vec2(.137,.071)));an=step(1.015,length(instanceMatrix[0].xyz));ld=length(instanceMatrix[2].xyz)-1.;
#endif
float ro=mod(tempo*(1.05+hp*.4)+hp*32.,32.);vo=ro<16.?1.:-1.;fa=(ro<16.?ro:32.-ro)-8.;`, ANDA_V = `
if(an>.5){float w=sin(tempo*(6.2+hp*1.6)+hp*20.),l=sign(position.x);float pe=smoothstep(.95,.05,position.y),bz=step(.165,abs(position.x))*smoothstep(1.34,.8,position.y);transformed.z+=w*l*(pe*.34-bz*.3)*(1.-step(.165,abs(position.x))*step(.7,position.y)*pe);transformed.y+=abs(w)*.03+max(0.,-w*l)*pe*.09;transformed.xz*=vo;transformed.z-=fa;transformed.y+=fa*ld;}else{transformed.x+=sin(tempo*(.7+hp*.5)+hp*30.)*.018*position.y;transformed.z+=cos(tempo*.6+hp*40.)*.012*position.y;}`;
export const andar = m => emenda(m, 'anda', s => { s.uniforms.tempo = tempo; s.vertexShader = 'uniform float tempo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + (s.vertexShader.includes('float hp=0.') ? '' : PASSO_V) + ANDA_V); if (s.vertexShader.includes('#include <beginnormal_vertex>')) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n#ifdef USE_INSTANCING\n{float h2=fract(dot(instanceMatrix[3].xz,vec2(.137,.071)));if(length(instanceMatrix[0].xyz)>1.015&&mod(tempo*(1.05+h2*.4)+h2*32.,32.)>=16.)objectNormal.xz*=-1.;}\n#endif'); });
// a mesma pessoa solta da calçada: fase e amplitude da passada vêm da simulação; ab abre os braços
export const andarAtor = base => { const u = { fase: { value: 0 }, amp: { value: 0 }, ab: { value: 0 } }, f = s => { Object.assign(s.uniforms, u); s.vertexShader = 'attribute float bra;uniform float fase,amp,ab;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{float w=sin(fase),l=sign(position.x),pe=smoothstep(.95,.05,position.y)*(1.-bra);transformed.z+=w*l*pe*.42*amp;transformed.y+=(abs(w)*.03+max(0.,-w*l)*pe*.16)*amp;if(bra>.5){vec3 o=vec3(l*.18,1.3,0.),d=transformed-o;float a=ab*l*(1.1+l*.35),c=cos(a),q=sin(a);d.xy=vec2(d.x*c-d.y*q,d.x*q+d.y*c);a=w*l*.7*amp;c=cos(a);q=sin(a);d.yz=vec2(d.y*c-d.z*q,d.y*q+d.z*c);transformed=o+d;}}`); }, m = brilhoDe(base), d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); emenda(m, 'ator', f); emenda(d, 'atorS', f); return [m, u, d]; };
const brilhoDe = b => brilho(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: b.emissive.clone() }));
export const sombraAnda = () => andar(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }));
// lataria de rua: poeira embaixo, para carro nenhum parecer recém-saído da loja
export const empoeirar = m => emenda(m, 'po', s => { s.uniforms.ru = { value: ruido }; s.vertexShader = 'varying vec3 vPO;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvPO=position;'); s.fragmentShader = 'varying vec3 vPO;uniform sampler2D ru;float poe=0.;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{float n=texture2D(ru,vec2(vPO.z+vPO.x*.7,vPO.y)*vec2(.37,.5)).g,f=texture2D(ru,vec2(vPO.z+vPO.x,vPO.y)*1.7).b;poe=clamp(smoothstep(.95,.15,vPO.y)*(.25+n*.75)*.5,0.,.55)*(vLus>.35&&vLus<=1.?1.:.25)*(vGlow>.01?0.:1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.185,.135)*(.8+f*.4),poe);}`).replace('float metalnessFactor=', 'roughnessFactor=mix(roughnessFactor,.92,poe);float metalnessFactor='); });
// piso visto dos dois lados: a normal sempre aponta para o céu
export const praCima = m => emenda(m, 'cima', s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); });
// mar: três tamanhos de onda que se cruzam, calmos ao longe, e espuma solta nas cristas
export const marear = m => emenda(m, 'mar', s => { comMundo(s); s.uniforms.tempo = tempo; s.fragmentShader = 'uniform float tempo;float esp=0.;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `{vec2 q=vMW.xz;float d=vViewPosition.z,k=exp(-d*.0028);vec3 a=texture2D(normalMap,q*.031+tempo*vec2(.011,.017)).xyz*2.-1.,b=texture2D(normalMap,q.yx*.093+tempo*vec2(-.03,.021)).xyz*2.-1.,c=texture2D(normalMap,q*.0087-tempo*vec2(.004,.0)).xyz*2.-1.;float n=texture2D(ru,q*.0035+tempo*.0006).r;vec2 t=(a.xy*.42+b.xy*.34*exp(-d*.02)+c.xy*.5)*(.35+n*.7)*mix(.16,1.,k);normal=normalize((viewMatrix*vec4(normalize(vec3(t.x,2.1,t.y)),0.)).xyz);esp=smoothstep(.62,.9,a.x*.5+c.y*.6+n*.35)*smoothstep(.45,.8,texture2D(ru,q*.12+tempo*.01).g)*k;}`).replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,vec3(.8,.76,.7),esp*.4);\n#include <opaque_fragment>'); });
// morro ao longe: a base some na bruma
export const brumar = (m, cena) => emenda(m, 'bru', s => { s.uniforms.corB = { value: cena.fog.color }; s.vertexShader = 'varying float vY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvY=position.y;'); s.fragmentShader = 'varying float vY;uniform vec3 corB;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=mix(corB*1.02,diffuseColor.rgb,smoothstep(0.,230.,vY)*.85);'); });
