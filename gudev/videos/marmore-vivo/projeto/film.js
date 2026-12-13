// MÁRMORE VIVO — filme da GuDev (9:16, 38 s). seek(t) desenha o quadro t.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';

const W = 1080, H = 1920, DUR = 38.0;
const OR = new T.Color('#ff6a2a'), VI = new T.Color('#6a4dff');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (a, b, t) => cl((t - a) / (b - a));
const sm = (a, b, t) => { const x = lin(a, b, t); return x * x * (3 - 2 * x); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eo = x => 1 - Math.pow(1 - x, 3);
const mix = (a, b, t) => a + (b - a) * t;
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const R = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H, false); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.outputColorSpace = T.SRGBColorSpace;
const cam = new T.PerspectiveCamera(32, W / H, 0.01, 60);
const TL = new T.TextureLoader();
const tex = async (u, srgb = true) => { const t = await TL.loadAsync(u); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const pm = new T.PMREMGenerator(R);
const exr = await new EXRLoader().loadAsync('assets/studio.exr');
const ENV = pm.fromEquirectangular(exr).texture;

// ---------- peças comuns ----------
function newScene(fogD = 0.25, bg = 0x020202) { const s = new T.Scene(); s.background = new T.Color(bg); s.fog = new T.FogExp2(bg, fogD); s.environment = ENV; s.environmentIntensity = 0.12; return s; }

// feixe de luz volumétrico (cone aditivo, mais forte no eixo)
function beam(s, top, bottom, rTop, rBot, color, op) {
  const len = top.distanceTo(bottom);
  const g = new T.CylinderGeometry(rTop, rBot, len, 64, 24, true);
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    uniforms: { uC: { value: new T.Color(color) }, uO: { value: op }, uT: { value: 0 } },
    vertexShader: `varying vec3 vN;varying vec3 vV;varying float vY;varying vec3 vW;void main(){vY=uv.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform vec3 uC;uniform float uO;uniform float uT;varying vec3 vN;varying vec3 vV;varying float vY;varying vec3 vW;
    float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453);}
    float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){float f=pow(abs(dot(vN,vV)),2.2);float a=f*pow(vY,.6)*smoothstep(0.,.25,vY);float n=.55+.9*n3(vW*7.+vec3(0.,uT*.25,uT*.1));gl_FragColor=vec4(uC*a*uO*n,1.);}`
  });
  const me = new T.Mesh(g, m);
  me.position.copy(top).add(bottom).multiplyScalar(.5);
  me.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), top.clone().sub(bottom).normalize());
  s.add(me); return me;
}
// poeira que brilha dentro do feixe
function dust(s, n, c, size, seed, axisA, axisB, rad) {
  const r = rng(seed), p = new Float32Array(n * 3), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { p[i * 3] = c.x + (r() - .5) * size.x; p[i * 3 + 1] = c.y + (r() - .5) * size.y; p[i * 3 + 2] = c.z + (r() - .5) * size.z; ph[i] = r() * 100; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('ph', new T.BufferAttribute(ph, 1));
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uA: { value: axisA }, uB: { value: axisB }, uR: { value: rad }, uC: { value: new T.Color(0xfff0dc) }, uO: { value: 1 } },
    vertexShader: `attribute float ph;uniform float uT;uniform vec3 uA;uniform vec3 uB;uniform float uR;varying float vB;
    void main(){vec3 p=position+vec3(sin(uT*.31+ph)*.03,sin(uT*.17+ph*1.3)*.04+uT*.008,cos(uT*.23+ph)*.03);
    vec3 ab=uB-uA;float k=clamp(dot(p-uA,ab)/dot(ab,ab),0.,1.);float d=length(p-(uA+ab*k));vB=exp(-d*d/(uR*uR*(.15+k*k)))*(.25+.75*fract(ph*7.13))+.04;
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=(2.2+fract(ph*3.7)*3.5)*(300./-mv.z)*.012*${H}./1000.;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 uC;uniform float uO;varying float vB;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(uC*a*vB*uO,1.);}`
  });
  const pts = new T.Points(g, m); s.add(pts); return pts;
}
// brilho de fundo
function glow(s, pos, scale, color, op) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uC: { value: new T.Color(color) }, uO: { value: op } },
    vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 uC;uniform float uO;varying vec2 vU;void main(){float d=length(vU-.5)*2.;gl_FragColor=vec4(uC*pow(max(0.,1.-d),2.2)*uO,1.);}` });
  const me = new T.Mesh(new T.PlaneGeometry(scale.x, scale.y), m); me.position.copy(pos); s.add(me); return me;
}

// ---------- estátua 2.5D (foto recortada + profundidade, com luz de verdade) ----------
async function statue(name, hWorld, disp, segs = 220) {
  const map = await tex(`assets/${name}.webp`), dep = await tex(`assets/${name}.depth.png`, false);
  const asp = map.image.width / map.image.height, w = hWorld * asp;
  const g = new T.PlaneGeometry(w, hWorld, Math.round(segs * Math.min(1, asp)), Math.round(segs / Math.max(1, asp)));
  const L = () => ({ p: new T.Vector3(), c: new T.Color(0), i: 0 });
  const u = { uMap: { value: map }, uDep: { value: dep }, uDisp: { value: disp }, uAmb: { value: .92 }, uL: { value: [L(), L(), L()] }, uTx: { value: new T.Vector2(1 / map.image.width, 1 / map.image.height) }, uFade: { value: 1 }, uRim: { value: new T.Color(0) } };
  const m = new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `uniform sampler2D uDep;uniform float uDisp;varying vec2 vU;varying vec3 vW;
    void main(){vU=uv;float d=texture2D(uDep,uv).r;vec3 p=position+vec3(0.,0.,(d-.5)*uDisp);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `struct Lt{vec3 p;vec3 c;float i;};uniform Lt uL[3];uniform sampler2D uMap;uniform sampler2D uDep;uniform float uDisp;uniform float uAmb;uniform vec2 uTx;uniform float uFade;uniform vec3 uRim;varying vec2 vU;varying vec3 vW;
    void main(){vec4 c=texture2D(uMap,vU);if(c.a<.01)discard;
    vec2 e=uTx*3.;float dx=texture2D(uDep,vU+vec2(e.x,0.)).r-texture2D(uDep,vU-vec2(e.x,0.)).r;float dy=texture2D(uDep,vU+vec2(0.,e.y)).r-texture2D(uDep,vU-vec2(0.,e.y)).r;
    vec3 n=normalize(vec3(-dx*uDisp*90.,-dy*uDisp*90.,1.));
    vec3 col=c.rgb*c.rgb;vec3 lit=col*uAmb;
    for(int i=0;i<3;i++){vec3 l=uL[i].p-vW;float dd=length(l);l/=dd;float lam=max(dot(n,l),0.);lit+=col*uL[i].c*uL[i].i*lam/(1.+dd*dd*1.5)+uL[i].c*uL[i].i*.06*pow(lam,24.)/(1.+dd*dd);}
    float rim=pow(1.-n.z,2.);lit+=uRim*rim*c.a;
    gl_FragColor=vec4(sqrt(max(lit,0.)),c.a*uFade);}`
  });
  m.toneMapped = false;
  const me = new T.Mesh(g, m); me.userData = { w, h: hWorld, u };
  me.uv2w = (x, y) => new T.Vector3((x - .5) * w, (.5 - y) * hWorld, 0).applyMatrix4(me.matrixWorld);
  return me;
}
function setL(st, i, p, c, inten) { const L = st.userData.u.uL.value[i]; L.p.copy(p); L.c.set(c); L.i = inten; }

// ---------- busto 3D (Poly Haven marble_bust_01, CC0) que racha, estilhaça e volta com kintsugi ----------
const gl = await new GLTFLoader().loadAsync('assets/marble_bust_01_2k.gltf');
let src; gl.scene.traverse(o => { if (o.isMesh) src = o; });
src.updateWorldMatrix(true, false);
const bg0 = src.geometry.clone().applyMatrix4(src.matrixWorld).toNonIndexed();
bg0.computeBoundingBox(); const BB = bg0.boundingBox, BC = BB.getCenter(new T.Vector3()), BS = BB.getSize(new T.Vector3());
const pos = bg0.attributes.position, NT = pos.count / 3;
const rr = rng(7), K = 56, seeds = [];
for (let k = 0; k < K; k++) { const t = Math.floor(rr() * NT) * 3; seeds.push(new T.Vector3((pos.getX(t) + pos.getX(t + 1) + pos.getX(t + 2)) / 3, (pos.getY(t) + pos.getY(t + 1) + pos.getY(t + 2)) / 3, (pos.getZ(t) + pos.getZ(t + 1) + pos.getZ(t + 2)) / 3)); }
const cellOf = new Int32Array(NT), cen = seeds.map(() => new T.Vector3()), cnt = new Int32Array(K);
const tc = new T.Vector3();
for (let t = 0; t < NT; t++) {
  tc.set(0, 0, 0); for (let j = 0; j < 3; j++) tc.x += pos.getX(t * 3 + j) / 3, tc.y += pos.getY(t * 3 + j) / 3, tc.z += pos.getZ(t * 3 + j) / 3;
  let b = 0, bd = 1e9; for (let k = 0; k < K; k++) { const d = tc.distanceToSquared(seeds[k]); if (d < bd) { bd = d; b = k; } }
  cellOf[t] = b; cen[b].add(tc); cnt[b]++;
}
cen.forEach((c, k) => c.divideScalar(Math.max(1, cnt[k])));
const aC = new Float32Array(NT * 9), aD = new Float32Array(NT * 9), aX = new Float32Array(NT * 9), aR = new Float32Array(NT * 3);
const cellDir = seeds.map((s, k) => { const d = cen[k].clone().sub(BC); d.y *= .6; d.normalize(); d.x += (rr() - .5) * .5; d.y += (rr() - .3) * .5; d.z += (rr() - .5) * .5; return d.normalize().multiplyScalar(.6 + rr() * .7); });
const cellAx = seeds.map(() => new T.Vector3(rr() - .5, rr() - .5, rr() - .5).normalize()), cellR = seeds.map(() => rr());
for (let t = 0; t < NT; t++) { const k = cellOf[t]; for (let j = 0; j < 3; j++) { const v = t * 3 + j; aC.set([cen[k].x, cen[k].y, cen[k].z], v * 3); aD.set([cellDir[k].x, cellDir[k].y, cellDir[k].z], v * 3); aX.set([cellAx[k].x, cellAx[k].y, cellAx[k].z], v * 3); aR[v] = cellR[k]; } }
bg0.setAttribute('aC', new T.BufferAttribute(aC, 3)); bg0.setAttribute('aD', new T.BufferAttribute(aD, 3)); bg0.setAttribute('aX', new T.BufferAttribute(aX, 3)); bg0.setAttribute('aR', new T.BufferAttribute(aR, 1));
// ponto onde a rachadura nasce: testa, à frente
let ORG = new T.Vector3(), bz = -1e9;
for (let v = 0; v < pos.count; v++) { const y = pos.getY(v); if (Math.abs(y - (BB.min.y + BS.y * .80)) < .015 && pos.getZ(v) > bz) { bz = pos.getZ(v); ORG.set(pos.getX(v), y, pos.getZ(v)); } }
const BU = { uEx: { value: 0 }, uSeam: { value: 0 }, uCrack: { value: 0 }, uGrow: { value: 0 }, uCore: { value: 0 }, uOrg: { value: ORG }, uSeeds: { value: seeds }, uOr: { value: new T.Color('#ff6a2a') } };
const bm = src.material.clone(); bm.side = T.DoubleSide; bm.envMapIntensity = 1;
bm.onBeforeCompile = sh => {
  Object.assign(sh.uniforms, BU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
  attribute vec3 aC;attribute vec3 aD;attribute vec3 aX;attribute float aR;uniform float uEx;varying vec3 vObj;
  mat3 rotA(vec3 a,float s){float c=cos(s),si=sin(s),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*si,o*a.z*a.x-a.y*si,o*a.x*a.y-a.z*si,o*a.y*a.y+c,o*a.y*a.z+a.x*si,o*a.z*a.x+a.y*si,o*a.y*a.z-a.x*si,o*a.z*a.z+c);}`)
    .replace('#include <beginnormal_vertex>', `float ex=clamp(uEx*(.75+.5*aR),0.,1.6);mat3 RM=rotA(aX,ex*(1.2+2.4*aR));vec3 objectNormal=RM*vec3(normal);
    #ifdef USE_TANGENT
    vec3 objectTangent=RM*vec3(tangent.xyz);
    #endif`)
    .replace('#include <begin_vertex>', `vObj=position;vec3 transformed=aC+RM*(position-aC)+aD*ex*.42+vec3(0.,-.06*ex*ex,0.);`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
  uniform float uSeam;uniform float uCrack;uniform float uGrow;uniform float uCore;uniform vec3 uOrg;uniform vec3 uSeeds[${K}];uniform vec3 uOr;varying vec3 vObj;
  float edgeD(vec3 p){float d1=1e9,d2=1e9;int i1=0;for(int i=0;i<${K};i++){float d=dot(p-uSeeds[i],p-uSeeds[i]);if(d<d1){d2=d1;d1=d;i1=i;}else if(d<d2){d2=d;}}
   float best=1e9;for(int i=0;i<${K};i++){if(i==i1)continue;vec3 a=uSeeds[i1],b=uSeeds[i];float dd=(dot(p-b,p-b)-dot(p-a,p-a))/(2.*length(b-a));best=min(best,dd);}return best;}`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  float ed=edgeD(vObj);float grow=smoothstep(uGrow,uGrow-.03,distance(vObj,uOrg));
  float wob=.0016+.0012*sin(vObj.y*400.+vObj.x*230.);
  float line=1.-smoothstep(wob*.5,wob,ed);float halo=1.-smoothstep(0.,.012,ed);
  float ck=line*grow*uCrack;diffuseColor.rgb*=1.-ck*.85;
  totalEmissiveRadiance+=uOr*(ck*2.2*uCore+halo*grow*uCrack*.25*uCore);
  float gold=line*uSeam;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.55,.25),gold);totalEmissiveRadiance+=uOr*gold*1.6+uOr*halo*uSeam*.12;
  if(!gl_FrontFacing){diffuseColor.rgb*=.18;totalEmissiveRadiance+=uOr*.9*uCore;}`);
};
const bust = new T.Mesh(bg0, bm); bust.castShadow = true; bust.receiveShadow = true; bust.frustumCulled = false;

// cena do busto
const SB = newScene(.55, 0x020202);
SB.add(bust);
const key = new T.SpotLight(0xfff1e0, 0, 12, .32, .7, 1.4); key.position.set(BC.x + .35, BC.y + 1.9, BC.z + .55); key.target = bust; key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; SB.add(key);
const rim = new T.SpotLight(0xff6a2a, 0, 10, .6, .8, 1.5); rim.position.set(BC.x - 1.1, BC.y + .7, BC.z - 1.0); rim.target = bust; SB.add(rim);
const fill = new T.PointLight(0x6a4dff, 0, 3, 2); fill.position.set(BC.x + .5, BC.y - .1, BC.z + .5); SB.add(fill);
const core = new T.PointLight(0xff6a2a, 0, 2.5, 2); core.position.copy(BC); SB.add(core);
const floor = new T.Mesh(new T.CircleGeometry(3, 64), new T.MeshStandardMaterial({ color: 0x020202, roughness: .3, metalness: .0, envMapIntensity: .08 })); floor.rotation.x = -Math.PI / 2; floor.position.y = BB.min.y; floor.receiveShadow = true; SB.add(floor);
const beamB = beam(SB, new T.Vector3(BC.x + .35, BC.y + 1.9, BC.z + .55), new T.Vector3(BC.x, BB.min.y, BC.z), .04, .45, 0xffe6cc, .16);
const dustB = dust(SB, 2600, BC.clone().add(new T.Vector3(0, .35, 0)), new T.Vector3(1.8, 1.8, 1.8), 3, beamB.position.clone().setY(BC.y + 1.9), new T.Vector3(BC.x, BB.min.y, BC.z), .35);
const glowB = glow(SB, new T.Vector3(BC.x, BC.y + .15, BC.z - 1.2), new T.Vector2(2.6, 2.6), 0x2a1a12, .07);
// telas dos sites entre os estilhaços
async function screenMesh(name, h) {
  const t = await tex(`assets/site-${name}.jpg`); const asp = t.image.width / t.image.height;
  const c = document.createElement('canvas'); c.width = 128; c.height = Math.round(128 / asp); const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(1, 1, c.width - 2, c.height - 2, 10); x.fill();
  const am = new T.CanvasTexture(c);
  const m = new T.MeshBasicMaterial({ map: t, alphaMap: am, transparent: true, side: T.DoubleSide, toneMapped: false, depthWrite: false });
  const me = new T.Mesh(new T.PlaneGeometry(h * asp, h), m); return me;
}
const SITES = [await screenMesh('katraka', .34), await screenMesh('andrade', .34), await screenMesh('pecai', .34)];
const SITECOL = [0xd46a2a, 0x2d5bff, 0x9a3cff];
SITES.forEach(s => { s.visible = false; SB.add(s); });

// ---------- cenas 2.5D ----------
const SC = {};
async function mkStatueScene(name, h, disp, bgc, fogD = .12) {
  const s = newScene(fogD, bgc); const st = await statue(name, h, disp); s.add(st); st.updateMatrixWorld();
  return { s, st };
}
// leitor entre colunas
SC.leitor = await mkStatueScene('leitor', 2.1, .5, 0x030303, .16);
{
  const { s } = SC.leitor; const mt = new T.MeshStandardMaterial({ color: 0xd8d2c8, roughness: .55, map: await tex('assets/textures/marble_bust_01_diff_2k.jpg') });
  mt.map.wrapS = mt.map.wrapT = T.RepeatWrapping; mt.map.repeat.set(1, 3);
  const prof = []; for (let i = 0; i <= 24; i++) { const y = i / 24 * 4; let r = .17; if (y < .15) r = .24; else if (y < .25) r = .2; if (y > 3.8) r = .24; else if (y > 3.7) r = .2; prof.push(new T.Vector2(r, y)); }
  const cg = new T.LatheGeometry(prof, 48); const cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), z = cp.getZ(i), y = cp.getY(i); if (y > .26 && y < 3.7) { const a = Math.atan2(z, x); const f = 1 - .07 * Math.pow(Math.abs(Math.cos(a * 10)), 3); cp.setX(i, x * f); cp.setZ(i, z * f); } }
  cg.computeVertexNormals();
  const cols = [[-1.55, 1.1], [1.55, 1.2], [-2.6, -1.4], [2.6, -1.4], [-1.3, -2.6], [1.3, -2.6], [-.6, 2.3], [.95, 2.6]];
  for (const [x, z] of cols) { const c = new T.Mesh(cg, mt); c.position.set(x, -1.05, z); c.castShadow = true; s.add(c); }
  const fl = new T.Mesh(new T.PlaneGeometry(12, 12), new T.MeshStandardMaterial({ color: 0x0d0c0b, roughness: .3 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -1.05; s.add(fl);
  const kl = new T.SpotLight(0xffeedd, 40, 12, .35, .7, 1.2); kl.position.set(.4, 3.2, .8); kl.target.position.set(0, -.2, 0); s.add(kl, kl.target);
  SC.leitor.kl = kl;
  SC.leitor.bm = beam(s, new T.Vector3(.4, 3.2, .8), new T.Vector3(0, -1.05, 0), .06, .9, 0xffe6cc, .32);
  SC.leitor.d = dust(s, 2200, new T.Vector3(0, .5, .6), new T.Vector3(5, 3.5, 3), 5, new T.Vector3(.4, 3.2, .8), new T.Vector3(0, -1.05, 0), .5);
  s.add(new T.HemisphereLight(0x887766, 0x000000, .25));
}
SC.roxo = await mkStatueScene('roxo', 2.1, .45, 0x040212, .1);
glow(SC.roxo.s, new T.Vector3(.35, .2, -.8), new T.Vector2(4, 4), 0x2a1580, .9);
SC.roxo.d = dust(SC.roxo.s, 1500, new T.Vector3(0, 0, .3), new T.Vector3(3, 3.5, 2), 9, new T.Vector3(.5, 1.8, .6), new T.Vector3(.4, -.2, .3), .7);
SC.pin3 = await mkStatueScene('pin3', 2.1, .5, 0x020202, .1);
glow(SC.pin3.s, new T.Vector3(.2, .1, -.9), new T.Vector2(3.6, 3.6), 0x2a1408, .8);
SC.pin3.d = dust(SC.pin3.s, 1500, new T.Vector3(0, 0, .3), new T.Vector3(3, 3.5, 2), 11, new T.Vector3(-.2, 2, .4), new T.Vector3(0, -1, .2), .6);
SC.pin1 = await mkStatueScene('pin1', 2.4, .55, 0x000000, .0);
SC.pin4 = await mkStatueScene('pin4', 1.9, .45, 0x030303, .1);
glow(SC.pin4.s, new T.Vector3(0, .1, -.9), new T.Vector2(3.6, 3.6), 0x1c1410, .9);
SC.pin4.d = dust(SC.pin4.s, 1400, new T.Vector3(0, 0, .3), new T.Vector3(3, 3.5, 2), 13, new T.Vector3(0, 2, .4), new T.Vector3(0, -1, .2), .6);
SC.pin4.scr = [await screenMesh('katraka', .62), await screenMesh('andrade', .62), await screenMesh('pecai', .62)];
SC.pin4.scr.forEach(m => SC.pin4.s.add(m));
SC.pin2 = await mkStatueScene('pin2', 2.2, .5, 0x020202, .1);
glow(SC.pin2.s, new T.Vector3(0, .1, -.9), new T.Vector2(3.6, 3.6), 0x2a1408, .7);
SC.pin2.d = dust(SC.pin2.s, 1400, new T.Vector3(0, 0, .3), new T.Vector3(3, 3.5, 2), 17, new T.Vector3(0, 2, .4), new T.Vector3(0, -1, .2), .6);

// ---------- texto ----------
const LINES = [
  // [t0, t1, html, top(px), size(px), cls]
  [0.55, 3.45, 'Há 2.000 anos,', 300, 84, ''],
  [1.75, 3.45, 'quem queria ser <span class="s">lembrado</span>', 400, 84, ''],
  [4.05, 6.0, 'virava', 1440, 92, ''],
  [4.55, 6.0, '<span class="s">estátua.</span>', 1535, 150, ''],
  [7.25, 9.6, 'Hoje,', 260, 92, ''],
  [7.85, 9.6, 'precisa ser', 365, 92, ''],
  [8.45, 9.6, '<span class="s o">encontrado.</span>', 470, 150, ''],
  [12.25, 14.1, 'Quem é <span class="s">visto,</span>', 250, 96, ''],
  [12.95, 14.1, 'é <span class="s o">lembrado.</span>', 365, 96, ''],
  [16.7, 18.5, 'Uma boa ideia', 250, 88, ''],
  [17.25, 18.5, 'precisa de <span class="s o">vitrine.</span>', 355, 88, ''],
  [21.25, 23.0, 'Pare de ser', 1380, 96, ''],
  [21.75, 23.0, '<span class="s o">estátua.</span>', 1490, 170, ''],
  [24.3, 27.2, 'Seja <span class="s o">encontrado.</span>', 1500, 100, ''],
  [29.0, 31.7, 'Feito pra <span class="s">durar.</span>', 1560, 96, ''],
  [29.75, 31.7, 'Feito pra <span class="s o">vender.</span>', 1675, 96, ''],
];
const lineEls = LINES.map(([t0, t1, html, top, size]) => {
  const d = document.createElement('div'); d.className = 'ln'; d.style.top = top + 'px'; d.style.fontSize = size + 'px';
  // separa em palavras mantendo spans
  const tmp = document.createElement('div'); tmp.innerHTML = html; const words = [];
  tmp.childNodes.forEach(n => { if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(p => { if (p.trim()) { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; words.push(s); d.appendChild(s); } else if (p) d.appendChild(document.createTextNode(' ')); }); else { const s = document.createElement('span'); s.className = 'w ' + n.className; s.textContent = n.textContent; words.push(s); d.appendChild(s); } });
  document.getElementById('lines').appendChild(d); return { d, words };
});
function drawText(t) {
  LINES.forEach(([t0, t1], i) => {
    const { words } = lineEls[i];
    words.forEach((w, k) => {
      const p = eo(lin(t0 + k * .09, t0 + k * .09 + .5, t)), q = sm(t1 - .3, t1, t);
      const a = p * (1 - q);
      w.style.opacity = a; w.style.transform = `translateY(${(1 - p) * 40 - q * 20}px) scale(${1 + (1 - p) * .06})`; w.style.filter = `blur(${(1 - p) * 14 + q * 10}px)`;
    });
  });
}
// granulação
const gc = document.getElementById('grain').getContext('2d'); const gimg = gc.createImageData(540, 960);
function grain(t) { const r = rng(Math.floor(t * 30) + 1), d = gimg.data; for (let i = 0; i < d.length; i += 4) { const v = r() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } gc.putImageData(gimg, 0, 0); }
const flash = document.getElementById('flash'), bub = document.getElementById('bub'), lbl = document.getElementById('lbl'), logo = document.getElementById('logo'), tag = document.getElementById('tag'), cta = document.getElementById('cta');

// ---------- planos ----------
const look = (x, y, z, tx, ty, tz) => { cam.position.set(x, y, z); cam.lookAt(tx, ty, tz); };
const v3 = (x, y, z) => new T.Vector3(x, y, z);
function bustCam(az, el, r, ty) { const tgt = v3(BC.x, BB.min.y + BS.y * ty, BC.z); cam.position.set(tgt.x + Math.sin(az) * r, tgt.y + el, tgt.z + Math.cos(az) * r); cam.lookAt(tgt); }
function bustPos(t) { const u = lin(21, 27.5, t); const r = mix(.5, 1.6, eo(lin(21, 23, t))) - .72 * Math.sin(Math.PI * eio(lin(23.1, 27.5, t))); const az = mix(.18, -.9, eio(u)), el = mix(.03, .12, u); return v3(BC.x + Math.sin(az) * r, BB.min.y + BS.y * .62 + el, BC.z + Math.cos(az) * r); }
function resetBust() { BU.uEx.value = 0; BU.uSeam.value = 0; BU.uCrack.value = 0; BU.uGrow.value = 0; BU.uCore.value = 0; core.intensity = 0; SITES.forEach(s => s.visible = false); }
function setDust(d, t, o = 1) { d.material.uniforms.uT.value = t; d.material.uniforms.uO.value = o; }

function shot(t) {
  cam.fov = 32;
  if (t < 3.6) { // 1. busto acha a luz
    const u = t / 3.6; resetBust();
    key.intensity = 70 * sm(.15, 1.4, t); rim.intensity = 4 * sm(1.0, 2.6, t); fill.intensity = .35 * sm(1.5, 3, t);
    beamB.material.uniforms.uO.value = .2 * sm(.15, 1.4, t); beamB.material.uniforms.uT.value = t; setDust(dustB, t, sm(.1, 1.2, t));
    SB.fog.density = .9 - .35 * u;
    bustCam(mix(-1.25, -.42, eio(u)), mix(.02, .09, u), mix(1.45, 1.12, eio(u)), .72);
    return SB;
  }
  if (t < 7.0) { // 2. travelling entre colunas até o leitor
    const u = (t - 3.6) / 3.4, L = SC.leitor; setDust(L.d, t); L.bm.material.uniforms.uT.value = t;
    const book = L.st.uv2w(.17, .3);
    const pv = sm(5.9, 7.0, t);
    setL(L.st, 0, v3(.4, 2.5, 1.2), 0xfff0e0, 1.1); setL(L.st, 1, book.clone().add(v3(.15, .05, .35)), 0x7a5cff, 3.2 * pv); setL(L.st, 2, v3(-1.5, .5, -1), 0xff6a2a, .5);
    L.st.userData.u.uAmb.value = .62;
    const x = mix(-1.9, .1, eio(lin(3.6, 6.2, t)));
    const p = v3(x, .25, 4.6), tg = v3(x * .25, .15, 0);
    const pin = eio(sm(6.0, 7.0, t));
    p.lerp(book.clone().add(v3(.1, .02, 1.15)), pin); tg.lerp(book, pin);
    look(p.x, p.y, p.z, tg.x, tg.y, tg.z); cam.fov = mix(34, 30, pin);
    return L.s;
  }
  if (t < 9.75) { // 3. a luz da tela
    const u = (t - 7) / 2.75, L = SC.roxo; setDust(L.d, t, .8);
    const lap = L.st.uv2w(.78, .53), face = L.st.uv2w(.45, .26);
    const pulse = .8 + .2 * Math.sin(t * 6.28 * 1.8);
    setL(L.st, 0, lap.clone().add(v3(-.05, .1, .45)), 0x7a5cff, 2.2 * pulse); setL(L.st, 1, v3(-1.2, 1.4, -.4), 0xff6a2a, 1.3); setL(L.st, 2, v3(0, 2, 1), 0xffffff, .15);
    L.st.userData.u.uAmb.value = .78;
    const tg = face.clone().lerp(lap, .35); tg.y -= .25;
    const a = mix(.16, -.12, eio(u)), r = mix(3.3, 2.5, eio(u));
    look(tg.x + Math.sin(a) * r, tg.y + .1, Math.cos(a) * r, tg.x, tg.y + .15, 0);
    return L.s;
  }
  if (t < 11.97) { // 4. estoico no celular
    const u = (t - 9.75) / 2.22, L = SC.pin3; setDust(L.d, t, .8);
    const ph = L.st.uv2w(.86, .67); const on = sm(9.9, 10.4, t);
    setL(L.st, 0, ph.clone().add(v3(-.1, .12, .35)), 0xff7a3a, 2.6 * on); setL(L.st, 1, v3(-1.2, 1.6, .6), 0xfff1e0, .6); setL(L.st, 2, v3(1.4, .5, -.5), 0x6a4dff, .6);
    L.st.userData.u.uAmb.value = .7; L.st.userData.u.uRim.value.set(0x000000);
    const tg = L.st.uv2w(.6, .5); const a = mix(-.1, .1, u);
    look(tg.x + Math.sin(a) * mix(3.2, 2.6, eio(u)), tg.y + mix(-.15, .05, u), Math.cos(a) * mix(3.2, 2.6, eio(u)), tg.x, tg.y, 0);
    return L.s;
  }
  if (t < 14.2) { // 5. David de terno: dolly na própria cena
    const u = (t - 11.97) / 2.23, L = SC.pin1; L.st.userData.u.uAmb.value = 1.3;
    setL(L.st, 0, v3(-.6, 1, 1), 0xffe0c0, .35); setL(L.st, 1, v3(0, 0, 0), 0, 0); setL(L.st, 2, v3(0, 0, 0), 0, 0);
    const z = mix(3.85, 3.05, eio(u)), x = mix(.18, -.12, u);
    look(x, mix(.05, .2, u), z, x * .4, .15, 0); cam.fov = 30;
    return L.s;
  }
  if (t < 16.42) { // 6. filósofo e os sites girando
    const u = (t - 14.2) / 2.22, L = SC.pin4; setDust(L.d, t, .7); { const a = mix(-.12, .12, u), r = mix(3.4, 2.9, eio(u)); cam.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); }
    const face = L.st.uv2w(.52, .3);
    L.scr.forEach((m, i) => { const a = u * 2.6 + i * 2.094 - 1.2; m.position.set(Math.sin(a) * .62, face.y - .38 + .08 * Math.sin(a * 2), Math.cos(a) * .95 + .55); m.lookAt(cam.position.x, m.position.y, cam.position.z); m.material.opacity = sm(14.25, 14.7, t); setL(L.st, i, m.position.clone(), SITECOL[i], m.position.z > 0 ? 1.6 : .35); });
    L.st.userData.u.uAmb.value = .72;
    const a = mix(-.12, .12, u), r = mix(3.4, 2.9, eio(u));
    look(Math.sin(a) * r, face.y - .45, Math.cos(a) * r, 0, face.y - .55, 0);
    return L.s;
  }
  if (t < 18.65) { // 7. mãos com o cérebro
    const u = (t - 16.42) / 2.23, L = SC.pin2; setDust(L.d, t, .7);
    const br = L.st.uv2w(.45, .45);
    const sx = mix(-.9, .9, eio(lin(16.5, 18.4, t)));
    setL(L.st, 0, br.clone().add(v3(sx, .3, .45)), 0xff6a2a, 2.4); setL(L.st, 1, v3(1, 1.6, 1), 0xfff1e0, .5); setL(L.st, 2, v3(-1, -1, .5), 0x6a4dff, .5);
    L.st.userData.u.uAmb.value = .7;
    const r = mix(3.5, 2.7, eio(u)), a = mix(.1, -.1, u);
    look(br.x + Math.sin(a) * r, br.y + .3, Math.cos(a) * r, br.x, br.y + .35, 0);
    return L.s;
  }
  // 8–10. busto: racha, estilhaça, volta com kintsugi, assinatura
  resetBust();
  key.intensity = 70; rim.intensity = 4; fill.intensity = .3; SB.fog.density = .45;
  beamB.material.uniforms.uT.value = t; beamB.material.uniforms.uO.value = .2; setDust(dustB, t, 1);
  const crack = sm(18.9, 20.9, t);
  BU.uCrack.value = t < 28 ? 1 : 1 - sm(27.5, 28.5, t); BU.uGrow.value = mix(0, .75, eio(crack)) + (t > 21 ? 1 : 0);
  const ex = t < 21 ? 0 : t < 27.5 ? eo(lin(21, 27.3, t)) * .92 + .08 * lin(21, 27.5, t) : 1 - eio(lin(27.5, 31.0, t));
  BU.uEx.value = ex * 1.5;
  BU.uCore.value = cl(crack * 1.2 + (t > 21 ? 1 : 0)) * (t < 28 ? 1 : 1 - sm(28, 30, t));
  core.intensity = 2.5 * BU.uCore.value * (t > 21 ? 1 + .6 * Math.sin(t * 9) * .2 : crack);
  BU.uSeam.value = sm(27.6, 30.2, t);
  cam.fov = mix(32, 60, eio(lin(21.0, 23.0, t))) - 28 * eio(lin(27.6, 31.0, t));
  if (t < 21) { const u = lin(18.65, 21, t); bustCam(mix(.32, .18, u), mix(.06, .03, u), mix(.78, .5, eio(u)), .78); SB.fog.density = .6; key.intensity = 45; }
  else if (t < 27.5) {
    const u = lin(21, 27.5, t);
    // recua com a explosão e depois atravessa a nuvem de estilhaços
    const r = mix(.5, 1.6, eo(lin(21, 23, t))) - .72 * Math.sin(Math.PI * eio(lin(23.1, 27.5, t)));
    bustCam(mix(.18, -.9, eio(u)), mix(.03, .12, u), r, .62);
    SITES.forEach((s, i) => { s.visible = true; const ti = 24.4 + i * 1.0; const P = bustPos(ti); const F = v3(BC.x, BB.min.y + BS.y * .62, BC.z).sub(P).normalize(); const Rt = new T.Vector3().crossVectors(F, v3(0, 1, 0)).normalize();
      s.position.copy(P).addScaledVector(F, .95).addScaledVector(Rt, (i % 2 ? .07 : -.07)).add(v3(0, (i - 1) * .03, 0)); s.lookAt(P); s.material.opacity = sm(ti - 1.5, ti - 1.0, t) * (1 - sm(ti + .15, ti + .4, t)); });
  } else if (t < 32) { const u = lin(27.5, 32, t); bustCam(mix(-.9 + Math.PI * 2, .35 + Math.PI * 2, eio(u)), mix(.12, .05, u), mix(1.6, 1.0, eio(u)), mix(.62, .6, u)); }
  else { const u = lin(32, 38, t); bustCam(mix(.35, .6, u), mix(.05, .1, u), mix(1.45, 1.6, u), mix(.3, .24, u)); key.intensity = 70 * (1 - .6 * sm(32, 33.5, t)); rim.intensity = 9 * (1 - .5 * sm(32, 33.5, t)); }
  return SB;
}

window.seek = (t) => {
  const s = shot(t); cam.updateProjectionMatrix(); R.render(s, cam);
  drawText(t); grain(t);
  // flashes de corte
  let f = 0, fc = '#fff';
  const fl = (tc, c, a = 1, d = .35) => { const x = 1 - lin(tc, tc + d, t); if (t >= tc && x > f) { f = x * a; fc = c; } };
  fl(7.0, '#7a5cff', .9, .45); fl(9.75, '#fff', .35, .2); fl(11.97, '#fff', .35, .2); fl(14.2, '#fff', .35, .2); fl(16.42, '#fff', .35, .2); fl(18.65, '#000', 1, .3); fl(21.0, '#ff7a3a', .85, .5); fl(32.0, '#000', .6, .4);
  if (t > 37.4) { f = sm(37.4, 38, t); fc = '#000'; }
  if (t < .3) { f = 1 - sm(0, .3, t); fc = '#000'; }
  flash.style.opacity = f; flash.style.background = fc;
  // balão de mensagem preso ao celular
  if (t > 10.2 && t < 11.97) { cam.updateMatrixWorld(); const p = SC.pin3.st.uv2w(.86, .62).project(cam); const k = eo(lin(10.3, 10.75, t));
    bub.style.left = ((p.x * .5 + .5) * W - 330) + 'px'; bub.style.top = ((-p.y * .5 + .5) * H - 210) + 'px'; bub.style.opacity = k * (1 - sm(11.75, 11.97, t)); bub.style.transform = `scale(${.6 + .4 * k}) translateY(${(1 - k) * 30}px)`; }
  else bub.style.opacity = 0;
  lbl.style.opacity = sm(14.6, 15.0, t) * (1 - sm(16.2, 16.42, t));
  logo.style.opacity = sm(32.4, 33.4, t); logo.style.filter = `blur(${(1 - sm(32.4, 33.4, t)) * 16}px)`;
  tag.style.opacity = sm(33.4, 34.2, t); tag.style.transform = `translateY(${(1 - eo(lin(33.4, 34.2, t))) * 30}px)`;
  cta.style.opacity = sm(34.6, 35.3, t); document.getElementById('bot').style.opacity = sm(32, 33.2, t);
};

await document.fonts.ready;
window.ready = true;
