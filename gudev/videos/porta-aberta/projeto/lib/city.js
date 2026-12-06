// A maquete v2 (1 unidade = 1 cm; HO 1:87: andar ≈ 3,4 cm, pessoa ≈ 2 cm).
// Referências (pesquisa de 06/12/2026): Miniatur Wunderland (densidade, telhado vivo, rua povoada, a seção do Rio),
// timelapses tilt-shift (The Sandpit, Keith Loutit: vista de cima, sol marcado, cor forte) e o bairro da Zona Leste
// ao longo do trem: sobrado colorido, tijolo baiano no puxadinho, telha, laje com caixa d'água azul, varal,
// poste de concreto com fiação, portão de aço, bar com cadeira de plástico, muro grafitado na linha do trem.
// Rua principal ao longo de X; fachadas da fileira da frente no plano z = 8 viradas pra câmera (-z); trilho em z = -16.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as TX from './tex.js';
import { worldMat, Batch, T } from './kit.js';

export const ZF = 8, ZB = 36.5, TRACK_Z = -16;
const PI = Math.PI;
const Z2 = 36.6;           // fachada da 2ª fileira (do outro lado da rua de trás), com recuo de garagem
const BASE_Z1 = 100;       // fundo da base

export function buildCity(scene) {
  const R = TX.rng(42);
  const out = { windows: [], doors: {}, lamps: [], decals: [], twin: [], nodes: {}, cars: [], anim: {}, mats: {}, towerMats: [], backLamps: [] };
  const tex = {
    plaster: TX.plaster(3), brushed: TX.brushed(5), wood: TX.wood(7), oak: TX.wood(9, [140, 108, 80], [92, 68, 48]), mdf: TX.wood(8, [120, 96, 70], [92, 70, 50]),
    sleeper: TX.wood(9, [70, 52, 40], [40, 30, 24], 256), asphalt: TX.asphalt(11), side: TX.sidewalk(13), flock: TX.flock(17), ballast: TX.ballast(19),
    corr: TX.corrugated(18), slats: TX.slats(28), radial: TX.radial(256, 2.0), ruler: TX.ruler(),
    brick: TX.brick(41), tile: TX.roofTile(43), conc: TX.concrete(47),
  };
  const rep = (t, s) => { t = t.clone(); t.needsUpdate = true; t.repeat.set(s, s); return t; };
  const C = (h) => new THREE.Color(h);
  const M = (o) => new THREE.MeshStandardMaterial(o);
  const V2 = (a, b) => new THREE.Vector2(a, b);

  // ------------------------------------------------ materiais (lotes: uma malha por material)
  const mats = {
    wall: worldMat({ vertexColors: true, map: tex.plaster.map, normalMap: tex.plaster.normal, normalScale: V2(.4, .4), roughnessMap: tex.plaster.rough, roughness: 1 }, { ws: 1 / 14, grime: .9, streak: .9 }),
    trim: worldMat({ vertexColors: true, map: tex.plaster.map, roughness: .78 }, { ws: 1 / 20, grime: .5, streak: .4 }),
    brick: worldMat({ vertexColors: true, map: tex.brick.map, normalMap: tex.brick.normal, normalScale: V2(.8, .8), roughness: .95 }, { ws: 1 / 4, grime: .6, streak: .3 }),
    tile: worldMat({ vertexColors: true, map: tex.tile.map, normalMap: tex.tile.normal, normalScale: V2(1, 1), roughness: .82 }, { ws: 1 / 4.2, grime: 0 }),
    fibro: worldMat({ vertexColors: true, map: tex.conc.map, normalMap: tex.corr, normalScale: V2(1.1, 1.1), roughness: .9 }, { ws: 1 / 5, grime: 0, rotTop: true }),
    conc: worldMat({ vertexColors: true, map: tex.conc.map, normalMap: tex.conc.normal, normalScale: V2(.5, .5), roughness: .95 }, { ws: 1 / 9, grime: .5, streak: .5 }),
    slab: worldMat({ vertexColors: true, map: tex.conc.map, normalMap: tex.conc.normal, normalScale: V2(.4, .4), roughness: .97 }, { ws: 1 / 12, grime: .2 }),
    galv: worldMat({ vertexColors: true, map: tex.brushed, metalness: .75, roughness: .42, normalMap: tex.corr, normalScale: V2(.9, .9) }, { ws: 1 / 3, grime: .3 }),
    metal: M({ vertexColors: true, metalness: .85, roughness: .35, roughnessMap: rep(tex.brushed, 1 / 3) }),
    dark: M({ vertexColors: true, metalness: .4, roughness: .55 }),
    paint: M({ vertexColors: true, roughness: .55 }),                     // plástico/tinta lisa (portas, toldos, placas)
    tank: M({ vertexColors: true, roughness: .42, metalness: 0 }),        // caixa d'água de polietileno
    cloth: M({ vertexColors: true, roughness: .95, side: THREE.DoubleSide }),
    glass: M({ color: 0x0c0f13, metalness: .6, roughness: .08, envMapIntensity: 1.4 }),
    rubber: M({ color: 0x121212, roughness: .85 }),
    wire: M({ color: 0x101010, roughness: .6 }),
    foam: M({ vertexColors: true, roughness: 1, flatShading: true }),
    fig: M({ vertexColors: true, roughness: .75 }),
    car: M({ vertexColors: true, metalness: .45, roughness: .3, envMapIntensity: 1.3 }),
    asphalt: M({ color: 0xffffff, map: rep(tex.asphalt.map, 1 / 16), normalMap: rep(tex.asphalt.normal, 1 / 16), normalScale: V2(.5, .5), roughness: .9 }),
    side: worldMat({ vertexColors: true, map: tex.side.map, normalMap: tex.side.normal, roughness: .9 }, { ws: 1 / 4.8 }),
    grass: M({ color: 0xffffff, map: rep(tex.flock.map, 1 / 22), normalMap: rep(tex.flock.normal, 1 / 22), normalScale: V2(1, 1), roughness: 1 }),
    ballast: M({ color: 0xffffff, map: rep(tex.ballast.map, 1 / 7), normalMap: rep(tex.ballast.normal, 1 / 7), roughness: 1 }),
    sleeper: M({ color: 0xffffff, map: rep(tex.sleeper.map, 1 / 3), roughness: .9 }),
    rail: M({ color: 0x7d746c, metalness: .85, roughness: .38, roughnessMap: rep(tex.brushed, 1 / 6) }),
    table: M({ color: 0xffffff, map: rep(tex.oak.map, 1 / 90), normalMap: rep(tex.oak.normal, 1 / 90), roughness: .5 }),   // revisão: carvalho claro (a nogueira sumia no escuro)
    mdf: M({ color: 0xffffff, map: rep(tex.mdf.map, 1 / 40), normalMap: rep(tex.mdf.normal, 1 / 40), roughness: .8 }),
    frame: M({ color: 0xd8c0a8, map: rep(tex.wood.map, 1 / 30), roughness: .4 }),
  };
  out.mats = mats;
  const B = new Batch();
  const geo = {
    box: new THREE.BoxGeometry(1, 1, 1), cyl: (rt = 1, rb = 1, s = 16) => new THREE.CylinderGeometry(rt, rb, 1, s),
  };
  const cyl12 = new THREE.CylinderGeometry(1, 1, 1, 12), cyl20 = new THREE.CylinderGeometry(1, 1, 1, 20), cyl6 = new THREE.CylinderGeometry(1, 1, 1, 6);
  // caixa no lote: centro (x,y,z), tamanho (w,h,d)
  const bx = (key, col, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => B.add(key, geo.box, T(x, y, z, rx, ry, rz, w, h, d), col);
  const cy = (key, col, x, y, z, r, h, g = cyl12, rx = 0, ry = 0, rz = 0, r2) => B.add(key, g, T(x, y, z, rx, ry, rz, r, h, r2 ?? r), col);
  const add = (geo_, m, x = 0, y = 0, z = 0, parent = scene, cast = true) => { const o = new THREE.Mesh(geo_, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d, m, x, y, z, parent, r = 0) => add(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
  const twin = (x1, y1, z1, x2, y2, z2, tag = '', tag2 = '') => out.twin.push([x1, y1, z1, x2, y2, z2, tag, tag2]);
  const twinRect = (x0, y0, x1, y1, z, tag, tag2 = '') => { twin(x0, y0, z, x1, y0, z, tag, tag2); twin(x1, y0, z, x1, y1, z, tag, tag2); twin(x1, y1, z, x0, y1, z, tag, tag2); twin(x0, y1, z, x0, y0, z, tag, tag2); };
  const TZ = ZF - .06;
  const pick = (a) => a[Math.floor(R() * a.length)];
  const jit = (hex, k = .06) => { const c = C(hex); const hsl = {}; c.getHSL(hsl); return c.setHSL(hsl.h + (R() - .5) * k * .2, Math.min(1, hsl.s * (1 + (R() - .5) * k * 2)), Math.min(1, hsl.l * (1 + (R() - .5) * k))); };
  // paleta do bairro (cal colorida desbotada, da referência de rua de SP)
  const PAL = ['#e2b86e', '#9cc4b2', '#e2a48b', '#7fa3c4', '#efe6d2', '#c8714c', '#d6c6a2', '#b9c98f', '#e8cf6a', '#a6b1bf', '#d48c8a', '#8fb39a', '#f0d9b5', '#c9a0c0'];
  const WHITE = C('#f1ece2'), TRIM = C('#ece4d4'), DARK = C('#24272b'), IRON = C('#2c3033'), CONC = C('#bdb8ae'), LAJE = C('#a9a398');
  const TANK = [C('#2d6db3'), C('#2f74bd'), C('#2a65a6'), C('#3a7fc2'), C('#c9c5bd')];

  // ------------------------------------------------ mesa, base e cenário
  const table = add(new THREE.PlaneGeometry(1600, 1600), mats.table, 0, -5, 30, scene, false); table.rotation.x = -PI / 2;
  const BZ0 = -30, BD = BASE_Z1 - BZ0, BZC = (BZ0 + BASE_Z1) / 2;
  box(124, 5, BD, mats.mdf, 0, -2.5, BZC);
  box(126.4, 5.6, 1.2, mats.frame, 0, -2.2, BZ0 - .6, scene, .25); box(126.4, 5.6, 1.2, mats.frame, 0, -2.2, BASE_Z1 + .6, scene, .25);
  box(1.2, 5.6, BD + 2.4, mats.frame, -62.6, -2.2, BZC, scene, .25); box(1.2, 5.6, BD + 2.4, mats.frame, 62.6, -2.2, BZC, scene, .25);
  const brass = M({ color: 0xb8913f, metalness: .6, roughness: .42, map: TX.signTex('PORTA ABERTA  ·  ESC. 1:87', { w: 1024, h: 160, fg: '#2a2112', bg: '#c9a14e', font: 'JB', weight: 500, size: 58, ls: 6 }) });
  box(14, 1.6, .12, brass, 44, -2.4, BZ0 - 1.25, scene, .05);
  const rul = add(new THREE.BoxGeometry(62, .12, 3.2), M({ map: tex.ruler, metalness: .55, roughness: .52, color: 0xbfc3c7 }), 30, -4.92, -36.5); rul.rotation.y = -.07;
  const knife = new THREE.Group(); knife.position.set(-14, -4.6, -38.5); knife.rotation.y = .3; scene.add(knife);
  add(new THREE.CylinderGeometry(.55, .55, 13, 16), M({ color: 0xe0b11a, roughness: .45 }), 0, 0, 0, knife).rotation.z = PI / 2;
  add(new THREE.CylinderGeometry(.58, .58, 2.2, 16), mats.metal, -7.4, 0, 0, knife).rotation.z = PI / 2;
  add(new THREE.BoxGeometry(3.2, .9, .05), M({ color: 0xb8bcc0, metalness: .9, roughness: .3 }), -9.8, 0, 0, knife);
  // ciclorama (gradiente noite → amanhecer)
  const cycMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(1, .1, .3).normalize() }, uSunAmt: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 uTop, uHor, uSun, uSunDir; uniform float uSunAmt; varying vec3 vD;
      void main(){ float y = clamp(vD.y, -.2, 1.); vec3 c = mix(uHor, uTop, smoothstep(-.02, .55, y));
        float s = max(dot(normalize(vD), uSunDir), 0.); c += uSun * uSunAmt * (pow(s, 6.) * .9 + pow(s, 40.) * 1.5) * smoothstep(-.1, .2, y + .1);
        c *= smoothstep(-.25, .02, y) * .9 + .1; gl_FragColor = vec4(c, 1.); }`,
  });
  const cyc = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), cycMat); scene.add(cyc); out.cyc = cycMat;

  // ------------------------------------------------ chão
  const g0 = add(new THREE.PlaneGeometry(124, BD), mats.grass, 0, .01, BZC, scene, false); g0.rotation.x = -PI / 2;
  const roadAt = (z, w) => { const r = add(new THREE.PlaneGeometry(124, w), mats.asphalt, 0, .03, z, scene, false); r.rotation.x = -PI / 2; return r; };
  roadAt(0, 9); roadAt(30.6, 5);
  const SIDE = C('#d6d0c4'), SIDE2 = C('#c9c2b4');
  bx('side', SIDE, 0, .09, 6.5, 124, .18, 3); bx('side', SIDE, 0, .09, -6.5, 124, .18, 3);
  bx('conc', C('#bfb9ad'), 0, .1, 4.85, 124, .2, .3); bx('conc', C('#bfb9ad'), 0, .1, -4.85, 124, .2, .3);
  bx('side', SIDE2, 0, .08, 27.4, 124, .16, 1.6); bx('side', SIDE2, 0, .08, 33.8, 124, .16, 1.6);
  bx('conc', C('#b7b1a5'), 0, .09, 28.2, 124, .18, .22); bx('conc', C('#b7b1a5'), 0, .09, 33.0, 124, .18, .22);
  // pátio/quintais (chão de cimento entre a fileira da frente e a rua de trás)
  bx('slab', C('#9f998d'), 0, .05, 17.5, 124, .1, 19);
  // faixa central, faixa de pedestre gasta, tampas de bueiro, remendos de asfalto
  const dashM = C('#d9d2bd');
  for (let x = -60; x < 60; x += 4) bx('paint', dashM, x + 1, .045, 0, 2, .01, .18);
  for (let i = 0; i < 6; i++) bx('paint', dashM, 44 + i * 1.0, .046, 0, .5, .01, 7.6);
  for (let i = 0; i < 9; i++) { const x = -56 + R() * 112, z = (R() - .5) * 6.5, w = 1.2 + R() * 3, d = .8 + R() * 1.6; bx('paint', C('#2b2c2e'), x, .036, z, w, .008, d, R() * .2); }
  for (const x of [-47, -21, 3, 27, 51]) cy('dark', C('#2a2826'), x, .04, -1.6, .42, .02, cyl20);
  for (let x = -57; x < 60; x += 13) bx('dark', C('#1b1c1d'), x, .12, 4.68, 1.1, .1, .12);           // boca de lobo
  // trilho HO (bitola 1,65 cm)
  const bal = add(new RoundedBoxGeometry(124, .55, 5.2, 2, .25), mats.ballast, 0, .27, TRACK_Z);
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(.55, .22, 3.3), mats.sleeper, 200); let si = 0; const m4 = new THREE.Matrix4();
  for (let x = -61.5; x < 62 && si < 200; x += .62) { m4.makeRotationY((R() - .5) * .04); m4.setPosition(x, .62, TRACK_Z); sl.setMatrixAt(si++, m4); }
  sl.count = si; sl.receiveShadow = true; sl.castShadow = true; scene.add(sl);
  for (const dz of [-.825, .825]) { bx('metal', C('#7d746c'), 0, .87, TRACK_Z + dz, 124, .3, .14); bx('metal', C('#6b625a'), 0, .74, TRACK_Z + dz, 124, .06, .3); }
  // muro da linha do trem, grafitado (lado de dentro), com mourões e alambrado em cima
  {
    const W = 2048, H = 64, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = TX.rng(77);
    x.fillStyle = '#cfc8ba'; x.fillRect(0, 0, W, H);
    const pal = ['#e94f37', '#f6c445', '#3bb3a3', '#5e60ce', '#ff8fab', '#1d7a46', '#f28c28', '#2b59c3', '#ffe066'];
    for (let i = 0; i < 70; i++) { x.fillStyle = pal[Math.floor(r() * pal.length)]; x.globalAlpha = .85; x.beginPath(); const cx = r() * W, cyy = H * (.3 + r() * .6), rw = 20 + r() * 90, rh = 10 + r() * 30; x.ellipse(cx, cyy, rw, rh, r() * 3, 0, 7); x.fill(); }
    x.globalAlpha = 1; x.lineWidth = 5;
    for (let i = 0; i < 40; i++) { x.strokeStyle = pal[Math.floor(r() * pal.length)]; x.beginPath(); let px = r() * W, py = H * (.2 + r() * .6); x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - .3) * 60; py = H * (.15 + r() * .7); x.lineTo(px, py); } x.stroke(); }
    x.strokeStyle = '#151515'; x.lineWidth = 3; for (let i = 0; i < 26; i++) { x.beginPath(); const px = r() * W; x.moveTo(px, H * .8); x.bezierCurveTo(px + 10, H * .2, px + 30, H * .9, px + 45, H * .35); x.stroke(); }
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,30,20,.35)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 3;
    const mural = M({ map: t, roughness: .9 });
    add(new THREE.BoxGeometry(124, 1.25, .22), [mats.trim, mats.trim, mats.trim, mats.trim, mats.trim, mural].map((m, i) => i === 5 ? mural : M({ color: 0xbdb6a8, roughness: .9 })), 0, .62, -10.4);
    for (let x0 = -60; x0 <= 60; x0 += 3) cy('conc', CONC, x0, 1.9, -10.4, .07, 1.3, cyl6);
    const fence = (() => { const fc = document.createElement('canvas'); fc.width = fc.height = 64; const fx = fc.getContext('2d'); fx.clearRect(0, 0, 64, 64); fx.strokeStyle = '#9aa0a4'; fx.lineWidth = 3; fx.beginPath(); fx.moveTo(0, 0); fx.lineTo(64, 64); fx.moveTo(64, 0); fx.lineTo(0, 64); fx.stroke(); const ft = new THREE.CanvasTexture(fc); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(124 / .35, 1.2 / .35); return ft; })();
    add(new THREE.PlaneGeometry(124, 1.2), M({ map: fence, alphaTest: .4, metalness: .6, roughness: .4, side: THREE.DoubleSide }), 0, 1.85, -10.42, scene, false);
  }

  // ------------------------------------------------ construção: peças
  function holesWall(x0, zf, w, h, holes, col, t = .38, key = 'wall', face = -1) {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.lineTo(0, 0);
    for (const o of holes) { const p = new THREE.Path(); p.moveTo(o.x, o.y); p.lineTo(o.x, o.y + o.h); p.lineTo(o.x + o.w, o.y + o.h); p.lineTo(o.x + o.w, o.y); p.lineTo(o.x, o.y); s.holes.push(p); }
    const g = new THREE.ExtrudeGeometry(s, { depth: t - .06, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1, curveSegments: 1 });
    B.add(key, g, face < 0 ? T(x0, 0, zf + .03) : T(x0 + w, 0, zf - .03, 0, PI, 0), col);
  }
  // janela com moldura, peitoril, verga e (opcional) veneziana aberta e grade
  function winDress(cx, yb, w, h, zf, o = {}) {
    const s = o.face ?? -1, z = zf + s * .02;          // s = -1: fachada virada pra -z
    const fc = o.frame || TRIM;
    bx('trim', fc, cx, yb - .07, zf + s * .2, w + .34, .14, .45);                       // peitoril
    bx('trim', fc, cx, yb + h + .1, z, w + .3, .2, .08);                                // verga
    bx('trim', fc, cx - w / 2 - .09, yb + h / 2, z, .14, h + .1, .07); bx('trim', fc, cx + w / 2 + .09, yb + h / 2, z, .14, h + .1, .07);
    if (o.shutter) for (const sd of [-1, 1]) {                                            // veneziana de madeira aberta
      const sx = cx + sd * (w / 2 + .2 + w / 4);
      bx('paint', o.shutter, sx, yb + h / 2, zf + s * .08, w / 2 - .04, h, .06);
      for (let k = 0; k < 9; k++) bx('paint', o.shutter.clone().multiplyScalar(.75), sx, yb + .14 + k * (h - .2) / 9, zf + s * .12, w / 2 - .14, .04, .03);
    }
    if (o.grade) { for (let k = 1; k < 7; k++) bx('dark', IRON, cx - w / 2 + k * w / 7, yb + h / 2, zf + s * .1, .035, h, .035); bx('dark', IRON, cx, yb + h * .5, zf + s * .1, w, .035, .035); }
    if (o.ac) { bx('paint', C('#e4e2dc'), cx + w / 2 + .75, yb + .2, zf + s * .3, .95, .62, .5); bx('dark', C('#3b3d3f'), cx + w / 2 + .75, yb + .2, zf + s * .56, .6, .4, .02); }
  }
  // caixa d'água de polietileno (tampa com nervuras) sobre base
  function tank(x, y, z, r = .62, onBase = true) {
    const c = pick(TANK);
    if (onBase) bx('brick', C('#ffffff'), x, y + .35, z, r * 2.1, .7, r * 2.1);
    const y0 = y + (onBase ? .7 : 0);
    cy('tank', c, x, y0 + .45, z, r, .9, cyl20, 0, 0, 0); cy('tank', c, x, y0 + .95, z, r * 1.06, .14, cyl20);
    cy('tank', c.clone().multiplyScalar(.85), x, y0 + 1.04, z, r * .35, .06, cyl12);
    for (let k = 0; k < 3; k++) cy('tank', c.clone().multiplyScalar(.8), x, y0 + .15 + k * .3, z, r * 1.015, .05, cyl20);
  }
  function antenna(x, y, z, h = 2.4) {
    cy('metal', C('#9ea3a8'), x, y + h / 2, z, .03, h, cyl6);
    for (let k = 0; k < 4; k++) bx('metal', C('#9ea3a8'), x, y + h - .2 - k * .22, z, .9 - k * .12, .025, .025, R() * PI);
  }
  function dish(x, y, z) {
    const g = new THREE.SphereGeometry(.55, 16, 8, 0, PI * 2, 0, .9);
    B.add('paint', g, T(x, y + .9, z, -1.1, R() * 6, 0), C('#d9d9d4')); cy('metal', C('#888'), x, y + .45, z, .03, .9, cyl6);
  }
  function varal(x, y, z, w = 3, ry = 0) {
    const c = Math.cos(ry), s = Math.sin(ry), P = (dx, dz) => [x + c * dx + s * dz, z - s * dx + c * dz];
    for (const sd of [-1, 1]) { const [px, pz] = P(sd * w / 2, 0); cy('metal', C('#8c8f92'), px, y + .75, pz, .03, 1.5, cyl6); }
    for (const dz of [-.25, .25]) {
      const [ax, az] = P(-w / 2, dz), [bx2, bz] = P(w / 2, dz);
      const g = new THREE.CylinderGeometry(.008, .008, w, 4); B.add('wire', g, T((ax + bx2) / 2, y + 1.45, (az + bz) / 2, 0, ry, PI / 2), C('#ddd'));
      let u = -w / 2 + .25; const cols = ['#e63946', '#f1faee', '#457b9d', '#ffb703', '#8ecae6', '#fb8500', '#2a9d8f', '#e76f51', '#ffffff', '#6d597a'];
      while (u < w / 2 - .3) { const cw = .3 + R() * .35, ch = .35 + R() * .45, [qx, qz] = P(u + cw / 2, dz); bx('cloth', C(pick(cols)), qx, y + 1.43 - ch / 2, qz, cw, ch, .015, ry + (R() - .5) * .2); u += cw + .08 + R() * .15; }
    }
  }
  function acUnit(x, y, z, ry = 0) { bx('paint', C('#e2e0da'), x, y, z, .95, .62, .5, ry); }
  // telhado de duas águas (cumeeira ao longo de x) com beiral
  function roofGable(x0, x1, z0, z1, y, o = {}) {
    const over = o.over ?? .45, pitch = o.pitch ?? .48, w = x1 - x0 + 2 * over, half = (z1 - z0) / 2 + over, zc = (z0 + z1) / 2;
    const L = half / Math.cos(pitch), rise = Math.tan(pitch) * (z1 - z0) / 2, key = o.key || 'tile', col = o.col || C('#ffffff');
    for (const sd of [-1, 1]) {
      const ang = sd * pitch;
      bx(key, col, (x0 + x1) / 2, y + rise / 2 + .06 - Math.tan(pitch) * over / 2, zc + sd * half / 2, w, .12, L, 0, ang, 0);
    }
    bx(key, col.clone().multiplyScalar(.85), (x0 + x1) / 2, y + rise + .1, zc, w, .16, .32);       // cumeeira
    if (o.gableCol) for (const gx of [x0, x1]) {                                                       // oitões
      const s = new THREE.Shape(); s.moveTo(z0, 0); s.lineTo(z1, 0); s.lineTo(zc, rise); s.lineTo(z0, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false });
      B.add('wall', g, T(gx === x0 ? x0 + .3 : x1, y, 0, 0, -PI / 2, 0), o.gableCol);
    }
    return rise;
  }
  // laje com platibanda e o "telhado vivo"
  function laje(x0, x1, z0, z1, y, o = {}) {
    const w = x1 - x0, d = z1 - z0, col = o.col || C('#ddd');
    bx('slab', LAJE, (x0 + x1) / 2, y + .08, (z0 + z1) / 2, w - .2, .16, d - .2);
    const ph = o.parapet ?? .7;
    if (ph > 0) {
      bx('wall', col, (x0 + x1) / 2, y + ph / 2, z0 + .12, w, ph, .24); bx('wall', col, (x0 + x1) / 2, y + ph / 2, z1 - .12, w, ph, .24);
      bx('wall', col, x0 + .12, y + ph / 2, (z0 + z1) / 2, .24, ph, d); bx('wall', col, x1 - .12, y + ph / 2, (z0 + z1) / 2, .24, ph, d);
      bx('trim', TRIM, (x0 + x1) / 2, y + ph + .05, z0 + .12, w + .1, .1, .32);
    }
    const stuff = o.stuff ?? 1;
    if (stuff > 0) {
      const n = Math.max(1, Math.round(w / 6));
      for (let i = 0; i < n; i++) tank(x0 + (i + .5) * w / n + (R() - .5) * 1.2, y + .16, z0 + 1.2 + R() * Math.max(.1, d - 2.4), .55 + R() * .2, R() < .6);
      if (w > 4 && d > 4 && R() < .75) varal(x0 + w * (.3 + R() * .4), y + .16, z0 + d * (.4 + R() * .3), Math.min(3.4, w - 1.2), R() < .5 ? 0 : PI / 2);
      if (R() < .6) antenna(x0 + .8 + R() * (w - 1.6), y + .16, z1 - .9, 2 + R());
      if (R() < .35) dish(x0 + .9 + R() * (w - 1.8), y + .16, z0 + .9 + R() * (d - 1.8));
      if (R() < .4) acUnit(x0 + .9 + R() * (w - 1.8), y + .5, z0 + 1 + R() * (d - 2), R() * PI);
    }
  }
  // fio pendurado entre dois pontos (catenária)
  function wire(a, b, sag = .5, r = .022) {
    const pts = []; for (let k = 0; k <= 14; k++) { const t = k / 14; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - Math.sin(t * PI) * sag, a.z + (b.z - a.z) * t)); }
    B.add('wire', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, r, 4), new THREE.Matrix4(), C('#111'));
  }

  // ------------------------------------------------ prédios da fileira da frente (posições dos eventos do filme)
  const bodies = [];
  function storeTint(k) { return k === 'tv' ? [.55, .7, 1] : k === 'cool' ? [.9, .95, 1] : [1, .72, .42]; }
  function addWin(o) { out.windows.push(o); return out.windows.length - 1; }
  /* {name, x0, x1, d, color, floors, fh, gh, cols, winW, winH, ground:[...], parapet, kinds, story, roof:'laje'|'telha'|'galpao'|'none', dress:{shutter, grade, ac}, zf, face, front } */
  function building(Bd) {
    const zf = Bd.zf ?? ZF, front = Bd.front !== false, w = Bd.x1 - Bd.x0, holes = [], gh = Bd.gh ?? 4, fh = Bd.fh ?? 3.4, n = Bd.floors ?? 0;
    const H = gh + n * fh, Hw = H + (Bd.parapet ?? .9), col = Bd.colC || jit(Bd.color, .04), back = !front;
    const tw = (...a) => { if (front) twinRect(...a); };
    for (const g of (Bd.ground || [])) {
      const y = g.y ?? .2; holes.push({ x: g.x, y, w: g.w, h: g.h });
      const cx = Bd.x0 + g.x + g.w / 2, cyy = y + g.h / 2;
      if (g.type === 'door') {
        const iw = addWin({ c: new THREE.Vector3(cx, cyy, zf + .38), rot: PI, w: g.w, h: g.h, d: 3.2, seed: R(), kind: g.kind ?? 7, tint: storeTint(g.tint), curt: 0, b: Bd.name, tag: g.id || 'door', back });
        const piv = new THREE.Group(); piv.position.set(Bd.x0 + g.x + g.w - .02, y, zf + .12); scene.add(piv);
        const leafM = g.glass ? M({ color: 0x1a1c20, roughness: .15, metalness: .3 }) : M({ color: C(g.leaf || '#4b3b2e'), roughness: .55 });
        const leaf = box(g.w - .06, g.h - .04, .1, leafM, -(g.w - .06) / 2, (g.h - .04) / 2, 0, piv);
        if (g.glass) box(g.w - .26, g.h * .7, .11, M({ color: g.frame || 0x3b0f4a, roughness: .5 }), 0, 0, 0, leaf);
        else { box(g.w * .62, g.h * .32, .03, leafM, 0, g.h * .18, -.06, leaf); box(g.w * .62, g.h * .32, .03, leafM, 0, -g.h * .2, -.06, leaf); }
        box(.08, .08, .14, mats.metal, -(g.w - .06) / 2 + .18, 0, -.08, leaf);
        if (g.id) out.doors[g.id] = { piv, win: iw, x: cx, w: g.w, h: g.h };
        tw(cx - g.w / 2, y, cx + g.w / 2, y + g.h, TZ, Bd.name, 'w' + iw);
        bx('trim', TRIM, cx, y + g.h + .12, zf - .02, g.w + .3, .2, .1);
        bx('conc', CONC, cx, .14, zf - .35, g.w + .4, .1, .7);                                    // degrau
      } else if (g.type === 'garage') {
        const iw = addWin({ c: new THREE.Vector3(cx, cyy, zf + .38), rot: PI, w: g.w, h: g.h, d: 6, seed: R(), kind: 8, tint: [1, .86, .66], curt: 0, b: Bd.name, tag: 'garage' });
        const sh = new THREE.Group(); sh.position.set(cx, y + g.h, zf + .16); scene.add(sh);
        const sm = M({ color: 0x8f9296, metalness: .6, roughness: .55, normalMap: tex.slats.clone(), normalScale: V2(.55, .55) });
        sm.normalMap.needsUpdate = true; sm.normalMap.wrapS = sm.normalMap.wrapT = THREE.RepeatWrapping; sm.normalMap.repeat.set(1, g.h / 8); sm.normalMap.anisotropy = 16;
        const sp = add(new THREE.PlaneGeometry(g.w - .04, g.h).translate(0, -g.h / 2, 0), sm, 0, 0, 0, sh); sp.rotation.y = PI;
        box(g.w + .5, .75, .7, M({ color: 0x2b2d30, metalness: .7, roughness: .45 }), cx, y + g.h + .38, zf - .18, scene, .1);
        out.anim.shutter = { group: sh, plane: sp, mat: sm, h: g.h, win: iw };
        tw(cx - g.w / 2, y, cx + g.w / 2, y + g.h, TZ, Bd.name, 'w' + iw);
      } else if (g.type === 'roll') {   // porta de aço de enrolar fechada (comércio do bairro)
        holes.pop();
        bx('galv', C('#a3a6a8').multiplyScalar(.85 + R() * .3), cx, cyy, zf - .06, g.w, g.h, .08);
        bx('dark', DARK, cx, y + g.h + .3, zf - .2, g.w + .3, .55, .5);
      } else {
        const iw = addWin({ c: new THREE.Vector3(cx, cyy, zf + .38), rot: PI, w: g.w, h: g.h, d: g.d || 3.6, seed: R(), kind: g.kind ?? 7, tint: storeTint(g.tint), curt: 0, b: Bd.name, tag: g.id || 'shop', back });
        if (g.id) out.nodes[g.id] = iw;
        tw(cx - g.w / 2, y, cx + g.w / 2, y + g.h, TZ, Bd.name, 'w' + iw);
        winDress(cx, y, g.w, g.h, zf, { frame: g.frame ? C(g.frame) : TRIM, grade: g.grade });
      }
    }
    const cols = Bd.cols || [], ww = Bd.winW ?? 1.15, wh = Bd.winH ?? 1.75, dr = Bd.dress || {};
    for (let f = 0; f < n; f++) {
      const yb = gh + f * fh + .95;
      cols.forEach((cxr, ci) => {
        const ks = Bd.kinds ? Bd.kinds[(f * cols.length + ci) % Bd.kinds.length] : Math.floor(R() * 7);
        const story = Bd.story && Bd.story[`${f},${ci}`];
        const kind = story ? story.kind : ks, wdt = story?.w ?? ww;
        holes.push({ x: cxr - wdt / 2, y: yb, w: wdt, h: wh });
        const c = new THREE.Vector3(Bd.x0 + cxr, yb + wh / 2, zf + .38), cr = R() < .6 ? R() : 0;
        const id = addWin({ c, rot: PI, w: wdt, h: wh, d: kind === 10 ? 4.4 : 3.6, seed: R(), kind, tint: story?.tv ? [.55, .7, 1] : [1, .68 + R() * .12, .38 + R() * .12], curt: kind === 10 ? 0 : cr, b: Bd.name, f, ci, tag: story?.id || '', back });
        if (story?.id) out.nodes[story.id] = id;
        winDress(c.x, yb, wdt, wh, zf, { frame: dr.frame ? C(dr.frame) : TRIM, shutter: dr.shutter ? C(dr.shutter) : null, grade: dr.grade && f === 0, ac: dr.ac && R() < dr.ac && story?.id !== 'first' });
        tw(c.x - wdt / 2, yb, c.x + wdt / 2, yb + wh, TZ, Bd.name, 'w' + id);
        if (Bd.balcony && Bd.balcony(f, ci)) {
          bx('slab', CONC, c.x, yb - .1, zf - .55, wdt + 1, .14, 1.1);
          for (let k = 0; k <= 8; k++) bx('dark', IRON, c.x - (wdt + .9) / 2 + k * (wdt + .9) / 8, yb + .38, zf - 1.05, .04, .9, .04);
          bx('dark', IRON, c.x, yb + .83, zf - 1.05, wdt + 1, .06, .06);
          if (R() < .5) cy('paint', C(pick(['#b5523b', '#3d6b3a', '#c9a227'])), c.x + (R() - .5) * wdt, yb + .2, zf - .8, .18, .3, cyl12);   // vaso
        }
      });
    }
    holesWall(Bd.x0, zf, w, Hw, holes, col, .38, Bd.wallKey || 'wall');
    // corpo recuado (não briga com o plano das janelas)
    if (!Bd.noBody) { bx(Bd.wallKey || 'wall', col, Bd.x0 + w / 2, H / 2, zf + .44 + (Bd.d - .44) / 2, w, H, Bd.d - .44); }
    // frisos de andar e embasamento
    if (Bd.bands !== false) for (let f = 1; f <= n; f++) bx('trim', TRIM, Bd.x0 + w / 2, gh + (f - 1) * fh + .2, zf - .05, w, .16, .12);
    if (Bd.cornice) bx('trim', TRIM, Bd.x0 + w / 2, gh - .1, zf - .15, w + .3, .3, .45);
    // relógio de luz (padrão de entrada) e número
    if (Bd.meter !== false) bx('paint', C('#c8ccce'), Bd.x0 + (Bd.meterX ?? .6), 1.6, zf - .1, .55, .8, .2);
    // telhado
    const roof = Bd.roof || 'laje';
    if (roof === 'laje') laje(Bd.x0, Bd.x1, zf + .1, zf + Bd.d, H, { col, parapet: Hw - H, stuff: Bd.roofStuff === false ? 0 : 1 });
    else if (roof === 'telha') {
      bx('slab', LAJE, Bd.x0 + w / 2, H + .05, zf + Bd.d / 2, w, .1, Bd.d);
      roofGable(Bd.x0, Bd.x1, zf, zf + Bd.d, H, { gableCol: col, over: .5 });
    } else if (roof === 'galpao') {
      const ph = Hw - H;
      bx('wall', col, Bd.x0 + w / 2, H + ph / 2, zf + .12, w, ph, .24);
      for (const sx of [Bd.x0 + .12, Bd.x1 - .12]) bx('wall', col, sx, H + ph / 2, zf + Bd.d / 2, .24, ph, Bd.d);
      roofGable(Bd.x0 + .3, Bd.x1 - .3, zf + .4, zf + Bd.d, H - .1, { key: 'fibro', col: C('#b9bab4'), over: .2, pitch: .2 });
      bx('trim', TRIM, Bd.x0 + w / 2, Hw + .05, zf + .12, w + .1, .1, .32);
    }
    if (front) { twinRect(Bd.x0, 0, Bd.x1, Hw + .18, TZ, Bd.name); twin(Bd.x0, gh - .1, TZ, Bd.x1, gh - .1, TZ, Bd.name); }
    return { H, Hw, w, col };
  }

  const P = (k, w, ...a) => ({ x: k, w, ...Object.assign({}, ...a) });
  // 1) prédio A: residencial de 5 andares, sacadas com grade, ar-condicionado
  building({ name: 'aptA', x0: -58, x1: -42, d: 12, color: '#8ea7b8', floors: 5, cols: [2.4, 6.1, 9.9, 13.6], cornice: true, dress: { ac: .35, grade: true },
    ground: [P(1.3, 1.7, { type: 'door', h: 3.1, kind: 0, tint: 'warm', id: 'aptAdoor', leaf: '#33424f' }), P(5, 1.6, { type: 'win', h: 2, y: 1.2, kind: 5, grade: true }), P(9.2, 5.6, { type: 'win', h: 2.2, y: 1.0, kind: 7 })],
    balcony: (f, c) => f >= 1 && f <= 3 && (c === 1 || c === 2),
    story: { '1,0': { kind: 1, id: 'st1' }, '2,3': { kind: 2, id: 'st2' }, '3,1': { kind: 4, tv: true, id: 'st3' }, '0,2': { kind: 3, id: 'st4' } } });
  // casa de máquinas + caixa d'água coletiva no topo do prédio A
  bx('wall', C('#8ea7b8'), -50, 23.7, 16, 6, 3.2, 4.6); laje(-53, -47, 13.7, 18.3, 25.3, { col: C('#8ea7b8'), parapet: .4, stuff: 0 });
  tank(-51.6, 25.4, 16, .7, false); tank(-48.4, 25.4, 16, .7, false); antenna(-44, 21.9, 18.5, 3.2); dish(-56, 21.9, 12);
  // 2) Péçaí: fachada clara, faixa roxa, toldo, vitrine (gotas); em cima mora alguém (laje com varal)
  building({ name: 'pecai', x0: -40, x1: -28, d: 10, color: '#efe9df', floors: 1, gh: 4.2, cols: [3, 9], kinds: [3, 5], dress: { ac: .5 },
    ground: [P(.9, 7.2, { type: 'win', y: .55, h: 2.75, kind: 9, d: 4.5, tint: 'cool', id: 'pecaiDisplay', frame: '#3b0f4a' }), P(8.9, 1.7, { type: 'door', h: 3.1, kind: 7, tint: 'cool', id: 'pecaiDoor', glass: true, frame: 0x3b0f4a })] });
  const peSign = M({ map: TX.signTex('PÉÇAÍ', { bg: '#3b0f4a', fg: '#fbf8f3', font: 'IT', weight: 600, ls: 18, size: 150, sub: 'AÇAÍ · CUPUAÇU', subFg: '#a84bc4', subSize: 34 }), emissive: 0xffffff, roughness: .5 });
  peSign.emissiveMap = peSign.map; peSign.emissiveIntensity = 0;
  box(10.5, 1.15, .25, peSign, -34, 3.85, ZF - .2); out.anim.peSign = peSign;
  const awn = add(new THREE.PlaneGeometry(11.2, 2.2), M({ color: 0x3b0f4a, roughness: .8, side: THREE.DoubleSide }), -34, 3.45, ZF - .95); awn.rotation.x = -PI / 2 + .55;
  bx('paint', C('#439850'), -34, 2.95, ZF - 1.9, 11.2, .25, .05);
  // 3) Katraka: galpão com platibanda e telhado de fibrocimento atrás, porta de aço grande
  building({ name: 'katraka', x0: -26, x1: -8, d: 14, color: '#efe6d3', floors: 0, gh: 7.6, parapet: 1.3, roof: 'galpao', meterX: 12.4,
    ground: [P(3.2, 8.4, { type: 'garage', h: 5.3, y: .2 }), P(13.2, 1.6, { type: 'door', h: 3, kind: 5, tint: 'warm', id: 'katrakaDoor', leaf: '#9C5228' }), P(15.4, 1.8, { type: 'win', h: 1.8, y: 3.4, kind: 5, grade: true })] });
  bx('paint', C('#9C5228'), -17, 6.4, ZF - .02, 18.05, .9, .05);
  const kaSign = M({ map: TX.signTex('KATRAKA', { bg: '#efe6d3', fg: '#9C5228', font: 'IT', weight: 600, ls: 22, size: 150, sub: 'ESPECIALIZADA VW A AR', subFg: '#231912', subSize: 30, border: '#9C5228', bw: 8 }), roughness: .6, emissive: 0xffffff, emissiveIntensity: 0 });
  kaSign.emissiveMap = kaSign.map; box(9.5, 1.5, .2, kaSign, -17, 7.9, ZF - .18); out.anim.kaSign = kaSign;
  const fan = new THREE.Group(); fan.position.set(-12, 9.6, ZF + 7); scene.add(fan);
  add(new THREE.CylinderGeometry(1.1, 1.2, .9, 24, 1, true), mats.metal, 0, 0, 0, fan);
  const blades = new THREE.Group(); blades.position.y = .3; fan.add(blades);
  for (let i = 0; i < 5; i++) { const bl = box(.95, .04, .3, mats.metal, .5, 0, 0, blades); bl.rotation.x = .5; const pv = new THREE.Group(); pv.rotation.y = i / 5 * PI * 2; pv.add(bl); blades.add(pv); }
  out.anim.fan = blades;
  // 4) Andrade Ferro e Aço: galpão de chapa ondulada, dente de serra
  const an = building({ name: 'andrade', x0: -6, x1: 16, d: 16, color: '#8e9aad', colC: C('#9aa6b5'), wallKey: 'galv', floors: 0, gh: 8.2, parapet: .3, roofStuff: false, bands: false, meterX: 21,
    ground: [P(2, 1.6, { type: 'door', h: 3, kind: 5, tint: 'cool', id: 'andradeDoor', leaf: '#0356C5' }), P(5.2, 8.2, { type: 'win', h: 5.6, y: .2, kind: 7, d: 7, tint: 'cool', id: 'andradeBay' }), P(15, 5.6, { type: 'win', h: 1.3, y: 6.2, kind: 7, tint: 'cool' })] });
  for (let i = 0; i < 3; i++) {
    const tg = new THREE.Shape(); tg.moveTo(0, 0); tg.lineTo(5.3, 0); tg.lineTo(5.3, 2.6); tg.lineTo(0, 0);
    B.add('galv', new THREE.ExtrudeGeometry(tg, { depth: 15.6, bevelEnabled: false }), T(-5.8 + i * 7.2, 8.5, ZF + .2), C('#9aa6b5'));
    bx('glass', null, -.5 + i * 7.2, 9.7, ZF + 8, .1, 2.4, 15.4);
  }
  const anSign = M({ map: TX.signTex('ANDRADE FERRO E AÇO', { bg: '#0356C5', fg: '#FFC21A', font: 'IT', weight: 600, ls: 6, size: 96 }), roughness: .55, emissive: 0xffffff, emissiveIntensity: 0 });
  anSign.emissiveMap = anSign.map; box(14, 1.25, .2, anSign, 5, 7.35, ZF - .2); out.anim.anSign = anSign;
  const stripM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .76, .1).multiplyScalar(4) });
  const strip = add(new THREE.BoxGeometry(1, .09, .09), stripM, -6, 8.38, ZF - .12); strip.geometry.translate(.5, 0, 0); strip.scale.x = .001;
  out.anim.strip = strip;
  const rebC = C('#7a4a2c');
  for (let b = 0; b < 2; b++) for (let k = 0; k < 14; k++) cy('metal', rebC, 12.4 + (k % 5) * .13 + b * .1, .35 + Math.floor(k / 5) * .12 + b * .5, 6.2 + (k % 3) * .1 - b * .5, .055, 9, cyl6, 0, .03 * b, PI / 2);
  // 5) a lojinha (sobrado terracota, veneziana verde, telha): o dono trabalha no 1º andar
  building({ name: 'loja', x0: 18, x1: 30, d: 10, color: '#b2603f', floors: 2, gh: 4.3, cols: [2.6, 6, 9.4], cornice: true, roof: 'telha', parapet: .25, dress: { shutter: '#3f6b4f', frame: '#efe6d3' },
    story: { '0,1': { kind: 10, id: 'first', w: 1.5 }, '0,0': { kind: 6, id: 'lojaL' }, '0,2': { kind: 3, id: 'lojaR' }, '1,1': { kind: 0 } },
    ground: [P(.9, 3.4, { type: 'win', h: 2.5, y: .7, kind: 7, tint: 'warm', id: 'lojaVit1' }), P(5.15, 1.7, { type: 'door', h: 3.15, kind: 7, tint: 'warm', id: 'lojaDoor', leaf: '#2f4a3c' }), P(7.7, 3.4, { type: 'win', h: 2.5, y: .7, kind: 7, tint: 'warm', id: 'lojaVit2' })] });
  const stripes = document.createElement('canvas'); stripes.width = 256; stripes.height = 32; { const x = stripes.getContext('2d'); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#efe6d3' : '#2f5a46'; x.fillRect(i * 16, 0, 16, 32); } }
  const stT = new THREE.CanvasTexture(stripes); stT.colorSpace = THREE.SRGBColorSpace;
  const awn2 = add(new THREE.PlaneGeometry(12, 2), M({ map: stT, roughness: .85, side: THREE.DoubleSide }), 24, 3.85, ZF - .85); awn2.rotation.x = -PI / 2 + .5;
  // 6) estação (prédio cívico ocre com torre do relógio, telhado de telha)
  const stone = '#d8b26e';
  building({ name: 'torre', x0: 32, x1: 42, d: 10, color: stone, floors: 2, gh: 4.4, cols: [2.6, 7.4], kinds: [5, 6], cornice: true, roof: 'telha', parapet: .3, dress: { frame: '#f3ede0' }, meter: false,
    ground: [P(4.1, 1.8, { type: 'door', h: 3.3, kind: 7, tint: 'warm', id: 'torreDoor', leaf: '#3a2a20' })] });
  const tw = new THREE.Group(); tw.position.set(37, 12.5, ZF + 5); scene.add(tw);
  const stoneM = worldMat({ color: C(stone), map: tex.plaster.map, normalMap: tex.plaster.normal, normalScale: V2(.4, .4), roughness: 1 }, { ws: 1 / 14, grime: .6, streak: .9 });
  box(6, 12, 6, stoneM, 0, 6, 0, tw, .06);
  const trimM = worldMat({ color: 0xf3ede0, map: tex.plaster.map, roughness: .8 }, { ws: 1 / 20, grime: .4, streak: .4 });
  box(6.5, .35, 6.5, trimM, 0, 12.1, 0, tw); box(6.5, .35, 6.5, trimM, 0, .2, 0, tw); box(6.3, .25, 6.3, trimM, 0, 4.2, 0, tw);
  for (const [sx, sz] of [[-3.02, -3.02], [3.02, -3.02], [-3.02, 3.02], [3.02, 3.02]]) box(.35, 12, .35, trimM, sx, 6, sz, tw);
  const roofT = add(new THREE.ConeGeometry(4.6, 5.5, 4, 1), M({ color: 0x4f5a5e, roughness: .55, metalness: .3 }), 0, 15, 0, tw); roofT.rotation.y = PI / 4;
  add(new THREE.CylinderGeometry(.06, .06, 2.4, 8), mats.metal, 0, 18.7, 0, tw);
  // mostrador de verdade (revisão): papel esmaltado envelhecido, algarismos romanos, trilho de minutos,
  // manchas e riscos; vidro abaulado na frente, ponteiros chanfrados de aço azulado e tampa de latão
  const dc = document.createElement('canvas'); dc.width = dc.height = 1024; { const x = dc.getContext('2d'), c0 = 512, rr = TX.rng(7);
    const g0 = x.createRadialGradient(c0 - 90, c0 - 120, 40, c0, c0, 510); g0.addColorStop(0, '#f6f0e1'); g0.addColorStop(.7, '#ece2cb'); g0.addColorStop(1, '#d9c9a6');
    x.fillStyle = g0; x.beginPath(); x.arc(c0, c0, 508, 0, 7); x.fill();
    for (let i = 0; i < 70; i++) { const a = rr() * 7, d = Math.sqrt(rr()) * 470, r = 4 + rr() * 26; const sp = x.createRadialGradient(c0 + Math.cos(a) * d, c0 + Math.sin(a) * d, 0, c0 + Math.cos(a) * d, c0 + Math.sin(a) * d, r);
      sp.addColorStop(0, `rgba(140,104,60,${.05 + rr() * .09})`); sp.addColorStop(1, 'rgba(140,104,60,0)'); x.fillStyle = sp; x.fillRect(0, 0, 1024, 1024); }
    x.strokeStyle = 'rgba(90,70,45,.10)'; x.lineWidth = 1; for (let i = 0; i < 40; i++) { const a = rr() * 7, d = rr() * 440, l = 20 + rr() * 90; x.beginPath(); x.moveTo(c0 + Math.cos(a) * d, c0 + Math.sin(a) * d); x.lineTo(c0 + Math.cos(a) * d + Math.cos(a + 1.3) * l, c0 + Math.sin(a) * d + Math.sin(a + 1.3) * l); x.stroke(); }
    x.strokeStyle = '#26211b'; x.lineWidth = 3; for (const r of [452, 418]) { x.beginPath(); x.arc(c0, c0, r, 0, 7); x.stroke(); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2, big = i % 5 === 0; x.lineWidth = big ? 7 : 2.5; x.beginPath(); x.moveTo(c0 + Math.sin(a) * (big ? 410 : 420), c0 - Math.cos(a) * (big ? 410 : 420)); x.lineTo(c0 + Math.sin(a) * 450, c0 - Math.cos(a) * 450); x.stroke(); }
    x.fillStyle = '#211c17'; x.font = '600 92px Georgia, "Times New Roman", serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const RN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; x.save(); x.translate(c0 + Math.sin(a) * 340, c0 - Math.cos(a) * 340); x.rotate(a); x.scale(i === 0 ? .82 : .9, 1); x.fillText(RN[i], 0, 4); x.restore(); }
    x.strokeStyle = 'rgba(38,33,27,.55)'; x.lineWidth = 2; x.beginPath(); x.arc(c0, c0, 262, 0, 7); x.stroke();
    const g1 = x.createRadialGradient(c0, c0, 380, c0, c0, 512); g1.addColorStop(0, 'rgba(60,45,25,0)'); g1.addColorStop(1, 'rgba(60,45,25,.28)'); x.fillStyle = g1; x.beginPath(); x.arc(c0, c0, 508, 0, 7); x.fill(); }
  const dT = new THREE.CanvasTexture(dc); dT.colorSpace = THREE.SRGBColorSpace; dT.anisotropy = 8;
  const dialM = M({ map: dT, emissive: 0xfff1d6, emissiveMap: dT, emissiveIntensity: 0, roughness: .62 });
  const dial = add(new THREE.CircleGeometry(2.25, 64), dialM, 0, 7.6, -3.06, tw); dial.rotation.y = PI;
  const bronzeM = M({ color: 0x5a4a34, metalness: .8, roughness: .38 });
  add(new THREE.TorusGeometry(2.3, .14, 12, 64), bronzeM, 0, 7.6, -3.05, tw);
  add(new THREE.TorusGeometry(2.42, .05, 8, 64), bronzeM, 0, 7.6, -3.02, tw);
  const hands = { h: new THREE.Group(), m: new THREE.Group() };
  const handM = M({ color: 0x15171d, metalness: .65, roughness: .3 });
  const handGeo = (L, w) => { const sh = new THREE.Shape(); sh.moveTo(-w * .45, -.32); sh.lineTo(w * .45, -.32); sh.lineTo(w * .5, L * .55); sh.lineTo(w * 1.1, L * .62); sh.lineTo(0, L); sh.lineTo(-w * 1.1, L * .62); sh.lineTo(-w * .5, L * .55); sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 1 }); };
  for (const [k, L, wdt] of [['h', 1.3, .12], ['m', 1.95, .075]]) { hands[k].position.set(0, 7.6, -3.12 - (k === 'm' ? .07 : 0)); tw.add(hands[k]); const hm = add(handGeo(L, wdt), handM, 0, 0, 0, hands[k]); hm.rotation.y = PI; }
  add(new THREE.CylinderGeometry(.11, .13, .1, 20).rotateX(PI / 2), M({ color: 0xb08a4a, metalness: .9, roughness: .28 }), 0, 7.6, -3.25, tw);
  const glassC = add(new THREE.SphereGeometry(9.34, 48, 6, 0, PI * 2, 0, .2455), M({ color: 0xffffff, transparent: true, opacity: .12, roughness: .03, metalness: 1, envMapIntensity: 1.6, depthWrite: false }), 0, 7.6, 5.94, tw, false);
  glassC.rotation.x = -PI / 2; glassC.receiveShadow = false;
  out.anim.clock = { hands, dialM, center: new THREE.Vector3(37, 20.1, ZF + 1.9) };
  const TT = ZF + 1.94; twin(34, 12.5, TT, 34, 24.5, TT, 'torre'); twin(40, 12.5, TT, 40, 24.5, TT, 'torre'); twin(34, 24.5, TT, 37, 30.2, TT, 'torre'); twin(37, 30.2, TT, 40, 24.5, TT, 'torre'); twin(34, 12.5, TT, 34, 12.5, TZ, 'torre'); twin(40, 12.5, TT, 40, 12.5, TZ, 'torre');
  for (let i = 0; i < 24; i++) { const a0 = i / 24 * PI * 2, a1 = (i + 1) / 24 * PI * 2; twin(37 + Math.sin(a0) * 2.3, 20.1 + Math.cos(a0) * 2.3, TT, 37 + Math.sin(a1) * 2.3, 20.1 + Math.cos(a1) * 2.3, TT, 'torre'); }
  // 7) prédio B (verde-sálvia), 4 andares, bar no térreo com mesa de plástico na calçada
  building({ name: 'aptB', x0: 44, x1: 58, d: 12, color: '#93b09a', floors: 4, cols: [2.5, 7, 11.5], cornice: true, dress: { ac: .4 },
    ground: [P(6.1, 1.8, { type: 'door', h: 3.1, kind: 0, tint: 'warm', id: 'aptBdoor', leaf: '#3c4a37' }), P(1, 3.2, { type: 'win', h: 2.4, y: .6, kind: 7, tint: 'warm', id: 'bar' }), P(9.8, 3.2, { type: 'roll', h: 3 })],
    balcony: (f, c) => f >= 1 && c !== 1,
    story: { '2,0': { kind: 1, id: 'st5' }, '1,2': { kind: 4, tv: true, id: 'st6' } } });
  const barSign = M({ map: TX.signTex('BAR DO ZÉ', { bg: '#c4302b', fg: '#fff3d6', font: 'IT', weight: 600, ls: 10, size: 120 }), emissive: 0xffffff, roughness: .5 });
  barSign.emissiveMap = barSign.map; barSign.emissiveIntensity = 0; box(4, .8, .15, barSign, 46.6, 3.5, ZF - .15); out.anim.barSign = barSign;
  // 8) vãos entre os prédios: muro, portão e corredor
  for (const [a, b] of [[-62, -58], [-42, -40], [-28, -26], [-8, -6], [16, 18], [30, 32], [42, 44], [58, 62]]) {
    const w = b - a, col = jit(pick(PAL));
    bx('wall', col, (a + b) / 2, 1.1, ZF + .15, w, 2.2, .3);
    bx('trim', TRIM, (a + b) / 2, 2.25, ZF + .15, w + .05, .1, .4);
    if (w <= 2.1) for (let k = 1; k < 6; k++) bx('dark', IRON, a + k * w / 6, 1.0, ZF + .02, .04, 1.9, .04);
  }

  // ------------------------------------------------ quintais atrás da fileira da frente (o que se vê de cima)
  const yardZ0 = [20, 18, 22, 24, 18, 18, 20];
  [[-58, -42], [-40, -28], [-26, -8], [-6, 16], [18, 30], [32, 42], [44, 58]].forEach(([a, b], i) => {
    const z0 = yardZ0[i], z1 = 27, w = b - a;
    bx('wall', C('#d8d0c0'), a + .1, .8, (z0 + z1) / 2, .2, 1.6, z1 - z0); bx('wall', C('#d8d0c0'), (a + b) / 2, .8, z1 - .1, w, 1.6, .2);
    if (z1 - z0 > 4 && R() < .8) {   // puxadinho de tijolo baiano com laje
      const pw = Math.min(w - 2, 3 + R() * 4), px = a + 1 + R() * (w - 2 - pw), pd = Math.min(z1 - z0 - 1, 3 + R() * 2);
      bx('brick', C('#ffffff'), px + pw / 2, 1.5, z0 + pd / 2, pw, 3, pd);
      laje(px, px + pw, z0, z0 + pd, 3, { col: C('#b56a48'), parapet: .3, stuff: 1 });
    }
    if (R() < .6) varal(a + w * (.35 + R() * .3), .1, z1 - 1.4, Math.min(3, w - 1.5), 0);
  });

  // ------------------------------------------------ 2ª fileira: sobrados do outro lado da rua de trás (recuo, muro, portão)
  {
    let x = -61.6;
    while (x < 60) {
      const w = Math.min(61.6 - x, 6 + Math.floor(R() * 6)); if (w < 3) break;
      const x0 = x, x1 = x + w, col = jit(pick(PAL)), floors = 1 + Math.floor(R() * 2.6), rec = 2.2, zf = Z2;
      const type = R(), roof = type < .45 ? 'telha' : 'laje';
      const ncol = Math.max(1, Math.floor(w / 2.6)), cols = []; for (let k = 0; k < ncol; k++) cols.push((k + .5) * w / ncol);
      const gr = []; const gwid = Math.min(3.2, w * .45);
      gr.push(P(.5, gwid, { type: R() < .6 ? 'roll' : 'win', h: 2.6, y: .2, kind: 5, grade: true }));
      if (w - gwid > 2.4) gr.push(P(w - 1.8, 1.3, { type: 'door', h: 2.8, kind: 0, leaf: pick(['#5b4636', '#2f4a3c', '#7a2e2e', '#2e3f5a']) }));
      const bd = building({ name: 'r2_' + x0.toFixed(0), x0, x1, d: 9, zf, front: false, meter: false, colC: col, floors, gh: 3.6, cols, roof, parapet: roof === 'laje' ? .7 : .2, dress: { ac: .25, grade: R() < .5, shutter: R() < .25 ? C(pick(['#3f6b4f', '#7a3e2a', '#2e4a6b'])) : null }, ground: gr, kinds: [0, 3, 5, 6, 1, 2, 4] });
      // puxadinho de tijolo em cima de algumas lajes
      if (roof === 'laje' && R() < .45) { const pw = w * (.4 + R() * .3); bx('brick', C('#ffffff'), x0 + .3 + pw / 2, bd.H + 1.5, zf + 4.5, pw, 3, 5); laje(x0 + .3, x0 + .3 + pw, zf + 2, zf + 7, bd.H + 3, { col: C('#b56a48'), parapet: .25 }); }
      // muro de recuo com portão (calçada da rua de trás)
      const mz = zf - rec;
      bx('wall', col.clone().multiplyScalar(.92), x0 + .6, .7, mz, 1.2, 1.4, .25); bx('wall', col.clone().multiplyScalar(.92), x1 - .6, .7, mz, 1.2, 1.4, .25);
      for (let k = 0; k <= Math.floor((w - 2.4) / .22); k++) bx('dark', IRON, x0 + 1.25 + k * .22, .85, mz, .04, 1.6, .04);
      bx('dark', IRON, (x0 + x1) / 2, 1.65, mz, w - 2.4, .06, .06);
      bx('slab', CONC, (x0 + x1) / 2, .06, zf - rec / 2, w, .12, rec);
      x = x1 + .25;
    }
  }

  // ------------------------------------------------ 3ª fileira e prédios altos (skyline do fundo): janela como textura, acende à noite
  const towers = [];
  function tower(x0, x1, z0, z1, floors, hex, o = {}) {
    const w = x1 - x0, d = z1 - z0, H = floors * 3.4, cols = Math.max(2, Math.round(w / 2.4)), dcols = Math.max(2, Math.round(d / 2.4));
    const style = o.style ?? Math.floor(R() * 4);
    const fa = TX.towerFacade(Math.floor(R() * 1e6), cols, floors, hex, { lit: o.lit ?? .42, balcony: o.balcony, ac: style !== 1, style });
    const fs = TX.towerFacade(Math.floor(R() * 1e6), dcols, floors, hex, { lit: (o.lit ?? .42) * .8, ac: style !== 1, style: style === 1 ? 1 : 0 });
    const mk = (f) => { const m = M({ map: f.map, emissiveMap: f.emissive, emissive: 0xffffff, emissiveIntensity: 0, roughness: .85 }); out.towerMats.push(m); return m; };
    const front = mk(fa), side = mk(fs), top = M({ color: LAJE, roughness: .95 });
    const m = add(new THREE.BoxGeometry(w, H, d), [side, side, top, top, front, front], (x0 + x1) / 2, H / 2, (z0 + z1) / 2, scene, false);
    towers.push(m);
    bx('tTrim', TRIM, (x0 + x1) / 2, H + .1, (z0 + z1) / 2, w + .2, .2, d + .2);
    // barrilete (caixa d'água coletiva) e antenas
    const bw = Math.min(w * .5, 5), bd2 = Math.min(d * .5, 4);
    bx('tWall', C(hex), (x0 + x1) / 2, H + 1.6, (z0 + z1) / 2, bw, 3.2, bd2); bx('tTrim', TRIM, (x0 + x1) / 2, H + 3.25, (z0 + z1) / 2, bw + .3, .15, bd2 + .3);
    if (R() < .7) { const ax = x0 + 1 + R() * (w - 2), az = z0 + 1 + R() * (d - 2), ah = 3 + R() * 3; cy('tMetal', C('#9ea3a8'), ax, H + ah / 2, az, .05, ah, cyl6); for (let k = 0; k < 4; k++) bx('tMetal', C('#9ea3a8'), ax, H + ah - .3 - k * .3, az, 1.3 - k * .2, .04, .04, R() * PI); }
    if (o.balcony) for (let f = 1; f < floors; f++) bx('tTrim', TRIM, (x0 + x1) / 2, f * 3.4 + .05, z0 - .3, w, .12, .6);
    return m;
  }
  // 3ª fileira (meia altura)
  { let x = -61; while (x < 57) { const w = 6 + R() * 7, x1 = Math.min(61, x + w); tower(x, x1, 49 + R() * 3, 58, 3 + Math.floor(R() * 5), pick(['#e8dcc4', '#d99a7c', '#c9d1d3', '#e3c9a8', '#b8c6b0', '#9c4f3c', '#efe8da', '#e2c17a', '#8fa3ad']), { lit: .5 }); x = x1 + 2 + R() * 4; } }
  // prédios altos
  [[-58, -48, 64, 73, 11, 0], [-36, -26, 68, 78, 15, 1], [-14, -4, 63, 72, 9, 3], [8, 18, 69, 79, 16, 2], [30, 40, 64, 73, 12, 0], [50, 60, 70, 80, 14, 3],
   [-48, -37, 85, 95, 19, 2], [-24, -13, 88, 97, 13, 0], [-2, 9, 86, 96, 20, 1], [20, 30, 85, 94, 17, 3], [40, 50, 88, 97, 19, 2]]
    .forEach(([a, b, z0, z1, f, st], i) => tower(a, b, z0, z1, f, ['#efe8da', '#d99a7c', '#9c4f3c', '#e6d3b8', '#c3ccd1', '#b0573f', '#e9e1d0', '#8fa3ad', '#f1ece3', '#c46e52', '#d8c7a6'][i], { balcony: st === 0 || st === 2, lit: .38, style: st }));
  out.towers = towers;
  // rua de trás: postes (luz fixa à noite)
  for (const x of [-48, -24, 0, 24, 48]) {
    cy('conc', CONC, x, 4.6, 27.3, .13, 9.2, cyl12); bx('conc', CONC, x, 8.9, 27.9, .12, .12, 1.3);
    const bm = new THREE.MeshBasicMaterial({ color: 0x000000 }); const bl = add(new THREE.PlaneGeometry(.35, .6), bm, x, 8.78, 28.5, scene, false); bl.rotation.x = PI / 2;
    out.backLamps.push({ bulbM: bm, pool: decal(x, 29.8, 10, 10, [1, .62, .3]) });
  }

  // ------------------------------------------------ postes de concreto da rua principal (as luzes dos eventos) + fiação
  const lampXs = [-50, -30, -10, 10, 30, 50];
  const poleTop = [];
  lampXs.forEach((x, i) => {
    const z = -6.9;
    B.add('conc', new THREE.CylinderGeometry(.13, .2, 11.4, 14), T(x, 5.7, z), CONC);
    bx('conc', CONC, x, 10.9, z, .14, .16, 2.4);                                                           // cruzeta
    for (const dz of [-1, 0, 1]) cy('paint', C('#d9d4c8'), x, 11.08, z + dz, .07, .2, cyl6);              // isoladores
    if (i % 2 === 0) { cy('metal', C('#8e9396'), x + .45, 9.2, z, .42, 1.2, cyl20); bx('metal', C('#8e9396'), x + .45, 9.85, z, .2, .1, .2); }   // transformador
    bx('dark', C('#3a3c3e'), x - .3, 7.1, z, .32, .5, .25);                                                // caixa de telefonia
    bx('paint', C('#2c5aa0'), x + .28, 3.4, z, .02, .45, .9);                                              // placa de rua azul
    const arm = new THREE.CatmullRomCurve3([new THREE.Vector3(x, 9.1, z), new THREE.Vector3(x, 9.6, z + .6), new THREE.Vector3(x, 9.75, z + 2), new THREE.Vector3(x, 9.6, z + 3.2)]);
    B.add('metal', new THREE.TubeGeometry(arm, 24, .065, 8), new THREE.Matrix4(), C('#8a8f94'));
    bx('metal', C('#7d8287'), x, 9.48, z + 3.4, .55, .22, 1.05);
    const bulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0) });
    const bulb = add(new THREE.PlaneGeometry(.4, .85), bulbM, x, 9.36, z + 3.4, scene, false); bulb.rotation.x = PI / 2;
    const pool = decal(x, z + 3.2, 13, 13, [1, .6, .3]);
    out.lamps.push({ x, y: 9.2, z: z + 3.4, bulbM, pool, i });
    poleTop.push(x);
  });
  // fios: 3 de média tensão na cruzeta, feixe de telefonia/internet mais baixo (o emaranhado de SP), ramais pras casas
  for (let i = 0; i < lampXs.length - 1; i++) {
    const a = lampXs[i], b = lampXs[i + 1], z = -6.9;
    for (const dz of [-1, 0, 1]) wire(new THREE.Vector3(a, 11.15, z + dz), new THREE.Vector3(b, 11.15, z + dz), .45, .02);
    if (i >= 3) { for (let k = 0; k < 6; k++) R(); continue; }   // (consome o sorteio igual, pro resto da cidade não mudar) de x 10 a 50 a câmera sobe pro relógio por entre os postes: o feixe de fios viraria faixa preta borrada
    for (let k = 0; k < 6; k++) wire(new THREE.Vector3(a, 9.95 + k * .1, z + (k - 2.5) * .05), new THREE.Vector3(b, 9.95 + k * .1, z + (k - 2.5) * .05), .35 + k * .05 + R() * .1, .028);
    if (i % 2 === 1) { const cxl = (a + b) / 2 + 3, L = new THREE.TorusGeometry(.45, .03, 4, 20); B.add('wire', L, T(cxl, 9.4, z, 0, 0, 0), C('#111')); }   // rolo de cabo
  }
  for (const [x0, x1, y1] of [[-50, -47, 20], [-50, -54, 14], [50, 47, 15.5], [50, 55, 12], [-30, -36, 8.6]]) wire(new THREE.Vector3(x0, 10.1, -6.9), new THREE.Vector3(x1, y1, ZF - .1), .45, .018);
  // fios da rua de trás
  for (let x = -48; x < 48; x += 24) for (let k = 0; k < 3; k++) wire(new THREE.Vector3(x, 8.4 + k * .15, 27.3), new THREE.Vector3(x + 24, 8.4 + k * .15, 27.3), .6 + k * .1, .022);

  // ------------------------------------------------ árvores de espuma (aglomerado de tufos, cor por tufo)
  const FOAM = [['#3f5a2c', '#52703a', '#2f4723', '#61803f'], ['#4a6a35', '#5d7f3f', '#3a5229', '#6f8f47']];
  // árvore de espuma de maquete: tronco que abre em galhos e copa feita de dezenas de tufos pequenos
  // (o tufo grande facetado parecia brócolis de jogo). Sorteio próprio por árvore: o R() da cidade é
  // consumido igual ao da v2, então o resto da cidade não muda.
  function treeAt(x, z, s = 1, kind = 0) {
    cy('foam', C('#4a3828'), x, 1.6 * s, z, .14 * s, 3.2 * s, cyl6);
    const pal = kind === 2 ? ['#e8b923', '#f2cf3a', '#d9a41c', '#f5d95c'] : kind === 3 ? ['#a86bb3', '#c084c9', '#8f5a9b', '#d1a0d6'] : FOAM[kind];
    for (let k = 0; k < 16; k++) { R(); R(); R(); R(); for (let v = 0; v < 240; v++) R(); pick(pal); }   // mesmo consumo da v2
    const r = TX.rng(Math.floor((x + 100) * 131 + (z + 100) * 7919));
    const bark = C('#4a3828'), cy0 = 4.3 * s;
    const lobes = 4 + Math.floor(r() * 2), L = [];
    for (let i = 0; i < lobes; i++) {
      const a = i / lobes * PI * 2 + r() * .9, rr = (.7 + r() * .5) * s, ly = cy0 + (r() - .3) * 1.3 * s;
      const lx = x + Math.cos(a) * rr, lz = z + Math.sin(a) * rr; L.push([lx, ly, lz, (.95 + r() * .35) * s]);
      // galho do tronco até o lóbulo
      const y0 = 2.3 * s + r() * .5 * s, dx = lx - x, dy = ly - .4 * s - y0, dz = lz - z, len = Math.hypot(dx, dy, dz);
      const g = new THREE.CylinderGeometry(.035 * s, .07 * s, len, 5); g.translate(0, len / 2, 0);
      const m = new THREE.Matrix4().lookAt(new THREE.Vector3(), new THREE.Vector3(dx, dy, dz), new THREE.Vector3(0, 0, 1));
      m.multiply(new THREE.Matrix4().makeRotationX(PI / 2)); m.setPosition(x, y0, z);
      B.add('foam', g, m, bark);
    }
    L.push([x, cy0 + .9 * s, z, 1.05 * s]);
    for (const [lx, ly, lz, lr] of L) {
      const n = 13;
      for (let k = 0; k < n; k++) {
        // tufos na casca do lóbulo (copa "fechada" por fora, sem miolo desperdiçado)
        const u = r() * 2 - 1, ph = r() * PI * 2, sq = Math.sqrt(1 - u * u), d = lr * (.55 + r() * .45);
        const ox = Math.cos(ph) * sq * d, oy = u * d * .8, oz = Math.sin(ph) * sq * d, cr = (.3 + r() * .22) * s;
        const g = new THREE.IcosahedronGeometry(1, 1), pa = g.attributes.position;
        for (let v = 0; v < pa.count; v++) { const f = .8 + r() * .35; pa.setXYZ(v, pa.getX(v) * f, pa.getY(v) * f, pa.getZ(v) * f); }
        // claro em cima e pra fora, escuro embaixo e por dentro (luz que a copa bloqueia)
        const up = (ly + oy - (cy0 - 1.2 * s)) / (3.4 * s), out = d / lr;
        const shade = .5 + .38 * Math.min(1, Math.max(0, up)) + .22 * out + (r() - .5) * .12;
        B.add('foam', g, T(lx + ox, ly + oy, lz + oz, r() * 3, r() * 3, 0, cr, cr * .85, cr), C(pal[Math.floor(r() * pal.length)]).multiplyScalar(shade));
      }
    }
  }
  [[-54, -21], [-44, -25], [-31, -22], [8, -24.5], [31, -28], [37, -24], [46, -22], [57, -26], [-60, -27]].forEach(([x, z], i) => treeAt(x, z, .9 + R() * .35, i % 2));
  treeAt(-38, -26.5, 1.0, 2); treeAt(-20, -26, 1.05, 3);                                           // ipê amarelo e ipê roxo
  [[-13, 21], [16.5, 19.5], [43, 21.5], [-36, 24], [26, 25]].forEach(([x, z], i) => treeAt(x, z, 1.1, i % 2));
  for (const x of [-56, -36, -12, 12, 36, 56]) treeAt(x + 3, 33.7, .95, 1);                         // árvores da calçada da rua de trás
  for (let x = -58; x < 60; x += 4.3) { const g = new THREE.IcosahedronGeometry(1, 1); B.add('foam', g, T(x + R(), .45, -12.2 + R() * .8, 0, 0, 0, .55 + R() * .3, .4, .55), C(pick(FOAM[0]))); }
  // tufos de grama alta na beira do trilho
  for (let k = 0; k < 140; k++) { const g = new THREE.ConeGeometry(.12, .5 + R() * .4, 4); B.add('foam', g, T(-61 + R() * 122, .3, -19.5 + R() * 1.6 + (R() < .5 ? 0 : 6.5), (R() - .5) * .4, 0, (R() - .5) * .4), C(pick(['#7a8a4a', '#8d9a55', '#6b7a3f', '#a1a05c']))); }

  // ------------------------------------------------ gente (bonequinhos pintados)
  const SKIN = ['#e0b394', '#c68e6a', '#8d5a3c', '#5e3a26', '#f0c8a8'], CLOTH = ['#2c3e57', '#7a2a2a', '#d8c9a3', '#2d4a32', '#e8e4da', '#c9822b', '#4b3f72', '#1d1d1f', '#b84a62', '#3d7ea6'];
  function fig(x, z, ry = 0, o = {}) {
    const top = C(pick(CLOTH)), leg = C(pick(['#23324a', '#2b2b2b', '#5b5146', '#3c4a5c'])), sk = C(pick(SKIN)), hair = C(pick(['#1a1410', '#3b2a1c', '#6b4a2b', '#c9b38a']));
    const sit = o.sit, s = o.s ?? 1, M4 = (dx, dy, dz) => { const c = Math.cos(ry), sn = Math.sin(ry); return [x + c * dx + sn * dz, dy, z - sn * dx + c * dz]; };
    const p = (dx, dy, dz, w, h, d, col) => { const [px, py, pz] = M4(dx, dy, dz); B.add('fig', new RoundedBoxGeometry(w, h, d, 1, Math.min(w, d) * .3), T(px, py, pz, 0, ry, 0), col); };
    if (!sit) { p(-.11 * s, .45 * s, 0, .16 * s, .9 * s, .18 * s, leg); p(.11 * s, .45 * s, 0, .16 * s, .9 * s, .18 * s, leg); p(0, 1.22 * s, 0, .46 * s, .7 * s, .26 * s, top); p(-.31 * s, 1.2 * s, 0, .12 * s, .62 * s, .14 * s, top); p(.31 * s, 1.2 * s, 0, .12 * s, .62 * s, .14 * s, top); }
    else { p(0, .5, -.2, .44, .24, .5, leg); p(0, .95, 0, .44, .7, .26, top); p(-.11, .25, -.42, .15, .5, .16, leg); p(.11, .25, -.42, .15, .5, .16, leg); }
    const hy = (sit ? 1.45 : 1.72) * s, [hx, , hz] = M4(0, 0, 0);
    B.add('fig', new THREE.SphereGeometry(.17 * s, 10, 8), T(hx, hy, hz), sk); B.add('fig', new THREE.SphereGeometry(.18 * s, 10, 6, 0, PI * 2, 0, 1.4), T(hx, hy + .02, hz), hair);
  }
  [[-47, 6.4, 0], [-45.6, 6.8, 2.6], [-21, 6.4, .4], [3, 6.2, 0], [27.6, 6.5, -.3], [-36, -6.2, PI], [16, -6.4, 2.9], [-24.5, -6.0, 1.6], [38.5, 6.2, -.5], [39.2, 6.5, 2.5],
    [-58, 6.6, 1.2], [21, 6.8, 3.0], [-3, -6.3, PI * .8], [33, -6.2, 0], [-52, 27.6, 0], [-20, 33.7, 1], [5, 27.6, 2], [30, 33.8, 3], [52, 27.7, .5]].forEach(([x, z, r]) => fig(x, z, r));
  // bar: mesas e cadeiras de plástico na calçada (vermelho e amarelo), gente sentada
  for (const [x, cc] of [[46.2, '#c4302b'], [49.6, '#e8b923'], [53.2, '#c4302b']]) {
    const c = C(cc); cy('paint', c, x, .98, 6.6, .55, .06, cyl20); cy('paint', c, x, .55, 6.6, .06, .85, cyl6);
    for (const [dx, dz, r] of [[-.85, 0, PI / 2], [.85, 0, -PI / 2]]) { bx('paint', c, x + dx, .55, 6.6 + dz, .5, .06, .5); bx('paint', c, x + dx * 1.25, .95, 6.6 + dz, .06, .8, .5); for (const [lx, lz] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) bx('paint', c, x + dx + lx, .27, 6.6 + dz + lz, .04, .52, .04); }
    fig(x - .95, 6.6, PI / 2, { sit: true }); if (x !== 49.6) fig(x + .95, 6.6, -PI / 2, { sit: true });
    cy('glass', null, x + .1, 1.16, 6.5, .08, .3, cyl12);
  }
  // ponto de ônibus, orelhão, lixeiras (calçada do lado do trilho)
  { const x = -40; for (const dx of [-1.6, 1.6]) bx('metal', C('#6b7075'), x + dx, 1.4, -7.4, .1, 2.8, .1); bx('metal', C('#4a6fa5'), x, 2.85, -7.1, 3.8, .1, 1.4); bx('paint', C('#ece6da'), x, 1.6, -7.9, 3.4, 1.8, .06); bx('metal', C('#6b7075'), x, .7, -7.6, 3, .08, .4); fig(x - .8, -7.5, PI, {}); fig(x + .6, -7.6, 0, { sit: true }); }
  { const x = -45.5; cy('metal', C('#6b7075'), x, 1.1, -7.6, .05, 2.2, cyl6); const sh = new THREE.SphereGeometry(.6, 16, 10, 0, PI * 2, 0, 1.9); B.add('paint', sh, T(x, 1.55, -7.75, -.35, 0, 0, 1, 1.15, .8), C('#ef7d1a')); bx('dark', C('#333'), x, 1.35, -7.55, .3, .45, .14); }
  for (const x of [-26, 6, 40]) { cy('paint', C('#e3812a'), x, .55, -5.4, .25, .75, cyl12); cy('dark', C('#333'), x, .95, -5.4, .27, .05, cyl12); }
  for (const x of [-54, 24]) cy('paint', C('#d23a2a'), x, .35, 5.3, .16, .55, cyl12);   // hidrante

  // ------------------------------------------------ carros (miniaturas): perfil extrudado com bisel (hatch, fusca, kombi, sedã)
  const glassM = mats.glass;
  function profile(kind) {
    const s = new THREE.Shape();
    if (kind === 'fusca') { s.moveTo(-2.05, .35); s.lineTo(-2.1, .75); s.quadraticCurveTo(-2.0, 1.15, -1.3, 1.25); s.quadraticCurveTo(-.9, 1.95, .1, 1.95); s.quadraticCurveTo(.9, 1.9, 1.15, 1.25); s.quadraticCurveTo(1.95, 1.15, 2.05, .75); s.lineTo(2.0, .35); s.lineTo(-2.05, .35); }
    else if (kind === 'kombi') { s.moveTo(-2.1, .35); s.lineTo(-2.15, 2.05); s.quadraticCurveTo(-2.1, 2.3, -1.8, 2.3); s.lineTo(1.75, 2.3); s.quadraticCurveTo(2.15, 2.25, 2.2, 1.6); s.lineTo(2.15, .35); s.lineTo(-2.1, .35); }
    else if (kind === 'sedan') { s.moveTo(-2.25, .35); s.lineTo(-2.25, 1.05); s.lineTo(-1.4, 1.12); s.lineTo(-.95, 1.72); s.lineTo(.55, 1.72); s.lineTo(1.05, 1.12); s.lineTo(2.25, 1.0); s.lineTo(2.25, .35); s.lineTo(-2.25, .35); }
    else { s.moveTo(-1.95, .35); s.lineTo(-1.95, 1.4); s.quadraticCurveTo(-1.9, 1.78, -1.4, 1.78); s.lineTo(.3, 1.78); s.lineTo(1.0, 1.1); s.lineTo(1.95, .98); s.lineTo(1.95, .35); s.lineTo(-1.95, .35); }
    return s;
  }
  const profGeo = {};
  for (const k of ['hatch', 'fusca', 'kombi', 'sedan']) { const g = new THREE.ExtrudeGeometry(profile(k), { depth: 1.7, bevelEnabled: true, bevelThickness: .12, bevelSize: .12, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -.85); profGeo[k] = g; }
  const winGeo = {};
  for (const k of ['hatch', 'fusca', 'kombi', 'sedan']) { const g = profGeo[k].clone(); g.scale(.82, .36, 1.07); g.translate(k === 'hatch' ? -.25 : k === 'sedan' ? -.2 : 0, k === 'kombi' ? 1.12 : 1.02, 0); winGeo[k] = g; }
  const CARC = ['#8c2f2a', '#2f4f6e', '#d9cfb8', '#3f5e45', '#6d6a66', '#b78a32', '#e9e6df', '#1f2326', '#5e7fa6', '#c9562e', '#9fb7c9', '#7b2f4b'];
  function carParts(kind, col, addFn) {
    addFn('car', profGeo[kind], col); addFn('glass', winGeo[kind], null);
    if (kind === 'kombi') addFn('car', new THREE.BoxGeometry(4.35, .9, 1.98).translate(0, 1.7, 0), C('#f1ede4'));
    for (const [x, z] of [[-1.35, .86], [1.35, .86], [-1.35, -.86], [1.35, -.86]]) addFn('rubber', new THREE.CylinderGeometry(.4, .4, .3, 16).rotateX(PI / 2).translate(x, .4, z), null);
  }
  function car(k) {
    const kind = ['hatch', 'sedan', 'hatch', 'fusca', 'sedan', 'kombi', 'hatch', 'sedan', 'hatch'][k % 9];
    const g = new THREE.Group(); scene.add(g);
    const col = C(CARC[k % CARC.length]);
    const bodyM = M({ color: col, metalness: .45, roughness: .3, envMapIntensity: 1.3 });
    carParts(kind, col, (key, gg, c) => { const m = key === 'car' ? (c && c !== col ? M({ color: c, metalness: .3, roughness: .4 }) : bodyM) : key === 'glass' ? glassM : mats.rubber; const o = new THREE.Mesh(gg, m); o.castShadow = true; o.receiveShadow = true; g.add(o); });
    const hl = new THREE.MeshBasicMaterial({ color: 0x000000 }), tl = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const xf = kind === 'sedan' ? 2.3 : kind === 'kombi' ? 2.25 : 2.05;
    for (const z of [-.58, .58]) { add(new THREE.SphereGeometry(.13, 10, 8), hl, xf + .05, .9, z, g, false); add(new THREE.BoxGeometry(.06, .16, .34), tl, -xf - .08, .95, z, g, false); }
    const beam = decal(0, 0, 9, 4.2, [1, .85, .6]); beam.parent?.remove(beam); g.add(beam); beam.position.set(6, -.0, 0);
    const c = { g, hl, tl, beam, k }; out.cars.push(c); return c;
  }
  for (let i = 0; i < 9; i++) car(i);
  out.cars[6].g.position.set(-49, .05, 2.9); out.cars[7].g.position.set(34, .05, 2.9); out.cars[7].g.rotation.y = PI;
  // estacionados (estáticos no lote): Fusca na porta da Katraka, Kombi, carros nas duas calçadas e na rua de trás, motos
  const parkedCar = (kind, x, z, ry, col) => carParts(kind, col, (key, gg, c) => B.add(key, gg, T(x, .05, z, 0, ry, 0), c || col));
  // revisão: o Fusca amarelo de baixo polígono saiu daqui (ficava colado no Fusca 3D da Katraka e parecia outro carro)
  parkedCar('kombi', -56, 3.1, 0, C('#3d7ea6'));
  parkedCar('sedan', 36.5, -2.9, PI, C('#7b2f4b')); parkedCar('hatch', -56, -3.0, PI, C('#5e7fa6'));
  for (const [x, z, k, r] of [[-44, 32.2, 'hatch', 0], [-14, 29.3, 'fusca', PI], [8, 32.2, 'sedan', 0], [33, 29.3, 'hatch', PI], [55, 32.2, 'kombi', 0]]) parkedCar(k, x, z, r, C(pick(CARC)));
  function moto(x, z, ry) {
    const c = C(pick(['#c4302b', '#1f2326', '#2f4f6e', '#e9e6df']));
    for (const dx of [-.55, .55]) B.add('rubber', new THREE.TorusGeometry(.28, .09, 6, 14), T(x + Math.cos(ry) * dx, .38, z - Math.sin(ry) * dx, 0, ry, 0), null);
    bx('car', c, x, .72, z, 1.05, .32, .3, ry); bx('rubber', null, x - Math.cos(ry) * .2, .92, z + Math.sin(ry) * .2, .55, .12, .26, ry);
    bx('metal', C('#888'), x + Math.cos(ry) * .5, 1.05, z - Math.sin(ry) * .5, .05, .5, .5, ry);
  }
  moto(-19.5, 4.2, -.3); moto(-18.6, 4.3, -.25); moto(41, 4.2, .2); moto(-30, -4.1, PI + .2);
  // caminhão da Andrade com vergalhão
  const truck = new THREE.Group(); truck.position.set(50, .05, 3.4); scene.add(truck);
  box(2.6, 2.3, 2.1, M({ color: 0x0356C5, metalness: .3, roughness: .4 }), 3.6, 1.55, 0, truck, .25);
  box(1.0, .9, 1.9, glassM, 4.55, 2.0, 0, truck, .15);
  box(6.4, .35, 2.2, M({ color: 0x2b2d30, metalness: .7, roughness: .45 }), -1.1, .95, 0, truck, .05);
  for (const x of [-3.2, -1.6, 3.6]) for (const z of [-.95, .95]) { const w = add(new THREE.CylinderGeometry(.45, .45, .3, 16), mats.rubber, x, .45, z, truck); w.rotation.x = PI / 2; }
  const rebM = M({ color: 0x7a4a2c, metalness: .6, roughness: .55 });
  for (let k = 0; k < 18; k++) { const r = add(new THREE.CylinderGeometry(.05, .05, 6.6, 6), rebM, -1.1, 1.2 + Math.floor(k / 6) * .1, -.4 + (k % 6) * .16, truck); r.rotation.z = PI / 2; }
  out.cars[8].g.visible = false;

  // ------------------------------------------------ trem metropolitano (prata com faixa, janelas acesas)
  const train = new THREE.Group(); train.position.set(-200, .95, TRACK_Z); scene.add(train);
  const tc = document.createElement('canvas'); tc.width = 1024; tc.height = 128; { const x = tc.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 128); for (let i = 0; i < 12; i++) { x.fillStyle = '#fff'; x.fillRect(30 + i * 82, 26, 58, 66); } }
  const twT = new THREE.CanvasTexture(tc);
  const trainBody = M({ color: 0x2f5a46, metalness: .12, roughness: .5 }), trainCream = M({ color: 0xe6dcc4, roughness: .5 }), darkM = M({ color: 0x2b2d30, metalness: .7, roughness: .45 });
  const winM = new THREE.MeshBasicMaterial({ color: 0x000000, map: twT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let c = 0; c < 3; c++) {
    const L = c === 0 ? 15 : 19, x = -c * 20.2 - (c ? 1.8 : 0);
    const carG = new THREE.Group(); carG.position.x = x; train.add(carG);
    box(L, 2.9, 3.3, trainBody, 0, 2.2, 0, carG, .35);
    box(L - .2, .55, 3.34, trainCream, 0, 2.6, 0, carG, .1);
    box(L - .4, .5, 3.0, trainBody, 0, 3.85, 0, carG, .25);
    for (const xx of [-L / 2 + 2.2, L / 2 - 2.2]) for (const z of [-.83, .83]) { const w = add(new THREE.CylinderGeometry(.45, .45, .2, 14), darkM, xx, .55, z, carG); w.rotation.x = PI / 2; box(2.6, .45, 2.2, darkM, xx, .9, 0, carG); }
    if (c > 0) for (const s of [-1, 1]) { const wp = add(new THREE.PlaneGeometry(L - 1.4, 1.1), winM, 0, 2.6, s * 1.68, carG, false); if (s < 0) wp.rotation.y = PI; }
    if (c === 0) { box(3.4, 1.4, 3.0, glassM, L / 2 - 2.4, 3.2, 0, carG, .2); add(new THREE.CircleGeometry(.32, 16), new THREE.MeshBasicMaterial({ color: 0xfff1d0 }), L / 2 + .02, 2.6, 0, carG, false).rotation.y = PI / 2; }
  }
  out.anim.train = { g: train, winM };

  // ------------------------------------------------ manchas de luz no chão (decals aditivos)
  function decal(x, z, sx, sz, col, y = .2) {
    const m = new THREE.MeshBasicMaterial({ map: tex.radial, color: new THREE.Color(0, 0, 0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const d = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), m); d.rotation.x = -PI / 2; d.position.set(x, y, z); d.userData.col = new THREE.Color(...col); d.renderOrder = 2; scene.add(d); out.decals.push(d); return d;
  }
  out.decal = decal;
  // luz das vitrines na calçada (acende com a loja)
  out.shopPools = { pecai: decal(-35.5, 6.4, 9, 4, [.8, .85, 1]), loja: decal(24, 6.4, 11, 4, [1, .7, .4]), bar: decal(48, 6.4, 8, 4, [1, .6, .35]), katraka: decal(-17, 5.2, 10, 6, [1, .85, .66]) };

  // ------------------------------------------------ demonstrações (trecho do celular): o que acontece na maquete junto com o site
  // tudo começa invisível e sem sorteio (R()), então a cidade e os quadros antes do trecho não mudam
  out.demo = {};
  {
    // Péçaí: palete na calçada; cada toque no site põe uma caixa nele
    const g = new THREE.Group(); g.position.set(-33.4, .18, 5.75); g.visible = false; scene.add(g);
    const wood = M({ color: 0xa77b4f, roughness: .85 }), woodD = M({ color: 0x7d5a38, roughness: .9 });
    for (const z of [-.42, 0, .42]) add(new THREE.BoxGeometry(1.5, .05, .22), wood, 0, .17, z, g);
    for (const x of [-.62, 0, .62]) for (const z of [-.42, .42]) add(new THREE.BoxGeometry(.16, .12, .16), woodD, x, .07, z, g);
    for (const x of [-.62, 0, .62]) add(new THREE.BoxGeometry(.18, .04, 1.06), wood, x, .02, 0, g);
    const boxM = (c, e) => M({ color: c, roughness: .55, emissive: e, emissiveIntensity: .0 });
    const ac = boxM(0x5d2178, 0x8a3fb0), cu = boxM(0xe6d29a, 0xf3e2b0), ac2 = boxM(0x9a48bb, 0xb56ad6);
    // ordem dos toques: açaí 10 L, açaí 10 L, cupuaçu 10 L, açaí 2 L (mesma do site)
    const spec = [[ac, -.5, .5, .42, .5], [ac, .05, .5, .42, .5], [cu, .52, .5, .42, .5], [ac2, .05, .32, .26, .32]];
    const boxes = spec.map(([m, x, w, h, d], i) => { const b = add(new THREE.BoxGeometry(w, h, d), m, x, .19 + h / 2 + (i === 3 ? .42 : 0), i === 3 ? 0 : 0, g); b.userData.y0 = b.position.y; b.visible = false; return b; });
    out.demo.pallet = { g, boxes };
  }
  {
    // Katraka: o Fusca da porta acende lanterna, farol baixo e farol alto junto com o interruptor do site
    const g = new THREE.Group(); g.position.set(-11.2, .05, 3.0); g.rotation.y = PI; g.visible = false; scene.add(g);
    const hl = new THREE.MeshBasicMaterial({ color: 0x000000 }), la = new THREE.MeshBasicMaterial({ color: 0x000000 });
    for (const z of [-.58, .58]) { add(new THREE.SphereGeometry(.16, 14, 10), hl, 2.1, .9, z, g, false); add(new THREE.SphereGeometry(.07, 10, 8), la, 1.98, 1.2, z * 1.32, g, false); }
    const bm = new THREE.MeshBasicMaterial({ map: tex.radial, color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.2), bm); beam.rotation.x = -PI / 2; beam.position.set(6.3, .17, 0); beam.renderOrder = 2; g.add(beam);
    const halo = new THREE.MeshBasicMaterial({ map: tex.radial, color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    for (const z of [-.58, .58]) { const h = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), halo); h.position.set(2.25, .9, z); h.rotation.y = -PI / 2; h.renderOrder = 3; g.add(h); }
    out.demo.fusca = { g, hl, la, bm, beam, halo };
  }
  {
    // Andrade: na calçada, o vergalhão chega cortado, os estribos dobrados, a armação montada e a etiqueta de entrega
    const g = new THREE.Group(); g.position.set(4.8, .18, 6.0); g.visible = false; scene.add(g);   // embaixo do letreiro, na frente da baia
    const steel = M({ color: 0x6a625a, metalness: .65, roughness: .5 }), woodD = M({ color: 0x7d5a38, roughness: .9 });
    const part = (fn) => { const o = new THREE.Group(); g.add(o); fn(o); o.visible = false; return o; };
    const sleepers = part(o => { for (const x of [-1.3, 1.3]) add(new THREE.BoxGeometry(.16, .14, 1.9), woodD, x, .07, 0, o); });
    const bar = (o, x, y, z, len, r = .028) => { const m = add(new THREE.CylinderGeometry(r, r, len, 6), steel, x, y, z, o); m.rotation.z = PI / 2; return m; };
    const bundle = part(o => { for (let i = 0; i < 9; i++) bar(o, 0, .17 + Math.floor(i / 3) * .055, -.62 + (i % 3) * .055, 3.6); });
    const loop = (o, x, y, z, w, h) => { for (const [dy, dz, ww, hh] of [[h / 2, 0, .025, w], [-h / 2, 0, .025, w], [0, w / 2, h, .025], [0, -w / 2, h, .025]]) add(new THREE.BoxGeometry(.025, ww, hh), steel, x, y + dy, z + dz, o); };
    const stirrups = part(o => { for (let i = 0; i < 6; i++) { const q = new THREE.Group(); q.position.set(.2 + i * .02, .2 + i * .028, -.05); q.rotation.z = PI / 2; o.add(q); loop(q, 0, 0, 0, .42, .58); } });
    const cage = part(o => { const w = .42, h = .58, y0 = .17 + h / 2;
      for (const [dy, dz] of [[-h / 2, -w / 2], [-h / 2, w / 2], [h / 2, -w / 2], [h / 2, w / 2]]) bar(o, 0, y0 + dy, .45 + dz, 3.4);
      for (let i = 0; i < 9; i++) loop(o, -1.5 + i * .375, y0, .45, w, h); });
    const tagM = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: .6, emissive: 0xffffff, emissiveIntensity: 0 });
    const tag = part(o => { const m = add(new THREE.PlaneGeometry(.34, .24), tagM, .3, .17 + .58 + .05, .45 - .21 - .02, o, false); m.rotation.y = PI; add(new THREE.BoxGeometry(.36, .26, .01), M({ color: 0x0356c5, roughness: .6 }), .3, .17 + .58 + .05, .45 - .2, o, false); });
    out.demo.rebar = { g, sleepers, bundle, stirrups, cage, tag, tagM };
  }

  // ------------------------------------------------ fecha os lotes
  mats.tWall = mats.wall; mats.tTrim = mats.trim; mats.tMetal = mats.metal;
  out.batch = B.build(scene, mats, ['wire', 'cloth', 'fig', 'tWall', 'tTrim', 'tMetal']);
  out.bodies = bodies;
  out.tex = tex;
  return out;
}
