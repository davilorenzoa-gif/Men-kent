// MÁRMORE VIVO 2.0 — campanha GuDev (9:16). seek(t) desenha o quadro t. ?modo=alt renderiza o encerramento alternativo.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { makeBrain } from './brain.js';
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
const EZ = -34; const K = 64;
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

// ---------- B: o livro (páginas com curvatura de papel de verdade) ----------
const BZ = -9, BOOK = v3(0, 0, BZ);
const pageTex = (() => { const c = document.createElement('canvas'); c.width = 600; c.height = 860; const x = c.getContext('2d'); const r = rng(11);
  x.fillStyle = '#efe6d4'; x.fillRect(0, 0, 600, 860); const im = x.getImageData(0, 0, 600, 860); for (let i = 0; i < im.data.length; i += 4) { const n = (r() - .5) * 14; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n * .8; } x.putImageData(im, 0, 0);
  const gr = x.createRadialGradient(300, 430, 200, 300, 430, 560); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(90,60,20,.22)'); x.fillStyle = gr; x.fillRect(0, 0, 600, 860);
  x.strokeStyle = '#b98a43'; x.lineWidth = 3; x.strokeRect(48, 52, 504, 756); x.lineWidth = 1; x.strokeRect(60, 64, 480, 732);
  x.save(); x.translate(300, 430); x.strokeStyle = 'rgba(185,138,67,.75)'; x.lineWidth = 1.6; for (let i = 0; i < 18; i++) { x.rotate(Math.PI / 9); x.beginPath(); x.ellipse(0, -46, 10, 32, 0, 0, Math.PI * 2); x.stroke(); } x.beginPath(); x.arc(0, 0, 14, 0, Math.PI * 2); x.stroke(); x.restore();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; })();
const PW = .44, PH = .62, NP = 14;
const paperMat = new T.MeshStandardMaterial({ map: pageTex, roughness: .82, side: T.DoubleSide });
const pages = [];
for (let i = 0; i < NP; i++) { const g = new T.PlaneGeometry(PW, PH, 36, 1); const m = new T.Mesh(g, paperMat); m.castShadow = m.receiveShadow = true; m.position.copy(BOOK); WORLD.add(m); pages.push(m); }
function bendPage(m, theta, curl, lift) {
  const p = m.geometry.attributes.position, nx = 37; let px = 0, py = 0; const seg = PW / 36;
  for (let i = 0; i < nx; i++) { const u = i / 36; const a = theta + curl * Math.pow(u, 1.5) * Math.sin(theta) * (theta < Math.PI / 2 ? 1 : 1);
    if (i > 0) { px += Math.cos(a) * seg; py += Math.sin(a) * seg; }
    for (let j = 0; j < 2; j++) { const k = j * nx + i; p.setXYZ(k, px, py + lift, (j ? -1 : 1) * PH / 2 * -1); } }
  p.needsUpdate = true; m.geometry.computeVertexNormals();
}
// blocos de papel e capa
const blockMat = new T.MeshStandardMaterial({ color: 0xe9dfca, roughness: .9 });
const coverMat = new T.MeshPhysicalMaterial({ color: 0x2a1a10, roughness: .55, clearcoat: .3 });
for (const s of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(PW, .035, PH), blockMat); b.position.set(BOOK.x + s * PW / 2, BOOK.y - .02, BOOK.z); b.rotation.z = -s * .05; b.castShadow = b.receiveShadow = true; WORLD.add(b);
  const cv = new T.Mesh(new T.BoxGeometry(PW + .02, .012, PH + .03), coverMat); cv.position.set(BOOK.x + s * (PW / 2 + .005), BOOK.y - .043, BOOK.z); cv.rotation.z = -s * .05; WORLD.add(cv); }
const plB = new T.Mesh(new T.BoxGeometry(1.4, .9, 1.0), plinthMat); plB.position.set(BOOK.x, BOOK.y - .5, BOOK.z); plB.receiveShadow = true; WORLD.add(plB);
[...pages, plB].forEach(m => m.visible = false); WORLD.children.filter(o => o.geometry && o.geometry.type === 'BoxGeometry' && Math.abs(o.position.z - BZ) < .01).forEach(o => o.visible = false);
const dustB = dust(2600, BOOK.clone().add(v3(0, .4, 0)), v3(2.4, 1.6, 2), 7);
const beamB = beam(BOOK.clone().add(v3(.3, 2.6, .5)), BOOK.clone().add(v3(0, -.05, 0)), .03, .55, 0xffd9a8, 0);
// página gigante que vira na frente da lente (transição B→C)
const wipePage = new T.Mesh(new T.PlaneGeometry(PW, PH, 36, 1), paperMat); wipePage.visible = false; WORLD.add(wipePage);


// ---------- B (2.1): livro de verdade, filmado. Mixkit 17384 "Turning the pages by night" + 42937 "Pages of a book closing" (Mixkit License), graduados pro ouro do filme
const FT = { uMap: { value: null }, uMono: { value: 1 }, uZoom: { value: 1 }, uO: { value: 0 }, uPan: { value: new T.Vector2() } };
const footQ = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: FT, depthTest: false, depthWrite: false, fog: false, toneMapped: false,
  vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy*2.,0.,1.);}`,
  fragmentShader: `uniform sampler2D uMap;uniform float uMono;uniform float uZoom;uniform float uO;uniform vec2 uPan;varying vec2 vU;
  void main(){vec2 uv=(vU-.5)/uZoom+.5+uPan;vec3 c=texture2D(uMap,uv).rgb;
  float l=mix(dot(c,vec3(.3,.59,.11)),max(c.b,max(c.r,c.g))*.92,uMono);l=pow(clamp(l,0.,1.),1.35);
  vec3 g=mix(vec3(0.),vec3(.34,.2,.08),smoothstep(0.,.32,l));g=mix(g,vec3(.86,.66,.4),smoothstep(.25,.72,l));g=mix(g,vec3(1.,.93,.8),smoothstep(.7,1.,l));
  float top=smoothstep(.55,.95,vU.y);g*=1.-.55*top;gl_FragColor=vec4(g*uO,1.);}` }));
footQ.frustumCulled = false; footQ.renderOrder = -10; footQ.visible = false; WORLD.add(footQ);
const FC = new Map(); const footTex = async (dir, i) => { const k = dir + i; if (!FC.has(k)) { const t = await tex(`${dir}/${String(i).padStart(3, '0')}.jpg`); t.anisotropy = 1; FC.set(k, t); if (FC.size > 12) { const f = FC.keys().next().value; FC.get(f).dispose(); FC.delete(f); } } return FC.get(k); };

// ---------- C: presença (estátua da referência em 2.5D com luz de verdade) ----------
const CZ = -18;
async function statue(name, hW, disp, segs = 260) {
  const map = await tex(`assets/${name}.webp`), dep = await tex(`assets/${name}.depth.png`, false);
  const asp = map.image.width / map.image.height, w = hW * asp;
  const g = new T.PlaneGeometry(w, hW, Math.round(segs * Math.min(1, asp)), Math.round(segs / Math.max(1, asp)));
  const L = () => ({ p: v3(), c: new T.Color(0), i: 0 });
  const u = { uMap: { value: map }, uDep: { value: dep }, uDisp: { value: disp }, uAmb: { value: .9 }, uL: { value: [L(), L(), L()] }, uTx: { value: new T.Vector2(1 / map.image.width, 1 / map.image.height) }, uGrade: { value: 1 } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: true, alphaTest: .5,
    vertexShader: `uniform sampler2D uDep;uniform float uDisp;varying vec2 vU;varying vec3 vW;void main(){vU=uv;float d=texture2D(uDep,uv).r;vec3 p=position+vec3(0.,0.,(d-.5)*uDisp);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `struct Lt{vec3 p;vec3 c;float i;};uniform Lt uL[3];uniform sampler2D uMap;uniform sampler2D uDep;uniform float uDisp;uniform float uAmb;uniform vec2 uTx;uniform float uGrade;varying vec2 vU;varying vec3 vW;
    void main(){vec4 c=texture2D(uMap,vU);if(c.a<.5)discard;vec2 e=uTx*3.;float dx=texture2D(uDep,vU+vec2(e.x,0.)).r-texture2D(uDep,vU-vec2(e.x,0.)).r;float dy=texture2D(uDep,vU+vec2(0.,e.y)).r-texture2D(uDep,vU-vec2(0.,e.y)).r;
    vec3 n=normalize(vec3(-dx*uDisp*90.,-dy*uDisp*90.,1.));vec3 col=pow(c.rgb,vec3(2.2));float lum=dot(col,vec3(.3,.59,.11));col=mix(col,vec3(lum)*vec3(1.05,.98,.88),uGrade*.75);
    vec3 lit=col*uAmb;for(int i=0;i<3;i++){vec3 l=uL[i].p-vW;float dd=length(l);l/=dd;float lam=max(dot(n,l),0.);lit+=col*uL[i].c*uL[i].i*lam/(1.+dd*dd*.8)+uL[i].c*uL[i].i*.05*pow(lam,30.)/(1.+dd*dd);}
    gl_FragColor=vec4(lit,1.);}` });
  const me = new T.Mesh(g, m); me.userData = { w, h: hW, u };
  me.uv2w = (x, y) => v3((x - .5) * w, (.5 - y) * hW, 0).applyMatrix4(me.matrixWorld);
  return me;
}
const setL = (st, i, p, c, inten) => { const L = st.userData.u.uL.value[i]; L.p.copy(p); L.c.set(c); L.i = inten; };
const stC = await statue('pin3', 2.3, .55); stC.position.set(0, 0, CZ); WORLD.add(stC); stC.updateMatrixWorld();
const dustC = dust(2400, v3(0, .2, CZ + .6), v3(3.4, 3.6, 2.4), 9);
const beamC = beam(v3(.9, 3, CZ + .6), v3(-.1, -1.1, CZ), .04, .7, 0xffd9a8, 0);

// ---------- D: inteligência (cérebro escultural 3D, procedural) ----------
const DZ = -26, DC = v3(0, .05, DZ);
// cérebro anatômico de verdade: "Detailed Human Brain Model (3D)", Johnson J, NIH 3D 3DPX-021161 (CC BY), em mármore
const brainMat = new T.MeshPhysicalMaterial({ color: 0xdcd5c9, roughness: .36, clearcoat: .18, clearcoatRoughness: .4, sheen: .25, sheenColor: new T.Color(0xfff1dc), sheenRoughness: .6 });
brainMat.onBeforeCompile = sh => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOP;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p*=2.03;a*=.5;}return s;}`)
  .replace('#include <color_fragment>', `#include <color_fragment>
vec3 q=vOP*.018;float w=fb(q*1.3);float v=abs(sin((q.x*1.7+q.y*.6+q.z*1.1+w*3.2)*3.14159));float vein=1.-smoothstep(0.,.06,v);
float spk=fb(vOP*.35);diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.70,.68),vein*.55)*(.94+.1*spk)*mix(vec3(1.),vec3(.97,.94,.9),fb(q*4.));`);
};
const brain = new T.Group();
{ const bg = await new GLTFLoader().loadAsync('assets/brain-nih.glb'); bg.scene.updateMatrixWorld(true); const box = new T.Box3();
  bg.scene.traverse(o => { if (o.isMesh) { o.geometry.deleteAttribute('color'); const g = o.geometry.clone().applyMatrix4(o.matrixWorld); g.computeBoundingBox(); box.union(g.boundingBox); const me = new T.Mesh(g, brainMat); me.castShadow = me.receiveShadow = true; brain.add(me); } });
  const c = box.getCenter(v3()), sz = box.getSize(v3()), s = .5 / Math.max(sz.x, sz.z); brain.children.forEach(m => { m.geometry.translate(-c.x, -c.y, -c.z); m.geometry.scale(s, s, s); });
  brain.userData.h = sz.y * s; }
brain.position.copy(DC); brain.rotation.y = 1.05; WORLD.add(brain);
const plD = new T.Mesh(new T.CylinderGeometry(.2, .22, .9, 96), plinthMat); plD.position.set(DC.x, DC.y - brain.userData.h * .5 + .02 - .45, DC.z); plD.receiveShadow = true; WORLD.add(plD);
const dustD = dust(2400, DC.clone().add(v3(0, .2, .3)), v3(2.6, 2.4, 2.4), 13);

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

// ---------- texto: entrada por máscara, sem deformar letra ----------
const LINES = MODO === 'alt' ? [] : [
  // [t0, t1, topo(px), tamanho, partes [texto, classe]]
  [.9, 6.0, 250, 22, [['01 — Memória', 'kick']]],
  [1.4, 6.0, 300, 78, [['Há 2.000 anos,', 'sans']]],
  [2.5, 6.0, 395, 78, [['quem queria ser', 'sans'], ['lembrado', 'ser']]],
  [3.9, 6.0, 1500, 86, [['virava', 'sans']]],
  [4.25, 6.0, 1600, 150, [['estátua.', 'ser gold']]],
  [6.95, 9.4, 270, 22, [['02 — Conhecimento', 'kick']]],
  [7.1, 9.4, 320, 92, [['Ou virava', 'sans'], ['livro.', 'ser gold']]],
  [10.3, 13.85, 1530, 22, [['03 — Presença', 'kick']]],
  [10.55, 13.85, 1580, 76, [['Hoje, quem quer ser lembrado', 'sans']]],
  [11.45, 13.85, 1672, 106, [['precisa ser', 'sans'], ['encontrado.', 'ser gold']]],
  [14.8, 17.85, 250, 22, [['04 — Inteligência', 'kick']]],
  [15.05, 17.85, 300, 84, [['Uma boa ideia', 'sans']]],
  [15.75, 17.85, 395, 84, [['precisa de', 'sans'], ['vitrine.', 'ser gold']]],
  [21.2, 24.6, 1460, 22, [['05 — Transformação', 'kick']]],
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
function hideAll() { [beamA, beamB, beamC, beamE].forEach(b => b.material.uniforms.uO.value = 0); [dustA, dustB, dustC, dustD, dustE].forEach(d => d.material.uniforms.uO.value = 0); wipePage.visible = false; PU.uO.value = 0; core.intensity = 0; }
const pageState = t => { // 14 páginas: viram depois da batida das 7 s, em leque
  pages.forEach((m, i) => { const st = 7.0 + i * .19 + (i > 9 ? (i - 9) * .25 : 0), th = Math.PI * eio(lin(st, st + 1.05, t)); const curl = .9 * Math.sin(th) * (1 - .3 * i / NP); bendPage(m, Math.max(.035, Math.min(Math.PI - .035, th + .035)), curl, .002 + i * .0004); m.position.copy(BOOK); });
};
let SIM = { conv: 0 };
function shot(t) {
  hideAll(); footQ.visible = false; if (window._hid) { _hid.forEach(o => o.visible = true); window._hid = null; } shards.visible = plE.visible = true; brain.visible = plD.visible = true; dof.aperture = 0; dof.maxCoc = 26; cam.fov = 32; fin.uniforms.uMB.value.set(0, 0); fin.uniforms.uZB.value = 0; fin.uniforms.uV.value = .55; bloom.strength = .35;
  if (MODO === 'alt') return altShot(t);
  // 1. MEMÓRIA — partículas no escuro, a luz acha o busto, a câmera chega perto e entra no olho
  if (t < 6.6) {
    const L = sm(1.2, 3.2, t);
    rig(BC, v3(.45, 2.4, .5), v3(-1.2, .5, -1.1), 55 * L, 10 * sm(2.4, 4.5, t), .18 * sm(3, 5, t), v3(.6, 0, .7));
    beamA.material.uniforms.uO.value = .16 * L; beamA.material.uniforms.uT.value = t;
    setDust(dustA, t, sm(.1, 1.6, t), v3(BC.x + .2, BC.y + .4, BC.z + .2), .6 + .8 * L);
    const u = eio(lin(0, 6.0, t));
    const p = orbit(v3(BC.x, BB.min.y + BS.y * .7, BC.z), mix(-.95, -.18, u), mix(.02, .05, u), mix(1.75, .62, u));
    const tg = v3(BC.x, BB.min.y + BS.y * mix(.62, .76, u), BC.z);
    // mergulho no olho: acelera até a pupila (o movimento continua no livro)
    const dv = lin(5.85, 6.6, t), dive = Math.pow(dv, 2.4); const eye = v3(BC.x + .035, BB.min.y + BS.y * .785, BB.max.z - .04);
    p.lerp(eye.clone().add(v3(.006, .003, .03)), dive); tg.lerp(eye, Math.min(1, dive * 1.6));
    look(p, tg); dof.focus = cam.position.distanceTo(tg); dof.aperture = mix(.0042, .0028, u) + .01 * dive;
    fin.uniforms.uZB.value = .16 * Math.pow(dv, 2); fin.uniforms.uFade.value = sm(6.3, 6.6, t) + (1 - sm(0, .5, t));
    return;
  }
  // 2. CONHECIMENTO — o livro de verdade, folheando (filmagem graduada). Sai do olho e entra na dobra do livro.
  if (t < 9.75) {
    window._hid = WORLD.children.filter(o => o.visible && o !== footQ); _hid.forEach(o => o.visible = false);
    footQ.visible = true; const b1 = t < 8.35;
    FT.uMono.value = b1 ? 1 : 0; FT.uO.value = b1 ? sm(6.6, 6.78, t) : 1 - sm(9.55, 9.75, t);
    // B1: nasce em zoom (continua o mergulho do olho) e abre; B2: corta no giro da página e mergulha na dobra
    FT.uZoom.value = b1 ? 1 + .9 * Math.pow(1 - eo5(lin(6.6, 7.5, t)), 1) + .06 * lin(7.5, 8.35, t) : mix(1.05, 1.14, eio(lin(8.35, 9.2, t))) + 1.6 * Math.pow(lin(9.15, 9.75, t), 2.2);
    FT.uPan.value.set(b1 ? 0 : .04 * eio(lin(9.0, 9.75, t)), b1 ? 0 : -.015 * lin(8.35, 9.75, t));
    fin.uniforms.uZB.value = b1 ? .16 * Math.pow(1 - lin(6.6, 7.0, t), 2) : .14 * Math.pow(lin(9.3, 9.75, t), 2);
    const fl = Math.max(0, 1 - Math.abs(t - 8.35) / .12); fin.uniforms.uMB.value.set(-.09 * fl * fl, 0);
    look(v3(0, 0, BZ + 3), v3(0, 0, BZ)); fin.uniforms.uFade.value = 0; bloom.strength = .2;
    return { foot: b1 ? ['fb1', Math.min(70, 1 + Math.floor((t - 6.6 + .55) * 25))] : ['fb2', Math.min(58, 1 + Math.floor((t - 8.35 + .9) * 24))] };
  }
  // 3. PRESENÇA — sai do escuro da dobra (a câmera recua), a luz do celular acende; termina num chicote pra direita
  if (t < 14.2) {
    brain.visible = plD.visible = false;
    const u = eio(lin(9.75, 14.2, t)), on = sm(9.75, 10.9, t);
    const face = stC.uv2w(.6, .27), phone = stC.uv2w(.86, .65);
    setL(stC, 0, v3(1.3, 1.6, CZ + 1.0), WARM, 2.6 * on); setL(stC, 1, phone.clone().add(v3(-.12, .12, .4)), 0xffa850, 2.2 * sm(10.4, 11.2, t)); setL(stC, 2, v3(-1.5, .9, CZ - .4), AMBER, 1.5);
    stC.userData.u.uAmb.value = .4 + .3 * on;
    beamC.material.uniforms.uO.value = .12 * on; beamC.material.uniforms.uT.value = t; setDust(dustC, t, .9 * on, phone, .7);
    const back = 1 - eo5(lin(9.75, 10.6, t)); // recua do escuro
    const a = mix(.22, -.12, u), r = mix(3.9, 2.55, u) - 1.6 * back;
    const p = v3(Math.sin(a) * r + .15, mix(-.2, .25, u), CZ + Math.cos(a) * r), tg = v3(.15, mix(.05, .2, u), CZ);
    look(p, tg);
    const wp = Math.pow(lin(13.95, 14.2, t), 2); cam.rotateY(-.9 * wp); fin.uniforms.uMB.value.set(.11 * wp, 0);
    fin.uniforms.uZB.value = .14 * back * back;
    dof.focus = p.distanceTo(face); dof.aperture = .0022 + .006 * back;
    return;
  }
  // 4. INTELIGÊNCIA — chega pelo chicote, órbita com luz lateral, e mergulha nas dobras do cérebro
  if (t < 18.65) {
    shards.visible = plE.visible = false; const u = eio(lin(14.2, 18.65, t));
    rig(DC, v3(1.4, .7, .2), v3(-1.1, 1.1, -1.0), 40 - 16 * u, 16, .04, v3(-.5, -.2, .8));
    kick.position.copy(DC).add(v3(0, 2.2, .3)); kick.target.position.copy(DC); kick.intensity = 3 * (1 - u);
    setDust(dustD, t, .9, DC.clone().add(v3(.6, .2, 0)), .9);
    brain.rotation.y = 1.05 + .35 * u;
    const wi = 1 - eo5(lin(14.2, 14.75, t)); // o chicote termina aqui
    const p = orbit(DC, mix(-.95, .55, u) - .5 * wi, mix(.12, .3, u), mix(1.62, 1.4, u));
    const tg = DC.clone().add(v3(0, .1, 0));
    const dv = Math.pow(lin(17.95, 18.65, t), 2.3); const gy = DC.clone().add(v3(.05, .2, 0)); const dir = p.clone().sub(gy).normalize();
    p.lerp(gy.clone().add(dir.multiplyScalar(.03)), dv); tg.lerp(gy, Math.min(1, dv * 1.5));
    look(p, tg); cam.rotateY(.9 * wi * wi); fin.uniforms.uMB.value.set(.11 * wi * wi, 0);
    fin.uniforms.uZB.value = .15 * dv;
    dof.focus = p.distanceTo(tg) - .02; dof.aperture = .0035;
    fin.uniforms.uFade.value = sm(18.45, 18.65, t) * .85;
    return;
  }
  // 5. TRANSFORMAÇÃO — racha, estilhaça com volume, a câmera atravessa
  const EC = v3(BC.x, BC.y, BC.z + EZ), ECz = v3(0, 0, EZ);
  if (t < 27.5) {
    const crack = sm(18.9, 21.0, t);
    rig(EC, v3(.4, 2.4, .5), v3(-1.2, .55, -1.1), 48 * sm(18.65, 19.6, t), 9, .1, v3(.5, -.1, .6));
    beamE.material.uniforms.uO.value = .14 * sm(18.8, 20, t); beamE.material.uniforms.uT.value = t;
    SU.uCrack.value = 1; SU.uGrow.value = mix(0, .62, eio(crack)) + (t > 21 ? 1 : 0); SU.uHot.value = .3 + .6 * crack + (t > 21 ? .2 : 0);
    const st = lin(21.0, 27.5, t); SU.uSim.value = t < 21 ? 0 : (1 - Math.pow(1 - st, 1.6)) * 2.2; SU.uConv.value = 0; SU.uSeam.value = 0; SU.uDis.value = 0;
    core.position.copy(EC); core.intensity = t > 21 ? .9 * (1 - .5 * st) : .5 * crack;
    setDust(dustE, t, 1, EC, .9, .2 * st);
    let p, tg;
    if (t < 21) { const u = eio(lin(18.65, 21, t)); const out = 1 - eo5(lin(18.65, 19.7, t)); p = orbit(v3(EC.x, BB.min.y + BS.y * .76, EC.z), mix(.42, .2, u), mix(.04, .02, u), mix(.85, .5, u) - .62 * out); tg = v3(EC.x, BB.min.y + BS.y * .74, EC.z).lerp(ORG.clone().add(ECz), out); fin.uniforms.uZB.value = .15 * out * out; dof.focus = p.distanceTo(tg) - .02; dof.aperture = .004; }
    else { const u = lin(21, 27.5, t); const r = mix(.5, 1.45, eo(lin(21, 22.8, t))) - .55 * Math.sin(Math.PI * eio(lin(22.8, 26.2, t))) + .25 * sm(26, 27.5, t);
      p = orbit(v3(EC.x, BB.min.y + BS.y * .62, EC.z), mix(.2, -1.05, eio(u)), mix(.02, .14, u), r); tg = v3(EC.x, BB.min.y + BS.y * .6, EC.z); cam.fov = mix(32, 52, eio(lin(21, 23, t))); dof.focus = Math.max(.3, r - .1); dof.aperture = .0028; }
    look(p, tg); fin.uniforms.uFade.value = (1 - sm(18.65, 18.85, t)) * .85;
    return;
  }
  // 6. ASSINATURA — os cacos convergem, viram ouro em pó e escrevem a GuDev
  {
    SU.uCrack.value = 1; SU.uGrow.value = 2; SU.uSim.value = 2.2; SU.uHot.value = .6;
    SU.uConv.value = eio(lin(27.5, 29.7, t)); SU.uSeam.value = sm(28.2, 29.6, t); SU.uDis.value = sm(29.7, 30.7, t) * 1.05;
    rig(EC, v3(.4, 2.4, .5), v3(-1.2, .55, -1.1), 40 * (1 - sm(30.5, 32, t) * .6), 9, .1, v3(.5, -.1, .6));
    core.position.copy(SU.uConvP.value).add(ECz); core.intensity = Math.max(0, .5 + .9 * sm(28.5, 29.8, t) - 1.4 * sm(30, 31.5, t));
    beamE.material.uniforms.uO.value = .14 * (1 - sm(30, 32, t)); beamE.material.uniforms.uT.value = t; setDust(dustE, t, 1 - .5 * sm(31, 33, t), EC, .9, .3);
    const C = SU.uConvP.value.clone().add(ECz);
    const u0 = eio(lin(27.5, 30.2, t));
    const pE = orbit(v3(EC.x, BB.min.y + BS.y * .62, EC.z), -1.05, .14, 1.7);
    const pF = C.clone().add(v3(0, .02, 1.25));
    const p = pE.lerp(pF, u0).add(v3(Math.sin(t * .3) * .01 * (1 - u0), 0, -.04 * sm(31, 38, t)));
    const tg = v3(EC.x, BB.min.y + BS.y * .6, EC.z).lerp(C, u0);
    cam.fov = mix(52, 34, u0); look(p, tg); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    dof.focus = p.distanceTo(C); dof.aperture = .002 * (1 - sm(30.5, 31.5, t));
    // partículas
    PU.uC.value.copy(C); PU.uP.value = t - 29.75; PU.uO.value = 1; PU.uOut.value = sm(32.1, 33.6, t);
    PU.uInv.value.copy(cam.projectionMatrixInverse).premultiply(cam.matrixWorld);
    const ndc = C.clone().project(cam); PU.uZ.value = ndc.z;
    bloom.strength = .55 + .35 * sm(29.6, 30.6, t) * (1 - sm(31.8, 33, t));
    fin.uniforms.uFade.value = sm(37.35, 38, t);
    return;
  }
}
// encerramento alternativo: o busto com kintsugi, luz de cima, a frase atrás dele
let altText = null;
function altShot(t) {
  if (!altText) { const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 512); x.font = 'italic 300px IS'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#d9b77c'; x.fillText('vendem.', 1024, 270);
    const tt = new T.CanvasTexture(c); tt.colorSpace = T.SRGBColorSpace; altText = new T.Mesh(new T.PlaneGeometry(.92, .23), new T.MeshBasicMaterial({ map: tt, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); WORLD.add(altText); }
  const EC = v3(BC.x, BC.y, BC.z + EZ);
  SU.uSim.value = 0; SU.uConv.value = 0; SU.uSeam.value = 1; SU.uCrack.value = 0; SU.uGrow.value = 0; SU.uHot.value = 0; SU.uDis.value = 0;
  altText.position.set(EC.x - .05, BB.max.y + BS.y * .2, EC.z - .35); altText.lookAt(cam.position); altText.material.opacity = sm(.8, 2.4, t);
  rig(EC, v3(.0, 2.4, .25), v3(-1.0, .3, -1.0), 55, 10 * sm(1, 3, t), .05, v3(.5, -.1, .6));
  beamE.material.uniforms.uO.value = .2; beamE.material.uniforms.uT.value = t; setDust(dustE, t, 1, EC, .9);
  const u = eio(lin(0, 8, t));
  const p = orbit(v3(EC.x, BB.min.y + BS.y * .35, EC.z), mix(.38, .18, u), mix(-.06, .0, u), mix(1.5, 1.2, u));
  look(p, v3(EC.x, BB.min.y + BS.y * .56, EC.z)); dof.focus = p.distanceTo(EC); dof.aperture = .0045;
  fin.uniforms.uFade.value = (1 - sm(0, .8, t)) + sm(7.4, 8, t);
}

window.seek = async t => {
  fin.uniforms.uT.value = t; const r = shot(t);
  if (MODO !== 'alt') for (const [a, k] of [[9.75, .5], [14.2, .35], [21.0, 1]]) { const e = t - a; if (e > 0 && e < .7) { const d = Math.exp(-e * 7) * k; cam.rotateX(.006 * d * Math.sin(e * 70)); cam.rotateZ(.004 * d * Math.sin(e * 53 + 1)); } } if (r && r.foot) FT.uMap.value = await footTex(...r.foot); cam.updateProjectionMatrix(); comp.render();
  drawText(t); shade.style.opacity = sm(10.1, 10.8, t) * (1 - sm(13.8, 14.1, t)) + sm(21.0, 21.6, t) * (1 - sm(24.3, 24.8, t)) * .7;
  if (MODO === 'alt') { logoEl.style.top = '1560px'; logoEl.style.opacity = sm(2.6, 3.6, t); logoEl.style.clipPath = 'none'; tag.style.opacity = 0; cta.style.top = '1790px'; cta.style.opacity = sm(3.4, 4.2, t); cursor.style.opacity = 0; blink.style.opacity = 0; return; }
  // assinatura: o cursor de luz varre e revela o logo exatamente onde o ouro pousou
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
