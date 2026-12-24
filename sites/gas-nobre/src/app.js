import * as THREE from 'three/webgpu';
import { pass, uniform, vec3, vec4, float, screenUV, smoothstep, length, Fn, fract, sin, dot, uv, time, exp, abs, mix, texture, vec2 } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { compor, reamostra } from './letras.js';
import { linhas3D, geometriaTubo } from './tubo.js';
import { Painel, GASES, parede, precarrega } from './painel.js';
import { chao, garoa } from './corredor.js';
import { Som, partida, DUR_PARTIDA } from './som.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mixa = (a, b, t) => a + (b - a) * t;
const Q = new URLSearchParams(location.search), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const HEX = { ne: '#ff6a35', ar: '#6f9dff', he: '#ff8f97', kr: '#d4e4ec', xe: '#a78fff' }, ORDEM = ['ne', 'ar', 'he', 'kr', 'xe'];
const volt = $('#volt span'); const prog = v => { volt.textContent = Math.round(15000 * v).toLocaleString('pt-BR'); };

const r = new THREE.WebGPURenderer({ antialias: true, forceWebGL: !Q.has('webgpu'), powerPreference: 'high-performance' });
await r.init(); prog(.12);
r.toneMapping = THREE.NeutralToneMapping; r.setClearColor(0x050404, 1); $('#tela').append(r.domElement);
const cena = new THREE.Scene(), FOV = 32, TAN = Math.tan(FOV / 2 * Math.PI / 180), cam = new THREE.PerspectiveCamera(FOV, 1, .08, 120);
const tubos = document.createElement('div');
await precarrega('tijolo'); prog(.4); await precarrega('boteco'); prog(.55); await document.fonts.ready;

// ---------- peças ----------
let W = innerWidth, H = innerHeight, retrato = W / H < .85;
const RAIO = .058, YB = -26, celular = matchMedia('(pointer:coarse)').matches && Math.min(W, H) < 820;
class Letreiro extends Painel {
  escreve(texto, fonte, { larg, alt = 5, ret = retrato, raio = RAIO, max } = {}) {
    const c = compor(texto, fonte, { retrato: ret, max }), e = Math.min(larg / c.w, alt / c.h); this.c = c; this.escala = e; this.tam = [c.w * e, c.h * e]; this.raio = raio;
    this.poeGeometria(geometriaTubo(linhas3D(c, e, raio, this.afasta), raio, { lados: celular ? 8 : 10 })); this.n = c.tracos.length; this.t0 = null; return this;
  }
  parte(t) { this.t0 = t; this.quer = 1; }
  apaga() { this.quer = 0; this.t0 = null; this.ligaTudo(0); }
  tique(t, som) {
    if (!this.quer || this.t0 === null) return false; const u = t - this.t0; let s = 0;
    for (let i = 0; i < Math.min(64, this.n); i++) { const a = this.nivel[i], v = partida(i, u, calmo); if (som && v > .4 && a < .1 && i % 3 === 0) Som.estalo(.35); this.liga(i, v); s += v; }
    this.soma = s / this.n; if (u > DUR_PARTIDA + .2) { this.ligaTudo(1); this.t0 = null; this.soma = 1; } return true;
  }
}
const A = new Letreiro({ parede: 'tijolo', alt: 26, regiao: [20, 16], px: celular ? 384 : 576 }); cena.add(A.g);

// papel da bancada: desenho espelhado, a lápis
const LUZ = compor('luz', 'cursiva', { unico: true }), escL = 5.5 / LUZ.w;
const alvo = reamostra(LUZ.tracos[0].p.map(([x, y]) => [-x * escL, y * escL]), .055);
const papel = (() => {
  const c = document.createElement('canvas'), k = 2048 / 13; c.width = 2048; c.height = 1150; const g = c.getContext('2d'); g.fillStyle = '#d3d8d4'; g.fillRect(0, 0, 2048, 1150);
  let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '70,80,78'},${rnd() * .05})`; const x = 60 + rnd() * 1928, y = 40 + rnd() * 1070; g.fillRect(x, y, 1 + rnd() * 26, 1); }
  g.setTransform(k, 0, 0, -k, 1024, 575); g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = 'rgba(52,72,120,.28)'; g.lineWidth = .009; for (const y of [-1.95, -.62, .62, 1.95]) { g.beginPath(); g.moveTo(-4.7, y); g.lineTo(4.7, y); g.stroke(); }
  const des = (w, cor) => { g.lineWidth = w; g.strokeStyle = cor; g.beginPath(); alvo.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  des(.15, 'rgba(38,42,46,.62)'); des(.126, '#d3d8d4'); g.setLineDash([.11, .09]); des(.012, 'rgba(38,42,46,.7)'); g.setLineDash([]);
  g.strokeStyle = 'rgba(38,42,46,.7)'; g.lineWidth = .014; for (const x of [-LUZ.w * escL / 2, LUZ.w * escL / 2]) { g.beginPath(); g.moveTo(x, 2.32); g.lineTo(x, 2.68); g.stroke(); } g.beginPath(); g.moveTo(-LUZ.w * escL / 2, 2.5); g.lineTo(LUZ.w * escL / 2, 2.5); g.stroke();
  g.save(); g.scale(-1, -1); g.font = '500 .26px Familjen'; g.textAlign = 'center'; const tx = '110 cm'; const tw = g.measureText(tx).width; g.fillStyle = '#d3d8d4'; g.fillRect(-tw / 2 - .12, -2.7, tw + .24, .4); g.fillStyle = 'rgba(38,42,46,.82)'; g.fillText(tx, 0, -2.41); g.restore();
  for (let i = 0; i < 16; i++) { const x = (rnd() - .5) * 9, y = (rnd() - .5) * 5, R = .08 + rnd() * .3, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(96,64,34,${.05 + rnd() * .13})`); q.addColorStop(1, 'rgba(96,64,34,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
})();
const B = new Letreiro({ papel, alt: 26, regiao: [18, 18], px: celular ? 384 : 512, afasta: .13 }); B.g.position.y = YB; B.u.lua.value = 0; cena.add(B.g);
const chamaMat = new THREE.MeshBasicNodeMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), chF = uniform(0), chT = uniform(0);
chamaMat.fog = false;
chamaMat.colorNode = Fn(() => { const q = uv(), y = q.y, x = q.x.sub(.5).add(sin(y.mul(17).sub(chT.mul(21))).mul(.022).mul(y)), l = mix(.05, .17, smoothstep(0, .5, y)).mul(smoothstep(1, .55, y).mul(.8).add(.2)); const c = smoothstep(l, 0, abs(x)); const nuc = smoothstep(l.mul(.45), 0, abs(x)).mul(smoothstep(.62, .1, y)); return mix(vec3(.12, .32, 1), vec3(1, .42, .08), smoothstep(.45, 1, y)).mul(c).mul(smoothstep(1, .55, y)).mul(1.15).add(vec3(.5, .85, 1).mul(nuc)).mul(chF); })(); chamaMat.opacityNode = float(1);
const chamas = [-2.45, -.7].map(a => { const g = new THREE.PlaneGeometry(1.3, 1.7); g.translate(0, .85 - 1.7, 0); const m = new THREE.Mesh(g, chamaMat); m.rotation.z = a + Math.PI / 2; m.renderOrder = 4; B.g.add(m); return m; });

const C = ORDEM.map(g => { const p = new Letreiro({ solto: true, regiao: [13, 10], px: 320, afasta: .2 }); p.escreve(GASES[g].simbolo, 'cursiva', { larg: 3.7, alt: 2.35, ret: false, raio: .055 }); p.mudaGas(g); p.u.lua.value = 1.6; cena.add(p.g); return p; });
const D = new Letreiro({ parede: 'tijolo', alt: 26, regiao: [20, 16], px: celular ? 384 : 576 }); D.g.position.y = YB; cena.add(D.g);
const E = new Letreiro({ parede: 'boteco', alt: 26, regiao: [20, 16], px: 384 }); cena.add(E.g); E.mudaGas('he');
const molhado = chao([...C, D], parede('boteco'), 34, 150); molhado.position.set(0, YB - 2, -60); cena.add(molhado);
const chuva = garoa(celular ? 380 : 800); cena.add(chuva);
prog(.75);

// ---------- pós ----------
const pp = new THREE.RenderPipeline(r), sp = pass(cena, cam), cor = sp.getTextureNode('output'), claro = uniform(0);
pp.outputNode = Fn(() => {
  const c = cor.add(bloom(cor, .17, .55, 1)).rgb, v = smoothstep(1.05, .35, length(screenUV.sub(.5))), g = fract(sin(dot(screenUV.mul(913.7), vec2(12.98, 78.23))).mul(43758.5)).sub(.5);
  return vec4(c.mul(mix(mix(.62, .93, claro), 1, v)).add(g.mul(.011)), 1);
})();

// ---------- enquadramento ----------
function enquadra(p, [x0, y0, x1, y1], gira = [0, 0], folga = 1.08) {
  const e = Math.min((x1 - x0) / (p.tam[0] * folga), (y1 - y0) / (p.tam[1] * folga), H / 4.2), d = H / (e * 2 * TAN), P = p.g.position;
  const bx = P.x - ((x0 + x1) / 2 - W / 2) / e, by = P.y + ((y0 + y1) / 2 - H / 2) / e;
  return { p: [bx + gira[0] * d * .1, by + gira[1] * d * .1, P.z + d], a: [bx, by, P.z] };
}
const mistura = (a, b, t) => ({ p: a.p.map((v, i) => mixa(v, b.p[i], t)), a: a.a.map((v, i) => mixa(v, b.a[i], t)) });
let zs = [], zD = -70, dvC = 7, secs = {};
const cfg = { nome: (Q.get('nome') || '').slice(0, 22), fonte: Q.get('letra') || 'cursiva', gas: GASES[Q.get('gas')] ? Q.get('gas') : 'ne', parede: Q.get('parede') || 'tijolo', larg: 120 };
const cm = () => cfg.larg, raioCfg = tam => cl(.6 / cm() * tam, .036, .11); // tubo de 12 mm na escala do letreiro
function textoCfg() { return cfg.nome.trim() || 'Seu nome'; }
function refazCfg(religa = true) {
  const larg = 7.2, alt = retrato ? 5.6 : 3.7; const c = compor(textoCfg(), cfg.fonte, { retrato }), w = c.w * Math.min(larg / c.w, alt / c.h);
  D.escreve(textoCfg(), cfg.fonte, { larg, alt, raio: raioCfg(w) }); if (religa) D.parte(agora()); else { D.quer = 1; D.ligaTudo(1); }
  const u = compor(textoCfg(), cfg.fonte), m = u.comp / u.w * cm() / 100;
  $('#conta').innerHTML = `<b>${m.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} m</b> de tubo de 12 mm, em <b>${u.tracos.length}</b> ${u.tracos.length > 1 ? 'partes' : 'parte só'}`;
  const g = GASES[cfg.gas].nome.toLowerCase(), f = { cursiva: 'cursiva', fachada: 'fachada', maquina: 'máquina' }[cfg.fonte], pa = { tijolo: 'tijolo', boteco: 'parede de boteco', azulejo: 'azulejo' }[cfg.parede];
  $('#zap').href = 'https://wa.me/5511964650141?text=' + encodeURIComponent(cfg.nome.trim() ? `Oi, GuDev! Fiz meu letreiro no site do Gás Nobre: "${cfg.nome.trim()}", letra ${f}, gás ${g}, em ${pa}, ${cm()} cm. Quero um site assim pro meu negócio.` : 'Oi, GuDev! Vi o site do Gás Nobre e quero um assim pro meu negócio.');
}
function medida() {
  W = innerWidth; H = $('#tela').clientHeight || innerHeight; const antes = retrato; retrato = W / H < .85;
  r.setPixelRatio(Math.min(devicePixelRatio, celular ? 1.6 : 1.75)); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  for (const id of ['topo', 'oficina', 'gases', 'letreiro', 'fim']) { const e = $('#' + id); secs[id] = [e.offsetTop, e.offsetHeight]; }
  dvC = Math.max(9, 3.7 * 1.42 / (2 * TAN * cam.aspect)); const passo = Math.max(11, dvC + 3.5);
  zs = C.map((p, i) => -dvC - 3 - i * passo); C.forEach((p, i) => { p.g.position.set(0, YB + (retrato ? .5 : .42), zs[i]); p.chaoP.value.copy(p.g.position); }); zD = zs[4] - passo - 6; D.g.position.z = zD; D.chaoP.value.copy(D.g.position); E.g.position.set(0, 0, zD);
  molhado.position.z = zD + 75; molhado.scale.z = 1;
  if (antes !== retrato || !A.c) { A.escreve('Gás Nobre', 'cursiva', { larg: 8.4, alt: 6 }); A.quer && A.parte(-9); E.escreve('boa noite', 'cursiva', { larg: 7.6, alt: 5.2 }); refazCfg(false); }
  sujo = true;
}
let sujo = true; const agora = () => performance.now() / 1000;

// ---------- bancada ----------
let sAnt = -1;
function bancada(t) {
  const n = alvo.length, k = ss(.13, .6, t), i = Math.max(1, Math.round(k * (n - 1)));
  if (i !== sAnt) {
    sAnt = i; const a = alvo[Math.max(0, i - 7)], b = alvo[Math.min(n - 1, i)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
    const pts = alvo.slice(0, i + 1).map(([x, y]) => [x, y, B.afasta]); const resto = Math.min(9, (n - 1 - i) * .055); for (let q = 1; q * .16 < resto; q++) pts.push([b[0] + tx * q * .16, b[1] + ty * q * .16, B.afasta]);
    // laço da letra passa por cima
    for (let j = 20; j < pts.length; j += 1) { let z = 0; for (let q = 0; q < Math.min(j - 16, i); q += 2) { const dx = pts[q][0] - pts[j][0], dy = pts[q][1] - pts[j][1]; if (dx * dx + dy * dy < .03) { z = .14; break; } } pts[j][2] += z; }
    for (let v = 0; v < 3; v++) for (let j = 4; j < pts.length - 4; j++) pts[j][2] = (pts[j - 4][2] + pts[j - 2][2] + pts[j][2] + pts[j + 2][2] + pts[j + 4][2]) / 5;
    B.poeGeometria(geometriaTubo([{ pts, letra: 0 }], RAIO, { ganchos: false, lados: 8 })); B.u.pQuente.value.set(b[0], b[1]); chamas.forEach(c => c.position.set(b[0], b[1], .3));
  }
  const fogo = ss(.1, .14, t) * (1 - ss(.59, .63, t)); chF.value = fogo; B.u.quente.value = fogo; chamas.forEach(c => c.visible = fogo > .01);
  const gi = ss(.63, .74, t), lift = Math.sin(gi * Math.PI) * 1.5 + gi * .3; for (const m of [B.tubo, B.tuboLuz]) { m.rotation.y = Math.PI * gi; m.position.z = lift; } B.u.h.value = B.afasta + lift;
  B.u.dia.value = 1 - ss(.72, .8, t) * .985; B.u.enche.value = ss(.79, .87, t) * 1.02 - .01; B.liga(0, t > .785 ? 1 : 0); B.u.muro.value = 1 - ss(.9, .955, t);
  if (fogo > 0 || t > .6) B.sujo = true;
}

// ---------- quadro ----------
let ponteiro = [0, 0], pon = [0, 0], cat = -1, noite = false, fimApagado = false, ultimo = {};
const passosO = $$('#oficina .passo'), passosG = $$('#gases .passo'), rO = $$('#oficina .regua b'), rG = $$('#gases .regua b');
const mostra = (l, b, i) => { l.forEach((e, k) => e.classList.toggle('on', k === i)); b.forEach((e, k) => e.classList.toggle('on', k <= i)); };
let corAt = 'ne'; const pinta = g => { if (g !== corAt) { corAt = g; document.documentElement.style.setProperty('--gas', HEX[g]); } };
function quadro(tm, y = scrollY) {
  const T = agora(), S = secs, fim = id => S[id][0] + S[id][1] - H, prg = id => cl((y - S[id][0]) / (S[id][1] - H)); let vivo = false, cam0;
  if (!celular && !calmo) { pon[0] += (ponteiro[0] - pon[0]) * .07; pon[1] += (ponteiro[1] - pon[1]) * .07; if (Math.abs(ponteiro[0] - pon[0]) + Math.abs(ponteiro[1] - pon[1]) > .002) vivo = true; }
  const gx = -.55 + pon[0] * .9, gy = -.35 - pon[1] * .5;
  const qA = enquadra(A, retrato ? [W * .1, H * .25, W * .9, H * .68] : [W * .1, H * .1, W * .8, H * .7], [gx, gy]);
  const wB = LUZ.w * escL; B.tam = [wB, LUZ.h * escL]; const qB = enquadra(B, retrato ? [W * .1, H * .2, W * .9, H * .56] : [W * .28, H * .12, W * .92, H * .74], [pon[0] * .3, -.5 - pon[1] * .2], 1.1);
  const mesa = $('#mesa').getBoundingClientRect(), larga = W > 820;
  const qD = enquadra(D, larga ? [W * .05, H * .12, mesa.left - 24, H * .84] : [W * .08, 74, W * .92, Math.max(190, Math.min(H * .52, mesa.top) - 14)], [gx * .8, gy * .7], 1.12);
  const qE = enquadra(E, retrato ? [W * .1, H * .12, W * .9, H * .52] : [W * .34, H * .08, W * .95, H * .47], [-gx, gy]);
  let gas = 'ne', tinta = 0, ig = -1, zona;
  { const m = $('#mesa').getBoundingClientRect(); document.body.classList.toggle('semBarra', retrato && m.top < 70 && m.bottom > 70); }
  if (y < S.oficina[0]) { const t = ss(H * .3, S.oficina[0], y); cam0 = mistura(qA, qB, t); zona = 'A'; bancada(0); tinta = t > .62 ? 1 : 0; if (t > .02) B.g.visible = true; mostra(passosO, rO, -1); document.body.classList.toggle('noTopo', t < .5); }
  else if (y < S.gases[0]) {
    document.body.classList.remove('noTopo'); const t = prg('oficina'); zona = 'B'; bancada(t); const m = ss(.885, 1, t), f = { p: [0, YB, -1.5], a: [0, YB, -8] }; cam0 = mistura(qB, f, m * m); if (m) { cam0.p[2] = mixa(qB.p[2], -1.5, m); cam0.a[2] = cam0.p[2] - mixa(qB.p[2], 6, m); const c = ss(0, .45, m); cam0.p[0] = mixa(qB.p[0], .35, c); cam0.p[1] = mixa(qB.p[1], YB + .1, c); cam0.a[0] = mixa(qB.a[0], .2, c); cam0.a[1] = mixa(qB.a[1], YB, c); }
    mostra(passosO, rO, t < .1 ? 0 : t < .63 ? 1 : t < .785 ? 2 : t < .925 ? 3 : -1); tinta = B.u.dia.value > .5 ? 1 : 0; mostra(passosG, rG, -1); if (t > .94 && !C[0].quer) C[0].parte(T); if (t < .925 && C[0].quer) C[0].apaga();
  } else if (y < S.letreiro[0]) {
    document.body.classList.remove('noTopo'); zona = 'C'; const cheio = S.letreiro[0] - H - S.gases[0], t = (y - S.gases[0]) / cheio, q = cl(t, 0, .9999) * 5, k = Math.floor(q), u = q - k;
    const pz = i => zs[i] + dvC, de = k ? zs[k - 1] - 2.2 : -1.5, ate = zs[k] - 2.2; let z = u < .34 ? mixa(de, pz(k), 1 - (1 - u / .34) ** 2.4) : u < .74 ? pz(k) - (u - .34) * 1.6 : mixa(pz(k) - .64, ate, ((u - .74) / .26) ** 2);
    const m = { p: [pon[0] * .5 + Math.sin(q * 1.25) * .3, YB + .1 - pon[1] * .25, z], a: [0, YB - (retrato ? .1 : .32), z - 8] }; ig = k; gas = ORDEM[k];
    if (t > 1) { cam0 = mistura({ p: [m.p[0], m.p[1], zs[4] - 2.2], a: [0, YB + .05, zs[4] - 10] }, qD, ss(1, 1 + H / cheio, t)); gas = cfg.gas; ig = -1; } else cam0 = m;
    mostra(passosG, rG, t <= 1 && u > .16 && u < .8 ? k : -1); if (t <= 1 && !(u > .16 && u < .8)) rG.forEach((e, i) => e.classList.toggle('on', i <= k));
    C.forEach((p, i) => { const quer = t <= 1 ? i === k && (u > .06 || !k) || (i === k + 1 && u > .9) : 0; if (quer && !p.quer) p.parte(T); if (!quer && p.quer && !(i === k - 1 && u < .08)) p.apaga(); });
    const f = C[k].quer ? (C[k].t0 === null ? 1 : C[k].soma || 0) : 0; chuva.u.f.value = t <= 1 ? f : 0; chuva.u.cor.value.setRGB(...GASES[ORDEM[k]].cor); chuva.u.z.value = cam0.p[2]; chuva.u.y.value = YB; if (t <= 1 && !calmo) vivo = true;
  } else if (y < S.fim[0]) { document.body.classList.remove('noTopo'); zona = 'D'; const t = ss(fim('letreiro') + H * .12, S.fim[0], y); cam0 = mistura(qD, qE, t); gas = cfg.gas; if (t > .5) gas = 'he'; }
  else { zona = 'E'; cam0 = qE; gas = 'he'; }
  document.body.classList.toggle('mesaOn', larga && zona === 'D' && mesa.top < 74 && mesa.bottom > 20); pinta(gas); if (tinta !== ultimo.tinta) { ultimo.tinta = tinta; document.documentElement.style.setProperty('--ink', tinta ? 'var(--grafite)' : 'var(--osso)'); }
  claro.value = zona === 'B' || zona === 'A' ? B.u.dia.value * ss(YB + 16, YB + 9, cam0.p[1]) : 0;
  // o que está em cena
  const cy = cam0.p[1], z = cam0.p[2], hv = Math.abs(z - (z > -1 ? 0 : zD)) * TAN * 1.15 + .5; A.g.visible = z > 1 && cy + hv > -13; B.g.visible = z > -.5 && cy - hv < -13; C.forEach((p, i) => p.g.visible = (zona === 'B' && z < 6 || zona === 'C') && z > zs[i] - .3 && z - zs[i] < 34); molhado.visible = (zona === 'C' || zona === 'D' || (zona === 'B' && z < 6) || zona === 'E' && cy - hv < -20); chuva.visible = zona === 'C' && chuva.u.f.value > .01; D.g.visible = (zona === 'D' || z < zs[4] + 14) && zona !== 'B' && cy - hv < -13; E.g.visible = (zona === 'D' || zona === 'E') && cy + hv > -13;
  if (D.g.visible && !D.quer && y > S.letreiro[0] - H * .75) D.parte(T); if (D.quer && y < S.letreiro[0] - H) D.apaga();
  if (E.g.visible && !E.quer && !fimApagado && cy > -11) E.parte(T); if (E.quer && zona === 'C') E.apaga();
  for (const p of [A, D, E, ...C]) if (p.g.visible && p.tique(T, true)) vivo = true;
  [...C, D].forEach(p => { p.chaoF.value = p.quer ? (p.t0 === null ? 1 : p.soma || 0) : 0; });
  if (B.g.visible && chF.value > .01) { chT.value = tm / 1000; vivo = !calmo || vivo; }
  const nv = { A: A.quer ? 1 : 0, B: B.nivel[0] * .8, C: chuva.u.f.value, D: D.quer ? 1 : 0, E: E.quer ? 1 : 0 }[zona]; if (nv !== ultimo.nv) { ultimo.nv = nv; Som.nivel(nv); }
  cam.position.set(...cam0.p); cam.lookAt(...cam0.a);
  for (const p of [A, B, D, E, ...C]) if (p.g.visible) p.atualiza(r);
  pp.render(); return vivo;
}
let yAnt = -1, ocupado = false, ateT = 0; const mexe = (s = .5) => { sujo = true; ateT = Math.max(ateT, performance.now() + s * 1000); };
function laco(tm) {
  requestAnimationFrame(laco); if (ocupado || document.hidden) return; const y = scrollY;
  if (y !== yAnt || sujo || tm < ateT) { yAnt = y; sujo = false; if (quadro(tm, y)) sujo = true; }
}

// ---------- interação ----------
addEventListener('resize', () => { clearTimeout(medida.t); medida.t = setTimeout(() => { medida(); mexe(); }, 120); });
if (!celular) addEventListener('pointermove', e => { ponteiro = [e.clientX / W * 2 - 1, e.clientY / H * 2 - 1]; sujo = true; }, { passive: true });
{ // corrente com mola
  const b = $('#puxa'), l = $('#corrente path'), R = () => retrato ? H * .17 : Math.min(H * .3, 230); let x = 0, y = 0, vx = 0, vy = 0, pego = null, puxou = false, roda = false;
  const des = () => { const L = R() + y; l.setAttribute('d', `M32 0Q${32 + x * .35} ${L * .55} ${32 + x} ${L}`); b.style.transform = `translate(${x}px,${L - 14}px) rotate(${-x * .16}deg)`; };
  const fis = () => { if (!pego) { vx += -x * .035; vy += -y * .16; vx *= .965; vy *= .84; x += vx; y += vy; } des(); if (pego || Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) > .05) requestAnimationFrame(fis); else { x = y = 0; des(); roda = false; } }; const anda = () => { if (!roda) { roda = true; fis(); } };
  const troca = () => { b.classList.add('usada'); A.quer ? A.apaga() : A.parte(agora()); Som.estalo(.6); ultimo.nv = -1; mexe(2); };
  b.addEventListener('pointerdown', e => { pego = [e.clientX - x, e.clientY - y, 0]; puxou = false; b.setPointerCapture(e.pointerId); anda(); });
  b.addEventListener('pointermove', e => { if (!pego) return; x = cl(e.clientX - pego[0], -120, 120); y = cl(e.clientY - pego[1], -20, 110); y = y > 60 ? 60 + (y - 60) * .4 : y; if (y > 52 && !puxou) { puxou = true; troca(); } });
  const solta = () => { if (!pego) return; pego = null; if (!puxou && Math.abs(x) + Math.abs(y) < 6) { y = 40; vx = 2.2; troca(); } }; b.addEventListener('pointerup', solta); b.addEventListener('pointercancel', solta);
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); y = 40; vx = 2; troca(); anda(); } }); addEventListener('resize', des); des();
  window.balanca = () => { vx = 5; anda(); };
}
$('#som').onclick = e => { const v = Som.alterna(); e.currentTarget.setAttribute('aria-pressed', v); };
const leva = () => { $('#letreiro').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); };
$$('a[href="#letreiro"]').forEach(a => a.onclick = e => { e.preventDefault(); scrollTo({ top: secs.letreiro[0], behavior: 'auto' }); D.quer = 0; mexe(2); if (W > 820) $('#nome').focus({ preventScroll: true }); });
$$('[data-gas]').forEach(b => b.onclick = () => { cfg.gas = b.dataset.gas; $(`#gas input[value=${cfg.gas}]`).checked = true; D.mudaGas(cfg.gas); refazCfg(); scrollTo({ top: secs.letreiro[0], behavior: 'auto' }); D.quer = 0; mexe(2); });
const cn = $('#nome'), lg = $('#larg'); cn.value = cfg.nome;
let dt; cn.oninput = () => { cfg.nome = cn.value; clearTimeout(dt); dt = setTimeout(() => { refazCfg(false); mexe(); }, 70); }; cn.onchange = () => { refazCfg(); mexe(2); };
cn.onkeydown = e => { if (e.key === 'Enter') cn.blur(); };
$('#fonte').onchange = e => { cfg.fonte = e.target.value; refazCfg(); mexe(2); };
$('#gas').onchange = e => { cfg.gas = e.target.value; D.mudaGas(cfg.gas); refazCfg(); mexe(2); };
$('#parede').onchange = async e => { cfg.parede = e.target.value; await precarrega(cfg.parede); D.mudaParede(cfg.parede); refazCfg(false); mexe(); };
const tr = () => { lg.style.setProperty('--v', (lg.value - 60) / 180 * 100 + '%'); $('#largv').textContent = lg.value + ' cm'; }; tr();
lg.oninput = () => { cfg.larg = +lg.value; tr(); clearTimeout(dt); dt = setTimeout(() => { refazCfg(false); mexe(); }, 40); };
$('#apaga').onclick = e => { fimApagado = !fimApagado; fimApagado ? E.apaga() : E.parte(agora()); Som.estalo(.6); ultimo.nv = -1; e.currentTarget.textContent = fimApagado ? 'Acender' : 'Apagar'; mexe(2); };

// ---------- vídeo ----------
const gr = $('#grava'), av = $('#aviso'); let arquivo = null;
gr.onclick = async () => {
  if (ocupado) return; ocupado = true; gr.disabled = true; av.textContent = 'Gravando quadro por quadro. Deixe esta tela aberta.';
  try {
    const { grava } = await import('./video.js'); const blob = await grava({ r, cam, pp, D, texto: textoCfg(), cfg, compor, raioCfg, cena, FOV, qual: +Q.get('vq') || 1080, esconde: [A, B, E, ...C].map(p => p.g).concat([chuva]), chao: molhado, noProgresso: v => { gr.style.setProperty('--p', v); $('span', gr).textContent = `Gravando ${Math.round(v * 100)}%`; } });
    const n = `letreiro-${(cfg.nome.trim() || 'gas-nobre').normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/\s+/g, '-').toLowerCase()}.mp4`; arquivo = new File([blob], n, { type: 'video/mp4' }); window.__video = blob;
    const cofre = await Promise.race([window.claude?.use?.('downloads'), new Promise(f => setTimeout(f, 1500))]).catch(() => null);
    if (cofre) { av.innerHTML = ''; const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = 'Salvar o vídeo'; b.onclick = () => cofre.save({ filename: n, data: blob }).catch(() => {}); av.append('Pronto. ', b); throw 0; }
    const u = URL.createObjectURL(blob); av.innerHTML = ''; const a = document.createElement('a'); a.href = u; a.download = n; a.textContent = 'Salvar o vídeo'; av.append('Pronto. ', a);
    if (celular && navigator.canShare?.({ files: [arquivo] })) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Compartilhar'; b.className = 'chip'; b.style.marginLeft = '10px'; b.onclick = () => navigator.share({ files: [arquivo] }).catch(() => {}); av.append(b); } else a.click();
  } catch (e) { if (e !== 0) { console.warn(e); av.textContent = e.message === 'sem-codec' ? 'Este navegador não grava vídeo. Abra no Chrome ou no Safari atualizado.' : 'Não deu pra gravar aqui. Tente de novo.'; } }
  ocupado = false; gr.disabled = false; gr.style.setProperty('--p', 0); $('span', gr).textContent = 'Baixar o vídeo'; medida(); refazCfg(false); mexe();
};

// ---------- partida ----------
$(`#fonte input[value=${cfg.fonte}]`)?.click?.(); $(`#gas input[value=${cfg.gas}]`).checked = true; const ip = $(`#parede input[value=${cfg.parede}]`); if (ip) ip.checked = true;
B.escreve('luz', 'cursiva', { larg: 5.5 }); B.mudaGas('ne'); medida(); D.mudaGas(cfg.gas); await precarrega(cfg.parede); D.mudaParede(cfg.parede); refazCfg(false);
prog(.88); A.g.visible = true; quadro(0); await new Promise(f => setTimeout(f, 30)); prog(1);
document.body.classList.replace('carregando', 'pronto'); $('#tela').classList.add('vivo'); window.balanca();
setTimeout(() => { A.parte(agora()); mexe(2); }, calmo ? 0 : 650); requestAnimationFrame(laco);
document.fonts.ready.then(() => { medida(); if (Q.has('nome')) $('a[href="#letreiro"]').click(); });
setTimeout(() => precarrega('azulejo'), 2500);
window.__gn = { quadro, medida, secs, D, A, B, C, E, r, cam, cfg, mexe, refazCfg };
