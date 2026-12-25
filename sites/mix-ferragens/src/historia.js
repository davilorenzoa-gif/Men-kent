import * as THREE from 'three';
import { L, A, router } from './chapa.js';
import { lim, mapa, suave, mix, trilha } from './util.js';
import { svg } from './logo.js';
// Uma chapa de 2750 x 1850 vira um armário de 900 x 1800 x 450. O plano é real: serra de 4 mm, 8 peças e a sobra.
const K = .002, T = .05, V3 = THREE.Vector3;
const PECAS = [ // nome, x, y, larg, alt (mm)
  ['latE', 0, 0, 1800, 450], ['topo', 1804, 0, 864, 450], ['latD', 0, 454, 1800, 450], ['base', 1804, 454, 864, 450],
  ['porta', 0, 908, 1800, 450], ['p1', 1804, 908, 864, 450], ['p2', 0, 1362, 864, 450], ['p3', 868, 1362, 864, 450],
  ['s1', 1736, 1362, 932, 450], ['s2', 2672, 0, 78, 1812], ['s3', 0, 1816, 2750, 34]];
const base = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(...x), new V3(...y), new V3(...z)));
const EM_PE = { lat: base([0,1,0],[0,0,1],[1,0,0]), hor: base([1,0,0],[0,0,-1],[0,1,0]), porta: base([0,1,0],[1,0,0],[0,0,-1]) };
export const PASSOS = [.02, .27, .44, .61, .75];
export function historia(cena, madeira, mobile) {
  const rig = new THREE.Group(); cena.add(rig);
  const mTopo = new THREE.MeshStandardMaterial({ map: madeira, roughness: .55, envMapIntensity: .7 }), mMiolo = new THREE.MeshStandardMaterial({ color: '#b98a55', roughness: .95 });
  const mFita = new THREE.MeshPhysicalMaterial({ color: '#ffc400', roughness: .35, clearcoat: .5 }), amarelo = new THREE.Color('#ffc400'), carv = new THREE.Color('#a98352');
  const pecas = {}; for (const [n, x, y, w, h] of PECAS) { const g = new THREE.Group(), geo = new THREE.BoxGeometry(w * K, h * K, T), uv = geo.attributes.uv;
    for (let i = 16; i < 24; i++) { const u = uv.getX(i), v = uv.getY(i), uu = i < 20 ? u : 1 - u; uv.setXY(i, (x + uu * w) / 2750 * 1.35, (1 - (y + (1 - v) * h) / 1850) * .9); }
    const m = new THREE.Mesh(geo, [mMiolo, mMiolo, mMiolo, mMiolo, mTopo, mTopo]); m.castShadow = m.receiveShadow = true; g.add(m);
    const p = pecas[n] = { g, w: w * K, h: h * K, c: new V3((x + w / 2) * K - L / 2, A / 2 - (y + h / 2) * K, 0), sobra: n[0] === 's' }; rig.add(g);
    if (!p.sobra) p.fitas = [1, -1].map(s => { const f = new THREE.Mesh(new THREE.BoxGeometry(1, .014, T + .004), mFita); f.position.y = s * (p.h / 2 + .007); f.castShadow = true; g.add(f); return f; }); }
  const lista = ['latE', 'topo', 'latD', 'base', 'porta', 'p1', 'p2', 'p3'];
  // ---- corte
  const S = new THREE.Shape(), nd = 48; for (let i = 0; i < nd; i++) { const a = i / nd * Math.PI * 2, b = (i + .72) / nd * Math.PI * 2; S[i ? 'lineTo' : 'moveTo'](Math.cos(a) * .62, Math.sin(a) * .62); S.lineTo(Math.cos(b) * .565, Math.sin(b) * .565); }
  const fu = new THREE.Path(); fu.absarc(0, 0, .07, 0, 7); S.holes.push(fu); for (let i = 0; i < 5; i++) { const q = new THREE.Path(), a = i / 5 * 6.283; q.absarc(Math.cos(a) * .36, Math.sin(a) * .36, .05, 0, 7); S.holes.push(q); }
  const aco = new THREE.MeshStandardMaterial({ color: '#dfe4ea', roughness: .24, metalness: 1 }), escuro = new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: .5, metalness: .6 });
  const serra = new THREE.Group(), disco = new THREE.Mesh(new THREE.ExtrudeGeometry(S, { depth: .022, bevelEnabled: false }).translate(0, 0, -.011), aco); disco.castShadow = true; const fl = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .09, 32).rotateX(Math.PI / 2), escuro); disco.add(fl); serra.add(disco); rig.add(serra);
  const X = x => x * K - L / 2, Y = y => A / 2 - y * K;
  const cortes = [[X(-60), Y(452), X(2810), Y(452)], [X(2810), Y(906), X(-60), Y(906)], [X(-60), Y(1360), X(2810), Y(1360)], [X(1802), Y(-60), X(1802), Y(1420)]];
  const mk = new THREE.MeshBasicMaterial({ color: '#2a1a0c' }), sulcos = cortes.map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mk); m.position.z = T / 2 + .002; rig.add(m); return m; });
  // ---- fita: rolos correndo pelas bordas
  const rolos = ['p2', 'p3', 'porta', 'p1'].map(n => { const r = new THREE.Group(), a = new THREE.Mesh(new THREE.TorusGeometry(.2, .085, 4, 60).rotateX(0), mFita); a.scale.z = .5; const pts = [[.13, -.03], [.27, -.03], [.27, .03], [.13, .03], [.13, -.03]].map(p => new THREE.Vector2(...p)); a.geometry = new THREE.LatheGeometry(pts, 60); a.scale.z = 1; a.rotation.x = Math.PI / 2; a.castShadow = true; const b = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .058, 40), escuro); b.rotation.x = Math.PI / 2; const ris = new THREE.Mesh(new THREE.BoxGeometry(.2, .02, .064), aco); r.add(a, b, ris); rig.add(r); return [n, r]; });
  // ---- usinagem: 3 copos de 35 mm e a dobradiça
  const cv = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), c = cv.getContext('2d'), gr = c.createRadialGradient(74, 78, 8, 64, 64, 62); gr.addColorStop(0, '#d7ab72'); gr.addColorStop(.6, '#b98a55'); gr.addColorStop(.82, '#5c3c1c'); gr.addColorStop(1, '#2a1808'); c.fillStyle = gr; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill();
  const tCopo = new THREE.CanvasTexture(cv); tCopo.colorSpace = THREE.SRGBColorSpace; const mCopo = new THREE.MeshBasicMaterial({ map: tCopo, transparent: true });
  const FX = [-1.5, 0, 1.5], P = pecas.porta, copos = FX.map(x => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.17, .17), mCopo); m.position.set(x, -P.h / 2 + .12, T / 2 + .003); P.g.add(m); return m; });
  const nq = new THREE.MeshStandardMaterial({ color: '#d9dde2', roughness: .2, metalness: 1 });
  const dob = FX.map(x => { const g = new THREE.Group(); let al = g; g.br = new THREE.Group(); g.add(g.br); const a = (geo, x, y, z, m = nq) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; al.add(o); return o; };
    a(new THREE.CylinderGeometry(.08, .074, .05, 36).rotateX(Math.PI / 2), 0, 0, -.012); a(new THREE.CylinderGeometry(.056, .056, .02, 30).rotateX(Math.PI / 2), 0, 0, .012, escuro); a(new THREE.BoxGeometry(.29, .062, .012), 0, 0, .012); for (const s of [-1, 1]) { a(new THREE.CylinderGeometry(.03, .03, .012, 24).rotateX(Math.PI / 2), s * .14, 0, .012); a(new THREE.CylinderGeometry(.017, .017, .012, 6).rotateX(Math.PI / 2), s * .14, 0, .022, escuro); }
    al = g.br; a(new THREE.BoxGeometry(.075, .3, .035), 0, -.16, .05); a(new THREE.BoxGeometry(.05, .12, .02), 0, -.03, .038); a(new THREE.BoxGeometry(.2, .1, .02), 0, -.27, .03); a(new THREE.CylinderGeometry(.018, .018, .02, 6).rotateX(Math.PI / 2), 0, -.2, .073, escuro); P.g.add(g); return g; });
  const furad = router(); furad.scale.setScalar(.62); rig.add(furad);
  // ---- embalagem
  const filme = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhysicalMaterial({ color: '#eef5ff', transparent: true, opacity: .3, roughness: .12, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })); rig.add(filme);
  const cintas = [-1.1, 0, 1.1].map(x => { const m = new THREE.Mesh(new THREE.BoxGeometry(.09, 1.02, .52), mFitaFixa()); m.position.x = x; m.castShadow = true; rig.add(m); return m; });
  function mFitaFixa() { return new THREE.MeshStandardMaterial({ color: '#ffc400', roughness: .4 }); }
  const ec = Object.assign(document.createElement('canvas'), { width: 512, height: 320 }), ex = ec.getContext('2d'); ex.fillStyle = '#010b8f'; ex.fillRect(0, 0, 512, 320); const ev = Object.assign(document.createElement('canvas'), { width: 1024, height: 640 }), tL = new THREE.CanvasTexture(ev); tL.colorSpace = THREE.SRGBColorSpace; tL.anisotropy = 8; const tE = new THREE.CanvasTexture(ec); tE.colorSpace = THREE.SRGBColorSpace; const im = new Image(); im.onload = () => { ex.drawImage(im, 40, 40, 432, 239); tE.needsUpdate = true; ev.getContext('2d').drawImage(im, 40, 60, 944, 522); tL.needsUpdate = true; }; im.src = 'data:image/svg+xml,' + encodeURIComponent(svg().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="864" height="478" color="#fff" '));
  const etq = new THREE.Mesh(new THREE.PlaneGeometry(.78, .49), new THREE.MeshStandardMaterial({ map: tE, roughness: .5 })); rig.add(etq);
  // ---- armário: fundo, porta de vidro, luz
  const fundo = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.6, .02), new THREE.MeshStandardMaterial({ map: madeira, color: '#c9b79f', roughness: .7 })); fundo.receiveShadow = true; rig.add(fundo);
  const vidro = new THREE.Group(), al = new THREE.MeshStandardMaterial({ color: '#15161a', roughness: .35, metalness: .8 }); for (const [w, h, x, y] of [[.05, 3.6, -.42, 0], [.05, 3.6, .42, 0], [.79, .05, 0, 1.775], [.79, .05, 0, -1.775]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, .045), al); o.position.set(x, y, 0); o.castShadow = true; vidro.add(o); }
  const cn = Object.assign(document.createElement('canvas'), { width: 256, height: 4 }), cc = cn.getContext('2d'); for (let i = 0; i < 256; i++) { const v = 128 + Math.sin(i / 256 * Math.PI * 2 * 18) * 90 | 0; cc.fillStyle = `rgb(${v},128,255)`; cc.fillRect(i, 0, 1, 4); }
  const vd = new THREE.Mesh(new THREE.PlaneGeometry(.79, 3.5), new THREE.MeshPhysicalMaterial({ color: '#e9b25a', transparent: true, opacity: .3, roughness: .08, metalness: 0, clearcoat: 1, normalMap: new THREE.CanvasTexture(cn), normalScale: new THREE.Vector2(.9, 0), side: THREE.DoubleSide, depthWrite: false })); vidro.add(vd);
  const eixoV = new THREE.Group(); vidro.position.set(-.45, 0, 0); eixoV.add(vidro); rig.add(eixoV); const pux = new THREE.Mesh(new THREE.BoxGeometry(.03, .5, .06), al); pux.position.set(-.36, 0, .05); vidro.add(pux);
  const pux2 = new THREE.Mesh(new THREE.BoxGeometry(.5, .03, .06), al); pux2.position.set(0, P.h / 2 - .1, -T / 2 - .03); P.g.add(pux2);
  const led = new THREE.MeshBasicMaterial({ color: '#000' }), leds = [1.76, .87, -.03, -.93].map(y => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.66, .014, .03), led); m.position.set(0, y - .035, .36); rig.add(m); return m; });
  const luzes = [1.3, -.5].map(y => { const l = new THREE.PointLight('#ffb35c', 0, 4, 1.6); l.position.set(0, y, .3); rig.add(l); return l; });
  const lou = new THREE.MeshStandardMaterial({ color: '#f1ede6', roughness: .6 }), azu = new THREE.MeshStandardMaterial({ color: '#0a1fb8', roughness: .4 }), ama = new THREE.MeshStandardMaterial({ color: '#ffc400', roughness: .5 }), objs = new THREE.Group(); rig.add(objs);
  const lt = (pts, m, x, y, z = 0) => { const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 40), m); o.position.set(x, y, z); o.castShadow = true; objs.add(o); }, bx = (w, h, d, m, x, y, rz = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, .02); o.rotation.z = rz; o.castShadow = true; objs.add(o); };
  const vaso = [[0, 0], [.1, 0], [.17, .12], [.18, .24], [.1, .4], [.07, .47], [.09, .52]], pote = [[0, 0], [.16, 0], [.17, .04], [.17, .3], [.15, .32], [0, .32]]; lt(vaso, lou, .3, .87 + .03); lt(pote, azu, .62, .9); lt(pote, ama, .28, -.9); lt(vaso, azu, .64, -.9); for (let i = 0; i < 5; i++) bx(.07, .5 + (i % 3) * .05, .34, [lou, azu, lou, ama, lou][i], .22 + i * .085, 0, i === 4 ? -.14 : 0); lt([[0, 0], [.1, 0], [.26, .16], [.27, .18], [.24, .18], [.09, .03], [0, .03]], lou, .46, -1.76); bx(.3, .3, .3, azu, .25, -1.76); lt(pote, lou, .66, 0);
  // ---- caminhão da entrega, em código (o modelo do Tripo não baixou): cabine perfilada, baú azul com o logo
  const cam = (() => { const g = new THREE.Group(); cena.add(g); const F = o => new THREE.MeshPhysicalMaterial({ roughness: .35, clearcoat: .7, clearcoatRoughness: .15, envMapIntensity: .8, ...o }), br = F({ color: '#f3f4f7' }), azul = F({ color: '#0410a0' }), vd = F({ color: '#10141f', roughness: .08 }), pneu = new THREE.MeshStandardMaterial({ color: '#17181c', roughness: .85 }), rod = [];
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const perfil = (pts, d, m, z, bv = .04) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); return add(new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: bv, bevelThickness: bv, bevelSegments: 4 }), m, 0, 0, z); };
    perfil([[-2.95, .5], [-2.95, 1.12], [-2.84, 1.3], [-2.48, 2.12], [-2.3, 2.2], [-1.42, 2.2], [-1.42, .5]], 1.5, br, -.75, .06);
    for (const z of [.79, -.83]) { perfil([[-2.68, 1.36], [-2.38, 2.02], [-1.86, 2.02], [-1.86, 1.36]], .02, vd, z, .02); add(new THREE.BoxGeometry(.22, .04, .03), vd, -1.72, 1.18, z > 0 ? .83 : -.83); }
    const pb = add(new THREE.BoxGeometry(.03, .82, 1.4), vd, -2.735, 1.72, 0); pb.rotation.z = -.413;
    add(new THREE.BoxGeometry(.1, .26, 1.62), vd, -3, .58, 0); add(new THREE.BoxGeometry(.04, .16, .7), vd, -3.02, .92, 0); for (const z of [.6, -.6]) { add(new THREE.BoxGeometry(.05, .17, .3), new THREE.MeshBasicMaterial({ color: '#fffbe8' }), -3.01, .94, z); add(new THREE.BoxGeometry(.05, .3, .1), pneu, -2.72, 1.62, z * 1.62); }
    const R = new THREE.Shape(), a = -1.25, b = 2.5, c0 = .78, d0 = 2.78, q = .07; R.moveTo(a + q, c0); R.lineTo(b - q, c0); R.quadraticCurveTo(b, c0, b, c0 + q); R.lineTo(b, d0 - q); R.quadraticCurveTo(b, d0, b - q, d0); R.lineTo(a + q, d0); R.quadraticCurveTo(a, d0, a, d0 - q); R.lineTo(a, c0 + q); R.quadraticCurveTo(a, c0, a + q, c0);
    add(new THREE.ExtrudeGeometry(R, { depth: 1.7, bevelSize: .025, bevelThickness: .025, bevelSegments: 2 }), azul, 0, 0, -.85); add(new THREE.BoxGeometry(3.76, .05, 1.77), br, .625, .8, 0); add(new THREE.BoxGeometry(3.76, .05, 1.77), br, .625, 2.76, 0); add(new THREE.BoxGeometry(5.2, .16, .9), pneu, -.1, .56, 0);
    const lg = add(new THREE.PlaneGeometry(2.72, 1.7), new THREE.MeshStandardMaterial({ map: tL, roughness: .4, transparent: true }), .63, 1.78, .879); lg.castShadow = false;
    for (const x of [-2.2, 1.55]) for (const z of [.62, -.62]) { const w = new THREE.Group(); w.position.set(x, .42, z); const p = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .3, 40).rotateX(Math.PI / 2), pneu), c = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .31, 32).rotateX(Math.PI / 2), nq); p.castShadow = true; w.add(p, c); for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .33, 10).rotateX(Math.PI / 2), pneu); f.position.set(Math.cos(i * 1.047) * .16, Math.sin(i * 1.047) * .16, 0); w.add(f); } g.add(w); rod.push(w); }
    g.visible = false; return { g, rodas: rod }; })();
  // ---- poses ----
  const q0 = new THREE.Quaternion(), qx = {}, pv = new V3();
  const pilha = { latE: [0, 0], latD: [0, 1], porta: [0, 2], topo: [-.9, 3], base: [.9, 3], p1: [-.9, 4], p2: [.9, 4], p3: [0, 5] };
  const armario = { latE: [new V3(-.9 + T / 2, 0, 0), EM_PE.lat], latD: [new V3(.9 - T / 2, 0, 0), EM_PE.lat], topo: [new V3(0, 1.8 - T / 2, 0), EM_PE.hor], base: [new V3(0, -1.8 + T / 2, 0), EM_PE.hor], p1: [new V3(0, .87, -.02), EM_PE.hor], p2: [new V3(0, -.03, -.02), EM_PE.hor], p3: [new V3(0, -.93, -.02), EM_PE.hor] };
  // rig: [x, y, z, rx, ry, rz, escala]
  const D = mobile, pose = D ? [[0, [0, 1.05, 0, -.62, 0, 1.36, .74]], [.27, [0, 1.05, 0, -.62, 0, 1.36, .74]], [.33, [.6, 1.7, 0, -.95, 0, .42, 1.02]], [.43, [.2, 1.8, 0, -.95, 0, .3, 1.02]], [.47, [-.2, 1, 0, -.78, 0, .12, 1.25]], [.565, [2.9, .8, 0, -.78, 0, .12, 1.25]], [.6, [2.6, .8, 0, -.78, 0, .12, 1.25]], [.66, [0, 1.1, 0, -.98, 0, .42, 1.02]], [.695, [0, 1.1, 0, -.98, 0, .42, 1.02]]]
    : [[0, [2.5, .1, 0, -.72, 0, .16, 1.5]], [.25, [2.6, .1, 0, -.72, 0, .16, 1.5]], [.33, [3.4, 1.5, 0, -1, 0, .34, 1.75]], [.43, [2.3, 1.6, 0, -1, 0, .24, 1.75]], [.47, [4, .5, 0, -.8, 0, .1, 1.8]], [.565, [6.9, .3, 0, -.8, 0, .1, 1.8]], [.6, [6.6, .3, 0, -.8, 0, .1, 1.8]], [.66, [4.1, .1, 0, -1.02, 0, .42, 1.75]], [.695, [4.1, .1, 0, -1.02, 0, .42, 1.75]]];
  const W = () => D ? 5.6 : 13;
  let giro = 0;
  function ir(p, h, heroi, aber, t, dt, po, asp) {
    const kx = D ? 1 : Math.min(1, asp / 1.78), ks = D ? mix(1, .8, mapa(asp, .47, .56) * (1 - mapa(asp, .6, .7))) : Math.pow(kx, .8), dy = D ? (1 - ks) * 2.2 : 0;
    // h: 0 herói → 1 história (a chapa azul vira e mostra o lado da madeira)
    const v = trilha(pose, p), k = suave(h); let [x, y, z, rx, ry, rz, s] = v.map((b, i) => mix(heroi[i], i === 0 ? b * kx : i === 1 ? b + dy : i === 6 ? b * ks : b, k));
    const sai = mapa(p, .722, .752), leva = mapa(p, .692, .722), entra = mapa(p, .755, .8), arm = p > .75; let vel = 0;
    const cx = D ? 0 : 3.9 * kx, cs = (D ? .62 : 1.12) * ks; cam.g.visible = p > .675 && p < .752; cam.g.scale.setScalar(cs); { const ch = 1 - Math.pow(1 - mapa(p, .675, .695), 3); cam.g.position.set(cx + (1 - ch) * W() * 1.2 + sai * sai * sai * W() * -1.5, (D ? .1 + dy : -2.3) + Math.sin(t * 30) * .006, 0); cam.g.rotation.set(.16, .5, 0); for (const r of cam.rodas) r.rotation.z = ((1 - ch) * -W() + sai * sai * sai * W() * 1.5) * 2; }
    if (!arm) { // a pilha entra no baú
      if (leva > 0) { cam.g.updateMatrixWorld(); const u = suave(lim(leva / .55)), q = suave(lim((leva - .5) / .5)); pv.set(mix(4.6, .5, q), 1.62, 0); cam.g.localToWorld(pv); x = mix(x, pv.x, u); y = mix(y, pv.y, u); z = mix(z, pv.z, u); rx = mix(rx, -1.41, u); ry = mix(ry, 0, u); rz = mix(rz, .5, u); s *= mix(1, .4, u); } vel = sai; rig.visible = leva < .995; }
    else { rig.visible = true; const e = 1 - Math.pow(1 - mapa(p, .755, .93), 3); x = mix(W(), D ? 0 : 4 * kx, 1 - Math.pow(1 - entra, 3)); y = D ? 1.15 + dy * .7 : -.32; z = 0; rx = .1; rz = 0; ry = mix(-1.3, D ? -.42 : -.5, e) + Math.sin(t * .4) * .03; s = D ? 1.36 * ks : 1.95; }
    rig.position.set(x, y, z); rig.rotation.set(rx, ry, rz); rig.scale.setScalar(s);
    // corte
    const pc = mapa(p, .03, .22) * 4, cor = p > .025 && p < .245; serra.visible = cor || (p > .015 && p < .25);
    const ic = Math.min(3, Math.floor(pc)), fc = suave(lim((pc - ic) * 1.12)), C = cortes[ic]; const vert = ic === 3; serra.rotation.set(Math.PI / 2, 0, 0); serra.rotation.y = vert ? Math.PI / 2 : 0; disco.rotation.z -= dt * 26;
    serra.position.set(mix(C[0], C[2], fc), mix(C[1], C[3], fc), .3 + (1 - mapa(p, .015, .03)) * 1.6 + mapa(p, .225, .245) * 2 + (pc < 4 && pc > 0 ? Math.max(0, .5 - Math.abs((pc - Math.round(pc)) * 12)) * 1.1 : 0));
    if (cor && pc > 0 && pc < 4 && fc > .02 && fc < .98 && po) { serra.getWorldPosition(pv); po(pv, 3, vert ? [0, ic % 2 ? 1 : -1] : [ic % 2 ? 1 : -1, 0], s); }
    sulcos.forEach((m, i) => { const f = lim((pc - i) * 1.12), q = cortes[i], u = suave(f); m.visible = f > .02 && p < .3; const e = i === 3 ? .022 : .022; if (i === 3) { const a = Y(0), b = mix(q[1], q[3], u); m.scale.set(e, Math.max(.001, a - Math.max(b, Y(1360))), 1); m.position.set(q[0], (a + Math.max(b, Y(1360))) / 2, T / 2 + .002); } else { const lo = X(0), hi = X(2750), b = lim(mix(q[0], q[2], u), lo, hi), a = q[0] < 0 ? lo : hi; m.scale.set(Math.max(.001, Math.abs(b - a)), e, 1); m.position.set((a + b) / 2, q[1], T / 2 + .002); } });
    const ab = suave(mapa(p, .225, .29)), qd = suave(mapa(p, .29, .36));
    const pil = [.62, .66], monta = mapa(p, .77, .9);
    for (const n in pecas) { const P0 = pecas[n], g = P0.g; g.visible = h > .02;
      const gx = P0.c.x * (1 + ab * .07), gy = P0.c.y * (1 + ab * .2);
      if (P0.sobra) { const f = suave(mapa(p, .225, .3)); g.position.set(gx + (n === 's2' ? f * 3 : n === 's1' ? f * 2.6 : 0), gy - (n === 's3' ? f * 3 : n === 's1' ? f * 1.6 : 0), -f * 3); g.rotation.set(f * 1.2, f * .7, 0); g.visible = f < .98 && h > .02; continue; }
      const i = lista.indexOf(n);
      if (!arm) { const [px, nv] = pilha[n], tp = suave(mapa(p, pil[0] + i * .003, pil[0] + .03 + i * .003)); g.position.set(mix(gx, px, tp), mix(gy, 0, tp), mix(0, (nv - 2.5) * (T + .012), tp) + Math.sin(tp * Math.PI) * (.6 + i * .1)); g.quaternion.copy(q0); }
      else if (n === 'porta') { const tm = suave(mapa(p, .845, .905)), an = -aber * 1.75; const ox = -.9, oz = .45 + T / 2 + .012; const c0 = Math.cos(an), s0 = Math.sin(an); g.quaternion.setFromAxisAngle(pv.set(0, 1, 0), an).multiply(EM_PE.porta); g.position.set(ox + c0 * .45, 0, oz - s0 * .45); g.position.x += (1 - tm) * 4; g.position.y -= (1 - tm) * 3; g.position.z += (1 - tm) * 2.4; }
      else { const [ap, aq] = armario[n], tm = suave(mapa(p, .765 + i * .009, .82 + i * .009)); g.position.set(mix(ap.x * 1.6 + 1.6 + (i % 3) * .7, ap.x, tm), mix(ap.y * .7 + (i % 2 ? 3.2 : -2.8), ap.y, tm), mix(1.6, ap.z, tm)); g.quaternion.copy(q0).slerp(aq, suave(lim(tm * 1.25))); }
      // fita de borda
      const ff = suave(mapa(p, .3 + (i % 4) * .012, .4 + (i % 4) * .01)); P0.fitas.forEach((f, j) => { const u = j ? ff : ff; f.visible = u > .004; f.scale.x = Math.max(.001, P0.w * u); f.position.x = -P0.w / 2 + P0.w * u / 2; }); P0.ff = ff; }
    mFita.color.copy(amarelo).lerp(carv, suave(mapa(p, .6, .64)));
    rolos.forEach(([n, r]) => { const P0 = pecas[n], f = P0.ff; r.visible = p > .285 && p < .425; r.position.set(P0.g.position.x - P0.w / 2 + P0.w * f, P0.g.position.y - P0.h / 2 - .285, .02 + (1 - mapa(p, .285, .31)) * 1.6 + mapa(p, .408, .425) * 2.2); r.children[0].rotation.y = -f * 14; r.children[2].rotation.z = f * 14; r.scale.setScalar(1); });
    // usinagem
    const pu = mapa(p, .46, .565) * 3, iu = Math.min(2, Math.floor(pu)), fu = pu - iu, desce = Math.sin(lim(fu / .8) * Math.PI), px = FX[2 - iu], ant = FX[2 - Math.max(0, iu - 1)]; furad.visible = p > .43 && p < .6;
    const xx = iu && fu < .2 ? mix(ant, px, suave(fu / .2)) : px; furad.position.set(P.g.position.x + xx, P.g.position.y - P.h / 2 + .12, .5 - desce * .42 + (1 - mapa(p, .43, .46)) * 3 + mapa(p, .57, .6) * 4); furad.fresa.rotation.y -= dt * 40;
    if (furad.visible && desce > .8 && pu < 3 && pu > 0 && po) { furad.getWorldPosition(pv); po(pv, 2, null, s * .6); }
    copos.forEach((m, i) => { const f = suave(mapa(pu, 2 - i + .3, 2 - i + .45)); m.visible = f > .01; m.scale.setScalar(Math.max(.01, f)); });
    dob.forEach((g, i) => { const f = suave(mapa(p, .53 + (2 - i) * .014, .565 + (2 - i) * .014)); g.visible = f > .01 && (p < .635 || p > .84); g.position.set(FX[i], -P.h / 2 + .12, T / 2 + (1 - f) * 1.4); g.rotation.z = (1 - f) * 2.4; g.br.rotation.x = arm ? aber * 1.75 - 1.5 : 0; });
    // embalagem
    const e1 = suave(mapa(p, .655, .69)); filme.visible = e1 > .01 && !arm; filme.scale.set(3.68 * e1, .96, .42); filme.position.set(-1.84 + 1.84 * e1, 0, 0); cintas.forEach((m, i) => { const f = suave(mapa(p, .675 + i * .006, .69 + i * .006)); m.visible = f > .01 && !arm; m.scale.set(1, f, f); }); etq.visible = p > .688 && !arm; etq.position.set(.55, 0, .235 + .8 * (1 - suave(mapa(p, .688, .702)))); etq.scale.setScalar(.92);
    // armário
    const ff = suave(mapa(p, .8, .85)); fundo.visible = eixoV.visible = objs.visible = pux2.visible = arm; fundo.position.set(0, 0, -.45 - (1 - ff) * 5); fundo.scale.setScalar(Math.max(.01, ff));
    const fv = suave(mapa(p, .86, .915)); eixoV.position.set(.9 + (1 - fv) * 5, 0, .45 + .035); eixoV.rotation.y = aber * 1.75; eixoV.visible = fv > .01;
    const lz = suave(mapa(p, .905, .94)); led.color.set('#ffd9a0').multiplyScalar(lz * 1.6); leds.forEach(m => m.visible = arm && lz > .01); luzes.forEach(l => l.intensity = lz * 5 * s);
    const fo = suave(mapa(p, .85, .9)); objs.visible = fo > .01; objs.children.forEach((o, i) => o.scale.setScalar(Math.max(.01, suave(lim(fo * 1.6 - i * .035)))));
    return { vel, arm, lz, rig };
  }
  return { rig, ir, pecas, cam: cam.g };
}
