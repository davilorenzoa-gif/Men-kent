// MÁRMORE VIVO 4.0 — os sites da GuDev e as estátuas gregas (9:16). seek(t) desenha o quadro t.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildShards, shardMaterial, rng } from './shards.js';

const W = 1080, H = 1920, MODO = new URLSearchParams(location.search).get('modo') || 'main';
const GOLD = new T.Color('#ffb45a'), AMBER = 0xffb469, WARM = 0xffe2bd;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lin = (a, b, t) => cl((t - a) / (b - a));
const sm = (a, b, t) => { const x = lin(a, b, t); return x * x * (3 - 2 * x); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3), eo5 = x => 1 - Math.pow(1 - x, 5);
const mix = (a, b, t) => a + (b - a) * t, v3 = (x, y, z) => new T.Vector3(x, y, z);

// ---------- renderizador + pós (DOF de verdade pelo buffer de profundidade, bloom, grão) ----------
const R = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: true });
R.setSize(W, H, false); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .85; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const cam = new T.PerspectiveCamera(32, W / H, .02, 80);
const WORLD = new T.Scene(); WORLD.background = new T.Color(0x000000); WORLD.fog = new T.FogExp2(0x000000, .12);
const pm = new T.PMREMGenerator(R); WORLD.environment = pm.fromEquirectangular(await new RGBELoader().loadAsync('assets/warm.hdr')).texture; WORLD.environmentIntensity = .16;

class SceneDOF extends Pass {
  constructor() {
    super(); this.rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4 }); this.rt.depthTexture = new T.DepthTexture(W, H); this.rt.depthTexture.type = T.FloatType;
    this.focus = 1; this.aperture = 0; this.maxCoc = 26;
    this.q = new FullScreenQuad(new T.ShaderMaterial({
      uniforms: { tC: { value: null }, tD: { value: null }, uF: { value: 1 }, uA: { value: 0 }, uMax: { value: 26 }, uN: { value: .02 }, uFar: { value: 80 }, uPx: { value: new T.Vector2(1 / W, 1 / H) } },
      vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `uniform sampler2D tC;uniform sampler2D tD;uniform float uF;uniform float uA;uniform float uMax;uniform float uN;uniform float uFar;uniform vec2 uPx;varying vec2 vU;
      float lz(vec2 u){float d=texture2D(tD,u).r*2.-1.;return 2.*uN*uFar/(uFar+uN-d*(uFar-uN));}
      float coc(float z){return clamp(uA*abs(z-uF)/max(z,.001)*900.,0.,uMax);}
      void main(){float z=lz(vU);float c0=coc(z);vec4 acc=vec4(texture2D(tC,vU).rgb,1.);if(uA<1e-5||uMax<.5){gl_FragColor=texture2D(tC,vU);return;}
        float ga=2.39996;for(int i=1;i<64;i++){float r=sqrt(float(i)/63.);float a=float(i)*ga;vec2 o=vec2(cos(a),sin(a))*r*uMax;vec2 u=vU+o*uPx;float zs=lz(u);float cs=coc(zs);
          float w=smoothstep(r*uMax-1.5,r*uMax+.5,(zs<z?cs:min(cs,c0)));vec3 col=texture2D(tC,u).rgb;acc+=vec4(col*w,w);} gl_FragColor=vec4(acc.rgb/acc.a,1.);}`
    }));
  }
  render(r, wb) {
    r.setRenderTarget(this.rt); r.render(WORLD, cam);
    const u = this.q.material.uniforms; u.tC.value = this.rt.texture; u.tD.value = this.rt.depthTexture; u.uF.value = this.focus; u.uA.value = this.aperture; u.uMax.value = this.maxCoc; u.uN.value = cam.near; u.uFar.value = cam.far;
    r.setRenderTarget(this.renderToScreen ? null : wb); this.q.render(r);
  }
}
const comp = new EffectComposer(R, new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType }));
const dof = new SceneDOF(); comp.addPass(dof);
const bloom = new UnrealBloomPass(new T.Vector2(W, H), .35, .55, .98); comp.addPass(bloom);
comp.addPass(new OutputPass());
const fin = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uV: { value: .55 }, uCA: { value: .0015 }, uFade: { value: 0 }, uMB: { value: new T.Vector2() }, uZB: { value: 0 } },
  vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uT;uniform float uV;uniform float uCA;uniform float uFade;uniform vec2 uMB;uniform float uZB;varying vec2 vU;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 d=vU-.5;float r2=dot(d*vec2(.5625,1.),d*vec2(.5625,1.))*4.;
    vec3 c;if(length(uMB)+uZB>.0005){c=vec3(0.);for(int k=0;k<24;k++){float s=float(k)/23.;vec2 o=uMB*(s-.5)-d*uZB*s;c+=vec3(texture2D(tDiffuse,vU+o-d*uCA*r2).r,texture2D(tDiffuse,vU+o).g,texture2D(tDiffuse,vU+o+d*uCA*r2).b);}c/=24.;}
    else c=vec3(texture2D(tDiffuse,vU-d*uCA*r2).r,texture2D(tDiffuse,vU).g,texture2D(tDiffuse,vU+d*uCA*r2).b);
    c*=mix(1.,smoothstep(1.25,.2,length(d*vec2(1.,1.15))*1.6),uV);
    float g=h(vU*vec2(1080.,1920.)+fract(uT*7.13)*91.)-.5;c+=g*.055*(1.-c*.6);
    c=mix(c,c*vec3(1.03,1.,.94),.6);c*=1.-uFade;gl_FragColor=vec4(c,1.);}`
}); comp.addPass(fin);

// ---------- utilidades de cena ----------
const TL = new T.TextureLoader();
const tex = async (u, srgb = true) => { const t = await TL.loadAsync(u); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
function beam(top, bottom, rTop, rBot, color, op) {
  const g = new T.CylinderGeometry(rTop, rBot, top.distanceTo(bottom), 64, 1, true);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false,
    uniforms: { uC: { value: new T.Color(color) }, uO: { value: op }, uT: { value: 0 } },
    vertexShader: `varying vec3 vN;varying vec3 vV;varying float vY;varying vec3 vW;void main(){vY=uv.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform vec3 uC;uniform float uO;uniform float uT;varying vec3 vN;varying vec3 vV;varying float vY;varying vec3 vW;
    float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453);}
    float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){float f=pow(abs(dot(vN,vV)),3.);float a=f*smoothstep(0.,.35,vY)*smoothstep(1.,.85,vY);float n=.45+1.1*n3(vW*5.+vec3(0.,uT*.3,uT*.12))*n3(vW*13.-vec3(uT*.2));gl_FragColor=vec4(uC*a*uO*n,1.);}` });
  const me = new T.Mesh(g, m); me.position.copy(top).add(bottom).multiplyScalar(.5); me.quaternion.setFromUnitVectors(v3(0, 1, 0), top.clone().sub(bottom).normalize()); WORLD.add(me); return me;
}
function dust(n, c, size, seed, big = 1) {
  const r = rng(seed), p = new Float32Array(n * 3), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { p[i * 3] = c.x + (r() - .5) * size.x; p[i * 3 + 1] = c.y + (r() - .5) * size.y; p[i * 3 + 2] = c.z + (r() - .5) * size.z; ph[i] = r() * 100; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('ph', new T.BufferAttribute(ph, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
    uniforms: { uT: { value: 0 }, uO: { value: 0 }, uL: { value: v3(0, 0, 0) }, uLR: { value: 1 }, uUp: { value: 0 } },
    vertexShader: `attribute float ph;uniform float uT;uniform vec3 uL;uniform float uLR;uniform float uUp;varying float vB;
    void main(){vec3 p=position+vec3(sin(uT*.27+ph)*.04,sin(uT*.19+ph*1.3)*.05+uT*.012+uUp*fract(ph*3.1),cos(uT*.21+ph)*.04);
    float d=length(p-uL);vB=(.08+exp(-d*d/(uLR*uLR)))*(.3+.7*fract(ph*7.13));vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_PointSize=${big.toFixed(2)}*(1.4+fract(ph*3.7)*2.6)*${H}.*.0016/max(.05,-mv.z);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float uO;varying float vB;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(vec3(1.,.78,.45)*a*a*vB*uO,1.);}` });
  const pts = new T.Points(g, m); pts.frustumCulled = false; WORLD.add(pts); return pts;
}
const setDust = (d, t, o, L, LR = .8, up = 0) => { const u = d.material.uniforms; u.uT.value = t; u.uO.value = o; if (L) u.uL.value.copy(L); u.uLR.value = LR; u.uUp.value = up; };
const plinthMat = new T.MeshPhysicalMaterial({ color: 0x0b0a09, roughness: .22, clearcoat: .6, clearcoatRoughness: .25 });

// ---------- A e E: busto (Poly Haven marble_bust_01, CC0) ----------
const gl = await new GLTFLoader().loadAsync('assets/marble_bust_01_2k.gltf');
let src; gl.scene.traverse(o => { if (o.isMesh) src = o; }); src.updateWorldMatrix(true, false);
const bustMat = src.material; bustMat.normalMap = await tex('assets/textures/marble_bust_01_nor_gl_4k.jpg', false); bustMat.map = await tex('assets/textures/marble_bust_01_diff_4k.jpg'); bustMat.roughnessMap = await tex('assets/textures/marble_bust_01_rough_4k.jpg', false);
[bustMat.normalMap, bustMat.map, bustMat.roughnessMap].forEach(t => { t.flipY = false; });
const bgeo = src.geometry.clone().applyMatrix4(src.matrixWorld); bgeo.computeBoundingBox(); const BB = bgeo.boundingBox, BC = BB.getCenter(v3()), BS = BB.getSize(v3());
const ORG = v3(BC.x + .01, BB.min.y + BS.y * .82, BB.max.z - .02);
// A: busto inteiro
const bustA = new T.Mesh(bgeo, bustMat); bustA.castShadow = bustA.receiveShadow = true; WORLD.add(bustA);
const plA = new T.Mesh(new T.CylinderGeometry(.24, .26, .9, 96), plinthMat); plA.position.set(BC.x, BB.min.y - .45, BC.z); plA.receiveShadow = true; WORLD.add(plA);
// E: estilhaços com volume
const EZ = -60; const K = 64;
const SH = buildShards(bgeo, { K, thick: .022, origin: ORG });
const SU = { uSim: { value: 0 }, uConv: { value: 0 }, uConvP: { value: BC.clone().add(v3(0, .06, 0)) }, uSeam: { value: 0 }, uCrack: { value: 0 }, uGrow: { value: 0 }, uHot: { value: 0 }, uOrg: { value: ORG }, uSeeds: { value: SH.seeds }, uW: { value: SH.wts }, uGold: { value: GOLD.clone() }, uDis: { value: 0 } };
const shOuter = shardMaterial(bustMat.clone(), SU, K, false), shInner = shardMaterial(new T.MeshStandardMaterial({ color: 0xe6dfd2, roughness: .88 }), SU, K, true);
const shards = new T.Mesh(SH.geo, [shOuter, shInner]); shards.castShadow = shards.receiveShadow = true; shards.frustumCulled = false; shards.position.z = EZ; WORLD.add(shards);
const plE = new T.Mesh(new T.CylinderGeometry(.24, .26, .9, 96), plinthMat); plE.position.set(BC.x, BB.min.y - .45, BC.z + EZ); WORLD.add(plE);

// luzes reaproveitadas de estação em estação
const key = new T.SpotLight(WARM, 0, 14, .34, .75, 1.3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0003; key.shadow.normalBias = .01; WORLD.add(key, key.target);
const rim = new T.SpotLight(AMBER, 0, 12, .5, .85, 1.4); WORLD.add(rim, rim.target);
const fill = new T.PointLight(0xffd09a, 0, 4, 2); WORLD.add(fill);
const core = new T.PointLight(0xffa040, 0, 2.2, 2); WORLD.add(core);
const kick = new T.SpotLight(0xffc888, 0, 10, .6, .9, 1.4); WORLD.add(kick, kick.target);
function rig(at, kp, rp, ki, ri, fi = 0, fp) { key.position.copy(at).add(kp); key.target.position.copy(at); key.intensity = ki * .38; rim.position.copy(at).add(rp); rim.target.position.copy(at); rim.intensity = ri * .45; fill.intensity = fi; if (fp) fill.position.copy(at).add(fp); kick.intensity = 0; }

const beamA = beam(v3(BC.x + .45, BC.y + 2.4, BC.z + .5), v3(BC.x, BB.min.y - .1, BC.z), .03, .42, 0xffd9a8, 0);
const dustA = dust(2200, BC.clone().add(v3(0, .3, .3)), v3(2.2, 2.4, 2.4), 3);
const beamE = beam(v3(BC.x + .4, BC.y + 2.4, EZ + BC.z + .5), v3(BC.x, BB.min.y - .1, EZ + BC.z), .03, .45, 0xffd9a8, 0);
const dustE = dust(2600, v3(BC.x, BC.y + .3, EZ + BC.z + .3), v3(2.6, 2.4, 2.6), 5);


// ---------- 4.0: estátuas gregas (Three D Scans, Oliver Laric: sem direitos reservados) + os sites da GuDev ----------
const marble = new T.MeshPhysicalMaterial({ color: 0xe2dbcf, roughness: .38, clearcoat: .15, clearcoatRoughness: .45, sheen: .2, sheenColor: new T.Color(0xfff1dc), sheenRoughness: .6 });
marble.onBeforeCompile = sh => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOP;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p*=2.03;a*=.5;}return s;}`)
  .replace('#include <color_fragment>', `#include <color_fragment>
vec3 q=vOP*2.4;float w=fb(q*1.3);float v=abs(sin((q.x*1.7+q.y*.6+q.z*1.1+w*3.2)*3.14159));float vein=1.-smoothstep(0.,.05,v);
float spk=fb(vOP*60.);diffuseColor.rgb*=mix(vec3(1.),vec3(.7,.68,.66),vein*.5)*(.93+.12*spk)*mix(vec3(1.),vec3(.97,.94,.9),fb(q*4.));`);
};
async function loadStatue(n) {
  const g = await new GLTFLoader().loadAsync(`statg/${n}-up.glb`); let geo; g.scene.traverse(o => { if (o.isMesh) geo = o.geometry; });
  geo.computeVertexNormals(); const m = new T.Mesh(geo, marble); m.castShadow = m.receiveShadow = true; return m;
}
const SITE = {}; for (const n of ['s911', 'fornalha', 'curva', 'oleira', 'nor', 'sola']) SITE[n] = await (await fetch(`sites/${n}/avg.json`)).json();
const SC = new Map(); const siteTex = async (n, i) => { const k = n + i; if (!SC.has(k)) { const t = await tex(`sites/${n}/${String(i).padStart(3, '0')}.jpg`); t.anisotropy = 4; t.generateMipmaps = true; SC.set(k, t); if (SC.size > 40) { const f = SC.keys().next().value; SC.get(f).dispose(); SC.delete(f); } } return SC.get(k); };
// o celular: corpo de vidro preto + tela que nasce em mármore e ganha vida por uma rachadura de ouro
const bodyMat = new T.MeshPhysicalMaterial({ color: 0x0c0c0d, metalness: .7, roughness: .28, clearcoat: 1, clearcoatRoughness: .12 });
function makeCard(h) {
  const w = h * 390 / 844, g = new T.Group();
  const body = new T.Mesh(new RoundedBoxGeometry(w * 1.055, h * 1.028, h * .03, 4, w * .1), bodyMat); body.castShadow = true; g.add(body);
  const U = { uMap: { value: null }, uLive: { value: 0 }, uOrg: { value: new T.Vector2(.5, .5) }, uA: { value: w / h }, uO: { value: .95 }, uSeed: { value: Math.random() * 10 } };
  const scr = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ uniforms: U, fog: false, toneMapped: false,
    vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D uMap;uniform float uLive;uniform vec2 uOrg;uniform float uA;uniform float uO;uniform float uSeed;varying vec2 vU;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p*=2.07;a*=.5;}return s;}
    void main(){vec2 A=vec2(uA,1.);vec2 q=abs(vU-.5)*A-(A*.5-.055);if(length(max(q,0.))>.055)discard;
      vec3 c=texture2D(uMap,vU).rgb;float l=dot(c,vec3(.3,.59,.11));
      // mármore: o site como relevo esculpido na pedra
      float w=fb(vU*vec2(3.,6.)+uSeed);float v=abs(sin((vU.x*2.2+vU.y*5.+w*3.)*3.14159));float vein=1.-smoothstep(0.,.05,v);
      vec3 m=mix(vec3(.30,.285,.26),vec3(.86,.83,.78),smoothstep(.02,.9,pow(l,.8)))*(.92+.12*fb(vU*90.));m*=mix(1.,.72,vein*.55);
      float d=length((vU-uOrg)*A);float e=uLive;float j=(fb(vU*14.+uSeed)-.5)*.09;float k=smoothstep(e-.015,e+.015,d+j);
      vec3 col=mix(c,m,k);float s=exp(-pow((d+j-e)/.012,2.))*step(.001,uLive)*(1.-smoothstep(1.15,1.5,uLive));
      col+=vec3(1.,.66,.3)*s*2.4;col+=.035*smoothstep(.1,.9,vU.y-vU.x*.5);gl_FragColor=vec4(col*uO,1.);}` }));
  scr.position.z = h * .015 + .0008; g.add(scr); g.userData = { U, w, h }; return g;
}
const cardNormal = c => v3(0, 0, 1).applyQuaternion(c.getWorldQuaternion(new T.Quaternion()));
const cardCenter = c => c.getWorldPosition(v3());
const scrL = new T.PointLight(0xffffff, 0, 4.5, 2); WORLD.add(scrL);
// estações: cada site na frente de uma estátua
const ST = [
  { site: 's911', st: 'mercury', sc: 1.5, base: -1.0, card: [.24, -.09, .25, -.3, -.45, 0], h: .34, f0: 0, rate: 1, label: ['911 · Edições', 'Uma volta, cada cor.'] },
  { site: 'fornalha', st: 'venus', sc: 1.7, base: -1.0, card: [.46, -.08, .38, 0, -.3, 0], h: .85, f0: 4, rate: 1.15, label: ['Fornalha · padaria', 'A noite do pão.'] },
  { site: 'curva', st: 'plato', sc: .95, base: -.62, card: [-.42, -.12, .36, 0, .3, 0], h: .8, f0: 6, rate: 1.15, label: ['Curva · café', 'A torra, em doze minutos.'] },
  { site: 'oleira', st: 'aphrodite', sc: .95, base: -.62, card: [.42, -.12, .36, 0, -.3, 0], h: .8, f0: 2, rate: 1.15, label: ['Oleira · cerâmica', 'O barro vira vaso.'] },
  { site: 'nor', st: 'mars', sc: 2.1, base: -1.36, card: [-.42, -.14, .4, 0, .3, 0], h: .85, f0: 2, rate: 1.15, label: ['Atelier NØR · arquitetura', 'Matéria, luz e o espaço entre.'] },
  { site: 'sola', st: 'hermes', sc: 2.0, base: -1.3, card: [.46, -.18, .42, 0, -.3, 0], h: .85, f0: 4, rate: 1.15, label: ['SOLA · tênis', 'Pinte o seu.'] },
];
const TS = [4.0, 8.4, 10.44, 12.48, 14.52, 16.56, 18.6];
for (let k = 0; k < ST.length; k++) {
  const S = ST[k]; S.card_ = S.card; S.O = v3(0, 0, -8 - 8 * k); S.t0 = TS[k]; S.t1 = TS[k + 1]; S.n = SITE[S.site].length;
  S.g = new T.Group(); S.g.position.copy(S.O); WORLD.add(S.g);
  S.mesh = await loadStatue(S.st); S.mesh.scale.setScalar(S.sc); S.mesh.position.y = S.base; S.g.add(S.mesh);
  const pl = new T.Mesh(new T.CylinderGeometry(.3 * S.sc + .05, .32 * S.sc + .05, 1.6, 96), plinthMat); pl.position.y = S.base - .8; pl.receiveShadow = true; S.g.add(pl);
  S.card = makeCard(S.h); const c = S.card; c.position.set(S.card_[0], S.card_[1], S.card_[2]); c.rotation.set(S.card_[3], S.card_[4], S.card_[5], 'YXZ'); S.g.add(c);
  S.dust = dust(1800, S.O.clone().add(v3(0, 0, .4)), v3(3, 2.6, 2.4), 30 + k);
}
// a roda dos seis sites em volta do busto (antes de estilhaçar)
const ring = ST.map((S, i) => { const c = makeCard(.36); c.userData.site = S.site; c.userData.fl = Math.min(S.n - 1, Math.floor(S.f0 + (S.t1 - S.t0) * 30 * S.rate)); WORLD.add(c); return c; });
const stationVis = k => ST.forEach((S, i) => { S.g.visible = i === k; S.dust.visible = i === k; });
// ---------- F: partículas douradas que formam o logo ----------
const LP = await (await fetch('logo-pts.json')).json(); const NPt = LP.w.length;
const LOGO_W = 760, LOGO_Y = 860, LOGO_H = LOGO_W / LP.asp; // px na tela
const pr = rng(21), aS = new Float32Array(NPt * 3), aT = new Float32Array(NPt * 2), aD = new Float32Array(NPt), aR = new Float32Array(NPt), aW = new Float32Array(NPt);
for (let i = 0; i < NPt; i++) {
  let x, y, z; do { x = pr() * 2 - 1; y = pr() * 2 - 1; z = pr() * 2 - 1; } while (x * x + y * y + z * z > 1);
  aS.set([x * .11, y * .11, z * .11], i * 3);
  const px = (W - LOGO_W) / 2 + LP.p[i * 2] * LOGO_W, py = LOGO_Y - LOGO_H / 2 + LP.p[i * 2 + 1] * LOGO_H;
  aT.set([px / W * 2 - 1, -(py / H * 2 - 1)], i * 2); aD[i] = LP.p[i * 2] * .9 + pr() * .35; aR[i] = pr(); aW[i] = LP.w[i];
}
const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(aS, 3)); pg.setAttribute('aT', new T.BufferAttribute(aT, 2)); pg.setAttribute('aD', new T.BufferAttribute(aD, 1)); pg.setAttribute('aR', new T.BufferAttribute(aR, 1)); pg.setAttribute('aW', new T.BufferAttribute(aW, 1));
const PU = { uP: { value: -1 }, uC: { value: v3() }, uInv: { value: new T.Matrix4() }, uZ: { value: .9 }, uO: { value: 0 }, uOut: { value: 0 } };
const parts = new T.Points(pg, new T.ShaderMaterial({ uniforms: PU, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, fog: false,
  vertexShader: `attribute vec2 aT;attribute float aD;attribute float aR;attribute float aW;uniform float uP;uniform vec3 uC;uniform mat4 uInv;uniform float uZ;uniform float uOut;varying float vA;varying vec3 vCol;
  void main(){float t=clamp((uP-aD)/1.15,0.,1.);float e=t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;
  vec4 tw=uInv*vec4(aT,uZ,1.);tw/=tw.w;vec3 s=uC+position*(1.+3.*smoothstep(0.,.3,uP-aD+.3));
  vec3 p=mix(s,tw.xyz,e);float sw=sin(3.14159*e);p+=vec3(sin(aR*40.+uP*2.)*.12,cos(aR*31.+uP*1.7)*.09,sin(aR*17.)*.1)*sw;
  p+=vec3(sin(aR*90.+uP*.7),cos(aR*70.+uP*.9)+.4,sin(aR*50.))*.06*uOut*(.5+aR);
  vA=smoothstep(0.,.05,uP-aD+.25)*(1.-uOut*(.4+.6*aR));vCol=mix(vec3(1.,.72,.36),aW>.5?vec3(1.,.97,.92):vec3(1.,.45,.2),smoothstep(.75,1.,t)*.85);
  vec4 mv=viewMatrix*vec4(p,1.);gl_PointSize=(1.6+aR*1.6+2.5*sw)*(1.+.6*(1.-t));gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `varying float vA;varying vec3 vCol;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(vCol*a*vA*.9,1.);}` }));
parts.frustumCulled = false; WORLD.add(parts);


// ---------- texto ----------
const LINES = [
  [.5, 3.68, 300, 78, [['Há 2.000 anos,', 'sans']]],
  [1.0, 3.68, 395, 78, [['quem queria ser', 'sans'], ['lembrado', 'ser']]],
  [2.0, 3.68, 1500, 86, [['virava', 'sans']]],
  [2.3, 3.68, 1600, 150, [['estátua.', 'ser gold']]],
  [4.55, 7.9, 250, 80, [['Hoje, quem é lembrado', 'sans']]],
  [5.35, 7.9, 345, 132, [['é encontrado.', 'ser gold']]],
  ...ST.flatMap((S, k) => { const a = k ? S.t0 + .55 : 6.2, b = S.t1 - .3; return [[a, b, 1660, 22, [[`${String(k + 1).padStart(2, '0')} — ${S.label[0]} · conceito GuDev`, 'kick']]], [a + .1, b, 1710, 66, [[S.label[1], 'ser']]]]; }),
  [18.95, 20.85, 200, 80, [['Quem não aparece,', 'sans']]],
  [19.45, 20.85, 295, 132, [['vira pedra.', 'ser gold']]],
  [21.5, 24.6, 1510, 96, [['Pare de ser', 'sans']]],
  [21.95, 24.6, 1610, 168, [['estátua.', 'ser gold']]],
];
const lineEls = LINES.map(([t0, t1, top, size, parts]) => {
  const d = document.createElement('div'); d.className = 'ln'; d.style.top = top + 'px'; d.style.fontSize = size + 'px'; const ws = [];
  parts.forEach(([txt, cls], pi) => txt.split(' ').forEach((w, wi) => { const mk = document.createElement('span'); mk.className = 'mk'; const s = document.createElement('span'); s.className = cls; s.textContent = w; mk.appendChild(s); d.appendChild(mk); d.appendChild(document.createTextNode(' ')); ws.push(s); }));
  document.getElementById('lines').appendChild(d); return ws;
});
function drawText(t) { LINES.forEach(([t0, t1], i) => lineEls[i].forEach((s, k) => { const p = eo5(lin(t0 + k * .07, t0 + k * .07 + .75, t)), q = eio(lin(t1 - .45 + k * .04, t1 + k * .04, t)); s.style.transform = `translateY(${(1 - p) * 112 - q * 112}%)`; })); }
const shade = document.createElement('div'); Object.assign(shade.style, { position: 'absolute', left: 0, right: 0, bottom: 0, height: '640px', background: 'linear-gradient(transparent,rgba(0,0,0,.6) 60%)', opacity: 0 }); document.getElementById('ov').insertBefore(shade, document.getElementById('lines'));
const tag = document.getElementById('tag'), cta = document.getElementById('cta'), flash = document.getElementById('flash');
tag.style.top = (LOGO_Y + LOGO_H / 2 + 70) + 'px'; cta.style.top = '1700px';
const logoImg = new Image(); logoImg.src = 'assets/logo.png'; await logoImg.decode();
const logoEl = document.createElement('div'); Object.assign(logoEl.style, { position: 'absolute', left: (W - LOGO_W) / 2 + 'px', top: (LOGO_Y - LOGO_H / 2) + 'px', width: LOGO_W + 'px', height: LOGO_H + 'px' });
const li = logoImg.cloneNode(); li.style.width = '100%'; li.style.height = '100%'; li.style.display = 'block'; logoEl.appendChild(li);
const cursor = document.createElement('div'); // a barra "_" do logo vira o cursor de luz que revela
Object.assign(cursor.style, { position: 'absolute', top: (LOGO_Y - LOGO_H / 2 - 20) + 'px', height: (LOGO_H + 40) + 'px', width: '3px', background: 'linear-gradient(transparent,#ffd59a 30%,#fff 50%,#ffd59a 70%,transparent)', boxShadow: '0 0 30px 8px rgba(255,170,80,.55)', opacity: 0 });
document.getElementById('ov').insertBefore(logoEl, tag); document.getElementById('ov').insertBefore(cursor, tag);
// tampa a barra "_" do logo enquanto ela pisca como cursor
const usW = LOGO_W * (2104 - 1822) / 2104, usX = (W - LOGO_W) / 2 + LOGO_W * 1822 / 2104, usY = LOGO_Y - LOGO_H / 2 + LOGO_H * 398 / 488, usH = LOGO_H * (476 - 398) / 488;
const blink = document.createElement('div'); Object.assign(blink.style, { position: 'absolute', left: usX + 'px', top: usY + 'px', width: usW + 'px', height: usH + 'px', background: '#000', opacity: 0 }); document.getElementById('ov').insertBefore(blink, tag);


// ---------- planos ----------
const look = (p, t) => { cam.position.copy(p); cam.lookAt(t); };
function orbit(c, az, el, r) { return v3(c.x + Math.sin(az) * r, c.y + el, c.z + Math.cos(az) * r); }
function hideAll() { [beamA, beamE].forEach(b => b.material.uniforms.uO.value = 0); [dustA, dustE].forEach(d => d.material.uniforms.uO.value = 0); PU.uO.value = 0; core.intensity = 0; scrL.intensity = 0; }
const CAM = [ // P0 → P1 (local), olhar
  [[1.0, .15, 2.3], [.62, .02, 1.45], [.1, .02, .15]],
  [[-.4, .12, 3.05], [-.08, .02, 2.55], [.16, .02, 0]],
  [[.3, .02, 2.75], [.02, -.02, 2.3], [-.24, -.06, 0]],
  [[-.3, .02, 2.75], [-.02, -.02, 2.3], [.24, -.06, 0]],
  [[.42, -.02, 3.15], [.1, -.06, 2.65], [-.13, -.05, 0]],
  [[-.38, -.04, 3.15], [-.08, -.08, 2.65], [.15, -.08, 0]],
];
const EXIT = ['dive', 'whip', 'dive', 'whip', 'dive', 'dive'], ENTER = ['whip', 'dive', 'whip', 'dive', 'whip', 'dive'];
const ORGS = [[.78, .16], [.5, 1.05], [-.05, .5], [.5, 1.05], [1.05, .5], [.5, 1.05]];
const _c = new T.Color(); let NEED = [];
function screenLight(S, f, on) {
  const a = SITE[S.site][f]; _c.setRGB(a[0], a[1], a[2], T.SRGBColorSpace); const hsl = {}; _c.getHSL(hsl); _c.setHSL(hsl.h, Math.min(1, hsl.s * 1.6 + .05), .5 + .15 * hsl.l);
  scrL.color.copy(_c).lerp(new T.Color(0xdfe6ff), 1 - on); scrL.position.copy(cardCenter(S.card)).add(cardNormal(S.card).multiplyScalar(.35)); scrL.intensity = .25 + 1.5 * on;
}
function shot(t) {
  hideAll(); NEED = []; stationVis(-1); ring.forEach(c => c.visible = false);
  bustA.visible = plA.visible = t < 4.05; shards.visible = plE.visible = t > 18;
  dof.aperture = 0; dof.maxCoc = 26; cam.fov = 32; fin.uniforms.uMB.value.set(0, 0); fin.uniforms.uZB.value = 0; fin.uniforms.uV.value = .55; bloom.strength = .35; fin.uniforms.uFade.value = 0;
  // 1. MEMÓRIA — a luz acha o busto; um chicote leva ao presente
  if (t < 4.0) {
    const L = sm(.6, 2.0, t);
    rig(BC, v3(.45, 2.4, .5), v3(-1.2, .5, -1.1), 55 * L, 10 * sm(1.4, 3, t), .18 * sm(2, 3.5, t), v3(.6, 0, .7));
    beamA.material.uniforms.uO.value = .16 * L; beamA.material.uniforms.uT.value = t;
    setDust(dustA, t, sm(.1, 1.2, t), v3(BC.x + .2, BC.y + .4, BC.z + .2), .6 + .8 * L);
    const u = eio(lin(0, 4.0, t));
    const p = orbit(v3(BC.x, BB.min.y + BS.y * .7, BC.z), mix(-.95, -.3, u), mix(.02, .05, u), mix(1.75, 1.0, u));
    const tg = v3(BC.x, BB.min.y + BS.y * mix(.62, .72, u), BC.z);
    look(p, tg); dof.focus = cam.position.distanceTo(tg); dof.aperture = mix(.0042, .0032, u);
    const wp = Math.pow(lin(3.72, 4.0, t), 2); cam.rotateY(-.9 * wp); fin.uniforms.uMB.value.set(.11 * wp, 0);
    fin.uniforms.uFade.value = 1 - sm(0, .5, t);
    return;
  }
  // 2–7. OS SITES — cada um na frente de uma estátua; o site nasce em mármore e ganha vida, a luz da tela pinta a pedra
  for (let k = 0; k < ST.length; k++) {
    const S = ST[k]; if (t >= S.t1) continue;
    stationVis(k);
    const aliveA = k ? S.t0 + .22 : 5.2, alive = lin(aliveA, aliveA + (k ? .55 : .75), t);
    const U = S.card.userData.U; U.uLive.value = eo(alive) * 1.5; U.uOrg.value.set(...ORGS[k]);
    const f = alive > 0 ? Math.min(S.n - 1, Math.round(S.f0 + Math.max(0, t - aliveA - .1) * 30 * S.rate)) : S.f0;
    NEED.push([U, S.site, f]);
    screenLight(S, f, eo(alive));
    const at = S.O.clone().add(v3(0, S.base + S.sc * .62, 0));
    rig(at, v3(1.3, 2.3, 1.5), v3(-1.5, 1.6, -1.3), 40, 18, 0);
    setDust(S.dust, t, .85, cardCenter(S.card), 1.1);
    if (S.st === 'plato') S.mesh.rotation.y = -.5 * sm(S.t0 + .45, S.t0 + 1.35, t);
    if (S.st === 'aphrodite') S.mesh.rotation.y = .35 * sm(S.t0 + .45, S.t0 + 1.35, t); // Platão vira a cabeça pro site
    if (k === 0 && t > 5.2) { core.position.copy(cardCenter(S.card)).add(cardNormal(S.card).multiplyScalar(.05)); core.intensity = .5 * Math.exp(-(t - 5.2) * 3.5); }
    const [P0, P1, LK] = CAM[k]; const u = eio(k ? lin(S.t0, S.t1, t) : lin(4.0, 8.1, t));
    const p = S.O.clone().add(v3(...P0).lerp(v3(...P1), u)), tg = S.O.clone().add(v3(...LK));
    const cc = cardCenter(S.card), cn = cardNormal(S.card);
    let zb = 0, mb = 0, rot = 0;
    if (ENTER[k] === 'dive') { const back = 1 - eo5(lin(S.t0, S.t0 + .6, t)); p.lerp(cc.clone().add(cn.clone().multiplyScalar(.05 * S.h)), back); tg.lerp(cc, back); zb += .15 * back * back; }
    else { const wi = 1 - eo5(lin(S.t0, S.t0 + .55, t)); rot += .9 * wi * wi; mb += .11 * wi * wi; }
    if (EXIT[k] === 'dive') { const dv = Math.pow(lin(S.t1 - .4, S.t1, t), 2.3); p.lerp(cc.clone().add(cn.clone().multiplyScalar(.02)), dv); tg.lerp(cc, Math.min(1, dv * 1.5)); zb += .15 * dv; }
    else { const wp = Math.pow(lin(S.t1 - .28, S.t1, t), 2); rot -= .9 * wp; mb += .11 * wp; }
    look(p, tg); if (rot) cam.rotateY(rot);
    fin.uniforms.uZB.value = zb; fin.uniforms.uMB.value.set(mb, 0);
    dof.focus = p.distanceTo(cc); dof.aperture = .0032;
    return;
  }
  // 8. A RODA — os seis sites giram em volta do busto, que racha; na batida, estilhaça e os sites voam junto
  const EC = v3(BC.x, BC.y, BC.z + EZ), ECz = v3(0, 0, EZ);
  if (t < 26) {
    const st = lin(21, 24.8, t), rot = Math.PI / 3 + .32 * (t - 18.6) + .9 * eo(st);
    ring.forEach((c, i) => { c.visible = true; const a = i * Math.PI / 3 + rot, R = .78 * (1 + 3.2 * eo(st)); const pos = v3(EC.x + Math.sin(a) * R, BC.y + .05 + .16 * Math.cos(a + .6) + .5 * st * (i % 3 - 1), EC.z + Math.cos(a) * R * .8);
      c.position.copy(pos); c.lookAt(pos.clone().add(v3(Math.sin(a) * .55, 0, 1))); if (st > 0) { c.rotateX(st * (1.5 + i * .4)); c.rotateZ(st * (i % 2 ? 2 : -2)); }
      c.userData.U.uLive.value = 1.5; NEED.push([c.userData.U, c.userData.site, c.userData.fl]); });
  }
  if (t < 27.5) {
    const crack = sm(18.9, 21.0, t);
    rig(EC, v3(.4, 2.4, .5), v3(-1.2, .55, -1.1), 48 * sm(18.6, 19.4, t), 9, .1, v3(.5, -.1, .6));
    beamE.material.uniforms.uO.value = .14 * sm(18.8, 20, t); beamE.material.uniforms.uT.value = t;
    SU.uCrack.value = 1; SU.uGrow.value = mix(0, .62, eio(crack)) + (t > 21 ? 1 : 0); SU.uHot.value = .3 + .6 * crack + (t > 21 ? .2 : 0);
    const st = lin(21.0, 27.5, t); SU.uSim.value = t < 21 ? 0 : (1 - Math.pow(1 - st, 1.6)) * 2.2; SU.uConv.value = 0; SU.uSeam.value = 0; SU.uDis.value = 0;
    core.position.copy(EC); core.intensity = t > 21 ? .9 * (1 - .5 * st) : .5 * crack;
    setDust(dustE, t, 1, EC, .9, .2 * st);
    let p, tg;
    if (t < 21) {
      const u = eio(lin(18.6, 21, t)); p = orbit(v3(EC.x, BB.min.y + BS.y * .62, EC.z), mix(.05, .2, u), mix(.05, .02, u), mix(1.95, 1.5, u)); tg = v3(EC.x, BB.min.y + BS.y * .7, EC.z);
      const c5 = ring[5], back = 1 - eo5(lin(18.6, 19.3, t)); const cc = cardCenter(c5), cn = cardNormal(c5);
      p.lerp(cc.clone().add(cn.multiplyScalar(.03)), back); tg.lerp(cc, back); fin.uniforms.uZB.value = .15 * back * back;
      dof.focus = p.distanceTo(EC) - .3; dof.aperture = .0032;
    } else { const u = lin(21, 27.5, t); const r = mix(1.5, 1.6, eo(lin(21, 22.8, t))) - .55 * Math.sin(Math.PI * eio(lin(22.8, 26.2, t))) + .15 * sm(26, 27.5, t);
      p = orbit(v3(EC.x, BB.min.y + BS.y * .62, EC.z), mix(.2, -1.05, eio(u)), mix(.02, .14, u), r); tg = v3(EC.x, BB.min.y + BS.y * .6, EC.z); cam.fov = mix(32, 52, eio(lin(21, 23, t))); dof.focus = Math.max(.3, r - .1); dof.aperture = .0028; }
    look(p, tg);
    return;
  }
  // 9. ASSINATURA — os cacos convergem, viram ouro em pó e escrevem a GuDev
  {
    SU.uCrack.value = 1; SU.uGrow.value = 2; SU.uSim.value = 2.2; SU.uHot.value = .6;
    SU.uConv.value = eio(lin(27.5, 29.7, t)); SU.uSeam.value = sm(28.2, 29.6, t); SU.uDis.value = sm(29.7, 30.7, t) * 1.05;
    rig(EC, v3(.4, 2.4, .5), v3(-1.2, .55, -1.1), 40 * (1 - sm(30.5, 32, t) * .6), 9, .1, v3(.5, -.1, .6));
    core.position.copy(SU.uConvP.value).add(ECz); core.intensity = Math.max(0, .5 + .9 * sm(28.5, 29.8, t) - 1.4 * sm(30, 31.5, t));
    beamE.material.uniforms.uO.value = .14 * (1 - sm(30, 32, t)); beamE.material.uniforms.uT.value = t; setDust(dustE, t, 1 - .5 * sm(31, 33, t), EC, .9, .3);
    const C = SU.uConvP.value.clone().add(ECz);
    const u0 = eio(lin(27.5, 30.2, t));
    const pE = orbit(v3(EC.x, BB.min.y + BS.y * .62, EC.z), -1.05, .14, 1.75);
    const pF = C.clone().add(v3(0, .02, 1.25));
    const p = pE.lerp(pF, u0).add(v3(Math.sin(t * .3) * .01 * (1 - u0), 0, -.04 * sm(31, 38, t)));
    const tg = v3(EC.x, BB.min.y + BS.y * .6, EC.z).lerp(C, u0);
    cam.fov = mix(52, 34, u0); look(p, tg); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    dof.focus = p.distanceTo(C); dof.aperture = .002 * (1 - sm(30.5, 31.5, t));
    PU.uC.value.copy(C); PU.uP.value = t - 29.75; PU.uO.value = 1; PU.uOut.value = sm(32.1, 33.6, t);
    PU.uInv.value.copy(cam.projectionMatrixInverse).premultiply(cam.matrixWorld);
    const ndc = C.clone().project(cam); PU.uZ.value = ndc.z;
    bloom.strength = .55 + .35 * sm(29.6, 30.6, t) * (1 - sm(31.8, 33, t));
    fin.uniforms.uFade.value = sm(37.35, 38, t);
  }
}
const KICKS = [[4.0, .4], [8.4, .3], [10.44, .25], [12.48, .25], [14.52, .25], [16.56, .25], [18.6, .35], [21.0, 1]];
window.seek = async t => {
  fin.uniforms.uT.value = t; shot(t);
  for (const [a, k] of KICKS) { const e = t - a; if (e > 0 && e < .7) { const d = Math.exp(-e * 7) * k; cam.rotateX(.006 * d * Math.sin(e * 70)); cam.rotateZ(.004 * d * Math.sin(e * 53 + 1)); } }
  for (const [U, n, i] of NEED) U.uMap.value = await siteTex(n, i);
  cam.updateProjectionMatrix(); comp.render();
  drawText(t); shade.style.opacity = sm(6.0, 6.5, t) * (1 - sm(18.3, 18.6, t)) + sm(21.0, 21.6, t) * (1 - sm(24.3, 24.8, t)) * .7;
  const scan = eio(lin(31.0, 32.0, t));
  logoEl.style.opacity = t < 31 ? 0 : 1; logoEl.style.clipPath = `inset(0 ${(1 - scan) * 100}% 0 0)`;
  cursor.style.left = ((W - LOGO_W) / 2 + scan * LOGO_W - 1) + 'px'; cursor.style.opacity = sm(30.9, 31.1, t) * (1 - sm(32.0, 32.3, t));
  blink.style.opacity = t > 34.6 && t < 37.6 ? (Math.floor((t - 34.6) * 2.2) % 2 ? 1 : 0) : 0;
  tag.style.opacity = sm(32.6, 33.4, t); tag.style.transform = `translateY(${(1 - eo5(lin(32.6, 33.6, t))) * 26}px)`; tag.style.letterSpacing = mix(.04, 0, eo5(lin(32.6, 34, t))) + 'em';
  cta.style.opacity = sm(33.8, 34.6, t);
  flash.style.opacity = 0;
};
await document.fonts.ready;
window.ready = true;
