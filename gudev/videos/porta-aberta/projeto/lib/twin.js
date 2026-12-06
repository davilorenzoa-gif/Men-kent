// Camada digital: o desenho de arquitetura da própria rua (mesmas arestas das fachadas, registradas no milímetro).
// Nasce dentro do vidro da vitrine (escala reduzida, como um reflexo) e voa até encaixar nas fachadas.
// Cada linha tem cor própria por quadro (aditivo: preto = invisível), então o "desenhar" e o "acender" são só cor.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function makeTwin(scene, segs, W, H, glass) {
  const N = segs.length;
  const real = new Float32Array(N * 6), inGlass = new Float32Array(N * 6), cur = new Float32Array(N * 6), col = new Float32Array(N * 6);
  // caixa do desenho real
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  segs.forEach(s => { x0 = Math.min(x0, s[0], s[3]); x1 = Math.max(x1, s[0], s[3]); y0 = Math.min(y0, s[1], s[4]); y1 = Math.max(y1, s[1], s[4]); });
  const sc = Math.min(glass.w * .94 / (x1 - x0), glass.h * .8 / (y1 - y0));
  const gx = (x) => glass.cx + (x - (x0 + x1) / 2) * sc, gy = (y) => glass.cy - glass.h * .02 + (y - (y0 + y1) / 2) * sc;
  const meta = [], glassX = glass.cx0 ?? glass.cx;
  segs.forEach((s, i) => {
    real.set(s.slice(0, 6), i * 6);
    inGlass.set([gx(s[0]), gy(s[1]), glass.z, gx(s[3]), gy(s[4]), glass.z], i * 6);
    const mx = (s[0] + s[3]) / 2, my = (s[1] + s[4]) / 2;
    meta.push({ mx, my, tag: s[6], tag2: s[7], h: Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, gyN: (my - y0) / (y1 - y0) });
  });
  const geo = new LineSegmentsGeometry(); geo.setPositions(real); geo.setColors(new Float32Array(N * 6));
  const mat = new LineMaterial({ linewidth: 2.2 * Math.min(W, H) / 1080, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, worldUnits: false });
  mat.resolution.set(W, H);
  const lines = new LineSegments2(geo, mat); lines.renderOrder = 5; lines.frustumCulled = false; scene.add(lines);

  // pontos de conexão (nós) e anéis que pulsam no chão
  const dotT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.9)'); g.addColorStop(.3, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const ringT = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.stroke(); x.lineWidth = 2; x.globalAlpha = .5; x.beginPath(); x.arc(128, 128, 96, 0, 7); x.stroke(); return new THREE.CanvasTexture(c); })();
  const nodes = {};
  function node(id, pos) {
    const sm = new THREE.SpriteMaterial({ map: dotT, color: 0x000000, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, transparent: true });
    const sp = new THREE.Sprite(sm); sp.position.copy(pos); sp.scale.setScalar(1.1); sp.renderOrder = 6; scene.add(sp);
    const rm = new THREE.MeshBasicMaterial({ map: ringT, color: 0x000000, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), rm); ring.rotation.x = -Math.PI / 2; ring.position.set(pos.x, .24, Math.min(pos.z, 6.4)); ring.renderOrder = 6; scene.add(ring);
    nodes[id] = { sp, sm, ring, rm, pos: pos.clone() };
    return nodes[id];
  }
  // rede no chão: linha que corre pela guia ligando as lojas (a "navegação" da cidade)
  const netPts = [];
  const net = (() => {
    const g = new LineSegmentsGeometry(); const P = [], C = [];
    for (let x = -60; x < 60; x += 1) { P.push(x, .24, 5.4, x + 1, .24, 5.4); C.push(0, 0, 0, 0, 0, 0); netPts.push(x + .5); }
    g.setPositions(P); g.setColors(C);
    const lm = new LineMaterial({ linewidth: 2.2 * Math.min(W, H) / 1080, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    lm.resolution.set(W, H);
    const ls = new LineSegments2(g, lm); ls.renderOrder = 5; ls.frustumCulled = false; scene.add(ls); return ls;
  })();
  // rastro do carro (linha que acompanha o deslocamento)
  const trailGeo = new LineSegmentsGeometry(); const TN = 80; trailGeo.setPositions(new Float32Array(TN * 6)); trailGeo.setColors(new Float32Array(TN * 6));
  const trailM = new LineMaterial({ linewidth: 1.8 * Math.min(W, H) / 1080, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); trailM.resolution.set(W, H);
  const trail = new LineSegments2(trailGeo, trailM); trail.frustumCulled = false; trail.renderOrder = 5; scene.add(trail);

  const IVORY = [1, .93, .82], ORANGE = [1, .42, .1];
  return {
    lines, nodes, node, meta, net, trail,
    // st: { glassAmt (0..1 desenho no vidro), glassReveal (y da borda 0..1), fly (tempo da revoada), flyT0, base (brilho), hi: {tag: brilho extra laranja}, fade }
    update(st) {
      for (let i = 0; i < N; i++) {
        const m = meta[i], o = i * 6;
        // revoada: cada linha sai do vidro com atraso pela distância da vitrine (x) e encaixa na fachada
        const d = clamp((st.fly - Math.abs(m.mx - glassX) / 125 * 1.25 - m.h * .25) / .9);
        const k = eio(d), lift = Math.sin(k * Math.PI) * 4.5;
        for (let j = 0; j < 6; j++) cur[o + j] = inGlass[o + j] + (real[o + j] - inGlass[o + j]) * k;
        cur[o + 2] -= lift; cur[o + 5] -= lift;
        // brilho: no vidro aparece de baixo pra cima atrás da borda; depois base + destaques
        const inG = st.glassAmt * clamp((st.glassReveal - m.gyN) * 8);
        let a = (1 - k) * inG + k * st.base;
        if (d > 0 && d < 1) a = Math.max(a, .9 * Math.sin(d * Math.PI));
        let r = IVORY[0] * a, g = IVORY[1] * a, b = IVORY[2] * a;
        const hi = Math.max(st.hi[m.tag] || 0, st.hi[m.tag2] || 0);
        if (hi > 0) { r += ORANGE[0] * hi; g += ORANGE[1] * hi; b += ORANGE[2] * hi; }
        const f = st.fade ?? 1; r *= f; g *= f; b *= f;
        col[o] = r; col[o + 1] = g; col[o + 2] = b; col[o + 3] = r; col[o + 4] = g; col[o + 5] = b;
      }
      geo.setPositions(cur); geo.setColors(col);
      // rede no chão: pulso de luz que corre (dados indo de loja em loja)
      const P = net.geometry, Cn = new Float32Array(netPts.length * 6);
      netPts.forEach((x, i) => {
        const drawn = clamp((st.net - (x + 60) / 120) * 6);
        let v = drawn * .28;
        for (const p of st.pulses || []) { const dd = x - p; v += Math.exp(-dd * dd / 6) * 1.6; }
        v *= st.fade ?? 1;
        Cn.set([IVORY[0] * v, IVORY[1] * v, IVORY[2] * v, IVORY[0] * v, IVORY[1] * v, IVORY[2] * v], i * 6);
      });
      P.setColors(Cn);
      // nós
      for (const id in nodes) {
        const n = nodes[id], v = (st.nodes[id] || 0) * (st.fade ?? 1), p = st.ping[id] ?? -1;
        n.sm.color.setRGB(ORANGE[0] * v * 1.6, ORANGE[1] * v * 1.6, ORANGE[2] * v * 1.6);
        n.sp.scale.setScalar(.9 + .6 * v);
        if (p >= 0 && p < 1) { const s = 1 + p * 9; n.ring.scale.set(s, s, 1); const a = (1 - p) * (1 - p) * 1.3 * (st.fade ?? 1); n.rm.color.setRGB(ORANGE[0] * a, ORANGE[1] * a, ORANGE[2] * a); }
        else n.rm.color.setRGB(0, 0, 0);
      }
      // rastro do carro
      const tp = new Float32Array(TN * 6), tc = new Float32Array(TN * 6);
      if (st.trail) {
        const { x, z, len, amt } = st.trail;
        for (let i = 0; i < TN; i++) {
          const xa = x - i / TN * len, xb = x - (i + 1) / TN * len, v = amt * (1 - i / TN) * (i % 3 === 2 ? 0 : 1);
          tp.set([xa, .25, z, xb, .25, z], i * 6); tc.set([ORANGE[0] * v, ORANGE[1] * v, ORANGE[2] * v, ORANGE[0] * v, ORANGE[1] * v, ORANGE[2] * v], i * 6);
        }
      }
      trailGeo.setPositions(tp); trailGeo.setColors(tc);
    },
  };
}
