// NOVANTA · uma Ferrari, um mundo. Uma tela WebGL só, presa atrás da página.
// O mesmo carro atravessa 7 capítulos; a rolagem é o relógio de tudo (vai e volta).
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
// ACABAMENTO 4.0 (DIRECAO-4.0.md): verniz quase espelho sobre base áspera com flocos, como tinta de carro de verdade
const ACAB = {
  tintaRug: 0.42, vernizRug: 0.18, flocos: 0.16, vaos: 0.35, vaoEscuro: 0.75, // vaos = relevo do normal map do Tripo; vaoEscuro = quanto o vão escurece
  pretoCor: 0.014, pretoRug: 0.12, vidroCor: 0.004, vidroRug: 0.03,
  rodaRug: 0.3, pneuRug: 0.8, detalhe: 0.85                        // detalhe = passa-alta da textura original (só escurece)
};
const CORES = [ // [nome, cor da tinta, cor da luz, metálico]
  ['Rosso Corsa', '#d0121a', '#ff4a2e', 0.05], ['Giallo Modena', '#f0b800', '#ffd34d', 0.05],
  ['Blu Pozzi', '#1b3a78', '#4f86ff', 0.55], ['Verde British', '#0d3a28', '#3fd18f', 0.5],
  ['Argento', '#b6bbc1', '#e6ecf2', 0.9], ['Bianco Cervino', '#e6e5e0', '#ffffff', 0.0],
  ['Nero Daytona', '#0a0a0c', '#a9b4c2', 0.6], ['Rosso Fiorano', '#6a0c12', '#ff3355', 0.45]
];
const PECAS = [ // raio-x: [nome, detalhe, x, y, z] em metros no carro (bico = +x). Posições ilustrativas.
  ['V8 4.0 biturbo', '780 cv', -1.25, 0.62, 0],
  ['Motor elétrico traseiro', 'entre o V8 e o câmbio', -0.62, 0.42, 0],
  ['Bateria', '7,9 kWh', -0.15, 0.3, 0],
  ['2 motores elétricos', 'na frente · tração 4x4', 1.45, 0.4, 0.45],
  ['Câmbio', '8 marchas, dupla embreagem', -1.95, 0.42, 0]
];
const WHATSAPP = '5511964650141'; // GuDev (conceito)
// =======================

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);
const faixa = (t, a, b) => clamp((t - a) / (b - a));
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const celular = matchMedia('(max-width: 760px)').matches;

// ---------- renderer ----------
const canvas = $('#cena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, celular ? 1.5 : 1.75));
renderer.toneMapping = THREE.NeutralToneMapping; // o AgX desbotava o vermelho pra coral
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const cena = new THREE.Scene();
const fundo = new THREE.Color('#060606');
cena.background = fundo;
cena.fog = new THREE.Fog('#060606', 14, 40);
const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 120);

// estúdio: softboxes compridas viram o reflexo na lataria
(() => {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const est = new THREE.Scene();
  est.background = new THREE.Color('#b4b4b8'); // cinza: luz de ambiente por todos os lados, como o mundo cinza do Blender
  const caixa = (w, h, x, y, z, rx, ry, int, cor = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(int), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); est.add(m);
  };
  caixa(16, 6, 0, 7, 0, Math.PI / 2, 0, 5); // softbox grande em cima (área 5 m do render)
  caixa(16, 0.8, 0, 6.2, 3.6, Math.PI / 2.4, 0, 3.5);
  caixa(16, 0.8, 0, 6.2, -3.6, -Math.PI / 2.4, 0, 3);
  caixa(3, 6, -9, 2.5, 0, 0, Math.PI / 2, 1.8, '#fff1e0');
  caixa(3, 6, 9, 2.5, 0, 0, -Math.PI / 2, 1.3);
  caixa(40, 0.8, 0, 0.6, -12, 0, 0, 0.5);
  // 2 faixas na altura da cintura: a linha de reflexo que corre na lateral nas fotos oficiais.
  // Borda suave e larga de propósito: linha fina e dura denuncia cada ondulação da malha de IA (vira "raio")
  const faixaMole = texGrad((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 8, 128);
  for (const [z, ry, k] of [[9, Math.PI, 2.6], [-9, 0, 1.9]]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 1.1), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(k), map: faixaMole, transparent: true, side: THREE.DoubleSide }));
    f.position.set(0, 1.2, z); f.rotation.set(0, ry, 0); est.add(f);
  }
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: '#a2a2a6' }));
  chao.rotation.x = -Math.PI / 2; chao.position.y = -0.4; est.add(chao);
  cena.environment = pmrem.fromScene(est, 0.04) // borda macia: aresta dura de luz denuncia a ondulação da malha de IA.texture;
})();

// luz principal (sombra de contato) + contraluz
const spot = new THREE.SpotLight('#fff3e6', 140, 34, 0.42, 0.85, 2);
spot.position.set(1.5, 11, 3); spot.target.position.set(0, 0, 0);
spot.castShadow = true; spot.shadow.mapSize.set(celular ? 1024 : 2048, celular ? 1024 : 2048);
spot.shadow.bias = -0.0004; spot.shadow.normalBias = 0.04; spot.shadow.radius = 6; spot.shadow.camera.near = 4; spot.shadow.camera.far = 22;
cena.add(spot, spot.target);
const rim = new THREE.DirectionalLight('#ffd9b0', 1.4); rim.position.set(-7, 3, -6); cena.add(rim);
const luzCor = new THREE.PointLight('#ff4a2e', 0, 14, 2); luzCor.position.set(-3, 2.2, -3.2); cena.add(luzCor);

// chão polido: espelho + véu escuro + sombra real
const espelho = new Reflector(new THREE.CircleGeometry(40, 96), {
  textureWidth: Math.round(innerWidth * (celular ? 0.5 : 0.7)), textureHeight: Math.round(innerHeight * (celular ? 0.5 : 0.7)),
  color: 0x8a8580, clipBias: 0.003
});
espelho.rotation.x = -Math.PI / 2; cena.add(espelho);
const veu = new THREE.Mesh(new THREE.CircleGeometry(40, 96), new THREE.MeshBasicMaterial({ color: '#060606', transparent: true, opacity: 0.88 }));
veu.rotation.x = -Math.PI / 2; veu.position.y = 0.002; cena.add(veu);
const sombraReal = new THREE.Mesh(new THREE.CircleGeometry(40, 96), new THREE.ShadowMaterial({ opacity: 0.55 }));
sombraReal.rotation.x = -Math.PI / 2; sombraReal.position.y = 0.003; sombraReal.receiveShadow = true; cena.add(sombraReal);
function texGrad(fn, w = 256, h = 256) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const sombraBaixo = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.7), new THREE.MeshBasicMaterial({
  transparent: true, depthWrite: false, opacity: 0.9,
  map: texGrad((g, w, h) => { g.filter = 'blur(12px)'; g.fillStyle = '#000'; g.beginPath(); g.roundRect(26, 40, w - 52, h - 80, 40); g.fill(); })
}));
sombraBaixo.rotation.x = -Math.PI / 2; sombraBaixo.position.y = 0.006; cena.add(sombraBaixo);
// faixa de luz no chão atrás do carro, na cor da luz da tinta
const faixaLuz = new THREE.Mesh(new THREE.PlaneGeometry(14, 0.06), new THREE.MeshBasicMaterial({ color: '#ff4a2e', toneMapped: false, transparent: true, opacity: 0 }));
faixaLuz.rotation.x = -Math.PI / 2; faixaLuz.position.set(0, 0.008, -2.6); cena.add(faixaLuz);
const paredeLuz = new THREE.Mesh(new THREE.PlaneGeometry(16, 5), new THREE.MeshBasicMaterial({
  toneMapped: false, transparent: true, opacity: 0, depthWrite: false,
  map: texGrad((g, w, h) => { const gr = g.createRadialGradient(w / 2, h, 0, w / 2, h, w * 0.55); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 512, 256)
}));
paredeLuz.position.set(0, 2.5, -5.5); cena.add(paredeLuz);

// ---------- pós ----------
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: celular ? 2 : 4 }));
composer.addPass(new RenderPass(cena, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.25, 0.55, 0.9);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const acabamento = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uVel: { value: 0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uT,uVel;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 d=vUv-.5;
    // desfoque radial com a velocidade (bordas puxam pro centro)
    vec4 c=vec4(0.);float n=0.;for(int i=0;i<6;i++){float k=float(i)/5.;c+=texture2D(tDiffuse,vUv-d*k*uVel*.06);n+=1.;}c/=n;
    float v=smoothstep(.85,.25,length(d*vec2(1.,.8)));c.rgb*=mix(.5,1.,v);
    c.rgb+=(h(vUv*vec2(1920.,1080.)+uT)-.5)*.03;gl_FragColor=c;}`
});
composer.addPass(acabamento);

// ---------- estado ----------
const E = {
  corI: 0, corAnt: new THREE.Color(CORES[0][1]), corNova: new THREE.Color(CORES[0][1]), luz: new THREE.Color(CORES[0][2]),
  varre: -1, // posição da tinta correndo (-0.55 = terminou)
  scan: 0.6, xray: 0, farol: 0, lanterna: 0, modo: 'eletrico',
  giroUser: 0, giroVel: 0, porta: 0, vel: 0, dist: 0
};
const U = { // uniforms do carro
  uCorAnt: { value: E.corAnt.clone() }, uCorNova: { value: E.corNova.clone() }, uVarre: { value: -0.6 }, uRefR: { value: 0.5 },
  uMetal: { value: CORES[0][3] }, uScan: { value: 0.6 }, uXray: { value: 0 }, uLuzVarre: { value: new THREE.Color(CORES[0][2]) }
};

// ---------- carro ----------
const carro = new THREE.Group(); cena.add(carro);
const COMP = 4.71; // comprimento real da SF90 em metros
let carroOk = false;
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
function b64(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }

function pintavel(src) {
  // 4.0: a cor vem da máscara (tinta da paleta), o DETALHE vem do Tripo: normal map (vãos e vincos)
  // e passa-alta da textura original (só escurece). A luz "assada" na textura fica de fora.
  const n = src.normalMap;
  const m = new THREE.MeshPhysicalMaterial({
    map: src.map, roughnessMap: src.roughnessMap, metalnessMap: src.metalnessMap,
    normalMap: n, normalScale: new THREE.Vector2(ACAB.vaos, ACAB.vaos),
    clearcoatNormalMap: n, clearcoatNormalScale: new THREE.Vector2(ACAB.vaos * 0.25, ACAB.vaos * 0.25), // verniz quase liso: o vão aparece escuro, não como risco de luz
    roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: ACAB.vernizRug, envMapIntensity: 1.0
  });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vLocal; uniform vec3 uCorAnt, uCorNova, uLuzVarre; uniform float uVarre, uRefR, uMetal, uScan, uXray;
        float vidroM, rodaM, pneuM, tintaM, pretoM, luzM, vaoM;
        vec3 hash3(vec3 p) { p = fract(p * vec3(443.897, 441.423, 437.195)); p += dot(p, p.yxz + 19.19); return fract((p.xxy + p.yxx) * p.zyx); }`)
      .replace('#include <map_fragment>', `
        vec4 tx = texture2D(map, vMapUv);
        vec4 orm = texture2D(roughnessMap, vRoughnessMapUv);
        float paintMask = smoothstep(0.22, 0.42, orm.g);
        float xl = vLocal.x;
        float nova = smoothstep(uVarre - 0.004, uVarre + 0.004, xl);
        vec3 tinta = mix(uCorAnt, uCorNova, nova);
        // passa-alta: brilho do texel / brilho da vizinhança (mip mais alto). Fica o traço fino (vão, grade, borda), sai a mancha de luz
        float lumT = dot(tx.rgb, vec3(0.2126, 0.7152, 0.0722));
        float lumB = dot(texture2D(map, vMapUv, 3.5).rgb, vec3(0.2126, 0.7152, 0.0722));
        // só o traço bem mais escuro que a vizinhança conta (vão, grade, borda de peça). A borda de uma mancha
        // de luz assada fica perto de 1 e é ignorada: senão o reflexo velho do Tripo volta como "raio"
        float det = 1.0 - ${ACAB.detalhe.toFixed(3)} * smoothstep(0.72, 0.3, lumT / max(lumB, 0.02));
        float mxx = max(tx.r, max(tx.g, tx.b));
        float sat = (mxx - min(tx.r, min(tx.g, tx.b))) / (mxx + 0.001);
        float colorido = (1.0 - paintMask) * smoothstep(0.45, 0.7, sat) * smoothstep(0.08, 0.2, mxx); // faróis, lanternas, emblemas
        float neutro = (1.0 - paintMask) * (1.0 - colorido);
        float alto = smoothstep(-0.03, -0.01, vLocal.y);
        float claro = smoothstep(0.3, 0.7, orm.b) * (1.0 - smoothstep(-0.035, -0.02, vLocal.y));
        // em cima: cinza claro na textura = vidro com reflexo assado; escuro = preto brilhante (teto, entradas, frisos)
        float cinza = smoothstep(0.14, 0.32, lumB); // pela vizinhança: o JPEG do Tripo tem blocos
        vidroM = neutro * alto * cinza; pretoM = neutro * alto * (1.0 - cinza);
        rodaM = neutro * claro * (1.0 - alto); pneuM = neutro * (1.0 - alto) * (1.0 - claro);
        luzM = colorido;
        vec3 semCor = vec3(lumT);
        vec3 c = tx.rgb;
        // como no render do Blender: vidro, preto, rodas e pneus com a cor da própria textura.
        // A lataria troca de cor guardando o sombreado da textura (canal vermelho / vermelho típico).
        c = mix(c, c * 0.6, vidroM);
        float somb = clamp(texture2D(map, vMapUv, 2.0).r / max(uRefR, 0.02), 0.6, 1.25); // sombreado largo da textura, sem as manchas finas
        c = mix(c, tinta * somb, paintMask);
        tintaM = paintMask;
        // vão de painel: onde o normal map do Tripo foge do plano é vinco ou fresta -> fica escuro e sem verniz
        vaoM = 0.0;
        #ifdef USE_NORMALMAP
          vec3 nmT = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0;
          vaoM = smoothstep(0.18, 0.55, length(nmT.xy)) * (tintaM + pretoM);
        #endif
        c *= 1.0 - vaoM * ${ACAB.vaoEscuro.toFixed(3)} * 0.5;
        diffuseColor *= vec4(c, tx.a);
        float bordaTinta = (1.0 - smoothstep(0.0, 0.012, abs(xl - uVarre))) * step(-0.52, uVarre) * step(uVarre, 0.52);
        float scanned = smoothstep(uScan - 0.002, uScan + 0.002, xl) * uXray;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = 0.35;
        roughnessFactor = mix(roughnessFactor, ${ACAB.tintaRug.toFixed(3)}, tintaM);
        roughnessFactor = mix(roughnessFactor, ${ACAB.vidroRug.toFixed(3)}, vidroM);
        roughnessFactor = mix(roughnessFactor, ${ACAB.pretoRug.toFixed(3)}, pretoM);
        roughnessFactor = mix(roughnessFactor, ${ACAB.rodaRug.toFixed(3)}, rodaM);
        roughnessFactor = mix(roughnessFactor, ${ACAB.pneuRug.toFixed(3)}, pneuM);
        roughnessFactor = mix(roughnessFactor, 0.25, luzM);
        roughnessFactor = mix(roughnessFactor, 0.7, vaoM);`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = 0.0; metalnessFactor = mix(metalnessFactor, uMetal, tintaM); metalnessFactor = mix(metalnessFactor, 0.9, rodaM);')
      // flocos: a base (embaixo do verniz) ganha normais aleatórias por grão; o verniz continua liso.
      // somem de longe (fwidth) pra não cintilar
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 gp = vLocal * 900.0;
          float lod = clamp(1.0 - length(fwidth(gp)) * 0.6, 0.0, 1.0);
          vec3 fl = hash3(floor(gp)) - 0.5;
          normal = normalize(normal + fl * ${ACAB.flocos.toFixed(3)} * 2.0 * tintaM * lod);
        }`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= (tintaM + vidroM * 0.6 + pretoM * 0.8 + luzM * 0.5) * (1.0 - vaoM * 0.85);')
      .replace('#include <opaque_fragment>', `
        vec3 vdir = normalize(vViewPosition);
        float fres = pow(1.0 - abs(dot(normalize(normal), vdir)), 2.2);
        vec3 grade = vec3(step(0.96, fract(vLocal.x * 60.0)) + step(0.96, fract(vLocal.y * 60.0)));
        vec3 planta = vec3(0.01, 0.025, 0.04) + vec3(0.3, 0.85, 1.0) * (fres * 1.4 + grade.x * 0.08);
        outgoingLight = mix(outgoingLight, planta, scanned);
        float linhaScan = (1.0 - smoothstep(0.0, 0.006, abs(xl - uScan))) * step(0.01, uXray) * step(-0.5, uScan) * step(uScan, 0.5);
        outgoingLight += vec3(0.5, 1.6, 2.2) * linhaScan * 3.0;
        outgoingLight += uLuzVarre * bordaTinta * 4.0;
        #ifdef DBG_MASK
          outgoingLight = vec3(tintaM, vidroM, pretoM) + vec3(rodaM + pneuM) * 0.3 + vec3(luzM, luzM, 0.0) + vec3(vaoM) * vec3(0.0, 0.0, 1.0);
        #endif
        #include <opaque_fragment>`);
  };
  return m;
}

function refVermelho(tex) {
  // mede o vermelho típico da pintura na própria textura (mediana dos pixels vermelhos), em linear
  try {
    const img = tex.image; const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, 256, 256);
    const d = g.getImageData(0, 0, 256, 256).data; const rs = [];
    for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(gg, b); if (r - mx > 0.25 && r / (mx + 0.01) > 2.5) rs.push(r); }
    rs.sort((a, b) => a - b); const s = rs.length ? rs[Math.floor(rs.length * 0.6)] : 0.7;
    return Math.pow(s, 2.2);
  } catch (e) { return 0.45; }
}

const pecasGrupo = new THREE.Group(); cena.add(pecasGrupo); // raio-x por cima de tudo
function montarPecas() {
  const mat = c => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0, depthTest: false, toneMapped: false });
  const add = (geo, cor, x, y, z, rx = 0, rz = 0) => {
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 18), mat(cor)); l.position.set(x, y, z); l.rotation.set(rx, 0, rz); l.renderOrder = 10; pecasGrupo.add(l); return l;
  };
  // V8: dois bancos de cilindros em V
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.085, 0.085, 0.3, 10), '#ffb347', -0.95 - i * 0.2, 0.64, s * 0.2, s * 0.6, 0);
  add(new THREE.BoxGeometry(0.95, 0.3, 0.42), '#ffb347', -1.25, 0.42, 0);
  add(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 18), '#7fe6ff', -0.62, 0.42, 0, 0, Math.PI / 2);
  add(new THREE.BoxGeometry(0.4, 0.16, 1.1), '#7fe6ff', -0.15, 0.3, 0);
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 16), '#7fe6ff', 1.45, 0.4, s * 0.45, Math.PI / 2, 0);
  add(new THREE.BoxGeometry(0.5, 0.3, 0.36), '#c6b8ff', -1.95, 0.42, 0);
}
montarPecas();

// faróis e lanternas: brilho preso ao carro
const brilho = texGrad((g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 128, 128);
const farois = [], lanternas = [];
function luzinha(cor, x, y, z, esc, lista) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilho, color: cor, transparent: true, opacity: 0, depthWrite: false, depthTest: true, toneMapped: false, blending: THREE.AdditiveBlending }));
  s.position.set(x, y, z); s.scale.setScalar(esc); lista.push(s); // fora da cena: o modelo da IA não tem farol no lugar certo
}
const feixe = new THREE.SpotLight('#eaf2ff', 0, 30, 0.5, 0.6, 1.5); feixe.position.set(2.2, 0.65, 0); feixe.target.position.set(9, 0, 0); carro.add(feixe, feixe.target);

// normais lisas com precisão total: o meshopt guarda 8 bits e o reflexo fica granulado;
// soma as faces por posição (ignora as emendas da textura) e normaliza
function normaisLisas(geo) {
  const pos = geo.attributes.position, idx = geo.index, n = pos.count;
  const chave = new Map(), grupo = new Int32Array(n); let g = 0;
  for (let i = 0; i < n; i++) {
    const k = Math.round(pos.getX(i) * 2e4) + ',' + Math.round(pos.getY(i) * 2e4) + ',' + Math.round(pos.getZ(i) * 2e4);
    let v = chave.get(k); if (v === undefined) { v = g++; chave.set(k, v); } grupo[i] = v;
  }
  const acc = new Float32Array(g * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const tri = idx ? idx.count / 3 : n / 3;
  for (let t = 0; t < tri; t++) {
    const i0 = idx ? idx.getX(t * 3) : t * 3, i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2);
    c.sub(b); a.sub(b); c.cross(a); // peso pela área
    for (const i of [i0, i1, i2]) { const o = grupo[i] * 3; acc[o] += c.x; acc[o + 1] += c.y; acc[o + 2] += c.z; }
  }
  // vizinhos por grupo (arestas dos triângulos)
  const viz = Array.from({ length: g }, () => []);
  for (let t = 0; t < tri; t++) {
    const q = [0, 1, 2].map(k => grupo[idx ? idx.getX(t * 3 + k) : t * 3 + k]);
    for (let k = 0; k < 3; k++) { const x = q[k], y = q[(k + 1) % 3]; if (x !== y) { viz[x].push(y); viz[y].push(x); } }
  }
  for (let i = 0; i < g; i++) { const o = i * 3, l = Math.hypot(acc[o], acc[o + 1], acc[o + 2]) || 1; acc[o] /= l; acc[o + 1] /= l; acc[o + 2] /= l; }
  // alisa só o sombreado (a forma não muda): 160 passadas, vizinho com mais de ~57° de diferença não entra
  let cur = acc, nx = new Float32Array(g * 3);
  for (let it = 0; it < 160; it++) {
    for (let i = 0; i < g; i++) {
      const o = i * 3; let x = cur[o], y = cur[o + 1], z = cur[o + 2];
      for (const j of viz[i]) { const p = j * 3, d = cur[o] * cur[p] + cur[o + 1] * cur[p + 1] + cur[o + 2] * cur[p + 2]; if (d > 0.55) { x += cur[p]; y += cur[p + 1]; z += cur[p + 2]; } }
      const l = Math.hypot(x, y, z) || 1; nx[o] = x / l; nx[o + 1] = y / l; nx[o + 2] = z / l;
    }
    [cur, nx] = [nx, cur];
  }
  const nor = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const o = grupo[i] * 3; nor[i * 3] = cur[o]; nor[i * 3 + 1] = cur[o + 1]; nor[i * 3 + 2] = cur[o + 2]; }
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
}

loader.parseAsync(b64(window.NOVANTA_M), '').then(g => {
  const m = g.scene;
  m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; U.uRefR.value = refVermelho(o.material.map); o.material = pintavel(o.material); } });
  // o Tripo entrega o carro com 1 m de comprimento no eixo x, bico em +x
  const box = new THREE.Box3().setFromObject(m, true); const tam = box.getSize(new THREE.Vector3());
  const k = COMP / tam.x; m.scale.setScalar(k);
  m.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(m, true); const c = b2.getCenter(new THREE.Vector3());
  m.position.x -= c.x; m.position.z -= c.z; m.position.y -= b2.min.y;
  carro.add(m);
  const H = b2.max.y - b2.min.y, L = (b2.max.z - b2.min.z) / 2;
  for (const s of [-1, 1]) { luzinha('#f4f8ff', COMP / 2 - 0.05, H * 0.47, s * (L - 0.34), 0.34, farois); luzinha('#ff2a1c', -COMP / 2 + 0.02, H * 0.6, s * (L - 0.36), 0.3, lanternas); }
  carroOk = true; pronto();
}).catch(e => { console.error(e); $('#pct').textContent = 'erro ao abrir o carro'; });

// carregamento: o traço do carro se desenha com o progresso de verdade (decodificar + montar)
let pctFalso = 0;
const tCarga = setInterval(() => { pctFalso = Math.min(92, pctFalso + (92 - pctFalso) * 0.08); mostrarPct(pctFalso); }, 60);
function mostrarPct(p) { $('#linha').style.strokeDashoffset = 1 - p / 100; $('#pct').textContent = Math.round(p); }
function pronto() {
  clearInterval(tCarga); mostrarPct(100);
  setTimeout(() => $('#carga').classList.add('foi'), reduz ? 0 : 550);
}

// ---------- porta de aço (capítulo 1) ----------
const portaG = new THREE.Group(); cena.add(portaG);
const PX = 4.3, PW = 6.4, PH = 3.1, NL = 14;
const portaCanvas = document.createElement('canvas'); portaCanvas.width = 2048; portaCanvas.height = 1024;
function pintarPorta() {
  const c = portaCanvas; const g = c.getContext('2d');
  g.fillStyle = '#1b1c1e'; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < NL; i++) { const y = i * 1024 / NL; const gr = g.createLinearGradient(0, y, 0, y + 1024 / NL); gr.addColorStop(0, '#2a2c2f'); gr.addColorStop(0.5, '#151618'); gr.addColorStop(0.85, '#0c0c0d'); gr.addColorStop(1, '#3a3c40'); g.fillStyle = gr; g.fillRect(0, y, 2048, 1024 / NL); }
  g.globalAlpha = 0.07; for (let i = 0; i < 4000; i++) { g.fillStyle = Math.random() > 0.5 ? '#fff' : '#000'; g.fillRect(Math.random() * 2048, Math.random() * 1024, Math.random() * 3, 1); }
  g.globalAlpha = 1; g.fillStyle = '#efece6'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 330px Flex, Arial Black, sans-serif'; if ('fontStretch' in g) g.fontStretch = 'ultra-expanded';
  g.fillText('NOVANTA', 1024, 470);
  g.font = '500 34px Mono, monospace'; g.fillStyle = '#8e8a84'; g.fillText('GARAGEM · Nº 90 · CONCEITO', 1024, 720);
}
pintarPorta();
const texPorta = new THREE.CanvasTexture(portaCanvas); texPorta.colorSpace = THREE.SRGBColorSpace; texPorta.anisotropy = 8;
const lamelas = [];
for (let i = 0; i < NL; i++) {
  const h = PH / NL;
  const geo = new THREE.BoxGeometry(0.05, h * 0.98, PW);
  // uv da face da frente (+x) pega a faixa i da textura
  const uv = geo.attributes.uv; const v0 = 1 - (i + 1) / NL, v1 = 1 - i / NL;
  for (let k = 0; k < uv.count; k++) uv.setY(k, lerp(v0, v1, uv.getY(k)));
  const mat = new THREE.MeshStandardMaterial({ map: texPorta, metalness: 0.75, roughness: 0.42, envMapIntensity: 0.5 });
  const l = new THREE.Mesh(geo, mat); l.userData.y0 = PH - (i + 0.5) * h; l.position.set(PX, l.userData.y0, 0); l.castShadow = true;
  portaG.add(l); lamelas.push(l);
}
// parede em volta do vão + caixa do rolo em cima
const matParede = new THREE.MeshStandardMaterial({ color: '#0d0d0e', roughness: 0.9 });
const parede = (w, h, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, h, w), matParede); m.position.set(PX + 0.25, y, z); portaG.add(m); };
parede(30, 5, PH + 2.5, 0); parede(12, PH, PH / 2, PW / 2 + 6); parede(12, PH, PH / 2, -PW / 2 - 6);
const rolo = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, PW + 0.3, 24), new THREE.MeshStandardMaterial({ color: '#202124', metalness: 0.7, roughness: 0.5 }));
rolo.rotation.x = Math.PI / 2; rolo.position.set(PX + 0.1, PH + 0.3, 0); portaG.add(rolo);
const vazaLuz = new THREE.Mesh(new THREE.PlaneGeometry(PW, 1.6), new THREE.MeshBasicMaterial({
  transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, opacity: 0,
  map: texGrad((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,236,210,0.9)'); gr.addColorStop(1, 'rgba(255,236,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); })
}));
vazaLuz.rotation.set(-Math.PI / 2, 0, Math.PI / 2); vazaLuz.position.set(PX + 0.95, 0.01, 0); portaG.add(vazaLuz);

// ---------- pista (capítulo 5) e túnel (capítulo 6) ----------
const pista = new THREE.Group(); cena.add(pista);
const tracos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.6, 0.08), new THREE.MeshBasicMaterial({ color: '#f2f0ec', toneMapped: false, transparent: true, opacity: 0 }), 60);
tracos.rotation.x = -Math.PI / 2; pista.add(tracos);
const ESP = 4, NT = 20;
const postes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 2.6, 0.08), new THREE.MeshBasicMaterial({ color: '#ffd9a8', toneMapped: false, transparent: true, opacity: 0 }), 24);
pista.add(postes);
const tunelG = new THREE.Group(); cena.add(tunelG);
const NAN = 16, ESPT = 3.2;
const arcos = new THREE.InstancedMesh(new THREE.TorusGeometry(4.4, 0.022, 6, 64, Math.PI), new THREE.MeshBasicMaterial({ color: '#ffe6c4', toneMapped: false, transparent: true, opacity: 0 }), NAN);
tunelG.add(arcos);
const varredura = new THREE.SpotLight('#ffe6c4', 0, 12, 0.6, 0.7, 1.5); varredura.position.set(0, 4.2, 0); varredura.target.position.set(0, 0, 0); cena.add(varredura, varredura.target);
const dummy = new THREE.Object3D();

// ---------- nome no chão (capítulo 7) ----------
const nomeCanvas = document.createElement('canvas'); nomeCanvas.width = 1024; nomeCanvas.height = 256;
const nomeTex = new THREE.CanvasTexture(nomeCanvas); nomeTex.colorSpace = THREE.SRGBColorSpace;
const nomeChao = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ map: nomeTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0, blending: THREE.AdditiveBlending }));
nomeChao.rotation.set(-Math.PI / 2, 0, Math.PI / 2); nomeChao.position.set(3.55, 0.01, 0); cena.add(nomeChao);
function desenharNome() {
  const g = nomeCanvas.getContext('2d'); g.clearRect(0, 0, 1024, 256);
  const n = ($('#nome').value.trim() || 'SEU NOME').toUpperCase();
  g.fillStyle = '#' + E.luz.getHexString(); g.textAlign = 'center'; g.textBaseline = 'middle';
  let tam = 190; g.font = `900 ${tam}px Flex, Arial Black, sans-serif`;
  while (g.measureText(n).width > 960 && tam > 60) { tam -= 10; g.font = `900 ${tam}px Flex, Arial Black, sans-serif`; }
  g.shadowColor = g.fillStyle; g.shadowBlur = 30; g.fillText(n, 512, 132);
  nomeTex.needsUpdate = true;
}

// ---------- capítulos e rolagem ----------
const secoes = $$('main section');
const NOMES = secoes.map(s => s.dataset.nome);
$('#capBarras').innerHTML = secoes.map(() => '<span><b></b></span>').join('');
const barras = $$('#capBarras b');
let geo = [];
function medir() { geo = secoes.map(s => ({ ini: s.offsetTop, len: Math.max(1, s.offsetHeight - innerHeight) })); }
function posicao() {
  const y = scrollY; let i = 0;
  for (let k = 0; k < geo.length; k++) if (y >= geo[k].ini - 1) i = k;
  return { i, t: clamp((y - geo[i].ini) / geo[i].len) };
}

// câmera: posição em volta do carro (ângulo 0 = de frente pro bico, +x)
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function polar(a, r, h, alvo = V(0, 0.6, 0)) { return { p: V(Math.cos(a) * r, h, Math.sin(a) * r), q: alvo }; }
const longe = () => (innerWidth / innerHeight < 0.8 ? 1.55 : innerWidth / innerHeight < 1.2 ? 1.2 : 1);
function camera(i, t) {
  const f = longe();
  switch (i) {
    case 0: { // de fora da garagem até passar pela porta
      const a = suave(faixa(t, 0, 0.55)), b = suave(faixa(t, 0.55, 1));
      const fora = V(lerp(12.5, 10.5, a) + (f - 1) * 11, lerp(1.45, 1.3, a), lerp(0.6, 0.9, a));
      const dentro = polar(0.42, 6.6 * f, 1.15).p;
      return { p: fora.lerp(dentro, b), q: V(0, lerp(1.0, 0.6, b), 0), fov: f > 1.4 ? lerp(48, 30, b) : 30 };
    }
    case 1: { const a = 0.42 + t * (Math.PI * 2 + 0.38); const s = Math.sin(t * Math.PI); return { ...polar(a, (6.6 - s * 0.9) * f, 1.15 + s * 1.5), fov: 30 }; }
    case 2: return { ...polar(0.8 + t * 0.3, 6.3 * f, 1.3 + t * 0.4, V(celular ? 0 : -0.8, celular ? 0.95 : 0.55, 0)), fov: 30 };
    case 3: return { ...polar(lerp(1.1, Math.PI / 2, suave(faixa(t, 0, 0.2))), 7.2 * f, 1.7, V(0, 0.5, 0)), fov: 30 };
    case 4: { const a = lerp(Math.PI / 2, Math.PI - 0.5, suave(faixa(t, 0, 0.25))); return { ...polar(a, 7.4 * f, 1.0, V(0.9, 0.6, 0)), fov: 30 + E.vel / 100 * 9 }; }
    case 5: return { ...polar(lerp(Math.PI - 0.5, 0.75, suave(faixa(t, 0, 0.3))) , 6.4 * f, lerp(1.0, 0.75, t), V(0, 0.7, 0)), fov: 32 };
    default: { const a = suave(faixa(t, 0, 0.6)); return { p: polar(0.75, 6.4 * f, 0.75).p.lerp(V(9.5 + (f - 1) * 4, 7.8 * f * (celular ? 1.5 : 1), celular ? 0 : -2.2), a), q: V(lerp(0, celular ? 2.0 : 1.6, a), 0.3, celular ? 0 : -1.4), fov: lerp(32, 34, a) }; }
  }
}
const camP = V(12.5, 1.45, 0.6), camQ = V(0, 1, 0);

// visual de cada capítulo: [fundo, exposição, véu do chão, luz do estúdio]
const LOOK = [['#050505', 0.9, 0.9, 0.3], ['#a3a3a7', 1.45, 0.55, 1], ['#a3a3a7', 1.45, 0.55, 1], ['#03070b', 0.95, 0.92, 0.45], ['#060606', 1.0, 0.9, 0.7], ['#020203', 0.85, 0.94, 0.12], ['#0a0a0b', 1.05, 0.86, 0.9]];
const cA = new THREE.Color(), cB = new THREE.Color();

// ---------- interação ----------
// segurar pra abrir: rola até a porta abrir (a rolagem continua mandando, vai e volta)
(() => {
  const btn = $('#segura'), anel = $('#seguraAnel'); let segurando = false, ini = 0, raf = 0;
  const alvo = () => geo[0].ini + geo[0].len * 0.58;
  const passo = () => {
    if (!segurando) return;
    const p = clamp((performance.now() - ini) / 1100); anel.style.strokeDashoffset = 69.1 * (1 - p);
    if (p >= 1) { segurando = false; scrollTo({ top: alvo(), behavior: reduz ? 'auto' : 'smooth' }); som.porta(); return; }
    raf = requestAnimationFrame(passo);
  };
  const sol = () => { segurando = false; cancelAnimationFrame(raf); anel.style.transition = 'stroke-dashoffset .4s'; anel.style.strokeDashoffset = 69.1; setTimeout(() => anel.style.transition = '', 400); };
  btn.addEventListener('pointerdown', e => { e.preventDefault(); som.ligar(); segurando = true; ini = performance.now(); passo(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, sol));
  btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scrollTo({ top: alvo(), behavior: 'smooth' }); } });
})();

// arrastar pra girar (capítulos 2 e 3)
(() => {
  let x0 = null, y0 = 0, ult = 0, tipo = '';
  addEventListener('pointerdown', e => { if (e.target.closest('button,input,a,label')) return; x0 = e.clientX; y0 = e.clientY; tipo = e.pointerType; ult = performance.now(); });
  addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0; if (tipo !== 'mouse' && Math.abs(e.clientY - y0) > Math.abs(dx) * 1.2) { x0 = e.clientX; y0 = e.clientY; return; } x0 = e.clientX; y0 = e.clientY; const agora = performance.now(); E.giroVel = dx * 0.006 / Math.max(1, (agora - ult) / 16); E.giroUser += dx * 0.006; ult = agora; });
  addEventListener('pointerup', () => { x0 = null; });
})();

// cores
const coresEl = $('#cores');
coresEl.innerHTML = CORES.map((c, i) => `<button class="cor" style="background:${c[1]}" aria-pressed="${i === 0}" aria-label="${c[0]}" data-i="${i}"></button>`).join('');
coresEl.addEventListener('click', e => { const b = e.target.closest('.cor'); if (b) escolherCor(+b.dataset.i); });
let varreIni = -1;
function escolherCor(i) {
  if (i === E.corI) return;
  const c = CORES[i];
  U.uCorAnt.value.copy(U.uCorNova.value).lerp(U.uCorAnt.value, U.uVarre.value > -0.55 ? 0 : 0); // a cor atual vira a "velha"
  U.uCorAnt.value.copy(E.corNova); E.corNova.set(c[1]); U.uCorNova.value.copy(E.corNova);
  U.uVarre.value = 0.56; varreIni = performance.now();
  E.corI = i; E.luz.set(c[2]); U.uMetal.value = c[3];
  $$('.cor').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('#corNome').textContent = c[0]; $('#cCor').textContent = c[0];
  document.documentElement.style.setProperty('--cor', c[1]); document.documentElement.style.setProperty('--cor-luz', c[2]);
  som.tinta(); desenharNome(); zap();
}

// modo do túnel
$$('.modo').forEach(b => b.addEventListener('click', () => { E.modo = b.dataset.modo; $$('.modo').forEach(x => x.setAttribute('aria-pressed', x === b)); som.ligar(); }));

// passe
(() => {
  const dias = []; const hoje = new Date();
  const sem = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  for (let k = 1; k <= 7; k++) { const d = new Date(hoje); d.setDate(hoje.getDate() + k); dias.push(d); }
  $('#dias').innerHTML = dias.map((d, k) => `<button class="dia" aria-pressed="${k === 0}" data-k="${k}"><small>${sem[d.getDay()]}</small><b>${d.getDate()}</b></button>`).join('');
  let diaK = 0;
  $('#dias').addEventListener('click', e => { const b = e.target.closest('.dia'); if (!b) return; diaK = +b.dataset.k; $$('.dia').forEach(x => x.setAttribute('aria-pressed', x === b)); zap(); });
  const fmt = d => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  window.__diaTxt = () => fmt(dias[diaK]);
  $('#nome').addEventListener('input', () => { desenharNome(); zap(); });
  $('#gerar').addEventListener('click', () => {
    $('#cNome').textContent = $('#nome').value.trim() || 'Você'; $('#cDia').textContent = fmt(dias[diaK]);
    const c = $('#cartao'); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); som.passe(); zap();
  });
})();
function zap() {
  const n = $('#nome').value.trim();
  const msg = `Olá! Vi o NOVANTA (conceito da GuDev)${n ? ', sou ' + n : ''}. Montei uma SF90 ${CORES[E.corI][0]} pro dia ${window.__diaTxt ? window.__diaTxt() : ''} e quero um site assim pro meu negócio.`;
  $('#zap').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
}
zap(); desenharNome();

// números que contam (capítulo 2)
const numeros = $$('.numero').map(el => ({ el, em: +el.dataset.em, b: el.querySelector('b'), alvo: +el.querySelector('b').dataset.conta, casas: +(el.querySelector('b').dataset.casas || 0), v: 0, suf: el.querySelector('b small').outerHTML }));

// rótulos do raio-x
$('#rotulos').innerHTML = PECAS.map(p => `<div class="rotulo"><i></i><div><b>${p[0]}</b><span class="mono">${p[1]}</span></div></div>`).join('');
const rotulos = $$('.rotulo');
rotulos.forEach((r, k) => r.classList.toggle('baixo', k % 2 === 1)); // alterna em cima/embaixo do ponto pra não encavalar

// ---------- som (tudo sintetizado, desligado até o toque) ----------
const som = (() => {
  let ctx = null, on = false, motor, filtro, ganho, zumbido, gz, ruido, gr;
  const btn = $('#som');
  function criar() {
    if (ctx) return; ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    motor = ctx.createOscillator(); motor.type = 'sawtooth'; filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 400;
    ganho = ctx.createGain(); ganho.gain.value = 0; motor.connect(filtro).connect(ganho).connect(master); motor.start();
    zumbido = ctx.createOscillator(); zumbido.type = 'sine'; gz = ctx.createGain(); gz.gain.value = 0; zumbido.connect(gz).connect(master); zumbido.start();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ruido = ctx.createBufferSource(); ruido.buffer = buf; ruido.loop = true; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 180; bp.Q.value = 0.7;
    gr = ctx.createGain(); gr.gain.value = 0; ruido.connect(bp).connect(gr).connect(master); ruido.start();
    som.master = master;
  }
  function ligar() { if (!on) return; criar(); if (ctx.state === 'suspended') ctx.resume(); }
  btn.addEventListener('click', () => { on = !on; btn.setAttribute('aria-pressed', on); if (on) { criar(); ctx.resume(); } else if (ctx) ctx.suspend(); });
  function tom(f, d = 0.15, tipo = 'triangle', v = 0.2) { if (!on || !ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(v, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d); o.connect(g).connect(som.master); o.start(); o.stop(ctx.currentTime + d); }
  return {
    ligar, tom,
    porta() { tom(70, 0.6, 'sawtooth', 0.15); },
    tinta() { ligar(); tom(880, 0.12); setTimeout(() => tom(1320, 0.18), 70); },
    passe() { ligar(); [523, 659, 784].forEach((f, i) => setTimeout(() => tom(f, 0.2), i * 90)); },
    luz() { tom(440, 0.22, 'square', 0.12); }, vai() { tom(880, 0.4, 'square', 0.14); },
    quadro(cap, vel, portaVel) {
      if (!on || !ctx) return; const t = ctx.currentTime;
      const corrida = cap === 4, noite = cap === 5;
      const rpm = corrida ? 1800 + vel * 60 : noite ? 1100 : 900;
      const v8 = (corrida && vel > 0) || (noite && E.modo === 'qualify') ? 1 : 0;
      motor.frequency.setTargetAtTime(rpm / 30, t, 0.05); filtro.frequency.setTargetAtTime(300 + rpm * 0.4, t, 0.05);
      ganho.gain.setTargetAtTime(v8 * 0.16, t, 0.08);
      zumbido.frequency.setTargetAtTime(300 + vel * 9, t, 0.05); gz.gain.setTargetAtTime((corrida || noite) && !(noite && E.modo === 'qualify') ? 0.03 + vel * 0.0004 : 0, t, 0.1);
      gr.gain.setTargetAtTime(Math.min(0.35, portaVel * 2.2), t, 0.05);
    }
  };
})();

// ---------- quadro ----------
let ultT = performance.now(), ultPorta = 0, ultLamp = -1, pos = { i: 0, t: 0 };
const vTmp = V(0, 0, 0);
function quadro(agora) {
  const dt = Math.min(0.05, (agora - ultT) / 1000); ultT = agora;
  pos = posicao(); const { i, t } = pos;
  const sg = i + t; // capítulo contínuo

  // câmera com amortecimento (sem corte entre capítulos)
  const alvo = camera(i, t);
  const k = reduz ? 1 : 1 - Math.pow(0.0015, dt);
  camP.lerp(alvo.p, k); camQ.lerp(alvo.q, k);
  cam.fov = lerp(cam.fov, alvo.fov, k); cam.updateProjectionMatrix();
  cam.position.copy(camP);
  // tremor na largada
  if (i === 4 && !reduz) { const tr = E.vel > 0 ? (1 - E.vel / 110) * 0.03 + 0.006 : 0; cam.position.x += (Math.random() - 0.5) * tr; cam.position.y += (Math.random() - 0.5) * tr; }
  cam.lookAt(camQ);

  // giro do usuário com inércia (capítulos 2 e 3)
  if (i === 1 || i === 2) { E.giroUser += E.giroVel; } E.giroVel *= 0.92;
  if (i !== 1 && i !== 2) E.giroUser *= 0.94;
  carro.rotation.y = E.giroUser;

  // visual por capítulo
  const a = LOOK[i], b = LOOK[Math.min(LOOK.length - 1, i + 1)], m = suave(faixa(t, 0.85, 1));
  cA.set(a[0]); cB.set(b[0]); fundo.copy(cA).lerp(cB, m); cena.fog.color.copy(fundo);
  renderer.toneMappingExposure = lerp(a[1], b[1], m);
  veu.material.opacity = lerp(a[2], b[2], m); veu.material.color.copy(fundo);
  const estudio = lerp(a[3], b[3], m);
  spot.intensity = 140 * estudio; rim.intensity = 1.4 * estudio;
  cena.environmentIntensity = 0.25 + 0.75 * estudio;

  // 1 · porta de aço
  E.porta = suave(faixa(sg, 0.05, 0.58));
  const portaVel = Math.abs(E.porta - ultPorta) / Math.max(dt, 0.001) * 0.05; ultPorta = E.porta;
  portaG.visible = sg < 1.05 && camP.x > PX - 0.6;
  for (const l of lamelas) { const y = l.userData.y0 + E.porta * (PH + 0.2); l.position.y = y; l.visible = y - PH / NL / 2 < PH + 0.15; l.position.x = PX + Math.sin(agora * 0.03 + y) * portaVel * 0.01; }
  vazaLuz.material.opacity = (0.06 + 0.1 * (1 - E.porta)) * (sg < 1 ? 1 : 0);
  vazaLuz.scale.y = 0.35;
  $('#portaoUi').style.opacity = 1 - faixa(sg, 0.08, 0.3);
  E.farol = sg < 1 ? faixa(sg, 0.35, 0.6) : (i === 4 || i === 5 || i === 6 ? 1 : 0);

  // 2 · números
  if (i === 1) {
    for (const n of numeros) { const on = t > n.em && t < n.em + 0.32; n.el.classList.toggle('on', on); n.v = lerp(n.v, on ? n.alvo : 0, 0.12); const txt = n.casas ? n.v.toFixed(n.casas).replace('.', ',') : Math.round(n.v).toLocaleString('pt-BR'); n.b.innerHTML = txt + n.suf; }
    $('#carroTitulo').classList.toggle('on', t > 0.02 && t < 0.12 || t > 0.9);
  } else numeros.forEach(n => n.el.classList.remove('on'));

  // 3 · tinta correndo do bico pra traseira (1,1 s)
  if (varreIni > 0) { const p = clamp((agora - varreIni) / 1100); U.uVarre.value = lerp(0.56, -0.56, 1 - Math.pow(1 - p, 3)); if (p >= 1) { varreIni = -1; U.uCorAnt.value.copy(E.corNova); } }
  U.uLuzVarre.value.copy(E.luz);
  const corLuz = i === 2 ? 1 : i === 1 ? faixa(t, 0.8, 1) : i === 3 ? 1 - faixa(t, 0, 0.15) : 0;
  faixaLuz.material.color.copy(E.luz); faixaLuz.material.opacity = corLuz * 0.9;
  paredeLuz.material.color.copy(E.luz); paredeLuz.material.opacity = corLuz * 0.5;
  luzCor.color.copy(E.luz); luzCor.intensity = corLuz * 22;

  // 4 · raio-x: a luz passa do bico (+0.5) à traseira (-0.5)
  E.xray = i === 3 ? 1 - faixa(t, 0.92, 1) : 0;
  U.uXray.value = E.xray;
  U.uScan.value = i === 3 ? lerp(0.56, -0.56, faixa(t, 0.12, 0.85)) : 0.56;
  const scanM = U.uScan.value * COMP;
  for (const l of pecasGrupo.children) { const passou = l.position.x > scanM ? 1 : 0; l.material.opacity = lerp(l.material.opacity, passou * E.xray * 0.95, 0.2); }
  pecasGrupo.rotation.y = carro.rotation.y;
  PECAS.forEach((p, k) => {
    const r = rotulos[k]; const on = i === 3 && p[2] > scanM && E.xray > 0.5;
    r.classList.toggle('on', on);
    if (on) { vTmp.set(p[2], p[3], p[4]).applyAxisAngle(V(0, 1, 0), carro.rotation.y).project(cam); const px = Math.min(Math.max((vTmp.x * 0.5 + 0.5) * innerWidth, 8), innerWidth - 8); r.classList.toggle('esq', px > innerWidth * 0.55); r.style.transform = `translate(${px}px,${(-vTmp.y * 0.5 + 0.5) * innerHeight}px)`; }
  });

  // 5 · largada: luzes acendem com a rolagem, apagam, e o tempo corre preso à rolagem (vai e volta)
  let tempo = 0;
  if (i === 4) {
    const acesas = Math.floor(faixa(t, 0.08, 0.42) * 5.999) ; const apagou = t > 0.46;
    const lamp = apagou ? 0 : acesas;
    if (lamp !== ultLamp) { $$('#semaforo i').forEach((el, k) => el.classList.toggle('on', k < lamp)); if (lamp > ultLamp && lamp > 0) som.luz(); if (ultLamp === 5 && lamp === 0) som.vai(); ultLamp = lamp; }
    $('#vai').classList.toggle('on', apagou && t < 0.56);
    tempo = faixa(t, 0.46, 0.92) * 2.5;
  } else if (ultLamp !== -1) { $$('#semaforo i').forEach(el => el.classList.remove('on')); ultLamp = -1; }
  // curva de velocidade: arranca forte e vai perdendo aceleração, 100 km/h em 2,5 s
  const u = tempo / 2.5, K = 1.7, vAlvo = i === 4 ? 100 * (1 - Math.exp(-K * u)) / (1 - Math.exp(-K)) : (i === 5 ? 60 : 0);
  E.vel = vAlvo;
  // distância percorrida (integral da curva), em metros
  const dist = i === 4 ? (100 / 3.6) * 2.5 * (u - (1 - Math.exp(-K * u)) / K) / (1 - Math.exp(-K)) : E.dist + (i === 5 ? 16 * dt : 0);
  E.dist = dist;
  $('#tempo').textContent = tempo.toFixed(2).replace('.', ',');
  $('#kmh').textContent = Math.round(i === 4 ? E.vel : 0);
  const naPista = i === 4 ? 1 : (i === 3 ? faixa(t, 0.9, 1) : i === 5 ? 1 - faixa(t, 0, 0.2) : 0);
  tracos.material.opacity = naPista * 0.85; postes.material.opacity = naPista * 0.9;
  for (let n = 0; n < NT; n++) for (let lado = 0; lado < 3; lado++) {
    const x = ((n * ESP - dist) % (NT * ESP) + NT * ESP) % (NT * ESP) - NT * ESP / 2;
    dummy.position.set(x, lado === 1 ? 0 : (lado === 0 ? -1 : 1) * 1.9, 0.009); dummy.scale.set(lado === 1 ? 0.6 : 1, 1, 1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
    tracos.setMatrixAt(n * 3 + lado, dummy.matrix);
  }
  tracos.instanceMatrix.needsUpdate = true;
  for (let n = 0; n < 24; n++) {
    const x = ((n * 7 - dist) % (12 * 7) + 12 * 7) % (12 * 7) - 6 * 7; const z = n < 12 ? -4.2 : 4.2;
    dummy.position.set(n < 12 ? x : ((x + 3.5 + 42) % 84) - 42, 1.3, z); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); postes.setMatrixAt(n, dummy.matrix);
  }
  postes.instanceMatrix.needsUpdate = true;
  acabamento.uniforms.uVel.value = lerp(acabamento.uniforms.uVel.value, i === 4 ? E.vel / 100 : i === 5 ? 0.25 : 0, 0.15);

  // 6 · túnel: arcos de luz passando e a varredura correndo pela lataria
  const noite = i === 5 ? 1 - faixa(t, 0.9, 1) : (i === 4 ? faixa(t, 0.9, 1) : 0);
  const corT = E.modo === 'qualify' ? '#ffb070' : '#cfe6ff';
  arcos.material.color.set(corT); arcos.material.opacity = noite * 0.7;
  for (let n = 0; n < NAN; n++) {
    const x = ((n * ESPT - dist * 1.4) % (NAN * ESPT) + NAN * ESPT) % (NAN * ESPT) - NAN * ESPT / 2;
    dummy.position.set(x, 0, 0); dummy.rotation.set(0, Math.PI / 2, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); arcos.setMatrixAt(n, dummy.matrix);
  }
  arcos.instanceMatrix.needsUpdate = true;
  const fase = ((dist * 1.4) % ESPT) / ESPT;
  varredura.color.set(corT); varredura.intensity = noite * 60; varredura.position.set(ESPT / 2 - fase * ESPT * 2 + 2, 3.4, 0); varredura.target.position.set(varredura.position.x - 0.5, 0, 0);

  // faróis e lanternas
  const farolAlvo = E.farol; farois.forEach(s => { s.material.opacity = lerp(s.material.opacity, farolAlvo, 0.1); });
  const lant = i >= 4 ? 1 : sg < 1 ? faixa(sg, 0.35, 0.6) * 0.6 : 0;
  lanternas.forEach(s => { s.material.opacity = lerp(s.material.opacity, lant * (E.modo === 'qualify' && i === 5 ? 1.4 : 1), 0.1); });
  feixe.intensity = farolAlvo * (i === 0 || i >= 4 ? 30 : 0);

  // 7 · nome no chão aceso pelos faróis
  nomeChao.material.opacity = i === 6 ? faixa(t, 0.25, 0.6) : 0;

  // barra de capítulos
  barras.forEach((bb, k) => { bb.style.transform = `scaleX(${k < i ? 1 : k === i ? t : 0})`; });
  $('#capNome').textContent = String(i + 1).padStart(2, '0') + ' · ' + NOMES[i];

  som.quadro(i, E.vel, portaVel);
  acabamento.uniforms.uT.value = agora * 0.001 % 100;
  if (carroOk) composer.render();
  requestAnimationFrame(quadro);
}

function tamanho() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h);
  cam.aspect = w / h; cam.updateProjectionMatrix(); medir();
}
addEventListener('resize', tamanho);
tamanho();
document.fonts && document.fonts.ready.then(() => { pintarPorta(); texPorta.needsUpdate = true; desenharNome(); });
requestAnimationFrame(quadro);
