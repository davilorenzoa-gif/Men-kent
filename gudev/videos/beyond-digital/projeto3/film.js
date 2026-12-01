// GuDev · BEYOND DIGITAL 3.0 — GERADO por ferramentas/montar_film_v3.py (não editar aqui: editar ../projeto/film.js ou ferramentas/v3code.js).
// Evolução da 2.0 com trilha original (120 bpm). seek(t) monta o quadro do segundo t (0–34).
// ?w=1080&h=1920 (vertical, principal) ou ?w=1920&h=1080 (horizontal).
import * as THREE from 'three';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920), ASP = W / H, V = ASP < 1;
const BEAT = 60 / 96, BAR = BEAT * 4;            // 96 bpm: compasso de 2,5 s
const T = { a2: 5.0, a3: 12.5, a4: 27.5, a5: 42.5, end: 50 };
const URL_PORTF = 'gudev-sites.pages.dev', ARROBA = '@gudev.ofc';

// ---------------------------------------------------------------- util
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eio5 = t => t < .5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2;
const eo = t => 1 - Math.pow(1 - t, 3), eo5 = t => 1 - Math.pow(1 - t, 5), ei = t => t * t * t;
const seg = (t, a, b, f = eio) => f(clamp((t - a) / (b - a)));
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// trilha de câmera: chaves [t, [px,py,pz], [lx,ly,lz], fov?] com curva suave (Catmull-Rom) e tempo controlado por segmento
function camTrack(keys) {
  const P = new THREE.CatmullRomCurve3(keys.map(k => V3(...k[1])), false, 'centripetal');
  const L = new THREE.CatmullRomCurve3(keys.map(k => V3(...k[2])), false, 'centripetal');
  const n = keys.length - 1;
  return (t, out) => {
    let i = 0; while (i < n - 1 && t > keys[i + 1][0]) i++;
    const [t0] = keys[i], [t1, , , , f] = keys[i + 1];
    const u = (i + (f || eio)(clamp((t - t0) / (t1 - t0)))) / n;
    out.pos.copy(P.getPoint(u)); out.look.copy(L.getPoint(u));
    return out;
  };
}

// ---------------------------------------------------------------- render base
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const camera = new THREE.PerspectiveCamera(30, ASP, 0.03, 400);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
const renderPass = new RenderPass(new THREE.Scene(), camera);
const bokeh = new BokehPass(renderPass.scene, camera, { focus: 5, aperture: 0.002, maxblur: 0.008 });
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.6, 0.55, 0.92);
const Grade = {
  uniforms: { tDiffuse: { value: null }, uFade: { value: 0 }, uFlash: { value: 0 }, uFC: { value: new THREE.Vector3(1, 1, 1) }, uSt: { value: new THREE.Vector2(0, 0) }, uVig: { value: .42 }, uCA: { value: .0022 }, uAsp: { value: ASP } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uFade,uFlash,uVig,uCA,uAsp;uniform vec3 uFC;uniform vec2 uSt;varying vec2 vUv;
  void main(){vec2 d=vUv-.5;float r=length(d*vec2(min(uAsp,1.)/max(uAsp,1.)*1.,1.)*vec2(uAsp>1.?1.:1.,1.));
   vec3 c=vec3(texture2D(tDiffuse,vUv-d*uCA).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+d*uCA).b);
   c*=1.-uVig*smoothstep(.2,.78,length(d));
   c=mix(c,vec3(0.),uFade); c+=uFlash*uFC; float sd=(vUv.x-uSt.x)+(vUv.y-.5)*.42; c+=vec3(1.,.6,.3)*uSt.y*(exp(-sd*sd/.0008)+.12*exp(-sd*sd/.02)); gl_FragColor=vec4(c,1.);}`
};
const grade = new ShaderPass(Grade);
composer.addPass(renderPass); composer.addPass(bokeh); composer.addPass(bloom); composer.addPass(grade); composer.addPass(new OutputPass());
// objetos que não entram no passe de profundidade do desfoque (pontos, linhas, brilhos)
const NODEPTH = [];
{ const r0 = bokeh.render.bind(bokeh); bokeh.render = (...a) => { const v = NODEPTH.map(o => o.visible); NODEPTH.forEach(o => o.visible = false); r0(...a); NODEPTH.forEach((o, i) => o.visible = v[i]); }; }
const noDepth = o => (NODEPTH.push(o), o);

function useScene(s) { renderPass.scene = s; bokeh.scene = s; }
function setDOF(on, focus = 5, aperture = .002, maxblur = .008) {
  bokeh.enabled = on; if (!on) return;
  bokeh.uniforms.focus.value = focus; bokeh.uniforms.aperture.value = aperture; bokeh.uniforms.maxblur.value = maxblur;
}
// distância de câmera pra caber uma caixa w×h na tela
function fitDist(w, h, fov = camera.fov) { const tv = Math.tan(THREE.MathUtils.degToRad(fov) / 2); return Math.max(h / 2 / tv, w / 2 / (tv * ASP)); }

// textura de brilho redondo (pontos, bokeh, faíscas)
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(.6, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();

// ---------------------------------------------------------------- ambientes de luz (reflexo)
const pmrem = new THREE.PMREMGenerator(renderer);
const emis = (I, c = 0xffffff) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(I), side: THREE.DoubleSide });
function card(s, w, h, I, pos, look = [0, 0, 0]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), emis(I)); m.position.set(...pos); m.lookAt(V3(...look)); s.add(m); return m; }
function envVoid() { // escuro absoluto + um anel de luz no horizonte (a "linha de luz")
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.CylinderGeometry(10, 10, .24, 128, 1, true), emis(10)));
  for (const [y, h, I] of [[3.6, .1, 3.2], [-4.2, .14, 2.2], [6.8, .08, 1.6]]) { const rr = Math.sqrt(Math.max(1, 100 - y * y)); const m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, h, 128, 1, true), emis(I)); m.position.y = y; s.add(m); }
  card(s, 5, .7, 1.1, [0, 1.6, 9]);
  card(s, .3, 12, 2.6, [-9, 0, -2]); card(s, .3, 12, 1.5, [9, 0, 1.5]);
  return pmrem.fromScene(s, 0, .1, 100).texture;
}
let HDRI;
async function envStudio(hk = .22, top = 2.2, front = .4, soft = 0, orange = 0) { // HDRI de estúdio do Poly Haven (CC0) escurecido embaixo + réguas de luz
  const tex = HDRI || (HDRI = await new EXRLoader().loadAsync('assets/studio.exr'));
  const s = new THREE.Scene();
  const g = new THREE.SphereGeometry(40, 64, 32), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 40; const k = y > -.04 ? 1 : .16; col.push(k, k, k); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, vertexColors: true }); m.color.setScalar(hk);
  s.add(new THREE.Mesh(g, m));
  card(s, .5, 16, 5.5, [-10, 0, 3]); card(s, .4, 16, 3.6, [10, 0, -2]);
  card(s, 14, .8, top, [0, 10, 0]); card(s, 16, .25, 6, [0, 1.5, -10]); card(s, 12, 1.4, front, [0, -2, 10]);
  if (soft) card(s, 3.5, .12, 9, [-4, 3, 9]);
  if (soft) { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#fff'); g.addColorStop(.35, '#c8c8c8'); g.addColorStop(.62, '#6a6a6a'); g.addColorStop(1, '#141414'); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(22, 12), new THREE.MeshBasicMaterial({ map: tx, color: new THREE.Color(1, 1, 1).multiplyScalar(soft), side: THREE.DoubleSide }));
    m.position.set(0, 1.6, 11); m.lookAt(0, 0, 0); s.add(m); }
  if (orange) for (const [x, z, I] of [[-10.5, -3, orange], [10.5, 3.5, orange * .7]]) {   // réguas laranja (luz da marca)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .36, .1).multiplyScalar(I), side: THREE.DoubleSide }));
    m.position.set(x, 0, z); m.lookAt(0, 0, 0); s.add(m);
  }
  return pmrem.fromScene(s, 0, .1, 100).texture;
}

// ---------------------------------------------------------------- texto (DOM por cima do canvas)
const ov = document.getElementById('ov');
const PX = V ? W / 1080 : H / 1080;
const BLOCKS = [], TAGS = [];
function block(def) {
  const el = document.createElement('div'); el.className = 'blk'; def.words = [];
  for (const L of def.lines) {
    const ln = document.createElement('span'); ln.className = 'ln ' + L.c; ln.style.fontSize = (L.size * PX) + 'px';
    if (L.mt) ln.style.marginTop = (L.mt * PX) + 'px';
    if (L.ls != null) ln.style.letterSpacing = L.ls + 'em';
    L.w.forEach(([txt, tw], k) => {
      const w = document.createElement('span'); w.className = 'w'; const i = document.createElement('i'); i.textContent = txt;
      w.appendChild(i); ln.appendChild(w); if (k < L.w.length - 1) ln.appendChild(document.createTextNode(' '));
      def.words.push({ i, tw });
    });
    el.appendChild(ln);
  }
  ov.appendChild(el); def.el = el; BLOCKS.push(def); return def;
}
function updBlock(d, t) {
  const on = t >= d.t0 - .02 && t <= d.t1 + .02; d.el.style.display = on ? 'block' : 'none'; if (!on) return;
  const y = (typeof d.y === 'function' ? d.y(t) : d.y) * H;
  const q = d.cut ? 0 : sm(d.t1 - (d.out || .5), d.t1, t);
  const drift = (t - d.t0) * (d.drift ?? 5) * PX;
  d.el.style.top = y + 'px';
  d.el.style.transform = `translateY(calc(-50% - ${drift}px)) scale(${1 + q * .035})`;
  d.el.style.opacity = 1 - q;
  d.el.style.filter = q > 0 ? `blur(${q * 9 * PX}px)` : 'none';
  for (const w of d.words) {
    const p = clamp((t - w.tw) / (d.dur || .6)), e = eo5(p);
    w.i.style.transform = d.d3 ? `translateY(${(1 - e) * 70}%) rotateX(${(1 - e) * 78}deg)` : `translateY(${(1 - e) * 108}%)`;
    if (d.d3) w.i.style.transformOrigin = '50% 100%';
    w.i.style.opacity = clamp(p * 2.2);
    w.i.style.filter = p < 1 ? `blur(${(1 - e) * 7 * PX}px)` : 'none';
  }
}
function tag(def) {
  const el = document.createElement('div'); el.className = 'tag';
  el.innerHTML = `<div class="n"><span>${def.n}</span><b></b><span style="opacity:.7">03</span></div><div class="t">${def.title}</div><div class="d">${def.desc}</div>`;
  ov.appendChild(el); def.el = el; def.parts = [...el.children]; TAGS.push(def); return def;
}
function updTag(d, t) {
  const on = t >= d.t0 && t <= d.t1; d.el.style.display = on ? 'block' : 'none'; if (!on) return;
  const sc = PX; d.el.style.left = (V ? 76 : 96) * sc + 'px'; d.el.style.top = (V ? 210 : 86) * sc + 'px';
  d.el.style.transform = `scale(${sc})`; d.el.style.transformOrigin = 'left top';
  const q = sm(d.t1 - .35, d.t1, t);
  const a = [0, .12, .24].map(k => eo5(clamp((t - d.t0 - k) / .55)));
  d.parts.forEach((p, k) => { p.style.opacity = a[k] * (1 - q); p.style.transform = `translateY(${(1 - a[k]) * 26 - q * 10}px)`; p.style.filter = a[k] < 1 || q > 0 ? `blur(${(1 - a[k]) * 6 + q * 6}px)` : 'none'; });
  d.el.querySelector('b').style.transform = `scaleX(${a[0]})`;
}

// ---------------------------------------------------------------- materiais
const M = {};
function mats(envS) {
  M.chrome = new THREE.MeshStandardMaterial({ color: 0xf1f1f3, metalness: 1, roughness: .07 });
  M.titanium = new THREE.MeshStandardMaterial({ color: 0xb4b6bb, metalness: 1, roughness: .24 });
  M.alu = new THREE.MeshStandardMaterial({ color: 0xaeb0b4, metalness: 1, roughness: .4 });
  M.black = new THREE.MeshStandardMaterial({ color: 0x020203, metalness: 0, roughness: .2 });
  M.backGlass = new THREE.MeshStandardMaterial({ color: 0x18191c, metalness: .35, roughness: .32 });
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 0, roughness: .035, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, envMapIntensity: .25 });
  M.lens = new THREE.MeshStandardMaterial({ color: 0x050507, metalness: .6, roughness: .08 });
}

// ---------------------------------------------------------------- formas
function rrShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false); return s;
}
function rrGeo(w, h, r, segs = 10) {
  const g = new THREE.ShapeGeometry(rrShape(w, h, r), segs), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g;
}
function slab(w, h, r, d, bev = .012) {
  const g = new THREE.ExtrudeGeometry(rrShape(w, h, r), { depth: d - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 14 });
  g.translate(0, 0, -(d - 2 * bev) / 2); return g;
}
function screenTex() { const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }

// ---------------------------------------------------------------- telas gravadas dos sites (cache de imagens)
const IMG = new Map();
function loadImg(src) {
  if (IMG.has(src)) return IMG.get(src);
  const p = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  IMG.set(src, p); if (IMG.size > 60) IMG.delete(IMG.keys().next().value); return p;
}
async function setScreen(tex, site, f) {
  f = Math.round(clamp(f, 0, 180)); const src = `seq/${site}/${String(f).padStart(3, '0')}.jpg`;
  if (tex.userData.src === src) return; const im = await loadImg(src); tex.image = im; tex.needsUpdate = true; tex.userData.src = src;
}

// ================================================================= ATO 1 · THE VOID (0–5 s)
const S1 = new THREE.Scene(); S1.background = new THREE.Color(0x050505);
let mob, mobU, horizonLine, lineEnds = [];
function mobiusGeo(R = 1.2, w = .64, th = .15, NU = 1800, NV = 64, n = 3.4) {
  const P = [], UA = [], I = [];
  for (let i = 0; i < NU; i++) {
    const u = i / NU * Math.PI * 2, a = u / 2, cu = Math.cos(u), su = Math.sin(u), ca = Math.cos(a), sa = Math.sin(a);
    const e1 = [cu * ca, su * ca, sa], e2 = [-cu * sa, -su * sa, ca];
    for (let j = 0; j < NV; j++) {
      const v = j / NV * Math.PI * 2, cv = Math.cos(v), sv = Math.sin(v);
      const cx = Math.sign(cv) * Math.pow(Math.abs(cv), 2 / n) * w / 2, cy = Math.sign(sv) * Math.pow(Math.abs(sv), 2 / n) * th / 2;
      P.push(R * cu + e1[0] * cx + e2[0] * cy, R * su + e1[1] * cx + e2[1] * cy, e1[2] * cx + e2[2] * cy); UA.push(i / NU);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const s = i === NU - 1, a = i * NV + j, b = i * NV + (j + 1) % NV;
    const c = s ? (j + NV / 2) % NV : (i + 1) * NV + j, d = s ? (j + 1 + NV / 2) % NV : (i + 1) * NV + (j + 1) % NV;
    I.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('aU', new THREE.Float32BufferAttribute(UA, 1)); g.setIndex(I); g.computeVertexNormals();
  g.userData = { R, w, th, NU, NV, n }; return g;
}
function mobiusPoint(gd, u01, v01) { // ponto na superfície (espaço do objeto)
  const { R, w, th, n } = gd, u = u01 * Math.PI * 2, a = u / 2, cu = Math.cos(u), su = Math.sin(u), ca = Math.cos(a), sa = Math.sin(a);
  const v = v01 * Math.PI * 2, cv = Math.cos(v), sv = Math.sin(v);
  const cx = Math.sign(cv) * Math.pow(Math.abs(cv), 2 / n) * w / 2, cy = Math.sign(sv) * Math.pow(Math.abs(sv), 2 / n) * th / 2;
  return V3(R * cu + cu * ca * cx - cu * sa * cy, R * su + su * ca * cx - su * sa * cy, sa * cx + ca * cy);
}
function buildA1(envV) {
  S1.environment = envV;
  mobU = { dis: { value: -.1 }, edge: { value: 0 } };
  const mat = new THREE.MeshStandardMaterial({ color: 0xf3f3f5, metalness: 1, roughness: .055 });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uDis = mobU.dis; sh.uniforms.uEdge = mobU.edge;
    sh.vertexShader = 'attribute float aU;varying float vU;varying vec3 vP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=aU;vP=position;');
    sh.fragmentShader = 'uniform float uDis,uEdge;varying float vU;varying vec3 vP;\nfloat hsh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453);}\n' +
      sh.fragmentShader.replace('void main() {', 'void main() {\n float nz=hsh(floor(vP*90.))*.035; if(vU<uDis+nz) discard;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.,.97,.93)*uEdge*(1.-smoothstep(0.,.03,vU-uDis-nz));');
  };
  mob = new THREE.Mesh(mobiusGeo(), mat); S1.add(mob);
  // a linha de luz (é o mesmo anel do reflexo, visto atrás do objeto)
  horizonLine = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(6) }));
  horizonLine.position.set(0, -.05, -4.5); S1.add(horizonLine);
  for (const s of [-1, 1]) { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(1, 1, 1).multiplyScalar(5), blending: THREE.AdditiveBlending, depthWrite: false })); g.userData.s = s; S1.add(noDepth(g)); lineEnds.push(g); }
}
const mobRot = t => new THREE.Euler(-1.02 + .06 * Math.sin(t * .5), .18 * Math.sin(t * .37 + .6), .34 * t + .9);
const D1 = fitDist(3.35, 3.35) * (V ? 1.02 : 1.42), LK1 = V ? -.62 : -.7;
const camA1 = camTrack([
  [0, [1.05, .28, 1.65], [.98, .02, -.05]],
  [2.2, [.9, .55, 3.4], [.55, -.05, 0], , eio],
  [5.0, [.2, D1 * .16, D1], [0, LK1, 0], , x => x * (2 - x)],
]);
const CAM = { pos: V3(0, 0, 0), look: V3(0, 0, 0) };
function frameA1(t) {
  useScene(S1); parts.visible = false;
  camA1(t, CAM); camera.position.copy(CAM.pos); camera.lookAt(CAM.look);
  mob.rotation.copy(mobRot(t)); mob.updateMatrixWorld();
  const lineIn = eo(clamp((t - .9) / 1.2));
  horizonLine.scale.set(22 * lineIn + .001, .012 + .004 * (1 - lineIn), 1);
  horizonLine.material.color.setScalar(6 * sm(.85, 1.1, t));
  lineEnds.forEach(g => { g.position.set(g.userData.s * 11 * lineIn, -.05, -4.5); const k = sm(.9, 1.05, t) * (1 - sm(1.9, 2.4, t)); g.scale.setScalar(.7 * k + .001); });
  S1.environmentIntensity = 1.05 * sm(1.15, 2.6, t);
  S1.environmentRotation.set(lerp(.62, -.34, seg(t, 1.2, 5.2, x => x)), 0, 0);
  mobU.dis.value = -.1; mobU.edge.value = 0; mob.visible = true;
  const f = camera.position.distanceTo(V3(.98, .02, -.05).lerp(V3(0, 0, .4), seg(t, 0, 5)));
  setDOF(true, f * .98, .0042 * (1 - .55 * seg(t, 0, 5)), .0075);
  bloom.strength = .75; bloom.radius = .6; bloom.threshold = .9;
  grade.uniforms.uFade.value = 1 - sm(.75, 1.0, t);
}

// ================================================================= ATO 2 · THE AWAKENING (5–12,5 s)
const S2 = new THREE.Scene(); S2.background = new THREE.Color(0x050505);
const LW = 1.8, LH = 3.9;                    // camada = proporção da tela do celular (390×844)
const LZ = [3, 1.6, .2, -1.2, -2.6, -4.0, -5.4, -13.4];
const panes = [];
let parts, partPos, partAlpha, partSize, P2 = [], lines2, lines2U, screen2, screen2U, mobA2;
function prims(k) {
  const P = [{ t: 'rr', x: 0, y: 0, w: LW, h: LH, r: .2 }]; const add = o => P.push(o);
  const L = (x0, y0, x1, y1) => add({ t: 'ln', x0, y0, x1, y1 }), R = (x, y, w, h, r = .06) => add({ t: 'rr', x, y, w, h, r }), C = (x, y, r) => add({ t: 'ci', x, y, r });
  switch (k) {
    case 0: L(-.72, 1.62, -.3, 1.62); R(.55, 1.62, .4, .15, .075); R(0, .72, 1.5, 1.28, .09); L(-.72, -.14, .58, -.14); L(-.72, -.34, .22, -.34);
      L(-.72, -.6, .66, -.6); L(-.72, -.72, .44, -.72); R(0, -1.14, 1.5, .3, .15); R(-.4, -1.6, .7, .34); R(.4, -1.6, .7, .34); break;
    case 1: for (const y of [1.05, .12, -.81]) for (const x of [-.4, .4]) { R(x, y, .7, .7, .07); L(x - .33, y - .47, x + .1, y - .47); } L(-.72, 1.66, .1, 1.66); break;
    case 2: C(0, 1.0, .48); C(0, 1.0, .3); L(-.6, .26, .6, .26); L(-.42, .08, .42, .08); R(0, -.36, 1.1, .28, .14); L(-.72, -.85, .72, -.85); L(-.72, -1.02, .5, -1.02); L(-.72, -1.19, .64, -1.19); R(0, -1.62, 1.5, .3, .15); break;
    case 3: for (let r = 0; r < 6; r++) { const y = 1.45 - r * .56; C(-.58, y, .12); L(-.36, y + .06, .6, y + .06); L(-.36, y - .07, .3, y - .07); } break;
    case 4: { const b = [[-1, .48, 1.4], [1, .36, .95], [-1, .62, .4], [1, .3, -.2], [-1, .42, -.72], [1, .55, -1.3]]; for (const [s, wd, y] of b) R(s * (.72 - wd * .5 * 1.45) * 1, y, wd * 1.45, .3, .1); R(-.14, -1.68, 1.25, .24, .12); C(.66, -1.68, .13); } break;
    case 5: L(-.72, -.2, -.72, 1.4); L(-.72, -.2, .72, -.2); { let px = -.72, py = .02; for (const [x, y] of [[-.45, .32], [-.2, .2], [.05, .6], [.3, .5], [.5, 1.0], [.72, 1.22]]) { L(px, py, x, y); px = x; py = y; } }
      for (let i = 0; i < 6; i++) R(-.6 + i * .24, -1.05 + .0, .14, .5 + i * .07, .03); L(-.72, -1.62, .72, -1.62); break;
    case 6: L(-.72, 1.55, .3, 1.55); for (let i = 0; i < 4; i++) { L(-.72, 1.06 - i * .58, -.4, 1.06 - i * .58); R(0, .86 - i * .58, 1.5, .26, .06); } R(0, -1.55, 1.5, .32, .16); break;
  }
  return P;
}
function outline(p, s = .028) {
  let poly = [], closed = true;
  if (p.t === 'ln') { poly = [[p.x0, p.y0], [p.x1, p.y1]]; closed = false; }
  else if (p.t === 'ci') { for (let i = 0; i < 64; i++) poly.push([p.x + p.r * Math.cos(i / 64 * Math.PI * 2 + Math.PI / 2), p.y + p.r * Math.sin(i / 64 * Math.PI * 2 + Math.PI / 2)]); }
  else { const pts = rrShape(p.w, p.h, Math.min(p.r, p.h / 2 - .001, p.w / 2 - .001)).getPoints(10); poly = pts.map(v => [v.x + p.x, v.y + p.y]); }
  const P = closed ? poly.concat([poly[0]]) : poly; const d = [0];
  for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const Lt = d[d.length - 1], n = Math.max(2, Math.round(Lt / s)), out = [];
  for (let k = 0; k < (closed ? n : n + 1); k++) { const x = k / n * Lt; let i = 1; while (i < d.length - 1 && d[i] < x) i++; const u = (x - d[i - 1]) / (d[i] - d[i - 1] || 1); out.push([lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)]); }
  return { pts: out, closed };
}
const D2 = V ? 15.5 : 10.5;
const camA2 = camTrack([
  [5.0, [.2, D1 * .16, D1], [0, LK1, 0]],
  [6.4, [1.8, 1.4, D1 + 2.5], [0, -.3, -1.2], , x => x],
  [8.6, [D2 * .36, D2 * .15, D2 * .88], [0, 0, -1.6], , x => x],
  [10.0, [1.2, .5, 13.2], [0, 0, -5], , x => x],
]);
let A2END;                                 // posição final da câmera (tela enche o quadro)
function flyZ(t) { const d = fitDist(LW * 1.04, LH * 1.04); A2END = d; const u = clamp((t - 10) / 2.42); const f = 1 - Math.pow(1 - u, 3.4); return lerp(13.2, LZ[7] + d * 1.02, f) - (t > 12.42 ? (t - 12.42) * .4 : 0); }
const EVENTS = { passes: [] };
function buildA2() {
  const r = rnd(7);
  // alvos: contornos das 8 camadas
  const targets = [], segs = [];   // segs: pares de índices de partícula
  for (let k = 0; k < 8; k++) {
    const pr = k < 7 ? prims(k) : prims(7).slice(0, 1);
    pr.forEach((p, pi) => {
      const o = outline(p); const base = targets.length;
      const rank = k === 7 ? 4.2 : Math.abs(k - 3) + (pi === 0 ? 0 : .55);
      o.pts.forEach(([x, y], q) => targets.push({ x, y, z: LZ[k], k, rank, frame: pi === 0, q: q / o.pts.length }));
      const n = o.pts.length; for (let q = 0; q < n - 1 + (o.closed ? 1 : 0); q++) segs.push([base + q, base + (q + 1) % n]);
    });
  }
  // partículas: uma por alvo + poeira
  const NT = targets.length, ND = 5200, N = NT + ND;
  const gd = mobA2.geometry.userData;
  for (let i = 0; i < N; i++) {
    const u = r(), v = r(), tg = i < NT ? targets[i] : null;
    const tr = T.a2 + .05 + u * 1.45;                       // quando sai do anel (dissolve corre pelo anel)
    const nrm = V3(r() - .5, r() - .5, r() - .5).normalize();
    const ts = tg ? 5.85 + tg.rank * .3 + tg.q * .3 + r() * .3 : 99;
    const D = tg ? 1.0 + r() * .45 : 0;
    P2.push({ u, v, tr, nrm, sp: .35 + r() * .9, ts, D, tg, ctrl: V3((r() - .5) * 3, (r() - .5) * 3, (r() - .5) * 2), size: tg ? (tg.frame ? 1.0 : .82) * (.8 + r() * .5) : .35 + r() * 1.1, tw: r() * 6.28, local: mobiusPoint(gd, u, v) });
  }
  const g = new THREE.BufferGeometry();
  partPos = new Float32Array(N * 3); partAlpha = new Float32Array(N); partSize = new Float32Array(N);
  g.setAttribute('position', new THREE.BufferAttribute(partPos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(partAlpha, 1)); g.setAttribute('aS', new THREE.BufferAttribute(partSize, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uPx: { value: H * .03 }, uMap: { value: glowTex } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aA,aS;uniform float uPx;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float ps=aS*uPx/(-mv.z);gl_PointSize=clamp(ps,1.5,56.);vA=aA*clamp(2.5/max(ps,1.),.1,1.)*min(1.,ps/1.5);}`,
    fragmentShader: `uniform sampler2D uMap;varying float vA;void main(){float a=texture2D(uMap,gl_PointCoord).a;gl_FragColor=vec4(vec3(.93,.95,1.)*2.2*a*vA,1.);}`
  });
  parts = noDepth(new THREE.Points(g, m)); parts.frustumCulled = false; S2.add(parts);
  // linhas: contornos (aparecem quando as duas pontas chegam) + arestas entre camadas (desenhadas)
  const LP = [], LA = [];
  const arr = i => P2[i].ts + P2[i].D;
  for (const [a, b] of segs) { const A = targets[a], B = targets[b]; LP.push(A.x, A.y, A.z, B.x, B.y, B.z); const t0 = Math.max(arr(a), arr(b)) + .04; LA.push(t0, t0); }
  const corners = [[-LW / 2, -LH / 2], [LW / 2, -LH / 2], [LW / 2, LH / 2], [-LW / 2, LH / 2]];
  for (let k = 0; k < 7; k++) for (const [cx, cy] of corners) {
    const z0 = LZ[k], z1 = LZ[k + 1], t0 = 8.1 + Math.abs(k - 3) * .32 + (k === 6 ? .9 : 0), n = 14;
    for (let s = 0; s < n; s++) { LP.push(cx, cy, lerp(z0, z1, s / n), cx, cy, lerp(z0, z1, (s + 1) / n)); const ta = t0 + s / n * (k === 6 ? 1.1 : .45); LA.push(ta, ta + .03); }
  }
  // fios finos ligando pontos próximos de camadas vizinhas (a "rede")
  for (let s = 0; s < 420; s++) {
    const a = Math.floor(r() * NT), A = targets[a]; if (A.k >= 6) continue;
    let best = -1, bd = 1e9; for (let tries = 0; tries < 40; tries++) { const b = Math.floor(r() * NT), B = targets[b]; if (B.k !== A.k + 1) continue; const dd = Math.hypot(A.x - B.x, A.y - B.y); if (dd < bd) { bd = dd; best = b; } }
    if (best < 0 || bd > .5) continue; const B = targets[best]; LP.push(A.x, A.y, A.z, B.x, B.y, B.z); const t0 = Math.max(arr(a), arr(best)) + .3; LA.push(t0, t0); LA[LA.length - 1] = -t0; LA[LA.length - 2] = -t0;
  }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3)); lg.setAttribute('aT', new THREE.Float32BufferAttribute(LA, 1));
  lines2U = { uT: { value: 0 }, uK: { value: 1 } };
  lines2 = noDepth(new THREE.LineSegments(lg, new THREE.ShaderMaterial({
    uniforms: lines2U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aT;uniform float uT;varying float vA;varying float vF;void main(){float t0=abs(aT);vA=smoothstep(t0,t0+.35,uT)*(aT<0.?.32:1.);vec4 mv=modelViewMatrix*vec4(position,1.);vF=clamp(1.-(-mv.z-1.)/45.,.35,1.)*smoothstep(.2,1.6,-mv.z);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float uK;varying float vA;varying float vF;void main(){gl_FragColor=vec4(vec3(.82,.86,.95)*1.15*vA*vF*uK,1.);}`
  }))); lines2.frustumCulled = false; S2.add(lines2);
  // cada camada é uma lâmina de vidro quase invisível (aparece quando o contorno fecha)
  for (let k = 0; k < 7; k++) {
    const p = noDepth(new THREE.Mesh(rrGeo(LW, LH, .2), new THREE.ShaderMaterial({
      uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `varying vec2 vUv;varying float vD;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform float uA;varying vec2 vUv;varying float vD;void main(){float g=.55*smoothstep(.8,4.5,vD)*(.022+.05*pow(1.-vUv.y,2.)+.03*smoothstep(.35,.0,abs(vUv.x-vUv.y*.4-.2)));gl_FragColor=vec4(vec3(.78,.83,.95)*g*uA,1.);}`
    }))); p.position.z = LZ[k]; S2.add(p); panes.push(p);
  }
  // a última camada vira a tela real do site (a ideia vira experiência)
  screen2U = { uP: { value: 0 }, uMap: { value: screenTex() } };
  screen2 = new THREE.Mesh(rrGeo(LW, LH, .2), new THREE.ShaderMaterial({
    uniforms: screen2U, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uP;uniform sampler2D uMap;varying vec2 vUv;void main(){vec3 c=texture2D(uMap,vUv).rgb;float y=1.-vUv.y;float e=uP*1.12-.06;float m=smoothstep(e+.02,e-.02,y);float edge=exp(-pow((y-e)/.012,2.))*step(.0,uP)*(1.-step(1.,uP));
      gl_FragColor=vec4(c*.86*m+vec3(1.)*edge*1.6,max(m,edge));}`
  }));
  screen2.position.z = LZ[7] + .002; S2.add(screen2);
  // pontos de passagem da câmera pelas camadas (pro som)
  for (let k = 0; k < 7; k++) { let tt = 10; while (tt < 12.5 && flyZ(tt) > LZ[k]) tt += .002; EVENTS.passes.push(+tt.toFixed(3)); }
}
const tmpV = V3(0, 0, 0), tmpV2 = V3(0, 0, 0);
function frameA2(t) {
  if (t < 6.6) { useScene(S1); } else useScene(S2); parts.visible = true;
  // câmera: órbita até o eixo, depois mergulho pelas camadas
  if (t < 10) { camA2(t, CAM); camera.position.copy(CAM.pos); camera.lookAt(CAM.look); }
  else { const z = flyZ(t), u = sm(10, 11.2, t); camera.position.set(lerp(1.2, 0, u), lerp(.5, 0, u), z); camera.lookAt(0, 0, z - 10); }
  // dissolve do Möbius (ainda na cena 1)
  mob.rotation.copy(mobRot(t)); mob.updateMatrixWorld();
  const dis = clamp((t - T.a2 - .05) / 1.45); mobU.dis.value = dis < 1 ? lerp(-.04, 1.05, dis) : 2; mobU.edge.value = 4.5 * (dis > 0 && dis < 1 ? 1 : 0);
  S1.environmentRotation.set(lerp(-.34, -.6, seg(t, 5, 7, x => x)), 0, 0); S1.environmentIntensity = 1.05;
  horizonLine.material.color.setScalar(6 * (1 - sm(5.2, 6.4, t))); lineEnds.forEach(g => g.scale.setScalar(.001));
  // partículas (vivem nas duas cenas: copiamos pra S1 enquanto o anel some)
  if (parts.parent !== (t < 6.6 ? S1 : S2)) { (t < 6.6 ? S1 : S2).add(parts); }
  if (lines2.parent !== S2) S2.add(lines2);
  const mw = mob.matrixWorld;
  for (let i = 0; i < P2.length; i++) {
    const p = P2[i];
    if (t < p.tr) { partAlpha[i] = 0; partSize[i] = 0; partPos[i * 3] = partPos[i * 3 + 1] = partPos[i * 3 + 2] = 0; continue; }
    const tau = t - p.tr;
    // posição de soltura (no anel, no instante em que soltou) + deriva amortecida
    const rel = mobRot(p.tr); const m4 = new THREE.Matrix4().makeRotationFromEuler(rel);
    tmpV.copy(p.local).applyMatrix4(m4);
    const k = 1.1, drift = (1 - Math.exp(-k * tau)) / k;
    tmpV.addScaledVector(tmpV.clone().normalize(), drift * p.sp * .9).addScaledVector(p.nrm, drift * p.sp * .7);
    tmpV.y += Math.sin(tau * .7 + p.tw) * .08 * Math.min(tau, 1);
    if (p.tg && t > p.ts) {
      const s = clamp((t - p.ts) / p.D), e = eio(s);
      const tgt = tmpV2.set(p.tg.x, p.tg.y, p.tg.z);
      // curva: começa onde está, passa por um ponto de controle, chega no alvo
      const c = p.ctrl.clone().add(tgt.clone().lerp(tmpV, .5));
      const b = tmpV.clone().multiplyScalar((1 - s) * (1 - s)).addScaledVector(c, 2 * (1 - s) * s).addScaledVector(tgt, s * s);
      tmpV.lerp(b, e);
    }
    partPos[i * 3] = tmpV.x; partPos[i * 3 + 1] = tmpV.y; partPos[i * 3 + 2] = tmpV.z;
    const born = sm(0, .25, tau), tw = .75 + .25 * Math.sin(t * 3 + p.tw);
    partAlpha[i] = born * tw * (p.tg ? (t > p.ts + p.D ? .95 : .8) : .45 * (1 - .5 * sm(9.5, 12, t)));
    partSize[i] = p.size * (1 + 1.4 * (1 - born));
  }
  parts.geometry.attributes.position.needsUpdate = true; parts.geometry.attributes.aA.needsUpdate = true; parts.geometry.attributes.aS.needsUpdate = true;
  lines2U.uT.value = t; lines2U.uK.value = (1 - .4 * sm(9.9, 10.5, t)) * (1 - .35 * sm(11.6, 12.5, t));
  screen2U.uP.value = seg(t, 10.7, 12.0, x => x * (2 - x));
  // continua o desfoque e o brilho do ato 1 e passa aos poucos pros do ato 2 (sem salto no corte de cena)
  if (t < 6.6) setDOF(true, camera.position.distanceTo(V3(0, 0, .4)) * .98, .0019 * (1 - sm(5.2, 6.4, t)), .0075); else setDOF(false);
  const k2 = sm(5.4, 7.2, t);
  bloom.strength = lerp(.75, .95, k2) * lerp(1, .58, sm(9.9, 10.4, t)); bloom.radius = lerp(.6, .62, k2); bloom.threshold = lerp(.9, .55, k2) + 1.05 * sm(10.4, 11.2, t);
  panes.forEach((p, k) => p.material.uniforms.uA.value = sm(7.0 + Math.abs(k - 3) * .25, 7.9 + Math.abs(k - 3) * .25, t) * (1 - sm(10.3, 11.0, t)));
  grade.uniforms.uFade.value = 0;
}

// ================================================================= ATO 3 · THE EXPERIENCE (12,5–27,5 s)
const S3 = new THREE.Scene(); S3.background = new THREE.Color(0x050505);
const DEV = {};
const PH = { w: .98, h: 2.04, d: .085, sw: .91, sh: 1.97 };
function makePhone(site) {
  const g = new THREE.Group(); const tex = screenTex();
  g.add(new THREE.Mesh(slab(PH.w, PH.h, .15, PH.d, .016), M.titanium));
  const bez = new THREE.Mesh(rrGeo(PH.w - .018, PH.h - .018, .135), M.black); bez.position.z = PH.d / 2 + .0006; g.add(bez);
  const scrMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); scrMat.color.setScalar(.9);
  const scr = new THREE.Mesh(rrGeo(PH.sw, PH.sh, .105), scrMat); scr.position.z = PH.d / 2 + .0012; g.add(scr);
  const isl = new THREE.Mesh(rrGeo(.25, .072, .036), new THREE.MeshBasicMaterial({ color: 0x000000 })); isl.position.set(0, PH.sh / 2 - .058, PH.d / 2 + .0019); g.add(isl);
  const gl = new THREE.Mesh(rrGeo(PH.w - .018, PH.h - .018, .135), M.glass); gl.position.z = PH.d / 2 + .0026; g.add(gl);
  const back = new THREE.Mesh(rrGeo(PH.w - .03, PH.h - .03, .13), M.backGlass); back.position.z = -PH.d / 2 - .0006; back.rotation.y = Math.PI; g.add(back);
  const bump = new THREE.Mesh(slab(.4, .42, .1, .022, .006), M.titanium); bump.position.set(.22, .72, -PH.d / 2 - .01); g.add(bump);
  for (const [x, y] of [[.13, .82], [.13, .62], [.31, .72]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.06, .065, .03, 32), M.lens); l.rotation.x = Math.PI / 2; l.position.set(x, y, -PH.d / 2 - .026); g.add(l); }
  for (const [y, h] of [[.5, .2], [.2, .12], [.02, .12]]) { const b = new THREE.Mesh(slab(.016, h, .007, .03, .004), M.titanium); b.rotation.y = Math.PI / 2; b.position.set(-PH.w / 2 - .004, y, 0); g.add(b); }
  return { g, tex, scr, site, ui: [] };
}
function keyboardTex() {
  const c = document.createElement('canvas'); c.width = 1400; c.height = 520; const x = c.getContext('2d');
  x.fillStyle = '#1a1b1e'; x.fillRect(0, 0, 1400, 520);
  const rows = [14, 14, 13, 12, 11]; const kw = 1400 / 14.6;
  rows.forEach((n, r) => { const w = (1400 - 20) / n; for (let i = 0; i < n; i++) { x.fillStyle = '#0c0c0e'; const px = 10 + i * w, py = 10 + r * 100; x.beginPath(); x.roundRect(px + 4, py + 4, w - 8, 88, 10); x.fill(); x.strokeStyle = 'rgba(255,255,255,.05)'; x.stroke(); } });
  x.fillStyle = '#0c0c0e'; x.beginPath(); x.roundRect(380, 412, 640, 92, 10); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const LT = { w: 2.52, d: 1.72, sw: 2.4, sh: 1.5 };
function makeLaptop(site) {
  const g = new THREE.Group(); const tex = screenTex();
  const base = new THREE.Mesh(slab(LT.w, LT.d, .08, .055, .012), M.alu); base.rotation.x = -Math.PI / 2; g.add(base);
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .82), new THREE.MeshStandardMaterial({ map: keyboardTex(), roughness: .55, metalness: .2 }));
  kb.rotation.x = -Math.PI / 2; kb.position.set(0, .0282, -.32); g.add(kb);
  const tp = new THREE.Mesh(rrGeo(.98, .58, .04), new THREE.MeshStandardMaterial({ color: 0x7d7f83, metalness: .9, roughness: .5 })); tp.rotation.x = -Math.PI / 2; tp.position.set(0, .0284, .42); g.add(tp);
  const piv = new THREE.Group(); piv.position.set(0, .03, -LT.d / 2 + .02); g.add(piv);
  const lid = new THREE.Group(); piv.add(lid);
  const lh = 1.64; const lb = new THREE.Mesh(slab(LT.w, lh, .07, .026, .008), M.alu); lb.position.set(0, lh / 2, 0); lid.add(lb);
  const bz = new THREE.Mesh(rrGeo(LT.w - .02, lh - .02, .062), M.black); bz.position.set(0, lh / 2, .0136); lid.add(bz);
  const scrMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); scrMat.color.setScalar(.9);
  const scr = new THREE.Mesh(rrGeo(LT.sw, LT.sh, .02), scrMat); scr.position.set(0, lh / 2 + .01, .0142); lid.add(scr);
  const gl = new THREE.Mesh(rrGeo(LT.w - .02, lh - .02, .062), M.glass); gl.position.set(0, lh / 2, .0152); lid.add(gl);
  piv.rotation.x = -.2;
  return { g, tex, scr, site, ui: [], piv, scrH: LT.sh, scrW: LT.sw };
}
// pedaços da interface que saltam da tela
let UIJ;
function addUI(dev, names, sw, sh) {
  for (const n of names) {
    const j = UIJ[n]; const tex = new THREE.TextureLoader().load(`assets/ui/${n}.png`); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const w = (j.x1 - j.x0) * sw, h = (j.y1 - j.y0) * sh;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }));
    m.material.color.setScalar(.95);
    const sh2 = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.12, h * 1.25), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x000000, transparent: true, opacity: 0, depthWrite: false }));
    const cx = (-.5 + (j.x0 + j.x1) / 2) * sw, cy = (.5 - (j.y0 + j.y1) / 2) * sh;
    const hole = new THREE.Mesh(rrGeo(w * 1.02, h * 1.04, Math.min(w, h) * .12), new THREE.MeshBasicMaterial({ color: 0x050506, transparent: true, opacity: 0, depthWrite: false }));
    hole.position.set(cx, cy, .0016);
    m.userData = { cx, cy, sh: sh2, hole }; dev.scr.add(hole); dev.scr.add(m); dev.scr.add(sh2); dev.ui.push(m);
  }
}
function popUI(dev, t, t0, depths, tb) {      // sobe com mola em t0, volta e encaixa na tela em tb
  let amt = 0;
  dev.ui.forEach((m, k) => {
    const s = clamp((t - t0 - k * .1) / .9), up = s <= 0 ? 0 : 1 - Math.exp(-6 * s) * Math.cos(9 * s);
    const back = seg(t, tb - .42 + k * .04, tb + k * .04, eio), e = up * (1 - back);
    m.visible = s > 0 && back < 1;
    m.position.set(m.userData.cx, m.userData.cy + depths[k] * .1 * e, .004 + depths[k] * e);
    m.rotation.set(-.07 * e, .11 * e * (k % 2 ? -1 : 1), 0); m.scale.setScalar(1 + .05 * e);
    const shd = m.userData.sh; shd.position.set(m.userData.cx + .03 * e, m.userData.cy - .05 * e, .003); shd.visible = m.visible; shd.material.opacity = .7 * clamp(e);
    m.userData.hole.visible = m.visible; m.userData.hole.material.opacity = .88 * clamp(e * 1.4);
    amt = Math.max(amt, clamp(e));
  });
  return amt;
}
let dust3, beams = [];
function buildA3() {
  S3.environment = ENV_S;
  DEV.k = makePhone('katraka'); DEV.a = makeLaptop('andrade'); DEV.p = makePhone('pecai');
  Object.values(DEV).forEach(d => S3.add(d.g));
  addUI(DEV.k, ['k_logo', 'k_titulo', 'k_botao'], PH.sw, PH.sh);
  addUI(DEV.a, ['a_logo', 'a_botao'], LT.sw, LT.sh);
  addUI(DEV.p, ['p_10', 'p_2', 'p_1', 'p_botao'], PH.sw, PH.sh);
  // feixes de luz volumétrica (planos aditivos) e poeira no ar
  const bm = new THREE.ShaderMaterial({
    uniforms: { uI: { value: .05 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uI;varying vec2 vUv;void main(){float a=exp(-pow((vUv.x-.5)/.16,2.))*smoothstep(0.,.35,vUv.y)*smoothstep(1.,.55,vUv.y);gl_FragColor=vec4(mix(vec3(.9,.93,1.),vec3(1.,.55,.25),.6)*a*uI,1.);}`
  });
  for (const [x, z, rz, w] of [[-1.5, -6, .35, 3.2], [3.5, -7, -.25, 2.6], [8, -8, .3, 3.6], [12.5, -7, -.3, 3], [16.5, -7.5, .22, 3.4], [20, -8, -.35, 2.8]]) {
    const b = noDepth(new THREE.Mesh(new THREE.PlaneGeometry(w, 26), bm.clone())); b.position.set(x, 2, z); b.rotation.z = rz; S3.add(b); beams.push(b);
  }
  const r = rnd(31), N = 2200, pos = new Float32Array(N * 3), a = new Float32Array(N), s = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = -4 + r() * 25; pos[i * 3 + 1] = -3.5 + r() * 7; pos[i * 3 + 2] = -9 + r() * 15; a[i] = .1 + r() * .35; s[i] = .25 + r() * r() * 2.2; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(a, 1)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  dust3 = noDepth(new THREE.Points(g, parts.material.clone())); dust3.material.uniforms.uMap.value = glowTex; dust3.material.uniforms.uPx.value = H * .006; dust3.frustumCulled = false; S3.add(dust3);
}
// posições: K em 0, A em 8, P em 16; no fim, os três se juntam em volta de P
const DK = V3(0, 0, 0), DA = V3(8, -.25, -1.2), DP = V3(16, 0, 0);
function a3Layout(t) {
  const j = seg(t, 24.5, 25.85, eio5);
  const kx = V ? .88 : 1.8, ky = V ? -.72 : -.42;
  const kPos = V3(lerp(16 - kx - 1.9, 16 - kx, j), ky, .95), aPos = V3(16, lerp(-.2, .12, j), lerp(-7, -1.3, j)), pPos = V3(lerp(16, 16 + kx, j), lerp(0, ky, j), lerp(0, .95, j));
  const before = t < 24.5;
  DEV.k.g.position.copy(before ? DK : kPos); DEV.a.g.position.copy(before ? DA : aPos); DEV.p.g.position.copy(before ? DP : pPos);
  DEV.k.g.rotation.set(.04 * Math.sin(t * .8), before ? lerp(0, -.5, seg(t, 12.5, 13.7, eo)) + .32 * seg(t, 13.7, 17) : lerp(.5, .4, seg(t, 25, 27.5)), before ? .02 : -.03);
  DEV.a.g.rotation.set(0, before ? lerp(-.45, -.08, seg(t, 17.0, 21.7, x => x * (2 - x))) : lerp(0, .05, seg(t, 25, 27.5)), 0);
  DEV.a.piv.rotation.x = before ? lerp(1.42, -.2, seg(t, 17.05, 18.25, eo5)) : -.2;
  DEV.p.g.rotation.set(.05 * Math.sin(t * .7 + 1), before ? lerp(.5, -.22, seg(t, 21.8, 24.5, x => x)) : lerp(-.5, -.4, seg(t, 25, 27.5)), before ? -.02 : .03);
}
const vhAt = d => 2 * d * Math.tan(THREE.MathUtils.degToRad(15));
function camA3(t) {
  const fK = fitDist(PH.sw * 1.04, PH.sh * 1.04), dP = V ? 5.1 : 5.0, yP = V ? .085 * vhAt(dP) : .02;
  const dA = V ? fitDist(LT.sw / .9, 1) : fitDist(LT.w * 1.5, 2.4), cl = V ? 10.3 : fitDist(6.4, 4.6), cy = V ? .55 : .75;
  let pos, look;
  const k0 = V3(0, 0, fK), k1 = V3(.95, .2 + yP, dP), k2 = V3(-1.2, -.1 + yP, dP * .92), kL = V3(0, yP, 0);
  const a0 = V3(6.95, .32, 1.75), aL0 = V3(8.0, .42, -1.7), a1 = V3(8.45, .9, -2.1 + dA), aL1 = V3(8.1, .5, -2.1);
  const p0 = V3(15.15, .3 + yP, dP * .95), p1 = V3(16.9, -.05 + yP, dP * .9), pL = V3(16, yP, 0);
  if (t < 13.7) { const e = seg(t, 12.5, 13.7, eo5); pos = k0.clone().lerp(k1, e); look = V3(0, 0, 0).lerp(kL, e); }
  else if (t < 16.75) { const e = seg(t, 13.7, 16.75, x => x * x * (3 - 2 * x)); pos = k1.clone().lerp(k2, e); look = kL.clone(); }
  else if (t < 17.4) { const e = seg(t, 16.75, 17.4, eio5); pos = k2.clone().lerp(a0, e); pos.z += Math.sin(e * Math.PI) * 1.2; look = kL.clone().lerp(aL0, eio(e)); }
  else if (t < 21.65) { const e = seg(t, 17.4, 21.65, x => 1 - Math.pow(1 - x, 2.2)); pos = a0.clone().lerp(a1, e); look = aL0.clone().lerp(aL1, e); }
  else if (t < 22.3) { const e = seg(t, 21.65, 22.3, eio5); pos = a1.clone().lerp(p0, e); pos.z += Math.sin(e * Math.PI) * 1.2; look = aL1.clone().lerp(pL, eio(e)); }
  else if (t < 24.5) { const e = seg(t, 22.3, 24.5, x => x); pos = p0.clone().lerp(p1, e); look = pL.clone(); }
  else { const e = seg(t, 24.5, 25.95, eio), e2 = seg(t, 25.95, 27.5, x => x); pos = p1.clone().lerp(V3(16.15, cy + .45, cl), e).add(V3(-.45 * e2, .08 * e2, -.2 * e2)); look = pL.clone().lerp(V3(16, cy, -.3), e); }
  camera.position.copy(pos); camera.lookAt(look);
  return pos.distanceTo(look);
}
async function frameA3(t) {
  useScene(S3); a3Layout(t);
  const dist = camA3(t);
  // telas: cada site rola enquanto está em cena
  const kf = t < 15.05 ? 0 : 26 + (t - 15.05) * 80, af = t < 19.8 ? 0 : 24 + (t - 19.8) * 72, pf = t < 22.55 ? 0 : Math.min(100, (t - 22.55) * 120);
  await Promise.all([setScreen(DEV.k.tex, 'katraka', t < 24.5 ? kf : 4), setScreen(DEV.a.tex, 'andrade', t < 24.5 ? af : 150), setScreen(DEV.p.tex, 'pecai', t < 24.5 ? pf : 100)]);
  const pk = popUI(DEV.k, t, 13.45, [.26, .17, .34], 15.0);
  const pa = popUI(DEV.a, t, 18.35, [.36, .3], 19.75);
  const pp = popUI(DEV.p, t, 23.4, [.36, .28, .22, .16], 24.45);
  for (const [d, a] of [[DEV.k, pk], [DEV.a, pa], [DEV.p, pp]]) d.scr.material.color.setScalar((t > 24.5 ? .8 : .9) * (1 - .45 * a));
  // apagar as telas antes do drop (uma por uma, nas semicolcheias)
  const off = [[DEV.p, 27.03], [DEV.a, 27.19], [DEV.k, 27.34]];
  for (const [d, to] of off) { const k = t > to ? 0 : 1; if (!k) d.scr.material.color.setScalar(0); d.scr.children.forEach(c => c.visible = c.visible && k > 0); }
  beams.forEach((b, i) => { b.material.uniforms.uI.value = .045 * (1 - sm(27, 27.4, t)); b.position.x += 0; b.rotation.z += Math.sin(t * .3 + i) * .0004; });
  dust3.rotation.y = 0; dust3.position.y = Math.sin(t * .2) * .2 + (t - 12.5) * .03;
  S3.environmentIntensity = 1 - .7 * sm(27.1, 27.45, t);
  S3.environmentRotation.set(0, (t - 12.5) * .045, 0);
  setDOF(true, dist, t > 24.6 ? .0012 : .0026, .01);
  bloom.strength = .55; bloom.radius = .5; bloom.threshold = .95;
  grade.uniforms.uFade.value = 0;
}

// ================================================================= ATO 4 · THE SIGNATURE (27,5–42,5 s) + ATO 5 (42,5–50 s)
const S4 = new THREE.Scene(); S4.background = new THREE.Color(0x050505);
let LOGO, logoU, shards = [], SH = [], ring4, burst4, burstD, haze, floorMirror;
const LOGO_H = 1.0; let LOGO_W = 4.3;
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
    Object.assign(sh.uniforms, { uWave: logoU.wave, uBand: logoU.band, uOr: logoU.or, uHot: logoU.hot, uIgn: logoU.ign, uOrC: { value: new THREE.Color(0xFF7038) } });
    sh.fragmentShader = sh.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n ${isDev ? 'metalnessFactor=mix(metalnessFactor,.3,smoothstep(uWave+.06,uWave-.06,vWP.x)*uOr);' : ''}${isUs ? 'metalnessFactor=mix(metalnessFactor,.2,uIgn);' : ''}`);
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = 'uniform float uWave,uBand,uOr,uHot,uIgn;uniform vec3 uOrC;varying vec3 vWP;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>\n float wv=smoothstep(uWave+.06,uWave-.06,vWP.x)*uOr; ${isDev ? 'diffuseColor.rgb=mix(diffuseColor.rgb,uOrC*1.05,wv);' : ''}${isUs ? 'diffuseColor.rgb=mix(diffuseColor.rgb,uOrC,uIgn);' : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n ${isDev ? 'roughnessFactor=mix(roughnessFactor,.3,wv);' : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n float band=exp(-pow((vWP.x-uWave)/.11,2.))*uBand; ${isDev ? 'totalEmissiveRadiance+=uOrC*.16*wv;' : ''} totalEmissiveRadiance+=vec3(1.,.97,.92)*band*.9+vec3(1.,.93,.86)*uHot; ${isUs ? 'totalEmissiveRadiance+=uOrC*uIgn*1.8;' : ''}`);
  };
}
function buildA4(J, logoImg) {
  S4.environment = ENV_L;
  logoU = { wave: { value: -9 }, band: { value: 0 }, or: { value: 0 }, hot: { value: 0 }, ign: { value: 0 } };
  const geos = logoGeos(J);
  LOGO = new THREE.Group(); S4.add(LOGO);
  const mk = (g, dev, us) => { const m = new THREE.MeshStandardMaterial({ color: 0xf2f2f4, metalness: 1, roughness: .07 }); patchLogo(m, dev, us); return new THREE.Mesh(g, m); };
  LOGO.add(mk(geos.gu, false, false), mk(geos.dev, true, false), mk(geos.us, false, true));
  // reflexo no chão (cópia espelhada que some com a distância)
  floorMirror = new THREE.Group(); S4.add(floorMirror);
  for (const [i, g] of [[0, geos.gu], [1, geos.dev], [2, geos.us]]) {
    const m = new THREE.MeshStandardMaterial({ color: 0xf2f2f4, metalness: 1, roughness: .12, transparent: true, opacity: .2, depthWrite: false });
    patchLogo(m, i === 1, i === 2, 'mirror');
    const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { ob(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.a*=smoothstep(-1.05,-.52,vWP.y); gl_FragColor.rgb*=gl_FragColor.a;'); };
    m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
    floorMirror.add(new THREE.Mesh(g, m));
  }
  // névoa escura atrás (dá profundidade sem cor)
  haze = noDepth(new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: glowTex, color: new THREE.Color(.016, .016, .018), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  haze.position.set(0, .2, -6); S4.add(haze);
  // fragmentos cromados: alvos sorteados dentro do desenho do logo
  const c = document.createElement('canvas'); c.width = logoImg.width; c.height = logoImg.height; const x = c.getContext('2d'); x.drawImage(logoImg, 0, 0);
  const data = x.getImageData(0, 0, c.width, c.height).data; const r = rnd(99);
  const shapes = []; for (let s = 0; s < 6; s++) {
    const sh = new THREE.Shape(); const n = 3 + (s % 2); const pts = [];
    for (let q = 0; q < n; q++) { const a = q / n * Math.PI * 2 + r() * .9; const rr = .55 + r() * .5; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    sh.moveTo(...pts[0]); pts.slice(1).forEach(p => sh.lineTo(...p)); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: .08, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2 }); g.center(); shapes.push(g);
  }
  const NS = 2600, per = Math.ceil(NS / shapes.length);
  const shMat = new THREE.MeshStandardMaterial({ color: 0xeeeef0, metalness: 1, roughness: .17 });
  shapes.forEach((g, s) => { const im = new THREE.InstancedMesh(g, shMat, per); im.frustumCulled = false; const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let q = 0; q < per; q++) im.setMatrixAt(q, z); S4.add(im); shards.push(im); });
  const S = 1 / J.h;
  for (let i = 0; i < NS; i++) {
    let px, py; do { px = Math.floor(r() * c.width); py = Math.floor(r() * c.height); } while (data[(py * c.width + px) * 4 + 3] < 140);
    const tgt = V3((px - J.w / 2) * S, -(py - J.h / 2) * S, .035);
    const dir = V3(r() - .5, (r() - .5) * .9, (r() - .5) * .8).normalize(); const rad = 4.5 + r() * 9;
    const start = dir.multiplyScalar(rad); start.z = Math.min(start.z, 4);
    const arrive = 1.75 + r() * .72, dl = r() * .45;
    SH.push({ tgt, start, dl, D: arrive - dl, th: (r() < .5 ? -1 : 1) * (2 + r() * 3), q0: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)), sc: .045 + r() * .05, im: shards[i % shapes.length], idx: Math.floor(i / shapes.length) });
  }
  // onda de choque + faíscas na montagem
  ring4 = noDepth(new THREE.Mesh(new THREE.RingGeometry(.78, 1, 160, 1), new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying float vR;void main(){vR=length(position.xy);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uA;varying float vR;void main(){float a=smoothstep(.78,.975,vR)*smoothstep(1.,.978,vR);gl_FragColor=vec4(vec3(1.,.97,.93)*a*a*uA,1.);}`
  }))); ring4.rotation.x = -Math.PI / 2; ring4.position.y = -.56; S4.add(ring4);
  const NB = 900; burstD = []; const bp = new Float32Array(NB * 3), ba = new Float32Array(NB), bs = new Float32Array(NB);
  for (let i = 0; i < NB; i++) { const a = r() * Math.PI * 2; burstD.push({ d: V3(Math.cos(a), Math.sin(a) * .6, (r() - .5) * .9).normalize().multiplyScalar(1.5 + r() * 5), o: V3((r() - .5) * 4.2, (r() - .5) * .9, 0), s: .3 + r() * 1.2 }); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('aA', new THREE.BufferAttribute(ba, 1)); bg.setAttribute('aS', new THREE.BufferAttribute(bs, 1));
  burst4 = noDepth(new THREE.Points(bg, parts.material.clone())); burst4.material.uniforms.uMap.value = glowTex; burst4.frustumCulled = false; S4.add(burst4);
}
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _s = V3(1, 1, 1), _p = V3(0, 0, 0);
function frameA4(t) {
  useScene(S4);
  const L = t - T.a4;                                  // 0 no drop
  // fragmentos
  const assembled = L >= 2.5;
  shards.forEach(im => im.visible = !assembled || L < 2.62);
  for (const s of SH) {
    const u = clamp((L - s.dl) / s.D), e = 1 - Math.pow(1 - u, 2.6);
    const a = s.th * (1 - e) * (1 - e);
    _p.copy(s.start).sub(s.tgt).multiplyScalar(Math.pow(1 - e, 1.15));
    const ca = Math.cos(a), sa = Math.sin(a); const x = _p.x * ca - _p.y * sa, y = _p.x * sa + _p.y * ca; _p.set(x, y, _p.z).add(s.tgt);
    _q.slerpQuaternions(s.q0, _qi, e);
    const sc = s.sc * (L < 0 ? 0 : sm(0, .25, L)) * (assembled ? 1 - sm(2.5, 2.62, L) : 1);
    _s.set(sc, sc, sc * (.4 + .6 * (1 - e)));
    _m4.compose(_p, _q, _s); s.im.setMatrixAt(s.idx, _m4);
  }
  shards.forEach(im => im.instanceMatrix.needsUpdate = true);
  LOGO.visible = assembled; floorMirror.visible = assembled;
  // brasa da montagem, onda de luz (33,1–34,4 s) e o laranja que acende atrás dela
  logoU.hot.value = assembled ? .55 * Math.exp(-(L - 2.5) * 6) : 0;
  logoU.wave.value = lerp(-LOGO_W / 2 - .5, LOGO_W / 2 + .5, seg(t, 33.1, 34.4, x => x * x * (3 - 2 * x)));
  logoU.band.value = sm(33.0, 33.2, t) * (1 - sm(34.3, 34.5, t)); logoU.or.value = t > 33 ? 1 : 0;
  logoU.ign.value = sm(34.38, 34.5, t) * (t < T.a5 ? 1 : (cursorOn(t) ? 1 : .0));
  // onda de choque e faíscas
  const rb = L - 2.5; ring4.visible = rb > 0 && rb < 1.1; ring4.scale.setScalar(.6 + eo(clamp(rb / 1.1)) * (V ? 9 : 5.5)); ring4.material.uniforms.uA.value = 1.4 * (1 - clamp(rb / 1.1)) ** 2;
  const bp = burst4.geometry.attributes.position.array, ba = burst4.geometry.attributes.aA.array, bs = burst4.geometry.attributes.aS.array;
  burstD.forEach((b, i) => { const k = rb > 0 ? (1 - Math.exp(-rb * 2.2)) : 0; bp[i * 3] = b.o.x + b.d.x * k; bp[i * 3 + 1] = b.o.y + b.d.y * k - rb * rb * .05; bp[i * 3 + 2] = b.o.z + b.d.z * k; ba[i] = rb > 0 ? Math.exp(-rb * 1.3) * .9 : 0; bs[i] = b.s; });
  burst4.geometry.attributes.position.needsUpdate = burst4.geometry.attributes.aA.needsUpdate = burst4.geometry.attributes.aS.needsUpdate = true;
  // chão
  const floorY = -.56; floorMirror.position.y = 2 * floorY; floorMirror.scale.y = -1;
  floorMirror.children.forEach(m => m.material.opacity = .22);
  // câmera: aproxima devagar na convergência; segura o logo inteiro na montagem; mergulha no macro; volta pro herói
  const fitW = fitDist(LOGO_W / (V ? .8 : .46), LOGO_H / .3), vh = 2 * fitW * Math.tan(THREE.MathUtils.degToRad(15)), yo = V ? -.11 * vh : -.13 * vh;
  let pos, look, focus;
  const wide0 = V3(.35, .2, fitW * 1.22), wide1 = V3(.1, .06, fitW * 1.0);
  const m0 = V3(-1.45, .34, 1.2), m1 = V3(-1.02, .12, 1.12), hero = V3(.85, .32 + yo * .2, fitW * 1.0);
  if (t < 30.0) { const e = seg(t, 27.5, 30.0, x => x); pos = wide0.clone().lerp(wide1, e); look = V3(0, 0, 0); }
  else if (t < 30.55) { const e = seg(t, 30.0, 30.55, x => x); pos = wide1.clone().lerp(V3(.05, .04, fitW * .93), e); look = V3(0, 0, 0); }
  else if (t < 31.25) { const e = seg(t, 30.55, 31.25, eio5); pos = V3(.05, .04, fitW * .93).lerp(m0, e); look = V3(0, 0, 0).lerp(V3(-1.8, .05, 0), e); }
  else if (t < 32.6) { const e = seg(t, 31.25, 32.6, x => x * (2 - x)); pos = m0.clone().lerp(m1, e); look = V3(lerp(-1.8, -1.42, e), lerp(.05, -.02, e), 0); }
  else if (t < 35) { const e = seg(t, 32.6, 34.1, eio5); pos = m1.clone().lerp(hero, e); look = V3(lerp(-1.42, 0, e), lerp(-.02, yo, e), 0); }
  else { const e = seg(t, 35, 42.5, x => x); pos = V3(lerp(hero.x, -.9, e), lerp(hero.y, .45 + yo * .2, e), fitW * lerp(1.0, .955, e)); look = V3(0, yo, 0); }
  if (t < 30.0 && t > 29.3) { const k = (t - 29.3) / .7; pos.x += Math.sin(t * 61) * .01 * k; pos.y += Math.cos(t * 47) * .008 * k; }
  camera.position.copy(pos); camera.lookAt(look); focus = pos.distanceTo(V3(look.x, look.y, .02));
  // ambiente de luz: gira devagar (reflexos andando no metal)
  S4.environmentRotation.set(.08 * Math.sin(t * .3), -.45 + (t - 27.5) * .055, 0);
  S4.environmentIntensity = 1.1;
  setDOF(true, focus, t < 30 ? .0003 : t > 30.6 && t < 33.8 ? .0045 : .0012, t < 30 ? .002 : .006);
  bloom.strength = lerp(.5, .3, Math.exp(-Math.abs(L - 2.6) * 4)); bloom.radius = .45; bloom.threshold = 1.05;
  grade.uniforms.uFade.value = 0;
}
const cursorOn = t => ((t - 42.5) % 1.25) < .625;   // pisca no tempo da música (1 batida acesa, 1 apagada)
function frameA5(t) {
  frameA4(Math.min(t, 42.49));                       // reaproveita o estado final do logo
  logoU.hot.value = 0; logoU.band.value = 0; logoU.or.value = 1; logoU.wave.value = 99;
  logoU.ign.value = cursorOn(t) ? 1 : .08;
  shards.forEach(im => im.visible = false); ring4.visible = false; burst4.visible = false;
  const fitW = fitDist(LOGO_W / (V ? .64 : .4), LOGO_H / .3), vh = 2 * fitW * Math.tan(THREE.MathUtils.degToRad(15));
  const e = seg(t, 42.5, 50, x => x), y0 = V ? -.1 * vh : -.07 * vh;
  camera.position.set(0, y0, fitW * lerp(1.0, .965, e)); camera.lookAt(0, y0, 0);
  S4.environmentRotation.set(.05, -.18 + .14 * Math.sin((t - 42.5) * .45), 0);
  S4.environmentIntensity = sm(42.85, 43.9, t) * .95;
  floorMirror.children.forEach(m => m.material.opacity = .14 * sm(43.2, 44.4, t));
  haze.material.color.setScalar(.035 * sm(43, 44.5, t));
  setDOF(false); bloom.strength = .45; bloom.threshold = 1.05;
  grade.uniforms.uFade.value = 1 - sm(42.75, 43.7, t);
}

// ================================================================= 3.0 · trilha original a 120 bpm (compasso = 2 s)
const BT = .5, BR = 2, LIGHT = 1.0;                  // a luz acende no logo em 1,0 s
const Dk = k => k * BR;
const END = 34.0;
function pw(t, pts) {
  if (t <= pts[0][0]) return pts[0][1] + (t - pts[0][0]);
  for (let i = 0; i < pts.length - 1; i++) { const [a, oa] = pts[i], [b, ob] = pts[i + 1]; if (t <= b) return oa + (ob - oa) * (t - a) / (b - a); }
  const [a, oa] = pts[pts.length - 1]; return oa + (t - a);
}
// trechos da v1 reaproveitados: camadas (4–8 s) e projetos (8–19,8 s); chicotes centrados em 12 e 16 s
const MAP2 = [[4.0, 7.0], [5.6, 10.0], [8.0, 12.5]];
const MAP3 = [[8.0, 12.5], [10.4, 15.0], [11.68, 16.75], [12.32, 17.4], [13.6, 19.8], [15.68, 21.65], [16.32, 22.3], [19.8, 24.45]];
const T3 = { shatter: 3.2, layers: 4.0, projects: 8.0, hall: 20.0, logo: 26.0, ign: 27.0, glide: 29.4 };
EVENTS.maps = { MAP2, MAP3, T3, end: END };


// ---- atmosfera da marca: feixes volumétricos laranja, partículas metálicas, reflexo anamórfico
let beams0 = [], dust0, flare0;
function buildA0() {
  const bm = new THREE.ShaderMaterial({
    uniforms: { uI: { value: 0 }, uC: { value: new THREE.Color(1, .4, .13) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uI;uniform vec3 uC;varying vec2 vUv;void main(){float a=exp(-pow((vUv.x-.5)/.1,2.))*smoothstep(0.,.42,vUv.y)*smoothstep(1.,.55,vUv.y);gl_FragColor=vec4(uC*a*uI,1.);}`
  });
  for (const [x, y, z, rz, w, k] of [[-5.6, 4, -6, -.42, 2.6, 1], [-2.2, 5, -7.5, -.17, 2, .7], [1.7, 5, -7.5, .2, 2.4, .8], [5.3, 4, -6, .45, 2.8, 1], [0, 6, -10, 0, 4.2, .55], [-8.5, 2, -3, -.62, 2, .45], [8.5, 2, -3, .62, 2, .45]]) {
    const b = noDepth(new THREE.Mesh(new THREE.PlaneGeometry(w, 30), bm.clone())); b.position.set(x, y, z); b.rotation.z = rz; b.userData = { rz, k }; S4.add(b); beams0.push(b);
  }
  const r = rnd(55), N = 2600, pos = new Float32Array(N * 3), sz = new Float32Array(N), ph = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = -9 + r() * 18; pos[i * 3 + 1] = -4 + r() * 10; pos[i * 3 + 2] = -8 + r() * 50; sz[i] = .2 + r() * r() * 1.6; ph[i] = r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sz, 1)); g.setAttribute('aP', new THREE.BufferAttribute(ph, 1));
  dust0 = noDepth(new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uPx: { value: H * .03 }, uMap: { value: glowTex }, uT: { value: 0 }, uK: { value: 1 }, uC: { value: new THREE.Color(1, .82, .64) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aS,aP;uniform float uPx,uT,uK;varying float vA;void main(){vec3 p=position;p.y+=sin(uT*.4+aP*6.28)*.15;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float ps=aS*uPx/(-mv.z);gl_PointSize=clamp(ps,1.,40.);
      vA=(.25+.75*pow(.5+.5*sin(uT*2.6+aP*40.),8.))*uK*clamp(2.2/max(ps,1.),.06,1.)*smoothstep(.3,2.5,-mv.z);}`,
    fragmentShader: `uniform sampler2D uMap;uniform vec3 uC;varying float vA;void main(){float a=texture2D(uMap,gl_PointCoord).a;gl_FragColor=vec4(uC*1.7*a*vA,1.);}`
  }))); dust0.frustumCulled = false; S4.add(dust0);
  flare0 = noDepth(new THREE.Mesh(new THREE.PlaneGeometry(10, .22), new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uA;varying vec2 vUv;void main(){float x=abs(vUv.x-.5)*2.,y=abs(vUv.y-.5)*2.;float a=exp(-x*x*5.)*exp(-y*y*14.)+.5*exp(-x*x*60.)*exp(-y*y*3.);gl_FragColor=vec4(mix(vec3(1.,.5,.2),vec3(1.,.93,.85),exp(-x*x*30.))*a*uA*1.3,1.);}`
  }))); flare0.position.set(0, .05, .35); S4.add(flare0);
}

function heroCam3() { const fitW = fitDist(LOGO_W / (V ? .8 : .46), LOGO_H / .3, 30), vh = 2 * fitW * Math.tan(THREE.MathUtils.degToRad(15)); return { fitW, vh, yo: V ? -.11 * vh : -.17 * vh }; }
function setAtmos3(t) {
  const I = t < T3.layers ? .03 + .06 * sm(0, .35, t) + .03 * sm(LIGHT, LIGHT + .4, t) : t < T3.logo ? .022 : .03 + .05 * sm(T3.ign - .1, T3.ign + .4, t);
  beams0.forEach((b, i) => { b.material.uniforms.uI.value = I * b.userData.k; b.rotation.z = b.userData.rz + .05 * Math.sin(t * .6 + i); });
  dust0.material.uniforms.uT.value = t; dust0.material.uniforms.uK.value = t < T3.layers ? 1 : .45;
  flare0.visible = logoU.band.value > .01; flare0.position.x = clamp(logoU.wave.value, -LOGO_W / 2, LOGO_W / 2); flare0.material.uniforms.uA.value = logoU.band.value;
  haze.material.color.setRGB(.012, .006, .003);
}
const offShards = () => { shards.forEach(im => im.visible = false); ring4.visible = false; burst4.visible = false; };

// ---- ABERTURA (0–4 s): escuro → um risco de luz laranja cruza a tela e encontra o logo → a luz varre o metal → o logo se parte em lascas
function frameOpen3(t) {
  if (t >= T3.shatter) return frameShatter3(t);
  frameA4(42.49); offShards(); hall.visible = false;
  const { fitW, yo } = heroCam3();
  const sw = seg(t, LIGHT, LIGHT + .95, x => x * x * (3 - 2 * x));
  logoU.or.value = 1; logoU.hot.value = 0;
  logoU.wave.value = lerp(-LOGO_W / 2 - .6, LOGO_W / 2 + .6, sw);
  logoU.band.value = sm(LIGHT - .02, LIGHT + .06, t) * (1 - sm(LIGHT + .85, LIGHT + 1.0, t));
  logoU.ign.value = sm(LIGHT + .88, LIGHT + .98, t);
  S4.environmentIntensity = lerp(.06, 1.1, sm(LIGHT - .05, LIGHT + .5, t));
  S4.environmentRotation.set(.06 * Math.sin(t * .8), -.9 + t * .3, 0);
  const pA = V3(-.4, .5, fitW * 1.7), pB = V3(-1.2, .2, 1.5), lB = V3(-1.5, .02, 0), H0 = V3(.35, .2 + yo * .2, fitW), lH = V3(0, yo, 0);
  let pos, look;
  if (t < 1.4) { const e = seg(t, 0, 1.4, eo); pos = pA.clone().lerp(pB, e); look = V3(0, 0, 0).lerp(lB, e); }
  else { const e = seg(t, 1.4, 2.7, eio); pos = pB.clone().lerp(H0, e); look = lB.clone().lerp(lH, e); pos.x -= .3 * seg(t, 2.7, T3.shatter, x => x); }
  camera.position.copy(pos); camera.lookAt(look);
  setDOF(true, pos.distanceTo(V3(look.x, look.y, .02)), t < 1.5 ? .0035 : .0012, .006);
  bloom.strength = .55; bloom.radius = .55; bloom.threshold = 1.05;
  grade.uniforms.uFade.value = 1 - sm(0, .2, t);
  setAtmos3(t);
  if (t < LIGHT) { const e = seg(t, .12, LIGHT, x => x * x * (3 - 2 * x)); flare0.visible = true; flare0.position.set(lerp(-11, -LOGO_W / 2 - .6, e), .05, .35); flare0.material.uniforms.uA.value = .75 * sm(.12, .4, t); }
}
function frameShatter3(t) {
  const u = clamp((t - T3.shatter) / (T3.layers - T3.shatter));
  frameA4(30.0 - .001 - 1.7 * eo(u));                // o tempo da montagem ao contrário: as lascas saem do logo
  shards[0].material.roughness = .3;
  ring4.visible = false; burst4.visible = false; hall.visible = false;
  logoU.or.value = 1; logoU.wave.value = 99; logoU.ign.value = 1; logoU.band.value = 0; logoU.hot.value = 0;
  const { fitW, yo } = heroCam3(), H0 = V3(.05, .2 + yo * .2, fitW);
  const pos = H0.clone().lerp(V3(0, 0, 3.0), ei(u)); camera.position.copy(pos); camera.lookAt(0, yo * (1 - u), 0);
  setDOF(false);
  S4.environmentIntensity = .8; S4.environmentRotation.set(.06, -.9 + t * .3, 0);
  bloom.strength = .45; bloom.threshold = 1.35; grade.uniforms.uFade.value = 0;
  setAtmos3(t);
}

// ---- PROJETOS: luz própria de cada marca (Katraka quente, Andrade aço frio + amarelo, Péçaí roxo e verde)
function beamMat(c) {
  return new THREE.ShaderMaterial({
    uniforms: { uI: { value: .045 }, uC: { value: new THREE.Vector3(...c) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uI;uniform vec3 uC;varying vec2 vUv;void main(){float a=exp(-pow((vUv.x-.5)/.16,2.))*smoothstep(0.,.35,vUv.y)*smoothstep(1.,.55,vUv.y);gl_FragColor=vec4(uC*a*uI,1.);}`
  });
}
function buildProjLights() {
  const L = (c, I, d, x, y, z) => { const l = new THREE.PointLight(c, I, d, 2); l.position.set(x, y, z); S3.add(l); };
  L(0xff7a30, 5, 6, -2.3, .5, 1.3); L(0xffb070, 3, 6, 1.6, -1.2, 1.4);
  L(0x86b6ff, 11, 7, 10.2, 2.0, .8); L(0xffcf4a, 3.5, 6, 6.2, -1.0, 1.0);
  L(0xa35cff, 11, 6, 14.2, 1.2, 1.6); L(0x3ddc6a, 6.5, 6, 17.9, -1.1, 1.4);
  [[1, .5, .2], [1, .5, .2], [.62, .74, 1], [.62, .74, 1], [.66, .32, 1], [.24, .86, .42]].forEach((c, i) => { if (beams[i]) beams[i].material = beamMat(c); });
}

// ---- O MOMENTO WOW: salão escuro, telas dos 3 sites flutuando, uma luz laranja corre no chão até o logo
let hall, hallU, comet, cometLight, cometBar, HP = [];
const HALL_Z0 = 60;
const PANELS = [['katraka', 0, false, -3.3, 2.5, 54, .38], ['andrade', 0, true, 3.6, 3.0, 47, -.32], ['pecai', 0, false, -3.2, 2.5, 40, .36], ['katraka', 150, false, 3.3, 2.4, 33, -.36], ['andrade', 120, true, -3.7, 3.0, 26, .3]];
async function buildHall() {
  hall = new THREE.Group(); S4.add(hall); const FY = -.56;
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0d0d0e, metalness: .85, roughness: .32 });
  const lineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(1.25) });
  for (let z = 8; z <= 64; z += 6.5) for (const sd of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(.5, 14, .5), pillarMat); p.position.set(sd * 6.4, FY + 7, z); hall.add(p);
    const l = new THREE.Mesh(new THREE.BoxGeometry(.028, 14, .028), lineMat); l.position.set(sd * 6.14, FY + 7, z + .26); hall.add(l);
  }
  for (const x of [-2.6, 2.6]) { const c = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, 62), lineMat); c.position.set(x, 9.6, 35); hall.add(c); }
  hallU = { comet: { value: 60 }, amp: { value: 0 } };
  const fl = noDepth(new THREE.Mesh(new THREE.PlaneGeometry(14, 74), new THREE.ShaderMaterial({
    uniforms: hallU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float comet,amp;varying vec3 vW;void main(){float x=abs(vW.x);float dz=vW.z-comet;
      float path=exp(-x*x/.008)*(.12+1.6*exp(-dz*dz/3.)+.55*exp(-max(dz,0.)/7.)*step(0.,dz));
      float glow=exp(-x*x/.8)*(.5*exp(-dz*dz/6.));
      float pil=exp(-pow((x-6.14)/.1,2.))*.12;
      vec3 c=vec3(1.,.42,.13)*(path+glow*.35)*amp+vec3(1.)*pil*amp+vec3(.55,.57,.62)*.006*exp(-x*x/40.);
      gl_FragColor=vec4(c,1.);}`
  }))); fl.rotation.x = -Math.PI / 2; fl.position.set(0, FY + .003, 35); hall.add(fl);
  comet = noDepth(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(1, .5, .2).multiplyScalar(2.6), blending: THREE.AdditiveBlending, depthWrite: false }))); comet.scale.set(.6, .24, 1); hall.add(comet);
  cometBar = noDepth(new THREE.Mesh(new THREE.BoxGeometry(.05, .03, 2.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .55, .25).multiplyScalar(7) }))); hall.add(cometBar);
  cometLight = new THREE.PointLight(0xff7a30, 14, 14, 2); hall.add(cometLight);
  for (const [site, f, desk, x, y, z, r] of PANELS) {
    const w = desk ? 5.6 : 2.3, h = desk ? 3.5 : 4.98, g = new THREE.Group(); hall.add(g);
    const tex = screenTex(); await setScreen(tex, site, f);
    g.add(new THREE.Mesh(slab(w + .1, h + .1, desk ? .1 : .2, .06, .01), M.titanium));
    const sMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); sMat.color.setScalar(.88);
    const s = new THREE.Mesh(rrGeo(w, h, desk ? .06 : .16), sMat); s.position.z = .032; g.add(s);
    const gl = new THREE.Mesh(rrGeo(w + .06, h + .06, desk ? .08 : .18), M.glass); gl.position.z = .036; g.add(gl);
    const mm = new THREE.Mesh(rrGeo(w, h, desk ? .06 : .16), new THREE.ShaderMaterial({
      uniforms: { map: { value: tex } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide,
      vertexShader: `varying vec2 vUv;varying float vY;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `uniform sampler2D map;varying vec2 vUv;varying float vY;void main(){vec3 c=texture2D(map,vUv).rgb;float a=.17*smoothstep(-6.,-.65,vY);gl_FragColor=vec4(c*a,a);}`
    })); hall.add(mm);
    HP.push({ g, mm, x, y, z, r, h });
  }
}
function hallCamZ(t, fitW) { const u = clamp((t - T3.hall) / (T3.logo - T3.hall)); return lerp(HALL_Z0, fitW, .3 * u + .7 * eio(u)); }
function layoutHall(t, fitW) {
  const FY = -.56;
  HP.forEach((p, i) => {
    let ti = T3.hall; for (let s = T3.hall; s < T3.logo; s += .02) if (hallCamZ(s, fitW) > p.z + 9) ti = s;      // quando a câmera chega perto
    const k = seg(t, ti - .55, ti + .45, eio);
    const x = lerp(p.x * .22, p.x, k), y = p.y + .09 * Math.sin(t * .9 + i * 1.7), ry = lerp(0, p.r, k);
    p.g.position.set(x, y, p.z - .8 * k); p.g.rotation.set(.03 * Math.sin(t * .7 + i), ry, 0);
    p.mm.position.set(x, 2 * FY - y, p.z - .8 * k); p.mm.rotation.set(0, ry, 0); p.mm.scale.set(1, -1, 1);
  });
}
function frameHall3(t) {
  frameA4(42.49); offShards(); hall.visible = true;
  const { fitW, yo } = heroCam3(), u = clamp((t - T3.hall) / (T3.logo - T3.hall));
  logoU.or.value = 0; logoU.wave.value = -9; logoU.band.value = 0; logoU.ign.value = 0; logoU.hot.value = 0;
  layoutHall(t, fitW);
  const cz = lerp(52, .4, Math.pow(u, 1.15));
  hallU.comet.value = cz; hallU.amp.value = sm(T3.hall, T3.hall + .4, t);
  comet.position.set(0, -.5, cz); cometBar.position.set(0, -.54, cz + 1.0); cometLight.position.set(0, .5, cz + .6); cometLight.intensity = 14 * hallU.amp.value * (1 - .75 * sm(.82, 1, u));
  const z = hallCamZ(t, fitW), heroY = .2 + yo * .2, lu = sm(.72, 1, u);
  camera.fov = lerp(44, 30, sm(.7, 1, u));
  camera.position.set(.35 * Math.sin(u * 3.2) * (1 - lu), lerp(1.7, heroY, sm(.55, 1, u)), z);
  camera.lookAt(lerp(.25 * Math.sin(u * 3.2 + .6), 0, lu), lerp(1.3, yo, lu), lerp(z - 20, 0, lu));
  S4.environmentIntensity = lerp(.45, .8, sm(.8, 1, u)); S4.environmentRotation.set(.05, -.4 + u * .5, 0);
  setDOF(true, lerp(14, z, lu), .0011, .006);
  bloom.strength = .6; bloom.radius = .55; bloom.threshold = 1.0; grade.uniforms.uFade.value = 0;
  setAtmos3(t);
}
// ---- FINAL: a luz chega no logo, "DIGITAL EXPERIENCES", a frase, o botão e o clique
const cursorOn3 = t => ((t - T3.glide) % 1.0) < .5;
function frameFinal3(t) {
  frameA4(42.49); offShards(); hall.visible = true;
  const { fitW, yo } = heroCam3(), heroY = .2 + yo * .2;
  layoutHall(t, fitW); hallU.comet.value = .4; hallU.amp.value = 1 - sm(T3.logo, T3.logo + .6, t);
  comet.visible = cometBar.visible = t < T3.logo + .15; cometLight.intensity = 3.5 * hallU.amp.value;
  const wa = T3.logo, wb = T3.logo + .95;
  logoU.or.value = 1; logoU.hot.value = 0;
  logoU.wave.value = lerp(-LOGO_W / 2 - .5, LOGO_W / 2 + .5, seg(t, wa, wb, x => x * x * (3 - 2 * x)));
  logoU.band.value = sm(wa - .05, wa + .05, t) * (1 - sm(wb - .05, wb + .1, t));
  logoU.ign.value = t < T3.glide + .9 ? sm(T3.ign - .03, T3.ign + .08, t) : (cursorOn3(t) ? 1 : .08);
  const fF = fitDist(LOGO_W / (V ? .58 : .3), LOGO_H / .3, 30), vhF = 2 * fF * Math.tan(THREE.MathUtils.degToRad(15)), yF = V ? -.2 * vhF : -.28 * vhF;
  const e1 = seg(t, T3.logo, T3.glide, x => x), e = seg(t, T3.glide, T3.glide + .85, eio5), e2 = seg(t, T3.glide + .85, END, x => x);
  const hero = V3(.45 * e1, heroY, fitW * (1 - .05 * e1));
  const pos = hero.clone().lerp(V3(0, yF, fF), e); pos.z -= fF * .03 * e2;
  camera.position.copy(pos); camera.lookAt(0, lerp(yo, yF, e), 0);
  S4.environmentIntensity = lerp(.8, 1.1, sm(T3.logo, T3.logo + .5, t)); S4.environmentRotation.set(.05, .1 + .14 * Math.sin((t - T3.logo) * .45), 0);
  floorMirror.children.forEach(m => m.material.opacity = .18);
  if (t < T3.glide) setDOF(true, pos.distanceTo(V3(0, yo, .02)), .0011, .006); else setDOF(false);
  bloom.strength = .5; bloom.threshold = 1.05; grade.uniforms.uFade.value = 0;
  setAtmos3(t);
}

// ---- destaques (funções reais dos sites apontadas na tela)
const CALLS = [], _pv = V3(0, 0, 0);
function callout(def) {
  const el = document.createElement('div'); el.className = 'co';
  el.innerHTML = '<div class="ring"></div><div class="lin"></div><div class="dot"></div><div class="lab"></div>';
  el.querySelector('.lab').innerHTML = def.txt; ov.appendChild(el);
  def.el = el; def.ring = el.children[0]; def.lin = el.children[1]; def.dot = el.children[2]; def.lab = el.children[3]; CALLS.push(def); return def;
}
function updCallout(d, t) {
  const on = t >= d.t0 && t <= d.t1; d.el.style.display = on ? 'block' : 'none'; if (!on) return;
  const o = d.anchor(); o.updateMatrixWorld(true);
  _pv.copy(d.local || V3(0, 0, .01)).applyMatrix4(o.matrixWorld).project(camera);
  const x = (_pv.x * .5 + .5) * W, y = (-_pv.y * .5 + .5) * H;
  const a = eo5(clamp((t - d.t0) / .3)), b = eo5(clamp((t - d.t0 - .1) / .35)), c = eo5(clamp((t - d.t0 - .2) / .4)), q = sm(d.t1 - .22, d.t1, t);
  const side = d.side ?? (x > W / 2 ? -1 : 1), lw = d.lab.offsetWidth, lh = d.lab.offsetHeight;
  let ex = x + side * 110 * PX, ey = d.ly != null ? d.ly * H : y + (d.dy ?? -130) * PX;
  let lx = side < 0 ? ex - lw : ex; lx = clamp(lx, 36 * PX, W - lw - 36 * PX); ex = side < 0 ? lx + lw : lx;
  const ly = ey - lh / 2;
  d.dot.style.left = x + 'px'; d.dot.style.top = y + 'px'; d.dot.style.transform = `scale(${a})`;
  const rp = clamp((t - d.t0) / .7); d.ring.style.left = x + 'px'; d.ring.style.top = y + 'px'; d.ring.style.transform = `scale(${1 + rp * 3.2})`; d.ring.style.opacity = (1 - rp) * a;
  const len = Math.hypot(ex - x, ey - y), ang = Math.atan2(ey - y, ex - x);
  d.lin.style.left = x + 'px'; d.lin.style.top = y + 'px'; d.lin.style.width = len + 'px'; d.lin.style.transform = `rotate(${ang}rad) scaleX(${b})`;
  d.lab.style.left = lx + 'px'; d.lab.style.top = ly + 'px'; d.lab.style.opacity = c; d.lab.style.transform = `translateY(${(1 - c) * 14}px)`;
  d.el.style.opacity = 1 - q;
}
// ---- chamada final: botão, contato e o clique
let CTA;
const CURSOR_SVG = '<svg viewBox="0 0 32 32"><path d="M6 3 L6 27 L12.2 21 L16.6 30.5 L20.8 28.7 L16.5 19.4 L25 19.4 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
function buildCTA() {
  const el = document.createElement('div'); el.className = 'cta'; el.innerHTML = '<span>Solicite seu projeto</span><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ct = document.createElement('div'); ct.className = 'contato'; ct.innerHTML = 'WhatsApp <span>(11) 96465-0141</span>&nbsp;&nbsp;·&nbsp;&nbsp;@gudev.ofc';
  const rip = document.createElement('div'); rip.className = 'rip';
  const cur = document.createElement('div'); cur.className = 'cur'; cur.innerHTML = CURSOR_SVG;
  ov.append(el, ct, rip, cur); CTA = { el, ct, rip, cur };
}
const CTA_T = 30.9, CLICK_T = 31.95;
function updCTA(t) {
  const on = t >= CTA_T - .01;
  CTA.el.style.display = on ? 'flex' : 'none'; CTA.ct.style.display = on ? 'block' : 'none'; CTA.rip.style.display = on ? 'block' : 'none'; CTA.cur.style.display = on ? 'block' : 'none';
  if (!on) return;
  const y = (V ? .655 : .735) * H, a = clamp((t - CTA_T) / .55), sp = a <= 0 ? 0 : 1 - Math.exp(-7 * a) * Math.cos(10 * a);
  const press = t > CLICK_T ? 1 - .055 * Math.sin(Math.PI * clamp((t - CLICK_T) / .22)) : 1;
  CTA.el.style.top = y + 'px'; CTA.el.style.opacity = clamp(a * 3);
  CTA.el.style.transform = `translate(-50%,-50%) scale(${(.72 + .28 * sp) * press})`;
  CTA.el.style.filter = a < .3 ? `blur(${(1 - a / .3) * 8}px)` : 'none';
  const glow = t > CLICK_T ? Math.exp(-(t - CLICK_T) * 2.2) : 0;
  CTA.el.style.boxShadow = `0 0 0 1px rgba(255,255,255,.12) inset,0 18px 60px rgba(240,97,45,${.35 + .5 * glow}),0 0 ${40 + 80 * glow}px rgba(255,120,60,${.25 + .5 * glow})`;
  const c = eo5(clamp((t - CTA_T - .32) / .5)); CTA.ct.style.top = (y + (V ? 112 : 92) * PX) + 'px'; CTA.ct.style.opacity = c * .9; CTA.ct.style.transform = `translateY(${(1 - c) * 16}px)`;
  // cursor: entra, vai até o botão e clica
  const m = seg(t, CLICK_T - .62, CLICK_T - .04, eio), cx0 = W * .86, cy0 = H * (V ? .86 : .93), cx1 = W / 2 + 70 * PX, cy1 = y + 12 * PX;
  const cvis = clamp((t - (CLICK_T - .7)) / .15);
  CTA.cur.style.left = lerp(cx0, cx1, m) + 'px'; CTA.cur.style.top = lerp(cy0, cy1, m) + 'px'; CTA.cur.style.opacity = cvis * (1 - sm(CLICK_T + 1.1, CLICK_T + 1.5, t));
  CTA.cur.style.transform = `scale(${t > CLICK_T ? 1 - .14 * Math.sin(Math.PI * clamp((t - CLICK_T) / .2)) : 1})`;
  const r = clamp((t - CLICK_T) / .65), R0 = 300 * PX * eo(r);
  CTA.rip.style.left = (cx1 - R0) + 'px'; CTA.rip.style.top = (cy1 - R0) + 'px'; CTA.rip.style.width = CTA.rip.style.height = 2 * R0 + 'px'; CTA.rip.style.opacity = t > CLICK_T ? (1 - r) * .9 : 0;
}

// ---------------------------------------------------------------- textos
function buildTexts() {
  const S = (V ? 1 : .9);
  block({ t0: 4.25, t1: 6.75, y: V ? .75 : .8, out: .45, d3: true, lines: [{ c: 's', size: 66 * S, w: [['NÓS', 4.3], ['TRANSFORMAMOS', 4.42]] }, { c: 's', size: 66 * S, w: [['IDEIAS', 4.75], ['EM', 4.87]] }, { c: 'i', size: 136 * S, mt: 2, w: [['experiências.', 5.15]] }] });
  block({ t0: 20.3, t1: 22.75, y: V ? .715 : .78, out: .35, d3: true, lines: [{ c: 's', size: 56 * S, w: [['SEU', 20.35], ['NEGÓCIO', 20.47], ['MERECE', 20.6]] }, { c: 'i', size: 86 * S, mt: 2, w: [['uma', 20.85], ['experiência', 20.95]] }, { c: 'i', size: 86 * S, w: [['digital', 21.12], ['à', 21.25], ['altura.', 21.33]] }] });
  block({ t0: 23.3, t1: 25.5, y: V ? .2 : .2, out: .35, d3: true, lines: [{ c: 's', size: 62 * S, w: [['DESIGN', 23.35], ['QUE', 23.47], ['IMPRESSIONA.', 23.6]] }, { c: 'i', size: 96 * S, mt: 6, w: [['Experiências', 24.0]] }, { c: 'i', size: 96 * S, w: [['que', 24.15], ['conectam.', 24.27]] }] });
  block({ t0: 27.1, t1: 29.35, y: V ? .56 : .72, out: .35, drift: 0, dur: .9, lines: [{ c: 'url', size: 42 * S, ls: .42, w: [['DIGITAL', 27.15], ['EXPERIENCES', 27.35]] }] });
  block({ t0: 29.6, t1: 99, y: V ? .5 : .54, cut: true, drift: 0, d3: true, lines: [{ c: 's', size: 56 * S, w: [['SEU', 29.65], ['PRÓXIMO', 29.77], ['CLIENTE', 29.89]] }, { c: 's', size: 56 * S, w: [['PODE', 30.01], ['ESTAR', 30.13]] }, { c: 'i', size: 100 * S, mt: 4, w: [['a', 30.3], ['um', 30.38], ['clique', 30.46], ['de', 30.58], ['distância.', 30.66]] }] });
  tag({ t0: 8.7, t1: 11.6, n: '01', title: 'Katraka', desc: 'Oficina VW a ar · Tatuapé, SP' });
  tag({ t0: 12.55, t1: 15.6, n: '02', title: 'Andrade Ferro e Aço', desc: 'Ferro e aço sob medida · São Paulo' });
  tag({ t0: 16.55, t1: 19.5, n: '03', title: 'Péçaí', desc: 'Açaí no atacado · Guarulhos, SP' });
  callout({ t0: 9.2, t1: 10.3, txt: 'Orçamento direto no <b>WhatsApp</b>', anchor: () => DEV.k.ui[2] });
  callout({ t0: 14.4, t1: 15.6, txt: 'A armação se monta <b>na rolagem</b>', anchor: () => DEV.a.scr, local: V3((.7 - .5) * LT.sw, (.5 - .45) * LT.sh, .01), ly: V ? .245 : null, side: V ? undefined : 1, dy: -170 });
  callout({ t0: 18.35, t1: 19.15, txt: 'Pedido de atacado pelo <b>WhatsApp</b>', anchor: () => DEV.p.ui[0], dy: V ? 215 : 150 });
  buildCTA();
}

// ---------------------------------------------------------------- montagem
let ENV_S, ENV_V, ENV_L, ENV_O;
async function init() {
  await Promise.all(['300', '600'].map(w => document.fonts.load(`${w} 40px IT`)).concat([document.fonts.load('italic 40px IS'), document.fonts.load('500 40px IT')]));
  ENV_V = envVoid(); ENV_S = await envStudio(.2, 2.0, .35, 0, 2.2); ENV_L = await envStudio(.09, 2.8, .2, 1.35); ENV_O = await envStudio(.06, 2.8, .2, 1.35, 6); mats();
  const J = await (await fetch('assets/logo-paths.json')).json();
  UIJ = await (await fetch('assets/ui/recortes.json')).json();
  const logoImg = await loadImg('assets/logo.png');
  buildA1(ENV_V);
  mobA2 = mob; buildA2();
  buildA3(); buildA4(J, logoImg); S4.environment = ENV_O; buildA0(); buildProjLights(); await buildHall(); buildTexts();
  await setScreen(screen2U.uMap.value, 'katraka', 0);
  // compila tudo antes do 1º quadro
  for (const s of [S1, S2, S3, S4]) renderer.compile(s, camera);
}
window.EVENTS = EVENTS;
window.RENDER = () => composer.render();
window.DBG = () => ({ S4, ring4, burst4, haze, floorMirror, LOGO, bloom, bokeh, grade, shards });
window.seek = async t => {
  camera.fov = 30;
  if (t < T3.layers) frameOpen3(t);
  else if (t < T3.projects) frameA2(pw(t, MAP2));
  else if (t < T3.hall) await frameA3(pw(t, MAP3));
  else if (t < T3.logo) frameHall3(t);
  else frameFinal3(t);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const [fl, fc] = flash(t); grade.uniforms.uFlash.value = fl; grade.uniforms.uFC.value.set(...fc);
  grade.uniforms.uSt.value.set(...streak(t));
  composer.render();
  BLOCKS.forEach(d => updBlock(d, t)); TAGS.forEach(d => updTag(d, t)); CALLS.forEach(d => updCallout(d, t)); updCTA(t);
};
// clarões curtos nos cortes (quentes nos da marca) e o feixe que cruza a tela entre os projetos
function flash(t) {
  for (const [t0, a, c] of [[T3.shatter, .1, [1, .72, .5]], [T3.layers, .28, [1, .72, .5]], [T3.projects, .2, [1, 1, 1]], [T3.logo, .08, [1, .72, .5]]]) if (t >= t0 && t - t0 < .25) return [a * Math.exp(-(t - t0) * 26), c];
  return [0, [1, 1, 1]];
}
function streak(t) {
  for (const c of [12.0, 16.0, 19.95]) { const u = (t - (c - .3)) / .6; if (u > 0 && u < 1) return [lerp(-.35, 1.35, u), .75 * Math.sin(Math.PI * u)]; }
  return [0, 0];
}
window.ready = init().then(() => true).catch(e => { console.error('INIT', e.message, e.stack); throw e; });
