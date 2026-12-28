// LUZ: o que acontece depois de desenhar a cena: oclusão de contato, brilho de lente e cor
import { T } from './geo.js';
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function criarLente(rend) {
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const cam = new T.Camera(), cena = new T.Scene(), q = new T.Mesh(tri); q.frustumCulled = false; cena.add(q);
  const mat = (fragmentShader, uniforms, tm = false) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: tm });
  const alvo = (esc) => { const t = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }); t.esc = esc; return t; };
  let base = null, amostras = -1, W = 4, H = 4; const b4 = [alvo(4), alvo(4)], b16 = [alvo(16), alvo(16)], ao = alvo(2), px = new T.Vector2();
  // guarda só o que é mais claro que o branco do papel
  const claro = mat('varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=clamp(texture2D(t,u+o*d).rgb,vec3(0.),vec3(9.));c+=s/(1.+max(s.r,max(s.g,s.b))*.25);}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.78,1.9,l),1.);}', { t: { value: null }, d: { value: new T.Vector2() } });
  const borra = mat('varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new T.Vector2() } });
  const copia = mat('varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}', { t: { value: null } });
  const oc = mat(`varying vec2 u;uniform sampler2D z;uniform mat4 ip;uniform vec2 px;uniform float pj;
vec3 P(vec2 v){vec4 p=ip*vec4(v*2.-1.,texture2D(z,v).r*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=P(u);if(-p.z>70.){gl_FragColor=vec4(1.);return;}vec2 e=px;vec3 r=P(u+vec2(e.x,0.)),l=P(u-vec2(e.x,0.)),t=P(u+vec2(0.,e.y)),b=P(u-vec2(0.,e.y));vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b;vec3 n=normalize(cross(dx,dy));
vec2 cx=mod(floor(gl_FragCoord.xy),4.);float a=fract((cx.x*4.+cx.y)*.618034+.03)*6.283,o=0.,R=min(.11,1.1*pj/-p.z);for(int i=0;i<9;i++){float k=(float(i)+.5)/9.,g=a+float(i)*2.4;vec3 s=P(u+vec2(cos(g)*px.y/px.x*.0+cos(g)*px.x/px.y,sin(g))*R*sqrt(k))-p;float d=length(s);o+=max(0.,dot(s,n)/max(d,.001)-.2)*smoothstep(1.7,.3,d);}
gl_FragColor=vec4(vec3(clamp(1.-o/9.*2.3,0.,1.)),1.);}`, { z: { value: null }, ip: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, pj: { value: 1 } });
  const fim = mat(`varying vec2 u;uniform sampler2D t,b1,b2,a;uniform float ao,tempo,noite,vel;uniform vec2 pa;uniform vec3 sp;
void main(){vec2 c0=u-.5;vec3 c=max(texture2D(t,u).rgb,vec3(0.));if(ao>0.){float o=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)o+=texture2D(a,u+vec2(float(i)-1.5,float(j)-1.5)*pa).r;c*=mix(1.,o*.0625,ao);}
if(vel>.01){vec3 s=c;float n=1.;for(int i=1;i<4;i++){s+=texture2D(t,u-c0*dot(c0,c0)*vel*float(i)).rgb;n+=1.;}c=mix(c,s/n,smoothstep(.12,.4,dot(c0,c0)));}
c+=texture2D(b1,u).rgb*.42+texture2D(b2,u).rgb*(.5+noite*.25);if(sp.z>.01){vec2 d=(sp.xy-u)/20.*.92,q=u+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5);vec3 s=vec3(0.);float w=1.;for(int i=0;i<20;i++){s+=min(texture2D(b1,q).rgb,vec3(2.5))*w*step(0.,q.x)*step(q.x,1.)*step(q.y,1.);w*=.94;q+=d;}c+=s*.03*sp.z*smoothstep(1.1,.1,length(sp.xy-u));}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,.98);g=mix(g,g*g*(3.-2.*g),.2);g+=mix(vec3(-.006,.004,.016),vec3(.016,.006,-.012),smoothstep(.15,.8,l));g*=1.-dot(c0,c0)*.3;g+=(fract(sin(dot(gl_FragCoord.xy+tempo,vec2(12.9898,78.233)))*43758.5453)-.5)*.016;gl_FragColor=vec4(g,1.);}`, { t: { value: null }, b1: { value: null }, b2: { value: null }, a: { value: null }, ao: { value: 0 }, tempo: { value: 0 }, noite: { value: 0 }, vel: { value: 0 }, pa: { value: new T.Vector2() }, sp: { value: new T.Vector3() } }, true);
  const passe = (m, para) => { q.material = m; rend.setRenderTarget(para); rend.render(cena, cam); };
  const borrar = (par, n) => { const [a, b] = par; for (let k = 0; k < n; k++) { borra.uniforms.t.value = a.texture; borra.uniforms.d.value.set(1 / a.width, 0); passe(borra, b); borra.uniforms.t.value = b.texture; borra.uniforms.d.value.set(0, 1 / a.height); passe(borra, a); } };
  return {
    // nivel 0: direto na tela; 1: lente; 2: lente e oclusão
    pinta(c, k, nivel, o = {}) {
      if (!nivel) { rend.setRenderTarget(null); rend.render(c, k); return; }
      rend.getDrawingBufferSize(px); const am = nivel > 1 ? 4 : 2;
      if (!base || am !== amostras) { base?.dispose(); base?.depthTexture?.dispose(); amostras = am; W = 0; base = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: am }); base.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); }
      if (px.x !== W || px.y !== H) { W = px.x; H = px.y; base.setSize(W, H); for (const t of [...b4, ...b16, ao]) t.setSize(Math.max(2, W / t.esc | 0), Math.max(2, H / t.esc | 0)); }
      const auto = rend.shadowMap.autoUpdate; rend.setRenderTarget(base); rend.render(c, k); rend.shadowMap.autoUpdate = false;
      if (nivel > 1) { const v = oc.uniforms; v.z.value = base.depthTexture; v.ip.value.copy(k.projectionMatrixInverse); v.px.value.set(1 / W, 1 / H); v.pj.value = k.projectionMatrix.elements[5] * .5; passe(oc, ao); }
      claro.uniforms.t.value = base.texture; claro.uniforms.d.value.set(1 / W, 1 / H); passe(claro, b4[0]); borrar(b4, 1); copia.uniforms.t.value = b4[0].texture; passe(copia, b16[0]); borrar(b16, 2);
      const f = fim.uniforms; f.t.value = base.texture; o.raios ? f.sp.value.set(...o.raios) : f.sp.value.setScalar(0); f.b1.value = b4[0].texture; f.b2.value = b16[0].texture; f.a.value = ao.texture; f.ao.value = nivel > 1 ? .85 : 0; f.pa.value.set(1 / ao.width, 1 / ao.height); f.tempo.value = (o.tempo || 0) % 10; f.noite.value = o.noite || 0; f.vel.value = o.vel || 0; passe(fim, null); rend.shadowMap.autoUpdate = auto;
    },
  };
}
