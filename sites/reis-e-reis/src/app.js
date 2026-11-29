// Reis e Reis | Química para Construção — prévia GuDev (29/11/2026)
// 3D: amostra de piso em camadas (Three.js) + HDRIs do Poly Haven (CC0).
// Build: node sites/reis-e-reis/build.mjs
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import hdrEstudio from '../../../gudev/efeitos/hdri/studio.exr';
import hdrGalpao from '../../../gudev/efeitos/hdri/warehouse.exr';

/* =====================================================================
   DADOS · TROQUE AQUI
   ===================================================================== */
const CONTATO = {
  // WhatsApp comercial só com DDI + DDD + número, ex.: '5511999999999'.
  // Enquanto for null, os botões levam ao formulário e o formulário abre o Direct do Instagram.
  whatsapp: null,
  instagram: 'reisereis.oficial',
  linktree: 'https://linktr.ee/reisereis',
  site: 'https://www.reisereis.com.br',
};

// Linhas de produto. Só o nome é confirmado (destaques do Instagram).
// descricao: texto oficial da empresa (null = mostra o texto neutro abaixo)
// ficha: [['Aplicação','...'], ['Embalagem','...']] (vazio = não aparece)
// link: página oficial do produto (null = o botão leva ao contato com o produto já escolhido)
const PRODUTOS = [
  { nome: 'Reisfórmula', arte: 'celulas', cor: '#04163d', descricao: null, ficha: [], link: null },
  { nome: 'RR Barrier', arte: 'cristais', cor: '#062a57', descricao: null, ficha: [], link: null },
  { nome: 'Durafort', arte: 'fibras', cor: '#141a24', descricao: null, ficha: [], link: null },
];
const DESC_NEUTRA = 'Linha registrada da Reis e Reis. Fale com um especialista para receber a ficha técnica e a indicação certa para o seu projeto.';

// Camadas da seção "Ciência": representação conceitual de um sistema de piso (não é ficha de produto)
const CAMADAS = [
  { k: '05', nome: 'Acabamento', d: 'A superfície que recebe o tráfego e mostra o resultado.' },
  { k: '04', nome: 'Camada de desempenho', d: 'Onde a química trabalha pela resistência do conjunto.' },
  { k: '03', nome: 'Preparo da superfície', d: 'A ligação entre o concreto e o que vem por cima.' },
  { k: '02', nome: 'Concreto estrutural', d: 'A placa que sustenta a operação.' },
  { k: '01', nome: 'Base', d: 'O apoio de tudo: o solo preparado.' },
];

/* ===================================================================== */
const PARAM = new URLSearchParams(location.search);
const MODO_RENDER = PARAM.get('render');
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const toque = matchMedia('(hover: none), (pointer: coarse)').matches;
const celular = () => innerWidth < 761;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const faixa = (p, a, b) => clamp01((p - a) / (b - a));
const suave = (t) => t * t * (3 - 2 * t);

/* ---------------- ruído e texturas ---------------- */
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// fbm barato: ruído de valor em baixa resolução, ampliado com suavização
function nuvem(w, h, celula, seed, oitavas = 4) {
  const c = canvas(w, h), x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let o = 0; o < oitavas; o++) {
    const cw = Math.max(2, Math.round(w / (celula / 2 ** o))), ch = Math.max(2, Math.round(h / (celula / 2 ** o)));
    const p = canvas(cw, ch), px = p.getContext('2d'), id = px.createImageData(cw, ch);
    for (let i = 0; i < cw * ch; i++) { const v = r() * 255; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
    px.putImageData(id, 0, 0);
    x.globalAlpha = 0.55 / (o + 1); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(p, 0, 0, w, h);
  }
  x.globalAlpha = 1; return c;
}
function grao(ctx, w, h, amp, seed) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data, r = rng(seed);
  for (let i = 0; i < d.length; i += 4) { const g = (r() - 0.5) * amp; d[i] += g; d[i + 1] += g; d[i + 2] += g; }
  ctx.putImageData(id, 0, 0);
}
function pedra(ctx, cx, cy, raio, cor, r, contorno = 0.28, brilho = 0.18) {
  const n = 7 + Math.floor(r() * 5), rot = r() * 6.28, along = 0.6 + r() * 0.5;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * 6.283, rr = raio * (0.62 + r() * 0.42);
    const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * along;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = cor; ctx.fill();
  if (raio > 3) {
    const g = ctx.createLinearGradient(cx - raio, cy - raio, cx + raio, cy + raio);
    g.addColorStop(0, `rgba(255,255,255,${brilho})`); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(0,0,0,${brilho})`);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = Math.max(0.6, raio * 0.05); ctx.strokeStyle = `rgba(20,18,16,${contorno})`; ctx.stroke();
  }
}
const PALETAS = {
  agregado: ['#d9d5cc', '#b7b0a4', '#8f8a82', '#6b6762', '#3f3d3b', '#2a2929', '#a08b74', '#c4ab8c', '#7d6957', '#e9e6df', '#5b5f66', '#9a9ea5'],
  sal: ['#1d1d1e', '#2c2b2b', '#3b3a39', '#f3f1ec', '#e0ddd6', '#8a857d', '#5d5a56'],
  creme: ['#b7a283', '#a58e70', '#efe6d4', '#8c7a63', '#c9b89c', '#d9cbb2'],
  concreto: ['#7e7b76', '#6a6763', '#8f8b84', '#5a5752', '#99938a', '#726d66'],
  brita: ['#4d4a46', '#5f5a54', '#3a3734', '#6e6861', '#2c2a28', '#7b746b'],
};
// acabamentos polidos (topo da amostra) — base de cimento + agregados cortados
function texAcabamento(tipo, N, seed = 7) {
  const c = canvas(N, N), x = c.getContext('2d'), r = rng(seed), k = N / 1024;
  const base = { sal: '#b9b8b3', creme: '#d6c9ae', agregado: '#8e8b84' }[tipo];
  x.fillStyle = base; x.fillRect(0, 0, N, N);
  x.globalCompositeOperation = 'soft-light'; x.drawImage(nuvem(N, N, 380 * k, seed + 1), 0, 0);
  x.globalCompositeOperation = 'source-over';
  const pal = PALETAS[tipo];
  if (tipo === 'agregado') {
    for (let i = 0; i < 1100 * k * k; i++) pedra(x, r() * N, r() * N, (4 + 30 * r() ** 2.4) * k + 1, pal[(r() * pal.length) | 0], r, 0.3, 0.22);
    for (let i = 0; i < 4200 * k * k; i++) pedra(x, r() * N, r() * N, (1 + 3 * r()) * k + 0.6, pal[(r() * pal.length) | 0], r);
  } else if (tipo === 'sal') {
    for (let i = 0; i < 16000 * k * k; i++) pedra(x, r() * N, r() * N, (0.8 + 3.6 * r() ** 2.5) * k + 0.5, pal[(r() * pal.length) | 0], r, 0.2, 0.1);
    for (let i = 0; i < 260 * k * k; i++) pedra(x, r() * N, r() * N, (5 + 7 * r()) * k, pal[(r() * pal.length) | 0], r, 0.25, 0.15);
  } else {
    x.globalAlpha = 0.85;
    for (let i = 0; i < 7000 * k * k; i++) pedra(x, r() * N, r() * N, (0.7 + 2.6 * r() ** 2.4) * k + 0.4, pal[(r() * pal.length) | 0], r, 0.12, 0.06);
    x.globalAlpha = 1;
  }
  grao(x, N, N, tipo === 'creme' ? 7 : 10, seed + 3);
  return c;
}
// concreto bruto (chão e lateral); corte=true mostra brita na seção cortada
function texConcreto(w, h, seed, corte = false, escuro = 0) {
  const c = canvas(w, h), x = c.getContext('2d'), r = rng(seed), k = w / 1024;
  x.fillStyle = escuro ? '#5c5f64' : '#77787a'; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.3; x.drawImage(nuvem(w, h, 300 * k, seed), 0, 0);
  x.globalCompositeOperation = 'soft-light'; x.globalAlpha = 0.6; x.drawImage(nuvem(w, h, 60 * k, seed + 9, 3), 0, 0); x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
  if (corte) {
    const pal = PALETAS.concreto;
    for (let i = 0; i < (w * h) / 900; i++) pedra(x, r() * w, r() * h, (3 + 20 * r() ** 2) * k + 1, pal[(r() * pal.length) | 0], r, 0.22, 0.06);
  }
  // poros
  for (let i = 0; i < (w * h) / 260; i++) {
    const pr = (0.4 + r() ** 3 * 2.4) * Math.max(k, 0.5);
    x.fillStyle = `rgba(30,30,32,${0.25 + r() * 0.45})`; x.beginPath(); x.ellipse(r() * w, r() * h, pr, pr * (0.6 + r() * 0.4), r() * 3, 0, 6.29); x.fill();
  }
  grao(x, w, h, 16, seed + 2);
  return c;
}
function texBrita(w, h, seed) {
  const c = canvas(w, h), x = c.getContext('2d'), r = rng(seed), k = w / 1024;
  x.fillStyle = '#3c3935'; x.fillRect(0, 0, w, h);
  const pal = PALETAS.brita;
  for (let i = 0; i < (w * h) / 120; i++) pedra(x, r() * w, r() * h, (3 + 13 * r()) * k + 1, pal[(r() * pal.length) | 0], r, 0.5, 0.25);
  grao(x, w, h, 18, seed + 1);
  return c;
}
function texLiso(w, h, cor, seed, amp = 8) {
  const c = canvas(w, h), x = c.getContext('2d');
  x.fillStyle = cor; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'soft-light'; x.globalAlpha = 0.6; x.drawImage(nuvem(w, h, 200 * w / 1024, seed, 3), 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; grao(x, w, h, amp, seed);
  return c;
}
function tex(c, rep = 1, cor = true) {
  const t = new THREE.CanvasTexture(c);
  if (cor) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8;
  return t;
}

/* =====================================================================
   3D
   ===================================================================== */
const TOPO_Y = 0.82; // altura da face de cima da amostra montada
function iniciar3D(cv) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !celular() || MODO_RENDER, alpha: MODO_RENDER === 'bloco', preserveDrawingBuffer: !!MODO_RENDER, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;
  const DPR = MODO_RENDER ? 1 : Math.min(devicePixelRatio || 1, celular() ? 1.5 : 1.75);
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const FUNDO = new THREE.Color('#020b22');
  if (MODO_RENDER !== 'bloco') renderer.setClearColor(FUNDO, 1); else renderer.setClearColor(0, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(FUNDO, 9, 24);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 90);

  // ambiente: reserva já no 1º quadro, depois o HDRI decodificado sem fetch (regra do 05: CSP do app)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envs = { reserva: pmrem.fromScene(new RoomEnvironment(), 0.04).texture };
  const exr = new EXRLoader();
  function carregaEnv(nome, url) {
    try {
      const bin = atob(url.slice(url.indexOf(',') + 1)); const buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      const d = exr.parse(buf.buffer);
      const t = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type);
      t.colorSpace = d.colorSpace; t.flipY = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
      t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true;
      envs[nome] = pmrem.fromEquirectangular(t).texture; envs[nome + 'Raw'] = t;
    } catch (e) { console.warn('HDRI', nome, e); }
  }
  scene.environment = envs.reserva;
  carregaEnv('estudio', hdrEstudio);
  if (envs.estudio) scene.environment = envs.estudio;
  scene.environmentIntensity = 0.3;

  const NT = MODO_RENDER ? 2048 : celular() ? 768 : 1024;
  const NS = MODO_RENDER ? 1024 : celular() ? 512 : 1024;

  // ---- faixa de luz analítica no reflexo (a "luz azul que atravessa") ----
  const U = { uFaixaPos: { value: -2 }, uFaixaInt: { value: 0 }, uFaixaCor: { value: new THREE.Color('#5d9bff') }, uFaixaDir: { value: new THREE.Vector3(1, 0, 0.35).normalize() } };
  function comFaixa(mat, ganho = 1) {
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.fragmentShader = 'uniform float uFaixaPos; uniform float uFaixaInt; uniform vec3 uFaixaCor; uniform vec3 uFaixaDir;\n' +
        sh.fragmentShader.replace('#include <opaque_fragment>', `{
          vec3 vdir = normalize(vViewPosition);
          vec3 rv = reflect(-vdir, normalize(normal));
          vec3 rw = normalize((vec4(rv, 0.0) * viewMatrix).xyz);
          float al = dot(rw, uFaixaDir);
          float banda = smoothstep(0.075, 0.0, abs(al - uFaixaPos)) + 0.35 * smoothstep(0.32, 0.0, abs(al - uFaixaPos));
          banda *= smoothstep(-0.05, 0.3, rw.y);
          float fres = 0.3 + 0.7 * pow(1.0 - max(dot(vdir, normalize(normal)), 0.0), 2.5);
          outgoingLight += uFaixaCor * banda * uFaixaInt * fres * ${ganho.toFixed(2)};
        }
        #include <opaque_fragment>`);
    };
    return mat;
  }

  // ---- materiais ----
  const acab = {};
  const geraAcab = (t) => (acab[t] ||= tex(texAcabamento(t, NT, { sal: 11, creme: 21, agregado: 31 }[t])));
  const matTopo = comFaixa(new THREE.MeshPhysicalMaterial({ map: geraAcab('sal'), roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1 }));
  const matAcabLado = new THREE.MeshStandardMaterial({ map: matTopo.map, roughness: 0.45 });
  const cConc = texConcreto(NS, Math.round(NS * 0.37), 5, true);
  const tConcLado = tex(cConc), tConcBump = tex(cConc, 1, false);
  const matConcLado = new THREE.MeshStandardMaterial({ map: tConcLado, bumpMap: tConcBump, bumpScale: 1.4, roughness: 0.92 });
  const cConcTopo = texConcreto(NS, NS, 8);
  const matConcTopo = new THREE.MeshStandardMaterial({ map: tex(cConcTopo), bumpMap: tex(cConcTopo, 1, false), bumpScale: 1, roughness: 0.88 });
  const cBrita = texBrita(NS, Math.round(NS * 0.15), 4);
  const matBrita = new THREE.MeshStandardMaterial({ map: tex(cBrita), bumpMap: tex(cBrita, 1, false), bumpScale: 3, roughness: 1 });
  const cBritaT = texBrita(NS / 2, NS / 2, 14);
  const matBritaTopo = new THREE.MeshStandardMaterial({ map: tex(cBritaT), bumpMap: tex(cBritaT, 1, false), bumpScale: 3, roughness: 1 });
  const matPrep = new THREE.MeshStandardMaterial({ map: tex(texLiso(256, 256, '#2c3038', 3)), roughness: 0.55 });
  const matDes = comFaixa(new THREE.MeshPhysicalMaterial({ map: tex(texLiso(512, 512, '#344055', 6, 6)), roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3 }), 0.35);
  const mats = (lado, topo) => [lado, lado, topo, lado, lado, lado];

  // ---- amostra em camadas ----
  const W = 2.6;
  const DEF = [ // de cima para baixo (mesma ordem de CAMADAS)
    { h: 0.1, m: mats(matAcabLado, matTopo) },
    { h: 0.15, m: mats(matDes, matDes) },
    { h: 0.05, m: mats(matPrep, matPrep) },
    { h: 0.95, m: mats(matConcLado, matConcTopo) },
    { h: 0.38, m: mats(matBrita, matBritaTopo) },
  ];
  const amostra = new THREE.Group(); scene.add(amostra);
  const camadas = []; let y = TOPO_Y;
  for (const d of DEF) {
    const g = new RoundedBoxGeometry(W, d.h, W, 2, Math.min(0.022, d.h * 0.3));
    const mesh = new THREE.Mesh(g, d.m);
    y -= d.h; mesh.position.y = y + d.h / 2; mesh.userData = { y0: mesh.position.y, h: d.h };
    amostra.add(mesh); camadas.push(mesh);
  }
  const BASE_Y = y;
  // sombra de contato
  const cs = canvas(256, 256), csx = cs.getContext('2d'), gr = csx.createRadialGradient(128, 128, 30, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(0.55, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); csx.fillStyle = gr; csx.fillRect(0, 0, 256, 256);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(W * 2.1, W * 2.1), new THREE.MeshBasicMaterial({ map: tex(cs, 1, false), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = BASE_Y + 0.003; scene.add(sombra);

  // ---- chão de concreto industrial ----
  const cChao = texConcreto(NS, NS, 3, false, 1);
  const tChao = tex(cChao, 7), tChaoB = tex(cChao, 7, false);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshPhysicalMaterial({ map: tChao, bumpMap: tChaoB, bumpScale: 0.6, color: '#151a23', roughness: 0.72, clearcoat: 0.08, clearcoatRoughness: 0.4, envMapIntensity: 0.12 }));
  chao.rotation.x = -Math.PI / 2; chao.position.y = BASE_Y; scene.add(chao);
  // juntas de dilatação: linhas sutis no chão
  const juntas = new THREE.Group();
  const jm = new THREE.MeshBasicMaterial({ color: '#0a0f1a', transparent: true, opacity: 0.35 });
  for (let i = -6; i <= 6; i++) {
    const a = new THREE.Mesh(new THREE.PlaneGeometry(70, 0.025), jm); a.rotation.x = -Math.PI / 2; a.position.set(0, BASE_Y + 0.002, i * 6 + 3); juntas.add(a);
    const b = a.clone(); b.rotation.z = Math.PI / 2; b.position.set(i * 6 + 3, BASE_Y + 0.002, 0); juntas.add(b);
  }
  scene.add(juntas);

  // ---- luzes ----
  const chave = new THREE.SpotLight('#f3f5fa', 105, 34, 0.3, 0.95, 1.5); chave.position.set(-6, 9, 7); scene.add(chave, chave.target);
  const preench = new THREE.DirectionalLight('#9fb4dd', 0.25); preench.position.set(3, 4, 8); scene.add(preench);
  const recorte = new THREE.DirectionalLight('#3d7bff', 1.1); recorte.position.set(5, 2.5, -5); scene.add(recorte);
  const spot = new THREE.SpotLight('#2f7bff', 0, 30, 0.42, 1, 1.4); spot.position.set(0, 9, 2); scene.add(spot, spot.target);
  const luzCursor = new THREE.PointLight('#bcd4ff', 0, 7, 1.6); scene.add(luzCursor);

  // ---- partículas (poeira fina) ----
  const NP = MODO_RENDER ? 0 : celular() ? 90 : 200;
  const pg = new THREE.BufferGeometry(), pp = new Float32Array(NP * 3), pv = new Float32Array(NP);
  const rp = rng(99);
  for (let i = 0; i < NP; i++) { pp[i * 3] = (rp() - 0.5) * 12; pp[i * 3 + 1] = BASE_Y + rp() * 5; pp[i * 3 + 2] = (rp() - 0.5) * 12; pv[i] = 0.2 + rp(); }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const cp = canvas(64, 64), cpx = cp.getContext('2d'), gp = cpx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gp.addColorStop(0, 'rgba(255,255,255,1)'); gp.addColorStop(0.3, 'rgba(190,215,255,.5)'); gp.addColorStop(1, 'rgba(190,215,255,0)'); cpx.fillStyle = gp; cpx.fillRect(0, 0, 64, 64);
  const poeira = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.045, map: tex(cp, 1, false), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  scene.add(poeira);

  // ---- estado ----
  const S = {
    cam: { az: 0.2, el: 0.05, dist: 2.4, tx: 0.3, ty: TOPO_Y, tz: 0.2 },
    explode: 0, montagem: 1, giro: 0, spot: 0, cursor: 0, poeira: 0, offX: 0, offY: 0,
  };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const ray = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TOPO_Y - 0.6), pt = new THREE.Vector3();
  let W0 = 1, H0 = 1;
  function tamanho() {
    W0 = innerWidth; H0 = innerHeight;
    renderer.setSize(W0, H0, false);
    camera.aspect = W0 / H0; camera.updateProjectionMatrix();
  }
  // distância que encaixa um objeto de largura w e altura h
  function encaixe(w, h, fw = 0.8, fh = 0.6) {
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 2;
    return Math.max(h / (fh * t), w / (fw * t * camera.aspect));
  }
  function aplicaCam(c) {
    const ce = Math.cos(c.el);
    camera.position.set(c.tx + c.dist * ce * Math.sin(c.az) + mouse.sx * 0.35, c.ty + c.dist * Math.sin(c.el) + mouse.sy * 0.22, c.tz + c.dist * ce * Math.cos(c.az));
    camera.lookAt(c.tx, c.ty, c.tz);
    if (S.offX || S.offY) camera.setViewOffset(W0, H0, -S.offX * W0, -S.offY * H0, W0, H0); else camera.clearViewOffset();
  }
  function trocaAcabamento(t, animar = true) {
    const nova = geraAcab(t);
    if (!animar) { matTopo.map = matAcabLado.map = nova; matTopo.needsUpdate = matAcabLado.needsUpdate = true; return; }
    // a luz varre a amostra e o acabamento troca no meio da passada
    const o = { p: -1.3 };
    gsap.timeline()
      .to(o, { p: 1.3, duration: 1.1, ease: 'power2.inOut', onUpdate: () => { U.uFaixaPos.value = o.p; } })
      .add(() => { matTopo.map = matAcabLado.map = nova; }, 0.5)
      .to(U.uFaixaInt, { value: 3.2, duration: 0.35, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.2);
    gsap.fromTo(amostra.position, { y: 0 }, { y: 0.06, duration: 0.35, yoyo: true, repeat: 1, ease: 'sine.inOut' });
  }

  let t0 = performance.now(), ligado = true, idleFaixa = true;
  const tmp = new THREE.Vector3();
  function quadro(agora) {
    const t = (agora - t0) / 1000;
    mouse.sx = lerp(mouse.sx, mouse.x, 0.05); mouse.sy = lerp(mouse.sy, mouse.y, 0.05);
    // montagem: camadas sobem do chão; explode: camadas se afastam
    const gap = 0.62;
    camadas.forEach((m, i) => {
      const n = camadas.length - 1 - i; // base = 0
      const mont = clamp01(S.montagem * 1.6 - n * 0.15);
      const subida = (1 - suave(mont)) * (-1.4 - n * 0.25);
      m.position.y = m.userData.y0 + subida + S.explode * (n * gap);
      m.visible = mont > 0.001;
      m.rotation.y = S.explode * (n - 2) * 0.05;
    });
    sombra.material.opacity = 0.9 * clamp01(S.montagem * 2);
    amostra.rotation.y = S.giro + (reduz ? 0 : Math.sin(t * 0.18) * 0.12);
    // luz que varre sozinha de tempos em tempos
    if (idleFaixa && !reduz) { const ciclo = (t % 9) / 9; U.uFaixaPos.value = lerp(-1.4, 1.4, ciclo); U.uFaixaInt.value = Math.max(U.uFaixaInt.value * 0.96, 1.3 * Math.sin(Math.PI * ciclo)); }
    spot.intensity = S.spot * 55;
    spot.target.position.set(Math.sin(t * 0.25) * 3.5, BASE_Y, Math.cos(t * 0.19) * 1.5);
    // luz do cursor sobre a superfície
    if (S.cursor > 0) {
      ray.setFromCamera({ x: mouse.x, y: -mouse.y }, camera);
      if (ray.ray.intersectPlane(plano, pt)) { luzCursor.position.lerp(tmp.copy(pt), 0.12); }
    }
    luzCursor.intensity = S.cursor * 6;
    if (NP) {
      poeira.material.opacity = S.poeira * 0.55;
      const a = pg.attributes.position.array;
      for (let i = 0; i < NP; i++) { a[i * 3 + 1] += pv[i] * 0.0016; if (a[i * 3 + 1] > BASE_Y + 5) a[i * 3 + 1] = BASE_Y; }
      pg.attributes.position.needsUpdate = true; poeira.rotation.y = t * 0.01;
    }
    if (scene.fog) { scene.fog.near = S.cam.dist * 1.05 + 2; scene.fog.far = S.cam.dist * 2.4 + 8; }
    aplicaCam(S.cam);
    renderer.render(scene, camera);
  }
  function loop(agora) { if (ligado) quadro(agora); requestAnimationFrame(loop); }

  tamanho();
  return {
    renderer, scene, camera, S, U, mouse, camadas, amostra, chao, juntas, sombra, envs, matTopo, encaixe, trocaAcabamento, quadro, tamanho, spot,
    texAcab: (t) => geraAcab(t).image,
    iniciarLoop: () => requestAnimationFrame(loop),
    ligar: (v) => { ligado = v; },
    faixaAuto: (v) => { idleFaixa = v; },
    BASE_Y,
  };
}

/* =====================================================================
   MODO RENDER (gera as imagens da galeria e o fallback, via Playwright)
   ===================================================================== */
function modoRender(G, nome) {
  document.documentElement.classList.add('modo-render');
  const cv = G.renderer.domElement;
  const [w, h] = (PARAM.get('tam') || '1600x1000').split('x').map(Number);
  G.renderer.setSize(w, h, false); G.camera.aspect = w / h; G.camera.updateProjectionMatrix();
  G.tamanho = () => {};
  Object.assign(G.S, { montagem: 1, explode: 0, spot: 0, cursor: 0, poeira: 0, giro: 0, offX: 0, offY: 0 });
  G.faixaAuto(false);
  const C = G.S.cam, sc = G.scene;
  const tudoBloco = (v) => { G.amostra.visible = G.sombra.visible = v; };
  const fundoHDRI = (forca = 0.6, desf = 0.12) => { sc.background = G.envs.galpaoRaw || null; sc.backgroundBlurriness = desf; sc.backgroundIntensity = forca; sc.environment = G.envs.galpao || sc.environment; sc.fog = null; };
  const piso = (t, rep) => { tudoBloco(false); fundoHDRI(0.75, 0.06); sc.environmentIntensity = 1; const m = G.chao.material; m.map = G.texAcabTile(t, rep); m.bumpMap = null; m.color.set('#ffffff'); m.roughness = 0.12; m.clearcoat = 1; m.clearcoatRoughness = 0.04; m.envMapIntensity = 1; m.needsUpdate = true; };
  const cenas = {
    galpao() { piso('sal', 22); Object.assign(C, { az: 0.35, el: 0.12, dist: 7, tx: 0, ty: G.BASE_Y + 0.6, tz: -4 }); },
    galpaoB() { piso('agregado', 12); Object.assign(C, { az: 2.4, el: 0.16, dist: 5, tx: 0, ty: G.BASE_Y + 0.35, tz: 0 }); },
    galpaoC() { piso('sal', 16); Object.assign(C, { az: 1.1, el: 0.5, dist: 6, tx: 0, ty: G.BASE_Y, tz: 0 }); },
    canto() { G.trocaAcabamento('agregado', false); Object.assign(C, { az: 0.78, el: 0.32, dist: 3.6, tx: 1.05, ty: 0.35, tz: 1.05 }); G.U.uFaixaPos.value = 0.12; G.U.uFaixaInt.value = 2.4; },
    macroSal() { G.trocaAcabamento('sal', false); Object.assign(C, { az: 0.2, el: 1.2, dist: 1.6, tx: 0.2, ty: 0.82, tz: 0.1 }); G.U.uFaixaPos.value = 0.25; G.U.uFaixaInt.value = 1.2; },
    macroAgregado() { G.trocaAcabamento('agregado', false); Object.assign(C, { az: 0.9, el: 0.5, dist: 2.2, tx: 0.4, ty: 0.82, tz: 0.4 }); G.U.uFaixaPos.value = 0.05; G.U.uFaixaInt.value = 2.2; },
    creme() { G.trocaAcabamento('creme', false); Object.assign(C, { az: -0.5, el: 0.3, dist: 6.6, tx: 0, ty: 0.1, tz: 0 }); G.U.uFaixaPos.value = -0.15; G.U.uFaixaInt.value = 2.6; },
    camadas() { G.trocaAcabamento('sal', false); G.S.explode = 0.55; Object.assign(C, { az: 0.62, el: 0.16, dist: 10.5, tx: 0, ty: 0.6, tz: 0 }); G.U.uFaixaPos.value = 0.3; G.U.uFaixaInt.value = 1.5; },
    concreto() { G.trocaAcabamento('sal', false); G.S.spot = 1; Object.assign(C, { az: 0.05, el: 0.02, dist: 2.2, tx: 0, ty: -0.2, tz: 1.3 }); },
    amostra() { G.trocaAcabamento('sal', false); G.S.spot = 0.6; G.S.offX = 0.2; Object.assign(C, { az: 0.62, el: 0.42, dist: 9, tx: 0, ty: -0.1, tz: 0 }); G.U.uFaixaPos.value = 0.1; G.U.uFaixaInt.value = 2; },
    amostraG() { G.trocaAcabamento('sal', false); G.S.spot = 0.6; Object.assign(C, { az: 0.62, el: 0.4, dist: 8.4, tx: 0, ty: -0.1, tz: 0 }); G.U.uFaixaPos.value = 0.1; G.U.uFaixaInt.value = 2; },
    bloco() { sc.fog = null; G.chao.visible = G.juntas.visible = false; G.trocaAcabamento('sal', false); Object.assign(C, { az: 0.62, el: 0.42, dist: 7.6, tx: 0, ty: -0.1, tz: 0 }); G.U.uFaixaPos.value = 0.1; G.U.uFaixaInt.value = 2; },
  };
  (cenas[nome] || cenas.amostra)();
  if (PARAM.get('spot')) G.S.spot = +PARAM.get('spot');
  setTimeout(() => { G.quadro(performance.now()); G.quadro(performance.now() + 16); window.__img = cv.toDataURL(nome === 'bloco' ? 'image/png' : 'image/jpeg', 0.9); window.__pronto = true; }, 50);
}

/* =====================================================================
   PÁGINA
   ===================================================================== */
gsap.registerPlugin(ScrollTrigger);
const html = document.documentElement;
const G = (() => { const cv = $('#gl'); const g = iniciar3D(cv); if (!g) html.classList.add('sem-3d'); return g; })();
if (G) {
  // textura de acabamento repetida (usada no render do galpão)
  G.texAcabTile = (t, rep) => { const tx = new THREE.CanvasTexture(G.texAcab(t)); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rep, rep); tx.anisotropy = 8; return tx; };
}
if (MODO_RENDER && G) {
  // galpão precisa do HDRI do galpão
  if (MODO_RENDER.startsWith('galpao')) {
    const exr = new EXRLoader(); const url = hdrGalpao; const bin = atob(url.slice(url.indexOf(',') + 1)); const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    const d = exr.parse(buf.buffer); const t = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type);
    t.colorSpace = d.colorSpace; t.flipY = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true;
    const pm = new THREE.PMREMGenerator(G.renderer); G.envs.galpao = pm.fromEquirectangular(t).texture; G.envs.galpaoRaw = t;
  }
  modoRender(G, MODO_RENDER);
} else {
  pagina();
}

function pagina() {
  $('.ano').textContent = new Date().getFullYear();
  if (!toque && !reduz) html.classList.add('tem-cursor');

  /* ---------- Lenis ---------- */
  let lenis = null;
  if (!reduz) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const irPara = (alvo) => {
    const el = typeof alvo === 'string' ? $(alvo) : alvo; if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.4 }); else el.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.dataset.acao === 'whats') return;
    const id = a.getAttribute('href'); if (id.length < 2) return;
    e.preventDefault(); fechaMenu(); irPara(id);
  });

  /* ---------- menu ---------- */
  const hamb = $('.hamb');
  function fechaMenu() { html.classList.remove('menu-aberto'); hamb.setAttribute('aria-expanded', 'false'); $('.gaveta').setAttribute('aria-hidden', 'true'); lenis && lenis.start(); }
  hamb.addEventListener('click', () => {
    const ab = !html.classList.contains('menu-aberto');
    html.classList.toggle('menu-aberto', ab); hamb.setAttribute('aria-expanded', ab); $('.gaveta').setAttribute('aria-hidden', !ab);
    if (lenis) ab ? lenis.stop() : lenis.start();
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') fechaMenu(); });

  /* ---------- topo, progresso, índice ---------- */
  const topo = $('header.topo'); let ultY = 0;
  const barra = gsap.quickSetter('.barra-prog', 'scaleX');
  ScrollTrigger.create({
    start: 0, end: 'max', onUpdate: (st) => {
      barra(st.progress);
      const y = st.scroll();
      topo.classList.toggle('solido', y > 60);
      topo.classList.toggle('some', y > 400 && y > ultY && !html.classList.contains('menu-aberto'));
      ultY = y;
    },
  });
  $$('main section[data-sec]').forEach((s) => {
    ScrollTrigger.create({ trigger: s, start: 'top 50%', end: 'bottom 50%', onToggle: (st) => { if (st.isActive) $$('.indice a').forEach((a) => a.classList.toggle('at', a.dataset.sec === s.dataset.sec)); } });
  });

  /* ---------- cursor + magnético ---------- */
  if (html.classList.contains('tem-cursor')) {
    const c = $('.cursor'), p = $('.cursor-p');
    const cx = gsap.quickTo(c, 'x', { duration: 0.45, ease: 'power3' }), cy = gsap.quickTo(c, 'y', { duration: 0.45, ease: 'power3' });
    const px = gsap.quickSetter(p, 'x', 'px'), py = gsap.quickSetter(p, 'y', 'px');
    addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); px(e.clientX); py(e.clientY); });
    document.addEventListener('pointerover', (e) => {
      const alvo = e.target.closest('a,button,select,input,textarea,.gal-item');
      c.classList.toggle('sobre', !!alvo);
      c.classList.toggle('arraste', !!e.target.closest('.palco') && !alvo);
    });
    $$('.magnetico').forEach((el) => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1,.5)' }), my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1,.5)' });
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.22); my((e.clientY - r.top - r.height / 2) * 0.3); });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  /* ---------- reveals ---------- */
  const heroLin = $$('.hero .lin>span');
  $$('.lin>span').filter((s) => !heroLin.includes(s)).forEach((s) => gsap.set(s, { yPercent: 108 }));
  $$('section:not(.hero) h2').forEach((h) => {
    ScrollTrigger.create({ trigger: h, start: 'top 86%', once: true, onEnter: () => gsap.to($$('.lin>span', h), { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.09 }) });
  });
  $$('.rev').forEach((el) => {
    gsap.set(el, { y: 26, opacity: 0 });
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(el, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.1 }) });
  });

  /* ---------- 30 anos ---------- */
  $$('[data-conta]').forEach((el) => {
    const alvo = +el.dataset.conta;
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => { const o = { v: 0 }; gsap.to(o, { v: alvo, duration: reduz ? 0 : 2.2, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } }); } });
  });
  const vis = $('.anos-vis');
  gsap.fromTo($('.foto', vis), { clipPath: 'inset(18% 12% 18% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: vis, start: 'top 95%', end: 'top 35%', scrub: true } });
  gsap.fromTo($('.foto img', vis), { yPercent: -8 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: vis, start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.tec .tl', vis).forEach((l) => { const L = l.getTotalLength ? l.getTotalLength() : 600; gsap.set(l, { strokeDasharray: L, strokeDashoffset: L }); });
  ScrollTrigger.create({ trigger: vis, start: 'top 55%', once: true, onEnter: () => {
    gsap.to($$('.tec .tl', vis), { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.15 });
    gsap.from($$('.etq', vis), { opacity: 0, y: 10, duration: 0.7, stagger: 0.18, delay: 0.7, ease: 'power3.out' });
  } });

  /* ---------- herói + 3D ---------- */
  hero();
  /* ---------- carrossel ---------- */
  carrossel(irPara);
  /* ---------- ciência ---------- */
  ciencia();
  /* ---------- galeria ---------- */
  galeria();
  /* ---------- pilares ---------- */
  $$('.pilar').forEach((p, i) => {
    const tr = $$('svg.ic *', p);
    tr.forEach((s) => { const L = s.getTotalLength ? s.getTotalLength() : 200; gsap.set(s, { strokeDasharray: L, strokeDashoffset: L }); });
    ScrollTrigger.create({ trigger: p, start: 'top 88%', once: true, onEnter: () => {
      gsap.to(tr, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.08, delay: i * 0.12 });
      gsap.from([$('h3', p), $('p', p)], { y: 20, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.25 + i * 0.12 });
    } });
  });
  /* ---------- CTA + formulário ---------- */
  contato(irPara);
  gsap.fromTo('.cta-bloco', { yPercent: 12, rotate: -4 }, { yPercent: -12, rotate: 3, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true } });
  addEventListener('resize', () => { G && G.tamanho(); ScrollTrigger.refresh(); });
  addEventListener('load', () => ScrollTrigger.refresh());

  /* =================================================================== */
  function hero() {
    const veu = $('#veu');
    const prof = $$('.hero .prof');
    // luz e parallax pelo mouse
    if (!toque) {
      const setters = prof.map((el) => ({ x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }), d: +el.dataset.prof }));
      const heroEl = $('.hero');
      addEventListener('pointermove', (e) => {
        const nx = e.clientX / innerWidth * 2 - 1, ny = e.clientY / innerHeight * 2 - 1;
        if (G) { G.mouse.x = nx; G.mouse.y = ny; }
        if (scrollY < innerHeight) {
          heroEl.style.setProperty('--mx', e.clientX + 'px'); heroEl.style.setProperty('--my', e.clientY + 'px');
          setters.forEach((s) => { s.x(-nx * s.d); s.y(-ny * s.d); });
        }
      });
    }
    // amostras dos botões de acabamento (pedaço da textura real)
    if (G) $$('.acab-lista i').forEach((i) => { const c = canvas(48, 48); c.getContext('2d').drawImage(G.texAcab(i.dataset.am), 0, 0, 220, 220, 0, 0, 48, 48); i.style.backgroundImage = `url(${c.toDataURL()})`; });
    else $$('.acab-lista i').forEach((i) => { i.style.background = { sal: '#b9b8b3', creme: '#d6c9ae', agregado: '#8e8b84' }[i.dataset.am]; });
    $$('.acab-lista button').forEach((b) => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      $$('.acab-lista button').forEach((o) => o.setAttribute('aria-pressed', o === b));
      G && G.trocaAcabamento(b.dataset.acab, !reduz);
    }));
    if (!G) { $('.acabamentos').style.display = 'none'; }

    // logo: moldura se desenha, peças entram
    const logo = $('.hero-marca svg');
    // (o <use> não deixa animar as peças; anima o conjunto)
    const tl = gsap.timeline({ delay: 0.15 });
    const lin = $$('.hero .lin>span');
    gsap.set(lin, { yPercent: 108 });
    gsap.set(['.hero .pre', '.hero .sub', '.hero .acoes', '.acabamentos', '.hero-meta', '.role'], { opacity: 0, y: 18 });
    gsap.set(logo, { opacity: 0, scale: 0.86, clipPath: 'inset(0 0 100% 0)' });

    if (G) {
      const S = G.S;
      const repouso = () => {
        const cel = celular();
        const d = G.encaixe(3.8, 2.6, cel ? 0.8 : 0.34, cel ? 0.3 : 0.5);
        return { az: 0.62, el: cel ? 0.5 : 0.42, dist: d, tx: 0, ty: -0.1, tz: 0 };
      };
      const ofs = () => (celular() ? { x: 0, y: -0.19 } : { x: 0.27, y: 0.04 });
      const ajustaOff = () => { const o = ofs(); S.offX = o.x; S.offY = o.y; };
      ajustaOff(); addEventListener('resize', () => { ajustaOff(); });
      G.iniciarLoop(); $('#gl').classList.add('on');
      if (reduz) {
        Object.assign(S.cam, repouso()); S.montagem = 1; S.spot = 0.6; S.cursor = toque ? 0 : 1; S.poeira = 0;
        veu.style.opacity = 0; gsap.set([lin, '.hero .pre', '.hero .sub', '.hero .acoes', '.acabamentos', '.hero-meta', logo], { yPercent: 0, y: 0, opacity: 1, scale: 1, clipPath: 'none' });
      } else {
        S.montagem = 0.35; G.faixaAuto(false);
        // 1) escuro, câmera rente à superfície; a luz azul atravessa o concreto
        tl.to(veu, { opacity: 0, duration: 0.9, ease: 'power1.out' }, 0)
          .fromTo(G.U.uFaixaPos, { value: -1.2 }, { value: 0.9, duration: 2.1, ease: 'power2.inOut' }, 0.1)
          .to(G.U.uFaixaInt, { value: 3, duration: 0.8, ease: 'sine.out' }, 0.1)
          .to(S, { spot: 1, duration: 1.4, ease: 'sine.inOut' }, 0.2)
        // 2) a câmera recua e a amostra se monta camada por camada
          .to(S, { montagem: 1, duration: 2.1, ease: 'power3.inOut' }, 0.7)
          .to(S.cam, { ...repouso(), duration: 2.6, ease: 'power3.inOut' }, 0.9)
          .to(S, { spot: 0.55, poeira: 1, cursor: toque ? 0 : 1, duration: 1.6 }, 2.2)
          .to(G.U.uFaixaInt, { value: 0, duration: 1, ease: 'sine.in' }, 2.3)
          .add(() => G.faixaAuto(true), 3.4)
        // 3) marca e texto
          .to(logo, { opacity: 1, scale: 1, clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power3.out' }, 1.7)
          .to('.hero .pre', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 2.0)
          .to(lin, { yPercent: 0, duration: 1.15, ease: 'power4.out', stagger: 0.1 }, 2.1)
          .to(['.hero .sub', '.hero .acoes'], { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, 2.6)
          .to(['.acabamentos', '.hero-meta', '.role'], { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, 2.9);
        // pular a abertura rolando ou clicando
        const pula = () => { if (tl.progress() < 1) tl.timeScale(3.5); };
        addEventListener('wheel', pula, { once: true, passive: true }); addEventListener('touchstart', pula, { once: true, passive: true });
        addEventListener('resize', () => { if (tl.progress() === 1) Object.assign(S.cam, repouso()); });
      }
      // saída do herói: a câmera mergulha na superfície da amostra
      const base = { ...repouso() };
      let mergulho = 0;
      ScrollTrigger.create({
        trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true,
        onUpdate: (st) => { mergulho = st.progress; },
      });
      gsap.to('.hero-txt, .hero-meta, .acabamentos, .role', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '60% top', scrub: true } });
      // controlador único da câmera entre herói e ciência
      G.modoHero = (pCiencia, ativoCiencia) => {
        if (ativoCiencia) return; // a ciência cuida da câmera
        if (tl.progress && tl.progress() < 1 && !reduz) return; // abertura cuida
        const r = repouso(), m = suave(mergulho);
        S.cam.az = lerp(r.az, 0.08, m); S.cam.el = lerp(r.el, 1.42, m); S.cam.dist = lerp(r.dist, 2.2, m);
        S.cam.tx = 0; S.cam.ty = lerp(r.ty, TOPO_Y, m); S.cam.tz = 0;
        const o = ofs(); S.offX = lerp(o.x, 0, m); S.offY = lerp(o.y, 0, m);
        S.explode = 0; S.giro = lerp(0, -0.35, m);
      };
      gsap.ticker.add(() => G.modoHero(0, G.cienciaAtiva));
    } else {
      veu.style.opacity = 0;
      const fb = $('.hero-fallback img'); if (fb) fb.removeAttribute('loading');
      tl.to(logo, { opacity: 1, scale: 1, clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'power3.out' }, 0)
        .to('.hero .pre', { opacity: 1, y: 0, duration: 0.8 }, 0.2)
        .to(lin, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.1 }, 0.3)
        .to(['.hero .sub', '.hero .acoes', '.hero-meta', '.role'], { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, 0.7);
    }
    // o canvas só fica ligado onde aparece
    if (G) {
      let vH = true, vC = false;
      const atualiza = () => { const on = vH || vC; $('#gl').classList.toggle('on', on); G.ligar(on); };
      ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: (st) => { vH = st.isActive; atualiza(); } });
      ScrollTrigger.create({ trigger: '.ciencia', start: 'top bottom', end: 'bottom top', onToggle: (st) => { vC = st.isActive; G.cienciaAtiva = st.isActive; atualiza(); } });
    }
  }

  /* =================================================================== */
  function ciencia() {
    const sec = $('.ciencia'), rotBox = $('.camadas-rot'), svg = $('svg', rotBox);
    const rots = CAMADAS.map((c) => {
      const d = document.createElement('div'); d.className = 'rot';
      d.innerHTML = `<span class="k">${c.k}</span><b>${c.nome}</b><span class="d">${c.d}</span>`; rotBox.appendChild(d); return d;
    });
    const linhas = CAMADAS.map(() => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'path'); l.setAttribute('fill', 'none'); l.setAttribute('stroke', 'rgba(201,206,216,.55)'); l.setAttribute('stroke-width', '1'); svg.appendChild(l); return l; });
    const pontos = CAMADAS.map(() => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', '3.5'); c.setAttribute('fill', '#2f7bff'); svg.appendChild(c); return c; });
    const medN = $('.med-n'), medT = $('.med-t');
    if (!G) { // sem 3D: lista simples
      rots.forEach((r, i) => { Object.assign(r.style, { position: 'relative', opacity: 1, transform: 'none', marginBottom: '18px' }); });
      rotBox.style.cssText = 'inset:auto;position:absolute;right:var(--gut);top:46%;transform:translateY(-30%)'; $('.medidor').style.display = 'none';
      svg.remove(); return;
    }
    const S = G.S, v = new THREE.Vector3();
    let p = reduz ? 0.5 : 0;
    if (!reduz) ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (st) => { p = st.progress; } });
    gsap.ticker.add(() => {
      if (!G.cienciaAtiva) return;
      const cel = celular();
      const e = suave(faixa(p, 0.1, 0.45)) * (1 - 0.6 * suave(faixa(p, 0.9, 1)));
      S.explode = e; S.montagem = 1;
      const altura = 1.64 + 4 * 0.62 * e;
      const d = G.encaixe(cel ? 4.2 : 4, altura + 0.6, cel ? 0.7 : 0.5, cel ? 0.42 : 0.78);
      const desce = suave(faixa(p, 0.48, 0.88));
      const alvoY = lerp(-0.3 + altura * 0.32, -0.3 + altura * 0.32 - desce * altura * 0.55, 1) + desce * 0.0;
      S.cam.az = lerp(0.55, -0.4, suave(faixa(p, 0, 1)));
      S.cam.el = lerp(0.3, 0.12, e) + desce * 0.08;
      S.cam.dist = d * lerp(1, 0.78, desce);
      S.cam.tx = 0; S.cam.ty = alvoY; S.cam.tz = 0;
      S.offX = cel ? 0.1 : 0.14; S.offY = cel ? 0.2 : 0;
      S.giro = 0;
      // rótulos
      const W = innerWidth, H = innerHeight;
      G.camera.updateMatrixWorld();
      const ativo = Math.min(4, Math.floor(faixa(p, 0.45, 0.9) * 5 - 0.0001));
      let ultimoY = -1e9;
      G.camadas.forEach((m, i) => {
        v.set(1.3, 0, 1.3); m.localToWorld(v); v.project(G.camera);
        const ax = (v.x * 0.5 + 0.5) * W, ay = (-v.y * 0.5 + 0.5) * H;
        let lx = cel ? Math.min(W - 160, ax + 26) : Math.min(W - 280, ax + 90), ly = ay - 18;
        if (cel) ly = Math.max(ly, ultimoY + 34, H * 0.36); ultimoY = ly;
        const vis = clamp01(e * 1.4 - i * 0.08) * (ay > 40 && ay < H - 30 ? 1 : 0);
        const dest = p > 0.45 ? (i === ativo ? 1 : 0.4) : 1;
        rots[i].style.transform = `translate(${lx}px,${ly}px)`; rots[i].style.opacity = vis * dest;
        linhas[i].setAttribute('d', `M${ax},${ay} L${ax + (cel ? 12 : 40)},${ly + 10} L${lx - 6},${ly + 10}`);
        linhas[i].style.opacity = vis * dest; pontos[i].setAttribute('cx', ax); pontos[i].setAttribute('cy', ay); pontos[i].style.opacity = vis;
      });
      const idx = p > 0.45 ? ativo : 0;
      medN.textContent = CAMADAS[idx].k; medT.textContent = CAMADAS[idx].nome;
    });
  }

  /* =================================================================== */
  function galeria() {
    const itens = $$('.gal-item');
    itens.forEach((it) => {
      const mask = $('.mask', it), img = $('img', it);
      ScrollTrigger.create({ trigger: it, start: 'top 88%', once: true, onEnter: () => gsap.to(mask, { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'power4.inOut' }) });
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: it, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    if (reduz) itens.forEach((it) => gsap.set($('.mask', it), { clipPath: 'inset(0% 0 0 0)' }));
    // lightbox
    const lb = $('.lightbox'), lbImg = $('img', lb); let atual = 0, ultimoFoco = null;
    const mostra = (i) => {
      atual = (i + itens.length) % itens.length; const it = itens[atual], im = $('img', it);
      lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
      $('.lb-t', lb).textContent = $('.t', it).textContent; $('.lb-n', lb).textContent = `${String(atual + 1).padStart(2, '0')} / ${String(itens.length).padStart(2, '0')}`;
    };
    const abre = (i) => { ultimoFoco = document.activeElement; mostra(i); lb.classList.add('on'); lenis && lenis.stop(); $('.lb-fecha', lb).focus(); };
    const fecha = () => { lb.classList.remove('on'); lenis && lenis.start(); ultimoFoco && ultimoFoco.focus(); };
    itens.forEach((it, i) => it.addEventListener("click", (e) => { e.preventDefault(); abre(i); }));
    $('.lb-fecha', lb).addEventListener('click', fecha);
    $('.lb-ant', lb).addEventListener('click', () => mostra(atual - 1));
    $('.lb-prox', lb).addEventListener('click', () => mostra(atual + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) fecha(); });
    addEventListener('keydown', (e) => {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') fecha(); if (e.key === 'ArrowLeft') mostra(atual - 1); if (e.key === 'ArrowRight') mostra(atual + 1);
    });
    let sx = 0; lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) mostra(atual + (dx < 0 ? 1 : -1)); });
  }

  /* =================================================================== */
  function contato(irPara) {
    const nota = $('.form-nota');
    const temWhats = !!CONTATO.whatsapp;
    nota.textContent = temWhats ? 'Abre o WhatsApp da Reis e Reis com a sua mensagem pronta.' : 'Sua mensagem é copiada e o Direct do Instagram da Reis e Reis abre para você colar e enviar.';
    if (temWhats) { const c = $('.canal-whats'); c.hidden = false; c.href = `https://wa.me/${CONTATO.whatsapp}`; c.target = '_blank'; $('.num-whats').textContent = 'Abrir conversa ↗'; }
    const wa = (txt) => `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(txt)}`;
    $$('[data-acao="whats"]').forEach((b) => b.addEventListener('click', (e) => {
      e.preventDefault();
      if (temWhats) window.open(wa('Olá, Reis e Reis! Vim pelo site e quero falar com a equipe comercial.'), '_blank', 'noopener');
      else { irPara('#form-contato'); setTimeout(() => $('#f-nome').focus({ preventScroll: true }), 900); }
    }));
    const toast = $('.toast');
    const avisa = (t) => { toast.textContent = t; toast.classList.add('on'); clearTimeout(avisa.t); avisa.t = setTimeout(() => toast.classList.remove('on'), 4200); };
    $('#form-contato').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target, dados = Object.fromEntries(new FormData(f));
      let ok = true;
      [['nome', dados.nome.trim().length > 1], ['telefone', dados.telefone.replace(/\D/g, '').length >= 10]].forEach(([n, v]) => { f[n].closest('.campo').classList.toggle('erro', !v); if (!v && ok) { f[n].focus(); ok = false; } });
      if (!ok) { avisa('Confira nome e telefone (com DDD).'); return; }
      const msg = [`Olá, Reis e Reis! Meu nome é ${dados.nome.trim()}${dados.empresa.trim() ? `, da ${dados.empresa.trim()}` : ''}.`, `Interesse: ${dados.interesse}.`, dados.mensagem.trim(), `Telefone: ${dados.telefone.trim()}`].filter(Boolean).join('\n');
      if (temWhats) { window.open(wa(msg), '_blank', 'noopener'); return; }
      let copiou = false; try { await navigator.clipboard.writeText(msg); copiou = true; } catch (err) { /* sem permissão */ }
      window.open(`https://ig.me/m/${CONTATO.instagram}`, '_blank', 'noopener');
      avisa(copiou ? 'Mensagem copiada. Cole no Direct da Reis e Reis e envie.' : 'Abrimos o Direct da Reis e Reis. Escreva sua mensagem por lá.');
    });
    $$('form.contato input').forEach((i) => i.addEventListener('input', () => i.closest('.campo').classList.remove('erro')));
    // vindo de "Conhecer produto"
    window.__escolheInteresse = (nome) => { const s = $('#f-int'); [...s.options].forEach((o) => { if (o.text.startsWith(nome)) s.value = o.value; }); const m = $('#f-msg'); if (!m.value) m.value = `Quero conhecer a linha ${nome}®.`; };
  }
}

/* =====================================================================
   CARROSSEL DE TECNOLOGIAS
   ===================================================================== */
function carrossel(irPara) {
  const palco = $('.palco'), pontos = $('.pontos'), sec = $('.tecs');
  const slides = PRODUTOS.map((p, i) => {
    const s = document.createElement('article'); s.className = 'slide'; s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', `${i + 1} de ${PRODUTOS.length}: ${p.nome}®`);
    const letras = [...p.nome].map((c) => (c === ' ' ? ' ' : `<span class="ch">${c}</span>`)).join('');
    const ficha = p.ficha && p.ficha.length ? `<dl class="ficha">${p.ficha.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : '';
    s.innerHTML = `<div class="arte"><canvas></canvas><span class="num mono">0${i + 1} / 0${PRODUTOS.length}</span><span class="leg mono">Arte do ícone da linha</span><i class="canto a"></i><i class="canto b"></i><i class="canto c"></i><i class="canto d"></i></div>
      <div class="info"><p class="linha-tipo mono">Linha 0${i + 1} · Química para construção</p>
      <h3 aria-label="${p.nome}®"><span class="lin"><span>${letras}<sup>®</sup></span></span></h3>
      <p class="desc">${p.descricao || DESC_NEUTRA}</p>${ficha}
      <a class="btn btn-azul magnetico" href="${p.link || '#contato'}" ${p.link ? 'target="_blank" rel="noopener"' : ''} data-prod="${i}">Conhecer produto <svg class="seta"><use href="#seta"/></svg></a></div>`;
    palco.appendChild(s);
    const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.innerHTML = `<i></i>0${i + 1} ${p.nome}®`; b.addEventListener('click', () => vai(i, true)); pontos.appendChild(b);
    return s;
  });
  // "Conhecer produto" sem link: leva ao contato com o produto já escolhido
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-prod]'); if (!a) return;
    const p = PRODUTOS[+a.dataset.prod];
    if (a.closest('.slide')) { if (p.link) return; e.preventDefault(); e.stopPropagation(); window.__escolheInteresse && window.__escolheInteresse(p.nome); irPara('#contato'); }
    else { e.preventDefault(); e.stopPropagation(); vai(+a.dataset.prod, true); irPara('#tecnologias'); }
  }, true);

  const artes = slides.map((s, i) => criaArte(PRODUTOS[i].arte, $('canvas', s)));
  let atual = 0, ocupado = false, auto = null;
  const barras = $$('.pontos i');
  slides[0].classList.add('at'); $$('.pontos button')[0].classList.add('at');
  sec.style.backgroundColor = PRODUTOS[0].cor;
  gsap.set($$('.ch', slides[0]), { yPercent: 0 });

  function progresso(i) {
    auto && auto.kill();
    barras.forEach((b, j) => gsap.set(b, { scaleX: j < i ? 1 : 0 }));
    if (reduz) { gsap.set(barras[i], { scaleX: 1 }); return; }
    auto = gsap.fromTo(barras[i], { scaleX: 0 }, { scaleX: 1, duration: 8, ease: 'none', paused: !visivel, onComplete: () => vai(atual + 1) });
  }
  function vai(i, manual = false) {
    i = (i + slides.length) % slides.length;
    if (i === atual || ocupado) return;
    const dir = i > atual || (atual === slides.length - 1 && i === 0 && !manual) ? 1 : -1;
    const de = slides[atual], para = slides[i]; ocupado = true;
    $$('.pontos button').forEach((b, j) => b.classList.toggle('at', j === i));
    sec.style.backgroundColor = PRODUTOS[i].cor;
    para.classList.add('at');
    const cel = celular();
    const tl = gsap.timeline({ onComplete: () => { de.classList.remove('at'); gsap.set(de, { clearProps: 'transform,opacity' }); ocupado = false; } });
    if (reduz) { tl.set(de, { opacity: 0 }).set(para, { opacity: 1 }); }
    else if (cel) {
      tl.to(de, { xPercent: -dir * 30, opacity: 0, duration: 0.5, ease: 'power3.in' })
        .fromTo(para, { xPercent: dir * 30, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out' })
        .fromTo($$('.ch', para), { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'power4.out', stagger: 0.025 }, '<0.1');
    } else {
      tl.to(de, { xPercent: -dir * 16, z: -520, rotationY: dir * 16, opacity: 0, duration: 1, ease: 'power3.inOut' })
        .to($$('.ch', de), { yPercent: -110, duration: 0.6, ease: 'power3.in', stagger: 0.015 }, 0)
        .fromTo(para, { xPercent: dir * 22, z: -700, rotationY: -dir * 18, opacity: 0 }, { xPercent: 0, z: 0, rotationY: 0, opacity: 1, duration: 1.15, ease: 'power3.out' }, 0.35)
        .fromTo($$('.arte', para), { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 1, ease: 'power4.inOut' }, 0.4)
        .fromTo($$('.ch', para), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.03 }, 0.65)
        .fromTo($$('.linha-tipo, .desc, .ficha, .info .btn', para), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.07 }, 0.8);
    }
    atual = i; progresso(i);
  }
  $('.tecs .ant').addEventListener('click', () => vai(atual - 1, true));
  $('.tecs .prox').addEventListener('click', () => vai(atual + 1, true));
  palco.tabIndex = 0;
  palco.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') vai(atual + 1, true); if (e.key === 'ArrowLeft') vai(atual - 1, true); });
  // gestos
  let x0 = null, y0 = 0;
  palco.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button')) return; x0 = e.clientX; y0 = e.clientY; });
  addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) vai(atual + (dx < 0 ? 1 : -1), true); });
  // tilt da arte pelo ponteiro
  if (!toque) palco.addEventListener('pointermove', (e) => {
    const a = $('.arte', slides[atual]), r = a.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(a, { rotationY: nx * 8, rotationX: -ny * 6, duration: 0.8, ease: 'power3' });
    artes[atual].ponteiro(nx + 0.5, ny + 0.5);
  });
  palco.addEventListener('pointerleave', () => { gsap.to($('.arte', slides[atual]), { rotationY: 0, rotationX: 0, duration: 1, ease: 'power3' }); artes[atual].ponteiro(null); });
  // anima só a arte do slide atual e só com a seção na tela
  let visivel = false;
  ScrollTrigger.create({ trigger: sec, start: 'top 80%', end: 'bottom 20%', onToggle: (st) => { visivel = st.isActive; if (auto) visivel ? auto.resume() : auto.pause(); } });
  gsap.ticker.add((t) => { if (visivel) artes[atual].quadro(t); });
  addEventListener('resize', () => artes.forEach((a) => a.tamanho()));
  progresso(0);
}

// artes geradas a partir dos ícones dos destaques do Instagram (mosaico, cristais, fibras)
function criaArte(tipo, cv) {
  const x = cv.getContext('2d'); let w = 1, h = 1, dpr = 1; let pt = null, ptS = { x: 0.5, y: 0.4 };
  const r = rng({ celulas: 3, cristais: 5, fibras: 9 }[tipo]);
  const tamanho = () => { dpr = Math.min(devicePixelRatio || 1, 2); w = Math.max(10, cv.clientWidth); h = Math.max(10, cv.clientHeight); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); };
  tamanho();
  let desenha;
  if (tipo === 'celulas') {
    // mosaico de pedras (Voronoi em vetor, nítido em qualquer tela), como o ícone do destaque
    const sem = [];
    for (let gy = 0; gy < 6; gy++) for (let gx = 0; gx < 6; gx++) sem.push([(gx + 0.2 + r() * 0.6) / 6, (gy + 0.2 + r() * 0.6) / 6, r()]);
    const corta = (poli, nx, ny, c) => { // mantém o lado nx*x+ny*y <= c
      const out = [];
      for (let i = 0; i < poli.length; i++) {
        const A = poli[i], B = poli[(i + 1) % poli.length], da = nx * A[0] + ny * A[1] - c, db = nx * B[0] + ny * B[1] - c;
        if (da <= 0) out.push(A);
        if (da * db < 0) { const t = da / (da - db); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
      }
      return out;
    };
    const celulas = sem.map(([sx, sy], i) => {
      let poli = [[-0.1, -0.1], [1.1, -0.1], [1.1, 1.1], [-0.1, 1.1]];
      sem.forEach(([ox, oy], j) => { if (i === j) return; const nx = ox - sx, ny = oy - sy; poli = corta(poli, nx, ny, (ox * ox + oy * oy - sx * sx - sy * sy) / 2); });
      return poli;
    });
    desenha = (t) => {
      const S = Math.min(w, h) * dpr * 0.78, ox = (w * dpr - S) / 2, oy = (h * dpr - S) / 2;
      const lx = pt ? ptS.x : 0.5 + Math.cos(t * 0.35) * 0.3, ly = pt ? ptS.y : 0.5 + Math.sin(t * 0.27) * 0.28;
      x.save(); x.beginPath(); x.arc(ox + S / 2, oy + S / 2, S / 2, 0, 6.283); x.clip();
      x.fillStyle = '#03205c'; x.fillRect(ox, oy, S, S);
      celulas.forEach((poli, i) => {
        const d = Math.hypot(sem[i][0] - lx, sem[i][1] - ly), l = Math.max(0, 1 - d * 1.8) ** 2, s = sem[i][2];
        x.beginPath(); poli.forEach(([u, v], k) => (k ? x.lineTo(ox + u * S, oy + v * S) : x.moveTo(ox + u * S, oy + v * S))); x.closePath();
        x.fillStyle = `rgb(${8 + s * 10 + l * 50 | 0},${36 + s * 18 + l * 90 | 0},${96 + s * 26 + l * 140 | 0})`; x.fill();
        x.lineWidth = 2.2 * dpr; x.strokeStyle = 'rgba(236,241,250,.92)'; x.lineJoin = 'round'; x.stroke();
      });
      x.restore();
    };
  } else if (tipo === 'cristais') {
    const cr = [];
    for (let i = 0; i < 13; i++) { const c = 0.5 + (r() - 0.5) * 0.62; cr.push({ x: c, ang: (c - 0.5) * 1.6 + (r() - 0.5) * 0.5, larg: 0.05 + r() * 0.06, alt: 0.25 + r() * 0.38 * (1 - Math.abs(c - 0.5)), z: r() }); }
    cr.sort((a, b) => a.z - b.z);
    desenha = (t) => {
      const S = Math.min(w, h) * dpr, bx = w * dpr / 2, by = h * dpr * 0.8;
      const g = x.createRadialGradient(bx, by - S * 0.25, 0, bx, by - S * 0.2, S * 0.7); g.addColorStop(0, 'rgba(47,123,255,.32)'); g.addColorStop(1, 'rgba(6,42,87,0)'); x.fillStyle = g; x.fillRect(0, 0, w * dpr, h * dpr);
      const varre = pt ? ptS.x : (Math.sin(t * 0.5) * 0.5 + 0.5);
      for (const c of cr) {
        const cx = bx + (c.x - 0.5) * S * 0.7, a = c.ang + Math.sin(t * 0.3 + c.z * 6) * 0.01, L = c.alt * S, Wd = c.larg * S;
        const ux = Math.sin(a), uy = -Math.cos(a), px = -uy, py = ux; // eixo e perpendicular
        const P = (s, k) => [cx + ux * L * s + px * Wd * k, by + uy * L * s + py * Wd * k];
        const ponta = P(1.18, 0), faces = [[P(0, -1), P(1, -1), ponta, P(1, 0), P(0, 0)], [P(0, 0), P(1, 0), ponta, P(1, 1), P(0, 1)]];
        faces.forEach((f, k) => {
          const luz = Math.max(0, 1 - Math.abs((c.x + k * 0.08) - varre) * 2.4);
          const base = k ? [40, 110, 210] : [14, 62, 140];
          const gg = x.createLinearGradient(f[0][0], f[0][1], ponta[0], ponta[1]);
          gg.addColorStop(0, `rgba(${base[0]},${base[1]},${base[2]},.95)`); gg.addColorStop(1, `rgba(${base[0] + 120 * luz + 60},${base[1] + 110 * luz + 60},${Math.min(255, base[2] + 60 * luz + 30)},.95)`);
          x.beginPath(); f.forEach(([X, Y], j) => (j ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.closePath(); x.fillStyle = gg; x.fill();
          x.strokeStyle = `rgba(230,240,255,${0.35 + luz * 0.5})`; x.lineWidth = 1 * dpr; x.stroke();
        });
      }
      x.fillStyle = 'rgba(2,11,34,.9)'; x.fillRect(0, by, w * dpr, h * dpr - by);
      x.strokeStyle = 'rgba(201,206,216,.3)'; x.beginPath(); x.moveTo(0, by); x.lineTo(w * dpr, by); x.stroke();
    };
  } else {
    // fibras: segmentos em 3D girando devagar (como o ícone da Durafort)
    const F = []; for (let i = 0; i < 170; i++) { const a = r() * 6.28, b = Math.acos(2 * r() - 1), L = 0.25 + r() * 0.55; const c = [(r() - 0.5) * 1.1, (r() - 0.5) * 1.1, (r() - 0.5) * 1.1]; const d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; F.push({ p: c.map((v, k) => v - d[k] * L / 2), q: c.map((v, k) => v + d[k] * L / 2), az: r() < 0.12 }); }
    let rx = 0, ry = 0;
    desenha = (t) => {
      const S = Math.min(w, h) * dpr * 0.3, cx = w * dpr / 2, cy = h * dpr / 2;
      x.save(); x.beginPath(); x.arc(cx, cy, Math.min(w, h) * dpr * 0.39, 0, 6.283); x.clip(); x.fillStyle = '#0b1322'; x.fill();
      ry = lerp(ry, pt ? (ptS.x - 0.5) * 1.6 : t * 0.12, pt ? 0.08 : 1); rx = lerp(rx, pt ? (ptS.y - 0.5) * 1 : 0.35, 0.05);
      const ca = Math.cos(ry), sa = Math.sin(ry), cb = Math.cos(rx), sb = Math.sin(rx);
      const proj = ([X, Y, Z]) => { const x1 = X * ca - Z * sa, z1 = X * sa + Z * ca; const y1 = Y * cb - z1 * sb, z2 = Y * sb + z1 * cb; const k = 2.6 / (2.6 + z2); return [cx + x1 * S * k, cy + y1 * S * k, z2]; };
      x.lineCap = 'round';
      const lis = F.map((f) => { const a = proj(f.p), b = proj(f.q); return { a, b, z: (a[2] + b[2]) / 2, az: f.az }; }).sort((m, n) => n.z - m.z);
      for (const l of lis) {
        const prof = clamp01(0.75 - l.z * 0.5);
        x.strokeStyle = l.az ? `rgba(95,160,255,${0.5 + prof * 0.5})` : `rgba(220,228,240,${0.18 + prof * 0.65})`;
        x.lineWidth = (0.7 + prof * 1.8) * dpr;
        x.beginPath(); x.moveTo(l.a[0], l.a[1]); x.lineTo(l.b[0], l.b[1]); x.stroke();
      }
      x.restore();
    };
  }
  return {
    tamanho,
    ponteiro: (px, py) => { if (px === null) { pt = null; return; } pt = { x: px, y: py }; },
    quadro(t) {
      if (pt) { ptS.x = lerp(ptS.x, pt.x, 0.08); ptS.y = lerp(ptS.y, pt.y, 0.08); }
            if (Math.round(cv.clientWidth * dpr) !== cv.width || Math.round(cv.clientHeight * dpr) !== cv.height) tamanho();
      x.clearRect(0, 0, cv.width, cv.height); desenha(reduz ? 2 : t);
      if (tipo === 'cristais') return;
      const S = Math.min(w, h) * dpr * 0.78;
      x.beginPath(); x.arc(w * dpr / 2, h * dpr / 2, S / 2 + 10 * dpr, 0, 6.283); x.lineWidth = 1.5 * dpr; x.strokeStyle = 'rgba(201,206,216,.45)'; x.stroke();
    },
  };
}
