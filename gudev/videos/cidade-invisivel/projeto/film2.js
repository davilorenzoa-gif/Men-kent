// GUDEV · DIRECTOR'S CUT 2.0 (03/12/2026) — reedição em português do THE INVISIBLE CITY, em 4 atos:
// o mundo real → o sinal → os sites funcionando em aparelhos de verdade → a assinatura. Renderizado quadro a quadro (51,6 s).
// window.seek(t) monta o quadro do segundo t. ?w=1080&h=1920 (vertical, principal) ou ?w=1920&h=1080&lb=1 (horizontal 2,39:1).
// A montagem segue a grade da música de referência (86 bpm: tempo = 0,703 s, compasso = 2,81 s).
import * as THREE from 'three';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920), ASP = W / H, VERT = ASP < 1, LB = +(Q.get('lb') || 0);
const PX = VERT ? W / 1080 : H / 1080;

// ------------------------------------------------------------- tempos (segundos da música = segundos do filme)
const B = n => 18.58 + .7026 * n;                     // tempo n da grade (o mesmo do capturar-sites2.js)
const T = {
  torres: 5.90, barb: 8.71, farol: 10.12, esm: 11.54, rua: 12.95, cam: 14.35, wall: 15.77, crt: 18.58,
  off: 20.69, dot: 21.41, pulse: 21.70, pulse2: 23.52,
  w1: 25.63, s1: 26.33, d1: 26.95, c1: B(16),           // Katraka: farol de verdade → farol do Fusca no site
  w2: B(18), s2: B(19), d2: B(19) + .62, c2: B(24),     // Andrade: a solda acende → do vergalhão à armação
  w3: B(26), s3: B(27), d3: B(27) + .62, c3: B(32),     // Péçaí: a vitrine → o pedido montado no palete
  hall: B(34), logo: B(38), ign: B(41), tag: B(42), stop: B(44), fin: 51.6,
};
const SCAN = .62;
const RED = new THREE.Color(1.0, .09, .045);
window.T = T;

// ------------------------------------------------------------- util
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eo = t => 1 - Math.pow(1 - t, 3), ei = t => t * t * t, eo5 = t => 1 - Math.pow(1 - t, 5);
const seg = (t, a, b, f = eio) => f(clamp((t - a) / (b - a)));
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------- render base
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const camera = new THREE.PerspectiveCamera(35, ASP, .03, 300);
const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
const renderPass = new RenderPass(new THREE.Scene(), camera);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .5, .6, .85);

// rastro anamórfico: realces borrados só na horizontal, em 1/4 da resolução
class StreakPass extends Pass {
  constructor() {
    super(); this.needsSwap = false;
    const o = { type: THREE.HalfFloatType };
    this.a = new THREE.WebGLRenderTarget(W >> 2, H >> 3, o); this.b = this.a.clone();
    const frag = `uniform sampler2D tD;uniform float uStep,uThr;uniform vec2 uTx;varying vec2 vUv;
      void main(){vec3 s=vec3(0.);float wt=0.;
        for(int i=-12;i<=12;i++){float w=exp(-float(i*i)/60.);vec3 c=texture2D(tD,vUv+vec2(float(i)*uStep*uTx.x,0.)).rgb;
          c=max(c-uThr,0.);s+=c*w;wt+=w;}
        gl_FragColor=vec4(s/wt,1.);}`;
    const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
    this.m = new THREE.ShaderMaterial({ uniforms: { tD: { value: null }, uStep: { value: 1 }, uThr: { value: .8 }, uTx: { value: new THREE.Vector2(1 / (W >> 2), 1) } }, vertexShader: vs, fragmentShader: frag });
    this.q = new FullScreenQuad(this.m);
  }
  render(r, w, read) {
    const u = this.m.uniforms;
    u.tD.value = read.texture; u.uStep.value = 2; u.uThr.value = this.thr ?? .8; r.setRenderTarget(this.a); this.q.render(r);
    u.tD.value = this.a.texture; u.uStep.value = 6; u.uThr.value = 0; r.setRenderTarget(this.b); this.q.render(r);
    u.tD.value = this.b.texture; u.uStep.value = 16; r.setRenderTarget(this.a); this.q.render(r);
  }
}
const streak = new StreakPass();

const Final = new THREE.ShaderMaterial({
  uniforms: {
    tDiffuse: { value: null }, tStreak: { value: streak.a.texture }, uTM: { value: 0 }, uExpo: { value: 1 }, uFade: { value: 0 },
    uFlash: { value: 0 }, uFlashC: { value: new THREE.Color(1, 1, 1) }, uVig: { value: .45 }, uCA: { value: .0018 }, uTime: { value: 0 },
    uGrain: { value: .045 }, uLB: { value: LB ? (1 - (W / 2.39) / H) / 2 : 0 }, uStreakC: { value: new THREE.Color(.5, .62, 1) }, uStreakI: { value: .6 },
    uRes: { value: new THREE.Vector2(W, H) }, uLift: { value: new THREE.Color(.004, .006, .010) }, uShake: { value: new THREE.Vector2() },
  },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `uniform sampler2D tDiffuse,tStreak;uniform float uTM,uExpo,uFade,uFlash,uVig,uCA,uTime,uGrain,uLB,uStreakI;
  uniform vec3 uFlashC,uStreakC,uLift;uniform vec2 uRes,uShake;varying vec2 vUv;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  vec3 toS(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
  void main(){vec2 uv=vUv+uShake;vec2 d=uv-.5;
    vec3 c=vec3(texture2D(tDiffuse,uv-d*uCA).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv+d*uCA).b);
    c+=texture2D(tStreak,uv).rgb*uStreakC*uStreakI;
    c*=uExpo;
    c=mix(min(c,vec3(1.))*(1.-.12*smoothstep(.6,1.,c)),aces(c),uTM);
    c=c+uLift*(1.-c);
    float r=length(d*vec2(uRes.x/uRes.y,1.)/max(uRes.x/uRes.y,1.));
    c*=1.-uVig*smoothstep(.25,.85,length(d*vec2(1.,1.)) *1.15);
    c=mix(c,vec3(0.),uFade);c+=uFlashC*uFlash;
    vec3 s=toS(c);
    float g=h(floor(vUv*uRes)+fract(uTime*7.31)*91.7)-.5;g+=h(floor(vUv*uRes*.5)+fract(uTime*3.7)*41.)*.6-.3;
    s+=g*uGrain*(1.-s*.55);
    if(vUv.y<uLB||vUv.y>1.-uLB)s=vec3(0.);
    gl_FragColor=vec4(s,1.);}`,
  depthTest: false, depthWrite: false,
});
class FinalPass extends Pass { constructor() { super(); this.q = new FullScreenQuad(Final); } render(r, w, read) { Final.uniforms.tDiffuse.value = read.texture; r.setRenderTarget(null); this.q.render(r); } }
composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(streak); composer.addPass(new FinalPass());
const F = Final.uniforms;

// ------------------------------------------------------------- texturas de quadros (vídeos e sites)
const loader = new THREE.TextureLoader();
const TEXC = new Map();
async function tex(url) {
  if (TEXC.has(url)) { const v = TEXC.get(url); TEXC.delete(url); TEXC.set(url, v); return v; }
  const p = loader.loadAsync(url).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; });
  TEXC.set(url, p);
  while (TEXC.size > 24) { const [k, v] = TEXC.entries().next().value; TEXC.delete(k); v.then(t => t.dispose()); }
  return p;
}
const IMGC = new Map();
function img(url) {
  if (IMGC.has(url)) return IMGC.get(url);
  const p = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + url)); i.src = url; });
  IMGC.set(url, p); if (IMGC.size > 400) IMGC.delete(IMGC.keys().next().value);
  return p;
}
let META;
const clipURL = (name, tl) => { const m = META[name]; const i = clamp(Math.floor(tl * m.fps + 1e-6), 0, m.n - 1) + 1; return `assets/clips/${name}/${String(i).padStart(5, '0')}.jpg`; };
const SITE_ASP = 9 / 16;
// ------------------------------------------------------------- 2D: quadro de vídeo com cor, pulso e varredura
const S2 = new THREE.Scene();
const VID = new THREE.ShaderMaterial({
  uniforms: {
    uTex: { value: null }, uSite: { value: null }, uScrAsp: { value: ASP }, uTexAsp: { value: 9 / 16 }, uSiteAsp: { value: SITE_ASP },
    uZoom: { value: 1 }, uPan: { value: new THREE.Vector2() }, uExp: { value: 1 }, uSat: { value: .6 }, uCool: { value: .6 }, uT: { value: 0 },
    uPMode: { value: 0 }, uPO: { value: new THREE.Vector2(.5, .5) }, uPR: { value: 0 }, uPW: { value: .04 }, uPSq: { value: .5 }, uPOn: { value: 0 }, uPre: { value: 1 },
    uScan: { value: -1 }, uSiteOn: { value: 0 }, uSiteZoom: { value: 1 }, uSiteExp: { value: 1.05 }, uRed: { value: RED }, uSpill: { value: 0 },
  },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `uniform sampler2D uTex,uSite;uniform float uScrAsp,uTexAsp,uSiteAsp,uZoom,uExp,uSat,uCool,uT,uPMode,uPR,uPW,uPSq,uPOn,uPre,uScan,uSiteOn,uSiteZoom,uSiteExp,uSpill;
  uniform vec2 uPan,uPO;uniform vec3 uRed;varying vec2 vUv;
  vec2 cover(vec2 uv,float sa,float ta){vec2 p=uv-.5;if(ta<sa)p.y*=ta/sa;else p.x*=sa/ta;return p+.5;}
  vec2 coverTop(vec2 uv,float sa,float ta){if(ta<sa)return vec2(uv.x,1.-(1.-uv.y)*ta/sa);vec2 p=uv-.5;p.x*=sa/ta;return p+.5;}
  float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
  float hash(float n){return fract(sin(n)*43758.5453);}
  void main(){
    vec2 uv=(vUv-.5)/uZoom+.5+uPan;
    float ring=0.,ins=0.;
    if(uPMode>.5){
      float d;vec2 q=(uv-uPO)*vec2(uScrAsp,1.);
      if(uPMode<1.5){q.y/=uPSq;d=length(q);}else{d=(1.-uv.y)*1.+(uv.x-.5)*.22+sin(uv.x*31.)*.006;}
      ring=exp(-pow((d-uPR)/uPW,2.));ins=smoothstep(uPR+uPW*.4,uPR-uPW*3.,d);
      uv+=(uPMode<1.5?normalize(q+1e-5)*vec2(1./uScrAsp,1.):vec2(0.,1.))*ring*.006*uPOn;
    }
    // varredura: perto da linha o vídeo "escorre" em faixas finas
    float sx=vUv.x-uScan;
    if(uSiteOn>.5){float b=exp(-pow((sx-.025)/.035,2.));uv.y+=(hash(floor(vUv.y*260.)+floor(uT*24.))-.5)*.05*b;uv.x-=b*.02;}
    vec3 c=texture2D(uTex,cover(uv,uScrAsp,uTexAsp)).rgb;
    float L=lum(c);
    c*=uExp;c=mix(vec3(L*uExp),c,uSat);
    c=mix(c,c*vec3(.80,.94,1.14),uCool*(1.-smoothstep(.0,.35,L)));
    float m=smoothstep(.18,.6,L);
    if(uPMode>.5){
      c*=mix(uPre,1.,ins);
      c+=ins*m*(uRed*1.3+vec3(.35,.18,.1))*uPOn;
      c+=uRed*ring*(.9+6.*m)*uPOn;
    }
    if(uSiteOn>.5){
      float k=smoothstep(.002,-.002,sx);
      vec2 su=(vUv-.5)/uSiteZoom+.5;
      vec3 cs=texture2D(uSite,coverTop(su,uScrAsp,uSiteAsp)).rgb*uSiteExp;
      c+=uRed*exp(-max(sx,0.)/.16)*(1.-k)*(.18+.9*m)*.8;
      c=mix(c,cs+uRed*exp(-max(-sx,0.)/.06)*.5,k);
      c+=uRed*exp(-pow(sx/.012,2.))*2.6+vec3(1.,.75,.7)*exp(-pow(sx/.0022,2.))*2.2;
    }
    c+=uRed*uSpill*exp(-vUv.x/.25)*(.3+m);
    gl_FragColor=vec4(c,1.);}`,
  depthTest: false, depthWrite: false,
});
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), VID); quad.frustumCulled = false; S2.add(quad);
const VU = VID.uniforms;
function vidReset() {
  VU.uZoom.value = 1; VU.uPan.value.set(0, 0); VU.uExp.value = 1; VU.uSat.value = .6; VU.uCool.value = .6; VU.uPMode.value = 0; VU.uPOn.value = 0;
  VU.uPre.value = 1; VU.uSiteOn.value = 0; VU.uScan.value = -1; VU.uSiteZoom.value = 1; VU.uSpill.value = 0; VU.uTexAsp.value = 9 / 16;
}
async function vid(clip, tl) { VU.uTex.value = await tex(clipURL(clip, tl)); quad.material = VID; renderPass.scene = S2; renderPass.camera = cam2; }

// tela de CRT em tela cheia: SIGNAL NOT FOUND, desligar e o ponto que fica vermelho
const crtCanvas = document.createElement('canvas'); crtCanvas.width = 1080; crtCanvas.height = 1920;
const crtTex = new THREE.CanvasTexture(crtCanvas); crtTex.colorSpace = THREE.SRGBColorSpace;
const CRT = new THREE.ShaderMaterial({
  uniforms: { uMap: { value: crtTex }, uT: { value: 0 }, uNoise: { value: .1 }, uTear: { value: 0 }, uOff: { value: 0 }, uDot: { value: 0 }, uDotRed: { value: 0 }, uRed: { value: RED }, uAsp: { value: ASP }, uRoll: { value: 0 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `uniform sampler2D uMap;uniform float uT,uNoise,uTear,uOff,uDot,uDotRed,uAsp,uRoll;uniform vec3 uRed;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  vec2 cover(vec2 uv,float sa,float ta){vec2 p=uv-.5;if(ta<sa)p.y*=ta/sa;else p.x*=sa/ta;return p+.5;}
  void main(){
    vec2 p=vUv-.5;
    // desligar: achata na vertical, depois na horizontal
    float sy=mix(1.,.004,smoothstep(0.,.55,uOff)),sx=mix(1.,.0,smoothstep(.55,1.,uOff));
    vec2 q=p/vec2(max(sx,.0005),sy);
    vec2 uv=q+.5;
    vec2 b=uv-.5;b*=1.+dot(b,b)*.18;uv=b+.5; // curvatura do tubo
    float line=floor(uv.y*480.);
    uv.x+=(h(vec2(line,floor(uT*30.)))-.5)*uTear*.08*step(.7,h(vec2(floor(uv.y*24.),floor(uT*12.))));
    uv.x+=sin(uv.y*9.+uT*3.)*.002;
    vec3 c=vec3(0.);
    if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
      vec2 tu=cover(uv,uAsp,1080./1920.);
      c=vec3(texture2D(uMap,tu+vec2(.0025,0.)).r,texture2D(uMap,tu).g,texture2D(uMap,tu-vec2(.0025,0.)).b);
      float n=h(floor(uv*vec2(540.,960.))+floor(uT*30.)*7.13);
      c=mix(c,vec3(n)*.55,uNoise);
      c*=.82+.18*sin(uv.y*1920.*1.05);
      float roll=fract(uT*.35+uRoll);c*=1.+.22*exp(-pow((uv.y-roll)/.05,2.));
      c*=smoothstep(0.,.06,uv.x)*smoothstep(1.,.94,uv.x)*smoothstep(0.,.04,uv.y)*smoothstep(1.,.96,uv.y);
    }
    c*=1.+smoothstep(.2,.55,uOff)*6.*(1.-smoothstep(.85,1.,uOff));
    float r=length(p*vec2(uAsp,1.));
    vec3 dc=mix(vec3(1.,.95,.9),uRed*1.6,uDotRed);
    c+=dc*(exp(-r*r/.00004)*2.5+exp(-r*r/.0016)*.5)*uDot;
    gl_FragColor=vec4(c,1.);}`,
  depthTest: false, depthWrite: false,
});
function drawCRT(t) {
  const g = crtCanvas.getContext('2d'); g.fillStyle = '#05070a'; g.fillRect(0, 0, 1080, 1920);
  const gr = g.createRadialGradient(540, 960, 50, 540, 960, 1100); gr.addColorStop(0, 'rgba(40,60,80,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
  g.textAlign = 'center'; g.fillStyle = '#e8ecef';
  g.font = '500 104px JB'; g.fillText('SEM SINAL', 540, 990);
  g.font = '400 30px JB'; g.globalAlpha = .62;
  const dots = '.'.repeat(1 + (Math.floor(t * 2.84) % 3));
  g.fillText('BUSCANDO' + dots.padEnd(3, ' '), 540, 1110);
  g.globalAlpha = .45; g.fillText('CANAL 03  ·  SEM FONTE', 540, 640);
  g.fillText('0 RESULTADOS', 540, 1180); g.globalAlpha = 1;
  if (Math.floor(t * 2.84) % 2 === 0) { g.fillRect(540 + 300, 910, 50, 92); }
  g.font = '500 30px JB'; g.textAlign = 'left'; g.fillStyle = '#ff3b2c'; g.fillText('●  GRAVANDO', 90, 150); g.fillStyle = '#e8ecef';
  g.textAlign = 'right'; g.globalAlpha = .7; g.fillText(clock(t), 990, 150); g.textAlign = 'left'; g.fillText('CAM 07', 90, 1800); g.globalAlpha = 1;
  crtTex.needsUpdate = true;
}
function clock(t) { const s = 2 * 3600 + 47 * 60 + 9 + Math.floor(t); const hh = String(Math.floor(s / 3600)).padStart(2, '0'), mm = String(Math.floor(s / 60) % 60).padStart(2, '0'), ss = String(s % 60).padStart(2, '0'); return `${hh}:${mm}:${ss}`; }

// ------------------------------------------------------------- ambiente de luz pros metais
const pmrem = new THREE.PMREMGenerator(renderer);
const emis = (I, c = 0xffffff) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(I), side: THREE.DoubleSide });
function card(s, w, h, I, pos, c = 0xffffff) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), emis(I, c)); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); return m; }
async function envLogo() {
  const hdr = await new EXRLoader().loadAsync('assets/studio.exr');
  const s = new THREE.Scene();
  const g = new THREE.SphereGeometry(40, 64, 32), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 40; const k = y > -.04 ? 1 : .12; col.push(k, k, k); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.MeshBasicMaterial({ map: hdr, side: THREE.BackSide, vertexColors: true }); m.color.setScalar(.07); s.add(new THREE.Mesh(g, m));
  card(s, .5, 16, 4.5, [-10, 0, 3]); card(s, 14, .7, 2.4, [0, 10, 0]); card(s, 16, .25, 4, [0, 1.6, -10]);
  card(s, .45, 14, 5, [10, .5, -1], 0xff2010);           // régua vermelha: o pulso refletindo no metal
  card(s, 12, 1.2, .25, [0, -2, 10]);
  { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'); const gg = x.createLinearGradient(0, 0, 0, 256);
    gg.addColorStop(0, '#fff'); gg.addColorStop(.4, '#bbb'); gg.addColorStop(.7, '#444'); gg.addColorStop(1, '#0a0a0a'); x.fillStyle = gg; x.fillRect(0, 0, 4, 256);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const mm = new THREE.Mesh(new THREE.PlaneGeometry(22, 12), new THREE.MeshBasicMaterial({ map: tx, color: new THREE.Color(1.2, 1.2, 1.2), side: THREE.DoubleSide }));
    mm.position.set(0, 1.6, 11); mm.lookAt(0, 0, 0); s.add(mm); }
  return pmrem.fromScene(s, 0, .1, 100).texture;
}
function envRoom() { // sala escura com luz de telas
  const s = new THREE.Scene(); s.background = new THREE.Color(0x020304);
  card(s, 8, 6, .5, [0, 1, -9], 0x9fb4c8); card(s, .3, 10, 1.2, [-8, 2, 2]); card(s, .3, 10, .8, [8, 2, 2]); card(s, 10, .4, .6, [0, 8, 0]);
  return pmrem.fromScene(s, 0, .1, 100).texture;
}
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.5)'); gr.addColorStop(.6, 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t;
})();
function noiseTex(n = 256, seed = 3, blobs = 140, lo = .25, hi = .95) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); const r = rnd(seed);
  g.fillStyle = `rgb(${hi * 255},${hi * 255},${hi * 255})`; g.fillRect(0, 0, n, n);
  for (let i = 0; i < blobs; i++) { const x = r() * n, y = r() * n, rr = n * (.03 + r() * .12), v = Math.round(lo * 255 + r() * 40);
    const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(${v},${v},${v},.9)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(0, 0, n, n); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// cone de luz volumétrica (aditivo, some nas bordas e embaixo)
function beam(r0, r1, h, color, I) {
  const g = new THREE.CylinderGeometry(r0, r1, h, 48, 1, true); g.translate(0, -h / 2, 0);
  const m = new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(color).multiplyScalar(I) }, uH: { value: h }, uI: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN,vV;varying float vY;uniform float uH;void main(){vY=-position.y/uH;vec4 w=modelViewMatrix*vec4(position,1.);vV=normalize(-w.xyz);vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*w;}`,
    fragmentShader: `uniform vec3 uC;uniform float uI;varying vec3 vN,vV;varying float vY;void main(){float f=pow(abs(dot(vN,vV)),1.6);float a=f*(1.-vY)*smoothstep(0.,.08,vY)*uI;gl_FragColor=vec4(uC*a,1.);}` });
  return new THREE.Mesh(g, m);
}

// ------------------------------------------------------------- monitores de vigilância (3D)
const SW = new THREE.Scene(); SW.background = new THREE.Color(0x010203); SW.fog = new THREE.FogExp2(0x010203, .05);
const MON = [];
const FEEDS = ['c_barbearia', 'c_motos', 'c_esmeril', 'c_rua', 'c_solda', 'c_aereo', 'c_torres', 'c_calcada', 'c_farol'];
const MON_COLS = VERT ? 3 : 5, MON_ROWS = VERT ? 5 : 3, MW = 1.36, MH = 1.08, GX = 1.44, GY = 1.15;
const CRT3 = `uniform sampler2D uMap;uniform float uT,uLost,uSeed,uI;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec2 b=vUv-.5;b*=1.+dot(b,b)*.25;vec2 uv=b+.5;
    if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
    float tear=step(.86,h(vec2(floor(uv.y*18.),floor(uT*14.)+uSeed)))*uLost;
    uv.x+=(h(vec2(floor(uv.y*200.),floor(uT*30.)))-.5)*.06*tear;
    vec3 c=texture2D(uMap,uv).rgb;
    float n=h(floor(uv*vec2(240.,180.))+floor(uT*30.)*3.1+uSeed);
    float st=clamp(uLost*(1.-uLost)*4.,0.,1.)*.9+uLost*.12;
    c=mix(c,vec3(n),st);
    c*=.8+.2*sin(uv.y*540.);
    float roll=fract(uT*.3+uSeed*.17);c*=1.+.15*exp(-pow((uv.y-roll)/.06,2.));
    c*=smoothstep(0.,.08,uv.x)*smoothstep(1.,.92,uv.x)*smoothstep(0.,.08,uv.y)*smoothstep(1.,.92,uv.y);
    gl_FragColor=vec4(c*uI,1.);}`;
function buildWall() {
  SW.environment = envRoom();
  const house = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: .45, metalness: .2 });
  const r = rnd(7);
  const box = new THREE.BoxGeometry(MW, MH, 1.0); box.translate(0, 0, -.52);
  let k = 0;
  for (let j = 0; j < MON_ROWS; j++) for (let i = 0; i < MON_COLS; i++) {
    const x = (i - (MON_COLS - 1) / 2) * GX + (r() - .5) * .04, y = ((MON_ROWS - 1) / 2 - j) * GY + (r() - .5) * .03;
    const hm = new THREE.Mesh(box, house); hm.position.set(x, y, (r() - .5) * .1); SW.add(hm);
    const cv = document.createElement('canvas'); cv.width = 480; cv.height = 360;
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.ShaderMaterial({ uniforms: { uMap: { value: tx }, uT: { value: 0 }, uLost: { value: 0 }, uSeed: { value: r() * 50 }, uI: { value: 1.6 } },
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: CRT3 });
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(MW * .86, MH * .82), mat); sc.position.set(x, y, hm.position.z + .005); SW.add(sc);
    const center = (i === (MON_COLS - 1) / 2 && j === (MON_ROWS - 1) / 2);
    MON.push({ cv, tx, mat, feed: FEEDS[k % FEEDS.length], off: r() * 1.5, cam: String(k + 1).padStart(2, '0'), center, lostAt: 0, x, y });
    k++;
  }
  // ordem em que as câmeras perdem o sinal (colcheias, a do centro por último)
  const order = MON.filter(m => !m.center).sort(() => r() - .5);
  const t0 = 16.47, step = .703 / 2;
  order.forEach((m, i) => m.lostAt = t0 + Math.floor(i / 2) * step + (i % 2) * .09);
  MON.find(m => m.center).lostAt = 18.22;
  // luz das telas na mesa e no chão
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: .35, metalness: .4 }));
  fl.rotation.x = -Math.PI / 2; fl.position.y = -(MON_ROWS / 2) * GY - .1; SW.add(fl);
  const pl = new THREE.PointLight(0x9ab6c8, 6, 12, 2); pl.position.set(0, 0, 2.5); SW.add(pl);
}
async function frameWall(t, tq) {
  for (const m of MON) {
    const lost = clamp((t - m.lostAt) / .25);
    m.mat.uniforms.uT.value = t; m.mat.uniforms.uLost.value = lost;
    const g = m.cv.getContext('2d');
    if (lost < .5) {
      const fu = clipURL(m.feed, (tq - T.wall + m.off) % 2.9);
      const im = await img(fu);
      g.filter = 'grayscale(1) contrast(1.25) brightness(1.05)'; g.drawImage(im, 0, 0, 480, 360); g.filter = 'none';
      g.fillStyle = 'rgba(120,200,190,.08)'; g.fillRect(0, 0, 480, 360);
      g.font = '500 18px JB'; g.fillStyle = '#e8ecef'; g.fillText('CAM ' + m.cam, 22, 36);
      g.textAlign = 'right'; g.fillText(clock(t), 458, 340); g.textAlign = 'left';
      if (Math.floor(t * 1.42) % 2 === 0) { g.fillStyle = '#ff3b2c'; g.beginPath(); g.arc(440, 30, 6, 0, 7); g.fill(); }
    } else {
      g.fillStyle = '#04060a'; g.fillRect(0, 0, 480, 360);
      g.font = '500 30px JB'; g.textAlign = 'center'; g.fillStyle = '#d9dee3'; g.fillText('SEM SINAL', 240, 190);
      g.font = '400 14px JB'; g.globalAlpha = .5; g.fillText('CAM ' + m.cam, 240, 222); g.globalAlpha = 1; g.textAlign = 'left';
    }
    m.tx.needsUpdate = true;
  }
  // câmera: recua devagar, depois mergulha no monitor do centro
  const u = seg(t, T.wall, 18.15, x => 1 - Math.pow(1 - x, 2));
  const dWide = VERT ? 12.2 : 8.6, dNear = VERT ? 8.4 : 6.2;
  const pos = V3(lerp(-.9, -.25, u), lerp(-.55, -.15, u), lerp(dWide, dNear, u));
  const look = V3(lerp(-.2, 0, u), lerp(.2, 0, u), 0);
  const p2 = seg(t, 18.12, T.crt, ei);
  pos.lerp(V3(0, 0, VERT ? .78 : 1.0), p2); look.lerp(V3(0, 0, 0), p2);
  camera.fov = 35; camera.position.copy(pos); camera.lookAt(look); camera.rotation.z = lerp(-.025, 0, u); camera.updateProjectionMatrix();
  renderPass.scene = SW; renderPass.camera = camera;
}

// ------------------------------------------------------------- 2.0 · aparelhos de verdade com os sites funcionando
// Os quadros do iPhone e do MacBook (vídeos em fundo verde do Davi, sem o verde, cantos da tela medidos em cada quadro
// por aparelhos2.py) entram aqui, e o site é encaixado na tela no próprio render: homografia (perspectiva certa),
// cantos arredondados, ilha/entalhe e o reflexo do vidro. Assim a tela cheia "recua" até virar a tela do aparelho
// sem corte, e o mesmo shader faz os closes (o site num plano 3D com foco raso).
let DEVJ = {}, S2META = {};
const SD = new THREE.Scene();
const DEV = new THREE.ShaderMaterial({
  uniforms: {
    uDevA: { value: null }, uDevB: { value: null }, uMixF: { value: 0 }, uDevOn: { value: 1 }, uImg: { value: new THREE.Vector2(1, 1) },
    uLay: { value: new THREE.Vector3(1, 0, 0) }, uRes: { value: new THREE.Vector2(W, H) }, uH: { value: new THREE.Matrix3() }, uSite: { value: null },
    uSiteSz: { value: new THREE.Vector2(1170, 2532) }, uRad: { value: .12 }, uIsl: { value: 0 }, uRefl: { value: .3 }, uBase: { value: 0 }, uBg: { value: 1 },
    uGlow: { value: new THREE.Vector3(540, 1000, 800) }, uGlowI: { value: 1 }, uTap: { value: new THREE.Vector4(0, 0, 9, 0) }, uBlur: { value: 0 },
    uFocus: { value: new THREE.Vector2(.5, .5) }, uDir: { value: new THREE.Vector2(0, 1) }, uSiteI: { value: 1 }, uAlpha: { value: 0 }, uRed: { value: 0 },
  },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `uniform sampler2D uDevA,uDevB,uSite;uniform float uMixF,uDevOn,uRad,uIsl,uRefl,uBase,uBg,uGlowI,uBlur,uSiteI,uAlpha,uRed;
  uniform vec2 uImg,uRes,uSiteSz,uFocus,uDir;uniform vec3 uLay,uGlow;uniform mat3 uH;uniform vec4 uTap;varying vec2 vUv;
  float sdRB(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  void main(){
    vec2 P=vec2(vUv.x*uRes.x,(1.-vUv.y)*uRes.y);
    vec3 col=vec3(0.);float al=0.;
    if(uBg>.5){vec2 g=(P-uGlow.xy)/uGlow.z;float r=length(g*vec2(1.,.8));
      col=vec3(.0035,.004,.0055)+vec3(.040,.038,.042)*exp(-r*r*1.7)*uGlowI;
      col+=vec3(1.,.09,.045)*uRed*exp(-pow((P.y-uGlow.y-uGlow.z*.95)/(uRes.y*.004),2.))*.5*exp(-pow((P.x-uGlow.x)/(uRes.x*.6),2.));al=1.;}
    vec4 dv=vec4(0.);
    if(uDevOn>.5){vec2 ip=(P-uLay.yz)/uLay.x+uImg*.5;vec2 tu=vec2(ip.x/uImg.x,1.-ip.y/uImg.y);
      if(tu.x>0.&&tu.x<1.&&tu.y>0.&&tu.y<1.)dv=mix(texture2D(uDevA,tu),texture2D(uDevB,tu),uMixF);}
    col=mix(col,dv.rgb,dv.a);al=max(al,dv.a);
    vec3 h=uH*vec3(P,1.);vec2 s=h.xy/h.z;
    vec2 sp=(s-.5)*uSiteSz;
    float d=sdRB(sp,uSiteSz*.5,uRad*uSiteSz.x);
    float aa=max(fwidth(d),1e-3);float m=(1.-smoothstep(-aa,aa,d))*step(0.,h.z);
    if(m>0.){
      float lod=0.;if(uBlur>0.){float b=uBlur*abs(dot(s-uFocus,uDir));lod=clamp(log2(max(b*uSiteSz.x,1.)),0.,6.);}
      vec3 c=textureLod(uSite,vec2(s.x,1.-s.y),lod).rgb*uSiteI;
      if(uIsl>.5&&uIsl<1.5){vec2 q=(s-vec2(.5,.024))*uSiteSz;float di=sdRB(q,vec2(.105*uSiteSz.x,.0095*uSiteSz.y),.0095*uSiteSz.y);c*=mix(.015,1.,smoothstep(-1.5,1.5,di));}
      if(uIsl>1.5){vec2 q=(s-vec2(.5,0.))*uSiteSz;float di=sdRB(q,vec2(.055*uSiteSz.x,.03*uSiteSz.y),.012*uSiteSz.y);c*=mix(.015,1.,smoothstep(-1.5,1.5,di));}
      if(uTap.w>0.){float age=uTap.z;vec2 q=(s-uTap.xy)*uSiteSz/uSiteSz.x;float rr=length(q);
        float ring=exp(-pow((rr-(.03+age*.16))/.007,2.))*(1.-smoothstep(.05,.42,age));
        float fill=smoothstep(.05,.04,rr)*(1.-smoothstep(0.,.22,age))*.28;
        c=mix(c,vec3(1.),clamp(ring*.7+fill,0.,1.));}
      if(uDevOn>.5){float L=dot(dv.rgb,vec3(.2126,.7152,.0722));c+=vec3(max(L-uBase,0.))*uRefl;}
      col=mix(col,c,m);al=max(al,m);
    }
    gl_FragColor=vec4(col,uAlpha>.5?al:1.);}`,
  depthTest: false, depthWrite: false,
});
const devQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), DEV); devQuad.frustumCulled = false; SD.add(devQuad);
const DU = DEV.uniforms;
const rtDev = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });

// homografia do quadrado (u,v) → quadrilátero q (tl,tr,br,bl), em px
function sq2quad(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  let g = 0, h = 0;
  if (Math.abs(sx) > 1e-9 || Math.abs(sy) > 1e-9) { const den = dx1 * dy2 - dx2 * dy1; g = (sx * dy2 - dx2 * sy) / den; h = (dx1 * sy - sx * dy1) / den; }
  return new THREE.Matrix3().set(x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1);
}
const texMipC = new Map();
function texMip(url) {
  if (texMipC.has(url)) return texMipC.get(url);
  const p = loader.loadAsync(url).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t; });
  texMipC.set(url, p); while (texMipC.size > 8) { const [k, v] = texMipC.entries().next().value; texMipC.delete(k); v.then(t => t.dispose()); }
  return p;
}
const seqURL = (n, i) => `assets/sites2/${n}/${String(clamp(i, 0, S2META[n].n - 1)).padStart(3, '0')}.jpg`;
const seqIdx = (n, tq) => Math.floor((tq - S2META[n].t0) * 30 + 1e-4);

// aparelho no quadro: j = quadro (fracionário) do vídeo, s = escala, C = centro em px, kR = 0 tela "chapada" (retângulo) → 1 perspectiva real
async function devSet(dev, j, s, C, kR, res = [W, H]) {
  const J = DEVJ[dev], j0 = Math.floor(j), j1 = Math.min(j0 + 1, J.hi), f = j - j0;
  DU.uDevA.value = await tex(`assets/ap2/${dev}/${String(j0).padStart(3, '0')}.webp`);
  DU.uDevB.value = await tex(`assets/ap2/${dev}/${String(j1).padStart(3, '0')}.webp`);
  DU.uMixF.value = f; DU.uImg.value.set(J.w, J.h); DU.uLay.value.set(s, C[0], C[1]); DU.uRes.value.set(...res); DU.uDevOn.value = 1;
  const qa = J.f[j0].q, qb = J.f[j1].q;
  let q = qa.map((p, k) => [((p[0] + (qb[k][0] - p[0]) * f) - .5) * J.w * s + C[0], ((p[1] + (qb[k][1] - p[1]) * f) - .5) * J.h * s + C[1]]);
  if (kR < 1) {
    const xs = q.map(p => p[0]), ys = q.map(p => p[1]);
    const r = [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)], [Math.min(...xs), Math.max(...ys)]];
    q = q.map((p, k) => [lerp(r[k][0], p[0], kR), lerp(r[k][1], p[1], kR)]);
  }
  DU.uH.value.copy(sq2quad(q)).invert();
  DU.uRad.value = J.raio * lerp(.35, 1, kR); DU.uIsl.value = dev === 'iph' ? 1 : 2;
  const b = (J.f[j0].base || 0) / 255; DU.uBase.value = Math.pow(b, 2.2) + .004; DU.uRefl.value = dev === 'iph' ? .55 : .25;
  return q;
}
// escala e centro pra tela do aparelho cobrir o quadro inteiro (o mesmo enquadramento da tela cheia)
function devCover(dev, j) {
  const J = DEVJ[dev], q = J.f[Math.round(j)].q;
  const xs = q.map(p => (p[0] - .5) * J.w), ys = q.map(p => (p[1] - .5) * J.h);
  const sw = Math.max(...xs) - Math.min(...xs), sh = Math.max(...ys) - Math.min(...ys);
  if (dev === 'mac') { const s = W / sw * 1.002; return { s, C: [W / 2 - (Math.min(...xs) + Math.max(...xs)) / 2 * s, H * .47 - (Math.min(...ys) + Math.max(...ys)) / 2 * s] }; }
  const s = Math.max(W / sw, H / sh) * 1.005;
  const cx = W / 2 - (Math.min(...xs) + Math.max(...xs)) / 2 * s;
  const top = Math.min(...ys) * s;                 // topo da tela no topo do quadro (cabeçalho do site à vista)
  return { s, C: [cx, -top + (sh * s > H * 1.02 ? 0 : (H - sh * s) / 2)] };
}
// close: o site num plano 3D; a câmera olha pro ponto de foco (uv do site)
const ccam = new THREE.PerspectiveCamera(30, ASP, .01, 50);
function planeSet(asp, rx, ry, focus, dist, az, el) {
  const w = 1, h = 1 / asp;
  const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ'));
  const pt = (u, v) => new THREE.Vector3((u - .5) * w, -(v - .5) * h, 0).applyMatrix4(M);
  const F = pt(focus[0], focus[1]);
  const n = new THREE.Vector3(0, 0, 1).applyMatrix4(M).normalize();
  const dir = n.clone().applyAxisAngle(V3(0, 1, 0), az).applyAxisAngle(V3(1, 0, 0), el);
  ccam.position.copy(F).addScaledVector(dir, dist); ccam.lookAt(F); ccam.updateMatrixWorld(); ccam.updateProjectionMatrix();
  const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => { const p = pt(u, v).project(ccam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; });
  DU.uH.value.copy(sq2quad(q)).invert(); DU.uDevOn.value = 0; DU.uRes.value.set(W, H); DU.uIsl.value = 0;
}

// ------------------------------------------------------------- o salão: os três aparelhos acesos entre as fachadas apagadas
const SH = new THREE.Scene(); SH.background = new THREE.Color(0x000000); SH.fog = new THREE.FogExp2(0x000000, .085);
const HALL = {};
const rtHall = { katraka: new THREE.WebGLRenderTarget(736, 1504, { type: THREE.HalfFloatType }), andrade: new THREE.WebGLRenderTarget(1216, 904, { type: THREE.HalfFloatType }), pecai: new THREE.WebGLRenderTarget(736, 1504, { type: THREE.HalfFloatType }) };
function buildHall() {
  SH.environment = envRoom();
  const floor = new Reflector(new THREE.PlaneGeometry(60, 60), { textureWidth: W >> 1, textureHeight: H >> 1, color: 0x6a6a6a });
  floor.rotation.x = -Math.PI / 2; SH.add(floor);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, alphaMap: noiseTex(256, 11, 160, .35, .92), opacity: 1 }));
  wet.material.alphaMap.repeat.set(9, 9); wet.rotation.x = -Math.PI / 2; wet.position.y = .002; SH.add(wet);
  const bez = new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: .22, metalness: .85 });
  // [x, z, rotação, altura do plano, aspecto]
  const lay = VERT
    ? { andrade: [0, -1.5, 0, 1.75, 1216 / 904, .82], katraka: [-.8, .75, .3, 1.5, 736 / 1504, 0], pecai: [.8, .75, -.3, 1.5, 736 / 1504, 0] }
    : { andrade: [0, -1.2, 0, 1.9, 1216 / 904, .7], katraka: [-1.9, -.2, .3, 1.7, 736 / 1504, 0], pecai: [1.9, -.2, -.3, 1.7, 736 / 1504, 0] };
  for (const [n, [x, z, ry, hh, asp, ped]] of Object.entries(lay)) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; SH.add(g);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(hh * asp, hh), new THREE.MeshBasicMaterial({ map: rtHall[n].texture, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    p.position.y = hh / 2 + .02 + ped; g.add(p);
    if (ped) { const pd = new THREE.Mesh(new THREE.BoxGeometry(hh * asp * .78, ped, 1.0), bez); pd.position.set(0, ped / 2, -.12); g.add(pd);
      const rim = new THREE.Mesh(new THREE.PlaneGeometry(hh * asp * .78, .01), emis(.6, 0xffe8dc)); rim.position.set(0, ped - .006, .381); g.add(rim); }
    const bm = beam(.05, .8, 4.2 + ped, 0xffe8dc, .024); bm.position.set(0, 4.6 + ped, .45); g.add(bm);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), new THREE.MeshBasicMaterial({ map: glowTex, color: new THREE.Color(.32, .32, .36), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(0, .01, .35); g.add(glow);
    HALL[n] = { g, p, bm };
  }
  // as outras fachadas, apagadas, ao fundo: os negócios que ainda ninguém vê
  const r = rnd(21);
  for (let i = 0; i < 26; i++) {
    const h = 1.6 + r() * 1.6, w = .9 + r() * .5, x = (r() - .5) * 16, z = -3.2 - r() * 14;
    if (Math.abs(x) < 1.6 && z > -5.5) continue;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .12), bez); m.position.set(x, h / 2 + .1, z); m.rotation.y = (r() - .5) * .5; SH.add(m);
    const rim = new THREE.Mesh(new THREE.PlaneGeometry(w, .012), emis(.25 + r() * .3, 0x9fb0c0)); rim.position.set(0, h / 2 - .01, .065); m.add(rim);
  }
  // o caminho do sinal no chão: uma linha vermelha até cada aparelho
  const lineM = new THREE.MeshBasicMaterial({ color: RED.clone().multiplyScalar(3.2) });
  for (const n of ['katraka', 'andrade', 'pecai']) {
    const tg = HALL[n].g.position; const from = V3(0, .004, 9);
    const d = tg.clone().setY(.004).sub(from); const L = d.length();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.012, L), lineM); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(d.x, -d.z);
    m.position.copy(from).addScaledVector(d, .5); SH.add(m);
  }
}
// cada aparelho do salão é desenhado pelo mesmo shader numa textura (o último estado de cada site)
async function hallScreens() {
  const st = { katraka: ['iph', 44, 'katraka', S2META.katraka.n - 1], andrade: ['mac', 34, 'andrade', S2META.andrade.n - 1], pecai: ['iph', 44, 'pecai_msg', S2META.pecai_msg.n - 1] };
  for (const [n, [dev, j, seq, i]] of Object.entries(st)) {
    const rt = rtHall[n], J = DEVJ[dev];
    DU.uSite.value = await tex(seqURL(seq, i)); DU.uSiteSz.value.set(S2META[seq].w, S2META[seq].h);
    await devSet(dev, j, rt.width / J.w, [rt.width / 2, rt.height / 2], 1, [rt.width, rt.height]);
    DU.uBg.value = 0; DU.uAlpha.value = 1; DU.uTap.value.w = 0; DU.uBlur.value = 0; DU.uSiteI.value = .9;
    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(SD, cam2);
  }
  renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 1);
  DU.uBg.value = 1; DU.uAlpha.value = 0; DU.uRes.value.set(W, H); DU.uSiteI.value = 1;
}
async function frameHall(t) {
  await hallScreens();
  const u = seg(t, T.hall, T.logo, x => 1 - Math.pow(1 - x, 2.2));
  const a = VERT ? V3(0, 1.45, 5.0) : V3(0, 1.3, 4.2), b = VERT ? V3(0, 2.0, 9.4) : V3(0, 1.6, 7.4);
  const pos = a.lerp(b, u), look = V3(0, lerp(1.35, 1.1, u), -.5);
  pos.x += Math.sin(u * 2.2) * .25;
  camera.fov = 35; camera.position.copy(pos); camera.lookAt(look); camera.updateProjectionMatrix();
  for (const n of ['katraka', 'andrade', 'pecai']) HALL[n].bm.material.uniforms.uI.value = sm(T.hall, T.hall + .6, t);
  renderPass.scene = SH; renderPass.camera = camera;
}

// ------------------------------------------------------------- logo 3D (vetorizado do PNG original da marca)
const SL = new THREE.Scene(); SL.background = new THREE.Color(0x000000);
let LOGO, logoU, LOGO_W = 4.3, LOGO_MIR;
function logoGeos(J) {
  const S = 1 / J.h, cx = J.w / 2, cy = J.h / 2; LOGO_W = J.w * S;
  const out = {};
  for (const [name, curves] of Object.entries(J.parts)) {
    const sp = new THREE.ShapePath(); sp.userData = { style: { fillRule: 'nonzero' } };
    for (const c of curves) for (const s of c) {
      const X = v => (v - cx) * S, Y = v => -(v - cy) * S;
      if (s[0] === 'M') sp.moveTo(X(s[1]), Y(s[2])); else if (s[0] === 'L') sp.lineTo(X(s[1]), Y(s[2]));
      else sp.bezierCurveTo(X(s[1]), Y(s[2]), X(s[3]), Y(s[4]), X(s[5]), Y(s[6]));
    }
    const shapes = SVGLoader.createShapes(sp);
    const g = new THREE.ExtrudeGeometry(shapes, { depth: .2, bevelEnabled: true, bevelThickness: .03, bevelSize: .016, bevelSegments: 6, curveSegments: 26 });
    g.translate(0, 0, -.2); g.computeVertexNormals(); out[name] = g;
  }
  return out;
}
function patchLogo(mat, isDev, isUs, key = '') {
  mat.customProgramCacheKey = () => 'logo' + (+isDev) + (+isUs) + key;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uWave: logoU.wave, uBand: logoU.band, uOr: logoU.or, uIgn: logoU.ign, uOrC: { value: new THREE.Color(0xFF7038) } });
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = 'uniform float uWave,uBand,uOr,uIgn;uniform vec3 uOrC;varying vec3 vWP;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>\n float wv=smoothstep(uWave+.06,uWave-.06,vWP.x)*uOr; ${isDev ? 'diffuseColor.rgb=mix(diffuseColor.rgb,uOrC*1.05,wv);' : ''}${isUs ? 'diffuseColor.rgb=mix(diffuseColor.rgb,uOrC,max(uIgn,wv));' : ''}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n ${isDev || isUs ? 'metalnessFactor=mix(metalnessFactor,.35,wv);' : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n ${isDev || isUs ? 'roughnessFactor=mix(roughnessFactor,.28,wv);' : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n float band=exp(-pow((vWP.x-uWave)/.13,2.))*uBand; ${isDev ? 'totalEmissiveRadiance+=uOrC*.14*wv;' : ''} totalEmissiveRadiance+=vec3(1.,.96,.92)*band*.85; ${isUs ? 'totalEmissiveRadiance+=uOrC*uIgn*1.1;' : ''}`);
  };
}
function buildLogo(J, env) {
  SL.environment = env;
  logoU = { wave: { value: -9 }, band: { value: 0 }, or: { value: 0 }, ign: { value: 0 } };
  const geos = logoGeos(J);
  LOGO = new THREE.Group(); SL.add(LOGO);
  const mk = (g, dev, us) => { const m = new THREE.MeshStandardMaterial({ color: 0xf2f2f4, metalness: 1, roughness: .08 }); patchLogo(m, dev, us); return new THREE.Mesh(g, m); };
  LOGO.add(mk(geos.gu, false, false), mk(geos.dev, true, false), mk(geos.us, false, true));
  LOGO.position.y = .62;
  const floor = new Reflector(new THREE.PlaneGeometry(40, 40), { textureWidth: W >> 1, textureHeight: H >> 1, color: 0x505050 });
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0; SL.add(floor);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, alphaMap: noiseTex(256, 4, 120, .45, .9) }));
  wet.material.alphaMap.repeat.set(5, 5); wet.rotation.x = -Math.PI / 2; wet.position.y = .002; SL.add(wet);
  // o pulso vermelho chega pelo chão e para embaixo do logo
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(.012, 30), new THREE.MeshBasicMaterial({ color: RED.clone().multiplyScalar(3), transparent: true }));
  lm.rotation.x = -Math.PI / 2; lm.position.set(0, .004, 15.6); SL.add(lm); LOGO_MIR = lm;
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshBasicMaterial({ map: glowTex, color: new THREE.Color(.05, .05, .06), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  haze.position.set(0, 1, -4); SL.add(haze);
}
function frameLogo(t) {
  const hero = VERT ? (LOGO_W * 1.28 / 2) / (Math.tan(THREE.MathUtils.degToRad(15)) * ASP) : 7.2;
  camera.fov = 30;
  // macro deslizando rente às letras → recua até o plano herói
  const L0 = T.logo;
  const a = seg(t, L0, L0 + 1.46, x => x);
  const b = seg(t, L0 + 1.21, L0 + 2.66, eio);
  const macro = V3(lerp(-2.7, .9, a), lerp(.5, .72, a), lerp(1.75, 2.3, a)), mlook = V3(lerp(-1.3, 1.9, a), .62, 0);
  const heroP = V3(0, .9, hero), heroL = V3(0, .62, 0);
  const pos = macro.lerp(heroP, b), look = mlook.lerp(heroL, b);
  pos.z += (t - L0 - 2.66) > 0 ? -(t - L0 - 2.66) * .12 : 0;
  camera.position.copy(pos); camera.lookAt(look); camera.updateProjectionMatrix();
  logoU.or.value = 1;
  logoU.wave.value = lerp(-LOGO_W / 2 - .4, LOGO_W / 2 + .4, seg(t, L0 + .16, L0 + 1.51, x => x * x * (3 - 2 * x)));
  logoU.band.value = sm(L0 + .11, L0 + .31, t) * (1 - sm(L0 + 1.51, L0 + 1.71, t));
  logoU.ign.value = sm(T.ign, T.ign + .08, t) * (t > T.ign + .7026 ? (Math.floor((t - T.ign) / .7026) % 2 === 1 ? 1 : .15) : 1);
  LOGO_MIR.material.opacity = 1 - sm(T.tag - .5, T.tag + .3, t);   // o sinal chegou: a linha some e deixa a assinatura limpa
  renderPass.scene = SL; renderPass.camera = camera;
}

// ------------------------------------------------------------- texto (DOM por cima)
const ov = document.getElementById('ov');
const TXT = [];
function txt({ t0, t1, lines, cls = 'big', y = .5, size = 64, ls, color, fi = .45, fo = .35, stag = .08, align = 'center', x = null }) {
  const el = document.createElement('div'); el.className = 'tx ' + cls; el.style.fontSize = size * PX + 'px';
  if (ls != null) el.style.letterSpacing = ls + 'em';
  if (color) el.style.color = color;
  if (x != null) { el.style.textAlign = 'left'; el.style.left = x * W + 'px'; el.style.right = 'auto'; }
  const spans = lines.map(L => { const d = document.createElement('span'); d.className = 'ln'; const s = document.createElement('span'); s.innerHTML = L; d.appendChild(s); el.appendChild(d); return s; });
  ov.appendChild(el);
  const def = { el, spans, t0, t1, y, fi, fo, stag }; TXT.push(def); return def;
}
function updTxt(d, t) {
  const on = t >= d.t0 - .01 && t < d.t1;
  d.el.style.display = on ? 'block' : 'none'; if (!on) return;
  const hgt = d.el.offsetHeight; d.el.style.top = (d.y * H - hgt / 2) + 'px';
  d.spans.forEach((s, i) => {
    const a = seg(t, d.t0 + i * d.stag, d.t0 + i * d.stag + d.fi, eo), o = 1 - seg(t, d.t1 - d.fo, d.t1, x => x);
    s.style.opacity = a * o; s.style.transform = `translateY(${(1 - a) * .22}em)`; s.style.filter = `blur(${(1 - a) * 5 * PX}px)`;
  });
}
const LABS = [];
function lab({ t0, t1, text, y = .9, size = 24, bg = 0, bar = 1 }) {
  const el = document.createElement('div'); el.className = 'lab' + (bg ? ' bg' : ''); el.style.fontSize = size * PX + 'px';
  el.innerHTML = (bar ? '<b></b>' : '') + `<span>${text}</span>`; el.style.left = (VERT ? 72 : 120) * PX + 'px'; ov.appendChild(el);
  const d = { el, t0, t1, y }; LABS.push(d); return d;
}
function updLab(d, t) {
  const on = t >= d.t0 && t < d.t1; d.el.style.display = on ? 'block' : 'none'; if (!on) return;
  d.el.style.top = d.y * H + 'px';
  const a = seg(t, d.t0, d.t0 + .3, eo), o = 1 - seg(t, d.t1 - .2, d.t1, x => x);
  d.el.style.opacity = o; const bb = d.el.querySelector('b'); if (bb) bb.style.transform = `scaleX(${a})`;
  const sp = d.el.querySelector('span'); sp.style.opacity = seg(t, d.t0 + .1, d.t0 + .4, x => x);
}
function buildTexts() {
  const lb = LB ? (1 - (W / 2.39) / H) / 2 : 0, yB = VERT ? .74 : .76 - lb, yL = VERT ? .075 : .1 + lb;
  // ATO 1 · o mundo real
  txt({ t0: 2.2, t1: 5.75, lines: ['GuDev apresenta'], cls: 'mono', size: 30, y: .5, fi: 1.1, fo: .7 });
  txt({ t0: 6.15, t1: 8.66, lines: ['Milhares de negócios', 'fazem a cidade funcionar.'], size: 64, y: yB, stag: .35 });
  txt({ t0: 9.05, t1: 12.9, lines: ['Gente que abre cedo', 'e fecha tarde.'], size: 64, y: yB, stag: .45 });
  txt({ t0: 13.15, t1: 14.33, lines: ['Mas a cidade passa reto.'], size: 64, y: yB, fi: .3, fo: .2 });
  txt({ t0: 16.47, t1: 18.45, lines: ['Na internet,', 'ninguém encontra.'], size: 66, y: VERT ? .78 : .8 - lb, stag: .35 });
  lab({ t0: 8.85, t1: 10.08, text: 'Barbearia · 23:41', y: yL });
  lab({ t0: 10.26, t1: 11.5, text: 'Oficina · 23:44', y: yL });
  lab({ t0: 11.68, t1: 12.92, text: 'Serralheria · 23:46', y: yL });
  lab({ t0: 14.48, t1: 15.74, text: 'CAM 07 · Ao vivo', y: yL });
  // ATO 2 · o sinal
  txt({ t0: 22.05, t1: 25.45, lines: ['Todo grande negócio', 'merece ser visto.'], size: 72, y: VERT ? .74 : .76 - lb, stag: .7, fi: .55, fo: .4 });
  // ATO 3 · os sites (só Katraka, Andrade e Péçaí: trabalhos reais da GuDev)
  const S = [['01 — Katraka', 'Oficina de Fusca · Tatuapé', T.s1 + .3, T.w2 - .05, 'Um toque e o cliente já chama.'],
    ['02 — Andrade Ferro e Aço', 'Ferro e aço desde 1989', T.s2 + .3, T.w3 - .05, 'Do vergalhão à obra, numa rolagem.'],
    ['03 — Péçaí', 'Açaí no atacado', T.s3 + .3, T.hall - .05, 'O pedido chega pronto no WhatsApp.']];
  const C = [T.c1, T.c2, T.c3];
  S.forEach(([a, b, t0, t1, frase], i) => {
    lab({ t0, t1, text: a, y: yL, bg: 1, size: 26 });
    lab({ t0: t0 + .15, t1, text: b, y: yL + .036, bg: 1, size: 20, bar: 0 });
    txt({ t0: C[i] + .12, t1: t1 + .02, lines: [frase], cls: 'big box', size: 50, y: VERT ? .86 : .84 - lb, fi: .35, fo: .2 });
  });
  // ATO 4 · a assinatura
  txt({ t0: T.hall + .25, t1: T.logo - .1, lines: ['Seu negócio não precisa', 'ser mais um.'], size: 68, y: VERT ? .13 : .2 + lb, stag: .35, fi: .5, fo: .35 });
  txt({ t0: 43.87, t1: T.logo - .1, lines: ['Sua presença digital', 'também não.'], size: 68, y: VERT ? .245 : .36 + lb, stag: .35, fi: .5, fo: .35, color: '#ffffff' });
  txt({ t0: T.tag, t1: T.fin, lines: ['Criação de experiências digitais.'], cls: 'big lite', size: VERT ? 48 : 40, y: VERT ? .69 : .74, fi: .7, fo: .5 });
  txt({ t0: T.tag + .7, t1: T.fin, lines: ['@gudev.ofc  ·  (11) 96465-0141'], cls: 'mono', size: 28, y: VERT ? .79 : .86 - lb, fi: .7, fo: .5 });
}

// ------------------------------------------------------------- os três sites: mundo real → varredura → aparelho → close
// dev: aparelho; j: quadros do vídeo do aparelho (começo, fim); pose final (escala, centro); close: sequência, foco e movimento
const SITES = [
  { k: 'katraka', clip: 'farol_liga', off: 0, w: T.w1, s: T.s1, d: T.d1, c: T.c1, e: T.w2, dev: 'iph', seq: 'katraka', j: [44, 82], sc: [1.0, 1.05], cy: 1000,
    close: { seq: 'katraka_hero', anim: 1, f0: [.5, .52], f1: [.5, .64], d0: 2.95, d1: 2.5, ry: [.32, .18], rx: -.06, az: [.05, -.02], blur: .05 } },
  { k: 'andrade', clip: 'solda', off: .30, w: T.w2, s: T.s2, d: T.d2, c: T.c2, e: T.w3, dev: 'mac', seq: 'andrade', j: [33, 60], sc: [.84, .87], cy: 960,
    close: { seq: 'andrade', anim: 0, f0: [.64, .52], f1: [.7, .55], d0: 1.55, d1: 1.2, ry: [-.36, -.22], rx: .08, az: [0, 0], blur: .045 } },
  { k: 'pecai', clip: 'rua2', off: 0, w: T.w3, s: T.s3, d: T.d3, c: T.c3, e: T.hall, dev: 'iph', seq: 'pecai', j: [44, 6], sc: [1.0, 1.05], cy: 1000,
    close: { seq: 'pecai_msg', anim: 1, f0: [.5, .7], f1: [.5, .76], d0: 3.9, d1: 3.35, ry: [-.3, -.16], rx: -.06, az: [0, 0], blur: .05 } },
];
const STAP = [];   // toques da Péçaí (do meta da gravação)
function tapAt(t) {
  let best = null; for (const tp of STAP) if (t >= tp.t && t - tp.t < .5) best = tp;
  if (!best) { DU.uTap.value.w = 0; return; }
  DU.uTap.value.set(best.x, best.y, t - best.t, 1);
}
// pose do aparelho no tempo t (vale também pra varredura: antes de d fica na pose de "tela cheia")
async function devShot(S, t, tq) {
  DU.uSite.value = await tex(seqURL(S.seq, seqIdx(S.seq, tq))); DU.uSiteSz.value.set(S2META[S.seq].w, S2META[S.seq].h);
  DU.uBg.value = 1; DU.uAlpha.value = 0; DU.uBlur.value = 0; DU.uSiteI.value = 1; DU.uGlowI.value = 1;
  const uj = clamp((t - S.d) / (S.c - S.d)), j = lerp(S.j[0], S.j[1], uj);
  const cov = devCover(S.dev, S.j[0]);
  const p = seg(t, S.d, S.d + 1.15, x => 1 - Math.pow(1 - x, 3.2));
  const sF = lerp(S.sc[0], S.sc[1], uj), CF = [W / 2, S.cy * H / 1920];
  const s = Math.exp(lerp(Math.log(cov.s), Math.log(sF * W / 1080), p));
  const C = [lerp(cov.C[0], CF[0], p), lerp(cov.C[1], CF[1], p)];
  await devSet(S.dev, t < S.d ? S.j[0] : j, s, C, sm(S.d + .1, S.d + .9, t));
  DU.uGlow.value.set(C[0], C[1], DEVJ[S.dev].h * s * .55); DU.uRed.value = sm(S.d + .5, S.d + 1.2, t) * .0;
  S.k === 'pecai' ? tapAt(t) : (DU.uTap.value.w = 0);
}
async function closeShot(S, t, tq) {
  const c = S.close, u = seg(t, S.c, S.e, x => 1 - Math.pow(1 - x, 2));
  const seq = c.seq, i = c.anim ? seqIdx(seq, tq) : S2META[seq].n - 1;
  DU.uSite.value = await texMip(seqURL(seq, i)); DU.uSiteSz.value.set(S2META[seq].w, S2META[seq].h);
  const asp = S2META[seq].w / S2META[seq].h;
  const f = [lerp(c.f0[0], c.f1[0], u), lerp(c.f0[1], c.f1[1], u)];
  planeSet(asp, c.rx, lerp(c.ry[0], c.ry[1], u), f, lerp(c.d0, c.d1, u), lerp(c.az[0], c.az[1], u), 0);
  DU.uBg.value = 1; DU.uAlpha.value = 0; DU.uBlur.value = c.blur; DU.uFocus.value.set(f[0], f[1]); DU.uDir.value.set(0, 1);
  DU.uRad.value = 0; DU.uTap.value.w = 0; DU.uSiteI.value = 1; DU.uGlowI.value = 0; DU.uRed.value = 0;
}

// ------------------------------------------------------------- o quadro
const BLACK = new THREE.MeshBasicMaterial({ color: 0 });
function defaults(t) {
  F.uTM.value = 0; F.uExpo.value = 1; F.uFade.value = 0; F.uFlash.value = 0; F.uFlashC.value.setRGB(1, 1, 1); F.uVig.value = .5; F.uCA.value = .0018;
  F.uGrain.value = .05; F.uStreakI.value = .55; F.uStreakC.value.setRGB(.45, .6, 1); F.uShake.value.set(0, 0); F.uTime.value = t;
  bloom.strength = .45; bloom.radius = .6; bloom.threshold = .82; streak.thr = .75; vidReset(); F.uLift.value.setRGB(.004, .006, .010);
}
function cleanUI() { // aparelho e close: cor do site fiel (sem tone map, sem rastro, quase sem aberração)
  F.uTM.value = 0; F.uCA.value = .0006; F.uVig.value = .32; F.uGrain.value = .032; F.uStreakI.value = .12; streak.thr = .95;
  bloom.strength = .22; bloom.threshold = .97; bloom.radius = .5; F.uLift.value.setRGB(.002, .002, .003);
}
async function frame(t) {
  // o ffmpeg mistura os quadros 2k-1 e 2k (60 → 30 q/s): vídeo e cortes seguem o tempo do grupo
  const tq = Math.floor(t * 30 + .5 + 1e-4) / 30, tb = tq;
  defaults(t);
  if (tb < T.torres) {                                    // ATO 1 · o mundo real: escuro → a cidade surge
    await vid('abertura', tq); VU.uZoom.value = lerp(1.0, 1.09, seg(t, 0, T.torres, x => x));
    VU.uExp.value = Math.pow(sm(.5, 4.9, t), 1.6) * .95; VU.uSat.value = .5; VU.uCool.value = .8;
    F.uStreakI.value = .8;
  } else if (tb < T.barb) {                               // arranha-céus, travelling para cima
    await vid('torres', tq - T.torres); const u = seg(t, T.torres, T.barb, x => x);
    VU.uZoom.value = lerp(1.07, 1.0, u); VU.uPan.value.set(0, lerp(-.025, .02, u)); VU.uExp.value = 1.0; VU.uSat.value = .55; VU.uCool.value = .75;
    F.uStreakI.value = .9;
  } else if (tb < T.cam) {                                // os negócios de verdade, abertos, a cidade passa reto
    const sh = [['barbearia', T.barb, .3], ['farol', T.farol, -.3], ['esmeril', T.esm, .3], ['rua', T.rua, -.25]];
    let i = sh.length - 1; while (tb < sh[i][1]) i--;
    const [c, t0, dir] = sh[i], t1 = i < 3 ? sh[i + 1][1] : T.cam, u = seg(t, t0, t1, x => x);
    await vid(c, tq - t0); VU.uZoom.value = lerp(1.07, 1.0, u); VU.uPan.value.set(dir * .02 * (u - .5), 0);
    VU.uExp.value = c === 'esmeril' ? .85 : 1.05; VU.uSat.value = .62; VU.uCool.value = .55;
    if (c === 'esmeril') { streak.thr = .6; F.uStreakC.value.setRGB(1, .7, .45); }
  } else if (tb < T.wall) {                               // a câmera de vigilância
    await vid('camera', tq - T.cam); VU.uZoom.value = lerp(1.0, 1.08, seg(t, T.cam, T.wall, x => x));
    VU.uExp.value = 1.0; VU.uSat.value = .3; VU.uCool.value = .9; F.uStreakC.value.setRGB(1, .3, .2);
  } else if (tb < T.crt) {                                // parede de monitores perdendo o sinal
    await frameWall(t, tq); F.uTM.value = 1; F.uExpo.value = 1.15; bloom.strength = .55; bloom.threshold = .7;
  } else if (tb < T.pulse) {                              // SEM SINAL → a TV desliga → o ponto fica vermelho
    drawCRT(t); quad.material = CRT; renderPass.scene = S2; renderPass.camera = cam2;
    const C = CRT.uniforms; C.uT.value = t;
    const bts = [19.30, 19.99, 20.69];
    let kick = 0; for (const b of bts) if (t >= b) kick += Math.exp(-(t - b) * 10);
    C.uNoise.value = .1 + .5 * Math.exp(-(t - T.crt) * 6) + kick * .35; C.uTear.value = .25 + kick * 1.2;
    C.uOff.value = seg(t, 20.72, 21.12, x => x);
    C.uDot.value = sm(20.95, 21.12, t) * (1 - .6 * sm(21.2, 21.4, t)) + (t >= T.dot ? .6 + .6 * Math.exp(-(t - T.dot) * 5) + sm(21.55, T.pulse, t) * 1.5 : 0);
    C.uDotRed.value = sm(T.dot - .02, T.dot + .06, t);
    bloom.strength = .7; bloom.threshold = .6; F.uStreakI.value = 1.2; streak.thr = .5;
    if (t >= T.dot) F.uStreakC.value.setRGB(1, .2, .1);
  } else if (tb < T.pulse2) {                             // ATO 2 · o sinal vermelho atravessa a cidade
    await vid('pulso', tq - T.pulse); const u = clamp((t - T.pulse) / 1.75);
    VU.uZoom.value = lerp(1.04, 1.0, u); VU.uExp.value = 1.0; VU.uSat.value = .5; VU.uCool.value = .8;
    VU.uPMode.value = 1; VU.uPO.value.set(.5, .58); VU.uPSq.value = .42; VU.uPR.value = eo(u) * 1.35; VU.uPW.value = .012 + .03 * u; VU.uPOn.value = 1; VU.uPre.value = .5;
    F.uFlash.value = .55 * Math.exp(-(t - T.pulse) * 9); F.uFlashC.value.copy(RED);
    const k = Math.exp(-(t - T.pulse) * 7); F.uShake.value.set(Math.sin(t * 91) * .006 * k, Math.cos(t * 77) * .006 * k);
    bloom.strength = .6; bloom.threshold = .75; F.uStreakC.value.setRGB(1, .18, .08); F.uStreakI.value = .45; streak.thr = .9;
  } else if (tb < T.w1) {                                 // e corre pelas ruas
    await vid('pulso2', tq - T.pulse2); const u = clamp((t - T.pulse2) / (T.w1 - T.pulse2));
    VU.uZoom.value = lerp(1.0, 1.06, u); VU.uExp.value = 1.05; VU.uSat.value = .5; VU.uCool.value = .8;
    VU.uPMode.value = 2; VU.uPR.value = lerp(-.1, 1.25, eio(u)); VU.uPW.value = .012; VU.uPOn.value = 1; VU.uPre.value = .55;
    bloom.strength = .6; bloom.threshold = .75; F.uStreakC.value.setRGB(1, .18, .08); F.uStreakI.value = .45; streak.thr = .9;
  } else if (tb < T.hall) {                               // ATO 2→3 · cada negócio vira o site dele, funcionando
    let i = 2; while (tb < SITES[i].w) i--;
    const S = SITES[i];
    if (tb < S.d) {                                       // o mundo real acende, a varredura vermelha revela a tela
      await devShot(S, t, tq);
      renderer.setRenderTarget(rtDev); renderer.render(SD, cam2); renderer.setRenderTarget(null);
      await vid(S.clip, tq - S.w + S.off);
      VU.uSite.value = rtDev.texture; VU.uSiteAsp.value = ASP; VU.uSiteOn.value = 1; VU.uSiteExp.value = 1;
      VU.uScan.value = t < S.s ? lerp(-.25, -.02, seg(t, S.w, S.s, x => x)) : lerp(-.02, 1.03, seg(t, S.s, S.s + SCAN, eio));
      VU.uSpill.value = .35 * sm(S.w, S.s, t) * (t < S.s ? 1 : 0);
      const push = S.k === 'pecai' ? lerp(1.0, 1.32, seg(t, S.w, S.s + .1, ei)) : lerp(1.06, 1.0, seg(t, S.w, S.d, x => x));
      VU.uZoom.value = push; VU.uExp.value = S.clip === 'solda' ? 1.25 : 1.0; VU.uSat.value = .6; VU.uCool.value = .6;
      bloom.strength = .55; bloom.threshold = .78; F.uStreakC.value.setRGB(1, .25, .12); F.uStreakI.value = .9; streak.thr = .6;
      if (t >= S.s + SCAN - .05) cleanUI();
    } else if (tb < S.c) {                                // o aparelho: a tela recua e o site funciona no tempo
      await devShot(S, t, tq); renderPass.scene = SD; renderPass.camera = cam2;
      cleanUI();
    } else {                                              // close em perspectiva, foco raso
      await closeShot(S, t, tq); renderPass.scene = SD; renderPass.camera = cam2;
      cleanUI(); F.uVig.value = .5;
    }
  } else if (tb < T.logo) {                               // ATO 4 · os três acesos no salão escuro
    await frameHall(t); F.uTM.value = 1; F.uExpo.value = 1.0; bloom.strength = .3; bloom.threshold = .94;
    F.uStreakC.value.setRGB(1, .3, .2); F.uStreakI.value = .5; F.uCA.value = .001;
    F.uFade.value = sm(T.logo - .3, T.logo, t);
  } else if (tb < T.fin) {                                // a assinatura: o logo GuDev
    frameLogo(t); F.uTM.value = 1; F.uExpo.value = 1.25; bloom.strength = .5; bloom.threshold = .8;
    F.uStreakC.value.setRGB(1, .55, .35); F.uStreakI.value = .7; streak.thr = .8;
    F.uFlash.value = 1.1 * Math.exp(-(t - T.logo) * 4.5);
    F.uFade.value = sm(T.fin - .45, T.fin - .05, t);
  } else {
    quad.material = BLACK; renderPass.scene = S2; renderPass.camera = cam2; F.uLift.value.setRGB(0, 0, 0);
  }
  composer.render();
  TXT.forEach(d => updTxt(d, t)); LABS.forEach(d => updLab(d, t));
}

// ------------------------------------------------------------- montagem
async function init() {
  await Promise.all(['400 40px IT', '500 40px IT', '600 40px IT', '400 40px JB', '500 40px JB'].map(f => document.fonts.load(f)));
  META = await (await fetch('assets/clips/meta.json')).json();
  for (const n of ['katraka', 'katraka_hero', 'andrade', 'pecai', 'pecai_msg']) S2META[n] = await (await fetch(`assets/sites2/${n}/meta.json`)).json();
  STAP.push(...S2META.pecai.taps);
  for (const [d, hi] of [['iph', 87], ['mac', 63]]) { DEVJ[d] = await (await fetch(`assets/ap2/${d}/cantos.json`)).json(); DEVJ[d].hi = hi; }
  const J = await (await fetch('assets/logo-paths.json')).json();
  const envL = await envLogo();
  buildWall(); buildHall(); buildLogo(J, envL); buildTexts();
  for (const s of [SW, SH, SL, SD]) renderer.compile(s, camera);
}
let busy = Promise.resolve();
window.seek = t => (busy = busy.then(() => frame(t)));
window.ready = init().then(() => true).catch(e => { console.error('INIT', e.message, e.stack); throw e; });
