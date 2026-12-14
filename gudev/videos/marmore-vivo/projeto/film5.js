// MÁRMORE VIVO 5.0 — sites mostrados de 7 jeitos, só bustos vestidos (9:16). seek(t) desenha o quadro t.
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
await document.fonts.load('92px IS'); await document.fonts.load('34px JB'); await document.fonts.load('500 92px IT');

// ---------- texturas dos sites: celular (sites/<n>, 30 q/s) e computador (desk/<n>, 12 q/s) ----------
const SC = new Map();
const BLACK = new T.DataTexture(new Uint8Array([40, 40, 40, 255]), 1, 1); BLACK.needsUpdate = true;
const siteTex = async path => { if (!SC.has(path)) { let t; try { t = await tex(path); } catch (e) { console.warn('falta', path); return BLACK; } t.anisotropy = 4; SC.set(path, t); if (SC.size > 90) { const f = SC.keys().next().value; SC.get(f).dispose(); SC.delete(f); } } return SC.get(path); };
const MOB = { s911: 103, fornalha: 76, curva: 76, oleira: 76, nor: 76, sola: 76 };
const mobF = (n, sec, f0 = 0) => `sites/${n}/${String(Math.max(0, Math.min(MOB[n] - 1, Math.round(f0 + sec * 30)))).padStart(3, '0')}.jpg`;
const DESKN = 51;
const deskF = (n, sec, f0 = 0) => { const i = Math.round(f0 + Math.max(0, sec) * 12); const k = i % (2 * DESKN - 2); return `desk/${n}/${String(k < DESKN ? k : 2 * DESKN - 2 - k).padStart(3, '0')}.jpg`; };
let NEED = []; // [uniforms, path]
const _c = new T.Color();
const groups = {}; const G = n => { const g = new T.Group(); g.visible = false; WORLD.add(g); groups[n] = g; return g; };
const only = n => { for (const k in groups) groups[k].visible = k === n; };

// ---------- o celular (vidro preto, câmeras atrás) com tela que nasce em mármore ----------
const bodyMat = new T.MeshPhysicalMaterial({ color: 0x0c0c0d, metalness: .7, roughness: .28, clearcoat: 1, clearcoatRoughness: .12 });
const lensMat = new T.MeshPhysicalMaterial({ color: 0x050506, metalness: .2, roughness: .05, clearcoat: 1 });
const SCR_FS = `uniform sampler2D uMap;uniform float uLive;uniform vec2 uOrg;uniform float uA;uniform float uO;uniform float uSeed;uniform float uRad;varying vec2 vU;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p*=2.07;a*=.5;}return s;}
    void main(){vec2 A=vec2(uA,1.);vec2 q=abs(vU-.5)*A-(A*.5-uRad);if(length(max(q,0.))>uRad)discard;
      vec3 c=texture2D(uMap,vU).rgb;float l=dot(c,vec3(.3,.59,.11));
      float w=fb(vU*vec2(3.,6.)+uSeed);float v=abs(sin((vU.x*2.2+vU.y*5.+w*3.)*3.14159));float vein=1.-smoothstep(0.,.05,v);
      vec3 m=mix(vec3(.30,.285,.26),vec3(.86,.83,.78),smoothstep(.02,.9,pow(l,.8)))*(.92+.12*fb(vU*90.));m*=mix(1.,.72,vein*.55);
      float d=length((vU-uOrg)*A);float e=uLive;float j=(fb(vU*14.+uSeed)-.5)*.09;float k=smoothstep(e-.015,e+.015,d+j);
      vec3 col=mix(c,m,k);float s=exp(-pow((d+j-e)/.012,2.))*step(.001,uLive)*(1.-smoothstep(1.15,1.5,uLive));
      col+=vec3(1.,.66,.3)*s*2.4;col+=.035*smoothstep(.1,.9,vU.y-vU.x*.5);gl_FragColor=vec4(col*uO,1.);}`;
const VS_UV = `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
function screenMat(asp, rad = .055) {
  const U = { uMap: { value: null }, uLive: { value: 1.5 }, uOrg: { value: new T.Vector2(.5, .5) }, uA: { value: asp }, uO: { value: .95 }, uSeed: { value: Math.random() * 10 }, uRad: { value: rad } };
  return { U, m: new T.ShaderMaterial({ uniforms: U, fog: false, toneMapped: false, vertexShader: VS_UV, fragmentShader: SCR_FS }) };
}
function makePhone(h) {
  const w = h * 390 / 844, g = new T.Group(), d = h * .03;
  const body = new T.Mesh(new RoundedBoxGeometry(w * 1.055, h * 1.028, d, 4, w * .1), bodyMat); body.castShadow = true; g.add(body);
  const { U, m } = screenMat(w / h); const scr = new T.Mesh(new T.PlaneGeometry(w, h), m); scr.position.z = d / 2 + .0008; g.add(scr);
  const bump = new T.Mesh(new RoundedBoxGeometry(w * .42, w * .42, d * .5, 3, w * .06), bodyMat); bump.position.set(-w * .24, h * .37, -d * .6); g.add(bump);
  [[-.33, .44], [-.15, .44], [-.24, .3]].forEach(([x, y]) => { const l = new T.Mesh(new T.CylinderGeometry(w * .07, w * .07, d * .4, 32), lensMat); l.rotation.x = Math.PI / 2; l.position.set(w * x, h * y, -d * .95); g.add(l); });
  g.userData = { U, w, h }; return g;
}
const scrL = new T.PointLight(0xffffff, 0, 4.5, 2); WORLD.add(scrL);

// ---------- 1. o relógio de bolso (referência: relógio de ouro na tela verde da pasta) ----------
const goldMat = new T.MeshPhysicalMaterial({ color: 0xd9a65c, metalness: 1, roughness: .2, clearcoat: .4, clearcoatRoughness: .2 });
function faceTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
  const g = x.createRadialGradient(512, 470, 60, 512, 512, 520); g.addColorStop(0, '#f7f0e1'); g.addColorStop(1, '#d9ccb1'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  x.translate(512, 512); x.strokeStyle = '#2a2522'; x.fillStyle = '#2a2522';
  x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 470, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 440, 0, 7); x.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; x.lineWidth = i % 5 ? 3 : 7; x.beginPath(); x.moveTo(Math.sin(a) * 440, -Math.cos(a) * 440); x.lineTo(Math.sin(a) * (i % 5 ? 470 : 470), -Math.cos(a) * (i % 5 ? 470 : 470)); x.stroke(); }
  const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  x.font = '400 92px IS'; x.textAlign = 'center'; x.textBaseline = 'middle';
  R.forEach((r, i) => { const a = i / 12 * Math.PI * 2; x.save(); x.translate(Math.sin(a) * 355, -Math.cos(a) * 355); x.rotate(a); x.fillText(r, 0, 0); x.restore(); });
  x.font = '400 34px JB'; x.fillText('GUDEV · MMXXVI', 0, 170);
  x.beginPath(); x.arc(0, 210 + 40, 70, 0, 7); x.lineWidth = 2; x.stroke();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const handGeo = (len, wid) => { const g = new T.BoxGeometry(wid, len, .0012); g.translate(0, len * .42, 0); return g; };
const handMat = new T.MeshStandardMaterial({ color: 0x15110e, roughness: .4, metalness: .5 });
const WATCH = (() => {
  const piv = new T.Group(), g = new T.Group(), R = .085, L = .62; piv.add(g); g.position.y = -L;
  const cs = new T.Mesh(new T.CylinderGeometry(R, R * .97, .024, 128), goldMat); cs.rotation.x = Math.PI / 2; g.add(cs);
  const rimT = new T.Mesh(new T.TorusGeometry(R * .965, .0065, 24, 128), goldMat); rimT.position.z = .012; g.add(rimT);
  const face = new T.Mesh(new T.CircleGeometry(R * .93, 128), new T.MeshStandardMaterial({ map: faceTexture(), roughness: .35, metalness: 0 })); face.position.z = .0122; g.add(face);
  const hh = new T.Mesh(handGeo(R * .5, .0045), handMat), mh = new T.Mesh(handGeo(R * .76, .003), handMat), sh = new T.Mesh(handGeo(R * .8, .0012), new T.MeshStandardMaterial({ color: 0x9a2b18 }));
  [hh, mh, sh].forEach((m, i) => { m.position.z = .0128 + i * .0006; g.add(m); });
  const pin = new T.Mesh(new T.CylinderGeometry(.003, .003, .004, 16), goldMat); pin.rotation.x = Math.PI / 2; pin.position.z = .0145; g.add(pin);
  const glass = new T.Mesh(new T.SphereGeometry(R * 1.6, 64, 16, 0, Math.PI * 2, 0, .62), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, metalness: 0, transparent: true, opacity: .1, clearcoat: 1 }));
  glass.rotation.x = Math.PI / 2; glass.position.z = .0125 - R * 1.6 * Math.cos(.62) + .004; g.add(glass);
  const stem = new T.Mesh(new T.CylinderGeometry(.009, .009, .022, 32), goldMat); stem.position.y = R + .01; g.add(stem);
  const knob = new T.Mesh(new T.CylinderGeometry(.013, .013, .012, 32), goldMat); knob.position.y = R + .026; g.add(knob);
  const bow = new T.Mesh(new T.TorusGeometry(.022, .004, 16, 48), goldMat); bow.position.y = R + .05; g.add(bow);
  // corrente: elos alternados subindo até o pivô
  const lg = new T.TorusGeometry(.0068, .0017, 10, 20), n = Math.ceil((L - R - .07) / .0108);
  for (let i = 0; i < n; i++) { const l = new T.Mesh(lg, goldMat); l.scale.set(1, 1.35, 1); l.position.y = -L + R + .074 + i * .0108; if (i % 2) l.rotation.y = Math.PI / 2; piv.add(l); }
  return { piv, g, hh, mh, sh };
})();

// ---------- 2. a multidão de bustos cinzas, um de ouro (referência: a multidão com a pessoa dourada) ----------
const loadGeo = async u => { const g = await new GLTFLoader().loadAsync(u); let geo; g.scene.traverse(o => { if (o.isMesh) geo = o.geometry; }); geo.computeVertexNormals(); return geo; };
const crowdG = G('crowd');
const stoneMat = new T.MeshStandardMaterial({ color: 0x8e8a85, roughness: .85 });
const xlo = await loadGeo('bust-xlo.glb'), lo = await loadGeo('bust-lo.glb');
const CR = { nx: 30, nz: 40, sx: .34, sz: .4 }; const CRN = CR.nx * CR.nz;
const HERO = { i: 22, j: 14 };
const crowdI = new T.InstancedMesh(xlo, stoneMat, CRN), crowdNear = new T.InstancedMesh(lo, stoneMat, 340), crowdHi = new T.InstancedMesh(bgeo, stoneMat, 30);
{ const r = rng(77), m = new T.Matrix4(), q = new T.Quaternion(), s = v3(1, 1, 1); let k = 0, kn = 0, kh = 0;
  for (let i = 0; i < CR.nz; i++) for (let j = 0; j < CR.nx; j++) {
    if (i === HERO.i && j === HERO.j) continue;
    const x = (j - CR.nx / 2) * CR.sx + (r() - .5) * .1, z = (i - CR.nz / 2) * CR.sz + (r() - .5) * .12, sc = .92 + r() * .16;
    q.setFromAxisAngle(v3(0, 1, 0), (r() - .5) * .9); s.setScalar(sc); m.compose(v3(x, 0, z), q, s);
    const di = Math.abs(i - HERO.i), dj = Math.abs(j - HERO.j);
    if (di <= 2 && dj <= 2 && kh < 30) crowdHi.setMatrixAt(kh++, m); else if (di <= 9 && dj <= 8 && kn < 340) crowdNear.setMatrixAt(kn++, m); else crowdI.setMatrixAt(k++, m);
  }
  crowdI.count = k; crowdNear.count = kn; crowdHi.count = kh; }
[crowdI, crowdNear, crowdHi].forEach(c => { c.castShadow = c.receiveShadow = true; crowdG.add(c); });
const HP = v3((HERO.j - CR.nx / 2) * CR.sx, 0, (HERO.i - CR.nz / 2) * CR.sz);
const heroMat = new T.MeshPhysicalMaterial({ color: 0x8e8a85, metalness: 0, roughness: .85, clearcoat: 0, emissive: new T.Color(0xff8a2a), emissiveIntensity: 0 });
const heroB = new T.Mesh(bgeo, heroMat); heroB.position.copy(HP); heroB.castShadow = true; crowdG.add(heroB);
const floorC = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshStandardMaterial({ color: 0x0d0c0b, roughness: .9 })); floorC.rotation.x = -Math.PI / 2; floorC.receiveShadow = true; crowdG.add(floorC);
const halo = new T.Mesh(new T.CircleGeometry(.4, 64), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uO: { value: 0 } },
  vertexShader: VS_UV, fragmentShader: `uniform float uO;varying vec2 vU;void main(){float d=length(vU-.5)*2.;gl_FragColor=vec4(vec3(1.,.6,.25)*uO*pow(1.-clamp(d,0.,1.),2.),1.);}` }));
halo.rotation.x = -Math.PI / 2; halo.position.copy(HP).add(v3(0, .002, 0)); crowdG.add(halo);
const sky = new T.DirectionalLight(0xc9d4e6, 0); sky.position.set(1.5, 10, 4); sky.castShadow = true; sky.shadow.mapSize.set(2048, 2048); sky.shadow.camera.left = sky.shadow.camera.bottom = -4; sky.shadow.camera.right = sky.shadow.camera.top = 4; sky.shadow.camera.far = 30; sky.shadow.bias = -.0005;
crowdG.add(sky); sky.target.position.copy(HP); crowdG.add(sky.target);
const beamC = beam(v3(HP.x + .5, 6, HP.z + .4), v3(HP.x, 0, HP.z), .05, .5, 0xffc48a, 0); WORLD.remove(beamC); crowdG.add(beamC);

// ---------- 3. holofotes: o celular girando (referência: iPhone girando na tela verde) + flashes dos fotógrafos ----------
const spotG = G('spot');
const phone3 = makePhone(.42); spotG.add(phone3);
const aph = await loadStatue('aphrodite'); aph.scale.setScalar(1.25); aph.position.set(.42, -.95, -1.15); aph.rotation.y = -.35; spotG.add(aph);
const press = new T.InstancedMesh(xlo, new T.MeshStandardMaterial({ color: 0x050505, roughness: 1 }), 40);
{ const r = rng(5), m = new T.Matrix4(), q = new T.Quaternion(); for (let i = 0; i < 40; i++) { const x = (i % 20 - 9.5) * .16 + (r() - .5) * .06, z = .55 + Math.floor(i / 20) * .16 + r() * .05; q.setFromAxisAngle(v3(0, 1, 0), Math.PI + (r() - .5) * .6); m.compose(v3(x, -.78 + r() * .05, z), q, v3(1, 1, 1).multiplyScalar(.9 + r() * .2)); press.setMatrixAt(i, m); } }
spotG.add(press);
const FL = []; const flashTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,250,240,.9)'); g.addColorStop(.4, 'rgba(255,230,200,.15)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; [[0, 128, 256, 128], [128, 0, 128, 256]].forEach(([a, b, c2, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c2, d); x.stroke(); }); return new T.CanvasTexture(c); })();
{ const r = rng(9); for (let i = 0; i < 16; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: flashTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); s.position.set((r() - .5) * 2.4, -.62 + r() * .12, .5 + r() * .35); s.userData.ph = r(); spotG.add(s); FL.push(s); } }
const flashL = new T.PointLight(0xfff4e6, 0, 6, 1.5); flashL.position.set(0, -.3, 1.2); spotG.add(flashL);
const SNAPS = [7.81, 8.93, 9.77, 10.6, 11.15];
const PH_SITES = [['s911', '911 · Edições', 'Uma volta, cada cor.', 0], ['fornalha', 'Fornalha · padaria', 'A noite do pão.', 4], ['curva', 'Curva · café', 'A torra, em doze minutos.', 6], ['oleira', 'Oleira · cerâmica', 'O barro vira vaso.', 2], ['sola', 'SOLA · tênis', 'Pinte o seu.', 4]];
const FLASHES = [7.81, 8.37, 8.93, 9.2, 9.77, 10.05, 10.6, 10.88, 11.15, 11.42];

// ---------- 4. a parede de TVs antigas (referência: TVs antigas ligando e desligando) ----------
const tvG = G('tv');
const CRT_FS = `uniform sampler2D uMap;uniform float uOn;uniform float uT;uniform float uSeed;uniform float uA;uniform float uGain;varying vec2 vU;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 c=vU*2.-1.;c*=1.+.07*vec2(c.y*c.y,c.x*c.x);vec2 u=c*.5+.5;
    float edge=smoothstep(0.,.025,u.x)*smoothstep(1.,.975,u.x)*smoothstep(0.,.03,u.y)*smoothstep(1.,.97,u.y);
    float roll=step(.5,uOn)*0.;vec3 s=texture2D(uMap,clamp(u+vec2((h(vec2(floor(u.y*240.),uT))-.5)*.004*(1.-smoothstep(.6,1.,uOn)),0.),0.,1.)).rgb;
    float sl=.82+.18*sin(u.y*720.*3.14159);vec3 mask=vec3(.9+.1*sin(gl_FragCoord.x*2.094),.9+.1*sin(gl_FragCoord.x*2.094+2.094),.9+.1*sin(gl_FragCoord.x*2.094+4.188));
    vec3 col=s*sl*mask*1.12;
    float nz=h(u*vec2(320.,240.)+fract(uT*13.7+uSeed));vec3 st=vec3(nz)*.8;
    // liga: ponto → linha → tela; chiado no meio
    float w=smoothstep(0.,.18,uOn),ht=mix(.006,1.,smoothstep(.2,.55,uOn));
    float vis=step(abs(c.x),w)*step(abs(c.y),ht);
    float mixS=smoothstep(.55,.85,uOn);vec3 img=mix(st,col,mixS)+vec3(1.)*(1.-smoothstep(.15,.5,uOn))*1.5;
    vec3 off=vec3(.025,.03,.028)*(1.-dot(c,c)*.4);
    vec3 o=mix(off,img*vis,step(.001,uOn));o*=edge*(1.-.35*dot(c,c));o+=.05*vec3(.8,.9,1.)*pow(1.-abs(c.y),8.)*0.;
    gl_FragColor=vec4(o*uGain,1.);}`;
const TVS = [];
const caseMats = [new T.MeshStandardMaterial({ color: 0x3b2618, roughness: .55, metalness: 0 }), new T.MeshStandardMaterial({ color: 0xb9ad96, roughness: .6 }), new T.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .5 }), new T.MeshStandardMaterial({ color: 0x6d6a63, roughness: .55 })];
const knobMat = new T.MeshStandardMaterial({ color: 0x0e0e0e, roughness: .4, metalness: .3 });
function makeTV(w, kind, site, mat) {
  const g = new T.Group(), side = kind === 'side' ? w * .26 : 0, sw = w - side - w * .1, sh = sw * .75, h = sh + w * .14, d = w * .7;
  const box = new T.Mesh(new RoundedBoxGeometry(w, h, d, 3, w * .05), mat); box.position.z = -d / 2; box.castShadow = box.receiveShadow = true; g.add(box);
  const bez = new T.Mesh(new RoundedBoxGeometry(sw + w * .05, sh + w * .05, w * .04, 3, w * .03), knobMat); bez.position.set(-side / 2, 0, 0); g.add(bez);
  const U = { uMap: { value: null }, uOn: { value: 0 }, uT: { value: 0 }, uSeed: { value: Math.random() }, uA: { value: 4 / 3 }, uGain: { value: 1 } };
  const scr = new T.Mesh(new T.PlaneGeometry(sw, sh), new T.ShaderMaterial({ uniforms: U, fog: false, toneMapped: false, vertexShader: VS_UV, fragmentShader: CRT_FS })); scr.position.set(-side / 2, 0, w * .021); g.add(scr);
  if (side) for (let k = 0; k < 2; k++) { const kn = new T.Mesh(new T.CylinderGeometry(w * .045, w * .05, w * .04, 24), knobMat); kn.rotation.x = Math.PI / 2; kn.position.set(w / 2 - side / 2 - w * .03, sh * (.25 - k * .45), .01); g.add(kn); }
  const light = 0; g.userData = { U, site, w, h, sw, sh, side }; return g;
}
// pilha em pé (3 colunas x 5 linhas, cabe no 9:16): [x, y, largura, tipo, site, rotY, liga]
const DS = ['king-lanches', 'curva', 'tribunal', 'oleira', 'pecai', 'fornalha', 'vereda', '911-edicoes', 'andrade-ferro-e-aco', 'atelier-nor', 'katraka', 'sola', 'curva', 'pecai', 'king-lanches'];
const ONS = [11.7, 12.53, 11.7, 13.36, 11.7, 12.53, 14.2, 11.7, 13.36, 15.03, 14.2, 12.53, 15.03, 14.2, 13.36];
const PILE = []; { const r = rng(31); for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) { const i = row * 3 + col, w = .55 + r() * .1, k = r() < .55 ? 'side' : 'plain';
  PILE.push([(col - 1) * .63 + (r() - .5) * .05, row * .45 + (r() - .5) * .03, w, k, DS[i], (1 - col) * .12 + (r() - .5) * .1, ONS[i] + (r() - .5) * .08]); } }
PILE[7][3] = 'plain'; PILE[7][5] = 0; PILE[7][2] = .6; PILE[7][6] = 11.7;
PILE.forEach(([x, y, w, k, s, ry, on], i) => { const tv = makeTV(w, k, s, caseMats[(i * 7) % 4]); const hh = tv.userData.h; tv.position.set(x, y + hh / 2, -Math.abs(x) * .25 + (i % 2) * .05); tv.rotation.y = ry; tv.userData.on = on; tvG.add(tv); TVS.push(tv); });
const tvFloor = new T.Mesh(new T.PlaneGeometry(20, 20), new T.MeshStandardMaterial({ color: 0x0a0908, roughness: .7, metalness: .1 })); tvFloor.rotation.x = -Math.PI / 2; tvFloor.position.y = -.005; tvFloor.receiveShadow = true; tvG.add(tvFloor); tvG.updateMatrixWorld(true);
const tvL = [new T.PointLight(0x9fc4ff, 0, 3.5, 2), new T.PointLight(0xffd2a0, 0, 3.5, 2), new T.PointLight(0xb0e0ff, 0, 3.5, 2)]; tvL[0].position.set(-.5, .5, 1); tvL[1].position.set(.5, 1.2, 1.1); tvL[2].position.set(0, 1.9, 1); tvL.forEach(l => tvG.add(l));
const tvDust = dust(2600, v3(0, 1.1, .8), v3(2.4, 2.6, 2), 41); WORLD.remove(tvDust); tvG.add(tvDust);
const HERO_TV = 7; // o 911 no meio: a câmera entra nele

// ---------- 5. a venda de ouro (referência: busto de David com a faixa dourada nos olhos) ----------
const bandG = G('band');
const plato = await loadStatue('plato'); plato.scale.setScalar(1.2); plato.position.y = -.85; bandG.add(plato);
plato.geometry.computeBoundingBox(); const PBB = plato.geometry.boundingBox;
const bandTex = (() => { const c = document.createElement('canvas'); c.width = 2048; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 2048, 160);
  x.font = '500 92px IT'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#3a3a3a'; x.letterSpacing = '28px'; x.fillText('SEM SITE', 1024, 84); x.fillStyle = '#9a9a9a'; x.fillRect(0, 10, 2048, 4); x.fillRect(0, 146, 2048, 4);
  const t = new T.CanvasTexture(c); return t; })();
const bandMat = new T.MeshPhysicalMaterial({ color: 0xf0bd6a, metalness: 1, roughness: .26, envMapIntensity: 3, clearcoat: .6, bumpMap: bandTex, bumpScale: 2.5, roughnessMap: bandTex, side: T.DoubleSide });
const PH = PBB.max.y - PBB.min.y; const BAND = { r: .14, h: .072, dz: 0 }; BAND.eye = v3(0, -.85 + 1.2 * (PBB.min.y + .705 * PH), 1.2 * PBB.max.z - .004 - .14);
const bandHalves = [0, 1].map(k => { const m = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 96, 1, true, k ? 0 : -Math.PI * .6, Math.PI * .6), bandMat); m.userData.k = k; bandG.add(m); return m; });
bandMat.map = (() => { const c = document.createElement('canvas'); c.width = 2048; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 2048, 160);
  x.font = '500 92px IT'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4a2c08'; x.letterSpacing = '28px'; x.fillText('SEM SITE', 1024, 84); x.fillRect(0, 10, 2048, 3); x.fillRect(0, 147, 2048, 3);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })(); bandMat.needsUpdate = true;
bandHalves.forEach(m => { const mm = bandMat.clone(); ['map', 'bumpMap', 'roughnessMap'].forEach(n => { const t = bandMat[n].clone(); t.repeat.x = .5; t.offset.x = m.userData.k * .5; t.needsUpdate = true; mm[n] = t; }); m.material = mm; });
const bandLight = new T.PointLight(0xffa040, 0, 2.5, 2); bandG.add(bandLight);
const bandDust = dust(1800, v3(0, .1, .4), v3(2.4, 2.4, 2), 52); WORLD.remove(bandDust); bandG.add(bandDust);

// ---------- 6. o túnel: os sites um atrás do outro, a câmera atravessa ----------
const tunG = G('tun');
const TUN_HERO = [[22.26, 'desk', 'atelier-nor', 'Atelier NØR · arquitetura', 'Matéria, luz e o espaço entre.'], [23.93, 'desk', 'vereda', 'VEREDA · seminovos', 'Sem letra miúda.'], [25.03, 'desk', 'king-lanches', 'King Lanches · hamburgueria', 'A maionese da casa.'], [26.7, 'desk', 'andrade-ferro-e-aco', 'Andrade · ferro e aço', 'Do vergalhão à armação.']];
const TUN_GAP = 6, HOLD = 1.05; const tunPanels = [];
function tunPanel(kind, site, w, asp, pos, rot, f0) {
  const h = w / asp; const { U, m } = screenMat(asp, .02); const me = new T.Mesh(new T.PlaneGeometry(w, h), m); me.position.copy(pos); me.rotation.set(...rot); tunG.add(me);
  const fr = new T.Mesh(new T.PlaneGeometry(w * 1.02, h * 1.02 + .0001), new T.MeshBasicMaterial({ color: 0x000000 })); fr.position.copy(pos); fr.rotation.set(...rot); fr.translateZ(-.002); tunG.add(fr);
  const P = { me, U, kind, site, f0 }; tunPanels.push(P); return P;
}
TUN_HERO.forEach(([, k, s], i) => { const P = tunPanel(k, s, .78, 4 / 3, v3(0, 0, -i * TUN_GAP), [0, 0, 0], 0); P.hero = i; });
{ const r = rng(13), sides = ['s911', 'fornalha', 'curva', 'oleira', 'nor', 'sola'], dsk = ['tribunal', 'pecai', 'katraka', 'fornalha', 'oleira', 'curva', '911-edicoes', 'sola'];
  for (let i = 0; i < 26; i++) { const z = 2.2 - i * (TUN_GAP * 4 + 4) / 26, a = i * 2.4 + r(), rr = .85 + r() * .25, mob = i % 2 === 0;
    const pos = v3(Math.cos(a) * rr * .75, Math.sin(a) * rr, z); const rot = [0, -Math.sign(pos.x) * (.5 + r() * .4), 0];
    if (mob) tunPanel('mob', sides[i / 2 % 6 | 0], .34, 390 / 844, pos, rot, Math.floor(r() * 30)); else tunPanel('desk', dsk[(i / 2 | 0) % dsk.length], .62, 4 / 3, pos, rot, Math.floor(r() * 20)); } }
const tunDust = dust(4000, v3(0, 0, -10), v3(3, 3, 30), 61); WORLD.remove(tunDust); tunG.add(tunDust);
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
  [.45, 3.66, 300, 78, [['Há 2.000 anos,', 'sans']]],
  [.95, 3.66, 395, 78, [['quem queria ser', 'sans'], ['lembrado', 'ser']]],
  [2.0, 3.66, 1500, 86, [['virava', 'sans']]],
  [2.3, 3.66, 1600, 150, [['estátua.', 'ser gold']]],
  [4.15, 5.45, 250, 80, [['Hoje, todo mundo', 'sans']]],
  [4.5, 5.45, 345, 120, [['parece igual.', 'ser']]],
  [5.75, 7.55, 250, 80, [['Quem é lembrado', 'sans']]],
  [6.45, 7.55, 345, 132, [['é encontrado.', 'ser gold']]],
  [8.05, 11.42, 210, 76, [['Os holofotes vão', 'sans']]],
  [8.45, 11.42, 300, 112, [['pra quem aparece.', 'ser gold']]],
  [12.05, 16.4, 210, 76, [['Sites que ninguém', 'sans']]],
  [12.45, 16.4, 300, 124, [['passa reto.', 'ser gold']]],
  [17.35, 20.3, 230, 80, [['Sem site,', 'sans']]],
  [17.85, 20.3, 325, 124, [['ninguém te vê.', 'ser gold']]],
  [26.95, 28.3, 220, 80, [['Quem não aparece,', 'sans']]],
  [27.4, 28.3, 315, 132, [['vira pedra.', 'ser gold']]],
  [28.45, 29.42, 1510, 96, [['Pare de ser', 'sans']]],
  [28.6, 29.42, 1610, 168, [['estátua.', 'ser gold']]],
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
const A1 = [bustA, plA, beamA, dustA], A7 = [shards, plE, beamE, dustE];
const flashEl = document.getElementById('flash'), k1 = document.getElementById('kick1'), k2 = document.getElementById('kick2');
let FLASH = [0, '#fff'], KICK = null; // KICK = [top, a, b, t, txt1, txt2]
function hideAll() { [beamA, beamE].forEach(b => b.material.uniforms.uO.value = 0); [dustA, dustE].forEach(d => d.material.uniforms.uO.value = 0); PU.uO.value = 0; core.intensity = 0; scrL.intensity = 0; fill.intensity = 0; key.intensity = rim.intensity = 0; }
function phoneLight(card, path, on, mul = 1) { // a luz da tela pinta o que está perto
  const a = AVG[path] || [.5, .5, .5]; _c.setRGB(a[0], a[1], a[2], T.SRGBColorSpace); const hsl = {}; _c.getHSL(hsl); _c.setHSL(hsl.h, Math.min(1, hsl.s * 1.6 + .05), .5 + .15 * hsl.l);
  scrL.color.copy(_c); scrL.position.copy(card.getWorldPosition(v3())).add(v3(0, 0, 1).applyQuaternion(card.getWorldQuaternion(new T.Quaternion())).multiplyScalar(.35)); scrL.intensity = (.25 + 1.5 * on) * mul;
}
const topShade = document.createElement('div'); Object.assign(topShade.style, { position: 'absolute', left: 0, right: 0, top: 0, height: '760px', background: 'linear-gradient(rgba(0,0,0,.78),rgba(0,0,0,.45) 55%,transparent)', opacity: 0 }); document.getElementById('ov').insertBefore(topShade, document.getElementById('lines'));
const AVG = {}; for (const n of Object.keys(MOB)) { const a = await (await fetch(`sites/${n}/avg.json`)).json(); a.forEach((c, i) => AVG[`sites/${n}/${String(i).padStart(3, '0')}.jpg`] = c); }
const hz = (t, list, decay) => list.reduce((s, f) => { const e = t - f; return e > 0 && e < 1 ? s + Math.exp(-e * decay) : s; }, 0);

function shot(t) {
  hideAll(); NEED = []; FLASH = [0, '#fff']; KICK = null; only(null);
  A1.forEach(o => o.visible = t < 3.92); A7.forEach(o => o.visible = t >= 26.95);
  WORLD.fog.density = .12; dof.aperture = 0; dof.maxCoc = 26; cam.fov = 32; fin.uniforms.uMB.value.set(0, 0); fin.uniforms.uZB.value = 0; fin.uniforms.uV.value = .55; bloom.strength = .35; fin.uniforms.uFade.value = 0; R.toneMappingExposure = .85;
  // 1. MEMÓRIA — o relógio corre pra trás, a luz acha o busto
  if (t < 3.92) {
    WORLD.add(WATCH.piv);
    const L = sm(.6, 2.0, t);
    rig(BC, v3(.45, 2.4, .5), v3(-1.2, .5, -1.1), 55 * L, 10 * sm(1.4, 3, t), .18 * sm(2, 3.5, t), v3(.6, 0, .7));
    beamA.material.uniforms.uO.value = .16 * L; beamA.material.uniforms.uT.value = t;
    setDust(dustA, t, sm(.1, 1.2, t), v3(BC.x + .2, BC.y + .4, BC.z + .2), .6 + .8 * L);
    const u = eio(lin(0, 3.92, t)), c1 = v3(BC.x, BB.min.y + BS.y * .7, BC.z);
    const p = orbit(c1, mix(-.95, -.3, u), mix(.02, .05, u), mix(1.75, 1.0, u));
    const tg = v3(BC.x, BB.min.y + BS.y * mix(.62, .72, u), BC.z);
    // o relógio pendurado entre a câmera e o busto
    const p0 = orbit(c1, -.95, .02, 1.75), dir = v3(BC.x, BB.min.y + BS.y * .62, BC.z).sub(p0).normalize(), right = v3().crossVectors(dir, v3(0, 1, 0)).normalize();
    const wc = p0.clone().add(dir.clone().multiplyScalar(.62)).add(right.clone().multiplyScalar(-.045)).add(v3(0, -.012, 0));
    WATCH.piv.position.copy(wc).add(v3(0, .62, 0)); WATCH.piv.rotation.set(0, Math.atan2(p0.x - wc.x, p0.z - wc.z) + .25 * Math.sin(t * .9), .06 * Math.sin(t * 2.1 + .3) - .9 * Math.pow(lin(1.6, 3.92, t), 1.6));
    const back = 1.4 * t + 2.2 * t * t; WATCH.mh.rotation.z = back; WATCH.hh.rotation.z = back / 12; WATCH.sh.rotation.z = back * 9;
    fill.position.copy(wc).add(right.clone().multiplyScalar(.25)).add(v3(0, .2, 0)).add(dir.clone().multiplyScalar(-.15)); fill.intensity = .55 * (1 - sm(2.2, 3.2, t)) * sm(0, .5, t);
    look(p, tg);
    const wd = cam.position.distanceTo(wc), bd = cam.position.distanceTo(tg), rk = eio(lin(1.25, 2.1, t));
    dof.focus = mix(wd, bd, rk); dof.aperture = mix(.0062, .0034, rk);
    const wp = Math.pow(lin(3.62, 3.92, t), 2); cam.rotateY(-.9 * wp); fin.uniforms.uMB.value.set(.11 * wp, 0);
    fin.uniforms.uFade.value = 1 - sm(0, .5, t);
    return;
  }
  WORLD.remove(WATCH.piv);
  // 2. A MULTIDÃO — todo mundo igual; um acende em ouro; a câmera mergulha nele
  if (t < 7.81) {
    only('crowd'); WORLD.fog.density = .05;
    const ig = sm(5.59, 5.85, t), pulse = Math.exp(-Math.max(0, t - 5.59) * 5) * step01(t - 5.59);
    sky.intensity = mix(1.4, .55, ig); heroMat.color.set(0x8e8a85).lerp(new T.Color(0xd9a65c), ig); heroMat.metalness = ig; heroMat.roughness = mix(.85, .24, ig); heroMat.clearcoat = ig * .6; heroMat.emissiveIntensity = .3 * pulse + .02 * ig;
    halo.material.uniforms.uO.value = ig * (.55 + .8 * pulse);
    rig(HP.clone().add(v3(0, .35, 0)), v3(.6, 3.0, 2.0), v3(-1, 1.2, -1.2), 38 * ig, 12 * ig, .35 * ig, v3(.15, .45, .55));
    beamC.material.uniforms.uO.value = .1 * ig; beamC.material.uniforms.uT.value = t;
    bloom.strength = .35 + .4 * pulse;
    const u = eio(lin(3.92, 7.35, t));
    let p = HP.clone().add(v3(mix(1.1, .25, u), mix(6.2, 2.3, u), mix(3.8, 1.5, u))), tg = HP.clone().add(v3(mix(.9, 0, u), .2, mix(-.9, 0, u)));
    const dv = Math.pow(lin(7.3, 7.81, t), 2.2); p.lerp(HP.clone().add(v3(0, .37, .4)), dv); tg.lerp(HP.clone().add(v3(0, .35, .1)), Math.min(1, dv * 1.4));
    const wi = 1 - eo5(lin(3.92, 4.4, t)); look(p, tg); cam.rotateY(.9 * wi * wi); fin.uniforms.uMB.value.set(.11 * wi * wi, 0);
    cam.fov = 40; fin.uniforms.uZB.value = .16 * dv; dof.focus = p.distanceTo(HP.clone().add(v3(0, .3, 0))); dof.aperture = .0016 + .002 * u;
    FLASH = [Math.pow(lin(7.6, 7.81, t), 2) * .9, '#ffd9a0'];
    return;
  }
  // 3. HOLOFOTES — o celular gira; a cada volta, outro site; flashes na batida
  if (t < 11.7) {
    only('spot');
    let rot = .55 * (t - 7.81), idx = -1;
    SNAPS.forEach((s, i) => { rot += Math.PI * 2 * eo5(lin(s, s + .6, t)); if (t >= s + .085) idx = i; });
    idx = Math.max(0, idx); const [site, nm, tl, f0] = PH_SITES[idx], since = t - SNAPS[idx] - .085;
    phone3.position.set(0, -.085 + .012 * Math.sin(t * 1.3), 0); phone3.rotation.set(-.05, rot - .35, .04 * Math.sin(t * .9));
    const path = mobF(site, Math.max(0, since) * 1.1, f0); NEED.push([phone3.userData.U, path]);
    const fl = hz(t, FLASHES, 16);
    rig(v3(0, 0, 0), v3(.9, 1.6, 1.2), v3(-1.2, 1.0, -1.6), 16, 16 + 30 * fl, 0);
    flashL.intensity = 7 * fl; phoneLight(phone3, path, 1, .8);
    FL.forEach((s, i) => { const f = FLASHES.find(f => t >= f && t - f < .3 && ((i * 7 + Math.round(f * 10)) % 3 === 0)); const e = f !== undefined ? t - f : 9; s.material.opacity = Math.exp(-e * 12); s.scale.setScalar(.32 * (1 + e * 2.5)); });
    bloom.strength = .4 + .6 * Math.min(1, fl);
    const u = eio(lin(7.81, 11.7, t)); const p = v3(mix(.12, -.06, u), mix(.0, -.04, u), mix(1.45, 1.3, u)); look(p, v3(0, -.06, 0));
    const zin = 1 - eo5(lin(7.81, 8.2, t)); fin.uniforms.uZB.value = .12 * zin * zin;
    dof.focus = p.length(); dof.aperture = .0028;
    if (since > .15 || idx > 0) KICK = [1655, `${String(idx + 1).padStart(2, '0')} — ${nm} · conceito GuDev`, tl, since];
    FLASH = [.35 * Math.exp(-Math.max(0, t - 7.81) * 6), '#ffd9a0'];
    const wp = Math.pow(lin(11.45, 11.7, t), 2); cam.rotateY(.9 * wp); fin.uniforms.uMB.value.set(.11 * wp, 0);
    return;
  }
  // 4. A PAREDE DE TVs — liga em cascata na batida, a câmera recua e entra no 911
  if (t < 16.99) {
    only('tv'); WORLD.fog.density = .09;
    let lit = 0;
    TVS.forEach((tv, i) => { const U = tv.userData.U, on = tv.userData.on; let o = t < on ? 0 : Math.min(1, (t - on) / .55); U.uT.value = t; U.uOn.value = o; lit += o;
      if (i === HERO_TV) U.uOn.value = o * (1 - .38 * sm(16.55, 16.95, t));
      U.uGain.value = 1 + .25 * Math.exp(-Math.max(0, t - on - .3) * 4) * step01(t - on);
      if (o > 0) NEED.push([U, deskF(tv.userData.site, t - on - .3, i * 3)]); });
    tvL.forEach((l, i) => l.intensity = .5 * lit / 12 * (1 + .15 * Math.sin(t * 9 + i)));
    rig(v3(0, .9, 0), v3(1.2, 2.4, 3.2), v3(-1.6, 2.4, -1.4), 16, 12, .4, v3(0, .9, 2.2));
    setDust(tvDust, t, .6, v3(0, 1, .8), 1.8);
    const ht = TVS[HERO_TV], hc = ht.localToWorld(v3(-ht.userData.side / 2, 0, .03)), hn = v3(0, 0, 1).applyQuaternion(ht.quaternion);
    const u = eio(lin(11.7, 15.5, t));
    let p = v3(mix(.25, .04, u), mix(.55, 1.0, u), mix(1.55, 4.2, u)), tg = v3(mix(.2, 0, u), mix(.45, .98, u), 0);
    const pu = eio(lin(15.45, 16.99, t)); p.lerp(hc.clone().add(hn.clone().multiplyScalar(.04)), pu); tg.lerp(hc, Math.min(1, pu * 1.3));
    look(p, tg); cam.rotateZ(.035 * Math.sin(t * .7));
    const wi = 1 - eo5(lin(11.7, 12.15, t)); cam.rotateY(-.9 * wi * wi); fin.uniforms.uMB.value.set(.11 * wi * wi, 0);
    fin.uniforms.uZB.value = .14 * Math.pow(lin(16.4, 16.99, t), 2);
    dof.focus = p.distanceTo(tg); dof.aperture = .0022 * (1 - pu);
    bloom.strength = .5; FLASH = [Math.pow(lin(16.8, 16.99, t), 2) * .55, '#d8e4ff'];
    return;
  }
  // 5. A VENDA DE OURO — "sem site, ninguém te vê"; na batida a faixa parte e a luz sai dos olhos
  if (t < 20.95) {
    only('band'); const E = BAND.eye;
    const br = eo(lin(20.58, 21.1, t));
    bandHalves.forEach((m, k) => { const s = k ? 1 : -1; m.scale.set(BAND.r, BAND.h, BAND.r); m.position.copy(E).add(v3(s * .5 * br, .12 * br, -BAND.dz + .15 * br)); m.rotation.set(-.08, s * 1.6 * br, s * .7 * br); });
    rig(E, v3(.9, 1.5, .9), v3(-1.1, .8, -1.2), 12, 10, 0);
    const gl = Math.exp(-Math.max(0, t - 20.58) * 3) * step01(t - 20.58);
    core.position.copy(E).add(v3(0, 0, BAND.r * .9)); core.intensity = 2.2 * (gl + sm(20.58, 20.95, t)); bandLight.position.copy(E).add(v3(0, .1, .3)); bandLight.intensity = .15;
    setDust(bandDust, t, .8, E, .9);
    bloom.strength = .35 + .9 * sm(20.58, 20.95, t);
    const u = eio(lin(16.99, 20.58, t));
    const p = orbit(E, mix(.55, .12, u), mix(.04, .01, u), mix(1.75, 1.05, u));
    const dv = Math.pow(lin(20.62, 20.95, t), 2); p.lerp(E.clone().add(v3(0, 0, BAND.r + .02)), dv);
    const wi = 1 - eo5(lin(16.99, 17.5, t));
    look(p, E); fin.uniforms.uZB.value = .1 * wi * wi + .2 * dv;
    dof.focus = p.distanceTo(E); dof.aperture = .003;
    FLASH = [Math.pow(lin(20.75, 20.95, t), 1.5), '#ffe2b0'];
    return;
  }
  // 6. O TÚNEL — os sites um atrás do outro; a câmera freia em cada um e atravessa na batida
  if (t < 26.95) {
    only('tun'); WORLD.fog.density = .16; cam.fov = 45;
    const z = tunZ(t), sp = Math.abs(tunZ(t + .02) - z) / .02;
    const p = v3(.05 * Math.sin(t * .8), .03 * Math.sin(t * 1.1), z); look(p, v3(0, 0, z - 5)); cam.rotateZ(.06 * Math.sin(t * .6) + Math.sign(Math.sin(t * 3.1)) * Math.min(.15, sp * .006));
    fin.uniforms.uZB.value = Math.min(.24, sp * .012); bloom.strength = .45;
    tunPanels.forEach(P => { const d = z - P.me.position.z; if (d < -.5 || d > 20) return;
      const path = P.kind === 'mob' ? mobF(P.site === 'nor' ? 'nor' : P.site, 0, P.f0) : deskF(P.site, P.hero !== undefined ? t - 20.95 - P.hero * 1.5 : 0, P.f0);
      NEED.push([P.U, path]); P.U.uO.value = .95 * (P.hero !== undefined ? 1 : .8); });
    setDust(tunDust, t, .9, p, 2);
    TUN_HERO.forEach(([k, , , nm, tl], i) => { const a = i ? TUN_HERO[i - 1][0] + .55 : 21.45; if (t > a && t < k) KICK = [1560, `${String(i + 6).padStart(2, '0')} — ${nm}`, tl, t - a]; });
    FLASH = [Math.exp(-Math.max(0, t - 20.95) * 6) * .8, '#ffe2b0'];
    return;
  }
  // 7. A PEDRA — quem não aparece racha; na batida estilhaça, os cacos viram ouro e escrevem a GuDev
  const EC = v3(BC.x, BC.y, BC.z + EZ), ECz = v3(0, 0, EZ);
  if (t < 30.9) {
    const crack = sm(27.1, 29.4, t);
    rig(EC, v3(.4, 2.4, .5), v3(-1.2, .55, -1.1), 48 * sm(26.95, 27.6, t), 9, .1, v3(.5, -.1, .6));
    beamE.material.uniforms.uO.value = .14 * sm(26.95, 27.8, t); beamE.material.uniforms.uT.value = t;
    SU.uCrack.value = 1; SU.uGrow.value = mix(0, .62, eio(crack)) + (t > 29.48 ? 1 : 0); SU.uHot.value = .3 + .6 * crack + (t > 29.48 ? .2 : 0);
    const st = lin(29.48, 31.4, t); SU.uSim.value = t < 29.48 ? 0 : (1 - Math.pow(1 - st, 1.6)) * 1.5; SU.uConv.value = 0; SU.uSeam.value = 0; SU.uDis.value = 0;
    core.position.copy(EC); core.intensity = t > 29.48 ? .9 : .5 * crack;
    setDust(dustE, t, 1, EC, .9, .2 * st);
    let p, tg;
    if (t < 29.48) { const u = eio(lin(26.95, 29.48, t)); p = orbit(v3(EC.x, BB.min.y + BS.y * .62, EC.z), mix(-.35, .2, u), mix(.08, .02, u), mix(1.25, 1.55, u)); tg = v3(EC.x, BB.min.y + BS.y * .7, EC.z);
      const back = 1 - eo5(lin(26.95, 27.5, t)); fin.uniforms.uZB.value = .18 * back * back; dof.focus = p.distanceTo(EC) - .3; dof.aperture = .0032; }
    else { const u = lin(29.48, 30.9, t); p = orbit(v3(EC.x, BB.min.y + BS.y * .62, EC.z), mix(.2, -.45, eio(u)), mix(.02, .1, u), mix(1.55, 1.75, eo(u))); tg = v3(EC.x, BB.min.y + BS.y * .6, EC.z); cam.fov = mix(32, 46, eo(lin(29.48, 30.2, t))); dof.focus = 1.6; dof.aperture = .0026; }
    look(p, tg);
    return;
  }
  {
    SU.uCrack.value = 1; SU.uGrow.value = 2; SU.uSim.value = 1.5 + .3 * lin(30.9, 32.4, t); SU.uHot.value = .6;
    SU.uConv.value = eio(lin(30.9, 32.45, t)); SU.uSeam.value = sm(31.4, 32.35, t); SU.uDis.value = sm(32.45, 33.35, t) * 1.05;
    rig(EC, v3(.4, 2.4, .5), v3(-1.2, .55, -1.1), 40 * (1 - sm(33.2, 34.6, t) * .6), 9, .1, v3(.5, -.1, .6));
    core.position.copy(SU.uConvP.value).add(ECz); core.intensity = Math.max(0, .5 + .9 * sm(31.5, 32.5, t) - 1.4 * sm(32.7, 34.1, t));
    beamE.material.uniforms.uO.value = .14 * (1 - sm(32.7, 34.6, t)); beamE.material.uniforms.uT.value = t; setDust(dustE, t, 1 - .5 * sm(33.5, 35.5, t), EC, .9, .3);
    const C = SU.uConvP.value.clone().add(ECz), u0 = eio(lin(30.9, 32.9, t));
    const pE = orbit(v3(EC.x, BB.min.y + BS.y * .62, EC.z), -.45, .1, 1.75), pF = C.clone().add(v3(0, .02, 1.25));
    const p = pE.lerp(pF, u0).add(v3(0, 0, -.04 * sm(33.5, 38, t))); const tg = v3(EC.x, BB.min.y + BS.y * .6, EC.z).lerp(C, u0);
    cam.fov = mix(46, 34, u0); look(p, tg); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    dof.focus = p.distanceTo(C); dof.aperture = .002 * (1 - sm(33.2, 34.2, t));
    PU.uC.value.copy(C); PU.uP.value = t - 32.45; PU.uO.value = 1; PU.uOut.value = sm(34.8, 36.3, t);
    PU.uInv.value.copy(cam.projectionMatrixInverse).premultiply(cam.matrixWorld); PU.uZ.value = C.clone().project(cam).z;
    bloom.strength = .55 + .35 * sm(32.3, 33.3, t) * (1 - sm(34.5, 35.7, t));
    fin.uniforms.uFade.value = sm(37.35, 38, t);
  }
}
function step01(x) { return x > 0 ? 1 : 0; }
const TK = [22.26, 23.93, 25.03, 26.7];
function tunZ(t) {
  const hz = i => -i * TUN_GAP + 2.25; const D = .3;
  if (t < TK[0]) return mix(hz(0) + 4.5, hz(0), eo5(lin(20.95, 21.7, t))) - D * sm(21.2, TK[0], t);
  for (let i = 0; i < 3; i++) if (t < TK[i + 1]) return mix(hz(i) - D, hz(i + 1), eo5(lin(TK[i], TK[i] + .7, t))) - D * sm(TK[i] + .3, TK[i + 1], t);
  return mix(hz(3) - D, -3 * TUN_GAP - 1.2, eo(lin(TK[3], 26.95, t)));
}
const KICKS = [[3.92, .4], [7.81, .5], [8.93, .25], [11.7, .35], [13.36, .25], [15.03, .25], [16.99, .35], [20.58, .55], [22.26, .3], [23.93, .3], [25.03, .3], [26.7, .3], [29.48, 1]];
window.seek = async t => {
  fin.uniforms.uT.value = t; shot(t);
  for (const [a, k] of KICKS) { const e = t - a; if (e > 0 && e < .7) { const d = Math.exp(-e * 7) * k; cam.rotateX(.006 * d * Math.sin(e * 70)); cam.rotateZ(.004 * d * Math.sin(e * 53 + 1)); } }
  for (const [U, p] of NEED) U.uMap.value = await siteTex(p);
  cam.updateProjectionMatrix(); comp.render();
  drawText(t); shade.style.opacity = Math.max(sm(7.9, 8.3, t) * (1 - sm(11.4, 11.7, t)), sm(21.3, 21.8, t) * (1 - sm(26.6, 26.95, t)) * .8, sm(28.4, 28.7, t) * (1 - sm(29.3, 29.5, t)) * .7);
  topShade.style.opacity = Math.max(sm(4.0, 4.4, t) * (1 - sm(7.5, 7.81, t)) * .75, sm(17.1, 17.5, t) * (1 - sm(20.4, 20.7, t)), sm(26.95, 27.3, t) * (1 - sm(28.3, 28.5, t)) * .6);
  if (KICK) { const [top, a, b, s] = KICK; k1.textContent = a; k2.textContent = b; k1.style.top = top + 'px'; k2.style.top = (top + 46) + 'px'; const o = sm(0, .25, s); k1.style.opacity = o; k2.style.opacity = o; k2.style.transform = `translateY(${(1 - eo5(lin(0, .5, s))) * 30}px)`; }
  else { k1.style.opacity = k2.style.opacity = 0; }
  const scan = eio(lin(33.7, 34.7, t));
  logoEl.style.opacity = t < 33.7 ? 0 : 1; logoEl.style.clipPath = `inset(0 ${(1 - scan) * 100}% 0 0)`;
  cursor.style.left = ((W - LOGO_W) / 2 + scan * LOGO_W - 1) + 'px'; cursor.style.opacity = sm(33.6, 33.8, t) * (1 - sm(34.7, 35.0, t));
  blink.style.opacity = t > 35.6 && t < 37.6 ? (Math.floor((t - 35.6) * 2.2) % 2 ? 1 : 0) : 0;
  tag.style.opacity = sm(35.0, 35.8, t); tag.style.transform = `translateY(${(1 - eo5(lin(35.0, 36.0, t))) * 26}px)`; tag.style.letterSpacing = mix(.04, 0, eo5(lin(35.0, 36.4, t))) + 'em';
  cta.style.opacity = sm(35.9, 36.6, t);
  flashEl.style.background = FLASH[1]; flashEl.style.opacity = FLASH[0];
};
await document.fonts.ready;
window.ready = true;
