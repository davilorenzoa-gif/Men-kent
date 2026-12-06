// PORTA ABERTA · filme de marca da GuDev (06/12/2026).
// Uma maquete de cidade (1:87) com um sistema digital vivo dentro dela, num plano-sequência só.
// window.seek(t) monta o quadro do segundo t (com subquadros = desfoque de movimento de obturador 180°).
// ?w=1920&h=1080 (master 16:9) ou ?w=1080&h=1920 (9:16, mesma cena, enquadramento próprio).
// Tempo do filme = tempo da música + 3,0 s (a música entra depois do clique e da primeira janela).
// Grade: "Borderline" a 97,9 bpm → tempo = 0,6123 s; tempo n da música cai em 3,109 + 0,6123·n do filme.
import * as THREE from 'three';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import { buildCity, ZF, TRACK_Z } from './lib/city.js';
import { makeWindows } from './lib/windows.js';
import { makeTwin } from './lib/twin.js';
import { makePost } from './lib/post.js';
import { makeDemo3D } from './lib/demo3d.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1920), H = +(Q.get('h') || 1080), ASP = W / H, VERT = ASP < 1;
const SC = Math.min(W, H) / 1080;

// ---------------------------------------------------------------- tempo
const O = 3.0, BP = .61233;
const B = n => O + .109 + BP * n;                    // tempo n da música, no relógio do filme
const DB = k => B(1 + 4 * k);                         // cabeça do compasso k
const T = {
  click1: B(-3), click2: B(-1), song: O,
  lamp10: DB(2), andDoor: DB(2) + BP, car1: DB(2) + 2 * BP, lampM10: DB(2) + 2 * BP, lampM30: DB(3) + 3 * BP,
  push: DB(3) + 4 * BP, border: DB(4) + BP, fly: DB(5), win3: [DB(5) + BP, DB(5) + 2 * BP, DB(5) + 3 * BP],
  peDoor: DB(6), kaShut: DB(6) + 2 * BP, anStrip: DB(7), car2: DB(7) + BP, lampPing: [DB(7) + 2 * BP, DB(7) + 3 * BP],
  time: DB(8), lapse: DB(8) + BP, dawn: DB(9), train: DB(10), trainHit: DB(11), trainOut: DB(11) + 2 * BP,
  demo: [DB(12), DB(14), DB(16)], songEnd: DB(18), legs: [[36.3, 39.0], [41.3, 43.85]],   // demonstrações: um celular, três lojas, 2 compassos cada (música inteira)
  fade: DB(18) + .2, shaft: DB(18) + 1.0, sub: DB(18) + 3.6, sign: DB(18) + 4.9, door: DB(18) + 6.2, end: DB(18) + 7.5,
};
// o que o dedo faz em cada site (os mesmos tempos do capturar-demos.js) e o que a maquete faz junto
const ACT = {
  pecai: [2, 3, 4, 5].map(n => T.demo[0] + n * BP),        // toques: açaí 10 L, açaí 10 L, cupuaçu 10 L, açaí 2 L → caixa no palete
  katraka: [2, 3.5, 5].map(n => T.demo[1] + n * BP),       // interruptor: lanterna, farol baixo, farol alto → o Fusca da porta acende
  andrade: [2, 3, 4, 5].map(n => T.demo[2] + n * BP),      // corte, dobra, armação, entrega → vergalhão vira armação na calçada
};
window.T = T; window.DUR = T.end;

// ---------------------------------------------------------------- util
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eo = t => 1 - Math.pow(1 - t, 3);
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const pulse = (t, t0, k = 2.5) => t < t0 ? 0 : Math.exp(-(t - t0) * k);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (h) => new THREE.Color(h);

// ---------------------------------------------------------------- render base
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, ASP, .08, 3000);

const exr = new EXRLoader();
const loadEXR = (u) => new Promise(r => exr.load(u, t => { t.mapping = THREE.EquirectangularReflectionMapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; r(t); }));
const pmrem = new THREE.PMREMGenerator(renderer);

// ---------------------------------------------------------------- câmera (um plano só: Hermite com tangentes de Catmull-Rom)
// t, posição, alvo, fov vertical (do 16:9), f-stop. f: foco fixo (cm) opcional.
// demonstrações (depois do trem): câmera de cada loja (chega em a, empurra devagar até b) e onde o celular
// fica em pé na rua, virado pra ela. H e V têm composição própria (no V o celular fica embaixo, a loja em cima).
const CAMD = {
  pe: { a: [-31.6, 5.4, -5.0], qa: [-35.4, 2.85, 4.6], b: [-32.1, 5.0, -4.1], qb: [-35.5, 2.75, 4.6], fp: [-36.2, 1.8, 3.6],
        va: [-34.6, 9.0, 0.0], vqa: [-33.9, -1.0, 6.0], vb: [-34.9, 8.6, .5], vqb: [-34.0, -.9, 6.0], vfp: [-34.5, 2.1, 1.75] },
  ka: { a: [-14.6, 5.4, -5.0], qa: [-19.2, 2.6, 4.6], b: [-15.1, 5.0, -4.1], qb: [-19.3, 2.5, 4.6], fp: [-19.8, 1.6, 3.6],
        va: [-16.4, 11.5, -2.0], vqa: [-16.6, .5, 6.0], vb: [-16.7, 11.0, -1.5], vqb: [-16.7, .6, 6.0], vfp: [-16.2, 2.1, .9] },
  an: { a: [7.8, 5.8, -5.2], qa: [2.8, 3.45, 4.6], b: [7.3, 5.4, -4.3], qb: [2.7, 3.3, 4.6], fp: [2.6, 1.8, 3.8],
        va: [5.2, 11.0, -2.0], vqa: [4.8, 1.5, 6.0], vb: [4.9, 10.5, -1.5], vqb: [4.7, 1.6, 6.0], vfp: [5.1, 2.1, 1.8] },
};
const STH = { pecai: [-38.4, 2.2, CAMD.pe.a, .1], katraka: [-23.6, 2.2, CAMD.ka.a, .1], andrade: [-1.8, 2.2, CAMD.an.a, .1] };
const STV = { pecai: [-34.5, .35, CAMD.pe.va, .5], katraka: [-16.2, -.5, CAMD.ka.va, .5], andrade: [5.1, .5, CAMD.an.va, .45] };
const dk = (t, c, k) => ({ t, p: c[k], q: c['q' + k], fov: 44, N: 9, vN: 26, fp: c.fp, vp: c['v' + k], vq: c['vq' + k], vfp: c.vfp, ease: 1 });

// revisão de fotografia (06/12/2026): nenhum trecho passa de ~45°/s de movimento percebido; a câmera desacelera
// perto do assunto (tk), o recuo do relógio e a saída do trem viraram gruas contínuas, as viagens entre lojas sobem em arco
const glideMid = (t, A, B, up, back) => {
  const m = (a, b, dy, dz) => a.map((v, j) => (v + b[j]) / 2 + (j === 1 ? dy : j === 2 ? dz : 0));
  return { t, p: m(A.b, B.a, up, -back), q: m(A.qb, B.qa, up * .4, 0), fov: 44, N: 9, vN: 26, fp: m(A.fp, B.fp, 0, 0),
    vp: m(A.vb, B.va, up * .6, 0), vq: m(A.vqb, B.vqa, 0, 0), vfp: m(A.vfp, B.vfp, 0, 0) };
};
const KEYS = [
  { t: 0.0, p: [24.02, 6.16, 3.45], q: [24.0, 6.1, 8.4], fov: 25, N: 5.6 },
  { t: 2.9, p: [24.05, 6.2, 2.75], q: [24.0, 6.1, 8.4], fov: 25, N: 5.6 },
  { t: 4.9, p: [25.0, 7.4, -9], q: [24.0, 5.6, 8.2], fov: 28, N: 5.6, tk: .6 },
  // a maquete em cima da mesa (base, régua): a câmera "respira" no ponto mais longe e mergulha na rua numa curva só,
  // já virando pra ela no recuo (o giro se espalha) e chegando devagar (tk)
  { t: 7.35, p: [56, 14, -80], q: [24, 1.5, -10], vq: [24, 12, -10], fov: 32, N: 6.2, fp: [24, 1, -6], tk: .7 },   // revisão: recuo até a mesa (borda da base, régua e plaqueta = é uma maquete)
  { t: 10.0, p: [22, 6.5, -1.2], q: [-20, 3.0, 5.5], fov: 24, N: 11, fp: [2, 3, 7], tk: .45 },
  { t: 12.1, p: [-5, 5.6, -1.4], q: [-36, 2.6, 6.5], fov: 24, N: 11, fp: [-18, 3, 7] },
  // vitrine: a câmera já vem virando pra ela (o giro se espalha em 3 s), encosta, assenta e só então recua
  { t: 13.9, p: [-27.5, 3.8, -1.0], q: [-35.4, 2.0, 9.6], fov: 26, N: 6.2 },
  { t: 15.3, p: [-35.2, 1.98, 2.5], q: [-35.5, 1.95, 8.4], fov: 26, N: 6.7, tk: .5 },
  { t: 15.95, p: [-35.25, 1.98, 1.9], q: [-35.5, 1.95, 8.4], fov: 26, N: 6.7, ease: 1 },
  { t: 17.5, p: [-33.5, 4.4, -8.0], q: [-28, 3.8, 8], fov: 32, N: 6.2 },
  { t: 18.8, p: [-24, 8.6, -23], q: [-22, 4.6, 8], fov: 32, N: 6.7 },
  { t: 19.9, p: [-15, 8.2, -22], q: [-14, 4.4, 8], fov: 32, N: 6.7 },
  { t: 21.2, p: [2, 8.4, -22], q: [3, 4.6, 8], fov: 32, N: 6.7 },
  // a fita de LED da Andrade corre pra direita e a câmera segue a luz até a torre do relógio
  { t: 22.5, p: [27, 14.5, -14], q: [34, 17, 8], fov: 31, N: 5.6 },
  { t: 23.55, p: [36.9, 19.6, -1.8], q: [37, 20.1, 10], fov: 30, N: 5.6 },
  { t: 24.3, p: [37.02, 19.95, .6], q: [37, 20.1, 10], fov: 30, N: 5.6, tk: .5 },
  // o tempo dispara: grua que sai do mostrador subindo e já inclinando pra cidade (sem giro brusco)
  { t: 25.6, p: [36.2, 23.0, -10.5], q: [31.5, 16.5, 10], fov: 31, N: 6.2 },
  { t: 26.9, p: [30, 36, -34], q: [8, 6, 10], fov: 31, N: 6.7 },
  { t: 28.4, p: [2, 22, -46], q: [-6, 4, 8], fov: 31, N: 6.2 },
  { t: 29.9, p: [-8, 2.3, -36], q: [-5, 4.4, 8], fov: 26, N: 5.6, ease: 1 },
  // o trem passa e a câmera desliza junto do último vagão; quando ele sai, ela sobe por cima do muro até a Péçaí
  { t: 31.5, p: [-19, 8.5, -29], q: [-14, 4.5, 8], fov: 27, N: 5.6, tk: .8 },   // revisão: sobe por cima do ipê roxo (antes atravessava a copa)
  { t: 32.8, p: [-36, 7.4, -15.5], q: [-34, 2.6, 7], fov: 32, N: 6.7, fp: [-34, 2.5, 6] },
  dk(34.1, CAMD.pe, 'a'),
  dk(T.legs[0][0], CAMD.pe, 'b'),
  glideMid((T.legs[0][0] + T.legs[0][1]) / 2, CAMD.pe, CAMD.ka, 2.5, .6),
  dk(T.legs[0][1], CAMD.ka, 'a'),
  dk(T.legs[1][0], CAMD.ka, 'b'),
  glideMid((T.legs[1][0] + T.legs[1][1]) / 2, CAMD.ka, CAMD.an, 2.5, .6),
  dk(T.legs[1][1], CAMD.an, 'a'),
  { ...dk(46.4, CAMD.an, 'b'), ease: 0, tk: .15 },
  // recuo final: uma grua só, de volta à maquete inteira (rima com a abertura), e desce pro letreiro com céu limpo atrás
  { t: 49.3, vp: [7, 22, -50], p: [9, 16, -60], q: [7, 3, 4], fov: 30, N: 5.6, fp: [6, 4, 6] },
  { t: 52.1, p: [14.6, 5.0, -44], q: [16.5, 14.5, 8], fov: 34, N: 6.7, fp: [20, 6, 8] },
  { t: 55.4, p: [15.2, 4.5, -40], q: [16.6, 14.8, 8], fov: 34, N: 6.7, fp: [20, 6, 8] },
];
function herm(t, get) {
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
  const k0 = KEYS[Math.max(0, i - 1)], k1 = KEYS[i], k2 = KEYS[i + 1], k3 = KEYS[Math.min(KEYS.length - 1, i + 2)];
  const u = clamp((t - k1.t) / (k2.t - k1.t)), h = k2.t - k1.t;
  const v1 = get(k1), v2 = get(k2), v0 = get(k0), v3 = get(k3);
  const m1 = v1.map((_, j) => k0 === k1 || k1.ease ? 0 : (v2[j] - v0[j]) / (k2.t - k0.t) * h * (k1.tk ?? 1));
  const m2 = v2.map((_, j) => k3 === k2 || k2.ease ? 0 : (v3[j] - v1[j]) / (k3.t - k1.t) * h * (k2.tk ?? 1));
  const u2 = u * u, u3 = u2 * u;
  return v1.map((_, j) => (2 * u3 - 3 * u2 + 1) * v1[j] + (u3 - 2 * u2 + u) * m1[j] + (-2 * u3 + 3 * u2) * v2[j] + (u3 - u2) * m2[j]);
}
function camAt(t) {
  const p = herm(t, k => (VERT && k.vp) || k.p); p[1] = Math.max(p[1], 1.1); const _q0 = 0, q = herm(t, k => (VERT && k.vq) || k.q), [fov, N] = herm(t, k => [k.fov, (VERT && k.vN) || k.N]);
  // foco: distância até o alvo, ou fixo quando a chave pede (trem passa desfocado na frente)
  // foquista: o assunto anda entre os alvos das chaves sem passar do ponto; foco = profundidade dele no eixo da lente
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
  const uu = eio(clamp((t - KEYS[i].t) / (KEYS[i + 1].t - KEYS[i].t)));
  const fa = (VERT && KEYS[i].vfp) || KEYS[i].fp || (VERT && KEYS[i].vq) || KEYS[i].q, fb = (VERT && KEYS[i + 1].vfp) || KEYS[i + 1].fp || (VERT && KEYS[i + 1].vq) || KEYS[i + 1].q;
  const fpos = [0, 1, 2].map(j => lerp(fa[j], fb[j], uu));
  const dir = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], dl = Math.hypot(...dir);
  let focus = Math.max(.5, ((fpos[0] - p[0]) * dir[0] + (fpos[1] - p[1]) * dir[1] + (fpos[2] - p[2]) * dir[2]) / dl);
  // o trem: foco puxa pro trem quando ele cruza e volta pra rua quando ele sai (rack focus)
  const dTrain = Math.abs(p[2] - TRACK_Z) - 1.6, rk = sm(T.trainHit - 1.0, T.trainHit - .35, t) * (1 - sm(T.trainOut - .1, T.trainOut + .55, t));
  focus = lerp(focus, dTrain, rk);
  return { p: V(...p), q: V(...q), fov, N, focus };
}
function placeCamera(t) {
  const c = camAt(t);
  camera.position.copy(c.p); camera.lookAt(c.q);
  // respiro de câmera física (micro-oscilação de dolly)
  camera.position.x += Math.sin(t * .9) * .015 * (1 + c.p.distanceTo(c.q) * .02); camera.position.y += Math.sin(t * 1.3 + 1) * .01;
  let vfov = c.fov;
  if (VERT) { const h16 = 2 * Math.atan(Math.tan(vfov * Math.PI / 360) * 16 / 9); vfov = 2 * Math.atan(Math.tan(h16 / 2) * .6 / ASP) * 180 / Math.PI; }
  camera.fov = vfov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  // lente fina: raio do círculo de confusão em px (referência 1080)
  const f = Math.min(1.2 / Math.tan(c.fov * Math.PI / 360), c.focus * .45), zf = c.focus;
  post.lens.uFocus.value = zf; post.lens.uK.value = Q.get('nodof') ? 0 : .5 * f * f / (c.N * (zf - f)) / 2.4 * 1080 * SC;
  if (Q.get('dbg')) console.log('lens', zf.toFixed(2), f.toFixed(2), post.lens.uK.value.toFixed(1));
  return c;
}

// ---------------------------------------------------------------- cena
let city, wins, twin, post, envN, envD, lights = {}, mats = {}, demo3d = null;
const winState = [];
async function init() {
  await document.fonts.ready;
  const [eN, eD, eC] = await Promise.all([loadEXR('assets/hdri/night.exr'), loadEXR('assets/hdri/dawn.exr'), loadEXR('assets/hdri/city.exr')]);
  envN = pmrem.fromEquirectangular(eC).texture; envD = pmrem.fromEquirectangular(eD).texture;
  city = buildCity(scene);
  wins = makeWindows(city.windows, eN); scene.add(wins);
  mats.winEnvN = eC; mats.winEnvD = eD;
  // vitrine da Péçaí (onde nasce o desenho)
  const pd = city.windows[city.nodes.pecaiDisplay];
  twin = makeTwin(scene, city.twin, W, H, { cx: pd.c.x, cy: pd.c.y, w: pd.w, h: pd.h, z: ZF + .3 });
  // nós de conexão
  twin.node('pecai', V(-30.25, 3.55, ZF - .45)); twin.node('katraka', V(-18.6, 5.95, ZF - .7)); twin.node('andrade', V(5, 8.15, ZF - .45));
  twin.node('lamp-30', V(-30, 9.4, -3.5)); twin.node('lamp-10', V(-10, 9.4, -3.5)); twin.node('lamp10', V(10, 9.4, -3.5)); twin.node('lamp30', V(30, 9.4, -3.5));
  twin.node('car', V(0, 2.2, 2.2)); twin.node('loja', V(24, 3.6, ZF - .45));
  // luzes
  lights.hemi = new THREE.HemisphereLight(0x20304e, 0x07080a, 0); scene.add(lights.hemi);
  const d = new THREE.DirectionalLight(0xffffff, 0); d.castShadow = true; d.shadow.mapSize.set(4096, 4096);
  Object.assign(d.shadow.camera, { left: -82, right: 82, top: 70, bottom: -70, near: 1, far: 420 }); d.shadow.bias = -.0004; d.shadow.normalBias = .03; d.shadow.radius = 3;
  scene.add(d); scene.add(d.target); lights.dir = d;
  lights.pts = [];
  const ptPos = [[24, 6.2, 6.6], [-30, 9.25, -3.5], [-10, 9.25, -3.5], [10, 9.25, -3.5], [30, 9.25, -3.5], [-18.6, 2.6, 6.2], [-34, 1.9, 6.6], [24, 2.0, 6.6]];
  ptPos.forEach(p => { const l = new THREE.PointLight(0xffb070, 0, 0, 2); l.position.set(...p); scene.add(l); lights.pts.push(l); });
  const desk = new THREE.SpotLight(0xffd2a0, 0, 0, .55, .9, 2); desk.position.set(95, 55, -95); desk.target.position.set(18, -3, -32); desk.castShadow = true; desk.shadow.mapSize.set(1024, 1024); desk.shadow.bias = -.0005;
  scene.add(desk); scene.add(desk.target); lights.desk = desk;
  // revisão: luminária da bancada, baixa e quente, só na mesa e na borda da base (a mesa precisa existir no recuo)
  const tbl = new THREE.SpotLight(0xffd9b0, 0, 0, .62, 1, 2); tbl.position.set(30, 26, -72); tbl.target.position.set(28, -5, -36); scene.add(tbl); scene.add(tbl.target); lights.tbl = tbl;
  post = makePost(renderer, W, H);
  // texto do letreiro (máscara + brilho), na fonte da assinatura
  makeTitle();
  // estado das janelas: hora de acender de cada uma (noite), sorteio estável
  city.windows.forEach((w, i) => {
    let on = 99, tag = w.tag || '';
    if (w.back) { // fundo: acende em grupos nos tempos do trecho 2 (bokeh que aparece no tempo da música)
      const beat = Math.round(clamp((14 - w.c.x) / 40) * 6);
      on = hash(i) < .55 ? T.lamp10 + BP * (1 + beat) + (hash(i + 3) < .5 ? 0 : BP * .5) : (hash(i + 7) < .5 ? T.fly + BP * Math.floor(hash(i + 9) * 8) : 99);
    } else if (['st1', 'st2', 'st3', 'st4'].includes(tag)) on = T.win3[['st1', 'st2', 'st3', 'st4'].indexOf(tag) % 3] + (tag === 'st4' ? BP * 4 : 0);
    else if (['st5', 'st6'].includes(tag)) on = DB(3) + BP * (tag === 'st5' ? 1 : 2);
    else if (tag === 'first') on = T.click1;
    else if (tag === 'pecaiDisplay') on = T.lampM30 - BP;
    else if (tag === 'pecaiDoor') on = T.peDoor;
    else if (tag === 'garage') on = T.kaShut + .15;
    else if (tag === 'andradeBay') on = T.anStrip + .2;
    else if (tag.startsWith('loja')) on = tag === 'lojaDoor' ? T.door : tag.startsWith('lojaVit') ? T.door + .25 : T.fly + BP * 2;
    else if (tag === 'bar') on = T.fly + BP * 2;
    else if (tag === 'door') on = hash(i) < .5 ? T.fly + BP * Math.floor(hash(i + 2) * 6) : 99;
    else on = hash(i) < .6 ? T.fly + BP * Math.floor(hash(i + 5) * 9) : 99;
    winState.push({ on, off: hash(i + 11) < .8 ? T.dawn + 1 + hash(i + 13) * 4 : 99, dawnLit: hash(i + 17) < .12 ? .35 : 0 });
  });
  // cards dos sites (HTML por cima, ancorados nos nós)
  buildCards();
  await buildPhone();
  // demonstrações em 3D: o celular fica em pé na rua, virado pra câmera da loja
  const face = (x, z, c, tilt) => ({ x, z, yaw: Math.atan2(c[0] - x, c[2] - z), tilt });
  demo3d = await makeDemo3D({ scene, pmrem, loadEXR, T, BP, VERT, DEMO, radial: city.tex.radial, camera,
    stationsH: [face(...STH.pecai), face(...STH.katraka), face(...STH.andrade)], stationsV: [face(...STV.pecai), face(...STV.katraka), face(...STV.andrade)],
    fuscaYaw: +(Q.get('fy') ?? 3.6), fuscaFront: +(Q.get('ff') ?? -1) });
  window.EVENTS = events();
}

// ---------------------------------------------------------------- letreiro de feixes
let titleTex, glowTex, titleBox;
function makeTitle() {
  const tw = Math.round((VERT ? .88 : .48) * W), th = Math.round(tw * .16);
  const c = document.createElement('canvas'); c.width = tw; c.height = th; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, tw, th); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  let size = th * .78; x.font = `400 ${size}px IT`; x.letterSpacing = (size * .2) + 'px';
  while (x.measureText('PORTA ABERTA').width > tw * .97) { size -= 2; x.font = `400 ${size}px IT`; x.letterSpacing = (size * .2) + 'px'; }
  x.fillText('PORTA ABERTA', tw / 2 + size * .1, th * .54);
  titleTex = new THREE.CanvasTexture(c); titleTex.minFilter = THREE.LinearFilter;
  const g = document.createElement('canvas'); g.width = tw; g.height = th; const y = g.getContext('2d');
  y.fillStyle = '#000'; y.fillRect(0, 0, tw, th); y.filter = `blur(${th * .12}px)`; y.drawImage(c, 0, 0);
  glowTex = new THREE.CanvasTexture(g); glowTex.minFilter = THREE.LinearFilter;
  const cx = .5, cy = VERT ? .8 : .79;
  titleBox = new THREE.Vector4(cx - tw / W / 2, cy - th / H / 2, tw / W, th / H);
}

// ---------------------------------------------------------------- cards
const ov = document.getElementById('ov');
const svg = document.getElementById('lines');
const cards = {};
function buildCards() {
  const data = [
    ['pecai', 'pecai.jpg', 'Péçaí', 'AÇAÍ NO ATACADO · GUARULHOS', 'Monte o pedido. Ele chega pronto no WhatsApp.', T.peDoor],
    ['katraka', 'katraka.jpg', 'Katraka', 'VW A AR · TATUAPÉ', 'Orçamento direto no WhatsApp.', T.kaShut],
    ['andrade', 'andrade.jpg', 'Andrade Ferro e Aço', 'JARDIM HELENA · ZONA LESTE', 'Do vergalhão à armação pronta.', T.anStrip],
  ];
  for (const [id, img, name, meta, line, t0] of data) {
    const el = document.createElement('div'); el.className = 'card';
    el.innerHTML = `<img src="assets/sites/${img}"><div class="tx"><div class="meta">${meta}</div><div class="nm">${name}</div><div class="ln">${line}</div><div class="url"><i></i>feito pela GuDev</div></div>`;
    ov.appendChild(el);
    const pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); pl.setAttribute('class', 'lead'); svg.appendChild(pl);
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 3.2 * SC); dot.setAttribute('class', 'dot'); svg.appendChild(dot);
    cards[id] = { el, pl, dot, t0 };
  }
  const fin = document.createElement('div'); fin.id = 'fin';
  fin.innerHTML = `<div class="sub">Uma cidade. Mil histórias. Infinitas conexões.</div><div class="sig"><img src="assets/logo.png"><span>sites que vendem · @gudev.ofc</span></div>`;
  ov.appendChild(fin);
}
// ---------------------------------------------------------------- celular das demonstrações
const DEMO = [
  { id: 'pecai', name: 'Péçaí', meta: 'AÇAÍ NO ATACADO · GUARULHOS', line: 'Monte o pedido. Ele chega pronto no WhatsApp.' },
  { id: 'katraka', name: 'Katraka', meta: 'VW A AR · TATUAPÉ', line: 'Orçamento direto no WhatsApp.' },
  { id: 'andrade', name: 'Andrade Ferro e Aço', meta: 'JARDIM HELENA · ZONA LESTE', line: 'Do vergalhão à armação pronta.' },
];
let PH = null;
async function buildPhone() {
  const scrH = Math.round((VERT ? .47 : .735) * H), scrW = Math.round(scrH * 390 / 844), bz = Math.round(11 * SC);
  const el = document.createElement('div'); el.id = 'phone';
  el.innerHTML = `<div class="bz"><canvas width="${scrW}" height="${scrH}" style="width:${scrW}px;height:${scrH}px"></canvas><div class="isl"></div><div class="gl"></div><div class="btn"></div></div>`;
  ov.appendChild(el);
  const lab = document.createElement('div'); lab.id = 'plab';
  lab.innerHTML = DEMO.map(d => `<div class="it"><div class="meta">${d.meta}</div><div class="nm">${d.name}</div><div class="ln">${d.line}</div><div class="url"><i></i>feito pela GuDev</div></div>`).join('');
  ov.appendChild(lab);
  const pw = scrW + 2 * bz, ph = scrH + 2 * bz;
  const left = VERT ? W - Math.round(58 * SC) - pw : W - Math.round(150 * SC) - pw, top = VERT ? H - Math.round(150 * SC) - ph : Math.round((H - ph) / 2);
  const lw = Math.round((VERT ? 460 : 440) * SC);
  lab.style.width = lw + 'px';
  for (const d of DEMO) {
    d.meta2 = await (await fetch(`assets/demo/${d.id}/meta.json`)).json();
    d.img = await Promise.all(Array.from({ length: d.meta2.n }, (_, i) => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = `assets/demo/${d.id}/${String(i).padStart(3, '0')}.jpg`; })));
  }
  PH = { el, cv: el.querySelector('canvas'), x: el.querySelector('canvas').getContext('2d'), lab, items: [...lab.children], scrW, scrH, pw, ph, left, top, lw };
}
function frameOf(d, t) { const m = d.meta2, i = Math.max(0, Math.min(m.n - 1, Math.round((t - m.t0) * m.fps))); return d.img[i]; }
function updatePhone(t) {
  // o celular agora é 3D, na rua (lib/demo3d.js); aqui só a legenda da loja
  if (!PH) return;
  PH.el.style.opacity = 0;
  const [d1, d2, d3] = T.demo, tin = d1 - .3, tout = T.songEnd;
  const cur = t < d2 - .15 ? 0 : t < d3 - .15 ? 1 : 2, ts = [0, d2, d3][cur];
  const la = sm(tin + .45, tin + .8, t) * (1 - sm(tout - .2, tout + .2, t));
  PH.lab.style.opacity = la;
  if (la <= .001) return;
  PH.items.forEach((it, i) => { const v = i === cur ? (cur === 0 ? 1 : sm(ts - .15, ts + .2, t)) : i === cur - 1 ? 1 - sm(ts - .35, ts - .05, t) : 0; it.style.opacity = v; it.style.transform = `translateY(${(1 - v) * 8 * SC}px)`; });
  const lh = PH.items[cur].offsetHeight + 32 * SC, lx = Math.round((VERT ? 46 : 64) * SC);
  const ly = VERT ? Math.round(H * LABV) - lh : H - Math.round(96 * SC) - lh;
  PH.lab.style.height = lh + 'px'; PH.lab.style.transform = `translate(${lx}px, ${ly}px)`;
}
const LABV = +(Q.get('labv') ?? .37);
const proj = (v) => { const p = v.clone().project(camera); return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H, p.z]; };
function updateCards(t) {
  for (const id in cards) {
    const c = cards[id], u = t - c.t0, life = 2.1;
    let a = u < 0 ? 0 : u < life ? sm(0, .35, u) * (1 - sm(life - .4, life, u)) : 0;
    { const [px] = proj(twin.nodes[id].pos); a *= sm(-.02 * W, .1 * W, px) * (1 - sm(.9 * W, 1.02 * W, px)); }
    if (a <= 0.001) { c.el.style.opacity = 0; c.pl.style.opacity = 0; c.dot.style.opacity = 0; continue; }
    const [ax, ay, az] = proj(twin.nodes[id].pos);
    const side = VERT ? 1 : 1, dx = 70 * SC * side, dy = -(VERT ? 260 : 180) * SC;
    const cw = c.el.offsetWidth, ch = c.el.offsetHeight;
    let cx = ax + dx, cy = ay + dy - ch;
    cx = clamp(cx, 40 * SC, W - cw - 40 * SC); cy = clamp(cy, (VERT ? 260 : 60) * SC, H - ch - (VERT ? 420 : 80) * SC);
    const k = eo(clamp(u / .45));
    c.el.style.opacity = a; c.el.style.transform = `translate(${cx}px, ${cy + (1 - k) * 14 * SC}px)`;
    const ex = cx, ey = cy + ch;
    const mx = ax + (ex - ax) * .0, my = ey;
    c.pl.setAttribute('points', `${ax},${ay} ${ax},${ay - (ay - my) * k} ${ax + (ex - ax) * k},${ay - (ay - my) * k}`);
    c.pl.style.opacity = a; c.dot.setAttribute('cx', ax); c.dot.setAttribute('cy', ay); c.dot.style.opacity = a;
  }
  const fin = document.getElementById('fin');
  fin.querySelector('.sub').style.opacity = sm(T.sub, T.sub + .9, t);
  fin.querySelector('.sub').style.transform = `translateY(${(1 - eo(clamp((t - T.sub) / 1.2))) * 10 * SC}px)`;
  fin.querySelector('.sig').style.opacity = sm(T.sign, T.sign + .8, t);
}

// ---------------------------------------------------------------- estados (noite = A, amanhecer = B)
const COL = {
  hemiSkyN: C('#2f4060'), hemiGndN: C('#0b0c10'), hemiSkyD: C('#aab8c8'), hemiGndD: C('#4a4034'),
  moon: C('#a3b6d8'), sun: C('#ffd3a0'), cycTopN: C('#04070f'), cycHorN: C('#101b30'), cycTopD: C('#5d7ea8'), cycHorD: C('#eccfab'), sunGlow: C('#ffcc99'),
  lamp: new THREE.Color(1, .62, .3), warm: new THREE.Color(1, .72, .45), hazeN: C('#0b1324'), hazeD: C('#d8c3a8'),
};
function nightAmt(t) { return sm(T.song, T.song + 4.8, t); }            // o "dimmer" do estúdio sobe quando a câmera recua
function lampOn(i, t) { const tt = [T.lampM30, T.lampM10, T.lamp10, T.lamp10 + BP * 6, T.fly + BP * 2, T.fly + BP * 3][[1, 2, 3, 4, 0, 5][i]]; const u = t - tt; if (u < 0) return 0; return clamp(u / .12) * (u < .35 ? .55 + .45 * Math.abs(Math.sin(u * 55)) : 1); }
function setState(t, dawn) {
  const na = nightAmt(t), tl = clamp((t - T.lapse) / (T.dawn - T.lapse));
  const d = lights.dir, hm = lights.hemi;
  if (!dawn) {
    hm.color.copy(COL.hemiSkyN); hm.groundColor.copy(COL.hemiGndN); hm.intensity = .46 * na;
    d.color.copy(COL.moon); d.intensity = .9 * na; d.position.set(-55, 70, 85); d.target.position.set(0, 0, 5);
    scene.environment = envN; scene.environmentIntensity = .22 * na + .02;
    city.cyc.uniforms.uTop.value.copy(COL.cycTopN); city.cyc.uniforms.uHor.value.copy(COL.cycHorN).multiplyScalar(.35 + .65 * na); city.cyc.uniforms.uSunAmt.value = 0;
  } else {
    hm.color.copy(COL.hemiSkyD); hm.groundColor.copy(COL.hemiGndD); hm.intensity = +(Q.get('hd') ?? .75);
    d.color.copy(COL.sun); d.intensity = +(Q.get('sd') ?? 4.6); d.position.set(140, 34, -26); d.target.position.set(0, 0, 8);
    scene.environment = envD; scene.environmentIntensity = +(Q.get('ed') ?? .28);
    city.cyc.uniforms.uTop.value.copy(COL.cycTopD); city.cyc.uniforms.uHor.value.copy(COL.cycHorD); city.cyc.uniforms.uSunAmt.value = 1; city.cyc.uniforms.uSunDir.value.set(1, .06, -.19).normalize();
  }
  lights.desk.intensity = dawn ? 2500 : +(Q.get('dkn') ?? 9000) * na;
  lights.tbl.intensity = dawn ? 900 : +(Q.get('tbn') ?? 4500) * (.25 + .75 * na);
  // névoa de distância: separa a rua do horizonte de prédios (perspectiva aérea da maquete)
  if (!scene.fog) scene.fog = new THREE.FogExp2(0x000000, .0045);
  scene.fog.density = dawn ? .0036 : .0045;
  scene.fog.color.copy(dawn ? COL.hazeD : COL.hazeN).multiplyScalar(dawn ? 1 : .3 + .7 * na);
  // janelas
  const L = wins.userData.aLit, L2 = wins.userData.aLit2, wl = city.windows;
  const lapseRate = 2 + 14 * tl * tl;
  for (let i = 0; i < wl.length; i++) {
    const s = winState[i], w = wl[i]; let v = 0, v2 = 0;
    if (!dawn) {
      const u = t - s.on; v = u < 0 ? 0 : clamp(u / .08) * (u < .25 ? .7 + .3 * Math.abs(Math.sin(u * 40)) : 1);
      if (t > T.lapse && !w.tag && t < T.dawn + 6) { const ph = Math.floor(t * lapseRate + hash(i) * 9); v = hash(i * 7 + ph) < .55 ? 1 : 0; }
      if (w.tag === 'first') { v2 = clamp((t - T.click2) / .06); }
      if (t > s.off) v *= 1 - clamp((t - s.off) / .1);
    } else {
      v = s.dawnLit; if (w.tag === 'first') { v = .5; v2 = 0; }
      if (['pecaiDisplay', 'pecaiDoor'].includes(w.tag)) v = .6;
      if (w.tag === 'lojaDoor' || (w.tag || '').startsWith('lojaVit')) v = clamp((t - s.on) / .08);
      if (w.tag === 'garage') v = .6;
    }
    L.setX(i, v); L2.setX(i, v2);
  }
  L.needsUpdate = true; L2.needsUpdate = true;
  const wu = wins.material.uniforms;
  wu.uTime.value = t; wu.uEnv.value = dawn ? mats.winEnvD : mats.winEnvN; wu.uEnvInt.value = dawn ? .55 : .14 * na + .02;
  wu.uExt.value = dawn ? 1.2 : .35 * na; wu.uExtCol.value.copy(dawn ? COL.warm : COL.moon); wu.uDay.value = dawn ? 1 : 0;
  wu.uDrops.value = sm(T.push - 1.2, T.push, t) * (1 - sm(T.fly + 1.5, T.fly + 3, t));
  wu.uBorder.value = sm(T.border, T.border + 1.25, t); wu.uBorderOn.value = sm(T.border - .1, T.border + .05, t) * (1 - sm(T.fly + .2, T.fly + 1.1, t)); wu.uGrid.value = sm(T.border + .1, T.border + 1.1, t);
  // pontos de luz
  const P = lights.pts, first = wl[city.nodes.first];
  P[0].intensity = dawn ? 0 : 2.2 * clamp((t - T.click1) / .06) + 2.5 * clamp((t - T.click2) / .06); P[0].color.copy(COL.warm);
  for (let i = 0; i < 4; i++) { const v = dawn ? 0 : lampOn(i, t); P[1 + i].intensity = 95 * v; P[1 + i].color.copy(COL.lamp); }
  city.lamps.forEach((lp, i) => { const v = dawn ? .02 : lampOn(i, t); lp.bulbM.color.setRGB(6 * v, 3.6 * v, 1.6 * v); lp.pool.material.color.setRGB(.9 * v, .52 * v, .22 * v); });
  P[5].intensity = dawn ? 0 : 14 * clamp((t - T.kaShut - .2) / .5); P[5].color.set(1, .85, .66);
  P[6].intensity = dawn ? 0 : 6 * clamp((t - (T.lampM30 - BP)) / .1); P[6].color.set(.85, .9, 1);
  P[7].intensity = 7 * clamp((t - T.door - .1) / .4); P[7].color.copy(COL.warm);
  // letreiros e relógio
  const sOn = (t0) => dawn ? 0 : clamp((t - t0) / .1) * na;
  city.anim.peSign.emissiveIntensity = 1.4 * sOn(T.lampM30 - BP); city.anim.kaSign.emissiveIntensity = .9 * sOn(T.kaShut); city.anim.anSign.emissiveIntensity = 1.1 * sOn(T.anStrip);
  city.anim.clock.dialM.emissiveIntensity = dawn ? 0 : .2 * na;
  city.anim.barSign.emissiveIntensity = 1.2 * sOn(T.fly + BP * 2);
  // skyline do fundo: um brilho baixo desde o começo e cada grupo de prédios acende numa batida do trecho 2
  city.towerMats.forEach((m, i) => {
    const on = T.lamp10 + BP * (1 + (i % 7)), off = T.dawn + 1 + hash(i + 5) * 4;
    m.emissiveIntensity = dawn ? .05 * hash(i) : na * (.22 + 1.1 * clamp((t - on) / .1)) * (1 - .8 * clamp((t - off) / .3));
  });
  // rua de trás e luz das vitrines na calçada
  city.backLamps.forEach((lp, k) => { const v = dawn ? .02 : clamp((t - (T.lamp10 + BP * (2 + k))) / .12) * na; lp.bulbM.color.setRGB(6 * v, 3.6 * v, 1.6 * v); lp.pool.material.color.setRGB(.8 * v, .46 * v, .2 * v); });
  const pool = (d, t0, a, c) => { const v = dawn ? .15 * a : clamp((t - t0) / .1) * a; d.material.color.copy(d.userData.col).multiplyScalar(v); };
  const sp = city.shopPools;
  pool(sp.pecai, T.lampM30 - BP, .45); pool(sp.katraka, T.kaShut + .2, .55); pool(sp.loja, T.door + .1, .6); pool(sp.bar, T.fly + BP * 2, .5);
  // carros
  carsAt(t, dawn);
  // camada digital
  const fade = 1 - sm(T.fade, T.fade + 1.1, t);
  const hi = {};
  const store = (name, t0) => { hi[name] = 1.1 * pulse(t, t0, 1.6); };
  store('pecai', T.peDoor); store('katraka', T.kaShut); store('andrade', T.anStrip); store('loja', T.door);
  T.win3.forEach((tt, k) => { const id = city.nodes[['st1', 'st2', 'st3'][k]]; hi['w' + id] = 1.4 * pulse(t, tt, 2.2); });
  hi['w' + city.nodes.st4] = 1.4 * pulse(t, T.win3[0] + BP * 4, 2.2);
  const nodes = {
    pecai: sm(T.peDoor - .05, T.peDoor + .2, t) * (1 - .5 * sm(T.peDoor + 2, T.peDoor + 3, t)) + .5 * pulse(t, T.peDoor, 3),
    katraka: sm(T.kaShut - .05, T.kaShut + .2, t) * (1 - .5 * sm(T.kaShut + 2, T.kaShut + 3, t)) + .5 * pulse(t, T.kaShut, 3),
    andrade: sm(T.anStrip - .05, T.anStrip + .2, t) * (1 - .5 * sm(T.anStrip + 2, T.anStrip + 3, t)) + .5 * pulse(t, T.anStrip, 3),
    'lamp-30': .6 * sm(T.fly + .5, T.fly + 1, t) + pulse(t, T.lampPing[0], 3), 'lamp-10': .6 * sm(T.fly + .7, T.fly + 1.2, t) + pulse(t, T.lampPing[1], 3),
    lamp10: .6 * sm(T.fly + .9, T.fly + 1.4, t) + pulse(t, T.lampPing[0], 3), lamp30: .6 * sm(T.fly + 1.1, T.fly + 1.6, t) + pulse(t, T.lampPing[1], 3),
    car: sm(T.car2, T.car2 + .2, t) * (1 - sm(T.time - .2, T.time, t)), loja: sm(T.door, T.door + .2, t),
  };
  if (dawn) for (const k in nodes) nodes[k] *= .6;
  const ping = { pecai: (t - T.peDoor) / 1.2, katraka: (t - T.kaShut) / 1.2, andrade: (t - T.anStrip) / 1.2, 'lamp-30': (t - T.lampPing[0]) / 1, lamp10: (t - T.lampPing[0]) / 1, 'lamp-10': (t - T.lampPing[1]) / 1, lamp30: (t - T.lampPing[1]) / 1, loja: (t - T.door) / 1.4 };
  // demonstrações: o nó da loja acende enquanto o site dela está no celular e pulsa a cada ação do dedo
  ['pecai', 'katraka', 'andrade'].forEach((id, i) => {
    const d0 = T.demo[i], d1 = d0 + 8 * BP, on = sm(d0 - .2, d0 + .3, t) * (1 - sm(d1 - .1, d1 + .4, t));
    if (on <= 0) return;
    nodes[id] = Math.max(nodes[id], .9 * on);
    const last = ACT[id].filter(a => a <= t).pop();
    if (last !== undefined && t - last < 1.2) { ping[id] = (t - last) / 1.2; nodes[id] += .6 * pulse(t, last, 3); hi[id] = 1.1 * pulse(t, last, 1.6); }
  });
  const carX = carPos(t);
  twin.nodes.car.sp.position.set(carX + 1.2, 2.3, 1.3);
  const pulses = [];
  for (const [t0, x0, x1] of [[T.peDoor, -30, -18], [T.kaShut, -18, 5], [T.anStrip, 5, 24]]) { const u = (t - t0) / 1.2; if (u > 0 && u < 1) pulses.push(lerp(x0, x1, eio(u))); }
  twin.update({
    glassAmt: sm(T.border, T.border + .3, t), glassReveal: wu.uBorder.value, fly: t - T.fly,
    base: (dawn ? .6 : 1.35) * sm(T.fly, T.fly + 2.4, t), hi, fade: fade * (dawn ? .8 : 1),
    nodes, ping, net: sm(T.fly + .8, T.fly + 2.8, t) * 1.0, pulses,
    trail: t > T.car2 && t < T.time + .3 ? { x: carX - 2.2, z: 1.3, len: clamp((t - T.car2) * 18, 0, 26), amt: (dawn ? .5 : 1) * (1 - sm(T.time - .4, T.time + .2, t)) } : null,
  });
  // mecanismos
  const sh = city.anim.shutter, us = clamp((t - T.kaShut) / .92), st6 = (Math.floor(us * 6) + sm(0, 1, (us * 6) % 1)) / 6;
  sh.plane.scale.y = 1 - .94 * (us >= 1 ? 1 : st6); sh.mat.normalMap.offset.y = -st6 * 2.1;
  city.anim.strip.scale.x = .001 + 22 * eio(clamp((t - T.anStrip) / .7)); city.anim.strip.material.color.setRGB(4, 3, .4).multiplyScalar(dawn ? .15 : 1);
  const door = (id, t0, ang, dur = .55) => { const u = clamp((t - t0) / dur); city.doors[id].piv.rotation.y = -ang * (u < 1 ? eo(u) * (1 + .08 * Math.sin(u * 9) * (1 - u)) : 1); };
  door('pecaiDoor', T.peDoor, 1.45); door('andradeDoor', T.andDoor, 1.2); door('lojaDoor', T.door, 1.25, .7);
  city.anim.fan.rotation.y = t * 2.4;
  if (demo3d) demo3d.update(t);
  // relógio: 22:10 → acelera no "then I saw the time" → 06:05 no amanhecer
  const h0 = 22 + 10 / 60, uc = clamp((t - T.time) / (T.dawn + 2 - T.time)), hrs = h0 + (t / 60) * .5 + 8 * Math.pow(uc, 2.2);
  city.anim.clock.hands.h.rotation.z = (hrs % 12) / 12 * Math.PI * 2; city.anim.clock.hands.m.rotation.z = (hrs % 1) * Math.PI * 2;
  // trem
  const tr = city.anim.train, ut = (t - T.train) / (T.trainOut + 1.5 - T.train);
  tr.g.position.x = t < T.train - .5 ? -260 : -7 + (t - (T.trainHit - .6)) * 18;
  tr.winM.color.setRGB(dawn ? .5 : 2.6, dawn ? .45 : 2.0, dawn ? .4 : 1.3);
}
// ---------------------------------------------------------------- demonstrações na maquete
const bounce = (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; };
function drop(o, t0, t, h = 1.1, y0 = o.userData.y0 ?? 0) {   // cai do alto e assenta com quique (peça de maquete posta pela mão)
  if (o.userData.y0 === undefined) o.userData.y0 = y0 = o.position.y;
  const u = (t - t0 + .06) / .34; o.visible = u >= 0; if (u < 0) return;
  o.position.y = y0 + (1 - bounce(Math.min(1, u))) * h;
}
function demoProps(t, dawn) {
  const D = city.demo, win = (i, a = 1.2, b = 1.0) => t > T.demo[i] - a && t < T.songEnd + 6;
  // Péçaí: palete aparece antes da câmera chegar; uma caixa por toque
  D.pallet.g.visible = win(0, 1.0);
  D.pallet.boxes.forEach((b, k) => { drop(b, ACT.pecai[k], t); b.material.emissiveIntensity = .5 * pulse(t, ACT.pecai[k], 5); });
  // Katraka: lanterna → farol baixo → farol alto, com um repique de luz em cada troca
  const F = D.fusca; F.g.visible = win(1, 2.0);
  const a = ACT.katraka, st = t < a[0] ? 0 : t < a[1] ? 1 : t < a[2] ? 2 : 3, kick = 1 + .35 * pulse(t, a[Math.max(0, st - 1)], 9) * (st > 0 ? 1 : 0);
  const lv = [0, .35, 2.6, 4.2][st] * kick, lan = st >= 1 ? 2.2 * kick : 0;
  F.hl.color.setRGB(1.6 * lv, 1.45 * lv, 1.15 * lv); F.la.color.setRGB(lan, lan * .62, lan * .2);
  F.bm.color.setRGB(.42, .36, .27).multiplyScalar([0, 0, .55, 1][st] * kick); F.beam.scale.set(st === 3 ? 1.45 : 1, 1, st === 3 ? 1.1 : 1); F.beam.position.x = st === 3 ? 8.2 : 6.3;
  F.halo.color.setRGB(.5, .44, .34).multiplyScalar([0, .25, .8, 1.2][st] * kick);
  // Andrade: corte (vergalhão), dobra (estribos), armação (os estribos viram a gaiola), entrega (etiqueta)
  const Rb = D.rebar, s = ACT.andrade; Rb.g.visible = win(2, 1.0);
  drop(Rb.sleepers, s[0] - .12, t, .6); drop(Rb.bundle, s[0], t); drop(Rb.stirrups, s[1], t);
  drop(Rb.cage, s[2], t, .9); if (t >= s[2]) Rb.stirrups.visible = false;
  drop(Rb.tag, s[3], t, .5); Rb.tagM.emissiveIntensity = .9 * pulse(t, s[3], 3) + .15;
}
// carros: 1 cruza no trecho 2, 1 com o rastro digital no trecho 4, vários no time-lapse
function carPos(t) { return lerp(-34, 46, eio(clamp((t - T.car2) / (T.time - T.car2 + .6)))); }
function carsAt(t, dawn) {
  const cs = city.cars;
  const set = (c, x, z, dir, on) => { c.g.position.set(x, .05, z); c.g.rotation.y = dir > 0 ? 0 : Math.PI; c.g.visible = on; const lv = dawn ? .1 : 1; c.hl.color.setRGB(5 * lv, 4.4 * lv, 3.4 * lv); c.tl.color.setRGB(3 * lv, .15 * lv, .1 * lv); c.beam.material.color.setRGB(.5 * lv, .42 * lv, .3 * lv); };
  set(cs[0], lerp(-60, 45, (t - T.car1 + .4) / 3.0), 1.3, 1, t > T.car1 - .6 && t < T.car1 + 2.8);
  set(cs[1], carPos(t), 1.3, 1, t > T.car2 - .2 && t < T.time + 1);
  for (let k = 2; k < 6; k++) { // time-lapse: passam rápido nos dois sentidos
    const ph = (t - T.lapse) * (1.4 + k * .23) + hash(k) * 3, dir = k % 2 ? 1 : -1, u = ph % 1;
    set(cs[k], dir > 0 ? lerp(-70, 70, u) : lerp(70, -70, u), dir > 0 ? -2.2 : 1.3, dir, t > T.lapse && t < T.dawn + 3.5);
  }
  for (const k of [6, 7, 8]) { const c = cs[k]; c.hl.color.setRGB(0, 0, 0); c.tl.color.setRGB(0, 0, 0); c.beam.material.color.setRGB(0, 0, 0); }
  cs[8].g.visible = false;
}

// ---------------------------------------------------------------- grade de cor
function grade(t) {
  const u = sm(T.dawn - .5, T.trainOut + .5, t), o = post.qOut.material.uniforms;
  o.uLift.value.set(lerp(.010, .006, u), lerp(.013, .006, u), lerp(.022, .006, u));
  o.uGain.value.set(lerp(1.0, 1.02, u), lerp(1.0, 1.035, u), lerp(1.03, .95, u));   // revisão: manhã sem magenta (o HDRI do amanhecer é rosado)
  o.uGamma.value.set(1, 1, 1); o.uSat.value = lerp(.92, .97, u);
  o.uExp.value = lerp(1.75, 1.1, u); o.uVig.value = .42; o.uGrain.value = .03;
  o.uBlack.value = 0;
  o.tText.value = titleTex; o.tGlow.value = glowTex; o.uTextBox.value.copy(titleBox);
  o.uShaft.value = clamp((t - T.shaft) / 2.2); o.uTextOn.value = sm(T.shaft - .1, T.shaft + .2, t); o.uSolid.value = .4 * sm(T.shaft + 2.0, T.shaft + 3.2, t); o.uTime.value = t;
}

// ---------------------------------------------------------------- mistura noite → amanhecer
function mixInfo(t) {
  if (t < T.dawn) return null;
  const u = clamp((t - T.dawn) / (T.trainOut - T.dawn));
  return { front: lerp(170, -110, eio(u)), mix: sm(T.trainOut - .2, T.trainOut + .4, t), dir: V(1, 0, 0), time: t };
}

// ---------------------------------------------------------------- quadro
function subCount(t) {
  if (t > T.trainHit - 1.4 && t < T.trainOut + .6) return 6;
  if (t > 32.0 && t < 49.0) return 4;   // demonstrações: voos da tela pra loja e viagens entre as lojas
  if (t > T.fly - .2 && t < T.time + .2) return 4;   // linhas finas do desenho: 2 subquadros duplicam a linha
  if ((t > T.car1 - .1 && t < T.car1 + 3.0) || (t > T.lapse && t < T.dawn + 3.5)) return 4;
  return 2;
}
const AO = { night: +(Q.get('aon') ?? .75), dawn: +(Q.get('aod') ?? .9) };   // força da oclusão de ambiente
window.camAt = camAt;
window.seek = (t) => {
  const n = subCount(t);
  for (let k = 0; k < n; k++) {
    const ts = t + ((k + .5) / n - .5) / 48;
    const c = placeCamera(ts);
    post.setCamera(camera);
    const mi = mixInfo(ts);
    const full = mi && mi.mix >= .999;
    const qu = post.qMix.material.uniforms; qu.uAO.value = full ? AO.dawn : AO.night; qu.uAOB.value = AO.dawn;
    post.sub(scene, camera, () => setState(ts, full), () => setState(ts, true), full ? null : mi, 1 / n, k === 0, Math.floor(t * 24) * 7 + k);
  }
  grade(t);
  post.qOut.material.uniforms.uSeed.value = (t * 24) % 97;
  post.out();
  placeCamera(t); updateCards(t); updatePhone(t);
};
window.__dbg = () => ({ renderer, post, THREE, camera, city, scene });
window.ready = init().then(() => new Promise(r => { const imgs = [...document.images]; Promise.all(imgs.map(i => i.complete ? 1 : new Promise(z => { i.onload = i.onerror = z; }))).then(r); }));

function events() {
  return { T, BP, O, ACT, beats: Array.from({ length: 100 }, (_, n) => B(n - 5)).filter(x => x > 0 && x < T.end) };
}
