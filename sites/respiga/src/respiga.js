/* RESPIGA · marcenaria fictícia (conceito GuDev, 21/12/2026)
   Cadeira 3D gerada no Tripo (texto → 3D, em 13 peças, sem textura).
   A madeira e a palhinha são shader: veio no espaço da cadeira, trama que se tece, óleo pintado num grid 3D.
   Build: NODE_PATH=<pasta>/node_modules node build.mjs  →  js/respiga.js */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ====================== TROQUE AQUI ====================== */
const WHATS = '5511964650141'; // WhatsApp da GuDev (marca fictícia)
const MADEIRAS = {
  freijo:   { nome: 'Freijó',     c1: '#caa77a', c2: '#a07c52', anel: 46, fig: 0.7, poro: 0.22 },
  marfim:   { nome: 'Pau-marfim', c1: '#e6d4ae', c2: '#cdb487', anel: 38, fig: 0.35, poro: 0.12 },
  cumaru:   { nome: 'Cumaru',     c1: '#9c6a46', c2: '#6c4127', anel: 60, fig: 0.9, poro: 0.30 },
  imbuia:   { nome: 'Imbuia',     c1: '#7d5c40', c2: '#3f2918', anel: 30, fig: 2.0, poro: 0.26 },
};
/* Passos da montagem: índice da peça do Tripo (ver DIRECAO.md) */
const PASSOS = [[6, 7, 8, 9], [10], [2, 0], [1, 5], [3, 4]];
const PALHA = { 0: 0, 5: 1 }; // peça → plano (0 = assento xz, 1 = encosto zy)
const ESCONDE = [11, 12]; // cópias internas dos painéis (o Tripo fez o painel em 2 camadas)
/* Tempos (números do Nook e do Ravel) */
const T = { trocaSai: 0.42, trocaVolta: 0.8, tau: 0.1, arrasto: 2.4 };
/* ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (v, a, b) => clamp((v - a) / (b - a));
const eOut = (k) => 1 - Math.pow(1 - k, 3);
const eIO = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const celular = () => innerWidth < 760 || innerHeight > innerWidth * 1.15;
const toque = matchMedia('(hover: none)').matches;

/* ---------- estado ---------- */
const estado = { madeira: 'freijo', oleado: 100, iniciais: '', gravado: false };

/* ========================== 3D ========================== */
const canvas = $('#palco');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const cena = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
cena.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
const alvoCam = new THREE.Vector3(0, 0.47, 0);

// luz de janela (quente, de lado) + preenchimento frio
const sol = new THREE.DirectionalLight(0xfff1dc, 2.4);
sol.position.set(1.6, 3.2, 2.2);
sol.castShadow = true;
sol.shadow.mapSize.set(celular() ? 1024 : 2048, celular() ? 1024 : 2048);
Object.assign(sol.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 0.5, far: 8 });
sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02; sol.shadow.radius = 6;
cena.add(sol);
cena.add(new THREE.HemisphereLight(0xf6efe4, 0xb39a7c, 0.55));

// chão: só a sombra (o papel da página é o chão)
const chao = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ color: 0x3a2818, opacity: 0.26 }));
chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true;
// sombra de contato (canvas radial), embaixo da sombra do sol
const contato = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  r.addColorStop(0, 'rgba(40,26,14,.55)'); r.addColorStop(1, 'rgba(40,26,14,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.001; return m;
})();

const pivo = new THREE.Group(); // gira e escala (pose)
const mundo = new THREE.Group(); // chão + cadeira, se move junto
mundo.add(chao, contato, pivo);
cena.add(mundo);

/* ---------- grid 3D do óleo (48³) no espaço da cadeira ---------- */
const OG = 48;
const oleoDados = new Uint8Array(OG * OG * OG);
const oleoTex = new THREE.Data3DTexture(oleoDados, OG, OG, OG);
oleoTex.format = THREE.RedFormat; oleoTex.type = THREE.UnsignedByteType;
oleoTex.minFilter = oleoTex.magFilter = THREE.LinearFilter; oleoTex.unpackAlignment = 1; oleoTex.needsUpdate = true;
const OMIN = new THREE.Vector3(-0.42, -0.53, -0.4), OMAX = new THREE.Vector3(0.42, 0.53, 0.4);
let superficie = null; // células que tocam a cadeira (pra % oleada)

const U = { // uniforms compartilhados
  uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() },
  uAnel: { value: 34 }, uFig: { value: 0.8 }, uPoro: { value: 0.3 },
  uOleoTudo: { value: 1 }, uOleo: { value: oleoTex }, uOMin: { value: OMIN }, uOMax: { value: OMAX },
  uTrama: { value: 1 }, uDebug: { value: 0 },
};
function aplicaMadeira(k) {
  const m = MADEIRAS[k];
  U.uC1.value.set(m.c1).convertSRGBToLinear(); U.uC2.value.set(m.c2).convertSRGBToLinear();
  U.uAnel.value = m.anel; U.uFig.value = m.fig; U.uPoro.value = m.poro;
}
aplicaMadeira(estado.madeira);

const GLSL_RUIDO = /* glsl */`
float rh(vec3 p){ p = fract(p*0.3183099+.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float rn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(rh(i),rh(i+vec3(1,0,0)),f.x),mix(rh(i+vec3(0,1,0)),rh(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(rh(i+vec3(0,0,1)),rh(i+vec3(1,0,1)),f.x),mix(rh(i+vec3(0,1,1)),rh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float rf(vec3 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*rn(p); p*=2.03; a*=0.5; } return s; }`;

function materialMadeira(eixo, centro, base, plano) {
  const ehPalha = plano !== undefined;
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0, side: ehPalha ? THREE.DoubleSide : THREE.FrontSide });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, {
      uEixo: { value: eixo }, uCentro: { value: centro }, uBase: { value: base },
      uPlano: { value: plano ?? -1 }, uPMin: { value: new THREE.Vector2() }, uPMax: { value: new THREE.Vector2() },
    });
    mat.userData.sh = sh;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 uBase; varying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = (uBase * vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec3 uC1, uC2, uEixo, uCentro, uOMin, uOMax; uniform float uAnel, uFig, uPoro, uOleoTudo, uTrama, uDebug, uPlano;
uniform vec2 uPMin, uPMax; uniform highp sampler3D uOleo; varying vec3 vObj;
${GLSL_RUIDO}
float fio(float x, float w){ float d = abs(fract(x)-0.5); return smoothstep(w, w*0.55, d); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float oleo = uOleoTudo;
oleo = max(oleo, texture(uOleo, (vObj-uOMin)/(uOMax-uOMin)).r);
vec3 cor; float rug;
if (uPlano < -0.5) {
  // ---- madeira: anéis em volta de um eixo fora da peça (corte tangencial) + poros ao longo do veio
  vec3 p = vObj; float ao = dot(p, uEixo); vec3 pe = p - uEixo*ao;
  vec3 c0 = uCentro - uEixo*dot(uCentro, uEixo);
  vec3 lado = normalize(cross(uEixo, vec3(0.31,0.77,0.55)));
  float r = length(pe - (c0 + lado*0.27));
  r += (rf(vec3(ao*5.0, pe.x*9.0, pe.z*9.0+pe.y*9.0)) - 0.5) * 0.022 * uFig;
  float anel = fract(r * uAnel);
  float tardio = smoothstep(0.55, 0.92, anel) * (1.0 - smoothstep(0.92, 1.0, anel));
  float poro = rn(vec3(ao*7.0, dot(pe, lado)*260.0, dot(pe, cross(uEixo,lado))*260.0));
  poro = smoothstep(0.62, 0.95, poro);
  float mancha = rf(p*vec3(6.0)+3.1);
  cor = mix(uC1, uC2, clamp(tardio*0.55 + poro*uPoro + (mancha-0.5)*0.3, 0.0, 1.0));
  rug = 0.0;
} else {
  // ---- palhinha: 6 passadas (2 verticais, 2 horizontais, 2 diagonais) que crescem com uTrama
  vec2 q = uPlano < 0.5 ? vObj.xz : vObj.zy;
  vec2 k = (q - uPMin) / (uPMax - uPMin);
  float cel = 0.026;
  vec2 g = q / cel;
  float v1 = fio(g.x - 0.12, 0.10), v2 = fio(g.x + 0.12, 0.10);
  float h1 = fio(g.y - 0.12, 0.10), h2 = fio(g.y + 0.12, 0.10);
  float d1 = fio((g.x + g.y) * 0.7071, 0.11), d2 = fio((g.x - g.y) * 0.7071, 0.11);
  float t = uTrama * 6.0;
  float a = 0.0;
  a = max(a, v1 * step(k.y, clamp(t - 0.0, 0.0, 1.0)));
  a = max(a, h1 * step(k.x, clamp(t - 1.0, 0.0, 1.0)));
  a = max(a, v2 * step(1.0 - k.y, clamp(t - 2.0, 0.0, 1.0)));
  a = max(a, h2 * step(1.0 - k.x, clamp(t - 3.0, 0.0, 1.0)));
  a = max(a, d1 * step(k.x, clamp(t - 4.0, 0.0, 1.0)));
  a = max(a, d2 * step(1.0 - k.x, clamp(t - 5.0, 0.0, 1.0)));
  float borda = step(k.x, 0.025) + step(0.975, k.x) + step(k.y, 0.025) + step(0.975, k.y);
  a = max(a, clamp(borda, 0.0, 1.0) * step(0.01, uTrama));
  if (a < 0.5) discard;
  float fib = rn(vec3(q*vec2(900.0, 40.0), 1.0));
  cor = mix(vec3(0.62,0.44,0.22), vec3(0.85,0.68,0.42), 0.55 + fib*0.45) * (0.82 + 0.18*a);
  oleo = 0.4; rug = 0.0;
}
// cru (lixado) x oleado
float lum = dot(cor, vec3(0.299,0.587,0.114));
vec3 cru = mix(cor, vec3(lum), 0.34) * 1.14 + 0.02;
vec3 ole = pow(cor, vec3(1.07)) * 0.9;
diffuseColor.rgb = mix(cru, ole, oleo);
if (uDebug > 0.5) diffuseColor.rgb = uC1;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = mix(0.82, 0.34, oleo);`);
  };
  return mat;
}

/* ---------- carregar a cadeira ---------- */
const pecas = []; // { mesh, passo, dir, rotEixo, base }
let cadeira = null;
function b64(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }

const pronta = (async () => {
  await MeshoptDecoder.ready;
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await new Promise((res, rej) => loader.parse(b64(window.RESPIGA_GLB), '', res, rej));
  cadeira = gltf.scene; cadeira.updateMatrixWorld(true);
  const centroCad = new THREE.Box3().setFromObject(cadeira).getCenter(new THREE.Vector3());
  const passoDe = {}; PASSOS.forEach((ids, i) => ids.forEach((id) => (passoDe[id] = i)));
  const malhas = []; cadeira.traverse((o) => o.isMesh && malhas.push(o));
  for (const m of malhas) {
    const id = +(m.name.match(/(\d+)$/) || m.parent.name.match(/(\d+)$/) || [0, -1])[1];
    const base = m.matrixWorld.clone(); // geometria → espaço da cadeira
    const bb = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(base);
    const tam = bb.getSize(new THREE.Vector3()); const c = bb.getCenter(new THREE.Vector3());
    const eixo = tam.x >= tam.y && tam.x >= tam.z ? new THREE.Vector3(1, 0, 0) : tam.y >= tam.z ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
    if (ESCONDE.includes(id)) { m.visible = false; continue; }
    const plano = PALHA[id];
    const mat = materialMadeira(eixo, c, base, plano);
    m.material = mat; m.castShadow = plano === undefined; m.receiveShadow = true;
    if (plano !== undefined) {
      const pmin = plano === 0 ? new THREE.Vector2(bb.min.x, bb.min.z) : new THREE.Vector2(bb.min.z, bb.min.y);
      const pmax = plano === 0 ? new THREE.Vector2(bb.max.x, bb.max.z) : new THREE.Vector2(bb.max.z, bb.max.y);
      m.userData.pmin = pmin; m.userData.pmax = pmax;
    }
    const dir = c.clone().sub(centroCad); dir.y = dir.y * 0.9 + (passoDe[id] === 0 ? -0.2 : 0.06); dir.normalize();
    const rotEixo = new THREE.Vector3(Math.sin(id * 1.7), Math.cos(id * 2.3), Math.sin(id * 0.9)).normalize();
    pecas.push({ mesh: m, id, passo: passoDe[id] ?? -1, palha: plano !== undefined, dir, rotEixo, pos0: m.position.clone(), quat0: m.quaternion.clone(), centro: c });
  }
  // a palhinha viaja junto com o seu quadro (0 com o assento 2, 5 com o encosto 1)
  for (const [filho, pai] of [[0, 2], [5, 1]]) { const f = pecas.find((p) => p.id === filho), q = pecas.find((p) => p.id === pai); if (f && q) { f.dir = q.dir; f.rotEixo = q.rotEixo; } }
  // a cadeira tem 1 m de altura no arquivo, com o pé em y = −0,5
  cadeira.position.y = 0.5;
  pivo.add(cadeira);
  // células de superfície (pra % de óleo)
  superficie = new Uint8Array(OG * OG * OG); let n = 0;
  const v = new THREE.Vector3();
  for (const p of pecas) {
    if (p.palha) continue;
    const pos = p.mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 3) {
      v.fromBufferAttribute(pos, i).applyMatrix4(p.mesh.matrixWorld);
      const ix = celula(v); if (ix >= 0 && !superficie[ix]) { superficie[ix] = 1; n++; }
    }
  }
  superficie.total = n;
  // passa os limites dos planos da palhinha
  for (const p of pecas) if (p.palha) {
    const fix = () => { const sh = p.mesh.material.userData.sh; if (sh) { sh.uniforms.uPMin.value.copy(p.mesh.userData.pmin); sh.uniforms.uPMax.value.copy(p.mesh.userData.pmax); } };
    p.mesh.onBeforeRender = fix;
  }
  renderer.compile(cena, camera);
  return true;
})();

function celula(v) {
  const x = Math.floor(((v.x - OMIN.x) / (OMAX.x - OMIN.x)) * OG), y = Math.floor(((v.y - OMIN.y) / (OMAX.y - OMIN.y)) * OG), z = Math.floor(((v.z - OMIN.z) / (OMAX.z - OMIN.z)) * OG);
  if (x < 0 || y < 0 || z < 0 || x >= OG || y >= OG || z >= OG) return -1;
  return x + y * OG + z * OG * OG;
}
function pintaOleo(p) { // p no espaço da cadeira
  const r = 0.065, cel = (OMAX.x - OMIN.x) / OG, rc = Math.ceil(r / cel) + 1;
  const cx = Math.floor(((p.x - OMIN.x) / (OMAX.x - OMIN.x)) * OG), cy = Math.floor(((p.y - OMIN.y) / (OMAX.y - OMIN.y)) * OG), cz = Math.floor(((p.z - OMIN.z) / (OMAX.z - OMIN.z)) * OG);
  for (let z = cz - rc; z <= cz + rc; z++) for (let y = cy - rc; y <= cy + rc; y++) for (let x = cx - rc; x <= cx + rc; x++) {
    if (x < 0 || y < 0 || z < 0 || x >= OG || y >= OG || z >= OG) continue;
    const wx = OMIN.x + (x + 0.5) * cel, wy = OMIN.y + (y + 0.5) * ((OMAX.y - OMIN.y) / OG), wz = OMIN.z + (z + 0.5) * ((OMAX.z - OMIN.z) / OG);
    const d = Math.hypot(wx - p.x, wy - p.y, wz - p.z);
    const k = clamp(1 - d / r) * 255;
    const i = x + y * OG + z * OG * OG;
    if (k > oleoDados[i]) oleoDados[i] = Math.min(255, oleoDados[i] + k * 0.9);
  }
  oleoTex.needsUpdate = true;
}
function porcentagemOleo() {
  if (!superficie) return 0; let s = 0;
  for (let i = 0; i < superficie.length; i++) if (superficie[i] && oleoDados[i] > 90) s++;
  return Math.round((s / superficie.total) * 100);
}
function limpaOleo() { oleoDados.fill(0); oleoTex.needsUpdate = true; }

/* ====================== POSES PELA ROLAGEM ====================== */
// cada âncora: elemento + fração dele (0 = topo na tela, 1 = fim) → pose
const POSES = () => celular() ? {
  hero:     { x: 0.0,  y: -0.07, s: 0.7,  ry: 0.55, rx: 0 },
  monta:    { x: 0.0,  y: 0.13,  s: 0.74, ry: 0.35, rx: 0 },
  palha:    { x: 0.0,  y: 0.15,  s: 0.9,  ry: 0.85, rx: 0.42 },
  madeira:  { x: 0.0,  y: 0.15,  s: 0.95, ry: 0.6, rx: 0 },
  some:     { x: 0.0,  y: -1.0,  s: 0.8,  ry: 0.3, rx: 0 },
  fim:      { x: 0.0,  y: 0.2,   s: 0.6,  ry: 0.4, rx: 0 },
} : {
  hero:     { x: 0.2,  y: 0.02,  s: 1.0,  ry: 0.55, rx: 0 },
  monta:    { x: 0.18, y: -0.04, s: 0.92, ry: 0.3, rx: 0 },
  palha:    { x: 0.16, y: -0.02, s: 1.18, ry: 0.85, rx: 0.42 },
  madeira:  { x: -0.17,y: 0.0,   s: 1.0,  ry: 0.6, rx: 0 },
  some:     { x: -0.17,y: -1.0,  s: 0.9,  ry: 0.3, rx: 0 },
  fim:      { x: 0.26, y: -0.06, s: 0.5,  ry: 0.5, rx: 0 },
};
let ancoras = [];
function mede() {
  const P = POSES(); const top = (el) => el.getBoundingClientRect().top + scrollY;
  const h = innerHeight;
  const ec = (id) => document.getElementById(id);
  const mo = ec('montagem'), pa = ec('palhinha'), ma = ec('madeira'), pr = ec('processo'), ro = ec('rodape');
  ancoras = [
    [0, P.hero],
    [top(mo) - h * 0.35, P.hero],
    [top(mo) + h * 0.15, P.monta],
    [top(mo) + mo.offsetHeight - h * 1.1, P.monta],
    [top(pa), P.palha],
    [top(pa) + pa.offsetHeight - h * 1.2, P.palha],
    [top(ma) - h * 0.1, P.madeira],
    [top(ma) + ma.offsetHeight - h * 0.95, P.madeira],
    [top(pr) + h * 0.1, P.some],
    [top(ro) - h * 0.6, P.some],
    [top(ro) + ro.offsetHeight - h, P.fim],
  ];
  medidas.mo = [top(mo), mo.offsetHeight]; medidas.pa = [top(pa), pa.offsetHeight]; medidas.ma = [top(ma), ma.offsetHeight];
  medidas.max = document.documentElement.scrollHeight - h;
}
const medidas = {};
function poseEm(sy) {
  const a = ancoras; if (!a.length) return POSES().hero;
  if (sy <= a[0][0]) return a[0][1];
  for (let i = 1; i < a.length; i++) if (sy <= a[i][0]) {
    const k = eIO(seg(sy, a[i - 1][0], a[i][0])); const p = a[i - 1][1], q = a[i][1];
    return { x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), s: lerp(p.s, q.s, k), ry: lerp(p.ry, q.ry, k), rx: lerp(p.rx, q.rx, k) };
  }
  return a[a.length - 1][1];
}
// progresso de uma seção presa (0 quando o topo encosta, 1 quando o fim sai)
const prog = (m, sy) => (m ? clamp((sy - m[0]) / Math.max(1, m[1] - innerHeight)) : 0);

/* ====================== RENDER ====================== */
let W = 0, H = 0;
function tamanho() {
  W = innerWidth; H = innerHeight;
  const dpr = Math.min(devicePixelRatio, celular() ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
  camera.aspect = W / H;
  const dist = celular() ? 5.4 : 4.3;
  camera.position.set(dist * 0.72, 1.55, dist * 0.69);
  camera.lookAt(alvoCam);
  camera.updateProjectionMatrix();
  mede();
}

const qX = new THREE.Quaternion(), qY = new THREE.Quaternion(), EIXO_Y = new THREE.Vector3(0, 1, 0), EIXO_DIR = new THREE.Vector3(0.69, 0, -0.72).normalize();
const rot = { usuario: 0, vel: 0, arrastando: false };
let syS = scrollY; // rolagem suavizada (Ravel: τ = 0,1 s)
let tAnt = performance.now();
let trocaBlur = 0;
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
let poseAtual = POSES().hero;
let montaPasso = -1, palhaPasso = -1;
const rotulos = $$('.passo'), passadas = $$('.passada');

// desenha só quando algo muda (rolagem, dedo, animação): parada, a GPU descansa
let acordadoAte = 0;
const acorda = (ms = 700) => { acordadoAte = Math.max(acordadoAte, performance.now() + ms); };
['scroll', 'pointermove', 'pointerdown', 'pointerup', 'wheel', 'touchmove', 'keydown', 'resize'].forEach((ev) => addEventListener(ev, () => acorda(), { passive: true }));
addEventListener('click', () => acorda(1600), { passive: true });
function quadro(t) {
  requestAnimationFrame(quadro);
  const dt = Math.min(0.05, (t - tAnt) / 1000); tAnt = t;
  const alvo = scrollY;
  const mexendo = Math.abs(alvo - syS) > 0.3 || Math.abs(rot.vel) > 1e-3 || rot.arrastando || Math.abs(mouse.x - mouse.sx) + Math.abs(mouse.y - mouse.sy) > 1e-3 || trocaBlur > 0;
  if (!mexendo && t > acordadoAte) return;
  syS = reduz ? alvo : syS + (alvo - syS) * (1 - Math.exp(-dt / T.tau));
  if (Math.abs(alvo - syS) < 0.3) syS = alvo;
  const sy = syS;

  // inércia do giro
  if (!rot.arrastando) { rot.usuario += rot.vel * dt; rot.vel *= Math.pow(0.04, dt); }
  mouse.sx += (mouse.x - mouse.sx) * (1 - Math.exp(-dt / 0.35)); mouse.sy += (mouse.y - mouse.sy) * (1 - Math.exp(-dt / 0.35));

  const p = poseEm(sy); poseAtual = p;
  // montagem: explode nos primeiros 12%, monta passo a passo até 90%
  const pm = prog(medidas.mo, sy);
  const abre = reduz ? 0 : eOut(seg(pm, 0.0, 0.12));
  const A = seg(pm, 0.14, 0.9); // montagem 0..1
  const pp = prog(medidas.pa, sy);
  // trama: inteira no topo; some quando a cadeira abre; tece na seção da palhinha
  const moTop = medidas.mo?.[0] ?? 1e9;
  U.uTrama.value = reduz ? 1 : sy < moTop ? 1 : pm < 1 ? 1 - abre : seg(pp, 0.08, 0.88);

  for (const pc of pecas) {
    let e = 0;
    if (pc.passo >= 0 && pm > 0 && pm < 1) {
      const k = eOut(seg(A * PASSOS.length, pc.passo, pc.passo + 1));
      e = abre * (1 - k);
    }
    pc.mesh.position.copy(pc.pos0).addScaledVector(pc.dir, e * 0.4);
    pc.mesh.quaternion.copy(pc.quat0); if (e > 0) pc.mesh.rotateOnAxis(pc.rotEixo, e * 0.6);
  }
  // rótulos dos passos
  const passo = pm <= 0.12 ? -1 : Math.min(PASSOS.length - 1, Math.floor(A * PASSOS.length - 0.001));
  if (passo !== montaPasso) { montaPasso = passo; rotulos.forEach((r, i) => r.classList.toggle('ativo', i === passo)); $('#encaixe')?.setAttribute('data-passo', passo); }
  const dentro = A * PASSOS.length - Math.max(0, passo); $('#encaixe')?.style.setProperty('--k', passo < 0 ? 0 : eOut(clamp(dentro)));
  const pa2 = Math.min(5, Math.floor(seg(pp, 0.08, 0.88) * 6 - 0.001));
  if (pa2 !== palhaPasso) { palhaPasso = pa2; passadas.forEach((r, i) => r.classList.toggle('ativo', i <= pa2 && pp > 0.08)); const gn = $('.grande'); if (gn) gn.textContent = pp > 0.08 ? String(Math.max(1, pa2 + 1)) : '0'; }

  // pose → cena
  const sGiro = sy * 0.00012; // gira um pouco com a rolagem
  qY.setFromAxisAngle(EIXO_Y, p.ry + rot.usuario + (celular() ? 0 : mouse.sx * 0.12) + sGiro);
  qX.setFromAxisAngle(EIXO_DIR, p.rx * 0.75);
  pivo.quaternion.copy(qX).multiply(qY);
  pivo.position.set(0, p.rx * 0.28, 0);
  document.documentElement.style.setProperty('--chao', (1 - seg(sy, 0, innerHeight * 0.55)).toFixed(3));
  const trocaS = (1 - trocaBlur * 0.06) * (1 - abre * (pm < 1 ? 0.2 : 0) * (1 - A));
  pivo.scale.setScalar(p.s * trocaS);
  camera.setViewOffset(W, H, -p.x * W, p.y * H + mouse.sy * 8, W, H);
  canvas.style.filter = trocaBlur > 0.01 ? `blur(${(trocaBlur * 10).toFixed(1)}px)` : '';
  // sombra acompanha a cadeira levantando (rx)
  chao.material.opacity = 0.26 * (1 - p.rx * 1.6) * clamp(1 + p.y * 1.5);
  contato.material.opacity = clamp(1 - p.rx * 2);

  linhaChao(p);
  trilho(sy);
  renderer.render(cena, camera);
}

/* ---------- linha de giz do chão (DOM) presa ao pé da cadeira ---------- */
const vTmp = new THREE.Vector3();
function linhaChao(p) {
  const el = $('#linha-chao'); if (!el) return;
  pivo.updateMatrixWorld();
  vTmp.set(0, 0, 0).applyMatrix4(pivo.matrixWorld).project(camera);
  const y = (-vTmp.y * 0.5 + 0.5) * H;
  el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
  window.__yChao = y;
}

/* ---------- trilho com o lápis (Ravel) ---------- */
function trilho(sy) {
  const k = medidas.max ? clamp(sy / medidas.max) : 0;
  document.documentElement.style.setProperty('--prog', k.toFixed(4));
}

/* ====================== INTERAÇÕES ====================== */
// girar arrastando (fica onde soltou; 2,4 rad por largura de tela, Nook)
function giro(area) {
  let x0 = 0, xAnt = 0, tA = 0, ativo = false, oleando = false;
  area.addEventListener('pointerdown', (e) => {
    if (area.dataset.oleo === '1' && modoOleo) { oleando = true; area.setPointerCapture(e.pointerId); oleaEm(e); return; }
    ativo = true; rot.arrastando = true; x0 = xAnt = e.clientX; tA = performance.now(); rot.vel = 0; area.setPointerCapture(e.pointerId);
  });
  area.addEventListener('pointermove', (e) => {
    if (oleando) { oleaEm(e); return; }
    if (!ativo) return;
    const dx = e.clientX - xAnt; xAnt = e.clientX; const agora = performance.now();
    const d = (dx / innerWidth) * T.arrasto; rot.usuario += d; rot.vel = d / Math.max(0.008, (agora - tA) / 1000); tA = agora;
  });
  const fim = () => { ativo = false; oleando = false; rot.arrastando = false; };
  area.addEventListener('pointerup', fim); area.addEventListener('pointercancel', fim);
}
$$('.area-giro').forEach(giro);
addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });

// óleo com o dedo
let modoOleo = false;
const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
let ultOleo = 0;
function oleaEm(e) {
  const agora = performance.now(); if (agora - ultOleo < 28) return; ultOleo = agora;
  ndc.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const alvo = pecas.filter((p) => !p.palha).map((p) => p.mesh);
  const hit = ray.intersectObjects(alvo, false)[0];
  if (!hit) return;
  const local = cadeira.worldToLocal(hit.point.clone());
  pintaOleo(local);
  pincel(e.clientX, e.clientY);
  atualizaOleo();
}
function atualizaOleo() {
  const pct = porcentagemOleo(); estado.oleado = pct;
  $('#oleo-pct').textContent = pct + '%';
  $('#oleo-barra').style.transform = `scaleX(${pct / 100})`;
  resumo();
}
function pincel(x, y) {
  const b = $('#pincel'); b.style.transform = `translate3d(${x}px, ${y}px, 0)`; b.classList.add('on');
  clearTimeout(pincel.t); pincel.t = setTimeout(() => b.classList.remove('on'), 400);
}
const btnOleo = $('#btn-oleo');
btnOleo?.addEventListener('click', () => {
  modoOleo = !modoOleo; btnOleo.setAttribute('aria-pressed', modoOleo); btnOleo.querySelector('span').textContent = modoOleo ? 'Passando óleo · arraste na cadeira' : 'Passar óleo';
  document.body.classList.toggle('oleando', modoOleo);
  if (modoOleo && U.uOleoTudo.value > 0.5) lixar();
});
$('#btn-lixar')?.addEventListener('click', lixar);
function lixar() { // cadeira volta crua (lixada), pronta pro óleo
  limpaOleo(); const o = { v: U.uOleoTudo.value }; const t0 = performance.now();
  const passo = () => { const k = clamp((performance.now() - t0) / 700); U.uOleoTudo.value = o.v * (1 - eIO(k)); if (k < 1) requestAnimationFrame(passo); else atualizaOleo(); };
  passo();
}
// oleia tudo de uma vez (atalho pra quem não quer pintar)
$('#btn-oleo-tudo')?.addEventListener('click', () => {
  const t0 = performance.now(); const v0 = U.uOleoTudo.value;
  const passo = () => { const k = clamp((performance.now() - t0) / 900); U.uOleoTudo.value = lerp(v0, 1, eIO(k)); if (k < 1) requestAnimationFrame(passo); else { estado.oleado = 100; $('#oleo-pct').textContent = '100%'; $('#oleo-barra').style.transform = 'scaleX(1)'; resumo(); } };
  passo();
});

// troca de madeira: desfoca e encolhe em 0,42 s, troca no auge, volta em 0,8 s (Nook)
function trocaMadeira(k) {
  if (k === estado.madeira) return;
  estado.madeira = k;
  $$('.lasca').forEach((b) => b.setAttribute('aria-pressed', b.dataset.madeira === k));
  $('#madeira-nome').textContent = MADEIRAS[k].nome;
  $$('.madeira-info').forEach((el) => (el.hidden = el.dataset.madeira !== k));
  if (reduz) { aplicaMadeira(k); resumo(); bloco(); return; }
  const t0 = performance.now();
  const passo = () => {
    const s = (performance.now() - t0) / 1000;
    if (s < T.trocaSai) trocaBlur = eOut(s / T.trocaSai);
    else { if (!passo.trocou) { aplicaMadeira(k); passo.trocou = true; } trocaBlur = 1 - eOut(clamp((s - T.trocaSai) / T.trocaVolta)); }
    if (s < T.trocaSai + T.trocaVolta) requestAnimationFrame(passo); else trocaBlur = 0;
  };
  passo(); resumo(); bloco();
}
$$('.lasca').forEach((b) => b.addEventListener('click', () => trocaMadeira(b.dataset.madeira)));

/* ---------- gravação a fogo ---------- */
const bc = $('#bloco'); const bg = bc?.getContext('2d');
let queima = 0, segurando = false, fumaca = [];
function bloco() {
  if (!bc) return;
  const r = bc.getBoundingClientRect(); const d = Math.min(devicePixelRatio, 2);
  if (bc.width !== Math.round(r.width * d)) { bc.width = Math.round(r.width * d); bc.height = Math.round(r.height * d); }
  desenhaBloco();
}
function ruido1(x) { return Math.sin(x * 1.7) * 0.5 + Math.sin(x * 3.1 + 1.3) * 0.3 + Math.sin(x * 7.3 + 0.7) * 0.2; }
function desenhaBloco() {
  const w = bc.width, h = bc.height, m = MADEIRAS[estado.madeira];
  bg.clearRect(0, 0, w, h);
  // madeira: faixas do veio + poros (mesmas cores do shader)
  bg.fillStyle = m.c1; bg.fillRect(0, 0, w, h);
  // veio quase reto (corte radial), com faixas de largura variada e poros
  let y0 = -h * 0.05, i = 0;
  while (y0 < h * 1.05) {
    const larg = (0.004 + Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1) * 0.022) * h; i++;
    bg.beginPath();
    for (let x = 0; x <= w; x += w / 48) { const y = y0 + ruido1(x / w * 2.2 + i * 0.61) * h * 0.012 * m.fig + (x / w) * h * 0.02; x === 0 ? bg.moveTo(x, y) : bg.lineTo(x, y); }
    bg.strokeStyle = m.c2; bg.globalAlpha = 0.1 + (i % 4 === 0 ? 0.28 : 0.06); bg.lineWidth = (i % 4 === 0 ? 2.2 : 0.8) * (w / 700); bg.stroke();
    y0 += larg;
  }
  bg.globalAlpha = 0.07; bg.fillStyle = m.c2;
  for (let k = 0; k < 900; k++) { const px = (Math.sin(k * 91.7) * 0.5 + 0.5) * w, py = (Math.sin(k * 47.3 + 1.1) * 0.5 + 0.5) * h; bg.fillRect(px, py, w * 0.012, 1); }
  bg.globalAlpha = 1;
  // borda chanfrada
  bg.strokeStyle = 'rgba(40,24,12,.25)'; bg.lineWidth = w / 220; bg.strokeRect(bg.lineWidth / 2, bg.lineWidth / 2, w - bg.lineWidth, h - bg.lineWidth);
  // iniciais queimadas até "queima"
  const txt = (estado.iniciais || '').toUpperCase();
  if (txt) {
    const fs = h * 0.5; bg.font = `italic 500 ${fs}px "Crimson Pro", Georgia, serif`; bg.textAlign = 'center'; bg.textBaseline = 'middle';
    const tw = bg.measureText(txt).width; const x0 = w / 2 - tw / 2 - fs * 0.1; const x1 = x0 + (tw + fs * 0.2) * queima;
    bg.save(); bg.beginPath(); bg.rect(0, 0, x1, h); bg.clip();
    bg.shadowColor = 'rgba(60,24,6,.65)'; bg.shadowBlur = fs * 0.08; bg.fillStyle = '#2a140a'; bg.fillText(txt, w / 2, h * 0.53);
    bg.shadowBlur = 0; bg.globalAlpha = 0.5; bg.fillStyle = '#120804'; bg.fillText(txt, w / 2, h * 0.53); bg.restore();
    if (queima > 0 && queima < 1) { // brasa na frente
      const gx = x1, gy = h * 0.53; const gr = bg.createRadialGradient(gx, gy, 0, gx, gy, fs * 0.35);
      gr.addColorStop(0, 'rgba(255,200,120,.95)'); gr.addColorStop(0.3, 'rgba(230,90,30,.55)'); gr.addColorStop(1, 'rgba(200,60,20,0)');
      bg.fillStyle = gr; bg.beginPath(); bg.arc(gx, gy, fs * 0.35, 0, 6.3); bg.fill();
      if (Math.random() < 0.7) fumaca.push({ x: gx + (Math.random() - 0.5) * fs * 0.2, y: gy - fs * 0.25, v: 0.4 + Math.random() * 0.6, r: fs * 0.05, a: 0.35 });
    }
  } else {
    bg.font = `500 ${h * 0.075}px "Schibsted Grotesk", system-ui, sans-serif`; bg.textAlign = 'center'; bg.fillStyle = 'rgba(34,28,22,.55)';
    bg.fillText('digite as iniciais', w / 2, h * 0.53);
  }
  fumaca = fumaca.filter((f) => f.a > 0.01);
  for (const f of fumaca) { f.y -= f.v * (h / 300); f.x += Math.sin(f.y * 0.05) * 0.6; f.r *= 1.025; f.a *= 0.955; bg.fillStyle = `rgba(120,110,100,${f.a})`; bg.beginPath(); bg.arc(f.x, f.y, f.r, 0, 6.3); bg.fill(); }
}
function laçoBloco() {
  if (segurando && estado.iniciais) { queima = clamp(queima + 1 / 60 / 1.6); if (queima >= 1 && !estado.gravado) { estado.gravado = true; gravouOk(); } }
  if (segurando || fumaca.length) desenhaBloco();
  requestAnimationFrame(laçoBloco);
}
requestAnimationFrame(laçoBloco);
function gravouOk() { $('#btn-gravar span').textContent = 'Gravado'; $('#btn-gravar').classList.add('feito'); resumo(); }
const inp = $('#iniciais');
inp?.addEventListener('input', () => {
  inp.value = inp.value.replace(/[^\p{L}]/gu, '').slice(0, 3);
  estado.iniciais = inp.value; queima = 0; estado.gravado = false; $('#btn-gravar span').textContent = 'Segure pra gravar'; $('#btn-gravar').classList.remove('feito'); desenhaBloco(); resumo();
});
const bgr = $('#btn-gravar');
if (bgr) {
  const on = (e) => { if (!estado.iniciais) { inp.focus(); return; } e.preventDefault(); segurando = true; bgr.classList.add('segurando'); };
  const off = () => { segurando = false; bgr.classList.remove('segurando'); };
  bgr.addEventListener('pointerdown', on); addEventListener('pointerup', off); bgr.addEventListener('pointerleave', off);
  bgr.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) on(e); });
  bgr.addEventListener('keyup', off);
}

/* ---------- resumo + WhatsApp ---------- */
function resumo() {
  const m = MADEIRAS[estado.madeira].nome;
  $('#r-madeira').textContent = m;
  $('#r-oleo').textContent = estado.oleado >= 95 ? 'óleo nas 3 demãos' : estado.oleado > 0 ? `óleo em ${estado.oleado}% (a gente termina)` : 'crua, sem óleo ainda';
  $('#r-iniciais').textContent = estado.iniciais ? `${estado.iniciais.toUpperCase()}${estado.gravado ? ', gravadas a fogo' : ' (falta gravar)'}` : 'sem iniciais';
  const msg = `Olá! Vi a cadeira Mecha no site da Respiga (conceito da GuDev).\n• Madeira: ${m}\n• Assento e encosto: palhinha\n• Acabamento: óleo\n${estado.iniciais ? `• Iniciais gravadas a fogo: ${estado.iniciais.toUpperCase()}\n` : ''}Quanto fica e qual o prazo?`;
  $$('.zap').forEach((a) => (a.href = `https://wa.me/${WHATS}?text=${encodeURIComponent(msg)}`));
}

/* ====================== ABERTURA: bater a linha ====================== */
function abertura(promessa) {
  const ov = $('#abertura'); const c = $('#giz'); const g = c.getContext('2d');
  if (reduz || new URLSearchParams(location.search).has('pronto')) { ov.remove(); document.documentElement.classList.add('aberto'); return; }
  const d = Math.min(devicePixelRatio, 2);
  let w, h; const fit = () => { w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener('resize', fit);
  let carregado = 0, pronto = false, puxando = false, solto = false, desl = 0, vel = 0, px = 0.5, batida = 0, tFim = 0;
  const pos = []; // poeira
  const t0 = performance.now();
  promessa.then(() => (pronto = true));
  const legenda = $('#ab-legenda');
  const yLinha = () => (window.__yChao ?? h * 0.7);
  c.addEventListener('pointerdown', (e) => { if (!pronto || solto) return; puxando = true; c.setPointerCapture(e.pointerId); px = clamp(e.clientX / w, 0.1, 0.9); });
  c.addEventListener('pointermove', (e) => { if (!puxando) return; px = clamp(e.clientX / w, 0.1, 0.9); desl = clamp(e.clientY - yLinha(), -h * 0.28, h * 0.28); });
  const soltar = () => { if (!puxando) return; puxando = false; if (Math.abs(desl) < 18) desl = -h * 0.12; bater(); };
  c.addEventListener('pointerup', soltar); c.addEventListener('pointercancel', soltar);
  addEventListener('keydown', (e) => { if (pronto && !solto && (e.key === 'Enter' || e.key === ' ')) { desl = -h * 0.12; bater(); } }, { once: false });
  $('#ab-pular').addEventListener('click', () => { if (!pronto) return; desl = -h * 0.12; bater(); });
  function bater() { if (solto) return; solto = true; vel = 0; tFim = performance.now(); legenda.textContent = 'tac.';
    setTimeout(() => { // poeira de giz quando o fio bate
      for (let i = 0; i < 140; i++) pos.push({ x: Math.random() * w, y: yLinha() + (Math.random() - 0.5) * 3, vx: (Math.random() - 0.5) * 1.4, vy: -Math.random() * 2.2 - 0.3, a: 0.7, r: 0.6 + Math.random() * 1.6 });
      batida = 1;
    }, 90);
  }
  // sozinho depois de 3,2 s pronto (quem não puxar também vê)
  function laço(t) {
    const s = (t - t0) / 1000;
    carregado = Math.min(pronto ? 1 : 0.9, carregado + (pronto ? 0.05 : 0.012));
    if (pronto && !solto && !puxando && s > 4.2) { desl = -h * 0.12; bater(); }
    g.clearRect(0, 0, w, h);
    const y = yLinha(); const m = 0; const xa = m, xb = w - m; const xp = px * w;
    // fio: estica com o carregamento (sai do carretel à esquerda)
    const xFim = lerp(xa + 40, xb, eOut(carregado));
    if (solto) { // vibra amortecido até bater
      const k = (t - tFim) / 1000; vel += (-desl * 620 - vel * 6) * (1 / 60); desl += vel * (1 / 60); if (k > 0.09) desl *= 0.35;
    }
    g.lineCap = 'round';
    if (batida > 0) { // linha de giz marcada (fica)
      g.strokeStyle = 'rgba(200,55,31,.92)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    }
    if (!solto || (t - tFim) < 320) {
      g.strokeStyle = '#6b4a2e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(xa, y);
      if (puxando || solto) g.quadraticCurveTo(xp, y + desl * 2, xFim, y); else g.lineTo(xFim, y);
      g.stroke();
      // giz no fio
      g.strokeStyle = 'rgba(200,55,31,.55)'; g.lineWidth = 2.4; g.setLineDash([2, 5]); g.stroke(); g.setLineDash([]);
    }
    for (const p of pos) { p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.vx *= 0.98; p.a *= 0.965; g.fillStyle = `rgba(200,55,31,${p.a})`; g.fillRect(p.x, p.y, p.r, p.r); }
    // carretel
    g.fillStyle = '#c8371f'; g.fillRect(xa - 2, y - 9, 22, 18); g.fillStyle = '#221c16'; g.fillRect(xa + 6, y - 2, 6, 4);
    $('#ab-num').textContent = String(Math.round(carregado * 100)).padStart(2, '0');
    if (pronto && !solto && !puxando) legenda.textContent = toque ? 'puxe o fio e solte' : 'puxe o fio e solte (ou Enter)';
    if (batida > 0 && (t - tFim) > 700) { document.documentElement.classList.add('aberto'); ov.classList.add('sai'); }
    if (batida > 0 && (t - tFim) > 1700) { ov.remove(); return; }
    requestAnimationFrame(laço);
  }
  requestAnimationFrame(laço);
}

/* ====================== ENTRADAS DE TEXTO ====================== */
// linhas sobem uma depois da outra (Ravel: atraso 0,18 × n) — por marco, não presas à rolagem
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('dentro'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('.rod-pe').forEach((el) => io.observe(el));
$$('.sobe').forEach((el) => { $$('.ln > span', el).forEach((s, i) => s.style.setProperty('--n', i)); io.observe(el); });

// linha de giz dos itens do processo (scrub que volta)
const proc = $$('.proc-item');
function scrubProcesso() {
  for (const el of proc) { const r = el.getBoundingClientRect(); el.style.setProperty('--k', seg(innerHeight - r.top, innerHeight * 0.1, innerHeight * 0.6).toFixed(3)); }
  const rn = $('.rod-nome'); if (rn) { const r = rn.getBoundingClientRect(); rn.style.setProperty('--k', seg(innerHeight - r.bottom, 0, innerHeight * 0.35).toFixed(3)); }
}
addEventListener('scroll', scrubProcesso, { passive: true });

/* ====================== INÍCIO ====================== */
addEventListener('resize', () => { tamanho(); bloco(); });
tamanho(); resumo();
pronta.then(() => { acorda(2500); tamanho(); document.documentElement.classList.add('pronta'); requestAnimationFrame(quadro); bloco(); scrubProcesso(); })
  .catch((e) => { console.error(e); document.documentElement.classList.add('sem3d', 'aberto'); $('#abertura')?.remove(); });
document.fonts?.ready.then(() => { mede(); bloco(); });
addEventListener('load', mede);
abertura(Promise.all([pronta, new Promise((r) => setTimeout(r, 1300))]));
if (new URLSearchParams(location.search).has('debug')) U.uDebug.value = 1;
window.__respiga = { U, pecas, estado, porcentagemOleo };
