// FACEIRA · gasosa de bairro fictícia (estudo GuDev a partir do La Revoltosa / Waka)
// Uma cena WebGL fixa atrás da página: fundo desenhado em canvas (o título, os mundos de cada sabor)
// e uma garrafa de vidro cujo líquido refrata esse fundo. As seções opacas (turma, pedido, rodapé)
// passam por cima da cena; as transparentes (topo, sabores) mostram a cena e mandam nela pela rolagem.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const A = (p) => (window.__IMG && window.__IMG[p]) || p;
const $ = (s, el = document) => el.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - Math.pow(1 - t, 4);
const easeIO = (t) => (t < .5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2);
const REDUZ = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ZAP = '5511964650141';

const SABORES = [
  { id: 'guarana', nome: 'Guaraná', fundo: '#e8381f', liquido: '#c75a1e', tampa: '#b3241a', img: 'borboleta',
    frase: 'Doce, mas não é boba.', nota: 'açúcar de cana, nada de xarope', ingred: 'Água gaseificada, açúcar de cana e extrato de guaraná. Gelada, de preferência no copo americano.' },
  { id: 'laranjinha', nome: 'Laranjinha', fundo: '#f2711b', liquido: '#ff9a2a', tampa: '#d9580c', img: 'rosa',
    frase: 'Cheirosa e com espinho.', nota: 'casca de laranja-pera', ingred: 'Água gaseificada, açúcar de cana e suco de laranja-pera. Vai bem com pastel de feira.' },
  { id: 'limao', nome: 'Limão', fundo: '#0b8a58', liquido: '#dbe98d', tampa: '#0a6e46', img: 'adaga',
    frase: 'Corta a gordura do torresmo.', nota: 'azeda na medida certa', ingred: 'Água gaseificada, açúcar de cana e suco de limão-taiti. Corta qualquer porção.' },
  { id: 'tubaina', nome: 'Tubaína', fundo: '#2a221e', liquido: '#8a3c12', tampa: '#c22a1c', img: 'dama',
    frase: 'A clássica. Nunca saiu da mesa.', nota: 'a receita de 1958', ingred: 'Água gaseificada, açúcar de cana, caramelo e a mistura de frutas da casa. A de sempre.' },
];
const N = SABORES.length;
const CREME = '#f4efe4', TINTA = '#221f1c', VERM = '#e8381f';

// ---------- abertura ----------
let carregado = 0; const passos = 4;
const pct = $('#pct');
const passo = () => { carregado++; pct.textContent = Math.round(carregado / passos * 100); };
(function tampinhaSVG() { // tampinha com 21 dentes
  let d = ''; const n = 21;
  for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 44 : 39; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }
  $('#tampinha path').setAttribute('d', d + 'Z');
  $('#faixa').innerHTML = Array.from({ length: 6 }, () => `<span>A toda, gás</span><svg viewBox="-50 -50 100 100"><path d="${d}Z" fill="currentColor"/></svg>`).join('');
})();

// ---------- imagens: flash colorido e versão em 1 cor (gravura) ----------
function carrega(src) { return new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }); }
function umaCor(img, cor) { // linhas e tinta viram 1 cor, papel some
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  const [R, G, B] = [1, 3, 5].map((k) => parseInt(cor.substr(k, 2), 16));
  for (let i = 0; i < p.length; i += 4) {
    const l = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255;
    const a = clamp((1 - l - 0.08) / 0.62) * (p[i + 3] / 255);
    p[i] = R; p[i + 1] = G; p[i + 2] = B; p[i + 3] = Math.round(Math.pow(a, 0.85) * 255);
  }
  x.putImageData(d, 0, 0); return c;
}
const FLASH = {};
const flashPronto = Promise.all(SABORES.map(async (s) => {
  const img = await carrega(A(`img/flash/${s.img}.webp`));
  FLASH[s.id] = img ? umaCor(img, CREME) : null;
})).then(passo);
const fontes = Promise.all([document.fonts.load('900 100px Archivo'), document.fonts.load('600 40px Mao'), document.fonts.load('500 12px Mono')]).catch(() => {}).then(passo);

// ---------- texto condensado no canvas ----------
function fonte(ctx, px, peso = 900) {
  ctx.font = `${peso} ${px}px Archivo`;
  if ('fontStretch' in ctx) { ctx.fontStretch = 'ultra-condensed'; return 1; }
  return 0.66; // sem suporte: espreme na mão
}
function larguraTexto(ctx, txt, px) { const k = fonte(ctx, px); return ctx.measureText(txt).width * k; }
function escreve(ctx, txt, x, y, px, alinha = 'center') {
  const k = fonte(ctx, px); const w = ctx.measureText(txt).width * k;
  const x0 = alinha === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(x0, y); ctx.scale(k, 1); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(txt, 0, 0); ctx.restore();
  return w;
}
const ajusta = (ctx, txt, largura, maxPx) => Math.min(maxPx, 100 * largura / larguraTexto(ctx, txt, 100));

// ---------- renderer e cena ----------
const tela = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
const cena = new THREE.Scene();
const FOV = 28, DIST = 5.6, ZFUNDO = -1.6;
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 40);
camera.position.set(0, 0, DIST);
const pmrem = new THREE.PMREMGenerator(renderer);
cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
cena.environmentIntensity = 0.9;
const sol = new THREE.DirectionalLight('#fff4e6', 1.4); sol.position.set(2.5, 3, 4); cena.add(sol);

const alturaVisivel = (z) => 2 * (DIST - z) * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

// fundo: um plano que cobre a tela inteira na profundidade dele, com a textura desenhada em canvas
const fundoCv = document.createElement('canvas');
const fctx = fundoCv.getContext('2d');
const fundoTex = new THREE.CanvasTexture(fundoCv);
fundoTex.colorSpace = THREE.SRGBColorSpace; fundoTex.generateMipmaps = false; fundoTex.minFilter = THREE.LinearFilter;
const fundo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: fundoTex, toneMapped: false }));
fundo.position.z = ZFUNDO; cena.add(fundo);

// ---------- garrafa ----------
function raioFora(y) { // perfil da garrafinha de 290 ml (unidades: 1,92 de altura)
  if (y < 0.07) return 0.29 + 0.055 * Math.sin((y / 0.07) * Math.PI / 2);
  if (y < 0.98) return 0.345 + 0.006 * Math.sin(((y - 0.07) / 0.91) * Math.PI);
  if (y < 1.45) { const t = (y - 0.98) / 0.47; const s = t * t * (3 - 2 * t); return 0.345 + (0.134 - 0.345) * s; }
  if (y < 1.82) return 0.134 - 0.02 * ((y - 1.45) / 0.37);
  if (y < 1.86) return 0.114 + 0.014 * ((y - 1.82) / 0.04);
  if (y < 1.905) return 0.128;
  return 0.128 - 0.03 * ((y - 1.905) / 0.015);
}
const TOPO_Y = 1.92, NIVEL = 1.56;
function perfil(fn, y0, y1, passos, fechaBase, fechaTopo) {
  const pts = [];
  if (fechaBase) pts.push(new THREE.Vector2(0.0001, y0));
  for (let i = 0; i <= passos; i++) { const y = lerp(y0, y1, i / passos); pts.push(new THREE.Vector2(Math.max(0.0001, fn(y)), y)); }
  if (fechaTopo) pts.push(new THREE.Vector2(0.0001, y1));
  return pts;
}
const garrafa = new THREE.Group(); cena.add(garrafa);
const corpo = new THREE.Group(); corpo.position.y = -TOPO_Y / 2; garrafa.add(corpo);

// vidro: casca fina com reflexos de estúdio (faixas de softbox presas à câmera) e borda de Fresnel
const vidroMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  uniforms: { uTinta: { value: new THREE.Color('#cfe3d4') } },
  vertexShader: `varying vec3 vN; varying vec3 vV; varying float vY;
    void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = -mv.xyz; vY = position.y; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 uTinta; varying vec3 vN; varying vec3 vV; varying float vY;
    void main(){
      vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
      vec3 v = normalize(vV);
      float f = pow(1.0 - abs(dot(n, v)), 2.6);
      float s1 = smoothstep(0.30, 0.37, n.x) * smoothstep(0.56, 0.47, n.x);
      float s2 = smoothstep(-0.80, -0.74, n.x) * smoothstep(-0.58, -0.64, n.x) * 0.55;
      float s3 = smoothstep(0.80, 0.86, n.x) * 0.5;
      float topo = smoothstep(0.55, 0.95, n.y) * 0.5;
      float faixa = s1 + s2 + s3;
      float a = 0.035 + f * 0.5 + faixa * 0.72 + topo * 0.35;
      vec3 c = mix(uTinta, vec3(1.0), clamp(faixa * 1.3 + f * 0.25 + topo, 0.0, 1.0));
      if(!gl_FrontFacing){ a *= 0.32; }
      gl_FragColor = vec4(c, clamp(a, 0.0, 0.88));
    }`,
});
const vidro = new THREE.Mesh(new THREE.LatheGeometry(perfil(raioFora, 0, 1.92, 120, true, false), 96), vidroMat);
vidro.renderOrder = 3; corpo.add(vidro);

// líquido: o que refrata o fundo (transmissão de verdade)
const liqMat = new THREE.MeshPhysicalMaterial({
  color: '#ffffff', transmission: 1, thickness: 0.75, ior: 1.34, roughness: 0.06,
  attenuationColor: new THREE.Color(SABORES[0].liquido), attenuationDistance: 0.42,
  specularIntensity: 1, envMapIntensity: 0.7,
});
let nivel = NIVEL;
function geoLiquido(top) { return new THREE.LatheGeometry(perfil((y) => raioFora(y) - 0.026, 0.05, top, 90, true, true), 72); }
const liquido = new THREE.Mesh(geoLiquido(NIVEL), liqMat); corpo.add(liquido);

// rótulo
const rotCv = document.createElement('canvas'); rotCv.width = 2048; rotCv.height = 520;
const rotTex = new THREE.CanvasTexture(rotCv); rotTex.colorSpace = THREE.SRGBColorSpace; rotTex.anisotropy = 8;
const rotulo = new THREE.Mesh(new THREE.CylinderGeometry(0.349, 0.349, 0.56, 96, 1, true, Math.PI, Math.PI * 2),
  new THREE.MeshStandardMaterial({ map: rotTex, roughness: 0.82, metalness: 0, side: THREE.DoubleSide }));
rotulo.position.y = 0.53; corpo.add(rotulo);
function desenhaRotulo(s) {
  const c = rotCv, x = c.getContext('2d'), W = c.width, H = c.height;
  x.fillStyle = '#f2e8d2'; x.fillRect(0, 0, W, H);
  x.fillStyle = s.fundo; x.fillRect(0, 0, W, 34); x.fillRect(0, H - 34, W, 34);
  x.fillStyle = TINTA; x.fillRect(0, 44, W, 4); x.fillRect(0, H - 48, W, 4);
  const f = FLASH_COR[s.id];
  for (const cx of [W / 2, 0, W]) { // frente (meio) e as costas (emenda nas bordas): no meio do giro o rótulo nunca fica em branco
    x.fillStyle = s.fundo; escreve(x, 'FACEIRA', cx, 268, 205);
    x.fillStyle = TINTA; escreve(x, s.nome.toUpperCase(), cx, 400, 112);
    x.font = '500 30px Mono'; x.textAlign = 'center';
    x.fillText('DESDE 1958', cx - 300, 470); x.fillText('290 ML', cx + 300, 470);
    if (f) { const h = 280, w = f.width * h / f.height; x.drawImage(f, cx - 400 - w / 2, 120, w, h); x.save(); x.translate(cx + 400, 120); x.scale(-1, 1); x.drawImage(f, -w / 2, 0, w, h); x.restore(); }
  }
  rotTex.needsUpdate = true;
}
const FLASH_COR = {};
const flashCor = Promise.all(SABORES.map(async (s) => { FLASH_COR[s.id] = await carrega(A(`img/flash/${s.img}.webp`)); }));

// tampinha (21 dentes)
const tampaGeo = (() => {
  const g = new THREE.CylinderGeometry(0.143, 0.148, 0.075, 84, 3, false);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    if (v.y < 0.03) { const a = Math.atan2(v.z, v.x); const k = 1 + 0.07 * Math.max(0, Math.cos(a * 21)) * smooth(0.03, -0.04, v.y); v.x *= k; v.z *= k; }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
})();
const tampaMat = new THREE.MeshStandardMaterial({ color: SABORES[0].tampa, metalness: 0.75, roughness: 0.3 });
const tampa = new THREE.Mesh(tampaGeo, tampaMat);
const TAMPA_Y = 1.9; tampa.position.y = TAMPA_Y; corpo.add(tampa);

// bolhas dentro do líquido
const NB = 140;
const bolhaMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false });
const bolhas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), bolhaMat, NB);
bolhas.renderOrder = 2; bolhas.frustumCulled = false; corpo.add(bolhas);
const bD = Array.from({ length: NB }, () => novaBolha({}, true));
function novaBolha(b, qualquerAltura) {
  const y = qualquerAltura ? Math.random() * (nivel - 0.2) + 0.08 : 0.08 + Math.random() * 0.1;
  const r = Math.sqrt(Math.random()) * (raioFora(y) - 0.06), a = Math.random() * Math.PI * 2;
  b.x = Math.cos(a) * r; b.z = Math.sin(a) * r; b.y = y; b.v = 0.12 + Math.random() * 0.2; b.s = 0.004 + Math.random() * 0.009; b.f = Math.random() * 6;
  return b;
}
// espuma e tampa voando
const NE = 380;
const espuma = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.5, transparent: true, opacity: 0.92 }), NE);
espuma.count = 0; espuma.frustumCulled = false; cena.add(espuma);
const eD = [];
const voo = { ativo: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), t: 0 };

// ---------- fundos (cada "mundo" pré-desenhado; a troca é uma cortina em círculo) ----------
let FW = 1, FH = 1, ESC = 1; // tamanho do canvas do fundo e escala css→canvas
const MUNDOS = {};
function novoCv() { const c = document.createElement('canvas'); c.width = FW; c.height = FH; return c; }
function retrato() { return innerWidth < innerHeight * 0.9; }
function mundoSabor(s) {
  const c = novoCv(), x = c.getContext('2d');
  x.fillStyle = s.fundo; x.fillRect(0, 0, FW, FH);
  const nome = s.nome.toUpperCase();
  const px = ajusta(x, nome, FW * 0.94, FH * (retrato() ? 0.34 : 0.62));
  x.fillStyle = CREME; escreve(x, nome, FW / 2, FH * 0.5 + px * 0.36, px);
  const f = FLASH[s.id];
  if (f) {
    const h = FH * (retrato() ? 0.24 : 0.5), w = f.width * h / f.height;
    x.globalAlpha = 0.9;
    if (retrato()) x.drawImage(f, FW * 0.95 - w, FH * 0.13, w, h);
    else x.drawImage(f, FW * 0.83 - w / 2, FH * 0.08, w, h);
    x.globalAlpha = 1;
  }
  return c;
}
function mundoAbre(saude) {
  const c = novoCv(), x = c.getContext('2d');
  x.fillStyle = saude ? VERM : '#2a221e'; x.fillRect(0, 0, FW, FH);
  x.fillStyle = CREME;
  if (saude) { const px = ajusta(x, 'SAÚDE!', FW * 0.94, FH * 0.66); escreve(x, 'SAÚDE!', FW / 2, FH * 0.5 + px * 0.36, px); }
  else {
    const px = ajusta(x, 'UMA AÍ', FW * (retrato() ? 0.94 : 0.62), FH * 0.4);
    escreve(x, 'ABRE', FW / 2, FH * 0.47, px); escreve(x, 'UMA AÍ', FW / 2, FH * 0.47 + px * 0.84, px);
  }
  return c;
}
function preparaMundos() {
  SABORES.forEach((s, i) => { MUNDOS['s' + i] = mundoSabor(s); });
  MUNDOS.abre = mundoAbre(false); MUNDOS.saude = mundoAbre(true);
}
// o topo é desenhado ao vivo (as letras entram uma a uma)
let introT0 = 0;
function desenhaTopo(ctx, agora) {
  ctx.fillStyle = CREME; ctx.fillRect(0, 0, FW, FH);
  const linhas = ['GASOSA', 'DE BAIRRO'];
  const larg = FW * (retrato() ? 0.92 : 0.94);
  let px = Math.min(...linhas.map((l) => ajusta(ctx, l, larg, 9999)));
  px = Math.min(px, FH * (retrato() ? 0.17 : 0.44));
  const alt = px * 0.84, total = alt * linhas.length;
  // no celular a garrafa fica em cima e só a base dela encosta no título (o título fica legível e ainda refrata)
  let y0 = retrato() ? FH * 0.6 : FH / 2 - total / 2;
  ctx.fillStyle = VERM;
  let i = 0;
  const t = REDUZ ? 99 : (agora - introT0) / 1000;
  linhas.forEach((l, li) => {
    const w = larguraTexto(ctx, l, px); let x = FW / 2 - w / 2;
    const base = y0 + alt * (li + 1) - px * 0.02;
    ctx.save(); ctx.beginPath(); ctx.rect(0, base - px * 0.84, FW, px * 0.86); ctx.clip();
    for (const ch of l) {
      const k = fonte(ctx, px); const cw = ctx.measureText(ch).width * k;
      const e = easeOut(clamp((t - 0.15 - i * 0.045) / 0.9));
      ctx.save(); ctx.translate(x, base + (1 - e) * px * 0.9); ctx.scale(k, 1); ctx.fillText(ch, 0, 0); ctx.restore();
      x += cw; i++;
    }
    ctx.restore();
  });
  return t < 0.15 + i * 0.045 + 1;
}

let chaveFundo = '';
function compoe(a, b, t, cx, cy, vivo) {
  const chave = `${a}|${b}|${Math.round(t * 200)}|${Math.round(cx)}|${Math.round(cy)}`;
  if (chave === chaveFundo && !vivo) return;
  chaveFundo = chave;
  const ctx = fctx;
  if (a === 'topo') desenhaTopo(ctx, performance.now());
  else ctx.drawImage(MUNDOS[a], 0, 0);
  if (b && t > 0) {
    const R = Math.hypot(Math.max(cx, FW - cx), Math.max(cy, FH - cy)) * easeIO(t);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(MUNDOS[b], 0, 0); ctx.restore();
  }
  fundoTex.needsUpdate = true;
}

// ---------- tamanho ----------
let W = innerWidth, H = innerHeight;
function redimensiona() {
  W = innerWidth; H = tela.clientHeight || innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, W < 820 ? 1.75 : 2);
  renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
  ESC = Math.min(Math.min(devicePixelRatio || 1, 1.6), 2048 / Math.max(W, H));
  FW = Math.round(W * ESC); FH = Math.round(H * ESC);
  fundoCv.width = FW; fundoCv.height = FH;
  const hz = alturaVisivel(ZFUNDO); fundo.scale.set(hz * W / H, hz, 1);
  if (fontesOk) preparaMundos();
  chaveFundo = '';
}
let fontesOk = false;

// ---------- estado da rolagem ----------
const topo = $('#topo'), turma = $('#turma'), sabores = $('#sabores');
const pinSab = $('#sabores .pin'), pinTopo = $('#topo .pin');
const nav = $('#nav');
const S = { p: 0, pAlvo: 0, turma: 0, turmaAlvo: 0 }; // progresso suavizado
let ponteiro = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', (e) => { ponteiro.x = e.clientX / W * 2 - 1; ponteiro.y = e.clientY / H * 2 - 1; }, { passive: true });

function progresso(sec) { const r = sec.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); }

// texto dos sabores
const saborTxt = $('#saborTxt');
saborTxt.innerHTML = SABORES.map((s) => `<div class="item"><h3>${s.frase}</h3><p class="mono">${s.ingred}</p></div>`).join('');
const itens = [...saborTxt.children];
const nota = $('#nota'), notaTxt = $('#nota span');
const contador = $('#contador');
let saborVisivel = -1;
function mostraSabor(i) {
  if (i === saborVisivel) return; saborVisivel = i;
  itens.forEach((el, k) => el.classList.toggle('on', k === i));
  contador.textContent = i < 0 ? 'Agora abre uma' : `${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
  if (i >= 0 && i < N) { nota.classList.remove('on'); setTimeout(() => { notaTxt.textContent = SABORES[i].nota; posNota(); nota.classList.add('on'); }, 220); }
  else nota.classList.remove('on');
}
function posNota() {
  const w = nota.offsetWidth, hz = alturaVisivel(0), esc = garrafa.scale.x;
  const gx = W / 2, gl = 0.35 * esc / hz * H; // meia largura da garrafa em px
  const gy = H / 2 - garrafa.position.y / hz * H;
  if (retrato()) { nota.style.left = clamp(gx - gl - w * 0.9 - 40, 12, W - w - 70) + 'px'; nota.style.top = Math.max(100, gy - 0.62 * esc / hz * H) + 'px'; }
  else { nota.style.left = (gx - gl - w - 110) + 'px'; nota.style.top = (gy - 0.55 * esc / hz * H) + 'px'; }
}

// troca de sabor na hora de abrir (chips)
let saborAbre = N - 1;
const chips = $('#chips');
chips.innerHTML = SABORES.map((s, i) => `<button class="chip" type="button" aria-pressed="${i === saborAbre}" data-i="${i}">${s.nome}</button>`).join('');
const giroExtra = { de: 0, ate: 0, t0: 0, dur: 900, ativo: false, a: 0, b: 0 };
chips.addEventListener('click', (e) => {
  const b = e.target.closest('.chip'); if (!b) return; const i = +b.dataset.i; if (i === saborAbre) return;
  chips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c === b));
  Object.assign(giroExtra, { ativo: true, t0: performance.now(), a: saborAbre, b: i }); saborAbre = i;
});

// ---------- abrir a garrafa ----------
const abreUi = $('#abreUi'), segura = $('#segura'), anel = $('#segura circle');
const abre = { pressao: 0, segurando: false, aberta: false, tAberta: 0 };
let audio = null;
function ctxAudio() { if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audio = null; } } if (audio && audio.state === 'suspended') audio.resume(); return audio; }
function somAbrir() {
  const a = ctxAudio(); if (!a) return; const t = a.currentTime;
  const len = a.sampleRate * 0.9, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1);
  const n = a.createBufferSource(); n.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(5200, t); f.frequency.exponentialRampToValueAtTime(1800, t + 0.8);
  const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
  n.connect(f).connect(g).connect(a.destination); n.start(t);
  [2650, 3980].forEach((hz, k) => { const o = a.createOscillator(), og = a.createGain(); o.type = 'triangle'; o.frequency.value = hz; og.gain.setValueAtTime(0.0001, t + 0.03 + k * 0.004); og.gain.exponentialRampToValueAtTime(0.18, t + 0.035 + k * 0.004); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(og).connect(a.destination); o.start(t); o.stop(t + 0.25); });
}
function somEstouro() {
  const a = audio; if (!a || a.state !== 'running') return; const t = a.currentTime;
  const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(700 + Math.random() * 500, t); o.frequency.exponentialRampToValueAtTime(240, t + 0.06);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.1);
}
segura.addEventListener('pointerdown', (e) => { e.preventDefault(); ctxAudio(); abre.segurando = true; segura.setPointerCapture?.(e.pointerId); });
['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => segura.addEventListener(ev, () => { abre.segurando = false; }));
segura.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); ctxAudio(); abre.segurando = true; } });
segura.addEventListener('keyup', () => { abre.segurando = false; });
function abrir() {
  abre.aberta = true; abre.tAberta = performance.now(); abre.segurando = false; abreUi.classList.add('aberta');
  somAbrir();
  // tampa sai voando
  voo.ativo = true; voo.t = 0;
  corpo.updateMatrixWorld(); voo.p.setFromMatrixPosition(tampa.matrixWorld);
  cena.attach(tampa);
  voo.v.set(0.5 + Math.random() * 0.4, 3.4, 0.9); voo.r.set(7, 2, 9);
  // espuma
  eD.length = 0;
  for (let i = 0; i < NE; i++) eD.push({ atraso: Math.random() * 0.9, p: new THREE.Vector3(), v: new THREE.Vector3(), vida: 0, s: 0.01 + Math.random() * 0.022, nasceu: false });
  $('#outra').focus({ preventScroll: true });
}
function fechar() {
  abre.aberta = false; abre.pressao = 0; abreUi.classList.remove('aberta'); voo.ativo = false;
  corpo.add(tampa); tampa.position.set(0, TAMPA_Y, 0); tampa.rotation.set(0, 0, 0); tampa.visible = true;
  espuma.count = 0; eD.length = 0; nivelAlvo = NIVEL;
}
$('#outra').addEventListener('click', () => { fechar(); segura.focus({ preventScroll: true }); });
let nivelAlvo = NIVEL;

// ---------- grade (vista alternativa) ----------
const grade = $('#grade');
$('#cards').innerHTML = SABORES.map((s, i) => `<button class="card" type="button" data-i="${i}" style="background:${s.fundo}"><span class="nm">${s.nome}</span><canvas data-f="${s.id}"></canvas><p>${s.frase}</p></button>`).join('');
function abreGrade(btn) {
  const r = btn.getBoundingClientRect(); grade.style.setProperty('--gx', (r.left + r.width / 2) + 'px'); grade.style.setProperty('--gy', (r.top + r.height / 2) + 'px');
  grade.querySelectorAll('canvas[data-f]').forEach((c) => { const f = FLASH[c.dataset.f]; if (f && !c.width_ok) { c.width = f.width; c.height = f.height; c.getContext('2d').drawImage(f, 0, 0); c.width_ok = 1; } });
  grade.classList.add('on'); document.documentElement.style.overflow = 'hidden'; $('#fechaGrade').focus();
}
function fechaGrade() { grade.classList.remove('on'); document.documentElement.style.overflow = ''; $('#verGrade').focus({ preventScroll: true }); }
$('#verGrade').addEventListener('click', (e) => abreGrade(e.currentTarget));
$('#fechaGrade').addEventListener('click', fechaGrade);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && grade.classList.contains('on')) fechaGrade(); });
$('#cards').addEventListener('click', (e) => {
  const c = e.target.closest('.card'); if (!c) return; const i = +c.dataset.i;
  fechaGrade(); vaiParaSabor(i);
});
function vaiParaSabor(i) { // centro do trecho "parado" de cada sabor
  const r = sabores.getBoundingClientRect(), y0 = scrollY + r.top, curso = r.height - innerHeight;
  const p = (i + 0.5) / N * FRAC_SAB; scrollTo({ top: y0 + p * curso, behavior: REDUZ ? 'auto' : 'smooth' });
}
document.querySelector('[data-abre]').addEventListener('click', (e) => {
  e.preventDefault(); const r = sabores.getBoundingClientRect();
  scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * 0.9, behavior: REDUZ ? 'auto' : 'smooth' });
});

// ---------- turma (DOM preso à rolagem) ----------
const linhas = [...document.querySelectorAll('.linha')];
const copo = $('#copo'), copoLeg = $('#copo-legenda'), linhasBox = $('#linhas'), cab = $('#turma .cab');
let escalaCopo = 20;
function medeCopo() {
  copo.style.transform = 'translate(-50%,-50%)';
  const r = $('#copo-liq').getBoundingClientRect();
  escalaCopo = Math.max(W / (r.width * 0.5), H / (r.height * 0.24)) * 1.15;
}
function turmaQuadro(p) {
  // 0–0.58: as 4 linhas acendem uma a uma; 0.58–0.7: somem e o copo aparece; 0.7–1: o copo cresce até a tela ficar vermelha
  const k = Math.floor(clamp(p / 0.58) * linhas.length - 0.0001);
  linhas.forEach((l, i) => l.classList.toggle('ativa', p < 0.62 && i === k));
  const saida = smooth(0.56, 0.66, p);
  linhasBox.style.opacity = 1 - saida; cab.style.opacity = 1 - saida;
  linhasBox.style.transform = (retrato() ? '' : 'translateY(-50%) ') + `translateY(${-saida * 40}px)`;
  const ap = smooth(0.58, 0.7, p), cresce = smooth(0.72, 1, p);
  const e = Math.pow(cresce, 2.2);
  const s = lerp(0.8 + 0.2 * ap, escalaCopo, e);
  copo.style.opacity = ap;
  // escala em volta de um ponto do líquido sem riscos (entre a faixa da boca e as facetas)
  copo.style.transform = `translate(-50%,-50%) scale(${s}) rotate(${(1 - ap) * -6}deg)`;
  copoLeg.style.opacity = ap * (1 - smooth(0.74, 0.8, p));
  turma.style.background = cresce > 0.985 ? VERM : '';
}

// ---------- pedido ----------
const qtd = SABORES.map(() => 0);
$('#linhasPedido').innerHTML = SABORES.map((s, i) => `<div class="lin"><span class="bola" style="background:${s.fundo}"></span><span class="n">${s.nome}</span>
  <span class="qtd"><button type="button" data-i="${i}" data-d="-1" aria-label="Menos um engradado de ${s.nome}">−</button><output id="q${i}" aria-live="polite">0</output><button type="button" data-i="${i}" data-d="1" aria-label="Mais um engradado de ${s.nome}">+</button></span></div>`).join('');
const resumo = $('#resumo');
function atualizaResumo() {
  const t = qtd.reduce((a, b) => a + b, 0);
  resumo.textContent = t ? `${t} engradado${t > 1 ? 's' : ''}, ${t * 24} garrafinhas` : 'Nenhum engradado ainda';
}
$('#linhasPedido').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-i]'); if (!b) return; const i = +b.dataset.i;
  qtd[i] = clamp(qtd[i] + +b.dataset.d, 0, 20); $('#q' + i).textContent = qtd[i]; atualizaResumo();
});
$('#form').addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.currentTarget;
  const itens = SABORES.map((s, i) => qtd[i] ? `- ${qtd[i]} engradado${qtd[i] > 1 ? 's' : ''} de ${s.nome}` : '').filter(Boolean);
  if (!itens.length) { resumo.textContent = 'Escolhe pelo menos um engradado'; $('#linhasPedido button[data-d="1"]').focus(); return; }
  const boteco = f.boteco.value.trim(), bairro = f.bairro.value.trim();
  const msg = ['Oi! Vi o site da Faceira (conceito da GuDev) e queria fazer um pedido de exemplo:', ...itens,
    boteco ? `Boteco: ${boteco}` : '', bairro ? `Bairro: ${bairro}` : ''].filter(Boolean).join('\n');
  const url = `https://wa.me/${ZAP}?text=${encodeURIComponent(msg)}`;
  const link = $('#zapLink'); link.href = url; link.hidden = false; // no visualizador do app o window.open costuma ser bloqueado
  try { open(url, '_blank', 'noopener'); } catch (err) { /* fica o link */ }
});

// ---------- rodapé: bolhas que estouram ----------
const bc = $('#bolhas'), bx = bc.getContext('2d'), rod = document.querySelector('footer');
let BW = 0, BH = 0; const bol = [];
function medeRod() { const r = rod.getBoundingClientRect(); const d = Math.min(devicePixelRatio || 1, 2); BW = r.width; BH = r.height; bc.width = BW * d; bc.height = BH * d; bx.setTransform(d, 0, 0, d, 0, 0); }
function bolhaRod(b, inicio) { b.r = 6 + Math.random() * 26; b.x = Math.random() * BW; b.y = inicio ? Math.random() * BH : BH + b.r + Math.random() * 60; b.v = 18 + Math.random() * 40 + (30 - b.r); b.f = Math.random() * 6; b.estoura = 0; return b; }
const ponteiroRod = { x: -999, y: -999 };
rod.addEventListener('pointermove', (e) => { const r = rod.getBoundingClientRect(); ponteiroRod.x = e.clientX - r.left; ponteiroRod.y = e.clientY - r.top; });
rod.addEventListener('pointerdown', (e) => { ctxAudio(); const r = rod.getBoundingClientRect(); ponteiroRod.x = e.clientX - r.left; ponteiroRod.y = e.clientY - r.top; });
rod.addEventListener('pointerleave', () => { ponteiroRod.x = -999; });
let rodVisivel = false;
new IntersectionObserver((es) => { rodVisivel = es[0].isIntersecting; }).observe(rod);
function quadroRod(dt, t) {
  if (!bol.length) for (let i = 0; i < 46; i++) bol.push(bolhaRod({}, true));
  bx.clearRect(0, 0, BW, BH);
  bx.strokeStyle = CREME; bx.fillStyle = 'rgba(244,239,228,.14)';
  for (const b of bol) {
    if (b.estoura) {
      b.estoura += dt * 4; const k = b.estoura;
      bx.globalAlpha = Math.max(0, 1 - k); bx.lineWidth = 2;
      for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2; const r1 = b.r * (1 + k * 0.6), r2 = b.r * (1.2 + k * 1.1); bx.beginPath(); bx.moveTo(b.x + Math.cos(a) * r1, b.y + Math.sin(a) * r1); bx.lineTo(b.x + Math.cos(a) * r2, b.y + Math.sin(a) * r2); bx.stroke(); }
      bx.globalAlpha = 1; if (k >= 1) bolhaRod(b, false); continue;
    }
    b.y -= b.v * dt; const x = b.x + Math.sin(t * 1.6 + b.f) * b.r * 0.35;
    if (b.y < -b.r * 2) bolhaRod(b, false);
    if (Math.hypot(x - ponteiroRod.x, b.y - ponteiroRod.y) < b.r + 10) { b.estoura = 0.001; b.x = x; somEstouro(); continue; }
    bx.lineWidth = 1.6; bx.beginPath(); bx.arc(x, b.y, b.r, 0, Math.PI * 2); bx.fill(); bx.stroke();
    bx.beginPath(); bx.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.22, Math.PI * 1.1, Math.PI * 1.6); bx.stroke();
  }
}
const faixa = $('#faixa'); let faixaX = 0, ultimoY = scrollY, velRol = 0;

// ---------- laço ----------
const FRAC_SAB = 0.7; // fração do trecho preso dos sabores dedicada aos 4 sabores (o resto é "abre uma aí")
let ultimo = performance.now(), tempo = 0, saborAtual = 0, rotuloAtual = -1;
const corA = new THREE.Color(), corB = new THREE.Color();
let temaNav = '';
function tema(t) { if (t !== temaNav) { temaNav = t; nav.classList.toggle('claro', t === 'claro'); } }

function quadro(agora) {
  requestAnimationFrame(quadro);
  const dt = Math.min(0.1, (agora - ultimo) / 1000); ultimo = agora; tempo += dt;
  const amort = 1 - Math.exp(-9 * dt);

  // velocidade da rolagem (faixa do rodapé)
  velRol = lerp(velRol, (scrollY - ultimoY) / Math.max(dt, 0.001), 0.1); ultimoY = scrollY;

  // turma
  const rt = turma.getBoundingClientRect();
  if (rt.bottom > 0 && rt.top < H) { S.turmaAlvo = progresso(turma); S.turma += (S.turmaAlvo - S.turma) * (REDUZ ? 1 : Math.min(1, amort * 1.3)); turmaQuadro(S.turma); }

  // rodapé
  if (rodVisivel) { quadroRod(dt, tempo); faixaX -= (60 + Math.abs(velRol) * 0.25) * dt; const w = faixa.scrollWidth / 2; if (-faixaX > w) faixaX += w; faixa.style.transform = `translateX(${faixaX}px)`; }

  // qual cena manda
  const rTopo = pinTopo.getBoundingClientRect(), rSab = pinSab.getBoundingClientRect();
  const vTopo = rTopo.bottom > 0 && rTopo.top < H, vSab = rSab.bottom > 0 && rSab.top < H;
  // tema da navegação: o que está embaixo dela
  const sob = document.elementsFromPoint(W / 2, 30).find((el) => el.closest && el.closest('[data-nav]') && !el.closest('.nav'));
  const secNav = sob && sob.closest('[data-nav]');
  if (vSab && rSab.top < 40 && rSab.bottom > 40) tema('claro');
  else if (secNav) tema(secNav.dataset.nav);
  else if (vTopo) tema('escuro');

  if (!vTopo && !vSab) { tela.style.visibility = 'hidden'; return; }
  tela.style.visibility = '';
  if (!fontesOk) return;

  const hz0 = alturaVisivel(0), wpp0 = hz0 / H, wppF = alturaVisivel(ZFUNDO) / H;
  const ret = retrato();
  ponteiro.sx += (ponteiro.x - ponteiro.sx) * amort * 0.6; ponteiro.sy += (ponteiro.y - ponteiro.sy) * amort * 0.6;

  let desloc = 0, rotY = 0, rotZ = 0, rotX = 0, posY = 0, escala = ret ? 0.8 : 1, liq = 0, liqB = 0, misturaLiq = 0, rotIdx = 0;
  let ativoSab = false;

  if (vTopo && !vSab) {
    desloc = rTopo.top;
    if (introT0 === 0) introT0 = agora;
    const vivo = agora - introT0 < 2600;
    compoe('topo', null, 0, 0, 0, vivo);
    rotY = Math.sin(tempo * 0.45) * 0.35 + ponteiro.sx * 0.4;
    rotZ = -0.06 + ponteiro.sx * -0.05; rotX = ponteiro.sy * 0.08;
    posY = Math.sin(tempo * 1.1) * 0.025 + (ret ? 0.2 : 0);
    if (ret) escala = 0.6;
    const ent = REDUZ ? 1 : easeOut(clamp((agora - introT0 - 300) / 1400));
    posY += (1 - ent) * -2.6; rotY += (1 - ent) * -2.2;
    liq = 0; rotIdx = 0; saborAtual = 0;
    mostraSabor(-1);
    if (abre.aberta) fechar();
  } else {
    ativoSab = true;
    desloc = rSab.top;
    S.pAlvo = progresso(sabores);
    S.p += (S.pAlvo - S.p) * (REDUZ ? 1 : amort);
    const P = S.p;
    const p = clamp(P / FRAC_SAB);
    const f = clamp(p * N - 0.5, 0, N - 1), k = Math.min(N - 2, Math.floor(f)), u = f - k;
    const t = f >= N - 1 ? 1 : smooth(0.2, 0.8, u);
    const fl = k + t; // sabor "contínuo"
    rotY = fl * Math.PI * 2 + ponteiro.sx * 0.35 + Math.sin(tempo * 0.5) * 0.08;
    rotZ = ponteiro.sx * -0.04; rotX = ponteiro.sy * 0.06;
    posY = ret ? 0.22 : 0.02;
    rotIdx = Math.round(fl);
    liq = k; liqB = k + 1; misturaLiq = t;
    saborAtual = rotIdx;
    // fase "abre uma aí"
    const aT = smooth(FRAC_SAB + 0.03, FRAC_SAB + 0.1, P);
    const cx = FW / 2; // centro da garrafa projetado no fundo
    const cyB = FH / 2 - posY / hz0 * FH;
    if (aT <= 0) {
      if (abre.aberta) fechar();
      compoe('s' + k, t > 0 && t < 1 ? 's' + (k + 1) : null, t, cx, cyB, false);
      if (t >= 1) compoe('s' + (k + 1), null, 0, cx, cyB, false);
      mostraSabor(P > FRAC_SAB + 0.02 ? -1 : rotIdx);
      abreUi.classList.remove('on');
    } else {
      mostraSabor(-1);
      // garrafa dá meia volta extra e mostra o sabor escolhido
      rotY = (N - 1) * Math.PI * 2 + aT * Math.PI * 2 + ponteiro.sx * 0.35 + Math.sin(tempo * 0.5) * 0.06;
      rotIdx = aT > 0.5 ? saborAbre : N - 1;
      liq = N - 1; liqB = saborAbre; misturaLiq = smooth(0.3, 0.7, aT);
      if (giroExtra.ativo) {
        const g = clamp((agora - giroExtra.t0) / giroExtra.dur); const e = easeIO(g);
        rotY += e * Math.PI * 2; rotIdx = e > 0.5 ? giroExtra.b : giroExtra.a; liq = giroExtra.a; liqB = giroExtra.b; misturaLiq = e;
        if (g >= 1) giroExtra.ativo = false;
      }
      if (abre.aberta) {
        const tA = (agora - abre.tAberta) / 1000;
        compoe('abre', 'saude', clamp(tA / 0.9), cx, cyB - (TOPO_Y / 2 * (ret ? 0.8 : 1)) / hz0 * FH, false);
      } else compoe('s' + (N - 1), 'abre', aT, cx, cyB, false);
      abreUi.classList.toggle('on', P > FRAC_SAB + 0.1);
      // pressão
      if (!abre.aberta) {
        abre.pressao = clamp(abre.pressao + (abre.segurando ? dt / 1.3 : -dt / 0.6));
        anel.style.strokeDashoffset = (1 - abre.pressao) * (ret ? 412 : 490);
        const tremor = abre.pressao * abre.pressao;
        rotZ += Math.sin(tempo * 52) * 0.045 * tremor; rotX += Math.cos(tempo * 47) * 0.03 * tremor;
        posY += Math.sin(tempo * 61) * 0.012 * tremor;
        if (abre.pressao >= 1) abrir();
      }
    }
  }

  // garrafa
  garrafa.scale.setScalar(escala);
  garrafa.position.set(0, posY - desloc * wpp0, 0);
  garrafa.rotation.set(rotX, rotY, rotZ);
  fundo.position.y = -desloc * wppF;
  // líquido e tampa na cor do sabor
  corA.set(SABORES[liq].liquido); corB.set(SABORES[Math.min(N - 1, liqB)].liquido);
  liqMat.attenuationColor.copy(corA).lerp(corB, misturaLiq);
  if (rotIdx !== rotuloAtual) { rotuloAtual = rotIdx; desenhaRotulo(SABORES[rotIdx]); if (!voo.ativo) tampaMat.color.set(SABORES[rotIdx].tampa); }
  if (nota.classList.contains('on') && ativoSab) posNota();

  // bolhas
  const pressao = abre.aberta ? 2.2 : 1 + abre.pressao * 3;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  for (let i = 0; i < NB; i++) {
    const b = bD[i]; b.y += b.v * dt * pressao * (REDUZ ? 0.3 : 1);
    if (b.y > nivel - 0.04) novaBolha(b, false);
    const rmax = raioFora(b.y) - 0.05, r = Math.hypot(b.x, b.z); if (r > rmax) { b.x *= rmax / r; b.z *= rmax / r; }
    v.set(b.x + Math.sin(tempo * 3 + b.f) * 0.006, b.y, b.z); sc.setScalar(b.s);
    m.compose(v, q, sc); bolhas.setMatrixAt(i, m);
  }
  bolhas.instanceMatrix.needsUpdate = true;
  // nível baixa depois de abrir (a espuma saiu)
  nivelAlvo = abre.aberta ? NIVEL - 0.1 : NIVEL;
  if (Math.abs(nivel - nivelAlvo) > 0.002) { nivel += (nivelAlvo - nivel) * Math.min(1, dt * 2); liquido.geometry.dispose(); liquido.geometry = geoLiquido(nivel); }

  // tampa voando e espuma
  if (voo.ativo) {
    voo.t += dt; voo.v.y -= 7.5 * dt; voo.p.addScaledVector(voo.v, dt);
    tampa.position.copy(voo.p); tampa.rotation.x += voo.r.x * dt; tampa.rotation.z += voo.r.z * dt;
    if (voo.t > 2.2) { tampa.visible = false; }
  }
  if (abre.aberta && eD.length) {
    corpo.updateMatrixWorld();
    const boca = new THREE.Vector3(0, TOPO_Y - 0.01, 0).applyMatrix4(corpo.matrixWorld);
    const tA = (agora - abre.tAberta) / 1000; let n = 0;
    for (const e of eD) {
      if (tA < e.atraso) continue;
      if (!e.nasceu) { e.nasceu = true; e.p.copy(boca); const a = Math.random() * Math.PI * 2, sp = 0.25 + Math.random() * 0.55; e.v.set(Math.cos(a) * sp, 2.2 + Math.random() * 1.9 - e.atraso * 1.2, Math.sin(a) * sp); e.vida = 0; }
      e.vida += dt; e.v.y -= 6.2 * dt; e.p.addScaledVector(e.v, dt);
      const vida = clamp(1 - e.vida / 1.7); if (vida <= 0) continue;
      sc.setScalar(e.s * escala * (0.6 + 0.6 * Math.sin(vida * Math.PI)));
      m.compose(e.p, q, sc); espuma.setMatrixAt(n++, m);
    }
    espuma.count = n; espuma.instanceMatrix.needsUpdate = true;
  }

  renderer.render(cena, camera);
}

// ---------- partida ----------
Promise.all([fontes, flashPronto, flashCor]).then(() => {
  fontesOk = true; passo();
  redimensiona(); preparaMundos(); medeCopo(); medeRod();
  desenhaRotulo(SABORES[0]); rotuloAtual = 0;
  renderer.compile(cena, camera);
  passo();
  setTimeout(() => {
    $('#abertura').classList.add('fora'); document.body.classList.add('pronto');
    introT0 = performance.now() + 350;
    setTimeout(() => $('#abertura').remove(), 1200);
  }, 200);
});
let tRes = 0;
addEventListener('resize', () => { clearTimeout(tRes); tRes = setTimeout(() => { redimensiona(); medeCopo(); medeRod(); }, 120); });
requestAnimationFrame(quadro);
