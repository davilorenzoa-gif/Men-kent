// Demonstrações em 3D (trecho depois do trem): um celular de verdade em pé na rua da maquete, com o site
// gravado funcionando na tela. Cada toque no site faz o objeto SAIR DA TELA, voar em arco com o rastro
// laranja da GuDev e pousar na loja no tempo forte da música:
//   Péçaí  → caixas de 10 L iguais às do site + o pote de 1 L com o rótulo real, no palete da calçada
//   Katraka → a luz dos faróis da foto do site voa até o Fusca 3D, que acende lanterna, farol baixo, farol alto
//   Andrade → o desenho do vergalhão descola da tela e vira aço na calçada; cada passo monta a peça
// Repertório usado: celular de titânio (beyond-digital/projeto3), pote 3D com rótulo real
// (pecai-black-friday), Fusca 3D CC BY (aprendizados/fusca-lab), HDRI de estúdio (efeitos/hdri).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eo = t => 1 - Math.pow(1 - t, 3);
const pulse = (t, t0, k = 2.5) => t < t0 ? 0 : Math.exp(-(t - t0) * k);
const bounce = (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ORANGE = new THREE.Color(1.0, .42, .1);

// ---------------------------------------------------------------- geometria do celular (do Beyond Digital)
function rrShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false); return s;
}
function rrGeo(w, h, r, segs = 10) {
  const g = new THREE.ShapeGeometry(rrShape(w, h, r), segs), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g;
}
function slab(w, h, r, d, bev = .012) {
  const g = new THREE.ExtrudeGeometry(rrShape(w, h, r), { depth: d - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 14 });
  g.translate(0, 0, -(d - 2 * bev) / 2); return g;
}
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export async function makeDemo3D(o) {
  const { scene, pmrem, loadEXR, T, BP, VERT, DEMO, radial, camera } = o;
  const [D1, D2, D3] = T.demo;
  const env = pmrem.fromEquirectangular(await loadEXR('assets/hdri/studio.exr')).texture;
  const tl = new THREE.TextureLoader();
  const ld = u => new Promise(r => tl.load(u, r));
  const root = new THREE.Group(); scene.add(root);
  const add = (geo, mat, x = 0, y = 0, z = 0, p = root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const glowMat = (c = 0x000000) => new THREE.MeshBasicMaterial({ map: radial, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });

  // ================================================================ o celular
  const K = 2.3, PH = { w: .98 * K, h: 2.04 * K, d: .085 * K, sw: .91 * K, sh: 1.97 * K };
  const Mt = {
    ti: new THREE.MeshStandardMaterial({ color: 0xb4b6bb, metalness: 1, roughness: .26, envMap: env, envMapIntensity: 1.1 }),
    black: new THREE.MeshStandardMaterial({ color: 0x020203, metalness: 0, roughness: .2, envMap: env, envMapIntensity: .6 }),
    back: new THREE.MeshStandardMaterial({ color: 0x1a1b1e, metalness: .35, roughness: .32, envMap: env, envMapIntensity: .9 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 0, roughness: .04, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, envMap: env, envMapIntensity: .32 }),
    lens: new THREE.MeshStandardMaterial({ color: 0x050507, metalness: .6, roughness: .08, envMap: env }),
  };
  // no vertical a câmera olha de cima: a borda de titânio e o vidro pegam a softbox do estúdio de frente (estoura no bloom)
  if (VERT) { Mt.ti.envMapIntensity = .5; Mt.ti.roughness = .34; Mt.glass.envMapIntensity = .08; }
  const SW = DEMO[0].meta2.w * 1.25, SH = DEMO[0].meta2.h * 1.25;     // 488 × 1055 (os quadros gravados)
  const scv = document.createElement('canvas'); scv.width = SW; scv.height = SH; const sx = scv.getContext('2d');
  const stex = new THREE.CanvasTexture(scv); stex.colorSpace = THREE.SRGBColorSpace; stex.anisotropy = 8;
  const phone = new THREE.Group(); root.add(phone);                       // fica no chão (base do aparelho)
  const tilt = new THREE.Group(); phone.add(tilt);
  const body = new THREE.Group(); body.position.y = PH.h / 2 + .02; tilt.add(body);
  add(slab(PH.w, PH.h, .15 * K, PH.d, .016 * K), Mt.ti, 0, 0, 0, body);
  const bezl = add(rrGeo(PH.w - .018 * K, PH.h - .018 * K, .135 * K), Mt.black, 0, 0, PH.d / 2 + .002, body); bezl.castShadow = false;
  const scrMat = new THREE.MeshBasicMaterial({ map: stex, toneMapped: false }); scrMat.color.setScalar(.92);
  const scr = add(rrGeo(PH.sw, PH.sh, .105 * K), scrMat, 0, 0, PH.d / 2 + .004, body); scr.castShadow = false;
  const isl = add(rrGeo(.25 * K, .072 * K, .036 * K), new THREE.MeshBasicMaterial({ color: 0x000000 }), 0, PH.sh / 2 - .058 * K, PH.d / 2 + .006, body); isl.castShadow = false;
  const gl = add(rrGeo(PH.w - .018 * K, PH.h - .018 * K, .135 * K), Mt.glass, 0, 0, PH.d / 2 + .008, body); gl.castShadow = false;
  const back = add(rrGeo(PH.w - .03 * K, PH.h - .03 * K, .13 * K), Mt.back, 0, 0, -PH.d / 2 - .002, body); back.rotation.y = Math.PI;
  add(slab(.4 * K, .42 * K, .1 * K, .022 * K, .006 * K), Mt.ti, .22 * K, .72 * K, -PH.d / 2 - .02, body);
  for (const [x, y] of [[.13, .82], [.13, .62], [.31, .72]]) { const l = add(new THREE.CylinderGeometry(.06 * K, .065 * K, .03 * K, 32), Mt.lens, x * K, y * K, -PH.d / 2 - .06, body); l.rotation.x = Math.PI / 2; }
  for (const [y, h] of [[.5, .2], [.2, .12], [.02, .12]]) { const b = add(slab(.016 * K, h * K, .007 * K, .03 * K, .004 * K), Mt.ti, -PH.w / 2 - .01, y * K, 0, body); b.rotation.y = Math.PI / 2; }
  // sombra de contato no asfalto (o aparelho apoiado na rua)
  const shadowT = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, false);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(PH.w * 1.7, PH.d * 9), new THREE.MeshBasicMaterial({ map: shadowT, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .03; phone.add(shadow);
  // ponto da tela (u,v do site: 0..1, de cima pra baixo) no mundo
  const screenPt = (u, v, out = new THREE.Vector3()) => { out.set((u - .5) * PH.sw, (.5 - v) * PH.sh, PH.d / 2 + .02); return body.localToWorld(out); };

  // estações: onde o celular fica em cada loja (H e V têm a própria, a câmera de cada formato é outra)
  const ST = VERT ? o.stationsV : o.stationsH;
  function pose(t) {
    const tin = D1 - .35, land = tin + .5, tout = T.songEnd - .15;
    const legs = T.legs;                                                  // viagens entre as lojas (as mesmas da câmera e do som)
    let a = ST[0], b = ST[0], u = 0, hop = 0;
    if (t >= legs[1][0]) { a = ST[1]; b = ST[2]; u = clamp((t - legs[1][0]) / (legs[1][1] - legs[1][0])); }
    else if (t >= legs[0][0]) { a = ST[0]; b = ST[1]; u = clamp((t - legs[0][0]) / (legs[0][1] - legs[0][0])); }
    const e = eio(u); hop = Math.sin(Math.PI * e) * 1.1;
    const x = lerp(a.x, b.x, e), z = lerp(a.z, b.z, e), yaw = lerp(a.yaw, b.yaw, e), tl = lerp(a.tilt, b.tilt, e);
    // entra caindo do alto e quica no asfalto (no tempo); sai subindo quando a câmera recua
    const ui = clamp((t - tin) / (land - tin)), drop = (1 - bounce(ui)) * 9, uo = eio(clamp((t - tout) / .75));
    const lean = (u > 0 && u < 1 ? Math.sin(Math.PI * e) * .22 * Math.sign(b.x - a.x) : 0);
    return { x, y: drop + hop + uo * 14, z, yaw: yaw + uo * 1.4, tilt: tl, lean, vis: t > tin && t < tout + .8, sc: 1 - .4 * uo };
  }

  // ================================================================ tela: o site gravado + toques
  const SITE = DEMO.map(d => d);
  function frameOf(d, t) { const m = d.meta2, i = Math.max(0, Math.min(m.n - 1, Math.round((t - m.t0) * m.fps))); return d.img[i]; }
  const curOf = t => t < D2 - .15 ? 0 : t < D3 - .15 ? 1 : 2;
  function drawScreen(t) {
    const w = SW, h = SH, x = sx; x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    const cur = curOf(t), ts = [0, D2, D3][cur], sw = cur > 0 ? eio(clamp((t - (ts - .3)) / .42)) : 1;
    if (sw < 1) { const im = frameOf(SITE[cur - 1], t); if (im) x.drawImage(im, -sw * w * 1.04, 0, w, h); }
    const im = frameOf(SITE[cur], t); if (im) x.drawImage(im, (1 - sw) * w * 1.04, 0, w, h);
    // Andrade: o desenho descolou da tela (buraco escuro enquanto ele voa)
    if (cur === 2) { const v = SITE[2].meta2.vis, t0 = SITE[2].meta2.taps[0].t, a = sm(t0 + .02, t0 + .1, t) * (1 - sm(t0 + .35, t0 + .7, t));
      if (a > 0) { x.fillStyle = `rgba(1,4,12,${.92 * a})`; x.beginPath(); x.roundRect(v.x0 * w, v.y0 * h, (v.x1 - v.x0) * w, (v.y1 - v.y0) * h, 18); x.fill(); } }
    // toques: o dedo aperta (ponto) e a onda abre
    for (const tp of SITE[cur].meta2.taps) {
      const u = (t - tp.t + .12) / .6; if (u < 0 || u > 1) continue;
      const cx = tp.x * w, cy = tp.y * h, press = u < .2 ? u / .2 : 1 - sm(.25, .55, u);
      x.save(); x.globalAlpha = press * .55; x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, 34, 0, 7); x.fill();
      const r = 30 + 110 * eo(clamp((u - .18) / .82)); x.globalAlpha = (1 - u) * .9; x.lineWidth = 6; x.strokeStyle = '#fff'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.restore();
    }
    stex.needsUpdate = true;
  }

  // ================================================================ voos (tela → loja)
  const TRAIL_N = 28;
  function makeTrail() {
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.frustumCulled = false; m.renderOrder = 5; root.add(m); m.visible = false; return m;
  }
  // rastro: fita virada pra câmera ao longo do arco, grossa na frente e sumindo atrás
  function setTrail(m, pts, width, col, a) {
    const n = pts.length; if (n < 2 || a <= 0) { m.visible = false; return; }
    const pos = new Float32Array(n * 2 * 3), cl = new Float32Array(n * 2 * 3), idx = [];
    const cp = camera.position, tmp = V(0, 0, 0), side = V(0, 0, 0), dir = V(0, 0, 0);
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[Math.min(n - 1, i + 1)], pp = pts[Math.max(0, i - 1)];
      dir.subVectors(q, pp).normalize(); tmp.subVectors(cp, p).normalize(); side.crossVectors(dir, tmp).normalize();
      const k = i / (n - 1), wd = width * (.15 + .85 * k);
      for (let s = 0; s < 2; s++) { const sg = s ? 1 : -1; pos.set([p.x + side.x * wd * sg, p.y + side.y * wd * sg, p.z + side.z * wd * sg], (i * 2 + s) * 3);
        const v = Math.pow(k, 1.6) * a; cl.set([col.r * v, col.g * v, col.b * v], (i * 2 + s) * 3); }
      if (i < n - 1) { const j = i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setIndex(idx);
    m.geometry.dispose(); m.geometry = g; m.visible = true;
  }
  const bez = (a, b, c, u, out = V(0, 0, 0)) => out.set(0, 0, 0).addScaledVector(a, (1 - u) * (1 - u)).addScaledVector(b, 2 * u * (1 - u)).addScaledVector(c, u * u);
  // anel de luz no chão onde pousa
  function makeRing(col) {
    const tex = canvasTex(256, 256, (x) => { x.strokeStyle = '#fff'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.stroke(); x.filter = 'blur(6px)'; x.lineWidth = 16; x.globalAlpha = .6; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.stroke(); }, false);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 4; root.add(m); m.visible = false; m.userData.col = new THREE.Color(col); return m;
  }
  const flights = [];
  // f: { t0, t1, uv:[u,v], to(): Vector3, obj, s0, spin, col, width, apex, ring?, ringAt? }
  function flight(f) { f.trail = makeTrail(); if (f.ring !== false) f.ringM = makeRing(f.ringCol || 0xffb070); flights.push(f); return f; }
  const P0 = V(0, 0, 0), P1 = V(0, 0, 0), P2 = V(0, 0, 0), Q = V(0, 0, 0);
  function runFlights(t) {
    for (const f of flights) {
      const u = (t - f.t0) / (f.t1 - f.t0);
      if (u < 0) { f.obj.visible = false; f.trail.visible = false; if (f.ringM) f.ringM.visible = false; continue; }
      screenPt(f.uv[0], f.uv[1], P0); P2.copy(f.to());
      const d = P0.distanceTo(P2); P1.lerpVectors(P0, P2, .45); P1.y = Math.max(P0.y, P2.y) + (f.apex ?? (.9 + d * .28));
      // posição (lança rápido, freia no fim) e o rastro
      const uu = Math.min(1, u), e = 1 - Math.pow(1 - uu, 1.9);
      if (u < 1) {
        bez(P0, P1, P2, e, Q); f.obj.position.copy(Q);
        const s = lerp(f.s0 ?? .2, 1, eo(clamp(uu * 1.4))) * (1 + .12 * Math.sin(Math.PI * uu)); f.obj.scale.setScalar(s * (f.scale ?? 1));
        f.obj.rotation.set(f.rx ?? 0, (f.ry ?? 0) + (1 - e) * (f.spin ?? 1.6), (1 - e) * (f.roll ?? .5));
      } else {
        // pousou: quique curto e assenta
        const v = clamp((t - f.t1) / .45), b = (1 - bounce(Math.min(1, .36 + v * .64))) * .5 * (1 - v);
        f.obj.position.copy(P2); f.obj.position.y += b; f.obj.scale.setScalar(f.scale ?? 1); f.obj.rotation.set(f.rx ?? 0, f.ry ?? 0, 0);
      }
      f.obj.visible = !f.hideAfter || t < f.t1 + f.hideAfter;
      if (f.onFly) f.onFly(t, u);
      const tail = clamp(u - .5), head = Math.min(1, u), fade = 1 - clamp((t - f.t1) / .35);
      if (head > tail && fade > 0) { const pts = []; for (let i = 0; i < TRAIL_N; i++) { const k = lerp(tail, head, i / (TRAIL_N - 1)); pts.push(bez(P0, P1, P2, 1 - Math.pow(1 - k, 1.9))); } setTrail(f.trail, pts, f.width ?? .08, f.col || ORANGE, 2.6 * fade); }
      else f.trail.visible = false;
      if (f.ringM) { const r = clamp((t - f.t1) / .7); f.ringM.visible = t >= f.t1 && r < 1; if (f.ringM.visible) { const g = f.ringAt ? f.ringAt() : P2; f.ringM.position.set(g.x, (f.ringY ?? .22), g.z); f.ringM.scale.setScalar(.6 + 3.2 * eo(r)); f.ringM.material.color.copy(f.ringM.userData.col).multiplyScalar(2.2 * (1 - r)); } }
    }
  }

  // ================================================================ Péçaí: palete, caixas do site e o pote de verdade
  const PE = { x: -33.6, z: 5.6 };
  const pal = new THREE.Group(); pal.position.set(PE.x, .18, PE.z); root.add(pal);
  {
    const wood = new THREE.MeshStandardMaterial({ color: 0xb08457, roughness: .85 }), woodD = new THREE.MeshStandardMaterial({ color: 0x7d5a38, roughness: .9 });
    for (const z of [-.7, -.23, .23, .7]) add(new THREE.BoxGeometry(3.7, .07, .32), wood, 0, .27, z, pal);
    for (const x of [-1.6, 0, 1.6]) for (const z of [-.7, 0, .7]) add(new THREE.BoxGeometry(.24, .2, .24), woodD, x, .13, z, pal);
    for (const x of [-1.6, 0, 1.6]) add(new THREE.BoxGeometry(.28, .05, 1.72), wood, x, .02, 0, pal);
  }
  const PAL_TOP = .18 + .305;
  // caixa "10L" no estilo do próprio site (roxo do açaí, creme do cupuaçu)
  const boxTex = (bg1, bg2, fg, txt) => canvasTex(512, 300, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bg1); g.addColorStop(1, bg2); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = '700 130px IT, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 6); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); });
  const tAc = boxTex('#8e3dbb', '#5e1f86', '#ffffff', '10L'), tCu = boxTex('#f7e7b4', '#e3c97e', '#5a3a12', '10L');
  const boxMat = (tx, c) => new THREE.MeshStandardMaterial({ map: tx, roughness: .5, envMap: env, envMapIntensity: .35, emissive: c, emissiveIntensity: 0 });
  const BX = { w: 1.12, h: .66, d: .8 };
  const mkBox = (tx, c) => { const g = new THREE.Group(); const m = add(new RoundedBoxGeometry(BX.w, BX.h, BX.d, 3, .07), boxMat(tx, c), 0, BX.h / 2, 0, g); g.userData.m = m; root.add(g); g.visible = false; return g; };
  const box1 = mkBox(tAc, 0x6a2a9a), box2 = mkBox(tAc, 0x6a2a9a), box3 = mkBox(tCu, 0xd9b86a);
  // o pote de 1 L com o rótulo real (mesmo torno do filme da Black Friday)
  const [lab, lidT] = await Promise.all([ld('assets/repertorio/pote3d-rotulo.jpg'), ld('assets/repertorio/pote3d-tampa.jpg')]);
  lab.colorSpace = lidT.colorSpace = THREE.SRGBColorSpace; lab.anisotropy = 8; lab.wrapS = THREE.RepeatWrapping;
  const pot = new THREE.Group(); root.add(pot); pot.visible = false;
  {
    const Hh = 1.41, rb = .40, rt = .50, S = .62, g = new THREE.Group(); g.scale.setScalar(S); pot.add(g);
    const prof = []; for (let i = 0; i <= 40; i++) { const v = i / 40; prof.push(new THREE.Vector2(lerp(rb, rt, v), v * Hh)); }
    const bodyP = add(new THREE.LatheGeometry(prof, 96), new THREE.MeshPhysicalMaterial({ map: lab, roughness: .42, clearcoat: .35, clearcoatRoughness: .35, envMap: env, envMapIntensity: .8, side: THREE.DoubleSide }), 0, 0, 0, g); bodyP.rotation.y = -Math.PI;
    const lprof = [V(rt - .005, Hh - .02), V(rt + .035, Hh - .01), V(rt + .045, Hh + .04), V(rt + .045, Hh + .13), V(rt + .03, Hh + .15), V(rt, Hh + .155)].map(p => new THREE.Vector2(p.x, p.y));
    add(new THREE.LatheGeometry(lprof, 96), new THREE.MeshPhysicalMaterial({ color: 0x6a32a6, roughness: .26, clearcoat: .9, clearcoatRoughness: .2, envMap: env, envMapIntensity: 1.0 }), 0, 0, 0, g);
    const top = add(new THREE.CircleGeometry(rt + .03, 72), new THREE.MeshPhysicalMaterial({ map: lidT, roughness: .35, clearcoat: .6, envMap: env, envMapIntensity: .8 }), 0, Hh + .152, 0, g); top.rotation.x = -Math.PI / 2;
  }
  // pousos no palete (ordem dos toques no site: açaí 10, açaí 10, cupuaçu 10, açaí 1 L)
  const peSlot = [V(-1.22, 0, .18), V(0, 0, .18), V(1.22, 0, .18), V(.55, 0, -.55)].map(v => () => V(PE.x + v.x, PAL_TOP, PE.z + v.z));
  const peObj = [box1, box2, box3, pot];
  SITE[0].meta2.taps.forEach((tp, k) => flight({ t0: tp.t, t1: tp.t + SITE[0].meta2.tapLead, uv: [tp.x - .12, tp.y], to: peSlot[k], obj: peObj[k], s0: .25, spin: k === 3 ? 2.6 : 1.4, roll: .4, ry: k === 3 ? .5 : 0, ringCol: 0xc27bff }));

  // ================================================================ Katraka: o Fusca 3D e os faróis que vêm da tela
  const KA = { x: -16.3, z: 5.3, yaw: o.fuscaYaw ?? -.55 };
  const fusca = new THREE.Group(); fusca.position.set(KA.x, .04, KA.z); fusca.rotation.y = KA.yaw; root.add(fusca);
  const gltf = await new Promise((r, j) => new GLTFLoader().load('assets/repertorio/fusca.glb', r, undefined, j));
  const car = gltf.scene; const bb = new THREE.Box3().setFromObject(car), sz = bb.getSize(V(0, 0, 0));
  const long = sz.x > sz.z ? 'x' : 'z', L = 4.6, s = L / Math.max(sz.x, sz.z);
  car.scale.setScalar(s); const bb2 = new THREE.Box3().setFromObject(car), c2 = bb2.getCenter(V(0, 0, 0));
  car.position.set(-c2.x, -bb2.min.y, -c2.z);
  const carPivot = new THREE.Group(); carPivot.add(car); fusca.add(carPivot);
  if (long === 'x') carPivot.rotation.y = Math.PI / 2;           // comprimento no eixo z do grupo; frente = +z (ajuste em o.fuscaFront)
  if (o.fuscaFront === -1) carPivot.rotation.y += Math.PI;
  car.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; const mm = m.material; if (mm) { mm.envMap = env; mm.envMapIntensity = .9; if (mm.metalness !== undefined && mm.color && mm.color.getHex() !== 0xffffff) { mm.metalness = Math.max(mm.metalness, .25); mm.roughness = Math.min(mm.roughness ?? .5, .45); } } } });
  const sz2 = new THREE.Box3().setFromObject(carPivot).getSize(V(0, 0, 0));
  const HL = o.headlights || { x: .33 * sz2.x, y: .5 * sz2.y, z: .5 * sz2.z - .28 };
  const lampM = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false }), parkM = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false });
  const flareM = glowMat(), beamM = glowMat(), poolM = glowMat();
  const lamps = [], flares = [];
  for (const sg of [-1, 1]) {
    const l = add(new THREE.CircleGeometry(.2, 28), lampM, sg * HL.x, HL.y, HL.z + .02, fusca); l.castShadow = false; lamps.push(l);
    const pk = add(new THREE.CircleGeometry(.07, 16), parkM, sg * (HL.x + .02), HL.y - .32, HL.z + .05, fusca); pk.castShadow = false;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flareM); f.position.set(sg * HL.x, HL.y, HL.z + .12); f.renderOrder = 6; fusca.add(f); flares.push(f);
  }
  // facho no chão à frente do carro e luz que bate na rua/fachada
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), poolM); pool.rotation.x = -Math.PI / 2; pool.renderOrder = 3; fusca.add(pool);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 40, 1, true), new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.15, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, false), color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  beam.renderOrder = 4; fusca.add(beam);
  const kaLight = new THREE.PointLight(0xffe2b8, 0, 16, 1.6); kaLight.position.set(0, 1.2, HL.z + 2.2); fusca.add(kaLight);
  const hlWorld = (sg) => () => fusca.localToWorld(V(sg * HL.x, HL.y, HL.z + .1));
  // luz dos faróis da foto do site (halos) → faróis do Fusca; um par de orbes por toque
  const orbs = [];
  SITE[1].meta2.taps.forEach((tp, k) => SITE[1].meta2.halos.forEach((hh, j) => {
    const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat(0xffe9c8)); m.renderOrder = 7; g.add(m); root.add(g); g.visible = false; orbs.push(m);
    flight({ t0: tp.t + j * .03, t1: tp.t + SITE[1].meta2.tapLead, uv: [hh.x, hh.y], to: hlWorld(j ? -1 : 1), obj: g, s0: .4, scale: .55 + .2 * k, spin: 0, roll: 0, col: new THREE.Color(1, .78, .45), width: .05 + .015 * k, apex: 1.4, ring: false, hideAfter: .05 });
  }));
  const kaStage = (t) => { const a = SITE[1].meta2.taps.map(tp => tp.t + SITE[1].meta2.tapLead); return t < a[0] ? 0 : t < a[1] ? 1 : t < a[2] ? 2 : 3; };

  // ================================================================ Andrade: o desenho vira aço na calçada
  const AN = { x: 4.6, z: 5.7 };
  const rb = new THREE.Group(); rb.position.set(AN.x, .18, AN.z); rb.scale.setScalar(1.45); root.add(rb);
  const steel = new THREE.MeshStandardMaterial({ color: 0x7a7068, metalness: .75, roughness: .42, envMap: env, envMapIntensity: .7 });
  const woodS = new THREE.MeshStandardMaterial({ color: 0x7d5a38, roughness: .9 });
  const part = (fn) => { const g = new THREE.Group(); rb.add(g); fn(g); g.visible = false; return g; };
  const bar = (p, x, y, z, len, r = .034) => { const m = add(new THREE.CylinderGeometry(r, r, len, 8), steel, x, y, z, p); m.rotation.z = Math.PI / 2; return m; };
  const loop = (p, x, y, z, w, h) => { for (const [dy, dz, ww, hh] of [[h / 2, 0, .03, w], [-h / 2, 0, .03, w], [0, w / 2, h, .03], [0, -w / 2, h, .03]]) add(new THREE.BoxGeometry(.03, ww, hh), steel, x, y + dy, z + dz, p); };
  const sleepers = part(p => { for (const x of [-1.3, 1.3]) add(new THREE.BoxGeometry(.18, .15, 1.6), woodS, x, .075, 0, p); });
  const bundle = part(p => { for (let i = 0; i < 9; i++) bar(p, 0, .19 + Math.floor(i / 3) * .068, -.45 + (i % 3) * .068, 3.6); });
  const stirr = part(p => { for (let i = 0; i < 6; i++) { const q = new THREE.Group(); q.position.set(-1.1 + i * .05, .44 + i * .02, .32); q.rotation.z = Math.PI / 2; p.add(q); loop(q, 0, 0, 0, .42, .58); } });
  const cage = part(p => { const w = .42, h = .58, y0 = .17 + h / 2; for (const [dy, dz] of [[-h / 2, -w / 2], [-h / 2, w / 2], [h / 2, -w / 2], [h / 2, w / 2]]) bar(p, 0, y0 + dy, .3 + dz, 3.4); for (let i = 0; i < 10; i++) loop(p, -1.55 + i * .344, y0, .3, w, h); });
  const tagTex = canvasTex(360, 260, (x, w, h) => { x.fillStyle = '#f6f3ec'; x.fillRect(0, 0, w, h); x.fillStyle = '#0356c5'; x.font = '700 54px IT, sans-serif'; x.textAlign = 'center'; x.fillText('ANDRADE', w / 2, 78); x.fillStyle = '#111'; x.font = '500 64px IT, sans-serif'; x.fillText('30x55', w / 2, 158); x.font = '400 40px JB, monospace'; x.fillText('L 3,00 m', w / 2, 220); });
  const tagM = new THREE.MeshStandardMaterial({ map: tagTex, roughness: .6, emissive: 0xffffff, emissiveMap: tagTex, emissiveIntensity: 0 });
  const tag = part(p => { const m = add(new THREE.PlaneGeometry(.5, .36), tagM, .35, .17 + .58 + .02, .3 - .21 - .03, p); m.rotation.y = Math.PI; m.castShadow = false; const f = add(new THREE.CylinderGeometry(.004, .004, .2, 4), steel, .35, .17 + .58 + .2, .3 - .21 - .03, p); f.castShadow = false; });
  // o "recorte" do desenho que sai da tela (textura cortada do quadro do site no instante do toque)
  const vis = SITE[2].meta2.vis, at0 = SITE[2].meta2.taps[0];
  const cutCv = document.createElement('canvas'); cutCv.width = 512; cutCv.height = Math.round(512 * (vis.y1 - vis.y0) * SH / ((vis.x1 - vis.x0) * SW));
  const cutTex = new THREE.CanvasTexture(cutCv); cutTex.colorSpace = THREE.SRGBColorSpace;
  { const im = frameOf(SITE[2], at0.t + .02); if (im) { const c = cutCv.getContext('2d'); c.drawImage(im, vis.x0 * im.width, vis.y0 * im.height, (vis.x1 - vis.x0) * im.width, (vis.y1 - vis.y0) * im.height, 0, 0, cutCv.width, cutCv.height); cutTex.needsUpdate = true; } }
  const cardW = (vis.x1 - vis.x0) * PH.sw, cardH = (vis.y1 - vis.y0) * PH.sh;
  const card = new THREE.Group(); root.add(card); card.visible = false;
  const cardM = new THREE.MeshBasicMaterial({ map: cutTex, transparent: true, toneMapped: false, side: THREE.DoubleSide }); cardM.color.setScalar(.95);
  const cardMesh = new THREE.Mesh(new THREE.PlaneGeometry(cardW, cardH), cardM); card.add(cardMesh);
  const cardEdge = new THREE.Mesh(new THREE.PlaneGeometry(cardW * 1.1, cardH * 1.18), glowMat(0x000000)); cardEdge.position.z = -.01; card.add(cardEdge);
  const anTaps = SITE[2].meta2.taps, anLead = SITE[2].meta2.tapLead;
  const rbTarget = () => rb.localToWorld(V(0, .5, .3));
  // toque 1 (corte): o desenho inteiro voa e vira o feixe de vergalhão
  flight({ t0: anTaps[0].t, t1: anTaps[0].t + anLead, uv: [(vis.x0 + vis.x1) / 2, (vis.y0 + vis.y1) / 2], to: rbTarget, obj: card, s0: 1, scale: 1, spin: 0, roll: 0, apex: 1.2, hideAfter: .02, ringCol: 0xffc21a, ringAt: () => rb.localToWorld(V(0, 0, .2)),
    onFly: (t, u) => { const k = clamp(u); card.quaternion.copy(body.getWorldQuaternion(new THREE.Quaternion())); const fl = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 * eio(k), 0, 0)); card.quaternion.multiply(fl); card.scale.setScalar(lerp(1, .55, eio(k))); cardM.opacity = 1 - sm(.8, 1, k); cardEdge.material.color.setRGB(1, .7, .2).multiplyScalar(1.4 * Math.sin(Math.PI * k)); } });
  // toques 2–4 (dobra, armação, entrega): um pulso sai do número do passo e a peça muda na calçada
  for (let k = 1; k < 4; k++) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat(0xfff0c0)); m.renderOrder = 7; g.add(m); root.add(g); g.visible = false; orbs.push(m);
    flight({ t0: anTaps[k].t, t1: anTaps[k].t + anLead, uv: [anTaps[k].x, anTaps[k].y], to: rbTarget, obj: g, s0: .6, scale: .6, spin: 0, roll: 0, col: new THREE.Color(1, .78, .2), width: .06, hideAfter: .03, ringCol: 0xffc21a, ringAt: () => rb.localToWorld(V(0, 0, .2)) }); }
  const anLand = anTaps.map(tp => tp.t + anLead);
  const dropIn = (g, t0, t, h = .9) => { const u = (t - t0 + .02) / .3; g.visible = u >= 0; if (u < 0) return; g.position.y = (1 - bounce(Math.min(1, u))) * h; };

  // ================================================================ atualização (todo subquadro)
  const _q = new THREE.Quaternion();
  function update(t) {
    const P = pose(t); root.visible = t > D1 - 1.2 && t < T.songEnd + 6;
    phone.visible = P.vis; phone.position.set(P.x, P.y, P.z); phone.rotation.set(0, P.yaw, P.lean); tilt.rotation.x = -P.tilt; phone.scale.setScalar(P.sc);
    shadow.material.opacity = clamp(1 - P.y / 3) * .9; shadow.position.y = .03 - P.y;   // a sombra fica no chão
    root.updateMatrixWorld(true);
    if (P.vis) drawScreen(t);
    runFlights(t);
    // orbes de luz sempre viradas pra câmera
    for (const m of orbs) m.parent.visible && m.quaternion.copy(camera.quaternion);
    for (const f of flares) f.quaternion.copy(camera.quaternion);
    // Péçaí: brilho rápido na caixa quando ela pousa
    peObj.forEach((g, k) => { const m = g.userData.m; if (m) m.material.emissiveIntensity = .9 * pulse(t, SITE[0].meta2.taps[k].t + SITE[0].meta2.tapLead, 4); });
    pal.visible = t > D1 - 1.2;
    // Katraka: estágio do farol
    const st = kaStage(t), a = SITE[1].meta2.taps.map(tp => tp.t + SITE[1].meta2.tapLead), kick = st > 0 ? 1 + .6 * pulse(t, a[st - 1], 7) : 1;
    const lv = [0, .25, 2.2, 4.2][st] * kick;
    lampM.color.setRGB(1.5 * lv + .02, 1.35 * lv + .02, 1.05 * lv + .02); parkM.color.setRGB(st >= 1 ? 3 * kick : .05, st >= 1 ? 1.5 * kick : .03, st >= 1 ? .25 * kick : .02);
    flareM.color.setRGB(.9, .78, .6).multiplyScalar([0, .25, 1.1, 2.0][st] * kick); flares.forEach(f => f.scale.setScalar([0, .6, 1.6, 3.2][st] * (st ? kick : 1) + .001));
    const far = st === 3 ? 1 : 0;
    pool.position.set(0, .06 - .04, HL.z + (far ? 4.2 : 2.6)); pool.scale.set(far ? 4.6 : 3.4, far ? 8 : 4.6, 1); poolM.color.setRGB(.55, .47, .35).multiplyScalar([0, 0, .6, .9][st] * kick);
    beam.position.set(0, HL.y - .2, HL.z + (far ? 3.6 : 2.4)); beam.rotation.set(-Math.PI / 2 - .12, 0, 0); beam.scale.set(far ? 1.6 : 1.1, far ? 7 : 4.6, far ? .8 : .55); beam.material.color.setRGB(.5, .44, .34).multiplyScalar([0, 0, .35, .55][st] * kick);
    kaLight.intensity = [0, 0, 26, 60][st] * kick;
    fusca.visible = t > D2 - 3 && t < T.songEnd + 6;
    // Andrade: a peça se monta na calçada a cada passo
    rb.visible = t > D3 - 2;
    dropIn(sleepers, anLand[0] - .06, t, .4); dropIn(bundle, anLand[0], t, .7); dropIn(stirr, anLand[1], t, .7);
    dropIn(cage, anLand[2], t, .5); if (t >= anLand[2]) stirr.visible = false; if (t >= anLand[2]) bundle.visible = false;
    dropIn(tag, anLand[3], t, .5); tagM.emissiveIntensity = .15 + 1.1 * pulse(t, anLand[3], 3);
    tag.rotation.z = Math.sin((t - anLand[3]) * 7) * .12 * pulse(t, anLand[3], 2.5);
  }
  return { update, phone, body, fusca, pal, rb, PH, curOf, screenPt, pose };
}
