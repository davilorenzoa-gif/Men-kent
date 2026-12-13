// SOLA · vitrine espacial de tênis (conceito GuDev, 13/12/2026)
// Base: o método do "Vellum / turntable-shop" do MotionSites (números de giro, inércia, painéis de vidro
// arremessáveis, tira de ângulos), recriado do zero. Trocas: produto = tênis 3D de verdade (Khronos
// MaterialsVariantsShoe, Shopify, CC BY 4.0), pintura por PARTE (cabedal, detalhes, sola, cadarço),
// "Ver a sola", abertura em que o anel de luz se desenha com o carregamento e pedido pelo WhatsApp.
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';

// ───────────────────────── DADOS · TROQUE AQUI ─────────────────────────
const LOJA = {
  nome: 'SOLA',
  modelo: 'SOLA Run',
  preco: 'R$ 389',              // preço de exemplo (loja fictícia)
  whatsapp: '5511964650141',     // WhatsApp da GuDev (é demonstração)
  numeros: [37, 38, 39, 40, 41, 42, 43],
  numeroPadrao: 40,
};
const PARTES = [
  { id: 'cab', nome: 'Cabedal', cores: [['Osso', '#ECE6DA'], ['Areia', '#D3BF9B'], ['Grafite', '#2C2C2F'], ['Oliva', '#6A6E3B'], ['Tijolo', '#B4533C'], ['Céu', '#84A9C8']], padrao: 0 },
  { id: 'det', nome: 'Detalhes', cores: [['Laranja', '#F0661E'], ['Preto', '#141414'], ['Mostarda', '#D6A01E'], ['Vinho', '#6E1F2C'], ['Royal', '#2547B6'], ['Branco', '#F3F1EC']], padrao: 0 },
  { id: 'sol', nome: 'Sola', cores: [['Crua', '#C8975A'], ['Branca', '#F1EFE9'], ['Preta', '#1B1B1B'], ['Cinza', '#9B9B98'], ['Mel', '#E2AE62'], ['Areia', '#D3BF9B']], padrao: 0 },
  { id: 'lac', nome: 'Cadarço', cores: [['Grafite', '#2B2B2D'], ['Branco', '#F1EFEA'], ['Areia', '#D2C2A3'], ['Laranja', '#F0661E'], ['Oliva', '#5F6434'], ['Céu', '#86AECF']], padrao: 0 },
];
const ASSETS = {
  tenis: 'modelo/tenis.bin', mascara: 'modelo/mascara.png', relevo: 'modelo/relevo.webp',
  normal: 'modelo/normal.webp', orm: 'modelo/orm.webp', hdri: 'modelo/estudio.exr',
};
// números do método (Vellum): 0,42°/px, inércia 0,945, segue o cursor ±26° a 6%/quadro, giro de entrada 1,5 s
const GIRO = { porPx: 0.42, atrito: 0.945, seguir: 26, seguirK: 0.06, intro: 1500, base: -28 };
// ───────────────────────────────────────────────────────────────────────

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);
const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ───────── carregar (data: URL vira buffer sem fetch: o app bloqueia fetch de data URL) ─────────
function bufferDe(url) {
  if (url.startsWith('data:')) {
    const s = atob(url.slice(url.indexOf(',') + 1)); const u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return Promise.resolve(u.buffer);
  }
  return fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); });
}
const imagemDe = url => new Promise((ok, erro) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => erro(new Error(url)); i.src = url; });

let feitos = 0; const total = Object.keys(ASSETS).length;
const conta = p => p.then(v => { feitos++; progresso(feitos / total); return v; });

// ───────── estado ─────────
const escolha = Object.fromEntries(PARTES.map(p => [p.id, p.padrao]));
let parteAtiva = 'cab';
let numero = LOJA.numeroPadrao;
const sacola = [];

const st = {
  ang: GIRO.base, vel: 0, seg: 0, arrastando: false, alvoAng: null, alvoT0: 0, alvoDe: 0, alvoDur: 0,
  sola: 0, solaAlvo: 0, queda: 0, pronto: false, sujo: true, anel: 0, mx: 0, my: 0, giroCel: null,
};

// ───────── renderizador ─────────
const tela = $('#cena');
const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const cena = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
const alvoCam = new THREE.Vector3(0, 0.5, 0);

// luzes: chave quente, recorte âmbar por trás e a luz do anel no chão
const chave = new THREE.DirectionalLight(0xfff1e0, 1.6); chave.position.set(-3, 5, 4); cena.add(chave);
const recorte = new THREE.DirectionalLight(0xffb25e, 1.4); recorte.position.set(2.5, 2.2, -4); cena.add(recorte);
const luzAnel = new THREE.PointLight(0xffb25e, 2.2, 3.2, 1.6); luzAnel.position.set(0, 0.06, 0); cena.add(luzAnel);

// ───────── texturas e material com pintura por parte ─────────
function textura(img, srgb = false) {
  const t = new THREE.Texture(img); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
}
const corLin = hex => new THREE.Color(hex); // ColorManagement converte sRGB → linear
const U = {
  uRel: { value: null },
  uCab: { value: new THREE.Color() }, uDet: { value: new THREE.Color() }, uSol: { value: new THREE.Color() }, uLac: { value: new THREE.Color() },
  uFoco: { value: new THREE.Vector4() },
};
const atual = {}; const alvo = {};
PARTES.forEach(p => { atual[p.id] = corLin(p.cores[p.padrao][1]); alvo[p.id] = atual[p.id].clone(); U['u' + p.id[0].toUpperCase() + p.id.slice(1)].value.copy(atual[p.id]); });

function materialTenis(tx) {
  const m = new THREE.MeshStandardMaterial({
    map: tx.mascara, normalMap: tx.normal, aoMap: tx.orm, aoMapIntensity: 0.9,
    roughnessMap: tx.orm, metalnessMap: tx.orm, roughness: 1, metalness: 0, envMapIntensity: 0.85,
  });
  m.normalScale.set(0.9, 0.9);
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uRel; uniform vec3 uCab, uDet, uSol, uLac; uniform vec4 uFoco; vec3 gEmis;`)
      .replace('#include <map_fragment>', `
vec3 mk = texture2D(map, vMapUv).rgb;
float lac = clamp(1.0 - mk.r - mk.g - mk.b, 0.0, 1.0);
float rel = texture2D(uRel, vMapUv).r * 1.992;
vec3 cor = uCab * mk.r + uDet * mk.g + uSol * mk.b + uLac * lac;
diffuseColor.rgb *= cor * mix(1.0, rel, 0.85);
gEmis = cor * dot(uFoco, vec4(mk.r, mk.g, mk.b, lac)) * 0.55;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gEmis;');
  };
  return m;
}

function geometriaTenis(buf) {
  const dv = new DataView(buf);
  const nv = dv.getUint32(4, true), ni = dv.getUint32(8, true);
  let o = 24;
  const p16 = new Int16Array(buf.slice(o, o + nv * 6)); o += nv * 6;
  const n8 = new Int8Array(buf.slice(o, o + nv * 3)); o += nv * 3;
  const uv = new Uint16Array(buf.slice(o, o + nv * 4)); o += nv * 4;
  const ix = new Uint16Array(buf.slice(o, o + ni * 2));
  const pos = new Float32Array(nv * 3); for (let i = 0; i < pos.length; i++) pos[i] = p16[i] / 32767;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(n8, 3, true));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  g.computeBoundingBox();
  return g;
}

// ───────── chão, anel de luz, sombra ─────────
function canvasTex(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); return t; }

const RAIO = 1.32;
const anelMat = new THREE.ShaderMaterial({
  uniforms: { uProg: { value: 0 }, uArc: { value: 0 }, uCor: { value: new THREE.Color(0xffb25e) }, uFlash: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform float uProg, uArc, uFlash; uniform vec3 uCor; varying vec2 vUv;
void main(){
  float a = vUv.x; if (a > uProg) discard;
  float d = abs(fract(a - uArc + 0.5) - 0.5);
  float arco = smoothstep(0.085, 0.0, d);
  float ponta = smoothstep(0.012, 0.0, abs(uProg - a)) * step(uProg, 0.999);
  vec3 c = mix(uCor, vec3(1.0, 0.93, 0.85), clamp(arco * 0.85 + ponta + uFlash * 0.6, 0.0, 1.0));
  gl_FragColor = vec4(c * (1.0 + arco * 1.6 + ponta * 2.0 + uFlash * 1.5), 1.0);
}`,
  toneMapped: false,
});
const anel = new THREE.Mesh(new THREE.TorusGeometry(RAIO, 0.011, 10, 256), anelMat);
anel.rotation.x = -Math.PI / 2; anel.position.y = 0.004; cena.add(anel);

// halo do anel no chão (aditivo): é o "brilho" sem bloom
const haloTex = canvasTex(512, 512, (g, w) => {
  const r = w / 2, gr = g.createRadialGradient(r, r, r * 0.55, r, r, r);
  gr.addColorStop(0, 'rgba(255,178,94,0)'); gr.addColorStop(0.62, 'rgba(255,178,94,0.0)');
  gr.addColorStop(0.8, 'rgba(255,178,94,0.55)'); gr.addColorStop(0.86, 'rgba(255,178,94,0.18)'); gr.addColorStop(1, 'rgba(255,178,94,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
const haloMat = new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, toneMapped: false });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(RAIO * 2 / 0.83, RAIO * 2 / 0.83), haloMat);
halo.rotation.x = -Math.PI / 2; halo.position.y = 0.003; cena.add(halo);

const chaoTex = canvasTex(256, 256, (g, w) => {
  const r = w / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, '#fff'); gr.addColorStop(0.45, '#bbb'); gr.addColorStop(1, '#000');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
const chao = new THREE.Mesh(new THREE.CircleGeometry(5.5, 96), new THREE.MeshStandardMaterial({
  color: 0x0f0d0c, roughness: 0.42, metalness: 0.0, transparent: true, opacity: 0.9, alphaMap: chaoTex, depthWrite: false,
}));
chao.rotation.x = -Math.PI / 2; chao.renderOrder = 2; cena.add(chao);

const sombraTex = canvasTex(256, 256, (g, w) => {
  const r = w / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false, toneMapped: false }));
sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.006; sombra.renderOrder = 3; cena.add(sombra);

// tênis + reflexo (o mesmo tênis espelhado embaixo do chão semitransparente)
const rig = new THREE.Group(); const giro = new THREE.Group(); rig.add(giro); cena.add(rig);
const rigR = new THREE.Group(); const giroR = new THREE.Group(); rigR.add(giroR);
const espelho = new THREE.Group(); espelho.scale.y = -1; espelho.add(rigR); cena.add(espelho);
let tenis = null, MEIA_Y = 0.514;

// ───────── layout: câmera enquadra o "palco" de cada tamanho de tela ─────────
let W = 1, H = 1, rem = 10, modo = 'largo';
const palco = { cx: 0.5, cy: 0.5, diam: 0.34 };
function layout() {
  W = innerWidth; H = innerHeight;
  const asp = W / H;
  modo = asp < 0.8 ? 'cel' : asp < 1.35 ? 'medio' : 'largo';
  document.body.dataset.modo = modo;
  rem = modo === 'cel' ? Math.min(W / 44, H / 95) : modo === 'medio' ? Math.min(W / 104, H / 78.5, 14) : Math.min(W / 140, H / 78.5, 14);
  document.documentElement.style.fontSize = rem + 'px';
  renderer.setSize(W, H, false);
  cam.aspect = asp;
  // palco: onde o anel fica na tela (fração da janela)
  if (modo === 'cel') { const livre = H - 50 * rem; Object.assign(palco, { cx: 0.5, cy: (8 * rem + livre * 0.5) / H, diam: Math.min(0.8, livre * 1.05 / W) }); }
  else if (modo === 'medio') Object.assign(palco, { cx: 0.4, cy: 0.57, diam: 0.42 });
  else Object.assign(palco, { cx: 0.5, cy: 0.47, diam: Math.min(0.38, (78.5 * rem * 0.56) / W) });
  const fovH = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * asp);
  const largVis = (RAIO * 2 + 0.1) / palco.diam;
  const d = largVis / (2 * Math.tan(fovH / 2));
  const elev = THREE.MathUtils.degToRad(modo === 'cel' ? 13 : 11);
  cam.position.set(0, alvoCam.y + Math.sin(elev) * d, Math.cos(elev) * d);
  cam.lookAt(alvoCam);
  cam.setViewOffset(W, H, (0.5 - palco.cx) * W, (0.5 - palco.cy) * H, W, H);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  posicionarDica();
  st.sujo = true;
}
const v3 = new THREE.Vector3();
function telaDe(x, y, z) { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; }
function posicionarDica() {
  const [, yFrente] = telaDe(0, 0, RAIO);
  document.documentElement.style.setProperty('--anel-y', yFrente + 'px');
  const [cx] = telaDe(0, 0, 0);
  document.documentElement.style.setProperty('--anel-x', cx + 'px');
}

// ───────── miniaturas (tira de ângulos) ─────────
const VISTAS = [{ n: 'Lateral', a: 0 }, { n: 'Frente', a: 270 }, { n: 'Interna', a: 180 }, { n: 'Trás', a: 90 }, { n: 'Sola', a: 0, sola: 1 }];
const MINI = 320; const rt = new THREE.WebGLRenderTarget(MINI, MINI); rt.texture.colorSpace = THREE.SRGBColorSpace;
const camMini = new THREE.PerspectiveCamera(24, 1, 0.1, 30);
const pix = new Uint8Array(MINI * MINI * 4);
let miniPend = 0;
function pedirMiniaturas() { clearTimeout(miniPend); miniPend = setTimeout(fazerMiniaturas, 160); }
function fazerMiniaturas() {
  if (!tenis) return;
  const guarda = [giro.rotation.y, rig.rotation.x, rig.position.y];
  [chao, anel, halo, sombra, espelho].forEach(o => (o.visible = false));
  const visRig = rig.visible; rig.visible = true;
  renderer.setRenderTarget(rt);
  VISTAS.forEach((v, i) => {
    giro.rotation.y = THREE.MathUtils.degToRad(v.a + (v.sola ? 0 : 0));
    rig.rotation.x = v.sola ? -Math.PI / 2 : 0; rig.position.y = MEIA_Y;
    const d = 5.2; camMini.position.set(0, MEIA_Y + (v.sola ? 0 : 0.9), d); camMini.lookAt(0, MEIA_Y, 0);
    renderer.setClearColor(0x000000, 0); renderer.clear();
    renderer.render(cena, camMini);
    renderer.readRenderTargetPixels(rt, 0, 0, MINI, MINI, pix);
    const c = $$('.tira canvas')[i]; if (!c) return;
    const g = c.getContext('2d'); const im = g.createImageData(MINI, MINI), L = MINI * 4;
    for (let y = 0; y < MINI; y++) im.data.set(pix.subarray((MINI - 1 - y) * L, (MINI - y) * L), y * L);
    g.putImageData(im, 0, 0);
  });
  renderer.setRenderTarget(null);
  [chao, anel, halo, sombra, espelho].forEach(o => (o.visible = true));
  rig.visible = visRig;
  [giro.rotation.y, rig.rotation.x, rig.position.y] = guarda;
  st.sujo = true;
}

// ───────── interface ─────────
function nomeCor(pid) { const p = PARTES.find(x => x.id === pid); return p.cores[escolha[pid]][0]; }
function hexCor(pid) { const p = PARTES.find(x => x.id === pid); return p.cores[escolha[pid]][1]; }

function montarUI() {
  // abas das partes + amostras
  const abas = $('.abas'), amostras = $('.amostras');
  PARTES.forEach(p => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'aba'; b.textContent = p.nome; b.dataset.p = p.id;
    b.setAttribute('role', 'tab'); b.addEventListener('click', () => escolherParte(p.id)); abas.appendChild(b);
  });
  for (let i = 0; i < 6; i++) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'amostra'; b.dataset.i = i;
    b.addEventListener('click', () => pintar(parteAtiva, i)); amostras.appendChild(b);
  }
  // numeração
  const nums = $('.numeros');
  LOJA.numeros.forEach(n => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.dataset.n = n;
    b.addEventListener('click', () => { numero = n; atualizarNumeros(); pausaAuto(); }); nums.appendChild(b);
  });
  // tira de ângulos
  const tira = $('.tira');
  VISTAS.forEach((v, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Ver ' + v.n);
    const c = document.createElement('canvas'); c.width = c.height = 320; b.appendChild(c);
    const s = document.createElement('span'); s.textContent = v.n; b.appendChild(s);
    b.addEventListener('pointerenter', () => { if (matchMedia('(hover:hover)').matches) irPara(i, 700); });
    b.addEventListener('click', () => irPara(i, 420));
    tira.appendChild(b);
  });
  $('.preco b').textContent = LOJA.preco;
  escolherParte('cab', true);
  atualizarNumeros(); atualizarTextos();
}
function escolherParte(pid, quieto) {
  parteAtiva = pid;
  $$('.aba').forEach(b => { const on = b.dataset.p === pid; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  const p = PARTES.find(x => x.id === pid);
  $$('.amostra').forEach((b, i) => {
    b.style.setProperty('--c', p.cores[i][1]); b.title = p.cores[i][0];
    b.setAttribute('aria-label', p.nome + ' ' + p.cores[i][0]);
    b.setAttribute('aria-pressed', escolha[pid] === i); b.classList.toggle('on', escolha[pid] === i);
  });
  $('.parte-nome').textContent = p.nome;
  $('.parte-cor').textContent = nomeCor(pid);
  const k = ['cab', 'det', 'sol', 'lac'].indexOf(pid);
  if (!quieto) { flash[k] = 1; pausaAuto(); if (pid === 'sol' && st.solaAlvo === 0) mostrarSola(true); else if (pid !== 'sol' && st.solaAlvo === 1) mostrarSola(false); }
  const sub = $('.sublinha'), ab = $(`.aba[data-p="${pid}"]`);
  if (ab) { sub.style.width = ab.offsetWidth + 'px'; sub.style.transform = `translateX(${ab.offsetLeft}px)`; }
}
const flash = [0, 0, 0, 0];
function pintar(pid, i) {
  escolha[pid] = i; alvo[pid] = corLin(PARTES.find(x => x.id === pid).cores[i][1]);
  flash[['cab', 'det', 'sol', 'lac'].indexOf(pid)] = 0.8;
  escolherParte(pid, true); atualizarTextos(); pedirMiniaturas(); pausaAuto(); st.sujo = true;
}
function atualizarNumeros() { $$('.numeros button').forEach(b => { const on = +b.dataset.n === numero; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
function atualizarTextos() {
  $$('[data-cor]').forEach(e => (e.textContent = nomeCor(e.dataset.cor).toLowerCase()));
  $('.combo').textContent = `${nomeCor('cab')} · ${nomeCor('det')}`;
  document.documentElement.style.setProperty('--tinta', hexCor('cab'));
  document.documentElement.style.setProperty('--tinta2', hexCor('det'));
}
function descricao() { return PARTES.map(p => `${p.nome.toLowerCase()} ${nomeCor(p.id).toLowerCase()}`).join(', '); }

// sacola
function porNaSacola() {
  sacola.push({ numero, desc: descricao(), combo: `${nomeCor('cab')} · ${nomeCor('det')}`, cores: PARTES.map(p => hexCor(p.id)) });
  const b = $('.comprar'); b.classList.add('ok'); b.querySelector('span').textContent = 'Na sacola ✓';
  setTimeout(() => { b.classList.remove('ok'); b.querySelector('span').textContent = 'Pôr na sacola'; }, 1900);
  const n = $('.contador'); n.textContent = sacola.length; n.classList.remove('pula'); void n.offsetWidth; n.classList.add('pula');
  aviso(`${LOJA.modelo} · ${nomeCor('cab')} · nº ${numero} foi pra sacola`);
  desenharSacola(); pausaAuto();
}
function desenharSacola() {
  const ul = $('.itens'); ul.innerHTML = '';
  if (!sacola.length) { ul.innerHTML = '<li class="vazio">Sua sacola está vazia. Monte um par e ponha aqui.</li>'; }
  sacola.forEach((it, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<i class="bolas">${it.cores.map(c => `<b style="background:${c}"></b>`).join('')}</i>
      <div><strong>${LOJA.modelo} · nº ${it.numero}</strong><small>${it.desc}</small></div>
      <button type="button" aria-label="Tirar da sacola">×</button>`;
    li.querySelector('button').addEventListener('click', () => { sacola.splice(i, 1); $('.contador').textContent = sacola.length || ''; desenharSacola(); });
    ul.appendChild(li);
  });
  const z = $('.zap');
  const linhas = sacola.map((it, i) => `${i + 1}) ${LOJA.modelo} nº ${it.numero}: ${it.desc}`);
  const msg = `Oi! Montei meu tênis no site da ${LOJA.nome}:\n${linhas.join('\n')}\nTem esse par? Qual o prazo?`;
  z.href = `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(msg)}`;
  z.toggleAttribute('aria-disabled', !sacola.length); z.classList.toggle('off', !sacola.length);
}
function abrirSacola(abrir) { document.body.classList.toggle('sacola-aberta', abrir); $('.gaveta').setAttribute('aria-hidden', !abrir); if (abrir) $('.gaveta .fechar').focus(); }
let avisoT = 0;
function aviso(txt) { const t = $('.aviso'); t.textContent = txt; t.classList.add('on'); clearTimeout(avisoT); avisoT = setTimeout(() => t.classList.remove('on'), 2600); }

// ───────── giro: arrastar, inércia, seguir o cursor, ir até uma vista ─────────
let autoAte = 0; const pausaAuto = () => (autoAte = performance.now() + 6000);
function irPara(i, dur) {
  const v = VISTAS[i]; mostrarSola(!!v.sola);
  const alvoA = v.a; let d = ((alvoA - st.ang) % 360 + 540) % 360 - 180;
  st.alvoDe = st.ang; st.alvoAng = st.ang + d; st.alvoT0 = performance.now(); st.alvoDur = calmo ? 1 : dur; st.vel = 0; st.seg = 0; pausaAuto();
}
function mostrarSola(s) {
  st.solaAlvo = s ? 1 : 0; document.body.classList.toggle('vendo-sola', s);
  $('.btn-sola').setAttribute('aria-pressed', s); $('.btn-sola span').textContent = s ? 'Voltar' : 'Ver a sola';
  if (s) { let d = ((0 - st.ang) % 360 + 540) % 360 - 180; st.alvoDe = st.ang; st.alvoAng = st.ang + d; st.alvoT0 = performance.now(); st.alvoDur = calmo ? 1 : 650; st.vel = 0; }
  st.sujo = true;
}

function ligarGestos() {
  let x0 = 0, y0 = 0, xa = 0, ta = 0, id = null;
  tela.addEventListener('pointerdown', e => {
    if (!st.pronto) return;
    id = e.pointerId; tela.setPointerCapture(id); st.arrastando = true; st.alvoAng = null;
    x0 = xa = e.clientX; y0 = e.clientY; ta = performance.now(); st.vel = 0; document.body.classList.add('girando'); pausaAuto();
  });
  tela.addEventListener('pointermove', e => {
    if (!st.arrastando || e.pointerId !== id) return;
    const dx = e.clientX - xa, agora = performance.now();
    st.ang += dx * GIRO.porPx; st.vel = dx * GIRO.porPx / Math.max(8, agora - ta) * 16.7;
    xa = e.clientX; ta = agora; st.sujo = true;
  });
  const soltar = e => {
    if (!st.arrastando || e.pointerId !== id) return;
    st.arrastando = false; document.body.classList.remove('girando');
    if (performance.now() - ta > 90) st.vel = 0;
  };
  tela.addEventListener('pointerup', soltar); tela.addEventListener('pointercancel', soltar);
  tela.addEventListener('dblclick', () => mostrarSola(st.solaAlvo === 0));
  tela.addEventListener('wheel', e => { if (!st.pronto) return; e.preventDefault(); st.vel += (e.deltaX || e.deltaY) * 0.04; st.alvoAng = null; pausaAuto(); }, { passive: false });
  addEventListener('keydown', e => {
    if (!st.pronto || e.target.closest('input,textarea')) return;
    if (e.key === 'ArrowRight') { st.vel += 2.4; st.alvoAng = null; pausaAuto(); }
    else if (e.key === 'ArrowLeft') { st.vel -= 2.4; st.alvoAng = null; pausaAuto(); }
    else if (e.key === 's' || e.key === 'S') mostrarSola(st.solaAlvo === 0);
    else if (e.key === 'Escape') abrirSacola(false);
  });
  addEventListener('pointermove', e => { st.mx = e.clientX / W * 2 - 1; st.my = e.clientY / H * 2 - 1; });
  addEventListener('deviceorientation', e => { if (e.gamma != null) st.giroCel = clamp(e.gamma / 30, -1, 1); });
}

// ───────── painéis de vidro: flutuam contra o cursor e podem ser arremessados ─────────
const paineis = [];
function ligarPaineis() {
  $$('[data-painel]').forEach(el => {
    const p = { el, prof: +el.dataset.painel, x: 0, y: 0, vx: 0, vy: 0, preso: false, dx: 0, dy: 0 };
    paineis.push(p);
    let ox = 0, oy = 0, lx = 0, ly = 0, lt = 0;
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('button,a,input') || modo === 'cel') return;
      p.preso = true; el.setPointerCapture(e.pointerId); el.classList.add('preso');
      ox = e.clientX - p.x; oy = e.clientY - p.y; lx = e.clientX; ly = e.clientY; lt = performance.now(); pausaAuto();
    });
    el.addEventListener('pointermove', e => {
      if (!p.preso) return; const t = performance.now(), dt = Math.max(8, t - lt);
      p.vx = (e.clientX - lx) / dt * 16.7; p.vy = (e.clientY - ly) / dt * 16.7;
      p.x = e.clientX - ox; p.y = e.clientY - oy; lx = e.clientX; ly = e.clientY; lt = t;
    });
    const solta = () => { p.preso = false; el.classList.remove('preso'); };
    el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta);
  });
}
function moverPaineis() {
  const fx = calmo ? 0 : st.mx, fy = calmo ? 0 : st.my;
  paineis.forEach(p => {
    if (!p.preso) { // mola de volta (rigidez 0,09, amortecimento 0,82)
      p.vx = (p.vx - p.x * 0.09) * 0.82; p.vy = (p.vy - p.y * 0.09) * 0.82; p.x += p.vx; p.y += p.vy;
      if (Math.abs(p.x) < 0.05 && Math.abs(p.vx) < 0.05) p.x = p.vx = 0;
      if (Math.abs(p.y) < 0.05 && Math.abs(p.vy) < 0.05) p.y = p.vy = 0;
    }
    p.dx = lerp(p.dx, -fx * p.prof * rem, 0.07); p.dy = lerp(p.dy, -fy * p.prof * rem, 0.07);
    const gy = (p.preso ? clamp(p.vx, -20, 20) * 0.6 : 0) + fx * 3, gx = -fy * 3;
    p.el.style.setProperty('--px', (p.x + p.dx).toFixed(2) + 'px');
    p.el.style.setProperty('--py', (p.y + p.dy).toFixed(2) + 'px');
    p.el.style.setProperty('--gx', gx.toFixed(2) + 'deg');
    p.el.style.setProperty('--gy', gy.toFixed(2) + 'deg');
  });
  const fundo = $('.palavra'); if (fundo) fundo.style.transform = `translate(calc(-50% + ${(-fx * 1.2).toFixed(2)}rem), calc(-50% + ${(-fy * 0.8).toFixed(2)}rem))`;
}

// ───────── abertura: o anel se desenha com o carregamento e o tênis cai nele ─────────
let progAlvo = 0;
function progresso(p) { progAlvo = p; $('.carregando b').textContent = Math.round(p * 100) + '%'; }
let t0Queda = 0, t0Intro = 0;
function comecar() {
  st.pronto = false; t0Queda = performance.now();
  document.body.classList.add('pousando');
  if (calmo) { st.queda = 1; finalizarAbertura(); }
}
function finalizarAbertura() {
  st.pronto = true; document.body.classList.remove('carregando-on', 'pousando'); document.body.classList.add('pronto');
  t0Intro = performance.now(); pausaAuto();
}

// ───────── laço ─────────
let tA = performance.now(), vistaOn = -1;
function quadro(t) {
  requestAnimationFrame(quadro);
  const dt = Math.min(0.05, (t - tA) / 1000); tA = t;
  moverPaineis();
  // anel acompanha o carregamento
  const pa = anelMat.uniforms.uProg.value;
  if (!st.pronto && !t0Queda) { anelMat.uniforms.uProg.value = lerp(pa, progAlvo * 0.999, 0.12); st.sujo = true; }
  else if (pa < 1) { anelMat.uniforms.uProg.value = Math.min(1, pa + dt * 2); st.sujo = true; }
  if (t0Queda && !st.pronto) {
    // queda com quique: sai de cima, bate no anel e assenta (0,95 s)
    const k = clamp((t - t0Queda) / 950, 0, 1);
    st.queda = k; st.sujo = true;
    if (k >= 1) finalizarAbertura();
  }
  const f = anelMat.uniforms.uFlash;
  if (st.queda > 0.42 && st.queda < 0.6) f.value = Math.max(f.value, 1); f.value *= 0.92; haloMat.opacity = lerp(haloMat.opacity, tenis ? 0.55 + f.value * 0.5 : progAlvo * 0.3, 0.1);
  luzAnel.intensity = 2.2 + f.value * 6;

  // giro
  if (tenis) {
    const agora = t;
    if (st.pronto && t0Intro && !calmo) { // volta de entrada (1,5 s)
      const k = clamp((agora - t0Intro) / GIRO.intro, 0, 1);
      if (k < 1) { st.ang = GIRO.base - 360 + easeIO(k) * 360; st.sujo = true; } else { t0Intro = 0; st.ang = GIRO.base; }
    } else if (st.alvoAng != null) {
      const k = clamp((agora - st.alvoT0) / st.alvoDur, 0, 1);
      st.ang = lerp(st.alvoDe, st.alvoAng, ease(k)); st.sujo = true; if (k >= 1) st.alvoAng = null;
    } else if (!st.arrastando && Math.abs(st.vel) > 0.01) { st.ang += st.vel; st.vel *= GIRO.atrito; st.sujo = true; }
    else if (!st.arrastando) st.vel = 0;
    // seguir o cursor (ou o giro do celular)
    const quer = calmo || st.arrastando || st.solaAlvo ? 0 : (st.giroCel ?? (matchMedia('(hover:hover)').matches ? st.mx : 0)) * GIRO.seguir;
    const ns = lerp(st.seg, quer, GIRO.seguirK); if (Math.abs(ns - st.seg) > 0.01) st.sujo = true; st.seg = ns;
    // automático: se ninguém mexe por 6 s, gira devagar
    if (st.pronto && !t0Intro && !st.arrastando && st.alvoAng == null && agora > autoAte && !calmo && !st.solaAlvo && !document.hidden) { st.ang += dt * 9; st.sujo = true; }
    // ver a sola (mola)
    const ds = st.solaAlvo - st.sola; if (Math.abs(ds) > 0.0005) { st.sola += ds * (calmo ? 1 : Math.min(1, dt * 7)); st.sujo = true; } else st.sola = st.solaAlvo;
    // cores
    PARTES.forEach(p => { const a = atual[p.id], b = alvo[p.id]; if (Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) > 0.002) { a.lerp(b, calmo ? 1 : Math.min(1, dt * 11)); st.sujo = true; } });
    U.uCab.value.copy(atual.cab); U.uDet.value.copy(atual.det); U.uSol.value.copy(atual.sol); U.uLac.value.copy(atual.lac);
    for (let i = 0; i < 4; i++) { if (flash[i] > 0.003) { flash[i] *= Math.pow(0.04, dt); st.sujo = true; } else flash[i] = 0; }
    U.uFoco.value.set(...flash);

    // posições
    rig.visible = rigR.visible = !!t0Queda || st.pronto;
    const q = st.queda; let y = MEIA_Y;
    if (q < 1) { // cai de 1,8 acima, bate em 45% e quica 2 vezes
      const s = q < 0.45 ? 1 - Math.pow(q / 0.45, 2) : Math.abs(Math.sin((q - 0.45) / 0.55 * Math.PI * 2)) * Math.pow(1 - (q - 0.45) / 0.55, 2) * 0.12;
      y += s * 1.8;
    }
    const sl = easeIO(clamp(st.sola, 0, 1));
    rig.position.y = y + sl * 0.34;
    rig.rotation.x = -sl * Math.PI / 2 * 0.94;
    rig.rotation.z = Math.sin(sl * Math.PI) * 0.12;
    giro.rotation.y = THREE.MathUtils.degToRad(st.ang + st.seg);
    espelho.visible = sl < 0.2; rigR.position.copy(rig.position); rigR.rotation.copy(rig.rotation); giroR.rotation.y = giro.rotation.y;
    const alt = rig.position.y - MEIA_Y;
    sombra.scale.set(2.25 + alt * 0.8, 1, 1.05 + alt * 0.8);
    sombra.rotation.z = giro.rotation.y * (1 - sl);
    sombra.material.opacity = (st.pronto || q > 0 ? 1 : 0) * clamp(1 - alt * 0.9, 0.2, 1);
    const qv = st.solaAlvo ? 4 : [0, 3, 2, 1][Math.round((((st.ang + st.seg) % 360) + 360) % 360 / 90) % 4];
    if (qv !== vistaOn) { vistaOn = qv; $$('.tira button').forEach((b, i) => b.classList.toggle('on', i === qv)); }
    // arco do anel acompanha a ponta do tênis
    anelMat.uniforms.uArc.value = (((st.ang + st.seg) / 360) % 1 + 1) % 1;
  }
  if (st.sujo) { renderer.render(cena, cam); st.sujo = false; }
}

// ───────── início ─────────
async function iniciar() {
  layout(); addEventListener('resize', layout);
  montarUI(); ligarGestos(); ligarPaineis(); desenharSacola();
  $('.btn-sola').addEventListener('click', () => mostrarSola(st.solaAlvo === 0));
  $('.btn-360').addEventListener('click', () => { mostrarSola(false); t0Intro = performance.now(); st.alvoAng = null; st.vel = 0; pausaAuto(); });
  $('.btn-monte').addEventListener('click', () => { const c = $('.cartao-monte'); c.classList.remove('chama'); void c.offsetWidth; c.classList.add('chama'); flash[0] = flash[1] = flash[2] = flash[3] = 0.7; });
  $('.comprar').addEventListener('click', porNaSacola);
  $('.btn-sacola').addEventListener('click', () => abrirSacola(true));
  $('.gaveta .fechar').addEventListener('click', () => abrirSacola(false));
  $('.veu').addEventListener('click', () => abrirSacola(false));
  $('.zap').addEventListener('click', e => { if (!sacola.length) { e.preventDefault(); aviso('Ponha um par na sacola primeiro'); } });
  requestAnimationFrame(quadro);

  try {
    const [buf, imM, imR, imN, imO, exr] = await Promise.all([
      conta(bufferDe(ASSETS.tenis)), conta(imagemDe(ASSETS.mascara)), conta(imagemDe(ASSETS.relevo)),
      conta(imagemDe(ASSETS.normal)), conta(imagemDe(ASSETS.orm)), conta(bufferDe(ASSETS.hdri)),
    ]);
    const tx = { mascara: textura(imM), normal: textura(imN), orm: textura(imO) };
    U.uRel.value = textura(imR);
    const dados = new EXRLoader().parse(exr);
    const env = new THREE.DataTexture(dados.data, dados.width, dados.height, THREE.RGBAFormat, dados.type);
    env.mapping = THREE.EquirectangularReflectionMapping; env.colorSpace = THREE.LinearSRGBColorSpace; env.needsUpdate = true;
    const pm = new THREE.PMREMGenerator(renderer); cena.environment = pm.fromEquirectangular(env).texture; pm.dispose(); env.dispose();
    cena.environmentRotation = new THREE.Euler(0, 1.2, 0);
    const geo = geometriaTenis(buf);
    MEIA_Y = geo.boundingBox.max.y;
    const mat = materialTenis(tx);
    tenis = new THREE.Mesh(geo, mat); giro.add(tenis);
    giroR.add(new THREE.Mesh(geo, mat));
    st.queda = 0; rig.position.y = 9;
    renderer.compile(cena, cam);
    fazerMiniaturas();
    await new Promise(r => setTimeout(r, calmo ? 0 : 280));
    comecar();
  } catch (e) {
    console.error(e); $('.carregando').innerHTML = 'Não deu pra carregar o 3D. <a href="">Tentar de novo</a>';
  }
}
document.fonts.ready.then(() => { if (st.pronto) escolherParte(parteAtiva, true); });
iniciar();
