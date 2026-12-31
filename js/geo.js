// Ferramentas para montar modelos low-poly por código (sem baixar nenhum arquivo 3D)
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
export { T };
// névoa que esquenta na direção do sol e esfria do lado oposto (vale para todos os materiais)
export const SOLN = new Float32Array([0, 1, 0]);
{ const C = T.ShaderChunk; C.fog_pars_vertex = '#ifdef USE_FOG\nvarying float vFogDepth;varying float vFogSol;uniform vec3 solF;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFogSol=max(dot(normalize(mvPosition.xyz),normalize((viewMatrix*vec4(solF,0.)).xyz)),0.);\n#endif'; C.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying float vFogSol;uniform float fogNear;uniform float fogFar;\n#endif'; C.fog_fragment = '#ifdef USE_FOG\nfloat fogFactor=smoothstep(fogNear,fogFar,vFogDepth);fogFactor=1.-(1.-fogFactor)*exp(-vFogDepth/(fogFar*1.5));vec3 fogC=fogColor*mix(vec3(.72,.82,1.),vec3(1.28,1.02,.7),pow(max(vFogSol,0.),2.5));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogC,fogFactor);\n#endif'; for (const k of ['basic', 'lambert', 'standard', 'physical', 'phong', 'points']) if (T.ShaderLib[k]) T.ShaderLib[k].uniforms.solF = { value: SOLN }; }
export function sorteio(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const brilho = (m) => {
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute float glow; varying float vGlow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;');
    s.fragmentShader = 'varying float vGlow;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb*max(vGlow,0.);');
  }; return m;
};
// SOMBRA que amolece com a distância: nítida no pé do poste, macia na ponta. Substitui o filtro padrão da biblioteca.
{ const k = 'shadowmap_pars_fragment', c = T.ShaderChunk[k], a = c.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), b = c.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )'); if (a > 0 && b > a) T.ShaderChunk[k] = c.slice(0, a) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
vec2 tx=1./shadowMapSize;float gi=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,bz=0.,bn=0.;
for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*4.5,a=float(i)*2.39996+gi;float z=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+vec2(cos(a),sin(a))*r*tx));if(z<shadowCoord.z){bz+=z;bn+=1.;}}
if(bn>0.){float pe=clamp((shadowCoord.z-bz/bn)*190.,.9,6.5),s=0.;for(int i=0;i<11;i++){float r=sqrt((float(i)+.5)/11.)*pe,a=float(i)*2.39996+gi;s+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(a),sin(a))*r*tx,shadowCoord.z);}shadow=s/11.;}
` + c.slice(b); }
// SOL EM DUAS MEDIDAS: um mapa nítido perto do carro e outro largo para a cidade em volta. A segunda luz não ilumina, só empresta a sombra
{ const C = T.ShaderChunk, k = 'lights_fragment_begin', a = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;'; if (C[k].includes(a)) C[k] = C[k].replace(a, `
#if NUM_DIR_LIGHT_SHADOWS > 1 && UNROLLED_LOOP_INDEX == 0
if(directLight.visible&&receiveShadow){vec3 c0=abs(vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w-.5);float dn=smoothstep(.49,.43,max(c0.x,c0.y))*step(c0.z,.5),s0=1.,s1=1.;
if(dn>0.)s0=getShadow(directionalShadowMap[0],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowIntensity,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[0]);
if(dn<1.){vec3 c1=abs(vDirectionalShadowCoord[1].xyz/vDirectionalShadowCoord[1].w-.5);if(max(c1.x,c1.y)<.5)s1=mix(1.,getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,1.,directionalLightShadows[1].shadowBias,1.,vDirectionalShadowCoord[1]),smoothstep(.5,.4,max(c1.x,c1.y)));}
directLight.color*=mix(s1,s0,dn);}
#else
${a}
#endif`); }
export const VIVO = (() => { const c = new T.CubeTexture(Array.from({ length: 6 }, () => { const q = document.createElement('canvas'); q.width = q.height = 2; return q; })); c.needsUpdate = true; return { nada: c, cubo: { value: c }, centro: { value: new T.Vector3() }, on: { value: 0 } }; })();
// REFLEXO DA RUA: a lataria e o vidro veem fachadas, janelas acesas, asfalto e postes passando, na direção certa da rua
export const REF = { rua: { value: new T.Vector4(0, -1, 14, 14) }, mais: { value: new T.Vector4(0, 0, 0, 0) } }; // direção x,z e altura à esquerda e à direita; centro lateral, noite, mata, postes
const REFLETE = q => `#include <lights_fragment_maps>
#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
{float qt=(${q})*(1.-vivoL);if(qt>.02){vec3 rw=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix),wp=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;vec2 dr=rRua.xy,la=vec2(-dr.y,dr.x);float rl=dot(rw.xz,la),rd=dot(rw.xz,dr),ld=rl<0.?-1.:1.,t=11./max(abs(rl),.07),al=dot(wp.xz,dr)+rd*t,y=1.+rw.y*t,H=ld>0.?rRua.w:rRua.z,no=rMais.y,qd=floor(al/15.),h1=fract(sin(qd*12.9+ld*4.1)*4375.5),hb=H*(.55+.9*h1),pd=smoothstep(hb+.8,hb-.8,y)*step(.5,H)*smoothstep(150.,60.,t);
vec2 jc=vec2(al/3.2,y/3.1),jn=abs(fract(jc)-.5);float jl=smoothstep(.34,.26,jn.x)*smoothstep(.36,.28,jn.y)*smoothstep(90.,30.,t),h2=fract(sin(dot(floor(jc),vec2(12.9,78.2)))*4375.5);
vec3 dia=mix(vec3(.5,.42,.33),vec3(.3,.33,.33),h1)*(1.-.82*no),cp=mix(dia,dia*.28+step(.62,h2)*vec3(1.6,1.02,.5)*no,jl);cp=mix(cp,mix(vec3(.05,.085,.02),vec3(.12,.15,.04),h2)*(1.-.75*no),rMais.z);
vec3 ch=vec3(.085,.08,.076)*(1.-.7*no);float bx=smoothstep(.03,-.05,rw.y);vec3 rf=mix(cp,ch,bx);radiance=mix(radiance,rf,max(pd,bx)*.92*min(qt,1.));
if(rw.y>.04&&no>.05&&rMais.w>.5){vec2 hp=wp.xz+rw.xz*(7.4/rw.y);float a2=(fract(dot(hp,dr)/36.+.5)-.5)*36.,l2=abs(dot(hp,la)-rMais.x)-6.;radiance+=vec3(9.,7.4,5.2)*no*exp(-(a2*a2*.5+l2*l2*.22));}}}
#endif`;
export const refletir = (m, q) => { const a = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { a?.call(m, s, r); s.uniforms.rRua = REF.rua; s.uniforms.rMais = REF.mais; s.uniforms.vivoL = VIVO.on; s.uniforms.vivoT = VIVO.cubo; s.uniforms.vivoC = VIVO.centro; s.fragmentShader = 'float chr=0.;uniform vec4 rRua,rMais;uniform float vivoL;uniform samplerCube vivoT;uniform vec3 vivoC;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', REFLETE(q)).replace('#include <opaque_fragment>', `if(vivoL>.5){/* verniz: por cima da tinta, a rua aparece nítida */float qv=clamp(${q},0.,1.);if(qv>.02){vec3 V=normalize(vViewPosition),N=normalize(normal);float nv=clamp(abs(dot(N,V)),0.,1.),fr=mix(.075+.88*pow(1.-nv,4.6),.7+.25*pow(1.-nv,3.),chr);vec3 rv=(vec4(reflect(-V,N),0.)*viewMatrix).xyz,wv=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;rv=rv*24.+wv-vivoC;vec3 cv=min(textureLod(vivoT,rv,.4).rgb,vec3(9.))*mix(vec3(1.),clamp(diffuseColor.rgb*1.25,0.,1.),chr);outgoingLight=outgoingLight*(1.-fr*qv*.8)+cv*fr*qv;}}\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'ref' + q; return m; };
export const MAT = brilho(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
// vidro de verdade: escurece, reflete o céu e deixa ver o piloto
export const MATG = new T.MeshStandardMaterial({ color: '#0c1416', transparent: true, opacity: .5, roughness: .04, metalness: 0, envMapIntensity: 1.5, depthWrite: false, side: T.DoubleSide }); refletir(MATG, '1.');
// lataria: "lus" vai de 0 (fosco) a 1 (pintura encerada); acima de 1 é vidro
export const LATA = { value: 0 }; // quanto a lataria está molhada
export const MATC = (() => { const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, envMapIntensity: .8 }); m.onBeforeCompile = s => {
  s.vertexShader = 'attribute float glow,lus; varying float vGlow,vLus;varying vec3 vPo,vNo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;vLus=lus;vPo=position;vNo=normal;'); s.uniforms.lata = LATA;
  // gota de chuva parada na pintura e escorrendo nas laterais: só de perto
  s.fragmentShader = `varying float vGlow,vLus;varying vec3 vPo,vNo;uniform float lata;
float hL(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
float gL(vec2 g){vec2 i=floor(g),f=fract(g)-.5;float h=hL(i);if(h<.5)return 0.;vec2 o=f-(vec2(hL(i+3.1),hL(i+7.7))-.5)*.5;float R=.14+.24*hL(i+1.7),l=dot(o,o)/(R*R);return l<1.?sqrt(1.-l)*R:0.;}
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float hB=0.;{float dz=vViewPosition.z;vec3 dc=diffuseColor.rgb,an=abs(vNo);
// cromado e alumínio polido viram metal de verdade
if(vLus>.985&&vLus<=1.&&vGlow<.01)chr=smoothstep(.2,.07,max(max(dc.r,dc.g),dc.b)-min(min(dc.r,dc.g),dc.b))*smoothstep(.12,.3,dc.g);
if(vLus>3.5){// pneu: sulcos, blocos e frisos do flanco; poeira na banda e no ombro
float R=max(.1,-vGlow);vec3 pp=vPo;if(vLus>4.5)pp=vec3(abs(vPo.x)-floor(vLus*.01)*.02,vPo.y-R,vPo.z-mod(vLus,100.)+10.);float r=length(pp.yz)/R,a=atan(pp.z,pp.y),k=smoothstep(9.,4.,dz),x=pp.x,b=smoothstep(.55,.75,an.x),n1=hL(floor(vec2(a*40.,x*300.)));
float su=smoothstep(.0052,.0036,abs(abs(x)-.021))+smoothstep(.0048,.0034,abs(abs(x)-.052)),la=a*38.197+sign(x)*.35+abs(x)*(abs(x)>.052?14.:46.),si=smoothstep(.2,.14,abs(fract(la)-.5))*step(.024,abs(x))+smoothstep(.06,.03,abs(fract(la*2.)-.5))*step(abs(x),.018),gr=clamp(su+si,0.,1.)*(1.-b);
float fl=b*(.5+.5*sin(r*R*1500.))*smoothstep(.93,.95,r)+b*smoothstep(.1,.02,abs(r-.955))*step(.5,fract(a*24.))*.6+b*smoothstep(.028,.024,abs(r-.845))*step(.42,hL(vec2(floor(a*30.),3.)))*step(fract(a*30.),.72)*step(.25,fract(a*.955));
diffuseColor.rgb=mix(vec3(.026,.025,.025),vec3(.075,.066,.055),(1.-b)*.55+smoothstep(.9,1.,r)*b*.5+n1*.12);diffuseColor.rgb*=1.-gr*.72*k;diffuseColor.rgb*=1.+fl*.55*k;hB=(-gr*.004+fl*.0012)*k;}
else if(vLus>2.5){// lanterna: prisma por fora, lâmpada e refletor por dentro
vec2 g=an.z>.6?vPo.xy:vPo.zy;float k=smoothstep(7.,2.5,dz);vec2 c=fract(g*vec2(95.,95.))-.5;hB=(.25-dot(c,c))*.0022*k;vec2 q=abs(fract(g*vec2(9.,9.)+.5)-.5);diffuseColor.rgb*=.55+.75*smoothstep(.42,.05,length(q))+.25*step(.44,max(abs(c.x),abs(c.y)))*k;}
else if(vLus>1.9){// farol visto de fora: refletor facetado, lâmpada e canaleta
float k=smoothstep(9.,3.,dz),x=abs(vPo.x),f=abs(fract(x*62.)-.5),q=abs(fract(x*7.4+.2)-.5);hB=f*.0016*k;diffuseColor.rgb*=.4+.5*smoothstep(.45,.06,q)+.35*k*smoothstep(.1,.45,f)+.5*smoothstep(.1,.03,q);}
else if(vLus<.36&&abs(vLus-.22)>.006&&vGlow<.01&&dz<2.6){// plástico e couro: grão miúdo, só de bem perto
vec2 g=an.y>.6?vPo.xz:an.x>an.z?vPo.zy:vPo.xy;vec2 i=floor(g*420.),f=fract(g*420.);float m=1.;for(int u=-1;u<2;u++)for(int v=-1;v<2;v++){vec2 o=vec2(float(u),float(v)),p=o+vec2(hL(i+o),hL(i+o+7.3))-f;m=min(m,dot(p,p));}float k=smoothstep(2.6,.7,dz)*smoothstep(.75,.3,length(fwidth(g))*420.);hB=min(m,.35)*.0011*k;diffuseColor.rgb*=1.+(m-.3)*.35*k;}
else if(vLus>.6&&vLus<=.985&&dz<9.){// pintura: grão metálico e leve casca de laranja no verniz
vec2 g=an.y>.6?vPo.xz:an.x>an.z?vPo.zy:vPo.xy;float k=smoothstep(9.,1.5,dz),h=hL(floor(g*1100.));diffuseColor.rgb*=1.+(h-.5)*.22*k*smoothstep(3.5,1.,dz);}
}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(hB!=0.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(hB)*r1+dFdy(hB)*r2),nn=abs(dt)*normal-gr;if(dot(nn,nn)>1e-16)normal=normalize(nn);}
if(lata>.05&&vGlow<.01&&vLus>.3&&vViewPosition.z<18.){vec3 an=abs(vNo);vec2 g=an.y>.6?vPo.xz:an.x>an.z?vPo.zy:vPo.xy;float hh=gL(g*13.)*1.5+gL(g*29.+9.)*.7*smoothstep(6.5,3.5,vViewPosition.z);if(an.y<.6)hh+=gL(vec2(g.x*12.,g.y*3.))*1.2;hh*=.011*lata*smoothstep(13.,4.,vViewPosition.z)*smoothstep(1.7,2.6,vViewPosition.z);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);vec3 nn=abs(dt)*normal-gr;if(dot(nn,nn)>1e-16)normal=normalize(nn);}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb*max(vGlow,0.);').replace('#include <opaque_fragment>', 'if(vLus>1.&&vLus<1.9&&vGlow<.01)outgoingLight*=vec3(.27,.24,.21);\n#include <opaque_fragment>').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.9,.17,min(vLus,1.));if(vLus>1.)roughnessFactor=.05;if(vLus>3.5)roughnessFactor=.88;if(chr>0.)roughnessFactor=mix(roughnessFactor,.09,chr);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vLus>1.?0.:mix(vLus*.3,1.,chr);');
}; return refletir(m, 'vLus>3.5?0.:vLus>2.5?.75:vLus>1.?.6:smoothstep(.35,.8,vLus)'); })();
// lente do farol: acrílico transparente, com as canaletas do vidro antigo
export const MATL = (() => { const m = new T.MeshStandardMaterial({ color: '#dfe8ec', transparent: true, opacity: .16, roughness: .05, envMapIntensity: 1.4, depthWrite: false, side: T.DoubleSide }); m.onBeforeCompile = s => { s.vertexShader = 'attribute float lus;varying float vLus;varying vec3 vPo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPo=position;vLus=lus;'); s.fragmentShader = 'varying float vLus;varying vec3 vPo;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(vLus>.8){float k=smoothstep(6.,2.,vViewPosition.z),u=sin((vPo.x+vPo.z*.4)*620.);normal=normalize(normal+cross(normal,vec3(0.,1.,0.))*u*.22*k);diffuseColor.a+=.1*k*max(0.,u);}`).replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=clamp(gl_FragColor.a+dot(outgoingLight,vec3(.33))*.35,0.,.9);'); }; return refletir(m, '1.'); })();
const C = new T.Color(), V = T.Vector3;
export class Geo {
  constructor() { this.l = []; this.lu = 0; this.p = []; this.n = []; this.c = []; this.g = []; }
  tri(a, b, c, cor, glow = 0) {
    const u = new V().subVectors(b, a), v = new V().subVectors(c, a).cross(u).negate().normalize(); C.set(cor);
    for (const q of [a, b, c]) { this.p.push(q.x, q.y, q.z); this.n.push(v.x, v.y, v.z); this.c.push(C.r, C.g, C.b); this.g.push(glow); this.l.push(this.lu); }
    return this;
  }
  quad(a, b, c, d, cor, glow) { return this.tri(a, b, c, cor, glow).tri(a, c, d, cor, glow); }
  // quadrilátero com normais suaves (p e n são listas de 4 vetores)
  quadN(p, n, cor, glow = 0) { C.set(cor); for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(p[i].x, p[i].y, p[i].z); this.n.push(n[i].x, n[i].y, n[i].z); this.c.push(C.r, C.g, C.b); this.g.push(glow); this.l.push(this.lu); } return this; }
  // caixa com topo afunilado: tx/tz = escala do topo, dz = desloca o topo
  box(x, y, z, sx, sy, sz, cor, o = {}) {
    const { tx = 1, tz = 1, dz = 0, ry = 0, rx = 0, rz = 0, g = 0 } = o, e = new T.Euler(rx, ry, rz, 'YXZ');
    const f = (i, j, k) => new V(i * sx / 2 * (j > 0 ? tx : 1), j * sy / 2, k * sz / 2 * (j > 0 ? tz : 1) + (j > 0 ? dz : 0)).applyEuler(e).add(new V(x, y, z));
    const q = (a, b, c, d) => this.quad(f(...a), f(...b), f(...c), f(...d), cor, g);
    q([-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]); q([1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]);
    q([1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]); q([-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]);
    q([-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]); q([-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]); return this;
  }
  cil(a, b, r1, r2, seg, cor, g = 0, tampa = true) {
    a = new V(...(a.isVector3 ? [a.x, a.y, a.z] : a)); b = new V(...(b.isVector3 ? [b.x, b.y, b.z] : b)); const d = new V().subVectors(b, a).normalize(), u = Math.abs(d.y) > .9 ? new V(1, 0, 0) : new V(0, 1, 0), s = new V().crossVectors(u, d).normalize(), t = new V().crossVectors(d, s);
    const f = (o, r, i) => { const k = i / seg * Math.PI * 2; return o.clone().addScaledVector(s, Math.cos(k) * r).addScaledVector(t, Math.sin(k) * r); };
    for (let i = 0; i < seg; i++) { this.quad(f(a, r1, i), f(a, r1, i + 1), f(b, r2, i + 1), f(b, r2, i), cor, g); if (tampa) { this.tri(b, f(b, r2, i), f(b, r2, i + 1), cor, g); this.tri(a, f(a, r1, i + 1), f(a, r1, i), cor, g); } }
    return this;
  }
  bola(x, y, z, sx, sy, sz, cor, det = 1, g = 0, rnd) {
    const b = new T.IcosahedronGeometry(1, det).attributes.position, m = new Map(), f = i => { const q = new V().fromBufferAttribute(b, i); if (rnd) { const k = q.toArray().map(v => v.toFixed(2)).join(); if (!m.has(k)) m.set(k, .8 + rnd() * .4); q.multiplyScalar(m.get(k)); } return new V(q.x * sx + x, q.y * sy + y, q.z * sz + z); };
    for (let i = 0; i < b.count; i += 3) this.tri(f(i), f(i + 1), f(i + 2), cor, g); return this;
  }
  fim() { for (let i = 0; i < this.p.length; i += 9) for (let j = 0; j < 9; j++) if (this.p[i + j] !== this.p[i + j]) { for (let q = 0; q < 9; q++) this.p[i + q] = 0; break; }
    const g = new T.BufferGeometry(), a = (n, v, k) => g.setAttribute(n, new T.Float32BufferAttribute(v, k));
    a('position', this.p, 3); a('normal', this.n, 3); a('color', this.c, 3); a('glow', this.g, 1); a('lus', this.l, 1); return g;
  }
  // versão enxuta, para o que não muda depois de pronto: metade da memória. O que é tudo zero nem entra
  enxuta() { const g = new T.BufferGeometry(), N = this.n.length, n = new Int8Array(N); for (let i = 0; i < N; i++) n[i] = Math.max(-127, Math.min(127, Math.round(this.n[i] * 127))); let mx = 0; for (const v of this.c) if (v > mx) mx = v; for (let i = 0; i < this.p.length; i += 9) for (let j = 0; j < 9; j++) if (this.p[i + j] !== this.p[i + j]) { for (let q = 0; q < 9; q++) this.p[i + q] = 0; break; }
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3, true)); if (mx <= 1) { const c = new Uint16Array(this.c.length); for (let i = 0; i < c.length; i++) c[i] = this.c[i] * 65535; g.setAttribute('color', new T.BufferAttribute(c, 3, true)); } else g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); if (this.g.some(v => v)) g.setAttribute('glow', new T.Float32BufferAttribute(this.g, 1)); if (this.l.some(v => v)) g.setAttribute('lus', new T.Float32BufferAttribute(this.l, 1)); return g; }
  malha() { const m = new T.Mesh(this.p.length > 3000 ? this.enxuta() : this.fim(), MAT); /* o rascunho já virou malha */ this.p = []; this.n = []; this.c = []; this.g = []; this.l = []; return m; }
}
export function engrenagem(r, dentes, larg, cor) {
  const g = new Geo(); g.cil([0, 0, -larg / 2], [0, 0, larg / 2], r * .84, r * .84, 18, cor); g.cil([0, 0, -larg * .7], [0, 0, larg * .7], r * .3, r * .3, 10, '#c98a3a');
  for (let i = 0; i < dentes; i++) { const a = i / dentes * Math.PI * 2; g.box(Math.cos(a) * r * .9, Math.sin(a) * r * .9, 0, r * .26, r * .24, larg, cor, { rz: a }); } return g;
}
export function tela(w, h, f, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}

// ---------- vegetação: folhas em cartões recortados, tudo em um só desenho ----------
const CEL = { copa: [0, 0], folha: [1, 0], ipe: [2, 0], palma: [3, 0], samambaia: [0, 1], banana: [1, 1], casca: [2, 1], capim: [3, 1] };
export function texFolhas(leve) {
  const R = sorteio(5), L = 256, r = (a, b) => a + R() * (b - a);
  const E = leve ? 2 : 4; return tela(1024 * E, 512 * E, g => { g.scale(E, E);
    const cel = (n, f) => { const [x, y] = CEL[n]; g.save(); g.beginPath(); g.rect(x * L, y * L, L, L); g.clip(); g.translate(x * L, y * L); f(); g.restore(); };
    const fo = (x, y, c, l, a, cor) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cor; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(c * .5, -l, c, 0); g.quadraticCurveTo(c * .5, l, 0, 0); g.fill(); g.strokeStyle = 'rgba(210,230,150,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(c, 0); g.stroke(); g.restore(); };
    const tufo = (n, tam, cores) => { for (let k = 0; k < n; k++) { const f = k / n, a = r(0, 6.3), d = Math.pow(R(), .6) * 104 * (1 - f * .15), x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * .92; fo(x, y, r(.7, 1.2) * tam, r(.22, .34) * tam, a + r(-1, 1), cores(f, 1 - y / 256)); } };
    const verde = (h, s) => (f, t) => `hsl(${h + r(-13, 10)},${s + r(-9, 7)}%,${8 + f * 17 + t * 11 + r(-3, 5)}%)`;
    // ramo de árvore: folhinhas agrupadas em raminhos, com falhas entre eles e contorno irregular
    const ramo = (nr, nf, tam, cores) => { const c = []; for (let k = 0; k < nr; k++) { const a = k * 2.39996 + r(-.4, .4), d = 92 * Math.sqrt((k + .4) / nr) * r(.86, 1.12); c.push([128 + Math.cos(a) * d, 128 + Math.sin(a) * d, r(0, 6.3), R()]); } c.sort((a, b) => a[3] - b[3]); g.strokeStyle = 'rgba(58,46,32,.9)'; for (const [x, y] of c) { g.lineWidth = r(1, 2.4); g.beginPath(); g.moveTo(128, 136); g.quadraticCurveTo((128 + x) / 2 + r(-14, 14), (132 + y) / 2 + r(-14, 14), x, y); g.stroke(); } c.forEach(([x, y, o], k) => { const f = k / nr; for (let m = 0; m < nf; m++) { const e = m / nf, a = o + r(-1.9, 1.9), d = Math.abs(r(-1, 1) + r(-1, 1)) * 17; fo(x + Math.cos(a) * d, y + Math.sin(a) * d, r(.7, 1.25) * tam, r(.24, .36) * tam, a + r(-.8, .8), cores(f * .6 + e * .4, 1 - y / 256)); } }); };
    cel('copa', () => ramo(34, 46, 11, verde(86, 30))); cel('folha', () => ramo(26, 34, 17, verde(92, 33))); cel('ipe', () => { ramo(18, 20, 11, verde(76, 28)); ramo(34, 34, 9, (f, t) => `hsl(${46 + r(-5, 5)},${74 + r(-8, 8)}%,${32 + f * 16 + t * 13}%)`); });
    const fronde = (n, tam, cor, larg) => { g.strokeStyle = '#6a7a35'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 254); g.lineTo(128, 6); g.stroke(); for (let k = 0; k < n; k++) { const t = k / n, y = 246 - t * 236, l = tam * Math.sin(Math.PI * Math.min(1, .18 + t * .8)); for (const s of [-1, 1]) fo(128, y, l, larg, s > 0 ? -.55 - t * .4 : Math.PI + .55 + t * .4, cor(R(), t)); } };
    cel('palma', () => { /* fronde de coqueiro: folíolos longos e caídos saindo da nervura */ for (let k = 0; k < 74; k++) { const t = k / 74, y = 250 - t * 240, l = 122 * Math.pow(Math.sin(Math.PI * Math.min(1, .2 + t * .76)), .6); for (const s of [-1, 1]) { if (R() < .05) continue; const c = l * r(.86, 1.02), d = 26 + t * 34 + r(-5, 5); g.strokeStyle = R() < .06 ? `hsl(48,38%,${r(34, 44)}%)` : `hsl(${r(74, 90)},${r(28, 38)}%,${15 + R() * 13 + t * 9}%)`; g.lineCap = 'round'; for (const [q, e] of [[0, 4.2], [1, 2.6]]) { g.lineWidth = e; g.beginPath(); g.moveTo(128 + (q ? s * c * .45 : 0), y - (q ? d * .62 : 0)); g.quadraticCurveTo(128 + s * c * (q ? .72 : .24), y - d * (q ? .84 : .4), 128 + s * c * (q ? .99 : .56), y - d * (q ? .72 : .72)); g.stroke(); } } } g.strokeStyle = '#7d8246'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 8); g.stroke(); }); cel('samambaia', () => fronde(26, 96, (f, t) => `hsl(${88 + f * 14},36%,${16 + f * 13 + t * 9}%)`, 9));
    cel('banana', () => { g.fillStyle = '#4c6a2c'; g.beginPath(); g.moveTo(128, 255); g.bezierCurveTo(30, 200, 44, 60, 128, 2); g.bezierCurveTo(212, 60, 226, 200, 128, 255); g.fill(); for (let y = 12; y < 250; y += 6) { g.strokeStyle = y % 12 ? 'rgba(20,60,14,.5)' : 'rgba(150,200,80,.35)'; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, y + 12); g.lineTo(128 + s * 92, y - 14); g.stroke(); } } g.strokeStyle = '#a9c463'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 255); g.lineTo(128, 6); g.stroke(); });
    cel('casca', () => { g.fillStyle = '#5c544a'; g.fillRect(0, 0, L, L); for (let k = 0; k < 900; k++) { const v = r(14, 44), x = r(0, L), y = r(-30, L), h = r(8, 44); g.strokeStyle = `hsla(${r(26, 48)},${r(6, 17)}%,${v}%,.55)`; g.lineWidth = r(.8, 3); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r(-5, 5), y + h * .5, x + r(-3, 3), y + h); g.stroke(); } for (let k = 0; k < 26; k++) { g.fillStyle = `hsla(${r(70, 110)},${r(10, 22)}%,${r(38, 56)}%,.28)`; g.beginPath(); g.ellipse(r(0, L), r(0, L), r(5, 20), r(8, 26), 0, 0, 7); g.fill(); } });
    cel('capim', () => { for (let k = 0; k < 130; k++) { const x = r(14, 242), h = r(90, 235), d = r(-46, 46); g.strokeStyle = `hsl(${r(58, 88)},${r(24, 38)}%,${r(16, 38)}%)`; g.lineWidth = r(2, 5); g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x, 256 - h * .6, x + d, 256 - h); g.stroke(); } });
  });
}
export class Veg {
  constructor(s = 1) { this.p = []; this.n = []; this.u = []; this.R = sorteio(s); }
  v(p, n, cel, u, w) { const [x, y] = CEL[cel]; this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push((x + .01 + u * .98) / 4, 1 - (y + .01 + (1 - w) * .98) / 2); }
  // cartão: base b, para cima c (vetor), largura l (vetor), normal n
  cartao(cel, b, c, l, n) { const q = (i, j) => b.clone().addScaledVector(l, i - .5).addScaledVector(c, j), P = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]; for (const [i, j] of P) { const p = q(i, j); this.v(p, n.isVector3 ? n : n(p), cel, i, j); } return this; }
  tronco(a, b, r1, r2, seg = 6) { a = new V(...a); b = new V(...b); const f = (o, r, k) => { const t = k / seg * Math.PI * 2, n = new V(Math.cos(t), .1, Math.sin(t)); return [o.clone().addScaledVector(n, r), n]; }; for (let i = 0; i < seg; i++) { const A = f(a, r1, i), B = f(a, r1, i + 1), C = f(b, r2, i + 1), D = f(b, r2, i); for (const [q, u, w] of [[A, 0, 0], [B, 1, 0], [C, 1, 1], [A, 0, 0], [C, 1, 1], [D, 0, 1]]) this.v(q[0], q[1], 'casca', (i % 3 + u) / 3, w); } return this; }
  // copa: cartões virados para fora em volta de um elipsoide
  copa(cel, x, y, z, rx, ry, n, tam, baixo = -.25) { const R = this.R, c = new V(x, y, z); for (let i = 0; i < n; i++) { const h = baixo + (1 - baixo) * (i + .5) / n, a = i * 2.4 + R() * .5, s = Math.sqrt(1 - h * h), d = new V(Math.cos(a) * s, h, Math.sin(a) * s), p = new V(x + d.x * rx * .72, y + d.y * ry * .72, z + d.z * rx * .72), up = new V(R() - .5, 1.2, R() - .5).addScaledVector(d, -.4).normalize(), l = new V().crossVectors(up, d.clone().add(new V(R() - .5, R() - .5, R() - .5).multiplyScalar(.7))).normalize(), t = tam * (.8 + R() * .45); this.cartao(cel, p.addScaledVector(up, -t / 2), up.multiplyScalar(t), l.multiplyScalar(t), q => new V(q.x - x, (q.y - y) * 1.2 + ry * .45, q.z - z).normalize()); } return this; }
  // copa em gomos: cada galho termina num tufo próprio; [x, y, z, raio, altura]
  gomos(cel, L, n, tam, o, r1 = .13) { for (const [x, y, z, r, h] of L) { if (o) this.tronco(o, [x * .82, y - h * .35, z * .82], r1, r1 * .35, 4); this.copa(cel, x, y, z, r, h, n, tam, -.62); } return this; }
  leque(cel, x, y, z, n, comp, larg, sobe, cai, ini = 0) { for (let i = 0; i < n; i++) { const a = ini + i / n * 6.283 + this.R() * .3, d = new V(Math.cos(a), 0, Math.sin(a)), l = new V(-d.z, 0, d.x).multiplyScalar(larg), b = new V(x, y, z), m = b.clone().addScaledVector(d, comp * .5).add(new V(0, sobe, 0)), e = b.clone().addScaledVector(d, comp * .95).add(new V(0, sobe - cai, 0)), N = new V(d.x * .4, 1, d.z * .4).normalize(); const Q = (A, B, w0, w1) => { const f = (o, s) => o.clone().addScaledVector(l, s); for (const [o, s, u, w] of [[A, -.5, 0, w0], [A, .5, 1, w0], [B, .5, 1, w1], [A, -.5, 0, w0], [B, .5, 1, w1], [B, -.5, 0, w1]]) this.v(f(o, s), N, cel, u, w); }; Q(b, m, 0, .5); Q(m, e, .5, 1); } return this; }
  // coroa de palmeira: frondes em arco, dobradas na nervura; as novas apontam para cima e as velhas penduram
  palmeira(x, y, z, n, comp, larg, S = 4) { const R = this.R; for (let i = 0; i < n; i++) { const a = i * 2.39996 + R() * .3, f = i / (n - 1), el = 1.25 - f * 1.55 + (R() - .5) * .16, cv = 1.05 + f * .55, L = comp * (.86 + R() * .22) * (f > .85 ? .86 : 1), d = new V(Math.cos(a), 0, Math.sin(a)), l = new V(-d.z, 0, d.x), p = [new V(x, y, z)], an = []; for (let k = 0; k < S; k++) { const e = el - cv * (k + .5) / S * 1.25; an.push(e); p.push(p[k].clone().addScaledVector(d, Math.cos(e) * L / S).add(new V(0, Math.sin(e) * L / S, 0))); } for (let k = 0; k < S; k++) { const u = new V().addScaledVector(d, -Math.sin(an[k])).add(new V(0, Math.cos(an[k]), 0)); for (const s of [-1, 1]) { const asa = l.clone().multiplyScalar(s * larg * .5 * .86).addScaledVector(u, -larg * .5 * (.34 + f * .3)), N = u.clone().addScaledVector(l, s * .45).add(new V(0, .35, 0)).normalize(), A = p[k], B = p[k + 1], C = B.clone().add(asa), D = A.clone().add(asa), e = s > 0 ? 1 : 0; for (const [o, c, w] of [[A, .5, k / S], [B, .5, (k + 1) / S], [C, e, (k + 1) / S], [A, .5, k / S], [C, e, (k + 1) / S], [D, e, k / S]]) this.v(o, N, 'palma', c, w); } } } for (let k = 0; k < 5; k++) { const a = k * 1.3, c = [x + Math.cos(a) * .2, y - .22, z + Math.sin(a) * .2]; this.tronco([c[0], c[1] - .14, c[2]], [c[0], c[1] + .12, c[2]], .12, .09, 4); } return this; }
  fim() { const g = new T.BufferGeometry(), a = (n, v, k) => g.setAttribute(n, new T.Float32BufferAttribute(v, k)); a('position', this.p, 3); a('normal', this.n, 3); a('uv', this.u, 2); return g; }
}
