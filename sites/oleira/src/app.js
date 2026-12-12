// OLEIRA: entrada. Uma cena 3D fixa atrás da página (método MotionSites: objeto-herói preso),
// e a página conta o processo: torno (rolagem) -> seu torno (arrastar) -> esmalte e forno (segurar).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { gsap } from 'gsap';
import '../../../gudev/reactbits-knowledge/examples/kit/gudev-motion-kit.js';
import { materialCeramica, aplicaEsmalte, ESMALTES } from './material.js';
import { FORMAS, SEQUENCIA, N, copia, mistura, geometria, medidas, puxa, alisa } from './vaso.js';
import { montaEspiral } from './espiral.js';
import { montaPedido } from './pedido.js';
import hdrBin from '../../../gudev/efeitos/hdri/studio.exr';
import glb1 from '../assets/ph/ceramic_vase_01.glb';
import glb2 from '../assets/ph/ceramic_vase_02.glb';
import glb4 from '../assets/ph/ceramic_vase_04.glb';

const GD = window.GD;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;

// TROQUE AQUI: tempos e números da coreografia (método MotionSites: tudo medido)
const T = {
  paradas: [0, 0.18, 0.42, 0.66, 0.9],  // onde cada etapa da abertura termina de se formar
  rpmAbertura: [140, 120, 90, 70, 40],   // rpm mostrado por etapa
  giroVisual: 3.2,                        // rad/s do giro na tela (rpm real estroboscopa)
  mergulho: 1.6,                          // s pro esmalte cobrir a peça
  subidaForno: 3.4,                       // s segurando até 1250 °C
  esfriar: 2.4,                           // s pro forno esfriar e abrir
  fov: 30,
};

/* ================= palco ================= */
const canvas = $('#palco');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
const celular = innerWidth < 760 || !fino;
renderer.setPixelRatio(Math.min(devicePixelRatio, celular ? 1.6 : 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const cena = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(T.fov, 1, 0.1, 60);

const pmrem = new THREE.PMREMGenerator(renderer);
try {
  const d = new EXRLoader().parse(hdrBin.buffer.slice(hdrBin.byteOffset, hdrBin.byteOffset + hdrBin.byteLength));
  const t = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type);
  t.colorSpace = d.colorSpace || THREE.LinearSRGBColorSpace; t.flipY = false;
  t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
  t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true;
  cena.environment = pmrem.fromEquirectangular(t).texture; t.dispose();
  cena.environmentIntensity = 0.9;
} catch (e) { console.warn('HDRI', e); }
const sol = new THREE.DirectionalLight('#fff1dc', 1.5); sol.position.set(-3, 5, 4); cena.add(sol);
const contra = new THREE.DirectionalLight('#ffd2b0', 0.8); contra.position.set(4, 2, -3); cena.add(contra);

// torno: cabeça de alumínio com marcas de barbotina (girando, elas mostram a velocidade)
function texturaCabeca() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d'); x.fillStyle = '#6f6a63'; x.fillRect(0, 0, 512, 512);
  for (let r = 10; r < 256; r += 6) { x.strokeStyle = `rgba(255,255,255,${0.03 + Math.random() * 0.05})`; x.lineWidth = 1.5; x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); }
  for (let k = 0; k < 26; k++) {
    const a = Math.random() * 6.28, r0 = 70 + Math.random() * 170, len = 0.3 + Math.random() * 1.2;
    x.strokeStyle = `rgba(122,62,38,${0.25 + Math.random() * 0.45})`; x.lineWidth = 3 + Math.random() * 12; x.lineCap = 'round';
    x.beginPath(); x.arc(256, 256, r0, a, a + len); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const torno = new THREE.Group(); cena.add(torno);
const cabeca = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.07, 96),
  [new THREE.MeshStandardMaterial({ color: '#8a847b', metalness: 0.3, roughness: 0.55 }),
   new THREE.MeshStandardMaterial({ map: texturaCabeca(), color: '#bdb6ac', metalness: 0, roughness: 0.92 }),
   new THREE.MeshStandardMaterial({ color: '#555', metalness: 0.5, roughness: 0.5 })]);
cabeca.position.y = -0.036; torno.add(cabeca);
const bacia = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.02, 0.26, 96, 1, true),
  new THREE.MeshStandardMaterial({ color: '#b3a998', roughness: 0.95, side: THREE.DoubleSide }));
bacia.position.y = -0.17; torno.add(bacia);
const fundoBacia = new THREE.Mesh(new THREE.CircleGeometry(1.03, 64), new THREE.MeshStandardMaterial({ color: '#a99d8c', roughness: 0.9 }));
fundoBacia.rotation.x = -Math.PI / 2; fundoBacia.position.y = -0.29; torno.add(fundoBacia);
// sombra de contato sob a peça
const somb = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(20,10,5,.55)'); gr.addColorStop(0.55, 'rgba(20,10,5,.2)'); gr.addColorStop(1, 'rgba(20,10,5,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.002; return m;
})();
cena.add(somb);

// a peça do torno
const matVaso = materialCeramica();
const vaso = new THREE.Mesh(new THREE.BufferGeometry(), matVaso);
const giro = new THREE.Group(); giro.add(vaso); cena.add(giro);
const SEGS = celular ? 72 : 112;
let perfil = FORMAS.bola();
let perfilUsuario = FORMAS.vaso();
let usandoUsuario = false, sujo = true;
function reconstroi() {
  const g = geometria(perfil, SEGS);
  vaso.geometry.dispose(); vaso.geometry = g;
  matVaso.userData.u.uH.value = perfil.H;
  let max = 0; for (let i = 0; i < N; i++) max = Math.max(max, perfil.r[i]);
  somb.scale.setScalar(max * 3); sujo = false;
}
const formasAbertura = SEQUENCIA.map(k => FORMAS[k]());
const tmpPerfil = copia(formasAbertura[0]);

// vasos do Poly Haven (biscoito branco): esmaltam e queimam igual
const pecas = { sua: { obj: giro, mat: matVaso } };
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const glbs = { ceramic_vase_01: glb1, ceramic_vase_02: glb2, ceramic_vase_04: glb4 };
const prontos = Promise.all(Object.entries(glbs).map(([id, bin]) => new Promise(res => {
  const buf = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength);
  loader.parse(buf, '', gltf => {
    const raiz = gltf.scene; let malha;
    raiz.traverse(o => { if (o.isMesh && !malha) malha = o; });
    const old = malha.material;
    const mat = materialCeramica({ map: old.map, normalMap: old.normalMap, roughnessMap: old.roughnessMap, normalScale: old.normalScale });
    mat.userData.u.uBiscoito.value = 1; mat.userData.u.uMolhado.value = 0;
    malha.material = mat;
    malha.geometry.computeBoundingBox();
    const bb = malha.geometry.boundingBox;
    mat.userData.u.uY0.value = bb.min.y; mat.userData.u.uH.value = bb.max.y - bb.min.y;
    // escala pra ~1,25 de altura em pé na cabeça do torno
    const caixa = new THREE.Box3().setFromObject(raiz), alt = caixa.max.y - caixa.min.y;
    const s = 1.25 / alt; raiz.scale.setScalar(s); raiz.position.y = -caixa.min.y * s;
    const grupo = new THREE.Group(); grupo.add(raiz); grupo.visible = false; cena.add(grupo);
    pecas[id] = { obj: grupo, mat, larg: (caixa.max.x - caixa.min.x) * s / 2 };
    res();
  }, e => { console.warn('GLB', id, e); res(); });
})));

let pedido = null;
/* ================= estado da página ================= */
const secoes = { ab: $('#abertura'), torno: $('#torno'), esm: $('#esmalte'), man: $('#manifesto') };
let W = innerWidth, Hh = innerHeight;
const estado = { pAb: 0, kT: 0, kE: 0, ativo: true };
function medir() {
  const ra = secoes.ab.getBoundingClientRect();
  estado.pAb = clamp(-ra.top / Math.max(1, ra.height - Hh), 0, 1);
  estado.kT = clamp(1 - secoes.torno.getBoundingClientRect().top / Hh, 0, 1);
  estado.kE = clamp(1 - secoes.esm.getBoundingClientRect().top / Hh, 0, 1);
  estado.ativo = secoes.man.getBoundingClientRect().top > 0;
}

/* palavra gigante cortada no rodapé da tela (números do Pottery Spiral do MotionSites) */
function encaixaPalavra(svg, alturaMax, rotulo) {
  const w = svg.clientWidth, h = svg.clientHeight, txt = svg.querySelector('text');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const tel = w < 820 && h > w;
  const pad = tel ? Math.max(8, w * 0.02) : 12 * Math.max(w / 1440, 0.6);
  const padD = tel ? pad : 25 * Math.max(w / 1440, 0.6);
  txt.setAttribute('font-size', 100); txt.setAttribute('x', 0); txt.setAttribute('y', 100);
  const L = txt.getComputedTextLength() || 300;
  const fs = Math.min(100 * (w - pad - padD) / L, h * alturaMax);
  txt.setAttribute('font-size', fs.toFixed(1));
  const bx = txt.getBBox().x;
  txt.setAttribute('x', (pad - bx).toFixed(1));
  txt.setAttribute('y', (h + 0.04 * fs).toFixed(1));
  if (rotulo) {
    const capTopo = h + 0.04 * fs - 0.727 * fs, tam = tel ? 12 : Math.max(12, 21 * Math.max(Math.min(w / 1440, h / 900), 0.42));
    Object.assign(rotulo.style, { fontSize: tam + 'px', left: (tel ? Math.max(16, w * 0.045) : Math.max(16, 40 * w / 1440)) + 'px', top: (capTopo - (tel ? 12 : Math.max(8, 11 * Math.min(w / 1440, h / 900))) - 0.8 * tam) + 'px' });
  }
  return fs;
}
let fsTopo = 200;
function layout() {
  W = innerWidth; Hh = innerHeight;
  renderer.setSize(W, Hh, false);
  cam.aspect = W / Hh; cam.updateProjectionMatrix();
  fsTopo = encaixaPalavra($('#palavraTopo'), 0.5);
  document.documentElement.style.setProperty('--fs', fsTopo + 'px');
  medir();
}

/* ================= câmera: enquadramento por seção ================= */
const alvo = new THREE.Vector3(), tmp = new THREE.Vector3();
function enquadra(alturaPeca) {
  const tel = W < 900;
  const kLado = Math.max(estado.kT, estado.kE);         // 0 abertura, 1 seções interativas
  const fovV = THREE.MathUtils.degToRad(T.fov) / 2, asp = W / Hh;
  // abertura: a peça fica acima da palavra gigante; seções: ao lado (PC) ou em cima (celular)
  const meiaAlt = lerp(tel ? 1.25 : 1.2, tel ? 1.0 : 0.95, kLado) * Math.max(0.75, alturaPeca / 1.25);
  const meiaLarg = tel ? lerp(1.0, 0.95, kLado) : 1.3;
  let d = Math.max(meiaAlt / Math.tan(fovV), meiaLarg / (Math.tan(fovV) * asp));
  if (tel) d *= lerp(1, 1.45, kLado);
  const elev = lerp(0.3, 0.2, estado.kE);
  alvo.set(0, alturaPeca * 0.48, 0);
  cam.position.set(0, alvo.y + Math.sin(elev) * d, Math.cos(elev) * d);
  cam.lookAt(alvo);
  // deslocamento da janela de visão (move a peça na tela sem mudar a perspectiva)
  const capa = fsTopo * 0.7;
  let offX = 0, offY = lerp(capa * (tel ? 0.5 : 0.32), 0, kLado);
  if (!tel) offX = lerp(0, -W * 0.23, kLado);
  else offY = lerp(offY, Hh * 0.24, kLado);
  cam.setViewOffset(W, Hh, offX, offY, W, Hh);
}
function projeta(x, y, z) { tmp.set(x, y, z).project(cam); return { x: (tmp.x * 0.5 + 0.5) * W, y: (-tmp.y * 0.5 + 0.5) * Hh }; }

/* ================= abertura: o barro sobe ================= */
const etapas = $$('.etapas li');
let etapaAtual = -1, rpmVis = 0;
function abertura(p) {
  const P = T.paradas;
  let i = 0; while (i < P.length - 2 && p > P[i + 1]) i++;
  const k = ss(P[i], P[i + 1], p);
  mistura(formasAbertura[i], formasAbertura[i + 1], k, tmpPerfil);
  const e = p < (P[1] + P[0]) / 2 ? 0 : clamp(i + (k > 0.5 ? 1 : 0), 0, 3);
  if (e !== etapaAtual) { etapas.forEach((li, n) => li.classList.toggle('ativa', n === e)); etapaAtual = e; }
  rpmVis = Math.round(lerp(T.rpmAbertura[i], T.rpmAbertura[i + 1], k));
  return tmpPerfil;
}

/* ================= seu torno: arrastar na peça ================= */
const zona = $('#zonaTorno'), dedo = $('.dedo'), rotDedo = dedo.querySelector('span');
const historico = [];
let arrasto = null, hTeclado = 0.5;
function atualizaFicha() {
  const m = medidas(perfilUsuario);
  $('#fAlt').textContent = Math.round(m.H); $('#fBoca').textContent = Math.round(m.boca); $('#fBar').textContent = Math.round(m.D);
  $('#fTipo').textContent = m.tipo;
  pedido && pedido.peca({ tipo: m.tipo, H: m.H, D: m.D, boca: m.boca });
}
function guarda() { historico.push(copia(perfilUsuario)); if (historico.length > 30) historico.shift(); }
function posZona() {
  if (estado.kT < 0.3 || estado.kE > 0.6) { zona.style.display = 'none'; return; }
  zona.style.display = '';
  const base = projeta(0, 0, 0), topo = projeta(0, perfilUsuario.H, 0), lado = projeta(0.62, perfilUsuario.H * 0.5, 0), meio = projeta(0, perfilUsuario.H * 0.5, 0);
  const meiaL = Math.abs(lado.x - meio.x) + 40;
  const rs = secoes.torno.getBoundingClientRect();
  Object.assign(zona.style, { left: (meio.x - meiaL - rs.left) + 'px', width: meiaL * 2 + 'px', top: (topo.y - 70 - rs.top) + 'px', height: (base.y - topo.y + 90) + 'px' });
}
function leDedo(cx, cy) {
  const base = projeta(0, 0, 0), topo = projeta(0, perfilUsuario.H, 0);
  const hN = (base.y - cy) / Math.max(1, base.y - topo.y);
  const mY = projeta(0, perfilUsuario.H * clamp(hN, 0, 1), 0), um = projeta(0.1, perfilUsuario.H * clamp(hN, 0, 1), 0);
  const ppu = Math.abs(um.x - mY.x) / 0.1;
  return { hN, raio: Math.abs(cx - mY.x) / ppu, ppuY: (base.y - topo.y) / perfilUsuario.H };
}
zona.addEventListener('pointerdown', e => {
  zona.setPointerCapture(e.pointerId); guarda();
  const l = leDedo(e.clientX, e.clientY);
  arrasto = { id: e.pointerId, x: e.clientX, y: e.clientY, sobe: l.hN > 0.92, H0: perfilUsuario.H, y0: e.clientY, ppuY: l.ppuY };
  dedo.classList.add('on', 'aperta'); moveDedo(e);
});
zona.addEventListener('pointermove', e => { moveDedo(e); if (arrasto && e.pointerId === arrasto.id) { arrasto.x = e.clientX; arrasto.y = e.clientY; } });
const solta = () => { arrasto = null; dedo.classList.remove('aperta'); if (!fino) dedo.classList.remove('on'); atualizaFicha(); };
zona.addEventListener('pointerup', solta); zona.addEventListener('pointercancel', solta);
zona.addEventListener('pointerleave', () => { if (!arrasto) dedo.classList.remove('on'); });
zona.addEventListener('pointerenter', e => { if (fino) { dedo.classList.add('on'); moveDedo(e); } });
function moveDedo(e) {
  dedo.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  const l = leDedo(e.clientX, e.clientY);
  const r = perfilUsuario.r[clamp(Math.round(l.hN * (N - 1)), 0, N - 1)];
  rotDedo.textContent = arrasto?.sobe || (!arrasto && l.hN > 0.92) ? 'subir / baixar' : l.raio > r ? 'puxar pra fora' : 'apertar';
}
function passoTorno(dt) {
  if (!arrasto) return;
  const k = 1 - Math.exp(-dt * 9);
  if (arrasto.sobe) {
    perfilUsuario.H = clamp(arrasto.H0 + (arrasto.y0 - arrasto.y) / arrasto.ppuY, 0.35, 1.6);
  } else {
    const l = leDedo(arrasto.x, arrasto.y);
    if (l.hN > -0.08 && l.hN < 1.08) puxa(perfilUsuario, clamp(l.hN, 0, 1), l.raio, k);
  }
  sujo = true; atualizaFichaLeve();
}
let fichaT = 0;
function atualizaFichaLeve() { const n = performance.now(); if (n - fichaT > 90) { fichaT = n; atualizaFicha(); } }
zona.addEventListener('keydown', e => {
  const passos = { ArrowUp: [0.06, 0], ArrowDown: [-0.06, 0], ArrowRight: [0, 0.03], ArrowLeft: [0, -0.03] }[e.key];
  if (!passos) return; e.preventDefault();
  if (passos[0]) hTeclado = clamp(hTeclado + passos[0], 0, 1);
  else { guarda(); const i = Math.round(hTeclado * (N - 1)); puxa(perfilUsuario, hTeclado, perfilUsuario.r[i] + passos[1], 1); sujo = true; atualizaFicha(); }
  const p = projeta(0.62, perfilUsuario.H * hTeclado, 0); dedo.style.transform = `translate(${p.x}px,${p.y}px)`; dedo.classList.add('on');
  rotDedo.textContent = `altura ${Math.round(hTeclado * 100)}%`;
});
zona.addEventListener('blur', () => { if (!arrasto) dedo.classList.remove('on'); });
$$('[data-forma]').forEach(b => b.addEventListener('click', () => {
  guarda();
  $$('[data-forma]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  const de = copia(perfilUsuario), para = FORMAS[b.dataset.forma](), o = { k: 0 };
  gsap.to(o, { k: 1, duration: reduzido ? 0 : 0.9, ease: 'power3.inOut', onUpdate: () => { mistura(de, para, o.k, perfilUsuario); sujo = true; }, onComplete: atualizaFicha });
}));
$('#alisar').addEventListener('click', () => { guarda(); alisa(perfilUsuario, 4); sujo = true; atualizaFicha(); });
$('#desfazer').addEventListener('click', () => { const p = historico.pop(); if (p) { perfilUsuario = p; sujo = true; atualizaFicha(); } });
GD.clickSpark(zona, { cor: '#8a4a31', n: 7, raio: 26 });   // respingo de barbotina (ClickSpark do React Bits, reescrito no kit)

/* ================= esmalte e forno ================= */
let esmalte = ESMALTES[0], pecaAtual = 'sua';
const est = { linha: 2, queima: 0, fogo: 0, mergulhada: false, queimada: false, segurando: false, travado: false };
const caixaEsm = $('#esmaltes');
ESMALTES.forEach((e, i) => {
  const b = document.createElement('button');
  b.className = 'amostra'; b.setAttribute('aria-pressed', String(i === 0)); b.dataset.id = e.id;
  b.innerHTML = `<i style="background:radial-gradient(circle at 35% 30%, ${e.cor}, ${e.quebra})"></i>${e.nome}`;
  b.title = e.desc;
  b.addEventListener('click', () => {
    if (est.travado) return;
    esmalte = e; $$('.amostra').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    Object.values(pecas).forEach(p => aplicaEsmalte(p.mat, e));
    if (est.mergulhada) reiniciaEsmalte(true);
    pedido && pedido.esmalte(e.nome);
  });
  caixaEsm.appendChild(b);
});
Object.values(pecas).forEach(p => aplicaEsmalte(p.mat, esmalte));
const btnMerg = $('#mergulhar'), btnQueima = $('#queimar'), graus = $('#graus'), aviso = $('#avisoForno'), forno = $('#forno');
const cones = $$('[data-cone]');
function reiniciaEsmalte(remergulhar) {
  est.linha = 2; est.queima = 0; est.fogo = 0; est.mergulhada = false; est.queimada = false;
  btnQueima.disabled = true; btnQueima.style.setProperty('--fill', 0);
  if (remergulhar) mergulha();
}
function mergulha() {
  if (est.travado) return;
  est.queima = 0; est.queimada = false; est.mergulhada = false; est.linha = 1.12;
  const o = est;
  gsap.to(o, { linha: 0.09, duration: reduzido ? 0 : T.mergulho, ease: 'power2.inOut', onComplete: () => {
    est.mergulhada = true; btnQueima.disabled = false;
    aviso.textContent = `Esmalte ${esmalte.nome} cru: ainda é pó fosco. Segure o botão pra queimar.`;
  } });
  btnMerg.textContent = 'Mergulhar de novo';
}
btnMerg.addEventListener('click', mergulha);
const comecaFogo = e => { if (btnQueima.disabled || est.travado) return; if (e.type === 'keydown' && (e.repeat || !/^( |Enter)$/.test(e.key))) return; e.preventDefault(); est.segurando = true; btnQueima.setPointerCapture?.(e.pointerId); };
const paraFogo = () => { est.segurando = false; };
btnQueima.addEventListener('pointerdown', comecaFogo); btnQueima.addEventListener('keydown', comecaFogo);
['pointerup', 'pointercancel', 'keyup', 'blur'].forEach(ev => btnQueima.addEventListener(ev, paraFogo));
btnQueima.addEventListener('contextmenu', e => e.preventDefault());
function passoForno(dt) {
  if (!est.travado) {
    if (est.segurando) est.fogo = Math.min(1, est.fogo + dt / T.subidaForno);
    else est.fogo = Math.max(0, est.fogo - dt / 2.5);
    est.queima = Math.max(est.queima, ss(0.78, 1, est.fogo));
    if (est.fogo >= 1) {
      est.travado = true; est.segurando = false; aviso.textContent = '1250 °C. O cone do meio deitou. Desligando o forno…';
      gsap.to(est, { fogo: 0, duration: reduzido ? 0 : T.esfriar, ease: 'power2.inOut', delay: 0.5, onComplete: () => {
        est.travado = false; est.queimada = true; est.queima = 1;
        aviso.textContent = `Pronto. ${esmalte.nome} queimado: virou vidro. Gire a peça com o dedo.`;
        pedido && pedido.foto(snapshot());
      } });
    }
  }
  const temp = Math.round(20 + est.fogo * 1230);
  graus.textContent = temp.toLocaleString('pt-BR');
  btnQueima.style.setProperty('--fill', est.fogo.toFixed(3));
  forno.style.opacity = (ss(0.02, 0.45, est.fogo) * 0.96).toFixed(3);
  secoes.esm.classList.toggle('queimando', est.fogo > 0.22);
  cones.forEach(c => { const v = +c.dataset.cone, a = clamp((temp - v + 25) / 45, 0, 1) * 78; c.style.transform = `rotate(${a}deg)`; c.style.transformOrigin = '9px 46px'; });
}

// escolher peça (a sua ou um vaso do Poly Haven)
$$('[data-peca]').forEach(b => b.addEventListener('click', async () => {
  if (est.travado) return;
  await prontos;
  if (!pecas[b.dataset.peca]) return;
  $$('[data-peca]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  pecaAtual = b.dataset.peca; reiniciaEsmalte(false);
  aviso.textContent = pecaAtual === 'sua' ? 'A sua peça, em biscoito. Escolha o esmalte e mergulhe.' : 'Biscoito de porcelana (modelo 3D do Poly Haven). Escolha o esmalte e mergulhe.';
  btnMerg.textContent = 'Mergulhar';
  pedido && pedido.pecaPronta(pecaAtual === 'sua' ? null : b.textContent.trim());
}));
// girar a peça com o dedo no esmalte
const zonaE = $('#zonaEsmalte');
let giroManual = 0, ultX = null;
function posZonaE() {
  if (estado.kE < 0.5 || !estado.ativo) { zonaE.style.display = 'none'; return; }
  zonaE.style.display = '';
  const base = projeta(0, 0, 0), topo = projeta(0, 1.3, 0), rs = secoes.esm.getBoundingClientRect();
  const larg = Math.abs(projeta(0.7, 0.6, 0).x - projeta(0, 0.6, 0).x);
  Object.assign(zonaE.style, { left: (base.x - larg - rs.left) + 'px', width: larg * 2 + 'px', top: (topo.y - 20 - rs.top) + 'px', height: (base.y - topo.y + 40) + 'px', touchAction: 'pan-y', cursor: 'grab' });
}
zonaE.addEventListener('pointerdown', e => { ultX = e.clientX; zonaE.setPointerCapture(e.pointerId); });
zonaE.addEventListener('pointermove', e => { if (ultX === null) return; giroManual += (e.clientX - ultX) * 0.012; ultX = e.clientX; });
['pointerup', 'pointercancel'].forEach(ev => zonaE.addEventListener(ev, () => { ultX = null; }));

/* ================= foto da peça (cartão da encomenda e espiral) ================= */
function snapshot(lado = 420, peca = pecaAtual, zoom = 1) {
  const p = pecas[peca]; if (!p) return null;
  const vis = Object.values(pecas).map(q => q.obj.visible);
  Object.values(pecas).forEach(q => { q.obj.visible = q === p; });
  torno.visible = false; somb.visible = false;
  const c2 = cam.clone(); c2.clearViewOffset();
  const alt = peca === 'sua' ? perfilUsuario.H : 1.25;
  c2.aspect = W / Hh; c2.position.set(0, alt * 0.55 + 0.5, alt * 0.75 + 3.2); c2.lookAt(0, alt * 0.5, 0); c2.zoom = 1.25 / Math.max(0.7, alt) * zoom; c2.updateProjectionMatrix();
  renderer.render(cena, c2);
  const s = Math.min(canvas.width, canvas.height);
  const out = document.createElement('canvas'); out.width = out.height = lado;
  out.getContext('2d').drawImage(canvas, (canvas.width - s) / 2, (canvas.height - s) / 2, s, s, 0, 0, lado, lado);
  Object.values(pecas).forEach((q, i) => { q.obj.visible = vis[i]; });
  torno.visible = true; somb.visible = true;
  return out.toDataURL('image/webp', 0.86);
}
// peças da espiral do rodapé: cada vaso em cada esmalte, renderizados aqui mesmo
function fotosEspiral() {
  const ids = Object.keys(pecas), lista = [];
  ESMALTES.forEach((e, i) => ids.forEach((id, j) => { if ((i + j) % 2 === 0) lista.push([id, e]); }));
  const fotos = lista.slice(0, 10).map(([id, e]) => {
    aplicaEsmalte(pecas[id].mat, e);
    uniformes(id, { linha: 0.09, queima: 1, fogo: 0, biscoito: 1 });
    return snapshot(160, id, 1.7);
  }).filter(Boolean);
  Object.values(pecas).forEach(p => aplicaEsmalte(p.mat, esmalte));
  return fotos;
}
function uniformes(id, v) {
  const u = pecas[id].mat.userData.u;
  u.uLinha.value = v.linha; u.uQueima.value = v.queima; u.uFogo.value = v.fogo; u.uBiscoito.value = v.biscoito;
}

/* ================= laço ================= */
let ultimo = performance.now(), ang = 0, vel = T.giroVisual;
function quadro(agora) {
  requestAnimationFrame(quadro);
  const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
  medir();
  passoForno(dt);
  if (!estado.ativo) return;
  const kLado = Math.max(estado.kT, estado.kE);
  usandoUsuario = estado.kT > 0.35;
  // a peça: abertura (rolagem) -> sua peça
  if (usandoUsuario) { if (perfil !== perfilUsuario) { perfil = perfilUsuario; sujo = true; } passoTorno(dt); }
  else { perfil = abertura(estado.pAb); sujo = true; }
  if (sujo) reconstroi();
  // material: úmido no torno, biscoito no esmalte
  const u = matVaso.userData.u;
  const bisc = ss(0.25, 0.85, estado.kE);
  u.uBiscoito.value = bisc;
  // peças visíveis
  const mostra = estado.kE > 0.5 ? pecaAtual : 'sua';
  Object.entries(pecas).forEach(([id, p]) => { p.obj.visible = id === mostra; });
  const atual = pecas[mostra];
  if (estado.kE > 0.3) uniformes(mostra, { linha: est.linha, queima: est.queima, fogo: est.fogo, biscoito: mostra === 'sua' ? bisc : 1 });
  else uniformes('sua', { linha: 2, queima: 0, fogo: 0, biscoito: bisc });
  // giro: rápido no torno, devagar (banca) no esmalte
  const alvoVel = reduzido ? 0 : lerp(T.giroVisual, 0.45, ss(0.2, 0.8, estado.kE));
  vel += (alvoVel - vel) * (1 - Math.exp(-dt * 3));
  giroManual *= Math.exp(-dt * 2.5);
  ang += vel * dt + giroManual * dt * 4;
  atual.obj.rotation.y = ang; cabeca.rotation.y = ang;
  // torno some no esmalte (a peça vai pra banca)
  bacia.visible = fundoBacia.visible = estado.kE < 0.6;
  const alt = mostra === 'sua' ? perfil.H : 1.25;
  if (mostra !== 'sua') somb.scale.setScalar((atual.larg || 0.4) * 3);
  enquadra(lerp(1.25, alt, kLado));
  renderer.toneMappingExposure = 1 + est.fogo * 0.25;
  renderer.render(cena, cam);
  posZona(); posZonaE();
  // abertura: números
  if (estado.pAb < 1) { $('#rpm').textContent = rpmVis; $('#alt0').textContent = Math.round(perfil.H * 20); }
  $('.dica-rolar').style.opacity = estado.pAb > 0.04 ? 0 : 1;
}

/* ================= interface geral ================= */
const topo = $('.topo'), flutua = $('.flutua');
let yAnt = scrollY;
addEventListener('scroll', () => {
  const y = scrollY, desce = y > yAnt + 4, sobe = y < yAnt - 4;
  if (desce && y > 200) topo.classList.add('some'); else if (sobe) topo.classList.remove('some');
  topo.classList.toggle('claro', y > innerHeight * 0.5);
  const enc = $('#encomenda').getBoundingClientRect();
  const meio = innerHeight * 0.5, cobre = el => { const r = el.getBoundingClientRect(); return r.top < meio && r.bottom > meio; };
  flutua.classList.toggle('on', y > innerHeight * 4.6 && !(enc.top < innerHeight && enc.bottom > 0) && !cobre(secoes.torno) && !cobre(secoes.esm) && !arrasto);
  yAnt = y;
  pilhaAulas();
}, { passive: true });
// cartas das aulas: a de baixo encolhe quando a próxima cobre (ScrollStack do React Bits, reescrito)
const aulas = $$('.aula');
function pilhaAulas() {
  aulas.forEach((a, i) => {
    const prox = aulas[i + 1]; if (!prox) return;
    const ra = a.getBoundingClientRect(), rp = prox.getBoundingClientRect();
    const p = clamp(1 - (rp.top - ra.top) / Math.max(1, ra.height), 0, 1);
    a.style.transform = reduzido ? '' : `scale(${(1 - p * 0.07).toFixed(4)})`;
    a.style.filter = `brightness(${(1 - p * 0.25).toFixed(3)})`;
  });
}
GD.reveal(document);
const man = $('[data-scrollwords]'); if (man) GD.scrollWords(man);

pedido = montaPedido({ snapshot: () => snapshot() });
$('#levar').addEventListener('click', () => pedido.foto(snapshot()));
$$('[data-aula]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); pedido.aula(a.dataset.aula); }));

addEventListener('resize', layout);
document.fonts.ready.then(layout);
layout();
atualizaFicha();
requestAnimationFrame(quadro);
montaEspiral($('#rodape'), { encaixaPalavra, fotos: async () => { await prontos; return fotosEspiral(); } });
