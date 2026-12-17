// CÍRCULO · página 1: três carros num círculo. A rolagem desce a câmera da vista de cima
// (o círculo inteiro) até a altura dos olhos e depois gira o anel: um carro sai, o próximo chega.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

// ===== TROQUE AQUI =====
const CARROS = [
  { id: 'ferrari', nome: 'Ferrari <em>458</em> Italia', txt: 'O V8 aspirado de motor central, no último ano em que a Ferrari fez esse motor sem turbo.',
    dados: [['Motor', 'V8 4.5 aspirado'], ['Potência', '570 cv'], ['0 a 100', '3,4 s'], ['Disponível', 'para membros']],
    pintura: /Body_Color/, giro: 0,
    // [nome, cor, metálico]: Rosso Corsa é tinta sólida (sem metal), por isso o metálico baixo
    cores: [['Rosso Corsa', '#c3070c', 0.02], ['Nero Daytona', '#0a0a0c', 0.45], ['Bianco Avus', '#e9e7e1', 0.0], ['Giallo Modena', '#f2b705', 0.02]] },
  { id: 'conceito', nome: 'Conceito <em>Nº 4</em>', txt: 'Protótipo de exposição, peça única na garagem do clube. Pintura com verniz e reflexo iridescente.',
    dados: [['Tipo', 'Protótipo de estúdio'], ['Unidades', 'Peça de exposição'], ['Disponível', 'sob consulta']],
    pintura: /Paint 1 Carmine/, giro: 0,
    cores: [['Carmim', '#7a0508', 0.5], ['Pérola', '#d9d6cf', 0.35], ['Grafite', '#202226', 0.7]] },
  { id: 'fusca', nome: 'Fusca <em>clássico</em>', txt: 'Motor boxer traseiro refrigerado a ar. Muita coleção séria começou por um destes.',
    dados: [['Motor', 'Boxer traseiro, a ar'], ['Estado', 'Clássico de coleção'], ['Disponível', 'para membros']],
    pintura: null, giro: 0, cores: [] }
];
const WHATSAPP = '5511964650141'; // número da GuDev (conceito)
// =======================

const $ = s => document.querySelector(s);
$('#convite').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Olá! Vi o CÍRCULO e quero pedir um convite para o clube.');

const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fraco = matchMedia('(max-width: 760px)').matches;
const canvas = $('#cena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, fraco ? 1.5 : 1.75));
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const cena = new THREE.Scene();
const FUNDO = new THREE.Color('#0b0a09');
cena.background = FUNDO;
cena.fog = new THREE.Fog('#0b0a09', 16, 36);
const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 90);

// ESTÚDIO: o que deixa carro de verdade é o reflexo. Sala escura com softboxes compridas
// (como nas fotos de salão: faixas brancas correndo pela lataria) vira o mapa de reflexo.
(() => {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const est = new THREE.Scene();
  est.background = new THREE.Color('#050505');
  const caixa = (w, h, x, y, z, rx, ry, int, cor = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(int), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); est.add(m);
  };
  caixa(16, 2.2, 0, 7, 0, Math.PI / 2, 0, 7);              // softbox comprida em cima
  caixa(16, 0.9, 0, 6.5, 3.4, Math.PI / 2.4, 0, 4);         // faixa da frente
  caixa(16, 0.9, 0, 6.5, -3.4, -Math.PI / 2.4, 0, 3);       // faixa de trás
  caixa(3, 6, -9, 2.5, 0, 0, Math.PI / 2, 2.2, '#fff1dc');  // painel lateral quente
  caixa(3, 6, 9, 2.5, 0, 0, -Math.PI / 2, 1.4);              // painel lateral frio
  caixa(30, 1.2, 0, 0.6, -12, 0, 0, 0.6, '#c9b48a');         // linha dourada no horizonte
  const chaoE = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: '#1a1714' }));
  chaoE.rotation.x = -Math.PI / 2; chaoE.position.y = -0.4; est.add(chaoE);
  cena.environment = pmrem.fromScene(est, 0.02).texture;
})();

// luz principal com sombra de verdade (contato das rodas) + contraluz quente
const spot = new THREE.SpotLight('#fff4e6', 120, 32, 0.4, 0.9, 2);
spot.position.set(1.2, 11, 5.2 + 2); spot.target.position.set(0, 0, 5.2);
spot.castShadow = true; spot.shadow.mapSize.set(fraco ? 1024 : 2048, fraco ? 1024 : 2048);
spot.shadow.bias = -0.0004; spot.shadow.normalBias = 0.04; spot.shadow.radius = 6; spot.shadow.camera.near = 4; spot.shadow.camera.far = 20;
cena.add(spot, spot.target);
const rim = new THREE.DirectionalLight('#e2c99a', 1.6); rim.position.set(-6, 3, -8); cena.add(rim);

// CHÃO: espelho de verdade (Reflector) com um véu escuro por cima = piso polido de salão
const R = 5.2;
const espelho = new Reflector(new THREE.CircleGeometry(30, 96), {
  textureWidth: Math.round(innerWidth * (fraco ? 0.5 : 0.75)), textureHeight: Math.round(innerHeight * (fraco ? 0.5 : 0.75)),
  color: 0x8a8580, clipBias: 0.003
});
espelho.rotation.x = -Math.PI / 2; cena.add(espelho);
const veu = new THREE.Mesh(new THREE.CircleGeometry(30, 96), new THREE.MeshBasicMaterial({ color: '#070605', transparent: true, opacity: 0.9 }));
veu.rotation.x = -Math.PI / 2; veu.position.y = 0.002; cena.add(veu);
const sombraReal = new THREE.Mesh(new THREE.CircleGeometry(30, 96), new THREE.ShadowMaterial({ opacity: 0.55 }));
sombraReal.rotation.x = -Math.PI / 2; sombraReal.position.y = 0.003; sombraReal.receiveShadow = true; cena.add(sombraReal);
const poca = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,240,220,.22)'); gr.addColorStop(0.5, 'rgba(255,240,220,.08)'); gr.addColorStop(1, 'rgba(255,240,220,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, 0.0025, R); cena.add(m); return m;
})();
function anelLuz(r, larg, cor, int) {
  const m = new THREE.Mesh(new THREE.RingGeometry(r - larg, r + larg, 256), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(1.6), transparent: true, opacity: int, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.005; cena.add(m); return m;
}
anelLuz(R, 0.012, '#e8d3a2', 0.9);
anelLuz(R + 3.0, 0.006, '#c9b48a', 0.3);
anelLuz(R - 3.0, 0.006, '#c9b48a', 0.22);
const halo = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128);
  gr.addColorStop(0, 'rgba(201,180,138,0)'); gr.addColorStop(0.78, 'rgba(201,180,138,.07)'); gr.addColorStop(0.83, 'rgba(201,180,138,.0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(R * 2.5, R * 2.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.004; cena.add(m); return m;
})();
// sombra de oclusão debaixo do carro (o escuro forte entre pneus que toda foto tem)
const texSombra = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  g.filter = 'blur(10px)'; g.fillStyle = 'rgba(0,0,0,1)'; g.beginPath(); g.roundRect(30, 26, 68, 204, 30); g.fill();
  g.filter = 'blur(22px)'; g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.roundRect(18, 14, 92, 228, 40); g.fill();
  return new THREE.CanvasTexture(c);
})();

// PÓS: brilho só onde a luz estoura, vinheta e grão de foto
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: fraco ? 2 : 4 }));
composer.addPass(new RenderPass(cena, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.22, 0.5, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const acabamento = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uT;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 d=vUv-.5;float v=smoothstep(.85,.25,length(d*vec2(1.,.8)));
  c.rgb*=mix(.55,1.,v);c.rgb+=(h(vUv*vec2(1920.,1080.)+uT)-.5)*.035;gl_FragColor=c;}`
});
composer.addPass(acabamento);

const anel = new THREE.Group(); cena.add(anel);
const passo = (Math.PI * 2) / CARROS.length;
const pinturas = [];
const giradores = [];

// carregar modelos: cada um vem num modelo/<id>.js (base64), porque o app não serve .glb
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
function b64(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
let carregados = 0;
const carga = $('#carga');
function progresso() { carga.style.strokeDashoffset = 113.1 * (1 - carregados / CARROS.length); }

async function montar(cfg, i) {
  const gltf = await loader.parseAsync(b64(window.CIRCULO_M[cfg.id]), '');
  const m = gltf.scene;
  // normaliza: frente pra +z, 4,6 de comprimento, rodas no chão
  let box = new THREE.Box3().setFromObject(m, true); const tam = box.getSize(new THREE.Vector3());
  if (tam.x > tam.z) m.rotation.y = Math.PI / 2;
  m.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(m, true); box.getSize(tam);
  const k = 4.6 / Math.max(tam.x, tam.z); m.scale.setScalar(k);
  m.updateMatrixWorld(true); box = new THREE.Box3().setFromObject(m, true);
  const c = box.getCenter(new THREE.Vector3());
  m.position.x -= c.x; m.position.z -= c.z; m.position.y -= box.min.y;
  let paint = null;
  m.traverse(o => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const mt = o.material;
    if (cfg.pintura && cfg.pintura.test(mt.name)) {
      if (!paint) {
        paint = new THREE.MeshPhysicalMaterial({ color: cfg.cores[0][1], metalness: cfg.cores[0][2], roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.015, envMapIntensity: 1.25, normalMap: cfg.id === 'conceito' ? null : (mt.normalMap || null), iridescence: cfg.id === 'conceito' ? 0.25 : 0, iridescenceIOR: 1.45 });
        paint.name = mt.name;
      }
      o.material = paint;
    } else if (/Glass_Gray|Projector_Glass|^Glass$/.test(mt.name)) {
      o.material = new THREE.MeshPhysicalMaterial({ color: '#0c0d0f', metalness: 0.2, roughness: 0.04, transparent: true, opacity: 0.55, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
    } else if (/metal_chrome|metal_gray/.test(mt.name)) {
      mt.color.set('#9a9a9c'); mt.metalness = 1; mt.roughness = 0.22;
    } else if (/Tires|Tiretread|Tireside/.test(mt.name)) {
      mt.color.set('#111'); mt.roughness = 0.85; mt.metalness = 0;
    } else if (/Carpet|Interior_light|Leather$|Interior_dark/.test(mt.name)) {
      mt.color.set(/Leather$/.test(mt.name) ? '#1b1715' : '#141312'); mt.roughness = 0.8;
    } else if (/Material01/.test(mt.name) && cfg.id === 'fusca') {
      o.material = new THREE.MeshPhysicalMaterial({ map: mt.map, normalMap: mt.normalMap, color: mt.color, roughness: 0.28, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03 });
    } else if (mt.isMeshStandardMaterial) mt.envMapIntensity = 1.1;
    o.castShadow = true;
  });
  const gira = new THREE.Group(); gira.add(m);
  gira.rotation.y = cfg.giro;
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.4), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false, opacity: 0.85 }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.006;
  const vaga = new THREE.Group();
  const a = i * passo;
  vaga.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
  // carro de lado na pista do círculo, com a frente levemente pra câmera (3/4)
  vaga.rotation.y = a + Math.PI / 2 + 0.55;
  vaga.add(sombra, gira); anel.add(vaga);
  pinturas[i] = paint; giradores[i] = gira;
  carregados++; progresso();
}

// ===== rolagem =====
const anelSec = $('#anel');
let alvoAnel = 0, anelAtual = 0, desce = 0, desceAtual = 0, fimAtual = 0;
const sstep = t => t * t * (3 - 2 * t);
function lerRolagem() {
  const vh = innerHeight;
  const y = scrollY;
  desce = Math.min(Math.max(y / vh, 0), 1);
  const ini = anelSec.offsetTop, alt = anelSec.offsetHeight - vh;
  const p = Math.min(Math.max((y - ini) / alt, 0), 1);
  const f = p * (CARROS.length - 1);
  const i = Math.floor(f), fr = f - i;
  // pausa em cada carro: o giro acontece no meio do trecho
  const g = sstep(Math.min(Math.max((fr - 0.22) / 0.56, 0), 1));
  alvoAnel = Math.min(i + g, CARROS.length - 1);
  const fimIni = ini + alt;
  fimAtual = Math.min(Math.max((y - fimIni) / (vh * 0.8), 0), 1);
  $('#ficha').classList.toggle('on', y > vh * 0.6 && fimAtual < 0.5);
  $('#dica').classList.toggle('on', y > vh * 0.6 && fimAtual < 0.5);
  $('#dial').style.strokeDashoffset = 106.8 * (1 - p);
}
addEventListener('scroll', lerRolagem, { passive: true });

// ===== ficha do carro da frente =====
let fichaAtual = -1;
function mostrarFicha(i) {
  if (i === fichaAtual) return; fichaAtual = i;
  const box = $('#fichaIn'); box.classList.add('sai');
  setTimeout(() => {
    const c = CARROS[i];
    $('#fNum').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(CARROS.length).padStart(2, '0');
    $('#fNome').innerHTML = c.nome; $('#fTxt').textContent = c.txt;
    $('#fDados').innerHTML = c.dados.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    const cores = $('#cores');
    cores.innerHTML = c.cores.length ? c.cores.map(([n, h], k) => `<button style="background:${h}" aria-label="Pintura ${n}" aria-pressed="${k === 0}" data-cor="${h}" data-k="${k}"></button>`).join('') + `<span id="corNome">${c.cores[0][0]}</span>` : '<span>Pintura original de época</span>';
    box.classList.remove('sai');
  }, reduz ? 0 : 260);
}
const corAlvo = new THREE.Color();
let pintando = null, metalAlvo = 0;
$('#cores').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const i = fichaAtual, p = pinturas[i]; if (!p) return;
  $('#cores').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('#corNome').textContent = CARROS[i].cores.find(c => c[1] === b.dataset.cor)[0];
  corAlvo.set(b.dataset.cor); pintando = p; metalAlvo = CARROS[i].cores[+b.dataset.k][2];
});

// arrastar gira o carro da frente sobre a própria vaga
let arrasto = null, giroExtra = 0, giroVel = 0;
canvas.addEventListener('pointerdown', e => { arrasto = { x: e.clientX }; });
addEventListener('pointermove', e => { if (!arrasto) return; const dx = e.clientX - arrasto.x; arrasto.x = e.clientX; giroVel = dx * 0.006; giroExtra += giroVel; });
addEventListener('pointerup', () => { arrasto = null; });
let mx = 0, my = 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

function tamanho() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); cam.aspect = w / h;
  cam.fov = w / h < 0.8 ? 34 : 22; cam.updateProjectionMatrix();
  composer.setSize(w, h); bloom.setSize(w, h);
  lerRolagem();
}
addEventListener('resize', tamanho);

const olho = new THREE.Vector3(), mira = new THREE.Vector3();
let ultimo = performance.now();
function quadro(t) {
  const dt = Math.min((t - ultimo) / 1000, 0.05); ultimo = t;
  const k = reduz ? 1 : 1 - Math.pow(0.0015, dt);
  anelAtual += (alvoAnel - anelAtual) * k;
  desceAtual += (desce - desceAtual) * k;
  // anel gira: carro i fica na frente quando anel.rotation.y = -i*passo
  anel.rotation.y = -anelAtual * passo;
  const frente = Math.round(anelAtual);
  if (carregados === CARROS.length) mostrarFicha(Math.min(frente, CARROS.length - 1));
  if (!arrasto) { giroVel *= Math.pow(0.04, dt); giroExtra += giroVel; giroExtra *= Math.pow(0.35, dt); }
  giradores.forEach((g, i) => { if (g) g.rotation.y = CARROS[i].giro + (i === frente ? giroExtra : 0); });
  if (pintando) { const q = 1 - Math.pow(0.02, dt); pintando.color.lerp(corAlvo, q); pintando.metalness += (metalAlvo - pintando.metalness) * q; }
  // câmera: de cima (círculo inteiro) até a altura dos olhos, de frente pro carro da vaga 0
  const d = sstep(desceAtual), estreito = cam.aspect < 0.8;
  const cima = new THREE.Vector3(0, estreito ? 38 : 30, 0.01);
  const baixo = new THREE.Vector3(estreito ? 1.6 : 2.6, 1.05, R + (estreito ? 18.5 : 12.5));
  olho.lerpVectors(cima, baixo, d);
  olho.x += mx * 0.6 * d; olho.y += -my * 0.3 * d;
  // depois do anel a câmera sobe e se afasta enquanto o bloco de texto cobre a cena
  olho.y += fimAtual * 2.5; olho.z += fimAtual * 3;
  mira.set(estreito ? 0.3 : -0.75 * d, 0.62 * d, R * d);
  cam.position.copy(olho); cam.lookAt(mira);
  cena.fog.near = 16 + (1 - d) * 30; cena.fog.far = 36 + (1 - d) * 40;
  halo.material.opacity = 1 - d * 0.6;
  veu.material.opacity = 0.9 + (1 - d) * 0.1; poca.material.opacity = d; sombraReal.visible = d > 0.4;
  acabamento.uniforms.uT.value = (t * 0.06) % 100;
  composer.render();
  requestAnimationFrame(quadro);
}

// espera os scripts dos modelos (defer) e monta
addEventListener('DOMContentLoaded', async () => {
  tamanho(); progresso();
  requestAnimationFrame(quadro);
  await MeshoptDecoder.ready;
  await Promise.all(CARROS.map((c, i) => montar(c, i).catch(err => { console.error(c.id, err); carregados++; progresso(); })));
  $('#carregando').classList.add('fora');
  lerRolagem();
});

// cortina creme ao ir pro guarda-roupa (a página 2 começa nessa cor)
document.querySelectorAll('[data-cortina]').forEach(a => a.addEventListener('click', e => {
  if (reduz) return; e.preventDefault();
  const c = $('#cortina');
  c.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' })
    .finished.then(() => { location.href = a.getAttribute('href'); });
}));
