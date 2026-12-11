// CURVA: entrada. Monta a cena, os 3 WOWs e a interface.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Lenis from 'lenis';
import { criaGraos } from './graos.js';
import { montaTorra } from './torra.js';
import { montaMoedor } from './moedor.js';
import { montaProva } from './prova.js';
import { montaPedido } from './pedido.js';
import { criaSom } from './som.js';
import creditos from '../img-orig/creditos.json';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

const html = document.documentElement;
const embed = /[?&]embed\b/.test(location.search);
const dentro = window.parent !== window;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
const celular = matchMedia('(max-width: 760px)').matches || !fino;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
if (embed) html.classList.add('embed');

// ---------- rolagem macia só no computador ----------
let lenis = null;
if (fino && !reduzido && !embed && !dentro) {
  lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
function rolaPara(alvo) {
  const el = typeof alvo === 'string' ? $(alvo) : alvo;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
  else el.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth' });
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); if (id.length < 2) return;
  e.preventDefault(); fechaMenu(); rolaPara(id);
  history.replaceState(null, '', id === '#inicio' ? location.pathname + location.search : id);
}));

// ---------- som ----------
const som = criaSom();
const btnSom = $('.som');
btnSom.addEventListener('click', () => {
  som.liga(!som.ligado);
  btnSom.setAttribute('aria-pressed', String(som.ligado));
  btnSom.setAttribute('aria-label', som.ligado ? 'Desligar o som da torra' : 'Ligar o som da torra');
  if (som.ligado) som.estalo();
});

// ---------- cena 3D ----------
const canvas = $('#graos');
const graos = criaGraos(canvas, { celular, reduzido });
if (graos) {
  graos.canvas = canvas;
  if (embed) { graos.desenhaUmaVez(); } else graos.acorda();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) graos.acorda(); });
} else {
  html.classList.add('sem-webgl');
}

// ---------- os 3 WOWs ----------
montaTorra({ secao: $('#torra'), graos, reduzido, embed, som });
const pedido = montaPedido({ secao: $('#pedido'), reduzido, aoMoagem: i => moedor.vaiPara(i) });
const moedor = montaMoedor({ secao: $('#moagem'), reduzido, som, aoMudar: i => pedido.escolhe('moagem', i) });
const prova = montaProva({ secao: $('#lotes'), reduzido, som });
$('[data-escolher]').addEventListener('click', () => pedido.escolhe('lote', prova.lote));

// ---------- topo: some descendo, volta subindo; cor pela seção embaixo ----------
const topo = $('#topo');
let yAnt = scrollY;
const temaEscuro = ['#moagem', '#perguntas', '.rodape'];
function atualizaTopo() {
  const y = scrollY;
  if (!$('.menu-cel').classList.contains('is-aberto')) topo.classList.toggle('is-oculto', y > yAnt && y > 300);
  yAnt = y;
  // qual seção está atrás do topo?
  const alvo = document.elementsFromPoint(innerWidth / 2, 30).find(el => el.matches('section, footer'));
  let escuro = alvo && temaEscuro.some(s => alvo.matches(s));
  if (!alvo || alvo.id === 'inicio' || alvo.id === 'torra') escuro = document.body.classList.contains('no-escuro');
  topo.style.color = escuro ? 'var(--papel)' : 'var(--tinta)';
}
addEventListener('scroll', atualizaTopo, { passive: true });
atualizaTopo();
// a torra troca a cor do texto no meio da rolagem: o topo acompanha
new MutationObserver(atualizaTopo).observe(document.body, { attributes: true, attributeFilter: ['class'] });

// ---------- menu do celular (círculo que abre do botão) ----------
const hamb = $('.hamb'), menuCel = $('#menu-cel');
function fechaMenu() {
  if (!menuCel.classList.contains('is-aberto')) return;
  menuCel.classList.remove('is-aberto'); hamb.setAttribute('aria-expanded', 'false'); hamb.setAttribute('aria-label', 'Abrir menu');
  topo.style.removeProperty('--x'); document.body.style.overflow = '';
}
hamb.addEventListener('click', () => {
  const abre = !menuCel.classList.contains('is-aberto');
  if (!abre) { fechaMenu(); hamb.focus(); return; }
  menuCel.classList.add('is-aberto'); hamb.setAttribute('aria-expanded', 'true'); hamb.setAttribute('aria-label', 'Fechar menu');
  topo.style.color = 'var(--papel)'; document.body.style.overflow = 'hidden';
  if (!reduzido) gsap.fromTo($$('a', menuCel), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.6, ease: 'power3.out', delay: 0.15 });
  $('a', menuCel).focus();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && menuCel.classList.contains('is-aberto')) { fechaMenu(); hamb.focus(); } });

// ---------- cursor com rótulo e botões magnéticos (só ponteiro fino) ----------
if (fino && !reduzido) {
  const cur = $('.cursor'), rot = $('span', cur);
  const xTo = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' }), yTo = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', e => { cur.style.opacity = 1; xTo(e.clientX); yTo(e.clientY); }, { passive: true });
  $$('[data-cursor]').forEach(el => {
    el.addEventListener('pointerenter', () => { rot.textContent = el.dataset.cursor; cur.classList.add('is-rotulo'); });
    el.addEventListener('pointerleave', () => cur.classList.remove('is-rotulo'));
  });
  // na xícara a colher é o cursor
  $$('[data-cursor-oculto]').forEach(el => {
    el.addEventListener('pointerenter', () => cur.style.visibility = 'hidden');
    el.addEventListener('pointerleave', () => cur.style.visibility = '');
  });
  $$('[data-magnet]').forEach(el => {
    const inn = $('.btn__in', el);
    const mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1,0.4)' }), my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1,0.4)' });
    const ix = inn && gsap.quickTo(inn, 'x', { duration: 0.5, ease: 'elastic.out(1,0.4)' }), iy = inn && gsap.quickTo(inn, 'y', { duration: 0.5, ease: 'elastic.out(1,0.4)' });
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      mx(dx * 0.25); my(dy * 0.35); if (inn) { ix(dx * 0.12); iy(dy * 0.15); }
    });
    el.addEventListener('pointerleave', () => { mx(0); my(0); if (inn) { ix(0); iy(0); } });
  });
} else {
  const dica = $('[data-dica-mouse]'); if (dica) dica.textContent = 'Role pra torrar';
}

// ---------- abertura (um momento só, abaixo de 2 s) ----------
const palavra = $('.hero__palavra');
if (!embed) {
  const split = new SplitText(palavra, { type: 'chars', charsClass: 'ch' });
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  if (reduzido) {
    tl.from('.hero', { opacity: 0, duration: 0.3 });
  } else {
    tl.from(split.chars, { yPercent: 105, duration: 1.1, stagger: 0.07 })
      .fromTo('.hero__curva path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.0, ease: 'power2.inOut' }, 0.35)
      .from('.hero__base > *', { y: 24, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.55)
      .from(canvas, { opacity: 0, duration: 1.2, ease: 'power1.out' }, 0.2);
  }
}

// ---------- fotos das origens: máscara que abre + foto que assenta ----------
$$('[data-origem] .foto').forEach((f, i) => {
  if (embed) return;
  const img = $('img', f);
  if (reduzido) { gsap.set(f, { clipPath: 'inset(0 0 0% 0 round 18px)' }); gsap.set(img, { scale: 1 }); return; }
  gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 85%', once: true } })
    .to(f, { clipPath: 'inset(0 0 0% 0 round 18px)', duration: 1.1, ease: 'power3.inOut', delay: i * 0.12 })
    .to(img, { scale: 1, duration: 1.6, ease: 'power3.out' }, '<');
});

// ---------- dúvidas: abre com altura animada ----------
$$('.duvidas details').forEach(d => {
  const s = $('summary', d), r = $('.resp', d);
  s.addEventListener('click', e => {
    if (reduzido) return;
    e.preventDefault();
    if (d.open) gsap.to(r, { height: 0, duration: 0.35, ease: 'power2.inOut', onComplete: () => { d.open = false; r.style.height = ''; } });
    else { d.open = true; gsap.fromTo(r, { height: 0 }, { height: 'auto', duration: 0.45, ease: 'power3.out' }); }
  });
});

// ---------- botão flutuante (celular): some no topo, no moedor, na prova e no pedido ----------
const flutua = $('.flutua');
const escondeEm = ['#inicio', '#torra', '#moagem .maquina', '#lotes .mesa', '#pedido'].map(s => $(s));
const vis = new Map();
const io = new IntersectionObserver(es => {
  es.forEach(e => vis.set(e.target, e.isIntersecting));
  flutua.classList.toggle('is-vis', ![...vis.values()].some(Boolean));
}, { threshold: 0.12 });
escondeEm.forEach(el => el && io.observe(el));

// ---------- créditos das fotos ----------
$('[data-creditos]').textContent = 'Fotos ilustrativas do Wikimedia Commons: ' + creditos.map(c => `${c.titulo.replace(/^File:/, '').replace(/\.\w+$/, '')}, por ${c.autor} (${c.licenca})`).join('; ') + '. Fotos recortadas e comprimidas. Luz da cena 3D: HDRI "studio" do Poly Haven (CC0).';

// recalcula depois das fontes (a altura dos títulos muda)
document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
window.__curva = { graos, gsap, ScrollTrigger, moedor, prova, pedido };
