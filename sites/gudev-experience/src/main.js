// GuDev — Digital Experience 2.0 · código principal (GSAP + rolo curvo em WebGL2)
// O 3D (Three.js) fica em src/cena3d.js e só baixa quando precisa.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { iniciarRolo } from './rolo.js';
import { TRABALHOS } from './trabalhos.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
html.classList.add('js');
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = matchMedia('(pointer: fine)').matches;
const celular = () => innerWidth < 768;
export const asset = (p) => (window.__ASSET && window.__ASSET[p]) || p;
// curvas medidas no design Norro (MotionSites): entra freando, troca acelerando-freando
const OUT = 'cubic-bezier(.2,.8,.2,1)';
gsap.registerEase?.('gdOut', (t) => 1 - Math.pow(1 - t, 3.2));

/* ---------- relógio de São Paulo ---------- */
const fmt = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
const tic = () => { const t = fmt.format(new Date()); $$('[data-relogio]').forEach((e) => (e.textContent = t)); };
tic(); setInterval(tic, 15000);

/* ---------- menu do celular ---------- */
const menu = $('[data-menu]'), mBtn = $('[data-menu-btn]');
let menuAberto = false;
function abreMenu(v) {
  menuAberto = v;
  mBtn.setAttribute('aria-expanded', String(v));
  mBtn.querySelector('.sr').textContent = v ? 'Fechar menu' : 'Abrir menu';
  if (v) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('aberto')); document.body.style.overflow = 'hidden'; setTimeout(() => menu.querySelector('a')?.focus(), 350); }
  else { menu.classList.remove('aberto'); document.body.style.overflow = ''; setTimeout(() => { if (!menuAberto) menu.hidden = true; }, 820); }
}
mBtn.addEventListener('click', () => abreMenu(!menuAberto));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) abreMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuAberto) { abreMenu(false); mBtn.focus(); } });
addEventListener('resize', () => { if (menuAberto && innerWidth > 1100) abreMenu(false); });

/* ---------- topo: sólido depois do herói, some ao descer e volta ao subir ---------- */
const topo = $('#topo');
let ultY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  topo.classList.toggle('solido', y > innerHeight * 0.6);
  topo.classList.toggle('some', y > innerHeight && y > ultY + 4 && !menuAberto);
  if (y < ultY - 4) topo.classList.remove('some');
  ultY = y;
}, { passive: true });

/* ---------- link ativo no menu ---------- */
const navLinks = $$('.nav a');
$$('main section[id]').forEach((s) => {
  ScrollTrigger.create({ trigger: s, start: 'top 45%', end: 'bottom 45%', onToggle: (st) => {
    if (st.isActive) navLinks.forEach((a) => a.classList.toggle('ativo', a.getAttribute('href') === '#' + s.id));
  } });
});

/* ---------- entradas do herói (0,8 s, saída freando, linhas a 0,1 s uma da outra) ---------- */
if (!reduz) {
  const tl = gsap.timeline({ delay: 0.02, defaults: { ease: OUT } });
  tl.from('.heroi-info p', { opacity: 0, y: 10, duration: 0.6, stagger: 0.08, ease: 'power3.out' }, 0.6);
  // herói sai devagar (parallax moderado: 18%)
  gsap.to('.heroi-txt', { yPercent: -18, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.heroi', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('[data-progresso-heroi]', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.heroi', start: 'top top', end: 'bottom top', scrub: true } });
} else {
}

/* ---------- manifesto: as palavras acendem com a rolagem (scrub, volta ao subir) ---------- */
const manif = $('[data-manifesto]');
(function quebra(no) {
  [...no.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((w) => {
        if (!w) return;
        if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(w));
        else { const s = document.createElement('span'); s.className = 'p'; s.textContent = w; frag.appendChild(s); }
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1) quebra(n);
  });
})(manif);
if (!reduz) {
  gsap.to(manif.querySelectorAll('.p'), { opacity: 1, ease: 'none', stagger: 0.1,
    scrollTrigger: { trigger: manif, start: 'top 78%', end: 'bottom 42%', scrub: 0.6 } });
  gsap.from('.fichas > div', { y: 24, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.fichas', start: 'top 85%' } });
}

/* ---------- títulos das seções: máscara de baixo pra cima ---------- */
if (!reduz) {
  $$('.titulo-sec').forEach((t) => {
    gsap.from(t, { clipPath: 'inset(0 0 100% 0)', y: 30, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 85%' } });
  });
}

/* ---------- serviços: índice que abre (um por vez) ---------- */
const servs = $$('[data-serv]');
servs.forEach((li) => {
  const b = li.querySelector('.serv-cab');
  b.addEventListener('click', () => {
    const abrir = !li.classList.contains('aberto');
    servs.forEach((o) => { o.classList.remove('aberto'); o.querySelector('.serv-cab').setAttribute('aria-expanded', 'false'); });
    if (abrir) { li.classList.add('aberto'); b.setAttribute('aria-expanded', 'true'); }
  });
});
servs[0]?.querySelector('.serv-cab').click();
if (!reduz) gsap.from('.serv', { y: 40, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.lista-serv', start: 'top 80%' } });

/* ---------- trabalhos: cartas (celular e sem WebGL) + rolo curvo (computador) ---------- */
const cartas = $('[data-cartas]');
const wa = (t) => 'https://wa.me/5511964650141?text=' + encodeURIComponent(`Oi! Vi o trabalho "${t}" no site da GuDev e quero um site assim.`);
cartas.innerHTML = TRABALHOS.map((t) => `
  <li class="carta"><div>
    <figure><img src="${asset(t.img)}" alt="Tela inicial do site ${t.nome}" width="1280" height="800" loading="lazy" decoding="async"></figure>
    <span class="tipo ui ${t.cliente ? '' : 'conceito'}">${t.cliente ? 'Cliente' : 'Conceito'} · ${t.ramo}</span>
    <h3>${t.nome}</h3><p>${t.desc}</p>
    <a class="quero" href="${wa(t.nome)}" target="_blank" rel="noopener">Quero um site assim <span aria-hidden="true">→</span></a>
  </div></li>`).join('');
if (!reduz && celular()) gsap.from('.carta', { x: 60, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: cartas, start: 'top 85%' } });

const podeRolo = () => innerWidth >= 1024 && fino && !reduz && !!document.createElement('canvas').getContext('webgl2');
if (podeRolo()) {
  html.classList.add('com-rolo');
  iniciarRolo({ gsap, ScrollTrigger, asset, TRABALHOS, wa });
}

/* ---------- tecnologia: medidas de verdade ---------- */
const med = (k, v) => { const e = $(`[data-med="${k}"]`); if (e) e.textContent = v; };
med('dpr', (Math.min(devicePixelRatio || 1, 1.5)).toFixed(2).replace('.', ',') + '×');
addEventListener('load', () => setTimeout(() => {
  const n = performance.getEntriesByType('navigation')[0];
  if (n && n.loadEventEnd > 0) med('load', (n.loadEventEnd / 1000).toFixed(2).replace('.', ',') + ' s');
}, 0));
if (!reduz) gsap.from('.med', { opacity: 0, y: 20, duration: 0.8, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: '.painel', start: 'top 85%' } });

/* ---------- 3D sob demanda ---------- */
const palco = $('[data-palco]');
const estado = $('[data-estado-3d]');
const labAtivar = $('[data-lab-ativar]'), labAviso = $('[data-lab-aviso]');
let api = null, carregando = null;
const temGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
const pouparDados = navigator.connection && navigator.connection.saveData;

function semTresD(msg) {
  html.classList.add('sem-3d');
  $('[data-lab-poster]').style.backgroundImage = `url(${asset(innerWidth / innerHeight < 0.9 ? 'img/poster-mobile.webp' : 'img/poster-desktop.webp')})`;
  $$('.lab [data-acab], .lab [data-malha], .lab [data-auto]').forEach((b) => (b.disabled = true));
  labAviso.hidden = false; labAviso.textContent = msg;
  $('[data-lab-dica]').textContent = 'Imagem renderizada no Blender (Cycles).';
  med('modo', 'pôster');
}

function carregaScript() {
  if (window.GuDev3D) return Promise.resolve(); // arquivo único: o Three.js já veio dentro
  return new Promise((ok, erro) => {
    const s = document.createElement('script');
    s.src = 'js/cena3d.js';
    s.onload = ok; s.onerror = erro; document.head.appendChild(s);
  });
}
async function glb() {
  if (window.__GLB_B64) { const b = atob(window.__GLB_B64); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
  const r = await fetch('modelo/gudev-logo.glb'); return r.arrayBuffer();
}
function carrega3D(motivo) {
  if (carregando) return carregando;
  if (!temGL) { semTresD('Seu navegador não liberou o WebGL. Mostrando a imagem renderizada no Blender.'); return Promise.resolve(); }
  estado.textContent = 'Carregando a peça 3D…';
  const t0 = performance.now();
  carregando = Promise.all([carregaScript(), glb()]).then(([, buf]) => window.GuDev3D.init({
    canvas: palco, buffer: buf, celular: celular(), reduz,
    aoMedir: (f) => med('fps', f), aoTri: (n) => med('tri', n.toLocaleString('pt-BR')),
  })).then((a) => {
    api = a;
    med('modo', motivo);
    const sm = document.querySelector('[data-med="modo"] + small'); if (sm) sm.textContent = `baixou e montou em ${Math.round(performance.now() - t0)} ms`;
    estado.textContent = 'Ao vivo em Three.js — mexa o mouse';
    if (celular()) estado.textContent = 'Ao vivo em Three.js';
    palco.classList.add('pronto');
    $('.heroi').classList.add('vivo');
    ligaRolagem3D();
    return a;
  }).catch((e) => { console.warn('3D indisponível:', e); semTresD('Não deu pra carregar o 3D aqui. Mostrando a imagem renderizada no Blender.'); });
  return carregando;
}

if (!temGL) semTresD('Seu navegador não liberou o WebGL. Mostrando a imagem renderizada no Blender.');
else if (reduz || pouparDados) {
  // movimento reduzido ou economia de dados: fica o pôster; o 3D só com um toque
  html.classList.add('sem-3d');
  $('[data-lab-poster]').style.backgroundImage = `url(${asset(innerWidth / innerHeight < 0.9 ? 'img/poster-mobile.webp' : 'img/poster-desktop.webp')})`;
  labAtivar.hidden = false;
  med('modo', 'pôster (movimento reduzido)');
  labAtivar.addEventListener('click', () => { labAtivar.hidden = true; html.classList.remove('sem-3d'); carrega3D('a pedido'); });
} else {
  const gatilhos = ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel'];
  html.classList.add('espera-3d');
  const vai = (m) => { gatilhos.forEach((g) => removeEventListener(g, porGesto)); carrega3D(m); };
  const porGesto = () => vai('1º gesto');
  gatilhos.forEach((g) => addEventListener(g, porGesto, { passive: true, once: true }));
  // sem carregamento automático: o 3D (574 KB + compilar shaders) só vem com intenção real do usuário,
  // pra não travar a 1ª pintura em celular fraco (Lighthouse mediu TBT de 42 s quando carregava sozinho)
  // chegou no laboratório antes de tudo (link direto): carrega já
  ScrollTrigger.create({ trigger: '.lab', start: 'top bottom', once: true, onEnter: () => vai('no laboratório') });
}

function ligaRolagem3D() {
  // herói: 0 → 1 enquanto ele sai da tela
  ScrollTrigger.create({ trigger: '.heroi', start: 'top top', end: 'bottom top', onUpdate: (s) => api.heroi(s.progress),
    onToggle: (s) => api.modo(s.isActive ? 'heroi' : quemAtivo()) });
  // laboratório: 0 → 1 = peça desmonta e gira
  ScrollTrigger.create({ trigger: '.lab', start: 'top top', end: 'bottom bottom', onUpdate: (s) => api.lab(s.progress),
    onToggle: (s) => { api.modo(s.isActive ? 'lab' : quemAtivo()); palco.classList.toggle('interativo', s.isActive); } });
  // a peça aparece um pouco antes do laboratório prender, e some depois
  ScrollTrigger.create({ trigger: '.lab', start: 'top 85%', end: 'bottom 15%', onToggle: (s) => api.modo(s.isActive ? 'lab' : quemAtivo()) });
  api.modo(quemAtivo());
  ScrollTrigger.refresh();
  posicionaRotulos();
}
function quemAtivo() {
  const h = $('.heroi').getBoundingClientRect(), l = $('.lab').getBoundingClientRect();
  if (h.bottom > 0) return 'heroi';
  if (l.top < innerHeight * 0.85 && l.bottom > innerHeight * 0.15) return 'lab';
  return 'parado';
}

/* laboratório: controles */
$$('[data-acab]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-acab]').forEach((o) => o.setAttribute('aria-checked', String(o === b)));
  api?.acabamento(b.dataset.acab);
  const txt = { cromo: 'cromo polido · rugosidade 0,07', ouro: 'ouro · rugosidade 0,16', grafite: 'grafite · rugosidade 0,32', osso: 'osso fosco · rugosidade 0,38' };
  $('[data-rot="gu"]').innerHTML = '<b>Gu</b> ' + txt[b.dataset.acab];
}));
$('[data-malha]').addEventListener('click', (e) => { const v = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(v)); api?.malha(v); });
$('[data-auto]').addEventListener('click', (e) => { const v = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(v)); api?.auto(v); });
// setas do teclado giram a peça quando o foco está nos controles
$('.lab-ctrl').addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (!e.target.closest('[role=radiogroup]')) api?.girar(e.key === 'ArrowLeft' ? -0.3 : 0.3); } });
$('[role=radiogroup]').addEventListener('keydown', (e) => {
  const bs = $$('[data-acab]'); const i = bs.indexOf(document.activeElement); if (i < 0) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); bs[(i + 1) % bs.length].focus(); bs[(i + 1) % bs.length].click(); }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); bs[(i + bs.length - 1) % bs.length].focus(); bs[(i + bs.length - 1) % bs.length].click(); }
});

function posicionaRotulos() {
  const rots = $$('[data-rot]');
  gsap.ticker.add(() => {
    if (!api) return;
    const p = api.rotulos();
    rots.forEach((r) => {
      const q = p && p[r.dataset.rot];
      if (!q) { r.style.opacity = 0; return; }
      r.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%, -50%)`;
      r.style.opacity = q.a;
    });
  });
}

/* ---------- botões magnéticos (só mouse) ---------- */
if (fino && !reduz) {
  $$('[data-magnetico]').forEach((b) => {
    const xTo = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1,0.45)' });
    const yTo = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1,0.45)' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.28); yTo((e.clientY - r.top - r.height / 2) * 0.35); });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* ---------- contato e rodapé ---------- */
if (!reduz) {
  gsap.to('.contato [data-linha-cta]', { yPercent: 0, y: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out', startAt: { yPercent: 105 }, scrollTrigger: { trigger: '.cont-titulo', start: 'top 80%' } });
  gsap.from('.cont-acoes', { opacity: 0, y: 20, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.cont-acoes', start: 'top 90%' } });
  gsap.fromTo('.rod-marca em', { '--enche': '0%' }, { '--enche': '100%', ease: 'none', scrollTrigger: { trigger: '.rod-marca', start: 'top bottom', end: 'bottom 70%', scrub: true } });
} else {
  gsap.set('.contato [data-linha-cta]', { clearProps: 'all' });
}
$('[data-topo]').addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' }); $('.marca').focus(); });

addEventListener('load', () => ScrollTrigger.refresh());
// fonte que troca e acordeão que abre mudam as alturas: recalcula as posições da rolagem
document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
$('.lista-serv').addEventListener('transitionend', (e) => { if (e.propertyName === 'grid-template-rows') ScrollTrigger.refresh(); });
