// A maquete (1 unidade = 1 cm; escala de ferromodelismo 1:87, andar ≈ 3,4 cm, pessoa ≈ 2 cm).
// Rua ao longo de X; fachadas da fileira da frente no plano z = 8 viradas pra câmera (-z); trilho em z = -16.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as TX from './tex.js';

export const ZF = 8, ZB = 26, TRACK_Z = -16;
const PI = Math.PI;

export function buildCity(scene, env) {
  const R = TX.rng(42);
  const out = { windows: [], doors: {}, lamps: [], decals: [], twin: [], nodes: {}, cars: [], anim: {}, mats: {} };
  const tex = {
    plaster: TX.plaster(3), brushed: TX.brushed(5), wood: TX.wood(7), mdf: TX.wood(8, [120, 96, 70], [92, 70, 50]),
    sleeper: TX.wood(9, [70, 52, 40], [40, 30, 24], 256), asphalt: TX.asphalt(11), side: TX.sidewalk(13), flock: TX.flock(17), ballast: TX.ballast(19),
    corr: TX.corrugated(18), slats: TX.slats(28), radial: TX.radial(256, 2.0), ruler: TX.ruler(),
  };
  const rep = (t, s) => { t = t.clone(); t.needsUpdate = true; t.repeat.set(s, s); return t; };
  // ------------------------------------------------ materiais
  const M = (o) => new THREE.MeshStandardMaterial(o);
  function paint(hex, o = {}) {
    return M({ color: new THREE.Color(hex), map: rep(tex.plaster.map, 1 / 14), normalMap: rep(tex.plaster.normal, 1 / 9), normalScale: new THREE.Vector2(.35, .35), roughnessMap: rep(tex.plaster.rough, 1 / 11), roughness: 1, metalness: 0, ...o });
  }
  const mat = {
    asphalt: M({ color: 0xffffff, map: rep(tex.asphalt.map, 1 / 16), normalMap: rep(tex.asphalt.normal, 1 / 16), normalScale: new THREE.Vector2(.5, .5), roughness: .92 }),
    side: M({ color: 0xd8d2c6, map: rep(tex.side.map, 1 / 4.8), normalMap: rep(tex.side.normal, 1 / 4.8), roughness: .9 }),
    curb: paint('#b9b4aa', { roughness: .9 }),
    grass: M({ color: 0xffffff, map: rep(tex.flock.map, 1 / 22), normalMap: rep(tex.flock.normal, 1 / 22), normalScale: new THREE.Vector2(1, 1), roughness: 1 }),
    ballast: M({ color: 0xffffff, map: rep(tex.ballast.map, 1 / 7), normalMap: rep(tex.ballast.normal, 1 / 7), roughness: 1 }),
    sleeper: M({ color: 0xffffff, map: rep(tex.sleeper.map, 1 / 3), roughness: .9 }),
    rail: M({ color: 0x8b8680, metalness: .85, roughness: .35, roughnessMap: rep(tex.brushed, 1 / 6) }),
    metal: M({ color: 0x9aa0a6, metalness: .9, roughness: .32, roughnessMap: rep(tex.brushed, 1 / 3) }),
    darkMetal: M({ color: 0x2b2d30, metalness: .7, roughness: .45 }),
    table: M({ color: 0xffffff, map: rep(tex.wood.map, 1 / 90), normalMap: rep(tex.wood.normal, 1 / 90), roughness: .55 }),
    mdf: M({ color: 0xffffff, map: rep(tex.mdf.map, 1 / 40), normalMap: rep(tex.mdf.normal, 1 / 40), roughness: .8 }),
    frame: M({ color: 0x5a3a24, map: rep(tex.wood.map, 1 / 30), roughness: .45 }),
    roof: paint('#57524c', { roughness: .95 }),
    trim: paint('#e9e2d2'),
    black: M({ color: 0x0b0b0c, roughness: .6 }),
    rubber: M({ color: 0x141414, roughness: .85 }),
    acrylic: new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .04, transmission: 0, transparent: true, opacity: .18, clearcoat: 1, envMapIntensity: 1.2, depthWrite: false }),
    foam: [M({ color: 0x40552f, roughness: 1, flatShading: true }), M({ color: 0x55673a, roughness: 1, flatShading: true }), M({ color: 0x324726, roughness: 1, flatShading: true })],
    trunk: M({ color: 0x4a3828, roughness: 1 }),
  };
  out.mats = mat;
  const add = (geo, m, x = 0, y = 0, z = 0, parent = scene, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d, m, x, y, z, parent, r = 0) => add(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
  const twin = (x1, y1, z1, x2, y2, z2, tag = '', tag2 = '') => out.twin.push([x1, y1, z1, x2, y2, z2, tag, tag2]);
  const twinRect = (x0, y0, x1, y1, z, tag, tag2 = '') => { twin(x0, y0, z, x1, y0, z, tag, tag2); twin(x1, y0, z, x1, y1, z, tag, tag2); twin(x1, y1, z, x0, y1, z, tag, tag2); twin(x0, y1, z, x0, y0, z, tag, tag2); };
  const TZ = ZF - .06; // plano do desenho digital (um fio na frente da fachada)

  // ------------------------------------------------ mesa, base e cenário
  const table = add(new THREE.PlaneGeometry(1400, 1400), mat.table, 0, -5, 0, scene, false); table.rotation.x = -PI / 2;
  box(124, 5, 72, mat.mdf, 0, -2.5, 6);                         // corpo da base (x -62..62, z -30..42)
  box(126.4, 5.6, 1.2, mat.frame, 0, -2.2, -30.6, scene, .25);  // moldura da frente
  box(126.4, 5.6, 1.2, mat.frame, 0, -2.2, 42.6, scene, .25);
  box(1.2, 5.6, 74.4, mat.frame, -62.6, -2.2, 6, scene, .25); box(1.2, 5.6, 74.4, mat.frame, 62.6, -2.2, 6, scene, .25);
  // plaquinha de latão na moldura
  const brass = M({ color: 0xb8913f, metalness: .9, roughness: .3, map: TX.signTex('PORTA ABERTA  ·  ESC. 1:87', { w: 1024, h: 160, fg: '#2a2112', bg: '#c9a14e', font: 'JB', weight: 500, size: 58, ls: 6 }) });
  box(14, 1.6, .12, brass, 44, -2.4, -31.25, scene, .05);
  // régua de aço e estilete na mesa (pistas de escala)
  const rul = add(new THREE.BoxGeometry(62, .12, 3.2), M({ map: tex.ruler, metalness: .7, roughness: .38, color: 0xbfc3c7 }), 30, -4.92, -36.5);
  rul.rotation.y = -.07;
  const knife = new THREE.Group(); knife.position.set(-14, -4.6, -38.5); knife.rotation.y = .3; scene.add(knife);
  add(new THREE.CylinderGeometry(.55, .55, 13, 16), M({ color: 0xe0b11a, roughness: .45 }), 0, 0, 0, knife).rotation.z = PI / 2;
  add(new THREE.CylinderGeometry(.58, .58, 2.2, 16), mat.metal, -7.4, 0, 0, knife).rotation.z = PI / 2;
  const blade = add(new THREE.BoxGeometry(3.2, .9, .05), mat.metal, -9.8, 0, 0, knife); blade.geometry.translate(0, 0, 0);
  // fundo infinito (ciclorama): gradiente que muda de noite pra amanhecer
  const cycMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(1, .1, .3).normalize() }, uSunAmt: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 uTop, uHor, uSun, uSunDir; uniform float uSunAmt; varying vec3 vD;
      void main(){ float y = clamp(vD.y, -.2, 1.); vec3 c = mix(uHor, uTop, smoothstep(-.02, .55, y));
        float s = max(dot(normalize(vD), uSunDir), 0.); c += uSun * uSunAmt * (pow(s, 6.) * .9 + pow(s, 40.) * 1.5) * smoothstep(-.1, .2, y + .1);
        c *= smoothstep(-.25, .02, y) * .9 + .1; gl_FragColor = vec4(c, 1.); }`,
  });
  const cyc = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), cycMat); scene.add(cyc); out.cyc = cycMat;

  // ------------------------------------------------ chão da maquete
  const g0 = add(new THREE.PlaneGeometry(124, 72), mat.grass, 0, .01, 6, scene, false); g0.rotation.x = -PI / 2;
  const road = add(new THREE.PlaneGeometry(124, 9), mat.asphalt, 0, .03, 0, scene, false); road.rotation.x = -PI / 2;
  box(124, .18, 3, mat.side, 0, .09, 6.5); box(124, .18, 3, mat.side, 0, .09, -6.5);        // calçadas
  box(124, .2, .3, mat.curb, 0, .1, 4.85); box(124, .2, .3, mat.curb, 0, .1, -4.85);       // guias
  // faixa tracejada no meio
  const dashM = M({ color: 0xd9d2bd, roughness: .7 });
  for (let x = -60; x < 60; x += 4) { const d = add(new THREE.PlaneGeometry(2, .18), dashM, x + 1, .045, 0, scene, false); d.rotation.x = -PI / 2; }
  // faixa de pedestre em frente à torre
  for (let i = 0; i < 6; i++) { const d = add(new THREE.PlaneGeometry(.5, 7.6), dashM, 40 + i * 1.0, .046, 0, scene, false); d.rotation.x = -PI / 2; }
  // calçada de trás (pátio entre as fileiras) e base das casas de trás
  box(124, .12, 18, mat.side, 0, .06, 17.2).material = paint('#8d877c', { roughness: 1 });

  // trilho HO (bitola 1,65 cm): lastro, dormentes, trilhos
  const bal = add(new THREE.BoxGeometry(124, .55, 5.2), mat.ballast, 0, .27, TRACK_Z);
  bal.geometry = new RoundedBoxGeometry(124, .55, 5.2, 2, .25);
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(.55, .22, 3.3), mat.sleeper, 200); let si = 0; const m4 = new THREE.Matrix4();
  for (let x = -61.5; x < 62 && si < 200; x += .62) { m4.makeRotationY((R() - .5) * .04); m4.setPosition(x, .62, TRACK_Z); sl.setMatrixAt(si++, m4); }
  sl.count = si; sl.receiveShadow = true; sl.castShadow = true; scene.add(sl);
  for (const dz of [-.825, .825]) { box(124, .3, .14, mat.rail, 0, .87, TRACK_Z + dz); box(124, .06, .3, mat.rail, 0, .74, TRACK_Z + dz); }
  // cerca baixa entre calçada e trilho
  const fM = paint('#c8c2b4', { roughness: .8 });
  for (let x = -60; x <= 60; x += 2.5) box(.12, 1.1, .12, fM, x, .55, -10.5);
  box(124, .08, .08, fM, 0, .95, -10.5); box(124, .08, .08, fM, 0, .55, -10.5);

  // ------------------------------------------------ prédios
  const bodies = [];
  function storeTint(k) { return k === 'tv' ? [.55, .7, 1] : k === 'cool' ? [.9, .95, 1] : [1, .72, .42]; }
  // janela (vão no muro + quadrado do interior + peitoril)
  function addWin(o) { out.windows.push(o); return out.windows.length - 1; }
  // muro da frente com vãos (espessura real, quina chanfrada)
  function frontWall(x0, w, h, holes, color, t = .38, matOverride) {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.lineTo(0, 0);
    for (const o of holes) { const p = new THREE.Path(); p.moveTo(o.x, o.y); p.lineTo(o.x, o.y + o.h); p.lineTo(o.x + o.w, o.y + o.h); p.lineTo(o.x + o.w, o.y); p.lineTo(o.x, o.y); s.holes.push(p); }
    const geo = new THREE.ExtrudeGeometry(s, { depth: t - .06, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1, curveSegments: 1 });
    // o vão fica na cara de trás: espelha pra que x local cresça com x do mundo e a frente fique em z = ZF
    const m = add(geo, matOverride || paint(color), x0, 0, ZF + .03);
    return m;
  }
  /* B: {name, x0, x1, d, h, color, floors (n), fh, gh (térreo), cols, winW, winH, ground:[{type:'door'|'shop'|'win'|'garage', x, w, h, kind, id}], parapet, kinds, story } */
  function building(B) {
    const w = B.x1 - B.x0, holes = [], gh = B.gh ?? 4, fh = B.fh ?? 3.4, n = B.floors ?? 0;
    const H = gh + n * fh, Hw = H + (B.parapet ?? .9);
    // térreo
    for (const g of (B.ground || [])) {
      const y = g.y ?? .2; holes.push({ x: g.x, y, w: g.w, h: g.h });
      const cx = B.x0 + g.x + g.w / 2, cy = y + g.h / 2;
      if (g.type === 'door' || g.type === 'shopdoor') {
        const iw = addWin({ c: new THREE.Vector3(cx, cy, ZF + .38), rot: PI, w: g.w, h: g.h, d: 3.2, seed: R(), kind: g.kind ?? 7, tint: storeTint(g.tint), curt: 0, b: B.name, tag: g.id || 'door' });
        // folha da porta (abre pra fora, dobradiça à esquerda de quem olha de frente = +x)
        const piv = new THREE.Group(); piv.position.set(B.x0 + g.x + g.w - .02, y, ZF + .12); scene.add(piv);
        const leafM = g.glass ? M({ color: 0x1a1c20, roughness: .15, metalness: .3 }) : paint(g.leaf || '#4b3b2e', { roughness: .6 });
        const leaf = box(g.w - .06, g.h - .04, .1, leafM, -(g.w - .06) / 2, (g.h - .04) / 2, 0, piv);
        if (g.glass) box(g.w - .26, g.h * .7, .11, M({ color: g.frame || 0x3b0f4a, roughness: .5 }), 0, 0, 0, leaf).scale.set(1, 1, 1);
        if (!g.glass) { box(g.w * .62, g.h * .32, .03, paint(g.leaf || '#4b3b2e'), 0, g.h * .18, -.06, leaf); box(g.w * .62, g.h * .32, .03, paint(g.leaf || '#4b3b2e'), 0, -g.h * .2, -.06, leaf); }
        box(.08, .08, .14, mat.metal, -(g.w - .06) / 2 + .18, 0, -.08, leaf); // maçaneta
        out.doors[g.id || (B.name + 'door')] = { piv, win: iw, x: cx, w: g.w, h: g.h };
        twinRect(cx - g.w / 2, y, cx + g.w / 2, y + g.h, TZ, B.name, 'w' + iw);
      } else if (g.type === 'garage') {
        const iw = addWin({ c: new THREE.Vector3(cx, cy, ZF + .38), rot: PI, w: g.w, h: g.h, d: 6, seed: R(), kind: 8, tint: [1, .86, .66], curt: 0, b: B.name, tag: 'garage' });
        // porta de aço: lâminas que sobem pra caixa de enrolar
        const sh = new THREE.Group(); sh.position.set(cx, y + g.h, ZF + .16); scene.add(sh);
        const sm = M({ color: 0x8f9296, metalness: .6, roughness: .55, normalMap: tex.slats.clone(), normalScale: new THREE.Vector2(.55, .55) });
        sm.normalMap.needsUpdate = true; sm.normalMap.wrapS = sm.normalMap.wrapT = THREE.RepeatWrapping; sm.normalMap.repeat.set(1, g.h / 8); sm.normalMap.anisotropy = 16;
        const sp = add(new THREE.PlaneGeometry(g.w - .04, g.h), sm, 0, -g.h / 2, 0, sh); sp.rotation.y = PI; sp.geometry.translate(0, 0, 0);
        sp.geometry = new THREE.PlaneGeometry(g.w - .04, g.h).translate(0, -g.h / 2, 0); sp.position.y = 0;
        box(g.w + .5, .75, .7, mat.darkMetal, cx, y + g.h + .38, ZF - .18, scene, .1);
        out.anim.shutter = { group: sh, plane: sp, mat: sm, h: g.h, win: iw };
        twinRect(cx - g.w / 2, y, cx + g.w / 2, y + g.h, TZ, B.name, 'w' + iw);
      } else {
        const iw = addWin({ c: new THREE.Vector3(cx, cy, ZF + .38), rot: PI, w: g.w, h: g.h, d: g.d || 3.6, seed: R(), kind: g.kind ?? 7, tint: storeTint(g.tint), curt: 0, b: B.name, tag: g.id || 'shop' });
        if (g.id) out.nodes[g.id] = iw;
        twinRect(cx - g.w / 2, y, cx + g.w / 2, y + g.h, TZ, B.name, 'w' + iw);
        box(g.w + .2, .14, .45, mat.trim, cx, y - .07, ZF - .12);
      }
    }
    // andares
    const cols = B.cols || [], ww = B.winW ?? 1.15, wh = B.winH ?? 1.75;
    for (let f = 0; f < n; f++) {
      const yb = gh + f * fh + .95;
      cols.forEach((cxr, ci) => {
        const ks = B.kinds ? B.kinds[(f * cols.length + ci) % B.kinds.length] : Math.floor(R() * 7);
        const story = B.story && B.story[`${f},${ci}`];
        const kind = story ? story.kind : ks;
        const wdt = story?.w ?? ww;
        const xL = cxr - wdt / 2; holes.push({ x: xL, y: yb, w: wdt, h: wh });
        const c = new THREE.Vector3(B.x0 + cxr, yb + wh / 2, ZF + .38);
        const cr = R() < .6 ? R() : 0;
        const id = addWin({ c, rot: PI, w: wdt, h: wh, d: kind === 10 ? 4.4 : 3.6, seed: R(), kind, tint: story?.tv ? [.55, .7, 1] : [1, .68 + R() * .12, .38 + R() * .12], curt: kind === 10 ? 0 : cr, b: B.name, f, ci, tag: story?.id || '' });
        if (story?.id) out.nodes[story.id] = id;
        box(wdt + .3, .12, .42, mat.trim, c.x, yb - .06, ZF - .14);   // peitoril
        if (B.lintel !== false) box(wdt + .2, .1, .1, mat.trim, c.x, yb + wh + .14, ZF - .02);
        twinRect(c.x - wdt / 2, yb, c.x + wdt / 2, yb + wh, TZ, B.name, 'w' + id);
        if (B.balcony && B.balcony(f, ci)) {
          box(wdt + 1, .14, 1.1, mat.trim, c.x, yb - .1, ZF - .55);
          for (let k = 0; k <= 6; k++) box(.05, .85, .05, mat.darkMetal, c.x - (wdt + .9) / 2 + k * (wdt + .9) / 6, yb + .35, ZF - 1.05);
          box(wdt + 1, .06, .06, mat.darkMetal, c.x, yb + .78, ZF - 1.05);
        }
      });
    }
    const fw = frontWall(B.x0, w, Hw, holes, B.color, .38, B.wallMat);
    // corpo, laje, platibanda, cornija
    const body = box(w, H, B.d - .44, B.wallMat || paint(B.color), B.x0 + w / 2, H / 2, ZF + .44 + (B.d - .44) / 2); bodies.push(body);   // recuado: não briga com o plano das janelas
    box(w - .1, .2, B.d - .5, mat.roof, B.x0 + w / 2, H + .1, ZF + .3 + B.d / 2);
    for (const sx of [B.x0 + .15, B.x1 - .15]) box(.3, Hw - H, B.d - .3, B.wallMat || paint(B.color), sx, H + (Hw - H) / 2, ZF + .2 + B.d / 2);
    box(w, Hw - H, .3, B.wallMat || paint(B.color), B.x0 + w / 2, H + (Hw - H) / 2, ZF + B.d - .15);
    box(w + .35, .18, .55, mat.trim, B.x0 + w / 2, Hw + .09, ZF + .1);
    if (B.cornice) box(w + .3, .3, .45, mat.trim, B.x0 + w / 2, gh - .1, ZF - .15);
    // desenho digital: contorno, linhas dos andares
    twinRect(B.x0, 0, B.x1, Hw + .18, TZ, B.name);
    twin(B.x0, gh - .1, TZ, B.x1, gh - .1, TZ, B.name);
    // telhado: caixas d'água, ar-condicionado
    if (B.roofStuff !== false) {
      const k = Math.max(1, Math.floor(w / 7));
      for (let i = 0; i < k; i++) {
        const rx = B.x0 + 2 + R() * (w - 4), rz = ZF + 2 + R() * (B.d - 4);
        if (R() < .5) add(new THREE.CylinderGeometry(.9, .9, 1.4, 20), paint('#3f5b78', { roughness: .5 }), rx, H + .9, rz);
        else box(1.6, .9, 1.1, mat.metal, rx, H + .65, rz, scene, .08);
      }
    }
    return { H, Hw, w };
  }

  const P = (k, w, ...a) => ({ x: k, w, ...Object.assign({}, ...a) });
  // 1) prédio A (azul acinzentado), 5 andares, sacadas
  building({ name: 'aptA', x0: -58, x1: -42, d: 12, color: '#7f93a6', floors: 5, cols: [2.4, 6.1, 9.9, 13.6], cornice: true,
    ground: [P(1.3, 1.7, { type: 'door', h: 3.1, kind: 0, tint: 'warm', id: 'aptAdoor', leaf: '#33424f' }), P(5, 1.6, { type: 'win', h: 2, y: 1.2, kind: 5 }), P(9.2, 5.6, { type: 'win', h: 2.2, y: 1.0, kind: 7 })],
    balcony: (f, c) => f >= 1 && f <= 3 && (c === 1 || c === 2),
    story: { '1,0': { kind: 1, id: 'st1' }, '2,3': { kind: 2, id: 'st2' }, '3,1': { kind: 4, tv: true, id: 'st3' }, '0,2': { kind: 3, id: 'st4' } } });
  // 2) Péçaí: fachada clara, faixa roxa, toldo, vitrine grande (gotas)
  const pe = building({ name: 'pecai', x0: -40, x1: -28, d: 10, color: '#efe9df', floors: 1, gh: 4.2, cols: [3, 9], kinds: [3, 5],
    ground: [P(.9, 7.2, { type: 'win', y: .55, h: 2.75, kind: 9, d: 4.5, tint: 'cool', id: 'pecaiDisplay' }), P(8.9, 1.7, { type: 'door', h: 3.1, kind: 7, tint: 'cool', id: 'pecaiDoor', glass: true, frame: 0x3b0f4a })] });
  const peSign = M({ map: TX.signTex('PÉÇAÍ', { bg: '#3b0f4a', fg: '#fbf8f3', font: 'IT', weight: 600, ls: 18, size: 150, sub: 'AÇAÍ · CUPUAÇU', subFg: '#a84bc4', subSize: 34 }), emissive: 0xffffff, emissiveMap: null, roughness: .5 });
  peSign.emissiveMap = peSign.map; peSign.emissiveIntensity = 0;
  const pes = box(10.5, 1.15, .25, peSign, -34, 3.85, ZF - .2); out.anim.peSign = peSign;
  // toldo roxo
  const awn = add(new THREE.PlaneGeometry(11.2, 2.2), M({ color: 0x3b0f4a, roughness: .8, side: THREE.DoubleSide }), -34, 3.45, ZF - .95); awn.rotation.x = -PI / 2 + .55;
  box(11.2, .25, .05, M({ color: 0x3daa48, roughness: .7 }), -34, 2.95, ZF - 1.9);
  // 3) Katraka: galpão claro com faixa marrom, porta de aço grande
  const ka = building({ name: 'katraka', x0: -26, x1: -8, d: 14, color: '#efe6d3', floors: 0, gh: 7.6, parapet: 1.3, roofStuff: true,
    ground: [P(3.2, 8.4, { type: 'garage', h: 5.3, y: .2 }), P(13.2, 1.6, { type: 'door', h: 3, kind: 5, tint: 'warm', id: 'katrakaDoor', leaf: '#9C5228' }), P(15.4, 1.8, { type: 'win', h: 1.8, y: 3.4, kind: 5 })] });
  box(18.05, .9, .05, paint('#9C5228'), -17, 6.4, ZF - .02);
  const kaSign = M({ map: TX.signTex('KATRAKA', { bg: '#efe6d3', fg: '#9C5228', font: 'IT', weight: 600, ls: 22, size: 150, sub: 'ESPECIALIZADA VW A AR', subFg: '#231912', subSize: 30, border: '#9C5228', bw: 8 }), roughness: .6, emissive: 0xffffff, emissiveIntensity: 0 });
  kaSign.emissiveMap = kaSign.map; box(9.5, 1.5, .2, kaSign, -17, 7.9, ZF - .18); out.anim.kaSign = kaSign;
  // luminária de braço sobre o letreiro (gooseneck)
  // ventilador de telhado que gira (mecanismo)
  const fan = new THREE.Group(); fan.position.set(-12, 9.1, ZF + 7); scene.add(fan);
  add(new THREE.CylinderGeometry(1.1, 1.2, .9, 24, 1, true), mat.metal, 0, 0, 0, fan);
  const blades = new THREE.Group(); blades.position.y = .3; fan.add(blades);
  for (let i = 0; i < 5; i++) { const b = box(.95, .04, .3, mat.metal, .5, 0, 0, blades); b.rotation.x = .5; const pv = new THREE.Group(); pv.rotation.y = i / 5 * PI * 2; pv.add(b); blades.add(pv); }
  out.anim.fan = blades;
  // 4) Andrade Ferro e Aço: galpão de chapa ondulada, dente de serra
  const corrM = M({ color: 0x8e9aad, metalness: .55, roughness: .5, normalMap: tex.corr.clone(), normalScale: new THREE.Vector2(.9, .9) });
  corrM.normalMap.needsUpdate = true; corrM.normalMap.wrapS = corrM.normalMap.wrapT = THREE.RepeatWrapping; corrM.normalMap.repeat.set(1 / 3, 1 / 3);
  const an = building({ name: 'andrade', x0: -6, x1: 16, d: 16, color: '#8e9aad', wallMat: corrM, floors: 0, gh: 8.2, parapet: .3, roofStuff: false, lintel: false,
    ground: [P(2, 1.6, { type: 'door', h: 3, kind: 5, tint: 'cool', id: 'andradeDoor', leaf: '#0356C5' }), P(5.2, 8.2, { type: 'win', h: 5.6, y: .2, kind: 7, d: 7, tint: 'cool', id: 'andradeBay' }), P(15, 5.6, { type: 'win', h: 1.3, y: 6.2, kind: 7, tint: 'cool' })] });
  for (let i = 0; i < 3; i++) { // dentes de serra
    const tg = new THREE.Shape(); tg.moveTo(0, 0); tg.lineTo(5.3, 0); tg.lineTo(5.3, 2.6); tg.lineTo(0, 0);
    const tm = add(new THREE.ExtrudeGeometry(tg, { depth: 15.6, bevelEnabled: false }), corrM, -5.8 + i * 7.2, 8.5, ZF + .2); tm.rotation.y = 0;
    box(.1, 2.4, 15.4, M({ color: 0xbfd4e6, roughness: .15, metalness: .2, emissive: 0x99bbdd, emissiveIntensity: 0 }), -.5 + i * 7.2, 9.7, ZF + 8);
  }
  const anSign = M({ map: TX.signTex('ANDRADE FERRO E AÇO', { bg: '#0356C5', fg: '#FFC21A', font: 'IT', weight: 600, ls: 6, size: 96 }), roughness: .55, emissive: 0xffffff, emissiveIntensity: 0 });
  anSign.emissiveMap = anSign.map; box(14, 1.25, .2, anSign, 5, 7.35, ZF - .2); out.anim.anSign = anSign;
  // fita de luz na cornija (corre da esquerda pra direita no evento)
  const stripM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .76, .1).multiplyScalar(4) });
  const strip = add(new THREE.BoxGeometry(1, .09, .09), stripM, -6, 8.38, ZF - .12); strip.geometry.translate(.5, 0, 0); strip.scale.x = .001;
  out.anim.strip = strip;
  // feixes de vergalhão na calçada da Andrade
  const rebM = M({ color: 0x7a4a2c, metalness: .6, roughness: .55 });
  for (let b = 0; b < 2; b++) for (let k = 0; k < 14; k++) { const r = add(new THREE.CylinderGeometry(.055, .055, 9, 6), rebM, 12.4 + (k % 5) * .13 + b * .1, .35 + Math.floor(k / 5) * .12 + b * .5, 6.2 + (k % 3) * .1 - b * .5); r.rotation.z = PI / 2; r.rotation.y = .03 * b; }
  // 5) a lojinha da primeira janela (terracota, toldo listrado): o dono trabalha no 1º andar
  building({ name: 'loja', x0: 18, x1: 30, d: 10, color: '#a85a3f', floors: 2, gh: 4.3, cols: [2.6, 6, 9.4], cornice: true,
    story: { '0,1': { kind: 10, id: 'first', w: 1.5 }, '0,0': { kind: 6, id: 'lojaL' }, '0,2': { kind: 3, id: 'lojaR' }, '1,1': { kind: 0 } },
    ground: [P(.9, 3.4, { type: 'win', h: 2.5, y: .7, kind: 7, tint: 'warm', id: 'lojaVit1' }), P(5.15, 1.7, { type: 'door', h: 3.15, kind: 7, tint: 'warm', id: 'lojaDoor', leaf: '#2f4a3c' }), P(7.7, 3.4, { type: 'win', h: 2.5, y: .7, kind: 7, tint: 'warm', id: 'lojaVit2' })] });
  const stripes = document.createElement('canvas'); stripes.width = 256; stripes.height = 32; { const x = stripes.getContext('2d'); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#efe6d3' : '#2f5a46'; x.fillRect(i * 16, 0, 16, 32); } }
  const stT = new THREE.CanvasTexture(stripes); stT.colorSpace = THREE.SRGBColorSpace;
  const awn2 = add(new THREE.PlaneGeometry(12, 2), M({ map: stT, roughness: .85, side: THREE.DoubleSide }), 24, 3.85, ZF - .85); awn2.rotation.x = -PI / 2 + .5;
  // 6) torre do relógio (prédio cívico de pedra)
  const stone = '#cdbfa5';
  building({ name: 'torre', x0: 32, x1: 42, d: 10, color: stone, floors: 2, gh: 4.4, cols: [2.6, 7.4], kinds: [5, 6], cornice: true, roofStuff: false,
    ground: [P(4.1, 1.8, { type: 'door', h: 3.3, kind: 7, tint: 'warm', id: 'torreDoor', leaf: '#3a2a20' })] });
  const tw = new THREE.Group(); tw.position.set(37, 12.5, ZF + 5); scene.add(tw);
  box(6, 12, 6, paint(stone), 0, 6, 0, tw, .06);
  box(6.5, .35, 6.5, mat.trim, 0, 12.1, 0, tw); box(6.5, .35, 6.5, mat.trim, 0, .2, 0, tw);
  const roofT = add(new THREE.ConeGeometry(4.6, 5.5, 4, 1), mat.roof, 0, 15, 0, tw); roofT.rotation.y = PI / 4;
  add(new THREE.CylinderGeometry(.06, .06, 2.4, 8), mat.metal, 0, 18.7, 0, tw);
  // mostrador
  const dc = document.createElement('canvas'); dc.width = dc.height = 512; { const x = dc.getContext('2d'); x.fillStyle = '#f4efe2'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.strokeStyle = '#2a2520'; x.lineWidth = 10; x.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2, r0 = i % 5 ? 222 : 196; x.lineWidth = i % 5 ? 4 : 11; x.beginPath(); x.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); x.lineTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); x.stroke(); } }
  const dT = new THREE.CanvasTexture(dc); dT.colorSpace = THREE.SRGBColorSpace;
  const dialM = M({ map: dT, emissive: 0xffffff, emissiveMap: dT, emissiveIntensity: 0, roughness: .5 });
  const dial = add(new THREE.CircleGeometry(2.25, 48), dialM, 0, 7.6, -3.06, tw); dial.rotation.y = PI;
  add(new THREE.TorusGeometry(2.3, .14, 8, 48), mat.darkMetal, 0, 7.6, -3.05, tw);
  const hands = { h: new THREE.Group(), m: new THREE.Group() };
  for (const [k, L, wdt] of [['h', 1.25, .16], ['m', 1.9, .1]]) { hands[k].position.set(0, 7.6, -3.14 - (k === 'm' ? .06 : 0)); tw.add(hands[k]); box(wdt, L, .04, mat.black, 0, L / 2 - .2, 0, hands[k]); }
  out.anim.clock = { hands, dialM, center: new THREE.Vector3(37, 20.1, ZF + 1.9) };
  const TT = ZF + 1.94; twin(34, 12.5, TT, 34, 24.5, TT, 'torre'); twin(40, 12.5, TT, 40, 24.5, TT, 'torre'); twin(34, 24.5, TT, 37, 30.2, TT, 'torre'); twin(37, 30.2, TT, 40, 24.5, TT, 'torre'); twin(34, 12.5, TT, 34, 12.5, TZ, 'torre'); twin(40, 12.5, TT, 40, 12.5, TZ, 'torre');
  for (let i = 0; i < 24; i++) { const a0 = i / 24 * PI * 2, a1 = (i + 1) / 24 * PI * 2; twin(37 + Math.sin(a0) * 2.3, 20.1 + Math.cos(a0) * 2.3, TT, 37 + Math.sin(a1) * 2.3, 20.1 + Math.cos(a1) * 2.3, TT, 'torre'); }
  // 7) prédio B (sálvia), 4 andares
  building({ name: 'aptB', x0: 44, x1: 58, d: 12, color: '#8fa38a', floors: 4, cols: [2.5, 7, 11.5], cornice: true,
    ground: [P(6.1, 1.8, { type: 'door', h: 3.1, kind: 0, tint: 'warm', id: 'aptBdoor', leaf: '#3c4a37' }), P(1, 3.2, { type: 'win', h: 2, y: 1, kind: 5 }), P(9.8, 3.2, { type: 'win', h: 2, y: 1, kind: 3 })],
    story: { '2,0': { kind: 1, id: 'st5' }, '1,2': { kind: 4, tv: true, id: 'st6' } } });

  // ------------------------------------------------ fileira de trás (fundo desfocado, janelas com histórias)
  const backCols = ['#9a958c', '#b8a993', '#8b6f5e', '#a7aeb3', '#c3b8a2', '#7b8580'];
  const backs = [[-60, -43, 8], [-41, -25, 6], [-23, -3, 9], [-1, 13, 5], [15, 33, 4], [35, 59, 5]];
  backs.forEach(([x0, x1, fl], i) => {
    const w = x1 - x0, H = 4 + fl * 3.4, d = 12, z0 = ZB;
    const ncol = Math.floor(w / 3.4), holes = [], ww = 1.1, wh = 1.75;
    const wall = []; // vãos
    for (let f = 0; f < fl; f++) for (let c = 0; c < ncol; c++) {
      const cx = (c + .5) * w / ncol, yb = 4 + f * 3.4 + .95; holes.push({ x: cx - ww / 2, y: yb, w: ww, h: wh });
      const kind = [0, 3, 5, 6, 0, 1, 4, 2, 3, 0][Math.floor(R() * 10)];
      out.windows.push({ c: new THREE.Vector3(x0 + cx, yb + wh / 2, z0 + .38), rot: PI, w: ww, h: wh, d: 3.4, seed: R(), kind, tint: kind === 4 ? [.55, .7, 1] : [1, .66 + R() * .14, .36 + R() * .14], curt: R() < .7 ? R() : 0, b: 'back' + i, back: true });
    }
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, H + .8); s.lineTo(0, H + .8); s.lineTo(0, 0);
    for (const o of holes) { const p = new THREE.Path(); p.moveTo(o.x, o.y); p.lineTo(o.x, o.y + o.h); p.lineTo(o.x + o.w, o.y + o.h); p.lineTo(o.x + o.w, o.y); p.lineTo(o.x, o.y); s.holes.push(p); }
    add(new THREE.ExtrudeGeometry(s, { depth: .32, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1, curveSegments: 1 }), paint(backCols[i]), x0, 0, z0 + .03);
    box(w, H, d - .4, paint(backCols[i]), x0 + w / 2, H / 2, z0 + .4 + (d - .4) / 2);
    box(w + .3, .18, .5, mat.trim, x0 + w / 2, H + .9, z0 + .1);
    for (let k = 0; k < 2; k++) add(new THREE.CylinderGeometry(.8, .8, 1.3, 16), paint('#4a5f72', { roughness: .5 }), x0 + 2 + R() * (w - 4), H + .7, z0 + 3 + R() * 6);
  });

  // ------------------------------------------------ postes de metal escovado + fios
  const lampXs = [-50, -30, -10, 10, 30, 50];
  const poleM = M({ color: 0x5d6166, metalness: .85, roughness: .38, roughnessMap: rep(tex.brushed, 1 / 2) });
  lampXs.forEach((x, i) => {
    const z = -6.9;
    add(new THREE.CylinderGeometry(.22, .26, .5, 16), poleM, x, .4, z);
    add(new THREE.CylinderGeometry(.08, .11, 9, 12), poleM, x, 4.9, z);
    const arm = new THREE.CatmullRomCurve3([new THREE.Vector3(x, 9.3, z), new THREE.Vector3(x, 9.9, z + .6), new THREE.Vector3(x, 10, z + 2), new THREE.Vector3(x, 9.8, z + 3.2)]);
    add(new THREE.TubeGeometry(arm, 24, .065, 8), poleM);
    const head = box(.55, .22, 1.05, poleM, x, 9.68, z + 3.4, scene, .08);
    const bulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0) });
    const bulb = add(new THREE.PlaneGeometry(.4, .85), bulbM, x, 9.56, z + 3.4, scene, false); bulb.rotation.x = PI / 2;
    const pool = decal(x, z + 3.2, 13, 13, [1, .6, .3]);
    out.lamps.push({ x, y: 9.4, z: z + 3.4, bulbM, pool, i });
  });
  const wireM = M({ color: 0x141414, roughness: .6 });
  for (let i = 0; i < lampXs.length - 1; i++) for (const [yy, dz] of [[8.6, 0], [8.2, .25]]) {
    const a = new THREE.Vector3(lampXs[i], yy, -6.9 + dz), b = new THREE.Vector3(lampXs[i + 1], yy, -6.9 + dz), pts = [];
    for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * t, yy - Math.sin(t * PI) * .55, a.z)); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, .028, 5), wireM, 0, 0, 0, scene, false);
  }
  // fios da torre pro prédio B e da loja (atravessam no alto, discretos)
  for (const [x1, x2] of [[30, 26], [50, 52]]) { const pts = []; for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push(new THREE.Vector3(x1 + (x2 - x1) * t, 8.6 + (9.4 - 8.6) * t - Math.sin(t * PI) * .7, -6.9 + (ZF + .1 + 6.9) * t)); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, .025, 5), wireM, 0, 0, 0, scene, false); }

  // ------------------------------------------------ árvores de espuma (do jeito das maquetes)
  const treeAt = (x, z, s = 1) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); scene.add(t);
    add(new THREE.CylinderGeometry(.12 * s, .2 * s, 3.2 * s, 6), mat.trunk, 0, 1.6 * s, 0, t);
    for (let k = 0; k < 7; k++) {
      const g = new THREE.IcosahedronGeometry(1, 1), pa = g.attributes.position;
      for (let v = 0; v < pa.count; v++) { const f = .78 + R() * .42; pa.setXYZ(v, pa.getX(v) * f, pa.getY(v) * f, pa.getZ(v) * f); }
      g.computeVertexNormals();
      const r = (1.1 + R() * .7) * s, o = add(g, mat.foam[k % 3], (R() - .5) * 1.8 * s, (3.4 + R() * 2.2) * s, (R() - .5) * 1.8 * s, t);
      o.scale.setScalar(r);
    }
  };
  [[-54, -21], [-44, -25], [-31, -22], [8, -24.5], [31, -28], [37, -24], [46, -22], [57, -26], [-60, -27]].forEach(([x, z], i) => treeAt(x, z, .9 + R() * .35));
  [[-13, 21], [16.5, 19], [43, 21.5]].forEach(([x, z]) => treeAt(x, z, 1.1));
  // canteiros com arbustos ao longo da cerca
  for (let x = -58; x < 60; x += 4.3) { const g = new THREE.IcosahedronGeometry(.5 + R() * .3, 1); const o = add(g, mat.foam[Math.floor(R() * 3)], x + R(), .45, -12.6 + R() * .8); o.scale.y = .7; }

  // ------------------------------------------------ bonequinhos (pintados, parados)
  const figM = [M({ color: 0x2c3e57, roughness: .7 }), M({ color: 0x6b2a2a, roughness: .7 }), M({ color: 0x8a7a5a, roughness: .7 }), M({ color: 0x2d4a32, roughness: .7 })], skin = M({ color: 0xc89a7a, roughness: .7 });
  const fig = (x, z, k, ry = 0) => { const g = new THREE.Group(); g.position.set(x, .18, z); g.rotation.y = ry; scene.add(g); add(new THREE.CapsuleGeometry(.24, .95, 3, 8), figM[k % 4], 0, .78, 0, g); add(new THREE.SphereGeometry(.18, 10, 8), skin, 0, 1.62, 0, g); add(new THREE.CylinderGeometry(.1, .1, .6, 6), figM[(k + 1) % 4], .1, .3, 0, g); };
  [[-47, 6.2, 0], [-45.6, 6.7, 1, 2.6], [-21, 6.3, 2, .4], [3, 6.1, 3], [27.6, 6.4, 1, -.3], [47, 6.5, 0, 1.2], [-36, -6.2, 2, PI], [16, -6.4, 3, 2.9]].forEach(a => fig(...a));

  // ------------------------------------------------ carros (miniaturas) e caminhão com vergalhão
  const carMats = ['#8c2f2a', '#2f4f6e', '#d9cfb8', '#3f5e45', '#6d6a66', '#b78a32'].map(c => M({ color: c, metalness: .35, roughness: .32 }));
  const glassM = M({ color: 0x0d1014, metalness: .5, roughness: .1 });
  function car(k) {
    const g = new THREE.Group(); scene.add(g);
    box(4.3, 1.05, 1.85, carMats[k % carMats.length], 0, .78, 0, g, .32);
    box(2.3, .85, 1.62, glassM, -.25, 1.55, 0, g, .3);
    for (const [x, z] of [[-1.35, .82], [1.35, .82], [-1.35, -.82], [1.35, -.82]]) { const w = add(new THREE.CylinderGeometry(.38, .38, .28, 16), mat.rubber, x, .38, z, g); w.rotation.x = PI / 2; }
    const hl = new THREE.MeshBasicMaterial({ color: 0x000000 }), tl = new THREE.MeshBasicMaterial({ color: 0x000000 });
    for (const z of [-.58, .58]) { add(new THREE.SphereGeometry(.13, 10, 8), hl, 2.13, .9, z, g, false); add(new THREE.BoxGeometry(.06, .16, .34), tl, -2.16, .95, z, g, false); }
    const beam = decal(0, 0, 9, 4.2, [1, .85, .6]); beam.parent?.remove(beam); g.add(beam); beam.position.set(6, -.0, 0);
    const c = { g, hl, tl, beam, k }; out.cars.push(c); return c;
  }
  for (let i = 0; i < 9; i++) car(i);
  // estacionados
  out.cars[6].g.position.set(-49, .05, 2.9); out.cars[7].g.position.set(52, .05, 2.9); out.cars[7].g.rotation.y = PI;
  const truck = new THREE.Group(); truck.position.set(50, .05, 3.4); scene.add(truck);
  box(2.6, 2.3, 2.1, M({ color: 0x0356C5, metalness: .3, roughness: .4 }), 3.6, 1.55, 0, truck, .25);
  box(1.0, .9, 1.9, glassM, 4.55, 2.0, 0, truck, .15);
  box(6.4, .35, 2.2, mat.darkMetal, -1.1, .95, 0, truck, .05);
  for (const x of [-3.2, -1.6, 3.6]) for (const z of [-.95, .95]) { const w = add(new THREE.CylinderGeometry(.45, .45, .3, 16), mat.rubber, x, .45, z, truck); w.rotation.x = PI / 2; }
  for (let k = 0; k < 18; k++) { const r = add(new THREE.CylinderGeometry(.05, .05, 6.6, 6), rebM, -1.1, 1.2 + Math.floor(k / 6) * .1, -.4 + (k % 6) * .16, truck); r.rotation.z = PI / 2; }

  // ------------------------------------------------ trem (locomotiva + 2 carros de passageiro, janelas acesas)
  const train = new THREE.Group(); train.position.set(-200, .95, TRACK_Z); scene.add(train);
  const tc = document.createElement('canvas'); tc.width = 1024; tc.height = 128; { const x = tc.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 128); for (let i = 0; i < 12; i++) { x.fillStyle = '#fff'; x.fillRect(30 + i * 82, 26, 58, 66); } }
  const twT = new THREE.CanvasTexture(tc);
  const trainBody = M({ color: 0x2f5a46, metalness: .12, roughness: .5 }), trainCream = M({ color: 0xe6dcc4, roughness: .5 });
  const winM = new THREE.MeshBasicMaterial({ color: 0x000000, map: twT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const parts = [];
  for (let c = 0; c < 3; c++) {
    const L = c === 0 ? 15 : 19, x = -c * 20.2 - (c ? 1.8 : 0);
    const car = new THREE.Group(); car.position.x = x; train.add(car);
    box(L, 2.9, 3.3, trainBody, 0, 2.2, 0, car, .35);
    box(L - .2, .55, 3.34, trainCream, 0, 2.6, 0, car, .1);
    box(L - .4, .5, 3.0, trainBody, 0, 3.85, 0, car, .25);
    for (const xx of [-L / 2 + 2.2, L / 2 - 2.2]) for (const z of [-.83, .83]) { const w = add(new THREE.CylinderGeometry(.45, .45, .2, 14), mat.darkMetal, xx, .55, z, car); w.rotation.x = PI / 2; box(2.6, .45, 2.2, mat.darkMetal, xx, .9, 0, car); }
    if (c > 0) for (const s of [-1, 1]) { const wp = add(new THREE.PlaneGeometry(L - 1.4, 1.1), winM, 0, 2.6, s * 1.68, car, false); if (s < 0) wp.rotation.y = PI; }
    if (c === 0) { box(3.4, 1.4, 3.0, glassM, L / 2 - 2.4, 3.2, 0, car, .2); add(new THREE.CircleGeometry(.32, 16), new THREE.MeshBasicMaterial({ color: 0xfff1d0 }), L / 2 + .02, 2.6, 0, car, false).rotation.y = PI / 2; }
    parts.push(car);
  }
  out.anim.train = { g: train, winM };

  // ------------------------------------------------ manchas de luz no chão (decals aditivos)
  function decal(x, z, sx, sz, col, y = .2) {
    const m = new THREE.MeshBasicMaterial({ map: tex.radial, color: new THREE.Color(0, 0, 0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const d = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), m); d.rotation.x = -PI / 2; d.position.set(x, y, z); d.userData.col = new THREE.Color(...col); d.renderOrder = 2; scene.add(d); out.decals.push(d); return d;
  }
  out.decal = decal;
  out.bodies = bodies;
  out.tex = tex;
  return out;
}
