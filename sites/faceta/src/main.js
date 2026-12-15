// FACETA · roteiro da rolagem, interface e carregamento do 3D sob demanda.
// Sem GSAP: o roteiro inteiro é uma função pura da posição de rolagem (estadoEm), então não precisa de timeline.

import { som } from './som.js';
import { FOTOS } from './fotos.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const poster = new URLSearchParams(location.search).has('poster');
const movel = () => innerWidth < 860;
const asset = (p) => (window.__ASSET && window.__ASSET[p]) || p;

// ── dados reais das pedras (valores de referência gemológica) ──
const PEDRAS = [
  { nome: 'Turmalina Paraíba', cor: '#35e0d2', nota: 880, origem: 'São José da Batalha, PB', ir: '1,62 – 1,64', disp: '0,017', mohs: '7 – 7,5',
    desc: 'O azul-esverdeado "neon" vem do cobre. Achada no sertão da Paraíba nos anos 1980, virou uma das pedras mais desejadas do mundo.' },
  { nome: 'Topázio Imperial', cor: '#f08a3c', nota: 659, origem: 'Ouro Preto, MG', ir: '1,61 – 1,64', disp: '0,014', mohs: '8',
    desc: 'Do laranja ao rosado, é a pedra que fez fama em Ouro Preto. Dura e brilhante, aguenta o dia a dia num anel.' },
  { nome: 'Ametista', cor: '#9b5cf0', nota: 587, origem: 'Ametista do Sul, RS', ir: '1,54 – 1,55', disp: '0,013', mohs: '7',
    desc: 'Quartzo roxo que cresce dentro de geodos no basalto do Sul. A cor vem do ferro e da radiação natural da rocha.' },
  { nome: 'Esmeralda', cor: '#22b864', nota: 784, origem: 'Bahia e Minas Gerais', ir: '1,57 – 1,58', disp: '0,014', mohs: '7,5 – 8',
    desc: 'Berilo verde pelo cromo e pelo vanádio. As inclusões, que os lapidários chamam de "jardim", são a assinatura de cada uma.' },
];
const PARTES = [
  { nome: 'Mesa', txt: 'A janela de cima, por onde a luz entra.', p: [0, 0.36, 0], lado: 1 },
  { nome: 'Coroa', txt: 'Facetas em pipa que abrem o brilho.', p: [-0.72, 0.29, 0.05], lado: -1 },
  { nome: 'Cintura', txt: 'A borda fina onde a joia segura a pedra.', p: [1, 0.05, 0], lado: 1 },
  { nome: 'Pavilhão', txt: 'Espelhos de baixo: devolvem a luz pra cima.', p: [-0.62, -0.25, 0.1], lado: -1 },
  { nome: 'Culaça', txt: 'A ponta. Aberta demais, a luz vaza por ela.', p: [0, -0.86, 0], lado: 1 },
];
const ZAP = '5511964650141';

// ── estados da câmera por momento (o 3D suaviza com 1 − e^(−dt·k)) ──
function estados() {
  const m = movel();
  // x em fração da meia-largura visível (câmera a 7 u, fov 30° → meia-altura 1,876): não invade o texto em 4:3
  const X = (f) => f * 1.876 * (innerWidth / innerHeight);
  const base = { corte: 0, diss: 0, gema: 0, pedra: 1, luz: 0, raios: 0, giroV: 0.22, tilt: 0.25 };
  const E = (o) => ({ ...base, ...o });
  return {
    heroi: E({ x: m ? 0 : X(0.367), y: m ? -0.66 : -0.05, s: m ? 0.52 : 0.98 * Math.min(1, innerWidth / innerHeight / 1.55) }),
    bruto: E({ x: m ? 0 : X(0.317), y: m ? -0.55 : 0, s: m ? 0.8 : 1.22, tilt: 0.4, giroV: 0.12 }),
    corteA: E({ x: m ? 0 : X(0.317), y: m ? -0.85 : 0, s: m ? 0.7 : 1.22, tilt: 0.3, giroV: 0.02, gema: 1 }),
    corteB: E({ x: m ? 0 : X(0.317), y: m ? -0.85 : 0, s: m ? 0.7 : 1.22, tilt: 0.3, giroV: 0.04, gema: 1, corte: 1 }),
    corteC: E({ x: m ? 0 : X(0.317), y: m ? -0.75 : 0, s: m ? 0.85 : 1.3, tilt: 0.5, giroV: 0.25, gema: 1, corte: 1, diss: 1, pedra: 0 }),
    anatA: E({ x: 0, y: m ? -0.15 : -0.12, s: m ? 1.0 : 1.75, tilt: 0.1, giroV: 0.06, gema: 1, corte: 1, diss: 1, pedra: 0 }),
    anatB: E({ x: 0, y: m ? -0.15 : -0.12, s: m ? 1.0 : 1.75, tilt: 0.1, giroV: 0.06, gema: 1, corte: 1, diss: 1, pedra: 0 }),
    pedras: E({ x: m ? 0 : X(0.350), y: m ? 0.58 : -0.05, s: m ? 0.95 : 1.55, tilt: 0.95, giroV: 0.3, gema: 1, corte: 1, diss: 1, pedra: 0 }),
    pedrasSai: E({ x: 0, y: 2.6, s: 0.6, tilt: 0.95, giroV: 0.3, gema: 1, corte: 1, diss: 1, pedra: 0 }),
    lupa: E({ x: m ? 0 : X(0.35), y: m ? -0.45 : 0, s: m ? 0.22 : 0.35, tilt: 1.1, giroV: 0.6, gema: 1, corte: 1, diss: 1, pedra: 0 }),
    luz: E({ x: 0, y: m ? 0.42 : 0.2, s: m ? 0.8 : 1.05, tilt: 1.0, giroV: 0.2, gema: 1, corte: 1, diss: 1, pedra: 0 }),
    enc: E({ x: m ? 0 : X(0.350), y: m ? 2.6 : 0, s: m ? 0.7 : 1.25, tilt: 0.9, giroV: 0.25, gema: 1, corte: 1, diss: 1, pedra: 0 }),
    fim: E({ x: 0, y: 3.2, s: 0.8, tilt: 0.9, gema: 1, corte: 1, diss: 1, pedra: 0 }),
  };
}

// âncoras: posição de rolagem em que cada estado vale inteiro
let ancoras = [];
function mede() {
  const vh = innerHeight, y = scrollY;
  const r = (id) => { const b = $(id).getBoundingClientRect(); return { top: b.top + y, h: b.height }; };
  const E = estados();
  const br = r('#bruto'), co = r('#corte'), an = r('#anatomia'), pe = r('#pedras'), lu = r('#luz'), en = r('#encomenda'), lp = r('#lupa');
  const centro = (s) => s.top + s.h / 2 - vh / 2;
  ancoras = [
    [0, E.heroi],
    [br.top + br.h - vh, E.bruto],
    [co.top, E.corteA],
    [co.top + (co.h - vh) * 0.8, E.corteB],
    [co.top + co.h - vh, E.corteC],
    [an.top, E.anatA],
    [an.top + an.h - vh, E.anatB],
    [movel() ? pe.top : centro(pe), E.pedras],
    // celular: a gema sai por cima com a área de girar e só reaparece minúscula no centro do círculo da foto
    ...(movel() ? [[pe.top + vh * 0.5, E.pedrasSai], [lp.top - vh * 0.7, { ...E.pedrasSai, s: 0.01 }], [lp.top - vh * 0.6, { ...E.lupa, s: 0.01 }]] : []),
    [lp.top, E.lupa],
    [lp.top + lp.h - vh, E.lupa],
    [centro(lu), E.luz],
    [en.top + Math.min(en.h, vh) / 2 - vh / 2, E.enc],
    [document.documentElement.scrollHeight - vh, E.fim],
  ];
  medidas.corte = [co.top, co.top + (co.h - vh) * 0.8, co.top + co.h - vh];
  medidas.anat = [an.top, an.top + an.h - vh];
  medidas.bruto = [br.top - vh * 0.3, br.top + br.h - vh];
}
const medidas = {};
const suave = (t) => t * t * (3 - 2 * t);
function estadoEm(y) {
  if (!ancoras.length) mede();
  if (y <= ancoras[0][0]) return ancoras[0][1];
  for (let i = 0; i < ancoras.length - 1; i++) {
    const [a, A] = ancoras[i], [b, B] = ancoras[i + 1];
    if (y <= b) {
      const t = b > a ? suave((y - a) / (b - a)) : 1;
      const o = {};
      for (const k in A) o[k] = A[k] + (B[k] - A[k]) * t;
      // o corte e a casca seguem a rolagem linear (scrub fiel, volta igual)
      if (i === 2 || i === 3) { const tl = b > a ? (y - a) / (b - a) : 1; o.corte = A.corte + (B.corte - A.corte) * tl; o.diss = A.diss + (B.diss - A.diss) * tl; }
      return o;
    }
  }
  return ancoras[ancoras.length - 1][1];
}
const prog = (y, [a, b]) => Math.min(1, Math.max(0, (y - a) / (b - a)));

// ── 3D sob demanda ──
let api = null, carregando = null;
const temGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
function carrega3D() {
  if (carregando || !temGL) return carregando;
  carregando = new Promise((ok) => {
    const pronto = () => {
      api = window.Faceta3D.criaCena($('#cv'), { movel: movel(), reduz });
      api.pedra(pedraAtual);
      api.alvo({ ...estadoEm(scrollY), quilate: quilateNorm() });
      api.pronto.then(() => { $('.palco').classList.add('vivo'); html.classList.add('vivo-3d'); }); // pôster só sai depois do 1º quadro desenhado
      ok(api);
    };
    if (window.Faceta3D) return pronto();
    const s = document.createElement('script'); s.src = 'js/cena.js'; s.onload = pronto; document.head.appendChild(s);
  });
  return carregando;
}
if (!temGL) html.classList.add('semgl');
else if (poster) { html.classList.add('modo-poster'); carrega3D(); }
else {
  const gatilhos = ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'];
  const vai = () => { gatilhos.forEach((g) => removeEventListener(g, vai)); carrega3D(); };
  gatilhos.forEach((g) => addEventListener(g, vai, { passive: true }));
}

// ── cursor = luz ──
addEventListener('pointermove', (e) => {
  if (!api || e.pointerType === 'touch') return;
  api.cursor((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
}, { passive: true });
if (matchMedia('(hover: none)').matches) $('[data-dica]').textContent = 'Role a página: a pedra vai ser cortada.';

// ── nav ──
const nav = $('#nav');
// ── som: só liga com clique, a escolha fica guardada ──
const botSom = $('[data-som]');
function ligaSom(on) {
  som.liga(on);
  botSom.setAttribute('aria-pressed', on);
  try { localStorage.setItem('faceta-som', on ? '1' : '0'); } catch {}
  if (on) som.sino(PEDRAS[pedraAtual].nota, 0.12, 2);
}
botSom.addEventListener('click', () => ligaSom(!som.ligado));
$('[data-convite-som]')?.addEventListener('click', () => ligaSom(true));
try {
  if (localStorage.getItem('faceta-som') === '1') {
    const vai = () => { removeEventListener('pointerdown', vai); removeEventListener('keydown', vai); if (!som.ligado) ligaSom(true); };
    addEventListener('pointerdown', vai); addEventListener('keydown', vai);
  }
} catch {}

// ── textos por momento ──
const passosBruto = $$('[data-passo-bruto]'), passosCorte = $$('[data-passo-corte]');
const nCorte = $('[data-n-corte]'), nFac = $('[data-n-faceta]'), barra = $('[data-barra-corte]'), marcas = $$('.marcas-corte i');
const hud = $('[data-hud]'), hudF = $('[data-hud-f]'), hudC = $('[data-hud-c]');
const liga = (els, i) => els.forEach((e, k) => e.classList.toggle('on', k === i));
let ultimo = -1, cortesAnt = -1, pdAnt = 0, pcAtual = 0, pcVel = 0, pcLaco = 0;

function rola() {
  const y = scrollY;
  nav.classList.toggle('solida', y > 40);
  if (api) api.alvo(estadoEm(y));
  // bruto: 2 passos
  const pb = prog(y, medidas.bruto);
  liga(passosBruto, pb < 0.02 ? -1 : pb < 0.55 ? 0 : 1);
  // corte: 6 cortes + casca
  const pc = prog(y, medidas.corte.slice(0, 2)), pd = prog(y, medidas.corte.slice(1));
  const cortes = Math.min(6, Math.floor(pc * 6 + 0.02));
  const fac = pd > 0 ? 57 : Math.round(pc * 57);
  nCorte.textContent = cortes + '/6';
  nFac.textContent = String(fac).padStart(2, '0');
  barra.style.transform = `scaleX(${pc})`;
  marcas.forEach((m, i) => m.classList.toggle('on', i < cortes));
  // som: cada corte novo estala; a casca esfarela; a gema soa como vidro
  if (cortes > cortesAnt && cortesAnt >= 0) som.estalo(cortes);
  cortesAnt = cortes;
  if (pd > 0.25 && pdAnt <= 0.25) som.esfarela();
  if (pd > 0.85 && pdAnt <= 0.85) { som.sino(PEDRAS[pedraAtual].nota, 0.24, 3.2); som.sino(PEDRAS[pedraAtual].nota * 1.5, 0.12, 2.6, 0.09); }
  pdAnt = pd; pcAtual = pc;
  liga(passosCorte, pd > 0.15 ? 6 : pc <= 0.005 ? -1 : Math.min(5, Math.floor(pc * 6)));
  // hud: aparece do corte até a anatomia
  const dentro = y > medidas.corte[0] - innerHeight * 0.5 && y < medidas.anat[1];
  hud.classList.toggle('on', dentro);
  if (fac !== ultimo) { hudF.textContent = String(fac).padStart(2, '0'); hudC.textContent = cortes; ultimo = fac; }
  // anatomia
  progAnat = prog(y, medidas.anat);
  lupaRola(y);
  // rodapé: reflexo correndo no nome
  const f = $('footer').getBoundingClientRect();
  nome.style.setProperty('--p', Math.min(1, Math.max(0, 1 - f.top / innerHeight)).toFixed(3));
}
const nome = $('.nome-gigante');
let progAnat = 0, anatAnt = -1;

// ── anatomia: rótulos presos às partes da gema ──
const rotulos = $('[data-rotulos]');
const listaAnat = $('[data-lista-anat]');
const rots = PARTES.map((p) => {
  const el = document.createElement('div');
  el.className = 'rot';
  el.innerHTML = `<i class="pt"></i><i class="fio"></i><div class="cx"><strong>${p.nome}</strong><span>${p.txt}</span></div>`;
  rotulos.appendChild(el);
  const li = document.createElement('li'); li.innerHTML = `<strong>${p.nome}</strong>: ${p.txt}`; listaAnat.appendChild(li);
  return el;
});
function desenhaRotulos() {
  if (!api) return;
  const m = movel(), W = innerWidth, H = innerHeight;
  const atual = Math.min(PARTES.length - 1, Math.floor((progAnat - 0.04) / 0.17));
  if (atual !== anatAnt) { if (atual >= 0) som.tique(0.07, 2600 + atual * 220); anatAnt = atual; }
  const pts = PARTES.map((p) => api.projetar(p.p));
  const cx0 = pts[0][0];
  // computador: coluna esquerda e direita a 26% da largura do centro, com 96 px de folga entre caixas
  const ocup = { '-1': [], '1': [] };
  rots.forEach((el, i) => {
    const on = progAnat > 0.04 + i * 0.17 && progAnat < 0.995 && (!m || i === atual);
    el.classList.toggle('on', on);
    if (!on) return;
    const [x, y] = pts[i], lado = PARTES[i].lado;
    const cx = el.children[2], larg = cx.offsetWidth, alt = cx.offsetHeight;
    let bx, by;
    if (m) { bx = 14; by = H - alt - 28; }
    else {
      bx = lado > 0 ? cx0 + W * 0.2 : cx0 - W * 0.2 - larg;
      by = y - alt / 2;
      for (const o of ocup[lado]) if (Math.abs(by - o) < alt + 14) by = o + alt + 14;
      ocup[lado].push(by);
    }
    el.children[0].style.transform = `translate(${x}px,${y}px)`;
    cx.style.transform = `translate(${bx}px,${by}px)`;
    const fx = m ? bx + 24 : lado > 0 ? bx : bx + larg, fy = m ? by : by + Math.min(22, alt / 2);
    const dx = fx - x, dy = fy - y;
    el.children[1].style.width = Math.hypot(dx, dy) + 'px';
    el.children[1].style.transform = `translate(${x}px,${y}px) rotate(${Math.atan2(dy, dx)}rad)`;
  });
}

// ── pedras ──
let pedraAtual = 0;
const abas = $('[data-abas]'), ficha = $('[data-ficha]');
PEDRAS.forEach((p, i) => {
  const b = document.createElement('button');
  b.className = 'aba'; b.type = 'button'; b.setAttribute('role', 'tab'); b.style.setProperty('--c', p.cor);
  b.innerHTML = `<i aria-hidden="true"></i>${p.nome}`;
  b.addEventListener('click', () => escolhe(i));
  abas.appendChild(b);
});
const encPedra = $('[data-enc-pedra]');
PEDRAS.forEach((p, i) => {
  const l = document.createElement('label'); l.className = 'op';
  l.innerHTML = `<input type="radio" name="pedra" value="${i}"${i === 0 ? ' checked' : ''}><span><i style="--c:${p.cor}" aria-hidden="true"></i>${p.nome}</span>`;
  l.querySelector('input').addEventListener('change', () => escolhe(i, true));
  encPedra.appendChild(l);
});
function preencheFicha(i) {
  const p = PEDRAS[i];
  $('[data-f-nome]').textContent = p.nome; $('[data-f-desc]').textContent = p.desc;
  $('[data-f-origem]').textContent = p.origem; $('[data-f-ir]').textContent = p.ir; $('[data-f-disp]').textContent = p.disp; $('[data-f-mohs]').textContent = p.mohs;
}
let trocaT = 0;
function escolhe(i, daEncomenda) {
  if (i === pedraAtual && ficha.dataset.ok) return;
  pedraAtual = i; ficha.dataset.ok = 1;
  $$('.aba', abas).forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
  $$('input', encPedra).forEach((r, k) => { r.checked = k === i; });
  html.style.setProperty('--acc', PEDRAS[i].cor);
  if (api) api.pedra(i);
  if (!daEncomenda || som.ligado) som.sino(PEDRAS[i].nota, 0.16, 2.2);
  trocaFoto(i);
  $$('button', trocaPedra).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  // troca do MotionSites Aperture: sai pra cima .6 s, troca em 300 ms, entra de baixo
  clearTimeout(trocaT);
  if (reduz) { preencheFicha(i); } else {
    ficha.classList.add('troca');
    trocaT = setTimeout(() => {
      preencheFicha(i);
      ficha.classList.remove('troca'); ficha.classList.add('entra');
      requestAnimationFrame(() => requestAnimationFrame(() => ficha.classList.remove('entra')));
    }, 300);
  }
  mensagem();
}
abas.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const n = (pedraAtual + (e.key === 'ArrowRight' ? 1 : -1) + PEDRAS.length) % PEDRAS.length;
  escolhe(n); $$('.aba', abas)[n].focus();
});

// arrastar pra girar, com inércia
const area = $('[data-arrasta]');
let arr = null;
area.addEventListener('pointerdown', (e) => { arr = { x: e.clientX, t: performance.now(), v: 0 }; area.setPointerCapture(e.pointerId); });
area.addEventListener('pointermove', (e) => {
  if (!arr || !api) return;
  const dx = e.clientX - arr.x, agora = performance.now();
  api.empurra(dx * 0.012);
  arr.v = (dx * 0.012) / Math.max(1, agora - arr.t) * 1000;
  arr.x = e.clientX; arr.t = agora;
});
const solta = () => { if (arr && api) api.girar(Math.max(-14, Math.min(14, arr.v))); arr = null; };
area.addEventListener('pointerup', solta); area.addEventListener('pointercancel', solta);

// ── na lupa: a foto real abre a partir da gema 3D e a lupa amplia a pedra de verdade ──
const secLupa = $('#lupa'), foto = $('[data-foto]'), fotoImg = $('[data-foto-img]'), lente = $('[data-lente]'), credito = $('[data-credito]'), fotoNome = $('[data-foto-nome]'), fotoNota = $('[data-foto-nota]');
let fotoLiberada = false, fotoPendente = null, lupaCobre = false, lupaP = 0, lx = 0.5, ly = 0.5, alvoX = 0.5, alvoY = 0.5, mexeu = 0, fotoAtual = -1, tFoto = 0;
function trocaFoto(i) {
  const f = FOTOS[i]; if (!f || i === fotoAtual) return;
  fotoAtual = i;
  const pinta = () => {
    fotoImg.src = asset(f.src); fotoImg.alt = f.alt;
    lente.style.backgroundImage = `url("${asset(f.src)}")`;
    credito.innerHTML = f.credito; fotoNome.textContent = PEDRAS[i].nome; fotoNota.textContent = f.nota;
    foto.style.setProperty('--fx', f.foco[0]); foto.style.setProperty('--fy', f.foco[1]);
    alvoX = f.foco[0]; alvoY = f.foco[1];
  };
  if (!fotoLiberada) { fotoPendente = pinta; return; } // a foto só baixa quando a lupa chega perto (não disputa o LCP)
  if (!foto.dataset.ok || reduz) { pinta(); foto.dataset.ok = 1; return; }
  foto.classList.add('troca'); clearTimeout(tFoto);
  tFoto = setTimeout(() => { pinta(); fotoImg.decode?.().catch(() => {}).finally(() => foto.classList.remove('troca')); }, 320);
}
function lupaRola(y) {
  const r = secLupa.getBoundingClientRect();
  lupaP = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
  const ab = Math.min(1, Math.max(0, (innerHeight - r.top) / innerHeight));
  // abre em círculo a partir de onde a gema estava (direita no computador, cima no celular)
  const e = suave(ab);
  secLupa.style.setProperty('--ab', e.toFixed(4));
  // a foto é uma camada fixa: abre em círculo onde a gema está e, no fim, sobe junto com a seção
  secLupa.classList.toggle('ativa', ab > 0 && r.bottom > 0);
  foto.style.setProperty('--ty', Math.min(0, r.bottom - innerHeight).toFixed(1) + 'px');
  secLupa.classList.toggle('aberta', ab > 0.98 && r.bottom > innerHeight * 0.4);
  // foto cobrindo a tela inteira: o 3D atrás não precisa desenhar
  const cobre = ab >= 1 && r.bottom > innerHeight;
  if (cobre !== lupaCobre) { lupaCobre = cobre; api?.pausa(cobre || document.hidden); }
}
function lupaLaco(dt) {
  if (!secLupa.classList.contains('aberta')) return;
  // sem mexer: a lupa passeia sozinha pela pedra
  if (performance.now() - mexeu > 2600 && !reduz) {
    const t = performance.now() / 1000, f = FOTOS[fotoAtual] || { foco: [0.5, 0.5] };
    alvoX = f.foco[0] + Math.cos(t * 0.5) * 0.12; alvoY = f.foco[1] + Math.sin(t * 0.73) * 0.1;
  }
  const b = rectFoto();
  const z = movel() ? 2.4 : 2.8, L = lente.offsetWidth;
  // a lupa nunca sai da tela (nem entra embaixo do texto no celular)
  const cl = (v, a, c) => Math.min(Math.max(v, a), c);
  const topo = movel() ? innerHeight * 0.42 : 90;
  alvoX = cl(alvoX, (L * 0.55 - b.left) / b.width, (innerWidth - L * 0.6 - b.left) / b.width);
  alvoY = cl(alvoY, (topo + L * 0.5 - b.top) / b.height, (innerHeight - L * 0.6 - b.top) / b.height);
  const k = 1 - Math.exp(-dt * 9);
  lx += (alvoX - lx) * k; ly += (alvoY - ly) * k;
  const px = b.left + lx * b.width, py = b.top + ly * b.height;
  lente.style.transform = `translate(${px - L / 2}px,${py - L / 2}px)`;
  lente.style.backgroundSize = `${b.width * z}px ${b.height * z}px`;
  lente.style.backgroundPosition = `${-(lx * b.width * z - L / 2)}px ${-(ly * b.height * z - L / 2)}px`;
}
// a foto usa object-fit: cover; aqui está o retângulo real do conteúdo na tela
function rectFoto() {
  const e = fotoImg.getBoundingClientRect(), w = fotoImg.naturalWidth || 4, h = fotoImg.naturalHeight || 3;
  const k = Math.max(e.width / w, e.height / h), W = w * k, H = h * k;
  const f = FOTOS[fotoAtual] || { foco: [0.5, 0.5] };
  return { left: e.left + (e.width - W) * f.foco[0], top: e.top + (e.height - H) * f.foco[1], width: W, height: H };
}
const moveLupa = (e) => {
  const b = rectFoto();
  alvoX = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width));
  alvoY = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height));
  mexeu = performance.now();
};
foto.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch' || e.buttons) moveLupa(e); });
const trocaPedra = $('[data-troca-pedra]');
PEDRAS.forEach((p, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', p.cor);
  b.setAttribute('aria-label', 'Ver ' + p.nome); b.innerHTML = '<i aria-hidden="true"></i>';
  b.addEventListener('click', () => escolhe(i)); trocaPedra.appendChild(b);
});
foto.addEventListener('pointerdown', (e) => { moveLupa(e); som.tique(0.05, 2200); });

// ── teste da luz: segurar ──
const segura = $('[data-segura]'), secLuz = $('#luz'), fogo = $('[data-fogo]'), explica = $('[data-explica]');
let segurando = false, h = 0, vibrou = false;
const comeca = (e) => { e.preventDefault?.(); segurando = true; carrega3D(); };
const para = () => { segurando = false; };
segura.addEventListener('pointerdown', comeca);
['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => segura.addEventListener(ev, para));
segura.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) comeca(e); });
segura.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') para(); });
segura.addEventListener('contextmenu', (e) => e.preventDefault());

// ── encomenda ──
const ct = $('#ct'), ctOut = $('[data-ct]'), msg = $('[data-msg]'), zap = $('[data-zap]');
const fmt = (v) => v.toFixed(2).replace('.', ',');
const quilateNorm = () => parseFloat(ct.value) / 1.5;
function mensagem() {
  const peca = $('input[name=peca]:checked').value, v = parseFloat(ct.value);
  ctOut.textContent = fmt(v) + ' ct';
  const t = `Olá! Montei uma peça no FACETA, o conceito da GuDev: ${peca} com ${PEDRAS[pedraAtual].nome} de ${fmt(v)} ct. Quero saber como fica uma experiência assim pro meu negócio.`;
  msg.textContent = t;
  zap.href = `https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;
  if (api) api.alvo({ quilate: quilateNorm() });
}
ct.addEventListener('input', () => { mensagem(); som.tique(0.05, 1800 + parseFloat(ct.value) * 500); });
zap.addEventListener('click', () => { som.sino(988, 0.2, 2.4); som.sino(1318, 0.12, 2.4, 0.12); });
$$('input[name=peca]').forEach((r) => r.addEventListener('change', mensagem));
mensagem();

// ── revelar ao entrar ──
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: 0.2 });
$$('.revela').forEach((e) => io.observe(e));

// ── laço ──
let tAnt = performance.now();
function laco(t) {
  const dt = Math.min(0.05, (t - tAnt) / 1000); tAnt = t;
  // luz: sobe em 1,6 s segurando, desce em 0,9 s
  const hAnt = h;
  h = Math.max(0, Math.min(1, h + (segurando ? dt / 1.6 : -dt / 0.9)));
  if (h !== hAnt) {
    secLuz.style.setProperty('--h', h.toFixed(3));
    segura.style.setProperty('--h', h.toFixed(3));
    fogo.textContent = Math.round(h * 100) + '%';
    segura.classList.toggle('acesa', h > 0.45);
    if (api) api.alvo({ luz: h, raios: h });
    if (h >= 1 && !vibrou) { vibrou = true; explica.classList.add('on'); navigator.vibrate?.(18); const n = PEDRAS[pedraAtual].nota; [1, 1.25, 1.5, 2].forEach((r, k) => som.sino(n * r, 0.14, 3.4, k * 0.07)); }
    if (h < 0.2) vibrou = false;
    som.brilho(h);
  }
  if (progAnat > 0 && progAnat < 1) desenhaRotulos();
  // laser: volume pela velocidade do corte (suavizada)
  const dv = Math.abs(pcAtual - pcLaco) / Math.max(dt, 0.001); pcLaco = pcAtual;
  pcVel += (Math.min(1, dv * 1.6) - pcVel) * (1 - Math.exp(-dt * 10));
  som.laser(pcAtual > 0 && pcAtual < 1 ? pcVel : 0, pcAtual);
  lupaLaco(dt);
  requestAnimationFrame(laco);
}

function inicia() {
  preencheFicha(0); escolhe(0);
  mede(); rola();
  addEventListener('scroll', rola, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { mede(); rola(); }, 120); });
  document.fonts?.ready.then(() => { mede(); rola(); });
  requestAnimationFrame(laco);
  // pausa o 3D quando a aba some
  document.addEventListener('visibilitychange', () => { api?.pausa(document.hidden || lupaCobre); som.pausa(document.hidden); });
  if (poster) { /* captura: congela o cursor no padrão */ }
  window.__faceta = { som, estadoEm, ancoras: () => ancoras, api: () => api, info: () => api?.info() };
}
inicia();
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { carrega3D(); o.disconnect(); } }, { rootMargin: '0px 0px 20% 0px' }).observe($('#luz'));
new IntersectionObserver((es, o) => {
  if (!es[0].isIntersecting) return;
  fotoLiberada = true; o.disconnect();
  if (fotoPendente) { fotoPendente(); foto.dataset.ok = 1; fotoPendente = null; }
  FOTOS.forEach((f) => { const i = new Image(); i.src = asset(f.src); }); // as outras 3 já ficam prontas pra troca
}, { rootMargin: '0px 0px 150% 0px' }).observe(secLupa);
