// CÍRCULO · página 2: arara com camisas em cabides. Cada camisa é um tecido simulado
// (Verlet, presa no cabide), com trama desenhada em código. Rolar passa pela arara e o vento
// da passagem balança as peças; o dedo/cursor empurra o tecido.
import * as THREE from 'three';

// ===== TROQUE AQUI =====
const PECAS = [
  { nome: 'Camiseta <em>Pima</em>', forma: 'camiseta', trama: 'malha', cor: '#ebe5d8', carro: 'o Fusca clássico',
    txt: 'Malha de algodão Pima, de fibra extralonga: o fio fica liso e a camiseta não faz bolinha.',
    dados: [['Feita de', '100% algodão Pima'], ['Trama', 'Malha jersey penteada'], ['Peso', '160 g/m²'], ['Toque', 'Macio e fresco na pele'], ['Cuidado', 'Lavar do avesso, secar à sombra']] },
  { nome: 'Polo em <em>piquet</em>', forma: 'polo', trama: 'piquet', cor: '#1f2a3d', carro: 'a Ferrari 458',
    txt: 'O piquet tem relevo em pequenas colmeias: deixa o ar passar e segura a forma da gola.',
    dados: [['Feita de', 'Algodão egípcio'], ['Trama', 'Piquet, relevo em colmeia'], ['Peso', '210 g/m²'], ['Toque', 'Encorpado, respira'], ['Cuidado', 'Não torcer, secar na horizontal']] },
  { nome: 'Camisa de <em>linho</em>', forma: 'camisa', trama: 'linho', cor: '#d6c4a2', carro: 'o Conceito Nº 4',
    txt: 'O linho vem do caule da planta. Os fios irregulares desenham a trama e o amassado faz parte.',
    dados: [['Feita de', '100% linho'], ['Trama', 'Tela, fios irregulares'], ['Peso', '140 g/m²'], ['Toque', 'Seco, fresco, amassa bonito'], ['Cuidado', 'Passar ainda úmida']] },
  { nome: 'Camisa <em>Oxford</em>', forma: 'camisa', trama: 'oxford', cor: '#9fb8d3', carro: 'a Ferrari 458', bolso: true,
    txt: 'Fio azul cruzado com fio branco, dois por um, em cesta. Firme no começo, amacia a cada lavagem.',
    dados: [['Feita de', '100% algodão'], ['Trama', 'Oxford, cesta 2×1'], ['Peso', '135 g/m²'], ['Botões', 'Madrepérola'], ['Cuidado', 'Lavar a 30 °C']] },
  { nome: 'Sobrecamisa de <em>flanela</em>', forma: 'camisa', trama: 'flanela', cor: '#3a3936', carro: 'o Conceito Nº 4',
    txt: 'Lã em sarja, escovada até soltar uma penugem que segura o calor. Para a noite que esfria.',
    dados: [['Feita de', 'Lã merino'], ['Trama', 'Sarja escovada'], ['Peso', '280 g/m²'], ['Toque', 'Quente e felpudo'], ['Cuidado', 'Lavagem a seco']] }
];
const WHATSAPP = '5511964650141'; // número da GuDev (conceito)
// =======================

const $ = s => document.querySelector(s);
$('#pedir').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Olá! Sou membro do CÍRCULO e quero reservar peças do guarda-roupa.');
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fraco = matchMedia('(max-width: 760px)').matches;

// entrada: a cortina creme da página 1 sobe e revela a arara
$('#cortinaEntra').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: reduz ? 1 : 900, delay: 120, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
document.querySelectorAll('[data-volta]').forEach(a => a.addEventListener('click', e => {
  if (reduz) return; e.preventDefault();
  $('#cortinaSai').animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' })
    .finished.then(() => { location.href = a.getAttribute('href'); });
}));

const canvas = $('#cena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, fraco ? 1.5 : 2));
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
const cena = new THREE.Scene();
cena.background = new THREE.Color('#efe9df');
const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
cena.add(new THREE.HemisphereLight('#fffaf0', '#cbbfae', 1.5));
const sol = new THREE.DirectionalLight('#fff3df', 2.6);
sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 9; sol.shadow.blurSamples = 16; sol.shadow.bias = -0.0006;
Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 1, far: 20 });
cena.add(sol, sol.target);

const S = 4.0;           // distância entre cabides
const TRILHO = 1.45;     // altura do trilho
const N = PECAS.length;
// parede e trilho de latão
const parede = new THREE.Mesh(new THREE.PlaneGeometry(60, 14), new THREE.MeshStandardMaterial({ color: '#ece5d9', roughness: 0.95 }));
parede.position.set(S * (N - 1) / 2, 0, -0.75); parede.receiveShadow = true; cena.add(parede);
const latao = new THREE.MeshStandardMaterial({ color: '#b89a63', metalness: 1, roughness: 0.3 });
const trilho = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, S * (N + 3), 24), latao);
trilho.rotation.z = Math.PI / 2; trilho.position.set(S * (N - 1) / 2, TRILHO, 0); trilho.castShadow = true; cena.add(trilho);
for (const x of [-S * 1.4, S * (N - 1) + S * 1.4]) {
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.75, 12), latao);
  haste.position.set(x, TRILHO, -0.38); haste.rotation.x = Math.PI / 2; cena.add(haste);
}
// reflexo de ambiente simples pro latão e os botões
const pmrem = new THREE.PMREMGenerator(renderer);
{
  const e = new THREE.Scene(); e.background = new THREE.Color('#d9cfbf');
  const luz = new THREE.Mesh(new THREE.PlaneGeometry(10, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(4), side: THREE.DoubleSide }));
  luz.position.set(0, 5, 2); luz.rotation.x = Math.PI / 2; e.add(luz);
  cena.environment = pmrem.fromScene(e, 0.04).texture; cena.environmentIntensity = 0.6;
}

// ===== desenho das peças (silhuetas em u,v: u esquerda→direita, v topo→barra) =====
const FORMAS = {
  camiseta: { W: 2.0, H: 2.15, cols: 28, rows: 30, gola: 'redonda',
    p: [[.38,.02],[.5,.1],[.62,.02],[.84,.075],[1,.25],[.915,.36],[.8,.29],[.8,1],[.2,1],[.2,.29],[.085,.36],[0,.25],[.16,.075]] },
  polo: { W: 2.0, H: 2.2, cols: 28, rows: 30, gola: 'polo',
    p: [[.39,.02],[.5,.07],[.61,.02],[.84,.075],[1,.25],[.915,.36],[.8,.29],[.8,1],[.2,1],[.2,.29],[.085,.36],[0,.25],[.16,.075]] },
  camisa: { W: 2.05, H: 2.55, cols: 34, rows: 36, gola: 'camisa',
    p: [[.4,.02],[.5,.06],[.6,.02],[.85,.07],[.985,.16],[1,.86],[.895,.885],[.875,.33],[.82,.27],[.82,1],[.18,1],[.18,.27],[.125,.33],[.105,.885],[0,.86],[.015,.16],[.15,.07]] }
};
function dentro(pol, u, v) {
  let c = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [xi, yi] = pol[i], [xj, yj] = pol[j];
    if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

// trama: desenha o padrão do fio em tons (cor e relevo usam o mesmo desenho)
function trama(g, tipo, w, h, base) {
  const c = new THREE.Color(base);
  const tom = k => { const t = c.clone().offsetHSL(0, 0, k); return '#' + t.getHexString(); };
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  if (tipo === 'malha') {
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
      g.fillStyle = tom((rnd() - .5) * .03 + ((x / 4 + y / 4) % 2 ? .02 : -.02));
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 3); g.lineTo(x + 4, y); g.lineTo(x + 2, y + 1.6); g.fill();
    }
  } else if (tipo === 'piquet') {
    for (let y = 0; y < h; y += 5) for (let x = (y / 5 % 2) * 2.5; x < w; x += 5) {
      g.fillStyle = tom(.045); g.beginPath(); g.arc(x, y, 1.7, 0, 7); g.fill();
      g.fillStyle = tom(-.04); g.beginPath(); g.arc(x + .8, y + 1, 1.1, 0, 7); g.fill();
    }
  } else if (tipo === 'linho') {
    for (let y = 0; y < h; y += 2) { g.fillStyle = tom((rnd() - .5) * .07); g.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 2) { g.fillStyle = tom((rnd() - .5) * .06); g.globalAlpha = .5; g.fillRect(x, 0, 1, h); }
    g.globalAlpha = 1;
    for (let i = 0; i < 260; i++) { g.fillStyle = tom(rnd() > .5 ? .06 : -.05); g.fillRect(rnd() * w, rnd() * h | 0, 8 + rnd() * 40, 1.3); } // fios grossos (slub)
  } else if (tipo === 'oxford') {
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 4) {
      const cruz = ((x / 4 | 0) + (y / 2 | 0)) % 2;
      g.fillStyle = cruz ? '#f4f6f8' : tom(-.03); g.globalAlpha = cruz ? .55 : 1; g.fillRect(x, y, 4, 2);
    }
    g.globalAlpha = 1;
  } else if (tipo === 'flanela') {
    for (let i = -h; i < w; i += 3) { g.strokeStyle = tom((rnd() - .5) * .05 + .02); g.lineWidth = 1.2; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
    g.globalAlpha = .18; for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() > .5 ? tom(.12) : tom(-.08); g.fillRect(rnd() * w, rnd() * h, 1, 1); } // penugem
    g.globalAlpha = 1;
  }
}
// cor (com alfa da silhueta), detalhes de costura e mapa de relevo
function texturas(peca) {
  const F = FORMAS[peca.forma], TW = 512, TH = Math.round(512 * F.H / F.W);
  const cor = document.createElement('canvas'); cor.width = TW; cor.height = TH; const g = cor.getContext('2d');
  const alt = document.createElement('canvas'); alt.width = TW; alt.height = TH; const a = alt.getContext('2d');
  const caminho = ctx => { ctx.beginPath(); F.p.forEach(([u, v], i) => i ? ctx.lineTo(u * TW, v * TH) : ctx.moveTo(u * TW, v * TH)); ctx.closePath(); };
  // tecido
  const pad = document.createElement('canvas'); pad.width = TW; pad.height = TH; trama(pad.getContext('2d'), peca.trama, TW, TH, peca.cor);
  g.save(); caminho(g); g.clip(); g.drawImage(pad, 0, 0);
  // sombreado suave nas bordas (volume)
  const vg = g.createLinearGradient(0, 0, TW, 0); vg.addColorStop(0, 'rgba(0,0,0,.12)'); vg.addColorStop(.25, 'rgba(0,0,0,0)'); vg.addColorStop(.75, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.12)');
  g.fillStyle = vg; g.fillRect(0, 0, TW, TH);
  // relevo: trama em cinza
  a.fillStyle = '#808080'; a.fillRect(0, 0, TW, TH);
  const cinza = document.createElement('canvas'); cinza.width = TW; cinza.height = TH; trama(cinza.getContext('2d'), peca.trama, TW, TH, '#808080');
  a.drawImage(cinza, 0, 0);
  const costura = (ctx, pts, escuro) => { ctx.save(); ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2; ctx.strokeStyle = escuro; ctx.beginPath(); pts.forEach(([u, v], i) => i ? ctx.lineTo(u * TW, v * TH) : ctx.moveTo(u * TW, v * TH)); ctx.stroke(); ctx.restore(); };
  const linha = (ctx, pts, cor, w) => { ctx.save(); ctx.lineWidth = w; ctx.strokeStyle = cor; ctx.beginPath(); pts.forEach(([u, v], i) => i ? ctx.lineTo(u * TW, v * TH) : ctx.moveTo(u * TW, v * TH)); ctx.stroke(); ctx.restore(); };
  const fio = new THREE.Color(peca.cor).offsetHSL(0, 0, -.14).getStyle();
  for (const ctx of [g, a]) {
    const esc = ctx === a ? '#5a5a5a' : fio;
    costura(ctx, [[.2, .965], [.8, .965]], esc);                                 // barra
    if (peca.forma !== 'camisa') { costura(ctx, [[.09, .335], [.0, .225]].map(([u, v]) => [u + .01, v]), esc); costura(ctx, [[.91, .335], [1, .225]].map(([u, v]) => [u - .01, v]), esc); }
    else { costura(ctx, [[.105, .85], [0, .825]], esc); costura(ctx, [[.895, .85], [1, .825]], esc); } // punhos
    linha(ctx, [[.16, .075], [.2, .27]], ctx === a ? '#6a6a6a' : 'rgba(0,0,0,.08)', 2);   // cava
    linha(ctx, [[.84, .075], [.8, .27]], ctx === a ? '#6a6a6a' : 'rgba(0,0,0,.08)', 2);
  }
  // golas e frente
  const escuro = new THREE.Color(peca.cor).offsetHSL(0, 0, -.08).getStyle();
  if (F.gola === 'redonda') {
    for (const [ctx, c] of [[g, escuro], [a, '#a0a0a0']]) { ctx.lineWidth = 9; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(.38 * TW, .02 * TH); ctx.quadraticCurveTo(.5 * TW, .155 * TH, .62 * TW, .02 * TH); ctx.stroke(); }
  }
  if (F.gola === 'polo' || F.gola === 'camisa') {
    const comp = F.gola === 'polo' ? .3 : .97;
    for (const [ctx, c] of [[g, escuro], [a, '#9a9a9a']]) {
      // gola dobrada (duas pontas) e carcela com botões
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(.37 * TW, .015 * TH); ctx.lineTo(.5 * TW, .075 * TH); ctx.lineTo(.455 * TW, .135 * TH); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(.63 * TW, .015 * TH); ctx.lineTo(.5 * TW, .075 * TH); ctx.lineTo(.545 * TW, .135 * TH); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ctx === a ? '#6c6c6c' : 'rgba(0,0,0,.16)'; ctx.lineWidth = 1.4;
      ctx.strokeRect(.475 * TW, .075 * TH, .05 * TW, (comp - .075) * TH);
    }
    const nb = F.gola === 'polo' ? 2 : 7;
    for (let i = 0; i < nb; i++) {
      const y = (.11 + i * (F.gola === 'polo' ? .08 : .125)) * TH;
      g.fillStyle = peca.trama === 'oxford' ? '#f3efe7' : (peca.trama === 'flanela' ? '#2a2723' : '#efe8dc');
      g.beginPath(); g.arc(.5 * TW, y, 4.2, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.stroke();
      a.fillStyle = '#d0d0d0'; a.beginPath(); a.arc(.5 * TW, y, 4.2, 0, 7); a.fill();
    }
  }
  if (peca.bolso) for (const [ctx, c] of [[g, 'rgba(0,0,0,.18)'], [a, '#6a6a6a']]) { ctx.save(); ctx.setLineDash([3, 2]); ctx.strokeStyle = c; ctx.lineWidth = 1.3; ctx.strokeRect(.6 * TW, .25 * TH, .13 * TW, .14 * TH); ctx.restore(); }
  g.restore();
  // etiqueta da casa na nuca
  g.save(); caminho(g); g.clip(); g.fillStyle = '#1d1b18'; g.fillRect(.47 * TW, .04 * TH, .06 * TW, .02 * TH); g.restore();
  // relevo → normal (Sobel)
  const d = a.getImageData(0, 0, TW, TH).data, n = new ImageData(TW, TH);
  const H = (x, y) => d[((Math.min(TH - 1, Math.max(0, y))) * TW + Math.min(TW - 1, Math.max(0, x))) * 4] / 255;
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * 2.2, dy = (H(x, y + 1) - H(x, y - 1)) * 2.2;
    const l = Math.hypot(dx, dy, 1), o = (y * TW + x) * 4;
    n.data[o] = (-dx / l * .5 + .5) * 255; n.data[o + 1] = (dy / l * .5 + .5) * 255; n.data[o + 2] = (1 / l * .5 + .5) * 255; n.data[o + 3] = 255;
  }
  a.putImageData(n, 0, 0);
  const map = new THREE.CanvasTexture(cor); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const nrm = new THREE.CanvasTexture(alt); nrm.anisotropy = 8;
  return { map, nrm };
}

// ===== cabide de madeira =====
const madeira = new THREE.MeshStandardMaterial({ color: '#7a5233', roughness: 0.45, metalness: 0 });
function cabide() {
  const g = new THREE.Group();
  const curva = new THREE.CatmullRomCurve3([[-.7, -.4], [-.42, -.28], [-.14, -.2], [0, -.19], [.14, -.2], [.42, -.28], [.7, -.4]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const ombro = new THREE.Mesh(new THREE.TubeGeometry(curva, 48, .034, 12), madeira);
  const gancho = new THREE.Mesh(new THREE.TorusGeometry(.07, .009, 8, 32, Math.PI * 1.35), latao);
  gancho.position.set(0, .015, 0); gancho.rotation.z = -Math.PI * .2;
  const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .2, 8), latao); pescoco.position.y = -.1;
  [ombro, gancho, pescoco].forEach(m => { m.castShadow = true; g.add(m); });
  return { g, curva };
}

// ===== tecido (Verlet) =====
class Tecido {
  constructor(peca, x) {
    const F = FORMAS[peca.forma];
    this.F = F; this.x = x;
    const { cols, rows, W, H } = F;
    this.cols = cols; this.rows = rows;
    const cu = .9 / (cols - 1), cv = .9 / (rows - 1);
    this.ativo = new Uint8Array(cols * rows);
    this.uv = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const u = i / (cols - 1), v = j / (rows - 1);
      const on = dentro(F.p, u, v) || dentro(F.p, u - cu, v - cv) || dentro(F.p, u + cu, v - cv) || dentro(F.p, u - cu, v + cv) || dentro(F.p, u + cu, v + cv);
      this.ativo[j * cols + i] = on ? 1 : 0;
      this.uv.push(u, 1 - v);
    }
    // posição de repouso (local ao gancho) e partículas
    const n = cols * rows;
    this.rep = new Float32Array(n * 3); this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3);
    this.pino = new Int8Array(n);
    const { g, curva } = cabide(); this.cab = g;
    const pts = curva.getSpacedPoints(80);
    const ombroY = xl => { xl = Math.max(-.7, Math.min(.7, xl)); let best = pts[0]; for (const p of pts) if (Math.abs(p.x - xl) < Math.abs(best.x - xl)) best = p; return best.y; };
    const topoV = new Float32Array(cols).fill(9);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (this.ativo[j * cols + i]) { topoV[i] = j; break; }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, u = i / (cols - 1), v = j / (rows - 1);
      const xl = (u - .5) * W;
      this.rep[k * 3] = xl; this.rep[k * 3 + 1] = -.17 - v * H; this.rep[k * 3 + 2] = .075 + Math.cos((u - .5) * Math.PI) * .05;
      if (this.ativo[k] && j === topoV[i] && Math.abs(xl) < .66) this.pino[k] = 1;
    }
        // restrições: estrutura, cisalhamento e dobra
    const c = [];
    const liga = (a, b) => { if (this.ativo[a] && this.ativo[b]) { const dx = this.rep[a * 3] - this.rep[b * 3], dy = this.rep[a * 3 + 1] - this.rep[b * 3 + 1], dz = this.rep[a * 3 + 2] - this.rep[b * 3 + 2]; c.push(a, b, Math.hypot(dx, dy, dz)); } };
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      if (i < cols - 1) liga(k, k + 1);
      if (j < rows - 1) liga(k, k + cols);
      if (i < cols - 1 && j < rows - 1) { liga(k, k + cols + 1); liga(k + 1, k + cols); }
      if (i < cols - 2) liga(k, k + 2);
      if (j < rows - 2) liga(k, k + cols * 2);
    }
    this.c = new Float32Array(c);
    // depois de medir o tecido plano, os pontos presos vão para a curva do cabide
    for (let k = 0; k < n; k++) if (this.pino[k]) this.rep[k * 3 + 1] = ombroY(this.rep[k * 3]) + .03;
    for (let k = 0; k < n * 3; k++) { this.p[k] = this.rep[k]; this.q[k] = this.rep[k]; }
    // malha
    const idx = [];
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const a = j * cols + i, b = a + 1, d = a + cols, e = d + 1;
      if (this.ativo[a] && this.ativo[b] && this.ativo[d] && this.ativo[e]) idx.push(a, d, b, b, d, e);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.setIndex(idx);
    const { map, nrm } = texturas(peca);
    const escuro = peca.trama === 'flanela';
    this.mat = new THREE.MeshPhysicalMaterial({ map, normalMap: nrm, normalScale: new THREE.Vector2(.9, .9), side: THREE.DoubleSide, alphaTest: .5,
      roughness: escuro ? .95 : .85, sheen: 1, sheenRoughness: escuro ? .35 : .55, sheenColor: new THREE.Color(peca.cor).offsetHSL(0, -.1, escuro ? .25 : .1) });
    this.malha = new THREE.Mesh(geo, this.mat);
    this.malha.castShadow = true; this.malha.receiveShadow = true;
    this.malha.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .5 });
    this.malha.frustumCulled = false;
    this.grupo = new THREE.Group(); this.grupo.position.set(x, TRILHO, 0);
    this.balanco = new THREE.Group(); this.balanco.add(this.cab, this.malha); this.grupo.add(this.balanco);
    cena.add(this.grupo);
    this.ang = 0; this.angV = 0; this.angZ = 0; this.angZV = 0;
    this.repousar(150);
  }
  repousar(passos) { for (let i = 0; i < passos; i++) this.passo(1 / 60, 0, 0, 0, null); }
  // a física roda no espaço do cabide; o balanço gira o cabide inteiro no trilho
  passo(dt, vento, t, empurra, alvo) {
    const { p, q, rep, pino, ativo, c } = this;
    const n = ativo.length, g = -9.8 * dt * dt, amort = .985;
    for (let k = 0; k < n; k++) {
      if (!ativo[k]) continue;
      const o = k * 3;
      if (pino[k]) { p[o] = rep[o]; p[o + 1] = rep[o + 1]; p[o + 2] = rep[o + 2]; q[o] = p[o]; q[o + 1] = p[o + 1]; q[o + 2] = p[o + 2]; continue; }
      const x = p[o], y = p[o + 1], z = p[o + 2];
      const sopro = vento * (.6 + .4 * Math.sin(t * 3 + y * 2.3 + x * 1.7));
      p[o] += (x - q[o]) * amort + sopro * .25 * dt * dt;
      p[o + 1] += (y - q[o + 1]) * amort + g;
      p[o + 2] += (z - q[o + 2]) * amort + (Math.abs(sopro) * .9 + Math.sin(t * 1.3 + x * 3 + y) * .04) * dt * dt;
      q[o] = x; q[o + 1] = y; q[o + 2] = z;
      if (alvo) { // dedo/cursor encosta no tecido
        const dx = p[o] - alvo.x, dy = p[o + 1] - alvo.y, d2 = dx * dx + dy * dy;
        if (d2 < .16) p[o + 2] -= (1 - d2 / .16) * empurra * .02;
      }
      if (p[o + 2] < -.5) p[o + 2] = -.5; // não atravessa a parede
    }
    for (let it = 0; it < 7; it++) {
      for (let m = 0; m < c.length; m += 3) {
        const a = c[m] * 3, b = c[m + 1] * 3, L = c[m + 2];
        const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = (d - L) / d * .5;
        const pa = pino[c[m]], pb = pino[c[m + 1]];
        if (pa && pb) continue;
        const wa = pa ? 0 : (pb ? 1 : .5) * 2, wb = pb ? 0 : (pa ? 1 : .5) * 2;
        p[a] += dx * f * wa; p[a + 1] += dy * f * wa; p[a + 2] += dz * f * wa;
        p[b] -= dx * f * wb; p[b + 1] -= dy * f * wb; p[b + 2] -= dz * f * wb;
      }
    }
  }
  atualizar(dt, vCam, t, alvoMundo, empurra) {
    // balanço do cabide no trilho: a passagem da câmera dá o tranco
    const perto = Math.max(0, 1 - Math.abs(cam.position.x - this.x) / (S * 1.6));
    this.angV += (-this.ang * 22 - this.angV * 2.6 + vCam * perto * 1.6) * dt;
    this.ang += this.angV * dt;
    this.angZV += (-this.angZ * 16 - this.angZV * 2.2 + Math.abs(vCam) * perto * .6) * dt;
    this.angZ += this.angZV * dt;
    this.balanco.rotation.z = this.ang * .14;
    this.balanco.rotation.x = -this.angZ * .08;
    let alvo = null;
    if (alvoMundo) { alvo = this.balanco.worldToLocal(alvoMundo.clone()); }
    const sub = 2, h = dt / sub;
    for (let s = 0; s < sub; s++) this.passo(h, -vCam * perto * 2.2, t, empurra, alvo);
    const geo = this.malha.geometry; geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  }
}

const tecidos = PECAS.map((p, i) => new Tecido(p, i * S));

// ===== rolagem =====
const arara = $('#arara');
let alvoX = 0, camX = 0, entra = 0, entraAtual = 0, fim = 0, vCam = 0;
const sstep = t => t * t * (3 - 2 * t);
function lerRolagem() {
  const vh = innerHeight, y = scrollY;
  entra = Math.min(Math.max(y / vh, 0), 1);
  const ini = arara.offsetTop, alt = arara.offsetHeight - vh;
  const p = Math.min(Math.max((y - ini) / alt, 0), 1);
  const f = p * (N - 1), i = Math.floor(f), fr = f - i;
  alvoX = (Math.min(i + sstep(Math.min(Math.max((fr - .25) / .5, 0), 1)), N - 1)) * S;
  fim = Math.min(Math.max((y - ini - alt) / (vh * .7), 0), 1);
  const on = y > vh * .55 && fim < .4;
  $('#etq').classList.toggle('on', on); $('#libera').classList.toggle('on', on);
}
addEventListener('scroll', lerRolagem, { passive: true });

let atual = -1;
function etiqueta(i) {
  if (i === atual) return; atual = i;
  const e = $('#etq'), P = PECAS[i];
  e.classList.remove('vem');
  setTimeout(() => {
    $('#eNum').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    $('#eNome').innerHTML = P.nome;
    $('#eTxt').textContent = P.txt;
    $('#eDados').innerHTML = P.dados.map(([a, b], k) => `<div><dt>${a}</dt><dd class="l"><span style="transition-delay:${k * 70}ms">${b}</span></dd></div>`).join('');
    $('#lCarro').textContent = P.carro;
    requestAnimationFrame(() => e.classList.add('vem'));
  }, reduz ? 0 : 220);
}

// cursor/dedo no tecido
const ray = new THREE.Raycaster(), ponto = new THREE.Vector2(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
let alvoMundo = null, empurra = 0, ultimoMove = 0;
addEventListener('pointermove', e => {
  ponto.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ponto, cam);
  const v = new THREE.Vector3(); if (ray.ray.intersectPlane(plano, v)) { alvoMundo = v; empurra = 1; ultimoMove = performance.now(); }
});

function tamanho() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); lerRolagem();
}
addEventListener('resize', tamanho);

let ult = performance.now(), t = 0;
function quadro(agora) {
  const dt = Math.min((agora - ult) / 1000, 1 / 30); ult = agora; t += dt;
  const k = reduz ? 1 : 1 - Math.pow(.004, dt);
  const antes = camX;
  camX += (alvoX - camX) * k; entraAtual += (entra - entraAtual) * k;
  vCam = reduz ? 0 : (camX - antes) / Math.max(dt, 1e-3);
  const i = Math.min(N - 1, Math.max(0, Math.round(camX / S)));
  etiqueta(i);
  const estreito = cam.aspect < .8;
  // abertura: arara de longe; depois a câmera chega perto da peça
  const e = sstep(entraAtual);
  const dist = estreito ? 10 : 6.4, longe = estreito ? 17 : 12.5;
  cam.position.set(camX + (estreito ? 0 : .95) * e + (1 - e) * S * 1.2, -.05 + (1 - e) * .5 + fim * .8, longe + (dist - longe) * e + fim * 2);
  cam.lookAt(camX + (estreito ? 0 : .95) * e + (1 - e) * S * 1.2, estreito ? -.75 * e + .1 : -.2, 0);
  sol.position.set(cam.position.x - 3.5, 6, 5); sol.target.position.set(cam.position.x, -.5, 0);
  if (performance.now() - ultimoMove > 120) empurra *= .9;
  tecidos.forEach(tc => { if (Math.abs(tc.x - cam.position.x) < S * 2.4) tc.atualizar(dt, vCam, t, empurra > .05 ? alvoMundo : null, empurra); });
  renderer.render(cena, cam);
  requestAnimationFrame(quadro);
}
tamanho(); requestAnimationFrame(quadro);
