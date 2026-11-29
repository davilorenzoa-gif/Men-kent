// Oliveira · cenas 3D (Three.js 0.170, empacotado por esbuild em js/cena3d.js)
//   selo(canvas, opcoes)  : o logo da Oliveira vira uma medalha de verdade (esmalte, ouro, relevo)
//   forno(canvas, opcoes) : mesa de ardósia coberta de farinha; a rolagem sopra a farinha,
//                           revela a pizza (foto real com relevo) e corta em fatias.
// Regra da casa: comida nunca é desenhada em código. A pizza é FOTO; o 3D só dá luz, relevo e corte.
// Texturas chegam como <img> já carregadas pela página (nada de fetch: a prévia do app bloqueia).
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import studioExr from '../../../gudev/efeitos/hdri/studio.exr';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const suave = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const movel = () => matchMedia('(pointer: coarse)').matches || innerWidth < 760;

function criaRenderer(canvas, transparente) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: transparente, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, movel() ? 1.5 : 1.75));
  r.toneMapping = THREE.NeutralToneMapping; // preserva o vermelho e o dourado da marca
  r.toneMappingExposure = 1;
  r.outputColorSpace = THREE.SRGBColorSpace;
  if (transparente) r.setClearColor(0x000000, 0);
  return r;
}

// HDRI do Poly Haven (studio, CC0) decodificado do base64, sem fetch; reserva em código no 1º quadro
function ambiente(renderer, scene) {
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  try {
    const bin = atob(studioExr.slice(studioExr.indexOf(',') + 1));
    const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    const d = new EXRLoader().parse(buf.buffer);
    const t = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type);
    t.colorSpace = d.colorSpace; t.flipY = false; t.minFilter = t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = false; t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true;
    scene.environment = pm.fromEquirectangular(t).texture; t.dispose();
  } catch (e) { console.warn('HDRI', e); }
  pm.dispose();
}

function texImg(img, cor = true) {
  const t = new THREE.Texture(img);
  t.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

function pixels(img, n) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, n, n);
  return g.getImageData(0, 0, n, n).data;
}

function borra(H, n, raio, passes) { // caixa separável
  const tmp = new Float32Array(H.length);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let s = 0, c = 0;
      for (let k = -raio; k <= raio; k++) { const xx = x + k; if (xx >= 0 && xx < n) { s += H[y * n + xx]; c++; } }
      tmp[y * n + x] = s / c;
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let s = 0, c = 0;
      for (let k = -raio; k <= raio; k++) { const yy = y + k; if (yy >= 0 && yy < n) { s += tmp[yy * n + x]; c++; } }
      H[y * n + x] = s / c;
    }
  }
}

function mapaNormal(H, n, forca) {
  const out = new Uint8ClampedArray(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const l = H[y * n + Math.max(0, x - 1)], r = H[y * n + Math.min(n - 1, x + 1)];
    const u = H[Math.max(0, y - 1) * n + x], d = H[Math.min(n - 1, y + 1) * n + x];
    let nx = -(r - l) * 0.5 * forca, ny = (d - u) * 0.5 * forca, nz = 1;
    const len = Math.hypot(nx, ny, nz); nx /= len; ny /= len; nz /= len;
    const i = (y * n + x) * 4;
    out[i] = (nx * .5 + .5) * 255; out[i + 1] = (ny * .5 + .5) * 255; out[i + 2] = (nz * .5 + .5) * 255; out[i + 3] = 255;
  }
  return out;
}

function texDados(arr, n) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  c.getContext('2d').putImageData(new ImageData(arr, n, n), 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4;
  return t;
}

/* =====================================================================
   SELO: o logo vira medalha. Relevo, ouro e esmalte saem das cores do próprio logo.
   ===================================================================== */
function mapasDoSelo(img) {
  const n = 512, d = pixels(img, n);
  const H = new Float32Array(n * n), MR = new Uint8ClampedArray(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const r = d[i * 4] / 255, g = d[i * 4 + 1] / 255, b = d[i * 4 + 2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), v = mx, s = mx ? (mx - mn) / mx : 0;
    let h = 0;
    if (mx !== mn) {
      if (mx === r) h = ((g - b) / (mx - mn)) % 6; else if (mx === g) h = (b - r) / (mx - mn) + 2; else h = (r - g) / (mx - mn) + 4;
      h *= 60; if (h < 0) h += 360;
    }
    let alt = .18, rug = .55, met = 0;
    if (h > 28 && h < 62 && s > .42 && v > .42) { alt = .82 + v * .1; rug = .26; met = 1; }       // trigo dourado
    else if (s < .24 && v > .72) { alt = 1; rug = .32; }                                          // letras e pães brancos
    else if ((h < 16 || h > 338) && s > .45 && v > .22) { alt = .5 + v * .06; rug = .3; }         // esmalte vermelho
    else if (v < .2) { alt = .12; rug = .62; }                                                    // fundo grafite
    H[i] = alt;
    MR[i * 4] = 255; MR[i * 4 + 1] = rug * 255; MR[i * 4 + 2] = met * 255; MR[i * 4 + 3] = 255;
  }
  borra(H, n, 2, 2);
  return { normal: texDados(mapaNormal(H, n, 9), n), mr: texDados(MR, n) };
}

function texturaPonto() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function selo(canvas, o) {
  const renderer = criaRenderer(canvas, true);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 60);
  camera.position.set(0, 0, 18);
  ambiente(renderer, scene);

  const grupo = new THREE.Group(); scene.add(grupo);   // posição e tamanho = alvo na página
  const moeda = new THREE.Group(); grupo.add(moeda);   // giro, queda e inclinação

  const mapa = texImg(o.img); const { normal, mr } = mapasDoSelo(o.img);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1, 160), new THREE.MeshPhysicalMaterial({
    map: mapa, normalMap: normal, normalScale: new THREE.Vector2(1, 1), roughnessMap: mr, metalnessMap: mr,
    roughness: 1, metalness: 1, clearcoat: .6, clearcoatRoughness: .16, envMapIntensity: 1.05,
  }));
  face.position.z = .055; moeda.add(face);

  // aro dourado: perfil anti-horário (de baixo, por fora, até em cima), senão as faces viram pra dentro
  const perfil = [[.965, -.055], [1, -.06], [1.03, -.05], [1.045, -.025], [1.049, 0], [1.045, .028], [1.03, .055], [1.005, .069], [.978, .068], [.962, .059]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const aroGeo = new THREE.LatheGeometry(perfil, 180); aroGeo.rotateX(Math.PI / 2);
  const aro = new THREE.Mesh(aroGeo, new THREE.MeshStandardMaterial({ color: 0xc89b45, metalness: 1, roughness: .3, envMapIntensity: 1.2 }));
  moeda.add(aro);
  const costas = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshStandardMaterial({ color: 0x1d1410, roughness: .5, metalness: .2 }));
  costas.rotation.y = Math.PI; costas.position.z = -.055; moeda.add(costas);

  // luz da manhã (esquerda, creme) e luz do forno (direita, laranja): o lado do topo que estiver maior manda
  const dia = new THREE.DirectionalLight(0xfff1dc, 1.6); dia.position.set(-6, 5, 7); scene.add(dia);
  const noite = new THREE.DirectionalLight(0xff7b2e, .8); noite.position.set(7, -4, 5); scene.add(noite);
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x2a1a12, .35));

  // farinha no ar
  const N = movel() ? 420 : 900;
  const pos = new Float32Array(N * 3), rnd = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() * 2 - 1) * 3.4; pos[i * 3 + 1] = (Math.random() * 2 - 1) * 2.2; pos[i * 3 + 2] = (Math.random() * 2 - 1) * 1.6;
    rnd[i * 4] = Math.random(); rnd[i * 4 + 1] = Math.random(); rnd[i * 4 + 2] = Math.random(); rnd[i * 4 + 3] = Math.random();
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('aR', new THREE.BufferAttribute(rnd, 4));
  const pu = {
    uT: { value: 0 }, uBurst: { value: 9 }, uPx: { value: 1 }, uPtr: { value: new THREE.Vector2(99, 99) }, uPtrOn: { value: 0 },
    uMap: { value: texturaPonto() }, uOp: { value: 0 },
  };
  const pts = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: pu, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      attribute vec4 aR; uniform float uT, uBurst, uPx, uPtrOn; uniform vec2 uPtr; varying float vA; varying float vTom;
      void main(){
        vec3 p = position;
        p.y = mod(p.y + 2.2 + uT * (.03 + aR.y * .06), 4.4) - 2.2;          // sobe devagar e volta por baixo
        p.x += sin(uT * (.15 + aR.x * .2) + aR.w * 6.28) * .22;
        p.z += cos(uT * (.12 + aR.z * .15) + aR.x * 6.28) * .15;
        vec2 dir = normalize(p.xy + vec2(.001));
        float b = uBurst; float puf = b * exp(-b * 2.1) * 2.6;               // sopro quando a medalha pousa
        p.xy += dir * puf * (.4 + aR.z * 1.3) * (1. - smoothstep(.8, 3., length(p.xy)) * .5);
        p.z += puf * (aR.w - .3) * .9;
        vec2 dd = p.xy - uPtr; float L = length(dd);
        p.xy += normalize(dd + .0001) * uPtrOn * smoothstep(.9, 0., L) * .45;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float perto = smoothstep(.2, 1.6, p.z);                               // perto da câmera = desfocado
        gl_PointSize = uPx * (.022 + aR.z * .03) * (1. + perto * 2.2) / -mv.z;
        vA = (.55 + aR.w * .4) * (1. - perto * .65) * (1. - smoothstep(1.9, 2.2, abs(p.y)));
        vTom = aR.x;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap; uniform float uOp; varying float vA; varying float vTom;
      void main(){
        float a = texture2D(uMap, gl_PointCoord).a * vA * uOp;
        if (a < .01) discard;
        gl_FragColor = vec4(mix(vec3(.84,.75,.6), vec3(.97,.92,.84), vTom), a);
      }`,
  }));
  grupo.add(pts);

  // estado
  let W = 1, Hh = 1, raf = 0, ativo = true, t0 = performance.now(), ultimo = t0, introT = -1, pousou = false, introPedido = false, jaDesenhou = false;
  const ptr = { x: 0, y: 0, alvoX: 0, alvoY: 0, mexeu: 0 };
  const inc = { x: 0, y: 0, vx: 0, vy: 0 };
  let giro = 0, giroV = 0, emenda = .5;
  const reduzido = !!o.reduzido;
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();

  function layout() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width); Hh = Math.max(1, r.height);
    renderer.setSize(W, Hh, false);
    camera.aspect = W / Hh; camera.updateProjectionMatrix();
    const a = o.alvo();                                             // {x, y, d} em px dentro do canvas
    const upp = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Hh;
    grupo.position.set((a.x - W / 2) * upp, -(a.y - Hh / 2) * upp, 0);
    grupo.scale.setScalar(a.d / 2 * upp);
    pu.uPx.value = Hh * renderer.getPixelRatio() / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * grupo.scale.x;
  }

  function quadro(agora) {
    raf = 0;
    const dt = clamp((agora - ultimo) / 1000, 0, .05); ultimo = agora;
    const t = (agora - t0) / 1000;
    pu.uT.value = t;
    // a entrada só começa depois do 1º quadro desenhado (compilar o shader trava a página no começo)
    if (introPedido && jaDesenhou) { introPedido = false; introT = agora; o.aoComecar && o.aoComecar(); }
    // entrada: cai de lado, gira e assenta balançando como moeda
    let qy = 0, rx = 0, ry = 0, op = 1;
    if (introT >= 0) {
      const ti = (agora - introT) / 1000;
      if (reduzido || o.semQueda) { op = clamp(ti / .5, 0, 1); if (!pousou) { pousou = true; o.aoPousar && o.aoPousar(); } }
      else {
        const e = clamp(ti / .95, 0, 1), eo = 1 - Math.pow(1 - e, 3);
        qy = (1 - eo) * 3.2;
        rx = (1 - eo) * 1.35; ry = Math.pow(1 - e, 2) * Math.PI * 2;
        if (e >= 1) {
          if (!pousou) { pousou = true; pu.uBurst.value = 0; o.aoPousar && o.aoPousar(); }
          const ta = ti - .95; rx += .2 * Math.exp(-ta * 4.2) * Math.sin(ta * 15); ry += .1 * Math.exp(-ta * 3.5) * Math.sin(ta * 11 + 1);
        }
        op = clamp(ti / .25, 0, 1);
      }
    } else op = 0;
    if (pousou || reduzido) pu.uBurst.value += dt;
    // inclina atrás do ponteiro (mola)
    ptr.x = mix(ptr.x, ptr.alvoX, 1 - Math.exp(-dt * 8)); ptr.y = mix(ptr.y, ptr.alvoY, 1 - Math.exp(-dt * 8));
    const kx = reduzido ? 0 : -ptr.y * .26, ky = reduzido ? 0 : ptr.x * .34;
    inc.vx += (kx - inc.x) * 60 * dt; inc.vy += (ky - inc.y) * 60 * dt;
    inc.vx *= Math.exp(-dt * 9); inc.vy *= Math.exp(-dt * 9);
    inc.x += inc.vx * dt; inc.y += inc.vy * dt;
    // giro do toque: impulso que freia e assenta numa volta inteira
    giro += giroV * dt; giroV *= Math.exp(-dt * 2.4);
    if (Math.abs(giroV) < 2) { const alvoG = Math.round(giro / (Math.PI * 2)) * Math.PI * 2; giroV += (alvoG - giro) * 30 * dt; giroV *= Math.exp(-dt * 6); }
    const bob = reduzido ? 0 : Math.sin(t * 1.1) * .03;
    moeda.position.y = qy + bob;
    moeda.rotation.set(rx + inc.x + (reduzido ? 0 : Math.sin(t * .7) * .03), ry + inc.y + giro + (reduzido ? 0 : Math.sin(t * .5) * .05), 0);
    face.material.opacity = op; [face, aro, costas].forEach(m => { m.material.transparent = op < 1; m.material.opacity = op; });
    pu.uOp.value = op;
    // luz: emenda 0 = topo todo de dia, 1 = todo de noite
    dia.intensity = mix(2.2, .7, emenda); noite.intensity = mix(.35, 2.4, emenda);
    ptr.mexeu = Math.max(0, ptr.mexeu - dt);
    pu.uPtrOn.value = mix(pu.uPtrOn.value, ptr.mexeu > 0 ? 1 : 0, 1 - Math.exp(-dt * 5));
    renderer.render(scene, camera); jaDesenhou = true;
    if (ativo) raf = requestAnimationFrame(quadro);
  }

  layout();
  renderer.compile(scene, camera);
  const api = {
    intro() { introPedido = true; },
    ativo(v) { ativo = v; if (v && !raf) { ultimo = performance.now(); raf = requestAnimationFrame(quadro); } },
    layout,
    emenda(v) { emenda = v; },
    ponteiro(cx, cy, comMouse) { // px da janela
      const r = canvas.getBoundingClientRect();
      const a = o.alvo();
      ptr.alvoX = clamp((cx - r.left - a.x) / (r.width / 2), -1, 1);
      ptr.alvoY = clamp((cy - r.top - a.y) / (r.height / 2), -1, 1);
      if (comMouse) {
        // ponteiro em coordenadas do grupo, pra empurrar a farinha
        const upp = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Hh;
        const wx = (cx - r.left - W / 2) * upp, wy = -(cy - r.top - Hh / 2) * upp;
        pu.uPtr.value.set((wx - grupo.position.x) / grupo.scale.x, (wy - grupo.position.y) / grupo.scale.y);
        ptr.mexeu = 1.2;
      }
    },
    acerta(cx, cy) { // o toque caiu na medalha?
      const r = canvas.getBoundingClientRect();
      v2.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v2, camera);
      return ray.intersectObjects([face, aro], false).length > 0;
    },
    girar() { if (!reduzido) { giroV += Math.PI * 2 * 2.3; pu.uBurst.value = 0; } },
    destruir() { ativo = false; cancelAnimationFrame(raf); renderer.dispose(); },
  };
  raf = requestAnimationFrame(quadro);
  return api;
}

/* =====================================================================
   FORNO: farinha na ardósia → sopro → a pizza (foto) aparece → vira 8 fatias com relevo.
   Tudo sai de um progresso p (0 a 1) que a página manda pela rolagem.
   ===================================================================== */
// posição da pizza na foto da mesa (forno-mesa.webp vem da mesma foto; ver ferramentas/preparar_fotos.py)
// posição da pizza na foto da mesa (forno-mesa.webp vem da mesma foto; ver ferramentas/preparar_fotos.py)
const FOTO = { cx: 946 / 2400, cy: 830 / 1600, lado: 702.5 / 2400, prop: 1600 / 2400 };

// ruído em GLSL (valor + fbm), usado na ardósia e no véu de farinha
const RUIDO = /* glsl */`
  float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
  float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a * vn(p); p = p * 2.03 + 17.1; a *= .5; } return v; }
`;

function texturaFarinha() {
  // monte de farinha visto de cima: muitas manchas macias + grão fino. RGB = cor, A = cobertura
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d');
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // o monte não é redondo: 5 lóbulos em volta do centro puxam a borda pra fora
  const lob = [0, 1, 2, 3, 4].map((k) => ({ a: k * 1.26 + rnd() * .7, r: n * (.24 + rnd() * .08) }));
  for (let i = 0; i < 640; i++) {
    let a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * n * .35, x = n / 2 + Math.cos(a) * r, y = n / 2 + Math.sin(a) * r;
    if (i % 3 === 0) { const L = lob[i % 5]; a = rnd() * Math.PI * 2; r = Math.sqrt(rnd()) * n * .13; x = n / 2 + Math.cos(L.a) * L.r + Math.cos(a) * r; y = n / 2 + Math.sin(L.a) * L.r + Math.sin(a) * r; }
    const rr = 22 + rnd() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    const v = 236 + Math.floor(rnd() * 19);
    gr.addColorStop(0, `rgba(${v},${v - 3},${v - 9},.13)`); gr.addColorStop(1, `rgba(${v},${v - 3},${v - 9},0)`);
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (let i = 0; i < 30000; i++) {
    const a = rnd() * Math.PI * 2, r = Math.pow(rnd(), .62) * n * .47, x = n / 2 + Math.cos(a) * r, y = n / 2 + Math.sin(a) * r;
    const v = 190 + Math.floor(rnd() * 65), t = .6 + rnd() * 1.4;
    g.fillStyle = `rgba(${v},${v - 4},${v - 10},${(.12 + rnd() * .55).toFixed(2)})`;
    g.fillRect(x, y, t, t);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function texturaBolha() { // sombra macia
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.55, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function forno(canvas, o) {
  const renderer = criaRenderer(canvas, false);
  renderer.setClearColor(0x0b0807, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, .05, 80);
  ambiente(renderer, scene);
  const MOV = movel();

  const MW = 3, MH = 3 * FOTO.prop;
  const C = new THREE.Vector2((FOTO.cx - .5) * MW, (.5 - FOTO.cy) * MH); // centro da pizza no mundo
  const R = FOTO.lado * MW;                                              // meio lado do quadrado da pizza

  // ardósia em volta: procedural (sem repetição visível), escurece e esquenta à noite
  const ardU = { uLuz: { value: 1 }, uNoite: { value: 0 }, uC: { value: C }, uR: { value: R } };
  const ardosia = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), new THREE.ShaderMaterial({
    uniforms: ardU,
    vertexShader: 'varying vec2 vW; void main(){ vW = (modelMatrix * vec4(position, 1.)).xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: RUIDO + /* glsl */`
      uniform float uLuz, uNoite, uR; uniform vec2 uC; varying vec2 vW;
      void main(){
        vec2 p = vW;
        float n = fbm(p * 1.3);
        vec3 cor = mix(vec3(.06, .055, .052), vec3(.13, .122, .115), n);
        float mancha = smoothstep(.56, .86, fbm(p * 2.2 + 7.3));
        float grao = step(.988, h1(floor(p * 260.))) * fbm(p * 3.1);
        cor += vec3(.62, .6, .56) * (mancha * .16 + grao * .5);
        float d = length(p - uC);
        cor *= uLuz * mix(1., smoothstep(uR * 6., uR * .8, d), .3 + uNoite * .65);
        cor += vec3(.3, .12, .03) * uNoite * smoothstep(uR * 3.2, 0., d) * .45;
        gl_FragColor = vec4(cor, 1.);
      }`,
  }));
  ardosia.position.z = -.002; scene.add(ardosia);

  // foto da mesa (farinha de verdade em volta da pizza), sumindo num círculo
  const bordaC = document.createElement('canvas'); bordaC.width = 256; bordaC.height = 171;
  { // alfa = círculo em volta da pizza × borda que some nos 4 lados (sem retângulo aparecendo)
    const g = bordaC.getContext('2d'), im = g.createImageData(256, 171), cx = FOTO.cx * 256, cy = FOTO.cy * 171;
    for (let y = 0; y < 171; y++) for (let x = 0; x < 256; x++) {
      const rad = 1 - suave(70, 150, Math.hypot(x - cx, y - cy));
      const bx = suave(0, 34, Math.min(x, 255 - x)), by = suave(0, 26, Math.min(y, 170 - y));
      const v = Math.round(rad * bx * by * 255), i = (y * 256 + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); }
  const mesaMat = new THREE.MeshStandardMaterial({ map: texImg(o.mesa), alphaMap: new THREE.CanvasTexture(bordaC), transparent: true, depthWrite: false, roughness: .88, envMapIntensity: .2 });
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), mesaMat); mesa.position.z = .001; scene.add(mesa);

  // pizza: 8 fatias, cada uma uma grade polar com relevo tirado do mapa de altura
  const pizzaTex = texImg(o.pizza);
  const hd = pixels(o.altura, 256);
  const alt = (u, v) => { const x = clamp(Math.round(u * 255), 0, 255), y = clamp(Math.round((1 - v) * 255), 0, 255); return hd[(y * 256 + x) * 4] / 255; };
  const hAltN = new Float32Array(256 * 256); for (let i = 0; i < hAltN.length; i++) hAltN[i] = hd[i * 4] / 255;
  borra(hAltN, 256, 1, 1);
  const normalPizza = texDados(mapaNormal(hAltN, 256, 7), 256);
  const ESP = .022, REL = .05; // espessura da massa e altura do relevo (mundo)
  const topoMat = new THREE.MeshStandardMaterial({ map: pizzaTex, normalMap: normalPizza, normalScale: new THREE.Vector2(.9, .9), roughness: .5, metalness: 0, alphaTest: .5, envMapIntensity: .45, side: THREE.DoubleSide });
  const corteMat = new THREE.MeshStandardMaterial({ map: pizzaTex, vertexColors: true, roughness: .8, alphaTest: .5, side: THREE.DoubleSide });
  // sombra do contorno (fica embaixo: escurece o vão entre as fatias)
  const somC = document.createElement('canvas'); somC.width = somC.height = 256;
  { const g = somC.getContext('2d'); g.filter = 'blur(6px) brightness(0)'; g.drawImage(o.pizza, 6, 6, 244, 244); }
  const fundoPizza = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(somC), transparent: true, depthWrite: false, opacity: .95 }));
  fundoPizza.position.set(C.x, C.y, .0025); scene.add(fundoPizza);
  const bolha = texturaBolha();
  const N_FATIAS = 8, rot0 = .35;
  const fatias = [];
  for (let i = 0; i < N_FATIAS; i++) {
    const a0 = rot0 + i * Math.PI * 2 / N_FATIAS, a1 = a0 + Math.PI * 2 / N_FATIAS, bis = (a0 + a1) / 2;
    const nr = 26, na = 12;
    const P = [], UV = [], I = [];
    for (let ir = 0; ir <= nr; ir++) for (let ia = 0; ia <= na; ia++) {
      const r = R * ir / nr, a = mix(a0, a1, ia / na);
      const x = r * Math.cos(a), y = r * Math.sin(a), u = .5 + x / (2 * R), v = .5 + y / (2 * R);
      P.push(x, y, ESP + alt(u, v) * REL); UV.push(u, v);
    }
    for (let ir = 0; ir < nr; ir++) for (let ia = 0; ia < na; ia++) {
      const k = ir * (na + 1) + ia, k2 = k + na + 1;
      I.push(k, k2, k + 1, k + 1, k2, k2 + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
    g.setIndex(I); g.computeVertexNormals();
    // faces do corte (as duas laterais retas): a cor vem da borda de cima, escurecida pra baixo
    const CP = [], CU = [], CC = [], CI = [];
    [a0, a1].forEach((a, lado) => {
      const base = CP.length / 3;
      for (let ir = 0; ir <= nr; ir++) {
        const r = R * ir / nr, x = r * Math.cos(a), y = r * Math.sin(a), u = .5 + x / (2 * R), v = .5 + y / (2 * R);
        const top = ESP + alt(u, v) * REL;
        CP.push(x, y, top, x, y, 0); CU.push(u, v, u, v);
        CC.push(.95, .9, .82, .72, .55, .34);
      }
      for (let ir = 0; ir < nr; ir++) {
        const k = base + ir * 2;
        if (lado === 0) CI.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); else CI.push(k, k + 2, k + 1, k + 2, k + 3, k + 1);
      }
    });
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute(CP, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(CU, 2));
    cg.setAttribute('color', new THREE.Float32BufferAttribute(CC, 3)); cg.setIndex(CI); cg.computeVertexNormals();
    const fat = new THREE.Group();
    fat.add(new THREE.Mesh(g, topoMat), new THREE.Mesh(cg, corteMat));
    // sombra macia da fatia (bolha alongada no meio da fatia)
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(R * 1.05, R * .62), new THREE.MeshBasicMaterial({ map: bolha, transparent: true, opacity: 0, depthWrite: false }));
    sombra.rotation.z = bis;
    scene.add(sombra);
    fat.position.set(C.x, C.y, .004); scene.add(fat);
    fatias.push({ g: fat, s: sombra, bis });
  }

  // véu de farinha (garante a pizza 100% coberta no começo) que some do centro pra fora
  const veuU = { uD: { value: 0 }, uLuz: { value: 1 }, uMapa: { value: texturaFarinha() } };
  const veu = new THREE.Mesh(new THREE.PlaneGeometry(R * 2.9, R * 2.9), new THREE.ShaderMaterial({
    uniforms: veuU, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: RUIDO + /* glsl */`
      uniform float uD, uLuz; uniform sampler2D uMapa; varying vec2 vUv;
      void main(){
        vec4 f = texture2D(uMapa, vUv);
        float rr = length(vUv - .5) * 2.;
        float n = fbm(vUv * 7.);
        float frente = uD * 1.5 - .3 + (n - .5) * .55;              // o sopro abre do centro pra fora
        float limpo = smoothstep(-.035, .035, frente - rr);
        float a = min(1., f.a * 1.25) * (1. - limpo);
        if (a < .01) discard;
        gl_FragColor = vec4(f.rgb * uLuz, a);
      }`,
  }));
  veu.position.set(C.x, C.y, ESP + REL + .012); scene.add(veu);

  // grãos de farinha (o que voa no sopro)
  const NP = MOV ? 15000 : 30000;
  const pa = new Float32Array(NP * 3), pb = new Float32Array(NP * 4);
  for (let i = 0; i < NP; i++) {
    const dentro = Math.random() < .8;
    const r0 = dentro ? Math.pow(Math.random(), .6) * 1.1 : 1.1 + Math.pow(Math.random(), 1.6) * 1.4;
    pb[i * 4] = Math.random() * Math.PI * 2; pb[i * 4 + 1] = r0; pb[i * 4 + 2] = Math.random(); pb[i * 4 + 3] = Math.random();
  }
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.BufferAttribute(pa, 3)); fg.setAttribute('aA', new THREE.BufferAttribute(pb, 4));
  fg.boundingSphere = new THREE.Sphere(new THREE.Vector3(C.x, C.y, 0), 6);
  const fu = {
    uBlow: { value: 0 }, uT: { value: 0 }, uPx: { value: 1 }, uR: { value: R * .97 }, uC: { value: C }, uLuz: { value: 1 },
    uPtr: { value: new THREE.Vector2(99, 99) }, uPtrOn: { value: 0 }, uTam: { value: MOV ? .026 : .02 }, uMap: { value: texturaPonto() },
  };
  const farinha = new THREE.Points(fg, new THREE.ShaderMaterial({
    uniforms: fu, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      attribute vec4 aA; uniform float uBlow, uT, uPx, uR, uPtrOn, uTam; uniform vec2 uC, uPtr; varying float vA; varying float vTom;
      void main(){
        float ang = aA.x, r0 = aA.y, k = aA.z, k2 = aA.w;
        float s = clamp((uBlow * 1.65 - r0 * .55 - k2 * .22) / .5, 0., 1.);
        float e = 1. - pow(1. - s, 3.);
        float rT = r0 < 1.05 ? (1.1 + k * 1.1) : (r0 + .08 + k * .32);
        float r = mix(r0, rT, e) * uR;
        float a = ang + (k2 - .5) * .7 * e;
        vec3 p = vec3(uC + vec2(cos(a), sin(a)) * r, .08 - r0 * .035);
        p.z = max(.004, p.z * (1. - e)) + sin(3.14159 * s) * (.03 + k * k * .3) * uR;
        float poeira = step(.9, k2);                                    // uns 10% viram pó no ar
        p.z += poeira * e * (.25 + k * .8) * uR + poeira * e * sin(uT * .8 + k * 6.) * .03;
        p.xy += poeira * e * vec2(sin(uT * .3 + k2 * 9.), cos(uT * .25 + k * 7.)) * .06;
        vec2 dd = p.xy - uPtr; float L = length(dd);
        float f = uPtrOn * smoothstep(.34 * uR, 0., L);
        p.xy += normalize(dd + .00001) * f * .24 * uR; p.z += f * .01;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * uTam * (.5 + k * .9) / -mv.z;
        float fora = step(1.05, rT) * e;
        vA = (.85 - fora * .5 - poeira * e * .75) * (r0 > 1.05 ? .35 : 1.);
        vTom = k2;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap; uniform float uLuz; varying float vA; varying float vTom;
      void main(){
        float a = texture2D(uMap, gl_PointCoord).a * vA; if (a < .01) discard;
        gl_FragColor = vec4(mix(vec3(.84,.81,.76), vec3(1.,.98,.95), vTom) * uLuz, a);
      }`,
  }));
  scene.add(farinha);

  // vapor (só quando escurece): sprites somados, sobem e abrem
  const vapC = document.createElement('canvas'); vapC.width = vapC.height = 128;
  { const g = vapC.getContext('2d'); for (let i = 0; i < 9; i++) { const x = 40 + Math.random() * 48, y = 40 + Math.random() * 48, rr = 18 + Math.random() * 26;
      const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } }
  const vapTex = new THREE.CanvasTexture(vapC);
  const vapores = [];
  for (let i = 0; i < 7; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: vapTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe2c4 }));
    const a = Math.random() * Math.PI * 2, r = Math.random() * R * .55;
    sp.userData = { x: C.x + Math.cos(a) * r, y: C.y + Math.sin(a) * r, fase: i / 7, vel: .22 + Math.random() * .12 };
    scene.add(sp); vapores.push(sp);
  }

  // luzes: manhã (branca, de cima) → fim de tarde (laranja, rasante, mostra o relevo)
  const hemi = new THREE.HemisphereLight(0xfff8ee, 0x1a120c, 1.1); scene.add(hemi);
  const sol = new THREE.DirectionalLight(0xfff4e6, 1.6); scene.add(sol); scene.add(sol.target);
  const luzForno = new THREE.SpotLight(0xff9a4a, 0, 12, .62, .65, 1.1); scene.add(luzForno); scene.add(luzForno.target);
  sol.target.position.set(C.x, C.y, 0); luzForno.target.position.set(C.x, C.y, 0);

  // câmera
  let W = 1, Hh = 1, p = 0, pSuave = 0, raf = 0, ativo = false, ultimo = performance.now(), t0 = ultimo;
  const centro = { x: .5, y: .5 };
  const ptrM = { mexeu: 0 };
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
  let dist0 = 4;

  function layout() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width); Hh = Math.max(1, r.height);
    renderer.setSize(W, Hh, false);
    camera.aspect = W / Hh;
    const c = o.centro ? o.centro() : { x: .5, y: .5, frac: .62 };
    centro.x = c.x; centro.y = c.y;
    // distância pra pizza (2R) ocupar uma fração do menor lado da tela
    const vfov = THREE.MathUtils.degToRad(camera.fov), hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const ang = Math.min(vfov, hfov);
    dist0 = (2 * R / (c.frac || .62)) / (2 * Math.tan(ang / 2));
    camera.setViewOffset(W, Hh, (.5 - centro.x) * W, (.5 - centro.y) * Hh, W, Hh);
    camera.updateProjectionMatrix();
    fu.uPx.value = Hh * renderer.getPixelRatio() / (2 * Math.tan(vfov / 2));
  }

  const tmpV = new THREE.Vector3(), eixo = new THREE.Vector3();
  function poseCamera(q) {
    // fases: farinha (0–.14), sopro (.14–.5), corte e inclinação (.5–.82), uma fatia sai (.82–1)
    const recua = suave(.1, .5, q), inclina = suave(.5, .8, q), fim = suave(.82, 1, q);
    const theta = inclina * (MOV ? .78 : .9) - fim * .08;           // 0 = de cima
    const d = dist0 * (1.02 + recua * .1 - inclina * .12 - fim * .06);
    const az = -.2 * recua + inclina * .28;                          // gira devagar em volta
    tmpV.set(Math.sin(az) * Math.sin(theta), -Math.cos(az) * Math.sin(theta), Math.cos(theta)).multiplyScalar(d);
    camera.position.set(C.x + tmpV.x, C.y + tmpV.y, tmpV.z);
    camera.up.set(Math.sin(-az * .6), Math.cos(-az * .6), 0);
    camera.lookAt(C.x, C.y + inclina * .05, 0);
  }

  function quadro(agora) {
    raf = 0;
    const dt = clamp((agora - ultimo) / 1000, 0, .05), dtR = clamp((agora - ultimo) / 1000, 0, .25); ultimo = agora;
    const t = (agora - t0) / 1000;
    pSuave = o.reduzido ? p : mix(pSuave, p, 1 - Math.exp(-dtR * 7));
    const q = pSuave;
    poseCamera(q);
    const sopro = suave(.12, .52, q), corte = suave(.5, .78, q), fim = suave(.82, 1, q), noite = suave(.3, .85, q);
    fu.uBlow.value = sopro; fu.uT.value = t; veuU.uD.value = suave(.1, .44, q);
    veu.visible = veuU.uD.value < .99;
    // luz: dia → noite
    fu.uLuz.value = mix(1, .6, noite); veuU.uLuz.value = mix(1, .8, noite);
    ardU.uLuz.value = mix(1, .55, noite); ardU.uNoite.value = noite;
    hemi.intensity = mix(1.05, .16, noite); hemi.color.setRGB(1, mix(.97, .82, noite), mix(.93, .66, noite));
    sol.intensity = mix(1.6, .12, noite); sol.position.set(C.x - 1.5, C.y + 2.5, 4);
    luzForno.intensity = mix(0, 34, noite);
    const ang = mix(-.6, .7, noite) + Math.sin(t * .4) * .08;
    luzForno.position.set(C.x + Math.cos(ang) * 2.2, C.y - Math.sin(ang) * 1.3 - 1, 1.5 + (1 - corte) * .6);
    mesaMat.color.setScalar(mix(.72, .3, noite));
    // fatias: abrem pra fora, sobem e uma vem pra frente no fim
    const escolhida = 6; // a fatia de baixo (mais perto da câmera inclinada)
    fatias.forEach((f, i) => {
      const abre = corte * (1 - fim * .55), dx = Math.cos(f.bis), dy = Math.sin(f.bis);
      let off = abre * R * .085, sobe = abre * .03, tilt = abre * .05;
      if (i === escolhida) { off += fim * R * .42; sobe += fim * .16; tilt += fim * .32; }
      f.g.position.set(C.x + dx * off, C.y + dy * off, .004 + sobe);
      f.g.rotation.set(0, 0, 0);
      f.g.rotateOnAxis(eixo.set(-dy, dx, 0).normalize(), -tilt);
      const rc = R * .52 + off;
      f.s.position.set(C.x + dx * rc + sobe * .5, C.y + dy * rc - sobe * .7, .003);
      f.s.scale.setScalar(1 + sobe * 3);
      f.s.material.opacity = clamp(sobe * 9, 0, .75) * (1 - sobe * 1.6);
    });
    // vapor
    vapores.forEach((s) => {
      const u = s.userData, ph = (t * u.vel + u.fase) % 1;
      s.position.set(u.x + Math.sin(t * .7 + u.fase * 9) * .04, u.y + ph * .05, .06 + ph * R * 1.3);
      s.scale.setScalar(R * (.35 + ph * .9));
      s.material.opacity = Math.sin(ph * Math.PI) * .22 * suave(.42, .7, q) * (o.reduzido ? 0 : 1);
    });
    ptrM.mexeu = Math.max(0, ptrM.mexeu - dt);
    fu.uPtrOn.value = mix(fu.uPtrOn.value, ptrM.mexeu > 0 ? 1 : 0, 1 - Math.exp(-dt * 6));
    renderer.render(scene, camera);
    if (ativo) raf = requestAnimationFrame(quadro);
  }

  layout();
  return {
    set(v) { p = clamp(v, 0, 1); },
    ativo(v) { ativo = v; if (v && !raf) { ultimo = performance.now(); raf = requestAnimationFrame(quadro); } },
    layout,
    ponteiro(cx, cy) {
      const r = canvas.getBoundingClientRect();
      v2.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v2, camera);
      if (ray.ray.intersectPlane(plano, hit)) { fu.uPtr.value.set(hit.x, hit.y); ptrM.mexeu = 1; }
    },
    quadroUnico() { ultimo = performance.now(); quadro(ultimo); },
    destruir() { ativo = false; cancelAnimationFrame(raf); renderer.dispose(); },
  };
}

window.Oliveira3D = { selo, forno, ok: true };
