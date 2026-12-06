// Texturas procedurais da maquete (tudo gerado em canvas: nada baixado).
// Escala: 1 unidade = 1 cm da maquete. As texturas repetem em cm (uv do ExtrudeGeometry já vem em cm).
import * as THREE from 'three';

export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ruído de valor que fecha nas bordas (tileable), soma de oitavas
export function tileNoise(N, seed = 1, periods = [4, 8, 16, 32, 64], weights) {
  const out = new Float32Array(N * N), r = rng(seed);
  weights = weights || periods.map((p, i) => Math.pow(.55, i));
  let wsum = 0;
  periods.forEach((P, k) => {
    const g = new Float32Array(P * P); for (let i = 0; i < g.length; i++) g[i] = r();
    const w = weights[k]; wsum += w;
    for (let y = 0; y < N; y++) {
      const fy = y / N * P, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < N; x++) {
        const fx = x / N * P, x0 = Math.floor(fx), tx = fx - x0, sx = tx * tx * (3 - 2 * tx);
        const a = g[(y0 % P) * P + x0 % P], b = g[(y0 % P) * P + (x0 + 1) % P];
        const c = g[((y0 + 1) % P) * P + x0 % P], d = g[((y0 + 1) % P) * P + (x0 + 1) % P];
        out[y * N + x] += w * ((a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy);
      }
    }
  });
  for (let i = 0; i < out.length; i++) out[i] /= wsum;
  return out;
}

function canvas(N, M = N) { const c = document.createElement('canvas'); c.width = N; c.height = M; return c; }
function toTex(c, { srgb = true, repeat = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
// mapa de normal a partir de um campo de altura (tileable)
export function normalTex(h, N, strength = 2) {
  const c = canvas(N), x = c.getContext('2d'), im = x.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const l = h[j * N + (i - 1 + N) % N], r = h[j * N + (i + 1) % N];
    const u = h[((j - 1 + N) % N) * N + i], d = h[((j + 1) % N) * N + i];
    let nx = (l - r) * strength, ny = (d - u) * strength, nz = 1; const L = Math.hypot(nx, ny, nz);
    const k = (j * N + i) * 4; im.data[k] = (nx / L * .5 + .5) * 255; im.data[k + 1] = (ny / L * .5 + .5) * 255; im.data[k + 2] = (nz / L * .5 + .5) * 255; im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0); return toTex(c, { srgb: false });
}
function grayTex(h, N, lo, hi, srgb = true) {
  const c = canvas(N), x = c.getContext('2d'), im = x.createImageData(N, N);
  for (let i = 0; i < N * N; i++) { const v = (lo + (hi - lo) * h[i]) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); return toTex(c, { srgb });
}

// reboco/resina da fachada: grão fino + manchas largas de tinta
export function plaster(seed = 3) {
  const N = 512, a = tileNoise(N, seed, [8, 32, 128, 256], [.35, .3, .25, .3]);
  const b = tileNoise(N, seed + 9, [3, 6], [1, .6]);
  const h = new Float32Array(N * N); for (let i = 0; i < h.length; i++) h[i] = a[i] * .8 + b[i] * .2;
  const m = new Float32Array(N * N); for (let i = 0; i < m.length; i++) m[i] = .82 + .18 * (b[i] * .7 + a[i] * .3);
  return { map: grayTex(m, N, 0, 1), normal: normalTex(a, N, 3.2), rough: grayTex(h, N, .72, .95, false) };
}
// metal escovado (riscos numa direção só)
export function brushed(seed = 5) {
  const N = 256, c = canvas(N), x = c.getContext('2d'), r = rng(seed), im = x.createImageData(N, N);
  const row = new Float32Array(N); for (let j = 0; j < N; j++) row[j] = r();
  const n = tileNoise(N, seed, [4, 16], [1, .5]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = (.55 + .3 * row[j] + .15 * n[j * N + i]) * 255, k = (j * N + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); return toTex(c, { srgb: false });
}
// madeira: veios + ruído (mesa, moldura da base, dormentes)
export function wood(seed = 7, base = [74, 44, 26], dark = [38, 21, 12], N = 512) {
  const c = canvas(N), x = c.getContext('2d'), im = x.createImageData(N, N);
  const n = tileNoise(N, seed, [2, 4, 8, 64], [1, .5, .3, .15]), f = tileNoise(N, seed + 3, [64, 256], [1, .5]);
  const h = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, g = .5 + .5 * Math.sin((j / N) * Math.PI * 2 * 22 + n[k] * 14), v = Math.pow(g, 3) * .75 + f[k] * .25;
    h[k] = v; const o = k * 4;
    for (let ch = 0; ch < 3; ch++) im.data[o + ch] = dark[ch] + (base[ch] - dark[ch]) * (1 - v);
    im.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); return { map: toTex(c), normal: normalTex(h, N, 1.2) };
}
// asfalto de maquete: lixa fina
export function asphalt(seed = 11) {
  const N = 512, c = canvas(N), x = c.getContext('2d'), im = x.createImageData(N, N), r = rng(seed);
  const n = tileNoise(N, seed, [16, 64, 256], [.4, .3, .5]);
  for (let i = 0; i < N * N; i++) { const s = r(), v = 40 + n[i] * 26 + (s > .985 ? 50 * r() : 0) - (s < .02 ? 14 : 0); im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v + 3; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); return { map: toTex(c), normal: normalTex(n, N, 4) };
}
// calçada: placas com junta
export function sidewalk(seed = 13) {
  const N = 512, c = canvas(N), x = c.getContext('2d'), im = x.createImageData(N, N);
  const n = tileNoise(N, seed, [8, 64, 256], [.3, .3, .4]), h = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, gx = Math.min(i % 128, 128 - i % 128), gy = Math.min(j % 128, 128 - j % 128), joint = Math.min(gx, gy) < 2 ? 1 : 0;
    const v = 150 + n[k] * 40 - joint * 55; h[k] = n[k] * .5 - joint * .5;
    im.data[k * 4] = v; im.data[k * 4 + 1] = v * .985; im.data[k * 4 + 2] = v * .95; im.data[k * 4 + 3] = 255;
  }
  x.putImageData(im, 0, 0); return { map: toTex(c), normal: normalTex(h, N, 2.5) };
}
// grama de maquete (flocado) e brita do trilho
export function flock(seed = 17, a = [62, 78, 40], b = [104, 98, 56]) {
  const N = 512, c = canvas(N), x = c.getContext('2d'), im = x.createImageData(N, N), r = rng(seed);
  const n = tileNoise(N, seed, [4, 16, 128, 256], [.4, .3, .3, .4]);
  for (let i = 0; i < N * N; i++) { const t = Math.min(1, Math.max(0, n[i] * 1.3 - .15 + (r() - .5) * .35)); for (let ch = 0; ch < 3; ch++) im.data[i * 4 + ch] = a[ch] + (b[ch] - a[ch]) * t; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); return { map: toTex(c), normal: normalTex(n, N, 5) };
}
export function ballast(seed = 19) {
  const N = 512, c = canvas(N), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = '#4a4540'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 9000; i++) { const v = 60 + r() * 90, s = 1.5 + r() * 3.5; x.fillStyle = `rgb(${v},${v * .96},${v * .9})`; x.beginPath(); x.ellipse(r() * N, r() * N, s, s * (.6 + r() * .4), r() * 3, 0, 7); x.fill(); }
  const h = new Float32Array(N * N), d = x.getImageData(0, 0, N, N).data; for (let i = 0; i < N * N; i++) h[i] = d[i * 4] / 255;
  return { map: toTex(c), normal: normalTex(h, N, 3) };
}
// régua de aço com milímetros (pista de escala no plano aberto)
export function ruler() {
  const W = 2048, H = 128, c = canvas(W, H), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#c9cdd1'); g.addColorStop(1, '#9ea3a8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const r = rng(23); for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(255,255,255,${r() * .08})`; x.fillRect(r() * W, r() * H, 40 + r() * 200, 1); }
  x.fillStyle = '#1b1d20'; x.font = '500 22px JB';
  for (let mm = 0; mm <= 300; mm++) { const px = 24 + mm * 6.6, l = mm % 10 === 0 ? 46 : mm % 5 === 0 ? 32 : 20; x.fillRect(px, 0, 1.6, l); if (mm % 10 === 0 && mm > 0) x.fillText(String(mm / 10), px - (mm >= 100 ? 12 : 6), 74); }
  x.font = '500 16px JB'; x.fillText('AÇO INOX · cm', W - 220, 112);
  return toTex(c, { repeat: false });
}
// placa com texto (letreiros). opts: fg, bg, font, w, h, pad, border
export function signTex(text, o = {}) {
  const W = o.w || 1024, H = o.h || 256, c = canvas(W, H), x = c.getContext('2d');
  if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, W, H); }
  if (o.border) { x.strokeStyle = o.border; x.lineWidth = o.bw || 10; x.strokeRect(x.lineWidth / 2, x.lineWidth / 2, W - x.lineWidth, H - x.lineWidth); }
  x.fillStyle = o.fg || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  let size = o.size || H * .62; x.font = `${o.weight || 600} ${size}px ${o.font || 'IT'}`;
  if (o.ls) x.letterSpacing = o.ls + 'px';
  while (x.measureText(text).width > W * .9 && size > 10) { size -= 4; x.font = `${o.weight || 600} ${size}px ${o.font || 'IT'}`; }
  x.fillText(text, W / 2, H / 2 + (o.dy || 0));
  if (o.sub) { x.font = `${o.subWeight || 500} ${o.subSize || H * .16}px ${o.subFont || 'JB'}`; x.fillStyle = o.subFg || x.fillStyle; x.fillText(o.sub, W / 2, H * .83); }
  return toTex(c, { repeat: false });
}
// gradiente radial (manchas de luz no chão)
export function radial(N = 256, falloff = 2.2) {
  const c = canvas(N), x = c.getContext('2d'), im = x.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = Math.hypot(i - N / 2 + .5, j - N / 2 + .5) / (N / 2), v = Math.pow(Math.max(0, 1 - d), falloff); const k = (j * N + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v * 255; im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); return toTex(c, { srgb: false, repeat: false });
}
// chapa ondulada (galpão) e porta de aço (lâminas): só o relevo
export function corrugated(period = 16, N = 256) {
  const h = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) h[j * N + i] = .5 + .5 * Math.sin(i / N * Math.PI * 2 * period);
  return normalTex(h, N, 2.2);
}
export function slats(period = 16, N = 256) {
  const h = new Float32Array(N * N), n = tileNoise(N, 31, [32, 128], [.5, .5]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const f = (j / N * period) % 1; h[j * N + i] = (f < .12 ? 0 : Math.sin((f - .12) / .88 * Math.PI) * .9) + n[j * N + i] * .08; }
  return normalTex(h, N, 3);
}

// ---------------------------------------------------------------- cidade v2 (pesquisa de referência: bairro paulistano em HO)
// tijolo baiano à vista (puxadinho): 8 fiadas × 4 tijolos por ladrilho; o ladrilho cobre 4 cm (exagero de maquete ~2x)
export function brick(seed = 41) {
  const N = 512, r = rng(seed), n = tileNoise(N, seed, [16, 64, 256], [.4, .35, .25]);
  const c = canvas(N), x = c.getContext('2d'), im = x.createImageData(N, N), h = new Float32Array(N * N);
  const rows = 16, cols = 8, bh = N / rows, bw = N / cols, tint = [];
  for (let k = 0; k < rows * cols * 2; k++) tint.push(.82 + r() * .3);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const row = Math.floor(j / bh), off = row % 2 ? bw / 2 : 0, col = Math.floor(((i + off) % N) / bw);
    const fy = (j % bh) / bh, fx = (((i + off) % N) % bw) / bw;
    const mortar = fy < .14 || fx < .06;
    const t = tint[row * cols + col], v = n[j * N + i];
    const k = (j * N + i) * 4;
    if (mortar) { const m = 150 + v * 40; im.data[k] = m; im.data[k + 1] = m * .93; im.data[k + 2] = m * .84; h[j * N + i] = .1 + v * .1; }
    else { im.data[k] = (178 + v * 50) * t; im.data[k + 1] = (92 + v * 30) * t; im.data[k + 2] = (58 + v * 22) * t; h[j * N + i] = .75 + v * .25; }
    im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0); return { map: toTex(c), normal: normalTex(h, N, 2.6) };
}
// telha colonial (capa e canal): canais ao longo de v (descida do telhado), fiadas ao longo de u
export function roofTile(seed = 43) {
  const N = 512, r = rng(seed), n = tileNoise(N, seed, [8, 32, 128], [.45, .35, .2]);
  const c = canvas(N), x = c.getContext('2d'), im = x.createImageData(N, N), h = new Float32Array(N * N);
  const ch = 10, rows = 6, tint = []; for (let k = 0; k < ch * rows * 2; k++) tint.push(.78 + r() * .34);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const fx = (i / N * ch) % 1, col = Math.floor(i / N * ch), fy = (j / N * rows + (col % 2) * .5) % 1, row = Math.floor(j / N * rows + (col % 2) * .5);
    const prof = Math.sin(fx * Math.PI), lap = Math.pow(fy, 3) * .35;          // ondulação da capa + degrau da sobreposição
    const t = tint[(row % rows) * ch + col] * (.8 + .2 * prof), v = n[j * N + i];
    const k = (j * N + i) * 4;
    im.data[k] = Math.min(255, (168 + v * 46) * t); im.data[k + 1] = (84 + v * 26) * t; im.data[k + 2] = (54 + v * 20) * t * .95; im.data[k + 3] = 255;
    h[j * N + i] = prof * .8 + lap + v * .1;
  }
  x.putImageData(im, 0, 0); return { map: toTex(c), normal: normalTex(h, N, 3.4) };
}
// concreto (poste, laje, muro sem pintura): manchas e poros
export function concrete(seed = 47) {
  const N = 512, a = tileNoise(N, seed, [4, 16, 64, 256], [.35, .3, .2, .15]), b = tileNoise(N, seed + 5, [128, 256], [.5, .5]);
  const m = new Float32Array(N * N); for (let i = 0; i < m.length; i++) m[i] = .7 + .3 * a[i] - (b[i] > .78 ? .12 : 0);
  return { map: grayTex(m, N, 0, 1), normal: normalTex(b, N, 1.6) };
}
// fachada dos prédios altos do fundo (janelas como textura, sem interior): cor + emissivo (acesas à noite)
export function towerFacade(seed, cols, floors, wallHex, o = {}) {
  const PX = 64, W = cols * PX, Hh = floors * PX, r = rng(seed);
  const c = canvas(W, Hh), x = c.getContext('2d'), e = canvas(W, Hh), y = e.getContext('2d');
  x.fillStyle = wallHex; x.fillRect(0, 0, W, Hh); y.fillStyle = '#000'; y.fillRect(0, 0, W, Hh);
  const st = o.style ?? 0;   // 0: janela recortada, 1: faixa de vidro corrida, 2: janelas aos pares com pilar, 3: pastilha com janela pequena
  if (st === 3) { for (let j = 0; j < Hh; j += 4) for (let i = (j / 4) % 2 ? 2 : 0; i < W; i += 4) { x.fillStyle = `rgba(0,0,0,${(r() * .08).toFixed(3)})`; x.fillRect(i, j, 4, 4); } }
  if (st === 2) for (let k = 0; k <= cols; k += 2) { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(k * PX - 5, 0, 10, Hh); }
  for (let f = 0; f < floors; f++) {
    x.fillStyle = 'rgba(0,0,0,.10)'; x.fillRect(0, f * PX + PX - 5, W, 5);                 // laje aparente
    if (o.balcony && f > 0) { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, f * PX + PX - 14, W, 4); }
    if (st === 1) { x.fillStyle = '#2a3036'; x.fillRect(6, f * PX + 18, W - 12, PX - 32); }
    for (let k = 0; k < cols; k++) {
      let wx = k * PX + 14, wy = f * PX + 16, ww = PX - 28, wh = PX - 30;
      if (st === 1) { wx = k * PX + 7; ww = PX - 14; wy = f * PX + 20; wh = PX - 36; }
      else if (st === 2) { wx = k * PX + (k % 2 ? 6 : 16); ww = PX - 22; }
      else if (st === 3) { wx = k * PX + 20; ww = PX - 40; wy = f * PX + 20; wh = PX - 36; }
      x.fillStyle = '#2a3036'; x.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
      const sky = 40 + r() * 30; x.fillStyle = `rgb(${sky},${sky + 8},${sky + 18})`; x.fillRect(wx, wy, ww, wh);
      if (r() < .35) { x.fillStyle = 'rgba(230,225,210,.55)'; x.fillRect(wx, wy, ww * (.3 + r() * .7), wh); }   // cortina
      const lit = r(); if (lit < (o.lit ?? .45)) {
        const tv = r() < .12; y.fillStyle = tv ? 'rgb(120,160,255)' : `rgb(255,${170 + r() * 50},${90 + r() * 50})`;
        y.globalAlpha = .45 + r() * .55; y.fillRect(wx, wy, ww, wh); y.globalAlpha = 1;
      }
      if (o.ac && r() < .25) { x.fillStyle = '#d8d8d4'; x.fillRect(wx + ww - 12, wy + wh + 2, 14, 9); }
    }
  }
  return { map: toTex(c, { repeat: false }), emissive: toTex(e, { repeat: false }) };
}
