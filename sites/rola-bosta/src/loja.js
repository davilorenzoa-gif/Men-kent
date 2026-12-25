import * as THREE from 'three';
import { geoBosta, minhoca, mix, suave, sorte } from './pecas.js';
import { giraX } from './mundo.js';
import { som } from './som.js';

// Física de bolinhas (posição, sem biblioteca): cada uma vale KG quilos e cai na bandeja da balança.
export const MAX = 30, KG = .5; const NB = MAX / KG, G = -15, RB = 1.62;
const TIPO = { // tamanho, achatado, cor, quanto espalha, tom do pum
  vaca: [.36, .5, '#c9966a', .5, .8, 1.02], cavalo: [.31, .86, '#d8a765', .55, .95, 1.1], galinha: [.24, .8, '#fff0d8', .6, 1.7, .62], minhoca: [.22, .72, '#6b4a38', .5, 2.2, .5] };

export function criaLoja(env, malhas, quieto) {
  const cena = new THREE.Scene(); cena.environment = env; cena.environmentIntensity = .5; cena.background = new THREE.Color('#3a1a0a'); const cam = new THREE.PerspectiveCamera(26, 1, .5, 100), rnd = sorte(3);
  const l = new THREE.DirectionalLight('#fff0dc', 2.9); l.position.set(-4, 9, 7); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4 }); l.shadow.bias = -.0006; l.shadow.normalBias = .03; l.shadow.radius = 5; cena.add(l, new THREE.HemisphereLight('#ffd3e2', '#5a2a10', 1));
  const contra = new THREE.DirectionalLight('#ff6fae', 2.2); contra.position.set(5, 4, -6); cena.add(contra);
  const std = (c, r = .5, x = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, ...x }), add = (g, m, x, y, z, pai = cena) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
  const chao = add(new THREE.CircleGeometry(40, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4a2210', roughness: 1 }), 0, 0, 0); chao.castShadow = false;
  chao.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.2275,.102,.0392),smoothstep(3.,9.5,length(vP)));'); };
  // balança de armazém
  const esm = std('#ff5fa2', .3, { clearcoat: 1, clearcoatRoughness: .15 }), metal = std('#e9e2da', .28, { metalness: .9 }), bx = 1.25;
  const caixa = add(new THREE.CylinderGeometry(.92, 1.2, 1.25, 4, 1).rotateY(Math.PI / 4), esm, bx, .63, 0); caixa.scale.set(1, 1, .8);
  const prato = new THREE.Group(); prato.position.set(bx, 1.52, 0); cena.add(prato); add(new THREE.CylinderGeometry(.16, .16, .5, 16), metal, 0, -.25, 0, prato);
  add(new THREE.LatheGeometry([[0, 0], [1.45, 0], [1.72, .1], [1.86, .34], [1.92, .34], [1.94, .3], [1.78, .02], [1.5, -.08], [0, -.08]].map(p => new THREE.Vector2(...p)), 72), std('#f4ece2', .3, { metalness: .75, side: THREE.DoubleSide }), 0, 0, 0, prato);
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d'); c.fillStyle = '#fff6ea'; c.beginPath(); c.arc(256, 256, 256, 0, 7); c.fill(); c.strokeStyle = c.fillStyle = '#3a1a0a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '44px Bagel, sans-serif';
  for (let i = 0; i <= 30; i++) { const a = -2.3 + i / 30 * 4.6, g = i % 5 === 0; c.lineWidth = g ? 9 : 4; c.beginPath(); c.moveTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); c.lineTo(256 + Math.sin(a) * (g ? 204 : 216), 256 - Math.cos(a) * (g ? 204 : 216)); c.stroke(); if (g) c.fillText(i, 256 + Math.sin(a) * 166, 256 - Math.cos(a) * 166); } c.font = '40px Bagel, sans-serif'; c.fillText('kg', 256, 372);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const visor = new THREE.Group(); visor.position.set(bx, .66, .84); visor.rotation.x = -.13; cena.add(visor); const disco = add(new THREE.CircleGeometry(.5, 48), new THREE.MeshStandardMaterial({ map: tx, roughness: .5 }), 0, 0, .012, visor); disco.castShadow = false; add(new THREE.TorusGeometry(.51, .045, 14, 60), metal, 0, 0, .01, visor);
  const pont = new THREE.Group(); pont.position.z = .04; visor.add(pont); add(new THREE.ConeGeometry(.032, .42, 10), std('#e0246f', .3), 0, .17, 0, pont).castShadow = false; add(new THREE.SphereGeometry(.05, 16, 12), std('#3a1a0a', .3), 0, 0, 0, pont).castShadow = false;
  // caixote onde o bicho sobe
  const mad = std('#c98848', .75), pal = new THREE.Group(); pal.position.set(-1.72, 0, -.1); cena.add(pal); for (let i = 0; i < 4; i++) for (const z of [-1, 1]) add(new THREE.BoxGeometry(2.5, .5, .1), mad, 0, .3 + i * .58, z * .92, pal); for (const x of [-1, 1]) { for (const z of [-1, 1]) add(new THREE.BoxGeometry(.2, 2.35, .2), std('#a86a32', .8), x * 1.18, 1.18, z * .84, pal); for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(.1, .5, 1.9), mad, x * 1.24, .3 + i * .58, 0, pal); } add(new THREE.BoxGeometry(2.75, .14, 2.15), std('#d99a58', .7), 0, 2.42, 0, pal);
  const Y0 = 2.49, bichos = {}, alt = { vaca: 1.75, cavalo: 2.05, galinha: 1.7, minhoca: 1.55 }, px = { vaca: -1.75, cavalo: -1.75, galinha: -1.45, minhoca: -1.5 };
  for (const b in malhas) { const g = new THREE.Group(); let m; if (b === 'minhoca') m = minhoca(); else { m = malhas[b].children[0].clone(); m.rotation.y = giraX[b]; } g.add(m); g.rotation.y = b === 'minhoca' ? -.25 : Math.PI + .42; g.position.set(px[b], Y0, 0); g.visible = false; cena.add(g); bichos[b] = g; }

  const inst = new THREE.InstancedMesh(geoBosta(7, .2, 2.1), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72 }), NB); inst.castShadow = inst.receiveShadow = true; inst.frustumCulled = false; inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage); inst.setColorAt(0, new THREE.Color()); cena.add(inst); inst.count = 0;
  let bs = [], atual = 'vaca', troca = 0, forca = 0, treme = 0, peso = 0, mostra = 0, some = 0, prox = 0, acum = 0; const O = new THREE.Object3D(), k = new THREE.Color();
  const solta = () => { if (bs.length >= NB || some) return false; const T = TIPO[atual], r = T[0] * mix(.85, 1.15, rnd()); const i = bs.length;
    bs.push({ x: atual === 'minhoca' ? -.5 : -.62, y: Y0 + (atual === 'galinha' ? .55 : atual === 'minhoca' ? 1.1 : .95), z: (rnd() - .5) * .3, vx: mix(2.1, 3.7, rnd()) * (atual === 'galinha' ? .92 : 1), vy: mix(.6, 2.6, rnd()), vz: (rnd() - .5) * 1.6, r, f: T[1], ch: 1, a: rnd() * 6, b: rnd() * 6, va: rnd() * 6, caiu: false, t: 0, m: atual }); inst.count = bs.length; inst.setColorAt(i, k.set(T[2]).multiplyScalar(mix(.85, 1.1, rnd()))); inst.instanceColor.needsUpdate = true; treme = 1; som.pum(T[4]); return true; };
  function passo(dt) {
    for (const p of bs) { p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.t += dt; }
    const py = 1.54 - peso / MAX * .12;
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < bs.length; i++) { const a = bs[i], ra = a.r * .82; for (let j = i + 1; j < bs.length; j++) { const b = bs[j], dx = b.x - a.x, dy = (b.y - a.y) * 1.35, dz = b.z - a.z, m = ra + b.r * .82, d2 = dx * dx + dy * dy + dz * dz; if (d2 < m * m && d2 > 1e-6) { const d = Math.sqrt(d2), e = (m - d) / d * .5; a.x -= dx * e; a.y -= dy * e * .74; a.z -= dz * e; b.x += dx * e; b.y += dy * e * .74; b.z += dz * e; const f = .35; const ix = (b.vx - a.vx) * f, iy = (b.vy - a.vy) * f, iz = (b.vz - a.vz) * f; if (!it) { a.vx += ix; a.vy += iy; a.vz += iz; b.vx -= ix; b.vy -= iy; b.vz -= iz; if (!a.caiu && b.caiu) bate(a); else if (!b.caiu && a.caiu) bate(b); } } } }
      for (const p of bs) { const base = py + p.r * p.f * .8; const dx = p.x - bx, d = Math.hypot(dx, p.z), lim = RB - p.r * .5; if (d > lim && (p.x > bx - .3 || p.caiu || p.y < py + .5)) { p.x = bx + dx / d * lim; p.z = p.z / d * lim; if (!it) { p.vx *= .5; p.vz *= .5; } } if (p.y < base) { p.y = base; if (!it) { if (!p.caiu) bate(p); p.vy = p.vy < -2 ? -p.vy * .12 : 0; p.vx *= .55; p.vz *= .55; } } }
    }
    for (const p of bs) { if (p.caiu) { p.vx *= .965; p.vz *= .965; p.vy = Math.max(p.vy, -4); if (Math.abs(p.vy) < .4) p.vy *= .8; } }
  }
  const bate = p => { p.caiu = true; p.ch = .45; peso += KG; som.ploc(); };
  return { cena, cam, solta, get peso() { return peso; }, get cheio() { return bs.length >= NB; }, get atual() { return atual; },
    escolhe(b) { if (b === atual && bichos[b].visible) return; if (bs.length && bs[0].m !== b) this.limpa(); atual = b; troca = 1; }, limpa() { if (bs.length) some = .001; }, segura(v) { forca = v ? 1 : 0; if (v) prox = 0; },
    atualiza(t, dt, rect, w, h, mouse) {
      if (forca) { prox -= dt; if (prox <= 0) { solta(); prox = mix(.2, .36, rnd()); } }
      acum = Math.min(acum + dt, .05); while (acum >= 1 / 120) { if (!some) passo(1 / 120); acum -= 1 / 120; }
      if (some) { some += dt * 3.2; if (some >= 1) { bs = []; inst.count = 0; peso = 0; some = 0; } }
      troca = Math.max(0, troca - dt * 1.9); treme = Math.max(0, treme - dt * 4); mostra += (peso - mostra) * (1 - Math.exp(-dt * 7));
      for (const b in bichos) { const g = bichos[b]; g.visible = b === atual; if (!g.visible) continue; const e = 1 - troca, q = e < .02 ? 0 : 1 + Math.pow(2, -9 * e) * Math.sin(e * 10 - 1.4), a = alt[b], tr = quieto ? 0 : (forca ? Math.sin(t * 62) * .018 : 0); g.scale.set(a * (1 + treme * .09) * q, a * (1 - treme * .13 + (quieto ? 0 : Math.sin(t * 2.1) * .01)) * q, a * (1 + treme * .09) * q); g.position.x = px[b] + tr; }
      prato.position.y = 1.52 - mostra / MAX * .12; pont.rotation.z = 2.3 - Math.min(1, mostra / MAX) * 4.6 + (peso - mostra) * .04;
      bs.forEach((p, i) => { p.ch = Math.min(1, p.ch + dt * 3.4); if (!p.caiu) { p.a += p.va * dt; p.b += p.va * dt * .7; } const c = p.r * (1 - some), nasce = Math.min(1, p.t * 9 + .2); O.position.set(p.x, p.y, p.z); O.rotation.set(p.caiu ? Math.sin(p.a) * .22 : p.a, p.b, 0); O.scale.set(c * (2 - p.ch) * nasce, c * mix(p.f, 1, p.caiu ? 0 : .5) * p.ch * nasce, c * (2 - p.ch) * nasce); O.updateMatrix(); inst.setMatrixAt(i, O.matrix); }); if (bs.length) inst.instanceMatrix.needsUpdate = true;
      // enquadra a cena dentro do espaço reservado no HTML
      const f = Math.tan(13 * Math.PI / 180) * 2, D = Math.max(5.7 / f * h / rect.h, 7.1 / f * h / rect.w); cam.aspect = w / h; const mx = quieto ? 0 : mouse.sx * .16; cam.position.set(Math.sin(.1 + mx) * D, 2.4 + D * .16, Math.cos(.1 + mx) * D); cam.lookAt(.04, 2.15, 0); cam.setViewOffset(w, h, w / 2 - (rect.x + rect.w / 2), h / 2 - (rect.y + rect.h / 2), w, h);
    } };
}
