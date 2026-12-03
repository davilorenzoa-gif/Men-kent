// GUDEV × MÃE SOLTEIRA — filme renderizado quadro a quadro (seek(t) desenha o tempo t da música).
// 2D (tipografia cinética) por cima de um Three.js (mockups, grade, túnel, telão).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 1080, H = 1920, FIM = 41.98;
const RED = '#E3261C', WHITE = '#F2F0EC', BLACK = '#0A0A0B', GRAY = '#B9B7B3', DGRAY = '#2A2A2C', ORANGE = '#F0612D';
const URL_PORTF = 'gudev-sites.pages.dev';
// batidas medidas na faixa (librosa, 92 bpm)
const BT = [0.21, 0.86, 1.49, 2.11, 2.79, 3.44, 4.06, 4.71, 5.34, 5.99, 6.64, 7.27, 7.92, 8.57, 9.2, 9.85, 10.5, 11.12, 11.77, 12.4, 13.05, 13.68, 14.35, 14.98, 15.63, 16.25, 16.9, 17.55, 18.2, 18.95, 19.69, 20.34, 20.97, 21.62, 22.36, 23.1, 23.75, 24.38, 25.05, 25.7, 26.33, 26.98, 27.63, 28.26, 28.91, 29.54, 30.19, 30.91, 31.6, 32.35, 32.97, 33.62, 34.27, 34.9, 35.55, 36.18, 36.83, 37.48, 38.1, 38.75, 39.43, 40.05, 40.68, 41.35, 42.03];

// ---------- utilidades ----------
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => cl((t - a) / (b - a));
const eo = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);              // easeOutExpo
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const ei = x => x * x * x;
const back = x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, u) => a + (b - a) * u;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// pulso que decai depois de cada batida (0..1)
const pulse = (t, k = 7) => { let p = 0; for (const b of BT) if (t >= b) p = Math.exp(-(t - b) * k); return p; };
const lastBeat = t => { let i = -1; for (let k = 0; k < BT.length; k++) if (t >= BT[k]) i = k; return i; };

// ---------- imagens (carregadas sob demanda) ----------
const IMG = new Map(); let pending = [];
function img(src) {
  let e = IMG.get(src);
  if (!e) { const im = new Image(); e = { im, ok: false }; e.p = new Promise(r => { im.onload = () => { e.ok = true; r(); }; im.onerror = () => { console.error('img', src); r(); }; }); im.src = src; IMG.set(src, e); }
  if (!e.ok) pending.push(e.p);
  if (IMG.size > 120) { for (const [k, v] of IMG) { if (v.ok && k !== src && !k.includes('logo')) { IMG.delete(k); break; } } }
  return e.ok ? e.im : null;
}
const site = (n, v, i) => `assets/sites/${n}-${v}/${String(Math.min(v === 'm' ? 89 : 44, Math.round(i))).padStart(3, '0')}.jpg`;
const N_M = 90, N_D = 45;

// ---------- 2D ----------
const tx = document.getElementById('tx'); tx.width = W; tx.height = H;
const g = tx.getContext('2d');
const bgc = document.createElement('canvas'); bgc.width = W; bgc.height = H; const bg = bgc.getContext('2d');

const GRAIN = [...Array(6)].map((_, k) => { const c = document.createElement('canvas'); c.width = 540; c.height = 960; const x = c.getContext('2d'); const d = x.createImageData(540, 960); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; });

function font(f, s) { return f === 'PF' ? `900 ${s}px PF` : f === 'PFI' ? `italic 900 ${s}px PFI` : f === 'AN' ? `${s}px AN` : f === 'MO' ? `500 ${s}px MO` : `600 ${s}px IT`; }
// desenha texto; o = {f, s, x, y, c, al, maxW, sc, sx, rot, a, tr (tracking em px), ab (aberração), sk}
function T(c, str, o) {
  let s = o.s || 100; c.save();
  c.font = font(o.f || 'PF', s); c.letterSpacing = (o.tr || 0) + 'px';
  if (o.maxW) { const w = c.measureText(str).width; if (w > o.maxW) { s *= o.maxW / w; c.font = font(o.f || 'PF', s); c.letterSpacing = ((o.tr || 0) * o.maxW / w) + 'px'; } }
  c.translate(o.x ?? W / 2, o.y ?? H / 2); if (o.rot) c.rotate(o.rot);
  const sc = o.sc ?? 1; c.scale(sc * (o.sx ?? 1), sc); if (o.sk) c.transform(1, 0, o.sk, 1, 0, 0);
  c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.globalAlpha = o.a ?? 1;
  if (o.ab) { // aberração cromática controlada
    c.globalCompositeOperation = o.light ? 'multiply' : 'screen';
    c.fillStyle = o.light ? '#00e5ff' : '#ff2a1a'; c.fillText(str, -o.ab, 0);
    c.fillStyle = o.light ? '#ff2a1a' : '#00d0ff'; c.fillText(str, o.ab, 0);
    c.globalCompositeOperation = 'source-over';
  }
  c.fillStyle = o.c || WHITE; c.fillText(str, 0, 0);
  const m = c.measureText(str); c.restore(); return { w: m.width * sc * (o.sx ?? 1), s };
}
function fill(c, col) { c.fillStyle = col; c.fillRect(0, 0, W, H); }
function grain(c, t, a = .07) { c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; c.drawImage(GRAIN[Math.floor(t * 30) % 6], 0, 0, W, H); c.restore(); }
function shake(t, t0, amp = 22, k = 9) { const d = t - t0; if (d < 0) return [0, 0]; const e = Math.exp(-d * k) * amp; return [Math.sin(d * 91) * e, Math.cos(d * 77) * e * .7]; }
function vignette(c, a = .55) { const r = c.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .75); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = r; c.fillRect(0, 0, W, H); }
function flash(c, a, col = '#fff') { if (a <= 0) return; c.save(); c.globalAlpha = cl(a); fill(c, col); c.restore(); }
function mono(c, str, x, y, s = 30, col = WHITE, a = 1, al = 'center') { T(c, str, { f: 'MO', s, x, y, c: col, a, al, tr: s * .12 }); }
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

// logo (vetor do PNG original: Gu branco, Dev e _ laranja)
let LOGO = null; const LOGO_AR = 2104 / 488;
async function loadLogo() { const s = await (await fetch('assets/logo-paths.svg')).text(); const b = new Blob([s.replace(/style="background:[^"]*"/, '')], { type: 'image/svg+xml' }); const im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); const c = document.createElement('canvas'); c.width = 2104; c.height = 488; c.getContext('2d').drawImage(im, 0, 0); LOGO = c; }
function logo(c, cx, cy, w, a = 1, sweep = -1) {
  const h = w / LOGO_AR; c.save(); c.globalAlpha = a; c.drawImage(LOGO, cx - w / 2, cy - h / 2, w, h);
  if (sweep >= 0 && sweep <= 1) { // brilho cromado passando por dentro das letras
    const L = document.createElement('canvas'); L.width = w; L.height = h; const l = L.getContext('2d'); l.drawImage(LOGO, 0, 0, w, h);
    l.globalCompositeOperation = 'source-atop'; const x = lerp(-w * .4, w * 1.4, sweep); const gr = l.createLinearGradient(x - w * .18, 0, x + w * .18, h * .3);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); l.fillStyle = gr; l.fillRect(0, 0, w, h);
    c.drawImage(L, cx - w / 2, cy - h / 2);
  }
  c.restore();
}

// ---------- 3D ----------
const glc = document.getElementById('gl');
const R = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
const pmrem = new THREE.PMREMGenerator(R); const ENV = pmrem.fromScene(new RoomEnvironment(), .04).texture;
const bgTex = new THREE.CanvasTexture(bgc); bgTex.colorSpace = THREE.SRGBColorSpace;
const cam = new THREE.PerspectiveCamera(38, W / H, .05, 200);

function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, x: c.getContext('2d'), t }; }
const titanium = new THREE.MeshStandardMaterial({ color: 0x2b2b2e, metalness: .9, roughness: .28, envMap: ENV, envMapIntensity: 1.1 });
const chrome = new THREE.MeshStandardMaterial({ color: 0xd9d9dc, metalness: 1, roughness: .12, envMap: ENV, envMapIntensity: 1.3 });

function makePhone() {
  const gp = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(.8, 1.71, .085, 6, .11), titanium); gp.add(body);
  const S = canvasTex(780, 1688);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.735, 1.59), new THREE.MeshBasicMaterial({ map: S.t, toneMapped: false })); scr.position.z = .0435; gp.add(scr);
  const isl = new THREE.Mesh(new RoundedBoxGeometry(.2, .055, .01, 3, .027), new THREE.MeshBasicMaterial({ color: 0x050505 })); isl.position.set(0, .73, .046); gp.add(isl);
  gp.userData.S = S; return gp;
}
function phoneScreen(p, src) { const im = img(src); if (!im) return; const { x, c, t } = p.userData.S; x.drawImage(im, 0, 0, c.width, c.height); t.needsUpdate = true; }

// ----- cena dos aparelhos -----
const sDev = new THREE.Scene(); sDev.background = bgTex; sDev.environment = ENV;
const phone = makePhone(); sDev.add(phone);
const laptop = new THREE.Group(); {
  const base = new THREE.Mesh(new RoundedBoxGeometry(2.5, .06, 1.7, 4, .03), titanium); base.position.set(0, -.03, .85); laptop.add(base);
  const lid = new THREE.Group(); const lb = new THREE.Mesh(new RoundedBoxGeometry(2.5, 1.62, .04, 4, .03), titanium); lb.position.y = .81; lid.add(lb);
  const S = canvasTex(1440, 900); const sc = new THREE.Mesh(new THREE.PlaneGeometry(2.34, 1.4625), new THREE.MeshBasicMaterial({ map: S.t, toneMapped: false })); sc.position.set(0, .82, .022); lid.add(sc);
  laptop.add(lid); laptop.userData = { S, lid };
} sDev.add(laptop);
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ transparent: true, opacity: .35, depthWrite: false, map: (() => { const c = canvasTex(256, 256); const r = c.x.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(1, 'rgba(0,0,0,0)'); c.x.fillStyle = r; c.x.fillRect(0, 0, 256, 256); c.t.needsUpdate = true; return c.t; })() }));
shadow.rotation.x = -Math.PI / 2; sDev.add(shadow);
// carrossel 3D
const ring = new THREE.Group(); const RING = ['katraka', 'andrade', 'pecai', 'katraka', 'andrade', 'pecai', 'katraka', 'pecai'].map((n, i) => { const p = makePhone(); p.userData.n = n; p.userData.i = i; ring.add(p); return p; }); sDev.add(ring);

// ----- grade de sites -----
const GRID = ['katraka-m/000', 'nevoa-m/000', 'andrade-m/000', 'ancora-m/000', 'pecai-m/000', 'fio-m/000', 'reticula-m/000', 'katraka-m/045', 'margarida-m/000', 'andrade-m/045', 'lume-m/000', 'pecai-m/045'];
const sGrid = new THREE.Scene(); sGrid.background = new THREE.Color(0x0a0a0b);
const TW = 1, TH = 4 / 3, GAP = .06;
const tiles = []; for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) {
  const i = r * 3 + q; const C = canvasTex(540, 720);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(TW, TH), new THREE.MeshBasicMaterial({ map: C.t, toneMapped: false, side: THREE.DoubleSide }));
  m.position.set((q - 1) * (TW + GAP), (1.5 - r) * (TH + GAP), 0); m.userData = { C, i, home: m.position.clone(), cur: -1 }; sGrid.add(m); tiles.push(m);
}
function tileDraw(m, k, word, t) { // k = índice do site; word = tile de texto (estilo do vídeo de referência)
  const { C } = m.userData; const key = word ? 'w' + word + k : 's' + k; if (m.userData.cur === key) return;
  const x = C.x;
  if (word) { const cols = [WHITE, BLACK, RED, GRAY]; const bgc_ = cols[k % 4]; x.fillStyle = bgc_; x.fillRect(0, 0, 540, 720); T(x, word, { f: 'PF', s: 110, x: 270, y: 360, c: bgc_ === WHITE || bgc_ === GRAY ? BLACK : WHITE, maxW: 470 }); }
  else { const im = img(`assets/sites/${GRID[k % GRID.length]}.jpg`); if (!im) return; const sw = im.width, sh = sw * 720 / 540; x.drawImage(im, 0, 0, sw, sh, 0, 0, 540, 720); }
  C.t.needsUpdate = true; m.userData.cur = key;
}

// ----- túnel triangular de palavras (recriado do zero a partir da prévia do Triangle Type Tunnel, Originkit) -----
const sTun = new THREE.Scene(); sTun.background = new THREE.Color(0x000000); 
const TUN_L = 70, TUN_S = 4.2, AP = TUN_S / (2 * Math.sqrt(3));
const tunWalls = [];
const WALLW = ['FAÇA SER VISTO', 'GUDEV', 'FAZ ACONTECER', 'SITES QUE VENDEM', 'SEJA VISTO', 'GUDEV', 'SEU NEGÓCIO'];
function wallTex(seed) {
  const C = canvasTex(1024, 4096); const x = C.x; x.fillStyle = '#060606'; x.fillRect(0, 0, 1024, 4096);
  const cols = 3, cw = 1024 / cols;
  for (let q = 0; q < cols; q++) {
    x.save(); x.translate(q * cw + cw / 2, 0); x.rotate(Math.PI / 2);
    let y = (hash(seed * 7 + q) * 600) | 0; let k = (seed * 3 + q) | 0;
    while (y < 4096) { const w = WALLW[k % WALLW.length]; const col = (k + q) % 3 === 0 ? RED : (k + q) % 3 === 1 ? WHITE : '#8d8b88'; x.font = `${cw * .92}px AN`; x.fillStyle = col; x.textBaseline = 'middle'; x.fillText(w, y, 0); y += x.measureText(w).width + 60; k++; }
    x.restore();
  }
  // granulado: pontilha as letras (o "speckled grain" da referência)
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 45000; i++) { x.fillStyle = `rgba(0,0,0,${.4 + hash(i + seed) * .6})`; x.fillRect(Math.random() * 1024, Math.random() * 4096, 2 + Math.random() * 3, 2 + Math.random() * 3); }
  x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#060606'; x.fillRect(0, 0, 1024, 4096);
  C.t.wrapS = C.t.wrapT = THREE.RepeatWrapping; C.t.repeat.set(2, 12); C.t.generateMipmaps = true; C.t.minFilter = THREE.LinearMipmapLinearFilter; C.t.needsUpdate = true; return C.t;
}
for (let k = 0; k < 3; k++) {
  const tex = wallTex(k + 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(TUN_S, TUN_L), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: true, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, -AP, -TUN_L / 2 + 20);
  const gp = new THREE.Group(); gp.add(m); gp.rotation.z = k * 2 * Math.PI / 3; sTun.add(gp); tunWalls.push(tex);
}

// ----- telão GUDEV -----
const sBig = new THREE.Scene(); sBig.background = new THREE.Color(0x030303); sBig.fog = new THREE.Fog(0x030303, 14, 60);
const BIG = canvasTex(1080, 1560), BW = 9, BH = 13;
const bigScreen = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: BIG.t, toneMapped: false, fog: false })); bigScreen.position.set(0, BH / 2 + .6, 0); sBig.add(bigScreen);
const bigRefl = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: BIG.t, toneMapped: false, transparent: true, opacity: .16 })); bigRefl.scale.y = -1; bigRefl.position.set(0, -BH / 2 + .4, 0); bigRefl.rotation.x = 0; sBig.add(bigRefl);
const frame = new THREE.Mesh(new THREE.BoxGeometry(BW + .4, BH + .4, .3), titanium); frame.position.set(0, BH / 2 + .6, -.2); sBig.add(frame);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .82 })); floor.rotation.x = -Math.PI / 2; floor.position.y = .5; sBig.add(floor);
const pillars = []; for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.5, 30, .5), new THREE.MeshStandardMaterial({ color: 0x111112, metalness: .6, roughness: .5, envMap: ENV, envMapIntensity: .25 })); p.position.set((i % 2 ? 1 : -1) * 7.5, 15, 10 - Math.floor(i / 2) * 7); sBig.add(p); pillars.push(p); }
function drawBig(t, mode) {
  const x = BIG.x, cw = 1080, ch = 1560; x.fillStyle = '#050505'; x.fillRect(0, 0, cw, ch);
  if (mode === 'logo') { const w = 960, h = w / LOGO_AR; x.drawImage(LOGO, cw / 2 - w / 2, ch / 2 - h / 2 - 40, w, h); x.font = '500 46px MO'; x.letterSpacing = '8px'; x.fillStyle = '#f2f0ec'; x.textAlign = 'center'; x.fillText('SITES QUE VENDEM.', cw / 2, ch / 2 + 220); x.letterSpacing = '0px'; }
  else { // sites trocando no telão a cada meia batida
    const b = lastBeat(t); const k = b * 2 + (t - BT[b] > .32 ? 1 : 0);
    const sets = ['katraka-m/030', 'andrade-m/030', 'pecai-m/030', 'nevoa-m/000', 'ancora-m/000', 'fio-m/000', 'reticula-m/000', 'margarida-m/000'];
    const im = img(`assets/sites/${sets[k % sets.length]}.jpg`); if (im) x.drawImage(im, 0, 0, im.width, im.width * ch / cw, 0, 0, cw, ch);
  }
  // máscara de LED
  x.fillStyle = 'rgba(0,0,0,.42)'; for (let y = 0; y < ch; y += 6) x.fillRect(0, y, cw, 2); for (let xx = 0; xx < cw; xx += 6) x.fillRect(xx, 0, 2, ch);
  BIG.t.needsUpdate = true;
}

// ================= CENAS =================
// textos da edição (nunca letra da música inventada: só as nossas frases + palavras da letra no tempo exato em que são cantadas)
const LISTA = [['06:00', 'ABRE A LOJA.', WHITE, BLACK], ['10:00', 'ATENDE.', BLACK, WHITE], ['14:00', 'ENTREGA.', GRAY, BLACK], ['23:00', 'FECHA AS CONTAS.', BLACK, WHITE]];

function s01(t) { // 0–4.06  A ENTRADA (Appear Text recriado: linhas que se apagam até sobrar a palavra)
  fill(g, BLACK);
  if (t < 2.11) {
    const a = seg(t, .3, .86), w = seg(t, .86, 1.49);
    const z = lerp(1.16, 1, eo(seg(t, .3, 1.3)));
    const rows = 17, rh = 116, word = 'EMPREENDEDOR', FS = 76;
    g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
    g.font = font('PF', FS); g.letterSpacing = '0px'; const ww = g.measureText(word).width + 90;
    for (let r = 0; r < rows; r++) {
      const dr = r - 8, y = H / 2 + dr * rh; const ap = eo(cl(a * 1.6 - Math.abs(dr) * .08));
      if (ap <= 0) continue;
      const off = (dr % 2 ? 1 : -1) * (1 - ap) * 240 + (dr % 2 ? ww * .5 : 0);
      for (let k = -3; k <= 3; k++) {
        const cx = W / 2 + k * ww + off;
        if (dr === 0 && k === 0) { T(g, word, { f: 'PF', s: FS + 22 * eio(w), x: cx, y, c: WHITE, a: ap }); continue; }
        // apagamento do centro pra fora (a palavra central fica)
        const gapw = eio(w) * W * 2.6; const dx = Math.abs(cx - W / 2);
        if (dx < gapw / 2 + (dr === 0 ? ww * .5 : 0)) continue;
        T(g, word, { f: 'PF', s: FS, x: cx, y, c: dr === 0 ? WHITE : '#cfcdc9', a: ap * (dr === 0 ? 1 : .9) });
      }
    }
    g.restore();
    if (t > 1.49) { const d = Math.min(3, Math.floor((t - 1.49) / .17) + 1); T(g, '.'.repeat(d), { f: 'PF', s: 98, x: W / 2 + 437, y: H / 2, c: RED, al: 'left' }); }
  } else {
    const lt = t < 3.44; fill(g, lt ? WHITE : BLACK);
    const [sx, sy] = shake(t, t < 2.79 ? 2.11 : t < 3.44 ? 2.79 : 3.44, 18);
    g.save(); g.translate(sx, sy);
    if (t < 3.44) {
      const u = eo(seg(t, 2.11, 2.3)); T(g, '...NÃO TEM', { f: 'PF', s: 150, y: lerp(H / 2, H / 2 - 330, eo(seg(t, 2.79, 2.95))), c: BLACK, sc: lerp(1.5, 1, u), maxW: 960, ab: (1 - u) * 14, light: 1 });
      if (t >= 2.79) { const v = eo(seg(t, 2.79, 2.98)); T(g, 'TEMPO', { f: 'PF', s: 330, y: H / 2 + 40, c: RED, sc: lerp(1.6, 1, v), maxW: 1010, ab: (1 - v) * 20, light: 1 }); }
    } else {
      const v = eo(seg(t, 3.44, 3.62)); T(g, 'A PERDER', { f: 'PF', s: 210, y: H / 2, c: WHITE, sc: lerp(.6, 1, v) * lerp(1, 1.08, seg(t, 3.6, 4.06)), maxW: 1000, ab: (1 - v) * 18 });
      const p = T(g, 'A PERDER', { f: 'PF', s: 210, y: -999, maxW: 1000 }); T(g, '.', { f: 'PF', s: p.s, x: W / 2 + p.w / 2 * lerp(1, 1.08, seg(t, 3.6, 4.06)) + 6, y: H / 2, c: RED, al: 'left', a: t > 3.6 ? 1 : 0 });
    }
    g.restore();
  }
}

function s02(t) { // 4.06–9.2  ELA FAZ ACONTECER / ELE TAMBÉM
  if (t < 6.64) {
    const i = cl(lastBeat(t) - 6, 0, 3); const [hora, txt, bgcol, fg] = LISTA[i]; const t0 = BT[6 + i];
    fill(g, bgcol); const u = eo(seg(t, t0, t0 + .22));
    mono(g, hora, W / 2, H / 2 - 250, 44, fg === WHITE ? '#9a9895' : '#55534f', u);
    T(g, txt, { f: 'PF', s: 190, y: H / 2 + lerp(60, 0, u), c: fg, maxW: 980, a: u, sk: lerp(-.25, 0, u) });
    // ✓ desenhado
    const v = seg(t, t0 + .25, t0 + .45); if (v > 0) { g.save(); g.strokeStyle = RED; g.lineWidth = 22; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); const p = [[W / 2 - 70, H / 2 + 230], [W / 2 - 15, H / 2 + 285], [W / 2 + 90, H / 2 + 170]]; g.moveTo(...p[0]); const L1 = Math.min(1, v * 2.4); g.lineTo(lerp(p[0][0], p[1][0], L1), lerp(p[0][1], p[1][1], L1)); if (v > .42) { const L2 = (v - .42) / .58; g.lineTo(lerp(p[1][0], p[2][0], L2), lerp(p[1][1], p[2][1], L2)); } g.stroke(); g.restore(); }
    // barrinha de progresso do dia
    g.fillStyle = fg; g.globalAlpha = .25; g.fillRect(140, H - 300, W - 280, 4); g.globalAlpha = 1; g.fillStyle = RED; g.fillRect(140, H - 300, (W - 280) * seg(t, 4.06, 6.64), 4);
  } else if (t < 7.92) {
    fill(g, WHITE); const ls = [['ELA', 6.64], ['FAZ', 6.97], ['ACONTECER.', 7.27]];
    const [sx, sy] = shake(t, t > 7.27 ? 7.27 : 6.97, 14); g.save(); g.translate(sx, sy);
    ls.forEach(([w, t0], k) => { if (t < t0) return; const u = eo(seg(t, t0, t0 + .18)); T(g, w, { f: 'PF', s: k === 2 ? 180 : 300, y: H / 2 - 330 + k * 300 + (k === 2 ? 20 : 0), c: k === 2 ? RED : BLACK, sc: lerp(1.45, 1, u), maxW: 1000, ab: (1 - u) * 16, light: 1 }); });
    g.restore();
  } else {
    fill(g, BLACK); const u = eo(seg(t, 7.92, 8.1)), v = eo(seg(t, 8.25, 8.43));
    T(g, 'ELE', { f: 'PF', s: 340, y: H / 2 - 170, c: WHITE, sc: lerp(1.4, 1, u), ab: (1 - u) * 16 });
    if (t > 8.25) T(g, 'TAMBÉM.', { f: 'PFI', s: 210, y: H / 2 + 150, c: WHITE, sc: lerp(.7, 1, v), maxW: 960, a: v });
    // corte de varredura vermelha saindo
    const w = seg(t, 9.0, 9.2); if (w > 0) { g.fillStyle = RED; g.fillRect(0, 0, W * eio(w), H); }
  }
}

function s03(t) { // 9.2–12.04  MAS SEU NEGÓCIO JÁ TEM UM SITE?
  const hit = t >= 11.12; fill(g, hit ? WHITE : t < 9.85 ? RED : BLACK);
  const fg = hit ? BLACK : WHITE;
  const push = hit ? lerp(1, 1.18, eio(seg(t, 11.3, 12.04))) : 1;
  const [sx, sy] = shake(t, hit ? 11.12 : t > 10.5 ? 10.5 : 9.85, hit ? 34 : 14);
  g.save(); g.translate(W / 2 + sx, H / 2 + sy); g.scale(push, push); g.translate(-W / 2, -H / 2);
  if (t < 9.85) { const u = eo(seg(t, 9.2, 9.36)); T(g, 'MAS', { f: 'PF', s: 400, c: WHITE, sc: lerp(.5, 1, u) }); }
  else {
    const L = [['SEU NEGÓCIO', 9.85, 150], ['JÁ TEM', 10.5, 230], ['UM SITE', 11.12, 250]];
    L.forEach(([w, t0, s], k) => { if (t < t0) return; const u = eo(seg(t, t0, t0 + .18)); T(g, w, { f: 'PF', s, y: H / 2 - 520 + k * 320, c: k === 2 && hit ? BLACK : fg, sc: lerp(1.35, 1, u), maxW: 1000, ab: (1 - u) * 16, light: hit }); });
    if (hit) { const u = back(seg(t, 11.12, 11.4)); T(g, '?', { f: 'PF', s: 460, y: H / 2 + 520, c: RED, sc: u, rot: lerp(.5, -.06, eo(seg(t, 11.12, 11.4))) }); }
  }
  g.restore();
  if (hit) flash(g, 1 - seg(t, 11.12, 11.25), RED);
}

function s04(t) { // 12.04–14.35  a busca sem resultado → PREJUÍZO (palavra cantada em 13,2 s)
  fill(g, WHITE);
  const [sx, sy] = shake(t, 13.2, 30); g.save(); g.translate(sx, sy);
  const bx = 110, by = 560, bw = W - 220, bh = 140;
  g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.14)'; g.shadowBlur = 40; g.shadowOffsetY = 10; roundRect(g, bx, by, bw, bh, 70); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = '#dedbd6'; g.lineWidth = 3; roundRect(g, bx, by, bw, bh, 70); g.stroke();
  // lupa
  g.strokeStyle = '#77736d'; g.lineWidth = 7; g.beginPath(); g.arc(bx + 85, by + 62, 22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(bx + 101, by + 78); g.lineTo(bx + 120, by + 97); g.stroke();
  const q = 'seu negócio'; const n = Math.floor(cl((t - 12.1) / .045, 0, q.length));
  T(g, q.slice(0, n), { f: 'IT', s: 54, x: bx + 150, y: by + 72, c: '#1d1c1a', al: 'left' });
  g.font = font('IT', 54); const cw = g.measureText(q.slice(0, n)).width;
  if (t < 12.68 && Math.floor(t * 4) % 2 === 0) { g.fillStyle = '#1d1c1a'; g.fillRect(bx + 156 + cw, by + 40, 4, 64); }
  if (t > 12.68) {
    const u = eo(seg(t, 12.68, 12.9));
    T(g, '0 resultados', { f: 'IT', s: 44, x: bx + 20, y: by + 250, c: '#77736d', al: 'left', a: u });
    for (let k = 0; k < 4; k++) { const v = seg(t, 12.72 + k * .05, 13.0 + k * .05); g.fillStyle = '#ebe8e3'; g.globalAlpha = 1 - v; roundRect(g, bx + 20, by + 330 + k * 120, (bw - 40) * (k % 2 ? .7 : .9) * (1 - eio(v) * .9), 40, 20); g.fill(); g.globalAlpha = 1; }
    T(g, 'Ninguém te achou.', { f: 'PFI', s: 88, y: by + 520, c: BLACK, a: seg(t, 12.95, 13.1) });
  }
  if (t >= 13.2) { // carimbo
    const u = seg(t, 13.2, 13.36), s = lerp(2.4, 1, eo(u));
    g.save(); g.translate(W / 2, H / 2 + 330); g.rotate(-.13); g.scale(s, s); g.globalAlpha = cl(u * 3);
    g.strokeStyle = RED; g.lineWidth = 16; roundRect(g, -440, -150, 880, 300, 24); g.stroke(); g.lineWidth = 5; roundRect(g, -410, -122, 820, 244, 14); g.stroke();
    T(g, 'PREJUÍZO', { f: 'AN', s: 210, x: 0, y: 8, c: RED, tr: 6, maxW: 760 });
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${hash(i) * .8})`; g.fillRect(hash(i * 3.1) * 900 - 450, hash(i * 7.7) * 320 - 160, 3 + hash(i) * 7, 3 + hash(i * 2) * 5); }
    g.restore();
  }
  g.restore();
  if (t > 14.2) { // falha: fatias deslocadas
    const im = g.getImageData(0, 0, W, H); g.fillStyle = BLACK; fill(g, BLACK);
    for (let k = 0; k < 16; k++) { const y = k * 120; g.putImageData(im, (hash(k + Math.floor(t * 40)) - .5) * 260, 0, 0, y, W, 120); }
  }
}

function s05(t) { // 14.35–15.63  GuDev entra
  fill(g, BLACK);
  if (t < 14.98) { const u = eio(seg(t, 14.35, 14.95)); g.fillStyle = RED; g.fillRect(W / 2 - W * .45 * u, H / 2 - 3, W * .9 * u, 6); mono(g, 'ENTÃO…', W / 2, H / 2 - 120, 34, '#8b8985', seg(t, 14.4, 14.6)); return; }
  const u = eo(seg(t, 14.98, 15.25)); const [sx, sy] = shake(t, 14.98, 26);
  g.save(); g.translate(sx, sy); logo(g, W / 2, H / 2, lerp(1300, 900, u), 1, seg(t, 15.05, 15.55)); g.restore();
  mono(g, 'SITES QUE VENDEM.', W / 2, H / 2 + 230, 34, WHITE, seg(t, 15.2, 15.4));
  flash(g, 1 - seg(t, 14.98, 15.12));
  vignette(g, .5);
}

// --- projetos (3D) ---
const PROJ = [
  { n: 'katraka', t0: 15.63, t1: 17.55, num: '01', nome: 'KATRAKA', sub: 'Oficina de Fusca · São Paulo', feito: 'ORÇAMENTO DIRETO NO WHATSAPP', bg: '#EAE6DF', fg: BLACK, dev: 'phone' },
  { n: 'andrade', t0: 17.55, t1: 18.95, num: '02', nome: 'ANDRADE', sub: 'Ferro e Aço · desde 1989', feito: 'A ARMAÇÃO SE MONTA NA ROLAGEM', bg: '#0C0D10', fg: WHITE, dev: 'laptop' },
  { n: 'pecai', t0: 18.95, t1: 20.34, num: '03', nome: 'PÉÇAÍ', sub: 'Açaí no atacado · Guarulhos', feito: 'PEDIDO DE ATACADO PELO WHATSAPP', bg: '#BEBBB6', fg: BLACK, dev: 'phone' },
];
function s06(t) { // 15.63–20.34
  const P = PROJ.find(p => t < p.t1) || PROJ[2]; const u = seg(t, P.t0, P.t1);
  // fundo com o nome gigante (atrás do aparelho)
  bg.fillStyle = P.bg; bg.fillRect(0, 0, W, H);
  bg.save(); const ba = P.fg === WHITE ? .08 : .09; const drift = lerp(160, -160, u);
  for (let k = -1; k <= 1; k++) T(bg, P.nome, { f: 'AN', s: 640, x: W / 2 + drift * (k % 2 ? -1 : 1), y: H / 2 + 150 + k * 600, c: P.fg, tr: -6, a: ba });
  bg.restore(); bgTex.needsUpdate = true;
  phone.visible = P.dev === 'phone'; laptop.visible = P.dev === 'laptop'; ring.visible = false; shadow.visible = true;
  const zoom = eo(seg(t, P.t0, P.t0 + .45));
  if (P.dev === 'phone') {
    phoneScreen(phone, site(P.n, 'm', cl(u * 1.15, 0, 1) * (N_M - 1)));
    phone.position.set(0, .05, 0); phone.rotation.set(lerp(.25, -.08, eio(u)), lerp(-.9, .42, eio(u)), lerp(.12, -.05, u));
    phone.scale.setScalar(lerp(1.4, 1, zoom));
    // soco de zoom no meio (o "zoom rápido")
    const pz = Math.exp(-Math.max(0, t - (P.t0 + (P.t1 - P.t0) * .55)) * 6) * (t > P.t0 + (P.t1 - P.t0) * .55 ? 1 : 0);
    cam.position.set(lerp(.4, -.2, u), .05, lerp(4.4, 3.6, eio(u)) - pz * .9); cam.lookAt(0, 0, 0);
    shadow.position.set(0, -1.05, 0);
  } else {
    const S = laptop.userData.S; const im = img(site(P.n, 'd', cl(u * 1.25, 0, 1) * (N_D - 1))); if (im) { S.x.drawImage(im, 0, 0, 1440, 900); S.t.needsUpdate = true; }
    laptop.userData.lid.rotation.x = lerp(-1.45, -.06, eo(seg(t, P.t0, P.t0 + .6)));
    laptop.rotation.set(0, lerp(.55, -.35, eio(u)), 0); laptop.position.set(0, -.45, -.4);
    cam.position.set(0, lerp(1.9, 1.1, eio(u)), lerp(7.4, 6.4, u)); cam.lookAt(0, .35, 0);
    shadow.position.set(0, -.46, .2);
  }
  R.render(sDev, cam);
  // tipografia por cima
  g.clearRect(0, 0, W, H);
  const a = eo(seg(t, P.t0 + .05, P.t0 + .3)), out = 1 - seg(t, P.t1 - .08, P.t1);
  mono(g, P.num + ' — PROJETO REAL', 90, 150, 30, P.fg, a * out, 'left');
  T(g, P.nome, { f: 'PF', s: 150, x: 90, y: 270, c: P.fg, al: 'left', a: a * out, sc: lerp(1.2, 1, a), maxW: 900 });
  T(g, P.sub, { f: 'IT', s: 38, x: 92, y: 365, c: P.fg, al: 'left', a: a * out * .8 });
  const b = eo(seg(t, P.t0 + (P.t1 - P.t0) * .45, P.t0 + (P.t1 - P.t0) * .45 + .25));
  if (b > 0) { g.save(); g.globalAlpha = out; g.fillStyle = RED; const w = 900 * b; g.fillRect(90, H - 330, w, 96); g.restore(); T(g, P.feito, { f: 'IT', s: 36, x: 120, y: H - 282, c: WHITE, al: 'left', a: seg(b, .5, 1) * out, maxW: 840 }); }
  grain(g, t, .05);
  flash(g, (1 - seg(t, P.t0, P.t0 + .1)) * .8);
}

function s07(t) { // 20.34–23.1  carrossel 3D ("vivendo meu auge") → nave (mergulho)
  { const rg = bg.createRadialGradient(W / 2, H * .5, 0, W / 2, H * .5, H * .7); rg.addColorStop(0, '#2b2b2e'); rg.addColorStop(1, '#070707'); bg.fillStyle = rg; bg.fillRect(0, 0, W, H); bg.save(); T(bg, 'GUDEV', { f: 'AN', s: 560, y: H / 2, c: WHITE, sx: .9, a: .06 }); bg.restore(); bgTex.needsUpdate = true; }
  phone.visible = false; laptop.visible = false; ring.visible = true; shadow.visible = false;
  const spin = t < 21.62 ? eio(seg(t, 20.34, 21.62)) * Math.PI * 1.35 : Math.PI * 1.35 + ei(seg(t, 21.62, 23.1)) * Math.PI * 5;
  RING.forEach((p, i) => { const a = i / 8 * Math.PI * 2 + spin; p.position.set(Math.sin(a) * 2.5, 0, Math.cos(a) * 2.5); p.rotation.set(0, a, 0); phoneScreen(p, site(p.userData.n, 'm', Math.floor((20 + i * 11 + (t - 20.34) * 18) % N_M))); });
  ring.rotation.set(lerp(-.32, .1, seg(t, 20.34, 23.1)), 0, lerp(.12, 0, seg(t, 20.34, 23.1)));
  const dive = ei(seg(t, 21.9, 23.1));
  cam.position.set(0, lerp(1.4, 0, dive), lerp(7.4, -2.6, dive)); cam.lookAt(0, 0, lerp(0, -8, dive));
  cam.fov = lerp(38, 70, dive); cam.updateProjectionMatrix();
  R.render(sDev, cam); cam.fov = 38; cam.updateProjectionMatrix();
  g.clearRect(0, 0, W, H);
  if (t > 20.97 && t < 21.62) { const u = eo(seg(t, 20.97, 21.15)); T(g, 'NO AUGE.', { f: 'PF', s: 200, y: H - 380, c: WHITE, sc: lerp(1.3, 1, u), ab: (1 - u) * 14, maxW: 960 }); }
  if (t < 20.97) { const a = seg(t, 20.4, 20.6) * (1 - seg(t, 20.85, 20.97)); mono(g, '3 NEGÓCIOS REAIS · FEITOS PELA GUDEV', W / 2, 220, 30, WHITE, a); }
  // riscos de velocidade
  if (dive > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 70; i++) { const an = hash(i) * 7, r0 = 120 + hash(i * 3) * 300 + ((t * 2400 + hash(i * 5) * 2000) % 1400), len = 80 + dive * 600; g.strokeStyle = i % 5 === 0 ? 'rgba(227,38,28,.8)' : `rgba(255,255,255,${.25 + dive * .5})`; g.lineWidth = 2 + hash(i * 9) * 3; g.beginPath(); g.moveTo(W / 2 + Math.cos(an) * r0, H / 2 + Math.sin(an) * r0); g.lineTo(W / 2 + Math.cos(an) * (r0 + len), H / 2 + Math.sin(an) * (r0 + len)); g.stroke(); } g.restore(); }
  flash(g, seg(t, 22.9, 23.1));
  grain(g, t, .05); vignette(g, .45);
}

const EDIT = [ // recortes editoriais (23.1–25.4): o que o site faz
  { t0: 23.1, src: () => site('katraka', 'm', 0), txt: ['LISO NO', 'CELULAR.'], bg: WHITE, fg: BLACK, rot: -.05 },
  { t0: 23.75, src: () => site('pecai', 'm', 60), txt: ['PEDIDO NO', 'WHATSAPP.'], bg: BLACK, fg: WHITE, rot: .04 },
  { t0: 24.38, src: () => site('andrade', 'm', 40), txt: ['FEITO SOB', 'MEDIDA.'], bg: RED, fg: WHITE, rot: -.03 },
  { t0: 25.05, src: () => site('pecai', 'm', 0), txt: ['NADA DE', 'TEMPLATE.'], bg: GRAY, fg: BLACK, rot: .05 },
];
function s08(t) { // 23.1–25.4
  let k = 0; for (let i = 0; i < EDIT.length; i++) if (t >= EDIT[i].t0) k = i; const E = EDIT[k]; const u = seg(t, E.t0, E.t0 + .65);
  fill(g, E.bg);
  // texto gigante atrás, cortado pela foto
  const ia = eo(seg(t, E.t0, E.t0 + .2));
  T(g, E.txt[0], { f: 'PF', s: 170, y: 380, c: E.fg, maxW: 980, sc: lerp(1.2, 1, ia) });
  T(g, E.txt[1], { f: 'PFI', s: 210, y: H - 330, c: E.bg === RED ? WHITE : RED, maxW: 1000, sc: lerp(1.3, 1, ia), a: seg(t, E.t0 + .08, E.t0 + .2) });
  const im = img(E.src());
  if (im) { // cartão que entra virando a página (de baixo, com skew) e fica respirando
    const e = eo(seg(t, E.t0, E.t0 + .28)); const cw = 560, ch = cw * im.height / im.width;
    g.save(); g.translate(W / 2, H / 2 + 20 + (1 - e) * 1200); g.rotate(E.rot + (1 - e) * .35); g.scale(lerp(.92, 1.02, u), lerp(.92, 1.02, u));
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 60; g.shadowOffsetY = 30; roundRect(g, -cw / 2, -ch * .3, cw, ch * .62, 36); g.fillStyle = '#000'; g.fill(); g.shadowColor = 'transparent';
    roundRect(g, -cw / 2, -ch * .3, cw, ch * .62, 36); g.clip(); g.drawImage(im, 0, 0, im.width, im.height * .62, -cw / 2, -ch * .3, cw, ch * .62); g.restore();
  }
  mono(g, `0${k + 1}/04`, W - 90, 150, 28, E.fg, .7, 'right'); mono(g, 'GUDEV', 90, 150, 28, E.fg, .7, 'left');
  grain(g, t, .06);
}

function s09(t) { // 25.4–28.4  "chama o … Davi" (a letra cita o Davi) → "batizar" = o nome do negócio na internet
  if (t < 27.2) {
    const davi = t >= 26.6; fill(g, davi ? RED : BLACK);
    const [sx, sy] = shake(t, davi ? 26.6 : 25.4, davi ? 30 : 12); g.save(); g.translate(sx, sy);
    const u = eo(seg(t, 25.4, 25.6)); T(g, 'CHAMA O', { f: 'PF', s: 190, y: H / 2 - (davi ? 300 : 0), c: WHITE, sc: lerp(1.3, 1, u), maxW: 980 });
    if (davi) { const v = back(seg(t, 26.6, 26.85)); T(g, 'DAVI.', { f: 'PF', s: 360, y: H / 2 + 20, c: BLACK, sc: v, ab: (1 - seg(t, 26.6, 26.8)) * 18, light: 1 });
      const w = eo(seg(t, 26.8, 27.0)); g.globalAlpha = w; g.fillStyle = WHITE; roundRect(g, W / 2 - 360, H / 2 + 300, 720, 120, 60); g.fill(); g.globalAlpha = 1;
      T(g, '(11) 96465-0141', { f: 'MO', s: 50, y: H / 2 + 360, c: BLACK, a: w, tr: 2 }); mono(g, 'ELE MESMO. NO WHATSAPP.', W / 2, H / 2 + 500, 30, WHITE, w); }
    g.restore(); flash(g, davi ? 1 - seg(t, 26.6, 26.72) : 0);
  } else { // barra de endereço: batizar = dar nome ao negócio na internet
    fill(g, BLACK);
    const bx = 90, by = H / 2 - 80, bw = W - 180, bh = 160; g.fillStyle = '#1b1b1d'; roundRect(g, bx, by, bw, bh, 80); g.fill();
    g.strokeStyle = '#3a3a3d'; g.lineWidth = 3; g.stroke();
    // cadeado
    g.strokeStyle = '#8b8985'; g.lineWidth = 6; g.beginPath(); g.arc(bx + 92, by + 70, 16, Math.PI, 0); g.stroke(); g.fillStyle = '#8b8985'; g.fillRect(bx + 70, by + 70, 44, 34);
    const url = 'seunegocio.com.br'; const n = Math.floor(cl((t - 27.25) / .035, 0, url.length));
    T(g, url.slice(0, n), { f: 'MO', s: 56, x: bx + 150, y: by + 84, c: WHITE, al: 'left' });
    g.font = font('MO', 56); g.letterSpacing = '6.72px'; const cw = g.measureText(url.slice(0, n)).width; g.letterSpacing = '0px';
    if (Math.floor(t * 5) % 2 === 0) { g.fillStyle = RED; g.fillRect(bx + 156 + cw, by + 46, 5, 74); }
    const v = eo(seg(t, 27.63, 27.85)); T(g, 'SEU NOME', { f: 'PF', s: 150, y: by - 260, c: WHITE, a: v, sc: lerp(1.2, 1, v) });
    T(g, 'na internet.', { f: 'PFI', s: 130, y: by + 400, c: RED, a: seg(t, 27.8, 27.95) });
    const z = ei(seg(t, 28.05, 28.4)); if (z > 0) { const im = g.getImageData(0, 0, W, H); fill(g, BLACK); g.save(); g.translate(W / 2, H / 2); g.scale(1 + z * 6, 1 + z * 6); g.translate(-W / 2, -H / 2); const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; c2.getContext('2d').putImageData(im, 0, 0); g.drawImage(c2, 0, 0); g.restore(); flash(g, z * .9); }
  }
  grain(g, t, .06);
}

function s10(t) { // 28.4–32.35  GRADE na batida → câmera atravessa
  const b = lastBeat(t), p = pulse(t, 6);
  // cada batida troca alguns quadrados (site ↔ palavra do refrão); a cada meia batida, outros
  const half = Math.floor((t - 28.4) / .325);
  const WORDS = ['FAZ', 'ACONTECER', 'SER', 'VISTO', 'GUDEV', 'SITE'];
  tiles.forEach((m, i) => {
    const flipN = Math.floor((half + i * 3) / 4); const flipping = hash(i * 13 + flipN) > .62 && t > 29.2;
    const showWord = flipping && (flipN + i) % 3 === 0;
    tileDraw(m, showWord ? (i + flipN) : (i + (t > 29.2 ? flipN * 5 : 0)) % GRID.length, showWord ? WORDS[(i + flipN) % WORDS.length] : null, t);
    const ph = ((t - 28.4) / .325 + i * 3) % 4 / 4; // fase local
    const pop = (hash(i * 7 + b) > .7 && t > 28.9 ? p : 0);
    m.position.copy(m.userData.home); m.position.z = pop * .5;
    m.rotation.set(0, flipping ? Math.max(0, (1 - ph * 6)) * Math.PI : 0, 0);
    m.scale.setScalar(1 + pop * .06);
  });
  const intro = eo(seg(t, 28.4, 29.5)), push = ei(seg(t, 31.55, 32.35));
  sGrid.rotation.set(lerp(-.05, .12, seg(t, 28.4, 31.6)), lerp(.18, -.14, seg(t, 28.4, 31.6)), 0);
  const zc = lerp(1.6, 8.4, intro) - p * .25;
  cam.position.set(lerp(-1.06, 0, intro), lerp(2.08, 0, intro), lerp(zc, -6, push)); cam.lookAt(lerp(-1.06, 0, intro), lerp(2.08, 0, intro), -20);
  cam.fov = lerp(40, 75, push); cam.updateProjectionMatrix();
  R.render(sGrid, cam); cam.fov = 38; cam.updateProjectionMatrix();
  g.clearRect(0, 0, W, H);
  flash(g, push > .85 ? (push - .85) / .15 : 0, '#000');
  grain(g, t, .05);
}

function s11(t) { // 32.35–35.55  TÚNEL de palavras (Originkit: Triangle Type Tunnel, recriado)
  // as palavras deslizam na direção da câmera a cada batida
  let step = 0; for (const bt of BT) if (bt <= t && bt >= 32.3) step += eo(cl((t - bt) / .32));
  const off = step * .16 + (t - 32.35) * .05;
  tunWalls.forEach((tx_, k) => { tx_.offset.y = off * (k === 1 ? 1.05 : 1); });
  const exit = ei(seg(t, 34.95, 35.55));
  cam.position.set(0, 0, lerp(0, -34, exit) - seg(t, 32.35, 34.95) * 2); cam.rotation.set(0, 0, (t - 32.35) * .18 + exit * 1.2); cam.fov = lerp(lerp(100, 86, seg(t, 32.35, 34.9)), 112, exit); cam.updateProjectionMatrix();
  
  R.render(sTun, cam); cam.fov = 38; cam.updateProjectionMatrix(); cam.rotation.set(0, 0, 0);
  g.clearRect(0, 0, W, H);
  // profundidade: o fundo do túnel some no preto
  { const dg = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 330); dg.addColorStop(0, 'rgba(0,0,0,1)'); dg.addColorStop(.35, 'rgba(0,0,0,.85)'); dg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = dg; g.fillRect(0, 0, W, H); }
  // buraco triangular de luz no centro
  const pb = pulse(t, 5); g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 260 + pb * 60); rg.addColorStop(0, `rgba(255,240,235,${.35 + pb * .3})`); rg.addColorStop(1, 'rgba(227,38,28,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H); g.restore();
  if (t > 33.62) { const bw_ = eio(seg(t, 33.5, 33.7)); g.fillStyle = 'rgba(0,0,0,.88)'; g.fillRect(W / 2 - W / 2 * bw_, H / 2 - 260, W * bw_, 380); g.fillStyle = RED; g.fillRect(W / 2 - W / 2 * bw_, H / 2 + 116, W * bw_, 6); }
  if (t > 33.62) { const u = eo(seg(t, 33.62, 33.8)); T(g, 'SE É PRA', { f: 'PF', s: 150, y: H / 2 - 150, c: WHITE, sc: lerp(1.4, 1, u), ab: (1 - u) * 12 }); }
  if (t > 34.27) { const u = eo(seg(t, 34.27, 34.45)); T(g, 'FAZER ACONTECER...', { f: 'PF', s: 110, y: H / 2 + 40, c: WHITE, sc: lerp(1.4, 1, u), maxW: 1000, ab: (1 - u) * 12 }); }
  flash(g, (1 - seg(t, 32.35, 32.5)) * .9); flash(g, seg(t, 35.3, 35.55));
  grain(g, t, .06); vignette(g, .4);
}

function s12(t) { // 35.55–39.0  telão gigante GUDEV + "...FAÇA SER VISTO."
  drawBig(t, t < 37.48 ? 'logo' : 'sites');
  const u = eio(seg(t, 35.55, 37.4)), push = ei(seg(t, 38.2, 39.0));
  cam.position.set(lerp(-1.6, 0, u), lerp(7.6, 3.2, u), lerp(3.2, 27, u) - push * 24); cam.lookAt(lerp(-1.6, 0, u), lerp(7.3, 6.4, u), 0);
  cam.fov = 42; cam.updateProjectionMatrix();
  R.render(sBig, cam); cam.fov = 38; cam.updateProjectionMatrix();
  g.clearRect(0, 0, W, H);
  // luz do telão espalhando (volumétrica fake)
  g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(0, H * .2, 0, H); lg.addColorStop(0, 'rgba(240,97,45,.0)'); lg.addColorStop(.6, `rgba(240,97,45,${.08 * u})`); lg.addColorStop(1, 'rgba(240,97,45,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, H); g.restore();
  if (t > 36.18 && t < 38.2) { const v = eo(seg(t, 36.18, 36.36)), o = 1 - seg(t, 37.9, 38.2);
    T(g, '...FAÇA SER', { f: 'PF', s: 130, y: H - 430, c: WHITE, sc: lerp(1.3, 1, v), a: o, maxW: 980 });
    const v2 = eo(seg(t, 36.5, 36.68)); T(g, 'VISTO.', { f: 'PF', s: 270, y: H - 250, c: RED, sc: lerp(1.6, 1, v2) * (1 + pulse(t, 8) * .03), a: o * cl(v2 * 3), ab: (1 - v2) * 16 }); }
  if (t > 37.48) mono(g, 'NO TELÃO. NA BUSCA. NO CELULAR.', W / 2, 200, 28, WHITE, seg(t, 37.55, 37.7) * (1 - seg(t, 38.6, 38.75)));
  flash(g, 1 - seg(t, 35.55, 35.75)); flash(g, push * push, '#fff');
  grain(g, t, .06); vignette(g, .5);
}

function s13(t) { // 39.0–41.98  FINAL
  // fundo sofisticado: grafite, faixa de luz cromada atravessando devagar
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#141416'); gr.addColorStop(.5, '#0b0b0c'); gr.addColorStop(1, '#19191b'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'lighter'; const x = lerp(-500, W + 500, seg(t, 39.0, 42)); const band = g.createLinearGradient(x - 400, 0, x + 400, H * .4); band.addColorStop(0, 'rgba(255,255,255,0)'); band.addColorStop(.5, 'rgba(210,214,222,.10)'); band.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = band; g.fillRect(0, 0, W, H); g.restore();
  g.strokeStyle = 'rgba(242,240,236,.08)'; g.lineWidth = 2; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(k * W / 6, 0); g.lineTo(k * W / 6, H); g.stroke(); }
  const u = eo(seg(t, 39.0, 39.35)); const [sx, sy] = shake(t, 39.0, 16);
  g.save(); g.translate(sx, sy); logo(g, W / 2, H / 2 - 230 - eo(seg(t, 39.95, 40.3)) * 120, lerp(1100, 820, u), 1, seg(t, 39.1, 39.9)); g.restore();
  if (t > 40.05) { const v = eo(seg(t, 40.05, 40.25)); T(g, 'SEU NEGÓCIO', { f: 'PF', s: 120, y: H / 2 + 20, c: WHITE, sc: lerp(1.25, 1, v), maxW: 940 }); }
  if (t > 40.68) { const v = eo(seg(t, 40.68, 40.88)); T(g, 'MERECE', { f: 'PF', s: 120, x: W / 2 - 20, y: H / 2 + 170, c: WHITE, sc: lerp(1.25, 1, v), al: 'right' }); T(g, 'MAIS.', { f: 'PFI', s: 150, x: W / 2 + 10, y: H / 2 + 165, c: RED, sc: lerp(1.6, 1, v) * (1 + pulse(t, 9) * .03), al: 'left' }); }
  if (t > 41.2) { const n = Math.floor(cl((t - 41.2) / .025, 0, URL_PORTF.length)); mono(g, URL_PORTF.slice(0, n), W / 2, H - 380, 48, WHITE, 1); mono(g, '@gudev.ofc', W / 2, H - 300, 34, '#8b8985', seg(t, 41.5, 41.65)); }
  flash(g, 1 - seg(t, 39.0, 39.18));
  grain(g, t, .07); vignette(g, .5);
}

const SCENES = [[4.06, s01, 0], [9.2, s02, 0], [12.04, s03, 0], [14.35, s04, 0], [15.63, s05, 0], [20.34, s06, 1], [23.1, s07, 1], [25.4, s08, 0], [28.4, s09, 0], [32.35, s10, 1], [35.55, s11, 1], [39.0, s12, 1], [99, s13, 0]];
function draw(t) {
  const sc = SCENES.find(s => t < s[0]); glc.style.visibility = sc[2] ? 'visible' : 'hidden';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.restore();
  sc[1](t);
  if (t >= FIM) fill(g, '#000');
}
window.seek = async t => { for (let k = 0; k < 4; k++) { pending = []; draw(t); if (!pending.length) break; await Promise.all(pending); for (const m of tiles) m.userData.cur = -1; } };
window.ready = (async () => { await document.fonts.load('900 100px PF'); await document.fonts.load('italic 900 100px PFI'); await document.fonts.load('100px AN'); await document.fonts.load('600 40px IT'); await document.fonts.load('500 40px MO'); await loadLogo();
  // refaz as texturas do túnel agora que a fonte carregou
  tunWalls.forEach((tx_, k) => { const n = wallTex(k + 1); tx_.image = n.image; tx_.needsUpdate = true; });
  return true; })();
window.DUR = FIM;
