/* 911 · Edições 2.0 — estudo de design GuDev (12/12/2026)
 * Topo em tela dividida (ref. Black Badge, Dribbble) com os tempos do MotionSites "Car Configurator"
 * e a costura com rótulo + arrasto 0,35x do MotionSites "Lookbook"; portal no número 911; túnel de fotos;
 * cartas holográficas (React Bits TiltedCard reescrito); ficha com odômetro (CountUp, kit GuDev);
 * minijogo de largada; trigo em WebGL só no primeiro plano; fecho que desmonta (React Bits FallingText
 * reescrito, Matter.js MIT). Método de máscara, curvas e Lenis do Profitize "Rastro". Tudo escrito do zero. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const REDUZ = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINO = matchMedia('(hover: hover) and (pointer: fine)').matches;
const TOQUE = matchMedia('(hover: none)').matches;
const root = document.documentElement;
const mob = () => innerWidth <= 900;
const visivel = (el, cb, margem = '0px') => new IntersectionObserver(([e]) => cb(e.isIntersecting), { threshold: 0, rootMargin: margem }).observe(el);

/* ---------------- DADOS · TROQUE AQUI ---------------- */
const WHATS = '5511964650141';
const MSG = 'Oi! Vi o estudo "911 · Edições" da GuDev e quero um site assim pro meu negócio.';
const ED = [
  { img: 'img/e1-perfil.webp', titulo: 'GT3 RS', sub: 'Perfil · Branco', k1: 'Feito para', k2: 'o tempo de volta',
    txt: 'Perfil limpo, asa em pescoço de cisne e pinças amarelas. O GT3 RS é o 911 da geração 992 pensado para a pista, com placa para a rua.',
    fundo: '#dde4ee', tinta: '#161a21', pos: '50% 40%', mpos: '50% 46%', cor: 'Branco' },
  { img: 'img/e2-farol.webp', titulo: '992', sub: 'Farol · Estúdio', k1: 'Quatro pontos', k2: 'de luz',
    txt: 'O farol redondo está no 911 desde 1963. Dentro dele, a geração 992 desenha a assinatura de quatro pontos em LED.',
    fundo: '#3f1a0b', tinta: '#f3ece3', pos: '50% 74%', mpos: '40% 70%', cor: 'Areia' },
  { img: 'img/e3-tabaco.webp', titulo: 'Tabaco', sub: 'Coupé · Couro caramelo', k1: 'Bronze por fora,', k2: 'caramelo por dentro',
    txt: 'Pintura bronze, bancos concha em couro caramelo e o teto descendo numa linha só até o motor, atrás.',
    fundo: '#2e1d13', tinta: '#f3ece3', pos: '50% 66%', mpos: '42% 62%', cor: 'Bronze' },
  { img: 'img/e4-frente.webp', titulo: 'GT3', sub: 'De frente · Estúdio', k1: 'Dois faróis,', k2: 'uma silhueta',
    txt: 'Capô com duas entradas de ar, faróis redondos e o para-choque rente ao chão. De frente, ninguém confunde um 911.',
    fundo: '#24161a', tinta: '#f3ece3', pos: '50% 64%', mpos: '50% 62%', cor: 'Bronze' },
];
const TUNEL = [
  ['img/close-13.webp', 'Frente baixa'], ['img/giro-00.webp', 'Três quartos, frente'], ['img/e1-perfil.webp', 'GT3 RS · branco'],
  ['img/close-14.webp', 'Ombro traseiro'], ['img/giro-04.webp', 'Asa em pescoço de cisne'], ['img/giro-03.webp', 'De lado'],
  ['img/close-16.webp', 'Lanterna inteira'], ['img/e3-tabaco.webp', 'Tabaco'], ['img/giro-06.webp', 'Traseira'],
  ['img/close-15.webp', 'Difusor'], ['img/giro-01.webp', 'Frente baixa'], ['img/trigo.webp', 'Na estrada'],
  ['img/giro-08.webp', 'Três quartos'], ['img/e2-farol.webp', 'Farol'], ['img/giro-02.webp', 'Três quartos'],
  ['img/giro-07.webp', 'Perfil, trás'], ['img/e4-frente.webp', 'GT3 de frente'], ['img/giro-05.webp', 'Quase de trás'], ['img/giro-09.webp', 'Volta completa'],
];
const zap = `https://wa.me/${WHATS}?text=${encodeURIComponent(MSG)}`;
$('#linkZap').href = zap;

/* ---------------- carregamento de imagens ---------------- */
const cache = {};
const carregar = src => cache[src] || (cache[src] = new Promise(res => {
  const im = new Image(); im.decoding = 'async';
  im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => res(im));
  im.onerror = () => res(null); im.src = src;
}));

/* ---------------- LOADER: a faixa da lanterna enche com o carregamento real ---------------- */
const essenciais = [ED[0].img, 'img/giro-03.webp'];
const resto = [...new Set([...ED.slice(1).map(e => e.img), ...TUNEL.map(t => t[0])])].filter(s => !essenciais.includes(s));
let feitos = 0; const total = essenciais.length + resto.length;
[...essenciais, ...resto].forEach(s => carregar(s).then(() => feitos++));
const fontes = document.fonts ? document.fonts.ready : Promise.resolve();

function rodarLoader() {
  return new Promise(fim => {
    if (REDUZ) { root.classList.add('sem-loader'); fim(); return; }
    const ld = $('#loader'), faixa = $('#loader .faixa'), pct = $('#pct');
    const t0 = performance.now(); let mostrado = 0, prontoFontes = false;
    fontes.then(() => prontoFontes = true);
    const passo = now => {
      const real = (prontoFontes ? .15 : 0) + .85 * (feitos / total);
      const tempo = (now - t0) / 1000;
      const alvo = tempo > 6.5 ? 1 : Math.min(real, tempo / 1.3);
      mostrado += (alvo - mostrado) * (1 - Math.exp(-1 / 60 / .12));
      if (alvo >= 1 && mostrado > .995) mostrado = 1;
      faixa.style.setProperty('--p', mostrado.toFixed(4));
      pct.textContent = String(Math.round(mostrado * 100)).padStart(3, '0');
      if (mostrado < 1) return requestAnimationFrame(passo);
      faixa.classList.add('acesa');
      setTimeout(() => { ld.classList.add('saiu'); fim(); setTimeout(() => ld.remove(), 1300); }, 420);
    };
    requestAnimationFrame(passo);
  });
}

/* ---------------- Lenis + ScrollTrigger (lerp .09, como no Rastro) ---------------- */
gsap.registerPlugin(ScrollTrigger);
history.scrollRestoration = 'manual';
let lenis = null;
if (!REDUZ && window.Lenis) {
  lenis = new Lenis({ lerp: .09, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const irPara = alvo => { const el = typeof alvo === 'string' ? $(alvo) : alvo; if (!el) return; lenis ? lenis.scrollTo(el, { duration: 1.4 }) : el.scrollIntoView({ behavior: REDUZ ? 'auto' : 'smooth' }); };
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const h = a.getAttribute('href'); if (h.length < 2) return;
  e.preventDefault(); fecharMenu(); irPara(h);
}));
/* progresso de uma seção presa (0 no topo, 1 no fim) */
const progresso = (sec, cb) => ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: s => cb(s.progress), onRefresh: s => cb(s.progress) });

/* ---------------- texto em letras / palavras (preserva <em>) ---------------- */
function letras(el, texto) {
  el.innerHTML = '';
  const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = texto; el.appendChild(sr);
  const cs = [];
  for (const ch of texto) {
    const w = document.createElement('span'); w.className = 'mi'; w.setAttribute('aria-hidden', 'true');
    const c = document.createElement('span'); c.className = 'c'; c.textContent = ch === ' ' ? '\u00a0' : ch;
    w.appendChild(c); el.appendChild(w); cs.push(c);
  }
  return cs;
}
function palavras(el) {
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  const partes = [];
  [...el.childNodes].forEach(n => {
    const em = n.nodeType === 1 && n.tagName === 'EM';
    (n.textContent || '').split(/\s+/).filter(Boolean).forEach(p => partes.push({ p, em }));
  });
  el.textContent = '';
  partes.forEach(({ p, em }, i) => {
    const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
    const s = document.createElement(em ? 'em' : 'span'); s.textContent = p; s.style.transitionDelay = (i * .06) + 's';
    w.appendChild(s); el.appendChild(w); if (i < partes.length - 1) el.appendChild(document.createTextNode(' '));
  });
}
$$('[data-palavras]').forEach(palavras);

/* =====================================================================
 * GIRO DO CELULAR: o site mexe quando o celular inclina
 * ===================================================================== */
const giro = { x: 0, y: 0, ativo: false };
{ let b0 = null;
  const ouvir = () => addEventListener('deviceorientation', e => {
    if (e.gamma == null || e.beta == null) return;
    if (b0 === null) b0 = e.beta;
    b0 += (e.beta - b0) * .004; /* volta devagar pro jeito que a pessoa segura */
    giro.x = clamp(e.gamma / 28, -1, 1); giro.y = clamp((e.beta - b0) / 28, -1, 1); giro.ativo = true;
  });
  const chip = $('#gyroChip');
  const DOE = window.DeviceOrientationEvent;
  if (TOQUE && DOE && typeof DOE.requestPermission === 'function') {
    chip.classList.add('on');
    chip.addEventListener('click', () => DOE.requestPermission().then(r => { if (r === 'granted') { ouvir(); chip.classList.remove('on'); } else chip.textContent = 'Giro bloqueado no aparelho'; }).catch(() => chip.classList.remove('on')));
  } else if (TOQUE && DOE) ouvir();
}

/* =====================================================================
 * 01 · EDIÇÕES — tela dividida, troca com cortina medida (MotionSites)
 * ===================================================================== */
const palco = $('#palco');
const WIPE = [[0, 0], [.03, .03], [.086, .26], [.157, .53], [.229, .68], [.3, .77], [.371, .85], [.443, .895], [.57, .945], [.72, .975], [1, 1]];
const easeWipe = t => { for (let i = 1; i < WIPE.length; i++) if (t <= WIPE[i][0]) { const [a, va] = WIPE[i - 1], [b, vb] = WIPE[i]; return va + (vb - va) * (t - a) / (b - a); } return 1; };
let atual = 0, tlTroca = null;

/* 3.0: as 4 camadas nascem prontas (decodificadas) e só trocam de ordem: nada é criado na hora do toque */
const camadas = ED.map((e, i) => {
  const c = document.createElement('div'); c.className = 'camada'; c.style.visibility = i ? 'hidden' : 'visible';
  const px = document.createElement('div'); px.className = 'px'; px.style.cssText = 'position:absolute;inset:-3%;will-change:transform';
  const im = document.createElement('img'); im.src = e.img; im.alt = `${e.titulo}, ${e.sub.toLowerCase()}`; im.decoding = 'async';
  if (i) im.setAttribute('aria-hidden', 'true');
  im.style.setProperty('--pos', mob() ? e.mpos : e.pos);
  const veu = document.createElement('div'); veu.className = 'escurece';
  px.appendChild(im); c.append(px, veu);
  palco.insertBefore(c, palco.querySelector('.titulo'));
  return c;
});
const pxs = camadas.map(c => c.querySelector('.px'));
addEventListener('resize', () => camadas.forEach((c, i) => c.querySelector('img').style.setProperty('--pos', mob() ? ED[i].mpos : ED[i].pos)));
let zTopo = 1;
function aplicarCores(i) {
  root.style.setProperty('--tinta', ED[i].tinta);
  palco.classList.toggle('escuro', ED[i].tinta !== ED[0].tinta);
  palco.style.setProperty('--fundo', ED[i].fundo);
}
let camAtual = camadas[0]; aplicarCores(0);
Promise.all(camadas.map(c => { const im = c.querySelector('img'); return im.decode ? im.decode().catch(() => {}) : 0; }));
let charsTitulo = letras($('#tituloEd'), ED[0].titulo);
$('#subEd').textContent = ED[0].sub;
$('#kick1').textContent = ED[0].k1; $('#kick2').textContent = ED[0].k2; $('#textoEd').textContent = ED[0].txt;

const lista = $('#listaIndice');
ED.forEach((e, i) => {
  const b = document.createElement('button'); b.className = 'item'; b.dataset.alvo = '';
  b.innerHTML = `<img src="${e.img}" alt="" style="object-position:${e.mpos}"><span><b>${String(i + 1).padStart(2, '0')} · ${e.titulo}</b><span>${e.sub}</span></span>`;
  b.addEventListener('click', () => { fecharIndice(); trocar(i); });
  lista.appendChild(b);
});
const minis = ED.map((e, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.alvo = ''; b.setAttribute('aria-label', `Edição ${i + 1}: ${e.titulo}`);
  b.innerHTML = `<img src="${e.img}" alt="" style="object-position:${e.mpos}"><small>0${i + 1}</small>`;
  b.addEventListener('click', () => trocar(i)); $('#minis').appendChild(b); return b;
});
function marcarIndice() { $$('#listaIndice .item').forEach((b, i) => b.setAttribute('aria-current', i === atual)); minis.forEach((b, i) => b.setAttribute('aria-current', String(i === atual))); }
marcarIndice();

const costura = $('#costura');
function trocar(prox, dir) {
  prox = (prox + ED.length) % ED.length;
  /* toque no meio de uma troca: a anterior termina na hora e a nova começa já (antes ficava numa fila) */
  if (tlTroca && tlTroca.isActive()) tlTroca.progress(1);
  if (prox === atual) { gsap.to(camAtual, { x: 0, rotate: 0, duration: .6, ease: 'expo.out' }); return; }
  if (dir === undefined) dir = prox > atual ? 1 : -1;
  const antiga = camAtual, nova = camadas[prox], W = palco.clientWidth;
  const img = pxs[prox], imgVelha = antiga.querySelector('.px'), veuVelho = antiga.querySelector('.escurece');
  const de = dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
  const slide = (mob() ? .14 : .26) * W * dir;
  nova.style.zIndex = ++zTopo; nova.style.visibility = 'visible'; nova.querySelector('img').removeAttribute('aria-hidden');
  antiga.querySelector('img').setAttribute('aria-hidden', 'true');
  aplicarCores(prox);
  const D = REDUZ ? .01 : 1;
  const tl = tlTroca = gsap.timeline({ onComplete: () => {
    gsap.set(antiga, { visibility: 'hidden', x: 0, rotate: 0, clipPath: 'none' }); gsap.set(imgVelha, { x: 0, scale: 1 }); gsap.set(veuVelho, { opacity: 0 });
  } });
  tl.fromTo(nova, { clipPath: de, x: 0, rotate: 0 }, { clipPath: 'inset(0 0 0 0)', duration: .95 * D, ease: easeWipe }, 0)
    .fromTo(img, { x: slide, scale: 1.05 }, { x: 0, scale: 1, duration: 1.25 * D, ease: 'power3.out' }, 0)
    .to(imgVelha, { x: -slide * .22, scale: 1.03, duration: .95 * D, ease: easeWipe }, 0)
    .fromTo(veuVelho, { opacity: 0 }, { opacity: .5, duration: .95 * D, ease: easeWipe }, 0)
    .fromTo('#brilho', { xPercent: dir > 0 ? 70 : -70 }, { xPercent: dir > 0 ? -70 : 70, duration: .9 * D, ease: 'power2.inOut' }, 0);
  /* costura com rótulo correndo junto da cortina (Lookbook, MotionSites) */
  const rot = costura.querySelector('span');
  rot.textContent = `${String(prox + 1).padStart(2, '0')} — ${ED[prox].titulo.toUpperCase()}`;
  rot.style.left = dir > 0 ? '10px' : 'auto'; rot.style.right = dir > 0 ? 'auto' : '10px';
  tl.fromTo(costura, { left: dir > 0 ? W : 0, opacity: 1 }, { left: dir > 0 ? 0 : W, duration: .95 * D, ease: easeWipe }, 0)
    .to(costura, { opacity: 0, duration: .2 }, .8 * D);
  /* textos: saem em 0,2 s e os novos entram enquanto a cortina ainda corre */
  tl.to(charsTitulo, { yPercent: -130, duration: .2 * D, ease: 'power3.in', stagger: .012 }, 0)
    .to('#subEd', { yPercent: -130, duration: .2 * D, ease: 'power3.in' }, 0)
    .add(() => {
      charsTitulo = letras($('#tituloEd'), ED[prox].titulo);
      $('#subEd').textContent = ED[prox].sub;
      gsap.fromTo(charsTitulo, { yPercent: 130 }, { yPercent: 0, duration: .75 * D, ease: 'expo.out', stagger: .028 });
      gsap.fromTo('#subEd', { yPercent: 130 }, { yPercent: 0, duration: .7 * D, ease: 'expo.out', delay: .06 });
    }, .22 * D);
  const linhas = ['#kick1', '#kick2', '#textoEd'];
  tl.to(linhas, { yPercent: -110, opacity: 0, duration: .2 * D, ease: 'power3.in', stagger: .02 }, 0)
    .to('.kicker', { '--k': 0, duration: .2 * D, ease: 'power3.in' }, 0)
    .add(() => {
      $('#kick1').textContent = ED[prox].k1; $('#kick2').textContent = ED[prox].k2; $('#textoEd').textContent = ED[prox].txt;
      gsap.fromTo(linhas, { yPercent: 120, opacity: 1 }, { yPercent: 0, duration: .7 * D, ease: 'expo.out', stagger: .05 });
      gsap.to('.kicker', { '--k': 1, duration: .7 * D, ease: 'expo.out', delay: .08 });
    }, .26 * D);
  atual = prox; camAtual = nova;
  $('#rodaNum').style.transform = `translateY(${-prox * 1.2}em)`;
  $('#barraEd').style.transform = `translateX(${prox * 100}%)`;
  $('#contadorSr').textContent = `Edição ${prox + 1} de ${ED.length}`;
  marcarIndice();
}
$('#prox').addEventListener('click', () => trocar(atual + 1, 1));
$('#ant').addEventListener('click', () => trocar(atual - 1, -1));
/* arrastar: o carro segue a 0,35x com leve giro; passou de 70 px, troca (números do Lookbook) */
{ let x0 = null, y0 = 0, dx = 0, horizontal = null;
  palco.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; if (tlTroca && tlTroca.isActive()) tlTroca.progress(1); x0 = e.clientX; y0 = e.clientY; dx = 0; horizontal = null; });
  addEventListener('pointermove', e => {
    if (x0 === null) return;
    dx = e.clientX - x0; const dy = e.clientY - y0;
    if (horizontal === null && Math.hypot(dx, dy) > 6) horizontal = Math.abs(dx) > Math.abs(dy);
    if (horizontal) gsap.set(camAtual, { x: dx * .35, rotate: dx * .004 });
  }, { passive: true });
  const soltar = () => {
    if (x0 === null) return; x0 = null;
    if (horizontal && Math.abs(dx) > 70) dx < 0 ? trocar(atual + 1, 1) : trocar(atual - 1, -1);
    else gsap.to(camAtual, { x: 0, rotate: 0, duration: .7, ease: 'expo.out' });
  };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
}
/* parallax: mouse no computador, inclinação no celular */
if (!REDUZ) {
  const alvo = { x: 0, y: 0 }, cur = { x: 0, y: 0 }, tituloEl = $('.titulo', palco);
  if (FINO) {
    palco.addEventListener('pointermove', e => { const r = palco.getBoundingClientRect(); alvo.x = (e.clientX - r.left) / r.width - .5; alvo.y = (e.clientY - r.top) / r.height - .5; });
    palco.addEventListener('pointerleave', () => { alvo.x = alvo.y = 0; });
  }
  gsap.ticker.add((t, dtms) => {
    if (scrollY > innerHeight * 1.2) return;
    if (giro.ativo) { alvo.x = giro.x * .5; alvo.y = giro.y * .5; }
    const k = 1 - Math.exp(-(dtms / 1000) / .35);
    cur.x += (alvo.x - cur.x) * k; cur.y += (alvo.y - cur.y) * k;
    if (Math.abs(alvo.x - cur.x) + Math.abs(alvo.y - cur.y) < .0005) return;
    const tr = `${(-cur.x * 22).toFixed(2)}px ${(-cur.y * 14).toFixed(2)}px`; pxs.forEach(p => { p.style.translate = tr; });
    tituloEl.style.translate = `${(cur.x * 10).toFixed(2)}px ${(cur.y * 6).toFixed(2)}px`;
  });
}

/* índice + menu */
const indice = $('#indice'), veu = $('#veu'), menu = $('#menu');
function abrirIndice() { indice.classList.add('aberto'); veu.classList.add('on'); indice.setAttribute('aria-hidden', 'false'); lenis && lenis.stop(); setTimeout(() => $('#listaIndice .item').focus(), 300); }
function fecharIndice() { if (!indice.classList.contains('aberto')) return; indice.classList.remove('aberto'); veu.classList.remove('on'); indice.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); }
$('#abaIndice').addEventListener('click', abrirIndice);
$('#fechaIndice').addEventListener('click', fecharIndice);
veu.addEventListener('click', fecharIndice);
function abrirMenu() { menu.classList.add('aberto'); menu.setAttribute('aria-hidden', 'false'); $('#abreMenu').setAttribute('aria-expanded', 'true'); lenis && lenis.stop(); setTimeout(() => $('#fechaMenu').focus(), 200); }
function fecharMenu() { if (!menu.classList.contains('aberto')) return; menu.classList.remove('aberto'); menu.setAttribute('aria-hidden', 'true'); $('#abreMenu').setAttribute('aria-expanded', 'false'); lenis && lenis.start(); }
$('#abreMenu').addEventListener('click', abrirMenu);
$('#fechaMenu').addEventListener('click', fecharMenu);

{ const nav = $('#nav'), faixa = $('.nav-faixa'); let ult = 0;
  const upd = y => {
    const fora = y > innerHeight * .8;
    nav.classList.toggle('rolou', fora); faixa.classList.toggle('on', fora);
    nav.classList.toggle('mostra', fora && y < ult);
    nav.querySelector('.nav-esq').style.color = fora ? 'var(--osso)' : '';
    nav.querySelector('.nav-dir').style.color = fora ? 'var(--osso)' : '';
    ult = y;
  };
  lenis ? lenis.on('scroll', e => upd(e.scroll)) : addEventListener('scroll', () => upd(scrollY), { passive: true });
}

/* teclado */
addEventListener('keydown', e => {
  if (e.key === 'Escape') { fecharMenu(); fecharIndice(); return; }
  if (menu.classList.contains('aberto') || indice.classList.contains('aberto')) return;
  if (/input|textarea/i.test(document.activeElement.tagName)) return;
  if (scrollY < innerHeight * .6) {
    if (e.key === 'ArrowRight') trocar(atual + 1, 1);
    if (e.key === 'ArrowLeft') trocar(atual - 1, -1);
  }
});

/* =====================================================================
 * 02 · PORTAL — o carro mora dentro do "911"; a rolagem atravessa o número
 * ===================================================================== */
{ const sec = $('#portal'), cv = $('#portalCv'), ctx = cv.getContext('2d'), foto = $('#portalFoto');
  const sombra = $('#portalSombra'), topo = $('#portalTopo'), dica = $('#portalDica'), pTxt = $('#portalP');
  const frase = $('#portalFrase');
  /* palavras que acendem (ScrollReveal do React Bits, refeito): as marcadas ganham cor */
  const ws = [];
  { const partes = [];
    [...frase.childNodes].forEach(n => (n.textContent || '').split(/\s+/).filter(Boolean).forEach(p => partes.push({ p, c: n.nodeType === 1 ? n.dataset.c : '' })));
    frase.setAttribute('aria-label', frase.textContent.replace(/\s+/g, ' ').trim()); frase.textContent = '';
    partes.forEach(({ p, c }, i) => { const s = document.createElement('span'); s.className = 'w' + (c ? ' ' + c : ''); s.setAttribute('aria-hidden', 'true'); s.textContent = p; frase.appendChild(s); ws.push(s); if (i < partes.length - 1) frase.appendChild(document.createTextNode(' ')); });
  }
  let W = 0, H = 0, dpr = 1, fs = 100, base = 0, px = 0, py = 0, prog = 0, pronto = false;
  const fonte = s => `900 ${s}px Archivo, system-ui, sans-serif`;
  const layout = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if ('fontStretch' in ctx) ctx.fontStretch = 'expanded';
    ctx.font = fonte(100);
    const m = ctx.measureText('911'), larg = m.width, alto = m.actualBoundingBoxAscent || 72;
    fs = Math.min(100 * W * (W < 700 ? .94 : .84) / larg, 100 * H * .56 / alto);
    ctx.font = fonte(fs);
    const capH = alto * fs / 100;
    base = H / 2 + capH / 2 + H * .02;
    /* ponto de mergulho: o meio da haste do último "1", achado nos pixels */
    const off = document.createElement('canvas'); off.width = Math.ceil(W); off.height = Math.ceil(H);
    const o = off.getContext('2d'); if ('fontStretch' in o) o.fontStretch = 'expanded';
    o.font = fonte(fs); o.textAlign = 'center'; o.fillStyle = '#000'; o.fillText('911', W / 2, base);
    const total = o.measureText('911').width, x1 = W / 2 - total / 2 + o.measureText('91').width, x2 = x1 + o.measureText('1').width;
    const yLinha = Math.round(base - capH * .42);
    const dados = o.getImageData(0, yLinha, off.width, 1).data;
    let melhor = [0, 0], ini = -1;
    for (let x = Math.floor(x1); x <= Math.ceil(x2) + 1; x++) {
      const cheio = x < off.width && dados[x * 4 + 3] > 128;
      if (cheio && ini < 0) ini = x;
      if (!cheio && ini >= 0) { if (x - ini > melhor[1] - melhor[0]) melhor = [ini, x]; ini = -1; }
    }
    px = melhor[1] > melhor[0] ? (melhor[0] + melhor[1]) / 2 : (x1 + x2) / 2; py = yLinha;
    pronto = true; desenhar(prog);
  };
  const desenhar = p => {
    if (!pronto) return;
    const e = REDUZ ? (p > .5 ? 1 : 0) : smooth(.06, .55, p);
    const s = Math.exp(Math.log(110) * e * e);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0d0806'; ctx.fillRect(0, 0, W, H);
    ctx.translate(px, py); ctx.scale(s, s); ctx.translate(-px, -py);
    ctx.font = fonte(fs); ctx.textAlign = 'center';
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillText('911', W / 2, base);
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineWidth = 1.2 / s; ctx.strokeStyle = `rgba(212,39,28,${.85 * (1 - e)})`; ctx.strokeText('911', W / 2, base);
    cv.style.opacity = 1 - smooth(.5, .57, p);
    foto.style.transform = `scale(${(1.3 - .3 * e).toFixed(4)}) translateX(${((1 - e) * -2).toFixed(2)}%)`;
    sombra.style.opacity = smooth(.56, .68, p);
    topo.style.opacity = 1 - smooth(.18, .32, p);
    dica.style.opacity = 1 - smooth(.02, .08, p);
    const acesas = smooth(.6, .9, p) * ws.length;
    ws.forEach((w, i) => w.classList.toggle('on', i < acesas));
    pTxt.classList.toggle('on', p > .86);
    frase.parentNode.style.opacity = smooth(.5, .6, p);
  };
  fontes.then(layout); addEventListener('resize', () => { if (pronto) layout(); });
  progresso(sec, p => { prog = p; desenhar(p); });
}

/* =====================================================================
 * 03 · TÚNEL DE FOTOS — a rolagem voa por dentro do ensaio
 * ===================================================================== */
{ const sec = $('#tunel'), fixo = $('#tunelFixo'), voo = $('#voo'), flash = $('#tunelFlash'), velEl = $('#tunelVel');
  const frases = $$('.tunel-frase', sec);
  let semente = 7; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const N = 40, SP = 470, LONGE = 4400;
  const cartas = [];
  for (let i = 0; i < N; i++) {
    const [src, leg] = TUNEL[(i * 7) % TUNEL.length];
    const fig = document.createElement('figure');
    const im = document.createElement('img'); im.src = src; im.alt = ''; im.decoding = 'async'; im.loading = 'eager';
    const cap = document.createElement('figcaption'); cap.textContent = `${String(i % 19 + 1).padStart(2, '0')} · ${leg}`;
    fig.append(im, cap); voo.appendChild(fig);
    const ang = i * 2.39996 + rnd() * .5, raio = .5 + rnd() * .35;
    cartas.push({ fig, src, z0: -i * SP - 200, ang, raio, w: 0, h: 0, x: 0, y: 0 });
  }
  const medir = () => {
    const W = fixo.clientWidth, H = fixo.clientHeight, m = W < 700;
    cartas.forEach(c => carregar(c.src).then(im => {
      const ar = im ? im.width / im.height : 1.6;
      c.w = (ar > 1 ? (m ? .66 : .32) : (m ? .4 : .17)) * W; c.h = c.w / ar;
      c.x = Math.cos(c.ang) * c.raio * W * (m ? .42 : .5) - c.w / 2;
      c.y = Math.sin(c.ang) * c.raio * H * .42 - c.h / 2;
      c.fig.style.width = c.w + 'px'; c.fig.style.height = c.h + 'px';
    }));
  };
  medir(); addEventListener('resize', medir);
  let p = 0, ps = 0, vis = false, ult = 0, vel = 0;
  progresso(sec, v => p = v);
  const alvoO = { x: 0, y: 0 }, o = { x: 0, y: 0 };
  if (FINO) sec.addEventListener('pointermove', e => { alvoO.x = e.clientX / innerWidth - .5; alvoO.y = e.clientY / innerHeight - .5; });
  visivel(sec, v => { vis = v; if (v) { ult = performance.now(); requestAnimationFrame(quadro); } });
  const quadro = now => {
    if (!vis) return;
    requestAnimationFrame(quadro);
    const dt = Math.min(.05, (now - ult) / 1000); ult = now;
    const antes = ps;
    ps += (p - ps) * (REDUZ ? 1 : 1 - Math.exp(-dt / .12));
    vel += ((Math.abs(ps - antes) / Math.max(dt, 1e-3)) - vel) * .1;
    if (giro.ativo) { alvoO.x = giro.x * .5; alvoO.y = giro.y * .5; }
    o.x += (alvoO.x - o.x) * .06; o.y += (alvoO.y - o.y) * .06;
    fixo.style.perspectiveOrigin = `${50 + o.x * 30}% ${50 + o.y * 24}%`;
    const cz = ps * (N * SP + 400);
    voo.style.transform = `rotateZ(${(ps * 24 - 6).toFixed(2)}deg)`;
    cartas.forEach(c => {
      const z = c.z0 + cz;
      if (z > 860 || z < -LONGE) { if (c.on) { c.fig.style.visibility = 'hidden'; c.on = false; } return; }
      if (!c.on) { c.fig.style.visibility = 'visible'; c.on = true; }
      const a = smooth(-LONGE, -LONGE + 1200, z) * (1 - smooth(560, 820, z));
      c.fig.style.opacity = a.toFixed(3);
      c.fig.style.transform = `translate3d(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px,${z.toFixed(1)}px)`;
    });
    frases.forEach((f, i) => {
      const c = .17 + i * .3, d = Math.abs(ps - c);
      const a = 1 - smooth(.06, .13, d);
      f.style.opacity = a.toFixed(3);
      f.style.transform = `translate(-50%,-50%) scale(${(.82 + (ps - c + .13) * 1.3).toFixed(3)})`;
      f.style.filter = `blur(${((1 - a) * 8).toFixed(1)}px)`;
    });
    velEl.textContent = Math.min(299, Math.round(vel * 900));
    flash.style.opacity = smooth(.93, 1, ps).toFixed(3);
  };
}

/* =====================================================================
 * 04 · COLEÇÃO — cartas holográficas (TiltedCard do React Bits, reescrito com folha)
 * ===================================================================== */
{ const bar = $('#baralho');
  const cartas = ED.map((e, i) => {
    const b = document.createElement('button'); b.className = 'holo'; b.type = 'button'; b.dataset.alvo = '';
    b.setAttribute('aria-label', `Carta ${i + 1} de 4: ${e.titulo}, ${e.sub}. Toque pra virar.`);
    b.innerHTML = `<span class="corpo">
      <span class="face frente"><img src="${e.img}" alt="" style="object-position:${e.mpos}"><span class="folha"></span><span class="reflexo"></span>
        <span class="num">${String(i + 1).padStart(2, '0')} / 04</span><span class="marca-holo"></span>
        <span class="selo"><span><b>${e.titulo}</b><span>${e.sub}</span></span><span>911</span></span></span>
      <span class="face verso"><span><span class="mono" style="color:var(--lanterna)">Edição ${String(i + 1).padStart(2, '0')}</span>
        <h3 style="margin-top:12px">${e.k1} <em>${e.k2}</em></h3></span><p>${e.txt}</p>
        <dl><dt>Cor</dt><dd>${e.cor}</dd><dt>Vista</dt><dd>${e.sub.split(' · ')[0]}</dd><dt>Folha</dt><dd>Holográfica</dd></dl></span>
    </span>`;
    bar.appendChild(b);
    const st = { el: b, rx: 0, ry: 0, mx: 50, my: 50, br: 0, arx: 0, ary: 0, amx: 50, amy: 50, abr: 0, dentro: false, vira: 0, i };
    if (FINO) {
      b.addEventListener('pointermove', ev => { const r = b.getBoundingClientRect(); const u = (ev.clientX - r.left) / r.width, v = (ev.clientY - r.top) / r.height; st.ary = (u - .5) * 26; st.arx = -(v - .5) * 22; st.amx = u * 100; st.amy = v * 100; st.abr = 1; st.dentro = true; });
      b.addEventListener('pointerleave', () => { st.arx = st.ary = 0; st.amx = st.amy = 50; st.abr = 0; st.dentro = false; });
    }
    b.addEventListener('click', () => { st.vira = st.vira ? 0 : 180; gsap.to(b, { '--vira': st.vira + 'deg', duration: .9, ease: 'expo.out' }); $('#colDica').textContent = st.vira ? 'Toque de novo pra desvirar' : 'Toque numa carta pra virar'; });
    return st;
  });
  if (!mob()) cartas.forEach((c, i) => { c.el.style.translate = `0 ${Math.abs(i - 1.5) * 18}px`; c.el.style.rotate = `${(i - 1.5) * 3}deg`; });
  gsap.from(cartas.map(c => c.el), { yPercent: 40, opacity: 0, rotateX: -30, duration: 1.3, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: bar, start: 'top 85%' } });
  gsap.from('#colTit', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#colecao', start: 'top 70%' } });
  let vis = false, t0 = performance.now();
  visivel(bar, v => { vis = v; if (v) requestAnimationFrame(loop); }, '100px');
  const loop = now => {
    if (!vis) return;
    requestAnimationFrame(loop);
    const t = (now - t0) / 1000;
    cartas.forEach(c => {
      if (!c.dentro) {
        if (giro.ativo) { c.ary = giro.x * 22; c.arx = -giro.y * 18; c.amx = 50 + giro.x * 50; c.amy = 50 + giro.y * 50; c.abr = Math.min(1, Math.hypot(giro.x, giro.y) * 1.6); }
        else if (!FINO && !REDUZ) { const f = t * .9 + c.i * 1.3; c.ary = Math.sin(f) * 12; c.arx = Math.cos(f * .8) * 8; c.amx = 50 + Math.sin(f) * 45; c.amy = 50 + Math.cos(f * .8) * 40; c.abr = .6; }
      }
      const k = REDUZ ? 1 : .12;
      c.rx += (c.arx - c.rx) * k; c.ry += (c.ary - c.ry) * k; c.mx += (c.amx - c.mx) * k; c.my += (c.amy - c.my) * k; c.br += (c.abr - c.br) * k;
      const s = c.el.style;
      s.setProperty('--rx', c.rx.toFixed(2) + 'deg'); s.setProperty('--ry', c.ry.toFixed(2) + 'deg');
      s.setProperty('--mx', c.mx.toFixed(1) + '%'); s.setProperty('--my', c.my.toFixed(1) + '%'); s.setProperty('--brilho', c.br.toFixed(3));
    });
  };
}

/* =====================================================================
 * 03 · ESTÚDIO 3D — 911 de verdade em WebGL2 (motor do AUREON), 360 com arrasto, giro do celular e troca de cor
 * ===================================================================== */
{ const sec = $('#estudio'), cv = $('#estCv');
  /* cores de fábrica da Porsche (o tom na tela é aproximado) */
  const CORES = [
    ['Giz', '#c9c3b7', .08], ['Vermelho Guards', '#a8121a', .05], ['Amarelo Racing', '#efbf0a', .05], ['Azul Gentian', '#1f325f', .6],
    ['Verde Python', '#5d9832', .1], ['Prata GT', '#a7abaf', .78], ['Preto', '#0c0c0d', 0],
  ];
  const PINCAS = [['Amarelas', '#d5a21c'], ['Vermelhas', '#b3121b'], ['Pretas', '#141414'], ['Prata', '#9da2a8']];
  const cores = $('#estCores'), pincas = $('#estPincas');
  const graus = $('#estGraus'), dica = $('#estDica'), carrega = $('#estCarrega');
  const est = Estudio911(cv, {
    carro: window.__CARRO911 || 'modelo/carro911.bin', hdri: 'modelo/estudio-hdri.jpg', hdriClaro: 'modelo/estudio-claro.jpg', sombra: 'modelo/sombra.png', giro,
    texturas: { lanternaCor: 'modelo/lanterna-cor.webp', lanternaLuz: 'modelo/lanterna-luz.jpg', pneuNormal: 'modelo/pneu-normal.jpg', emblema: 'modelo/emblema.webp' },
    tema: 'claro',
    deslocaY: asp => asp > 1.25 ? .04 : .05,
    folga: asp => asp < 1.1 ? 1.02 : 1.38,
    aoCarregar: () => carrega.classList.add('foi'),
    aoFalhar: msg => {
      console.warn('Estúdio 3D:', msg); sec.classList.add('sem3d'); carrega.classList.add('foi');
      cv.hidden = true; $('#estReserva').hidden = false;
      $('.est-txt', sec).textContent = 'Neste navegador o 3D não abriu, então fica a foto de estúdio. Num celular ou computador recente, o 911 aparece em 3D pra girar e pintar.';
    },
    aoGirar: g => { const t = String(Math.round(g) % 360).padStart(3, '0') + '°'; if (graus.textContent !== t) graus.textContent = t; },
  });
  const marcar = (box, i) => [...box.children].forEach((b, k) => b.setAttribute('aria-checked', String(k === i)));
  CORES.forEach(([nome, hex, metal], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.alvo = '';
    b.setAttribute('aria-label', nome); b.title = nome; b.style.setProperty('--c', hex);
    b.addEventListener('click', () => { if (b.getAttribute('aria-checked') === 'true') return; marcar(cores, i); $('#estCorVal').textContent = nome; est.cor && est.cor(hex, metal); });
    cores.appendChild(b);
  });
  PINCAS.forEach(([nome, hex], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.alvo = '';
    b.setAttribute('aria-label', 'Pinças ' + nome.toLowerCase()); b.title = nome; b.style.setProperty('--c', hex);
    b.addEventListener('click', () => { marcar(pincas, i); $('#estPincaVal').textContent = nome; est.pinca && est.pinca(hex); });
    pincas.appendChild(b);
  });
  marcar(cores, 0); marcar(pincas, 0);
  /* estúdio claro (ciclorama de configurador) ou noite */
  sec.classList.add('claro');
  const temas = $$('#estTemas button');
  temas.forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.tema; temas.forEach(x => x.setAttribute('aria-checked', String(x === b)));
    sec.classList.toggle('claro', t === 'claro'); $('#estTemaVal').textContent = b.textContent.trim(); est.tema && est.tema(t);
  }));
  est.corImediata && est.corImediata(CORES[0][1], CORES[0][2]); est.pinca && est.pinca(PINCAS[0][1]);
  const angs = $$('#estAngulos button');
  angs.forEach(b => b.addEventListener('click', () => {
    if (b.hasAttribute('data-volta')) est.girar && est.girar(360);
    else est.angulo && est.angulo(b.dataset.ang);
    angs.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));
  cv.addEventListener('pointerdown', () => { dica.classList.add('foi'); angs.forEach(x => x.setAttribute('aria-pressed', 'false')); }, { once: false });
  visivel(sec, v => est.visivel && est.visivel(v), '200px');
  /* entrada de cinema: a moldura abre e o carro chega girando junto da rolagem */
  if (!REDUZ) {
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'top top', scrub: true,
      onUpdate: s => { const e = 1 - s.progress; $('#estPalco').style.setProperty('--ci', (e * 9).toFixed(2) + '%'); $('#estPalco').style.setProperty('--cr', (e * 28).toFixed(1) + 'px'); est.rolagem && est.rolagem(-e * 70); } });
    gsap.from('#estudio .est-ui > *', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: sec, start: 'top 55%' } });
  }
}

/* =====================================================================
 * 05 · GALERIA — grade editorial assimétrica + tela cheia com transição
 * ===================================================================== */
{ const GAL = [
    ['img/close-13.webp', 'Frente baixa, três quartos', 'Frente', '50% 50%'],
    ['img/e3-tabaco.webp', 'Couro caramelo', 'Tabaco', '50% 62%'],
    ['img/close-14.webp', 'O ombro traseiro', 'Lateral', '50% 50%'],
    ['img/giro-04.webp', 'Asa em pescoço de cisne', 'Traseira', '50% 55%'],
    ['img/close-16.webp', 'Lanterna inteira', 'Traseira', '50% 50%'],
    ['img/e2-farol.webp', 'O farol de 1963, em LED', 'Estúdio', '50% 70%'],
    ['img/giro-08.webp', 'Três quartos, de frente', 'Estúdio', '50% 55%'],
    ['img/close-15.webp', 'Lanterna e difusor', 'Traseira', '50% 50%'],
  ];
  const grade = $('#galGrade'), visor = $('#visor'), palcoV = $('#visorPalco'), fita = $('#visorFita');
  const itens = GAL.map(([src, leg, tag, op], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = `gal-item g${i + 1}`; b.dataset.alvo = '';
    b.setAttribute('aria-label', `Abrir em tela cheia: ${leg}`);
    b.innerHTML = `<span class="q"><img src="${src}" alt="" loading="lazy" decoding="async" style="--op:${op}"></span><span class="cap-g"><b>${String(i + 1).padStart(2, '0')} · ${leg}</b><i>${tag}</i></span>`;
    b.addEventListener('click', () => abrir(i));
    grade.appendChild(b);
    const t = document.createElement('button'); t.type = 'button'; t.tabIndex = -1; t.innerHTML = `<img src="${src}" alt="">`;
    t.addEventListener('click', () => ir(i)); fita.appendChild(t);
    return b;
  });
  /* revelação: a foto abre de baixo pra cima e o recheio desliza (parallax) */
  if (!REDUZ) itens.forEach(b => {
    const q = b.querySelector('.q'), im = q.querySelector('img');
    gsap.fromTo(q, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 88%' } });
    gsap.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.gal-cab > *', { y: 36, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '#galeria', start: 'top 70%' } });

  let atualG = 0, aberto = false, tlG = null, slideAtual = null;
  const slide = i => {
    const d = document.createElement('div'); d.className = 'visor-slide';
    d.innerHTML = `<img class="borrao" src="${GAL[i][0]}" alt=""><img class="foto" src="${GAL[i][0]}" alt="${GAL[i][1]}" draggable="false">`;
    palcoV.appendChild(d); return d;
  };
  const legenda = i => {
    $('#visorNum').textContent = `${String(i + 1).padStart(2, '0')} / ${String(GAL.length).padStart(2, '0')}`;
    $('#visorLeg').innerHTML = `<span>${GAL[i][1]}</span>`;
    [...fita.children].forEach((t, k) => t.setAttribute('aria-current', String(k === i)));
    if (!REDUZ) gsap.fromTo('#visorLeg span', { yPercent: 110 }, { yPercent: 0, duration: .8, ease: 'expo.out' });
  };
  const insetDe = el => { const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    return `inset(${Math.max(r.top, 0)}px ${Math.max(W - r.right, 0)}px ${Math.max(H - r.bottom, 0)}px ${Math.max(r.left, 0)}px)`; };
  let ultimoFoco = null;
  function abrir(i) {
    if (aberto) return; aberto = true; atualG = i; ultimoFoco = document.activeElement;
    palcoV.innerHTML = ''; slideAtual = slide(i); legenda(i);
    visor.classList.add('aberto'); visor.setAttribute('aria-hidden', 'false'); lenis && lenis.stop();
    const q = itens[i].querySelector('.q');
    gsap.fromTo(visor, { clipPath: insetDe(q) }, { clipPath: 'inset(0px 0px 0px 0px)', duration: REDUZ ? .01 : .9, ease: 'expo.inOut' });
    gsap.fromTo(slideAtual.querySelector('.foto'), { scale: 1.12 }, { scale: 1, duration: REDUZ ? .01 : 1.2, ease: 'expo.out' });
    gsap.fromTo(['.visor-topo', '.visor-pe', '.visor-fita'], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .7, ease: 'expo.out', delay: REDUZ ? 0 : .45, stagger: .06 });
    setTimeout(() => $('#visorFechar').focus(), 50);
  }
  function fechar() {
    if (!aberto) return; aberto = false;
    const q = itens[atualG].querySelector('.q'), r = q.getBoundingClientRect(), naTela = r.bottom > 0 && r.top < innerHeight;
    const fim = () => { visor.classList.remove('aberto'); visor.setAttribute('aria-hidden', 'true'); palcoV.innerHTML = ''; lenis && lenis.start(); ultimoFoco && ultimoFoco.focus && ultimoFoco.focus({ preventScroll: true }); };
    if (REDUZ) return fim();
    gsap.to(visor, naTela ? { clipPath: insetDe(q), duration: .8, ease: 'expo.inOut', onComplete: fim } : { clipPath: 'inset(50% 0% 50% 0%)', duration: .6, ease: 'expo.in', onComplete: fim });
  }
  function ir(i, dir) {
    if (!aberto) return; i = (i + GAL.length) % GAL.length; if (i === atualG) return;
    if (tlG && tlG.isActive()) tlG.progress(1);
    if (dir === undefined) dir = i > atualG ? 1 : -1;
    const velho = slideAtual, novo = slide(i); slideAtual = novo; atualG = i; legenda(i);
    const D = REDUZ ? .01 : 1;
    tlG = gsap.timeline({ onComplete: () => velho.remove() })
      .fromTo(novo, { clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: .85 * D, ease: easeWipe }, 0)
      .fromTo(novo.querySelector('.foto'), { xPercent: 14 * dir, scale: 1.06 }, { xPercent: 0, scale: 1, duration: 1.1 * D, ease: 'power3.out' }, 0)
      .to(velho.querySelector('.foto'), { xPercent: -8 * dir, opacity: .35, duration: .85 * D, ease: easeWipe }, 0);
  }
  $('#visorFechar').addEventListener('click', fechar);
  $('#visorProx').addEventListener('click', () => ir(atualG + 1, 1));
  $('#visorAnt').addEventListener('click', () => ir(atualG - 1, -1));
  addEventListener('keydown', e => {
    if (!aberto) return;
    if (e.key === 'Escape') fechar(); else if (e.key === 'ArrowRight') ir(atualG + 1, 1); else if (e.key === 'ArrowLeft') ir(atualG - 1, -1);
    else if (e.key === 'Tab') { const f = $$('#visor button:not([tabindex="-1"])'); const k = f.indexOf(document.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  }, true);
  /* arrastar pro lado passa a foto (a foto acompanha a 0,35x, como no topo) */
  { let x0 = null, dx = 0;
    palcoV.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; });
    palcoV.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; slideAtual && gsap.set(slideAtual.querySelector('.foto'), { x: dx * .35 }); });
    const solta = () => { if (x0 === null) return; x0 = null; const f = slideAtual && slideAtual.querySelector('.foto');
      if (Math.abs(dx) > 60) { f && gsap.set(f, { x: 0 }); dx < 0 ? ir(atualG + 1, 1) : ir(atualG - 1, -1); }
      else f && gsap.to(f, { x: 0, duration: .6, ease: 'expo.out' }); };
    palcoV.addEventListener('pointerup', solta); palcoV.addEventListener('pointercancel', solta);
  }
}

/* =====================================================================
 * 07 · FICHA — os 5 números do RS como apresentação presa à rolagem
 * ===================================================================== */
{ const STATS = [
    { rot: 'Potência', v: 525, un: 'cv', esc: 600, marcas: [0, 100, 200, 300, 400, 500, 600], leg: 'Aspirado, sem turbo. Os 525 cv chegam a 8.500 rpm.' },
    { rot: 'Giro máximo', v: 9000, un: 'rpm', esc: 10000, marcas: [0, 2, 4, 6, 8, 10].map(x => x * 1000), rotulo: x => x / 1000, verm: 8500, leg: 'Seis cilindros contrapostos que só cortam aos 9.000 giros.' },
    { rot: '0 a 100 km/h', v: 3.2, un: 's', dec: 1, esc: 100, marcas: [0, 20, 40, 60, 80, 100], tempo: true, leg: 'O ponteiro chega a 100 km/h enquanto o relógio marca 3,2 s.' },
    { rot: 'Velocidade máxima', v: 296, un: 'km/h', esc: 320, marcas: [0, 80, 160, 240, 320], leg: 'Com a asa no lugar e a pressão lá em cima, ele para nos 296.' },
    { rot: 'Pressão aerodinâmica', v: 860, un: 'kg', esc: 1000, marcas: [0, 250, 500, 750, 1000], leg: 'A força que a asa e o assoalho fazem pra baixo a 285 km/h.' },
  ];
  const N = STATS.length, nav = $('#fichaNav'), dial = $('#fichaDial'), num = $('#fichaNum'), un = $('#fichaUn'), rot = $('#fichaRot'), leg = $('#fichaLeg'), prog = $('#fichaProg');
  const fmt = (x, d) => x.toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  const botoes = STATS.map((s, i) => {
    const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.dataset.alvo = '';
    b.innerHTML = `<small>0${i + 1}</small><span>${s.rot}</span><em>${fmt(s.v, s.dec)} ${s.un}</em><i></i>`;
    b.addEventListener('click', () => { const tr = $('#fichaTrilho'), y = tr.getBoundingClientRect().top + scrollY + (tr.offsetHeight - innerHeight) * ((i + .62) / N);
      lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: REDUZ ? 'auto' : 'smooth' }); });
    li.appendChild(b); nav.appendChild(li); return b;
  });
  /* mostrador: arco de 270° com marcas da escala de cada número (a escala é só régua, não é dado) */
  const C = 200, R = 168, A0 = 135, A1 = 405;
  const pt = (f, r) => { const a = (A0 + (A1 - A0) * f) * Math.PI / 180; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
  const arco = (f0, f1, r) => { const [x0, y0] = pt(f0, r), [x1, y1] = pt(f1, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${(f1 - f0) * 270 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const COMPR = 2 * Math.PI * R * .75;
  function desenhaDial(s) {
    let h = `<path d="${arco(0, 1, R)}" fill="none" stroke="rgba(239,233,225,.12)" stroke-width="1.5"/>`;
    if (s.verm) h += `<path d="${arco(s.verm / s.esc, 1, R - 7)}" fill="none" stroke="#d4271c" stroke-width="6"/>`;
    for (let k = 0; k <= 40; k++) { const f = k / 40, gr = k % 8 === 0, [x0, y0] = pt(f, R - (gr ? 16 : 9)), [x1, y1] = pt(f, R - 2);
      h += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="rgba(239,233,225,${gr ? .55 : .2})" stroke-width="${gr ? 1.6 : 1}"/>`; }
    s.marcas.forEach(m => { const [x, y] = pt(m / s.esc, R - 34); h += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" fill="#9a8b7f" font-family="JB Mono, monospace" font-size="11">${s.rotulo ? s.rotulo(m) : m}</text>`; });
    h += `<path id="fichaArco" d="${arco(0, 1, R + 14)}" fill="none" stroke="#efe9e1" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="${COMPR + 30} ${COMPR + 30}" stroke-dashoffset="${COMPR + 30}"/>`;
    h += `<g id="fichaPont"><line x1="${C + R - 46}" y1="${C}" x2="${C + R + 6}" y2="${C}" stroke="#d4271c" stroke-width="4" stroke-linecap="round"/></g>`;
    dial.innerHTML = h;
  }
  let passoAtual = -1, mostrado = -1;
  function mostra(i, t) {
    const s = STATS[i];
    if (i !== passoAtual) {
      const dir = i > passoAtual ? 1 : -1; passoAtual = i; desenhaDial(s);
      un.textContent = s.un; rot.textContent = s.rot; leg.textContent = s.leg;
      botoes.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
      if (!REDUZ) { gsap.fromTo(num, { yPercent: 105 * dir }, { yPercent: 0, duration: .7, ease: 'expo.out' });
        gsap.fromTo([rot, leg], { opacity: 0, y: 12 * dir }, { opacity: 1, y: 0, duration: .7, ease: 'expo.out', stagger: .05 }); }
      mostrado = -1;
    }
    const e = REDUZ ? 1 : 1 - Math.pow(1 - clamp(t / .55, 0, 1), 3);
    const val = s.v * e; const txt = fmt(val, s.dec);
    if (txt !== mostrado) { num.textContent = txt; mostrado = txt; }
    const f = s.tempo ? e : (s.v / s.esc) * e;
    const arcoEl = $('#fichaArco'); if (arcoEl) arcoEl.setAttribute('stroke-dashoffset', ((COMPR + 30) * (1 - f * 1.0) + 0).toFixed(1));
    const pont = $('#fichaPont'); if (pont) pont.setAttribute('transform', `rotate(${(A0 + 270 * f).toFixed(2)} ${C} ${C})`);
  }
  ScrollTrigger.create({ trigger: '#fichaTrilho', start: 'top top', end: 'bottom bottom',
    onUpdate: sc => {
      const p = sc.progress * N, i = Math.min(N - 1, Math.floor(p)), t = p - i;
      mostra(i, i === N - 1 ? Math.min(1, t * 1.6) : t);
      prog.style.transform = `scaleX(${sc.progress.toFixed(4)})`;
      botoes.forEach((b, k) => b.style.setProperty('--p', clamp(p - k, 0, 1).toFixed(3)));
    } });
  mostra(0, REDUZ ? 1 : 0);
  gsap.from('#ficha .ficha-cab > *', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '#ficha', start: 'top 70%' } });
}
$$('#tabela [data-count]').forEach(el => GD.counter(el));
GD.inView($('#tabela'), d => { if (d) $('#tabela').classList.add('on'); }, { threshold: .2 });

GD.marquee($('.faixa-vel'), { vel: 46 });

/* =====================================================================
 * 06 · LARGADA — luzes, reação, troca na luz azul, 0 a 100
 * ===================================================================== */
{ const btn = $('#jBtn'), aviso = $('#jAviso'), velEl = $('#jVel'), marchaEl = $('#jMarcha'), rpmEl = $('#jRpm');
  const agulha = $('#jAgulha'), ledsEl = $('#leds'), luzes = $$('#semaforo span'), carro = $('#pistaCarro');
  const res = $('#jRes'), riscos = $('#riscos'), sec = $('#largada');
  const RPM_MAX = 9000, JANELA = [8500, 8950];
  $('#jZona').style.cssText = `left:${JANELA[0] / RPM_MAX * 100}%;width:${(JANELA[1] - JANELA[0]) / RPM_MAX * 100}%`;
  for (let i = 0; i < 15; i++) ledsEl.appendChild(document.createElement('i'));
  const leds = [...ledsEl.children];
  for (let i = 0; i < 18; i++) { const r = document.createElement('i'); r.style.top = (8 + Math.random() * 84) + '%'; r.style.width = (60 + Math.random() * 180) + 'px'; r.dataset.x = Math.random(); riscos.appendChild(r); }
  const rs = [...riscos.children];
  /* câmbio de 3 marchas calibrado: trocas a ~8.750 rpm dão 3,2 s, o número de fábrica */
  const K = [0, 163.6, 100, 72], A = [0, 52.4, 34.3, 24.2];
  const torque = r => r > 8000 ? 1 - (r - 8000) / 1000 * .55 : clamp(.6 + .4 * (r - 3500) / 4000, .6, 1);
  let estado = 'pronto', timers = [], tApagou = 0, reac = 0, v = 0, g = 0, rpm = 0, tSim = 0, troca = 0, corte = false, trocas = [], ultimo = 0, raf = 0;
  let recorde = null; try { recorde = parseFloat(localStorage.getItem('gudev-911-largada')) || null; } catch (e) {}
  const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');
  const mostrarRecorde = () => { $('#jRecorde').textContent = recorde ? `Recorde: ${fmt(recorde)} s` : 'Recorde: —'; };
  mostrarRecorde();
  const limpar = () => { timers.forEach(clearTimeout); timers = []; };
  const rotulo = (t, cls = '') => { btn.textContent = t; btn.className = 'btn-jogo ' + cls; };
  const dizer = (t, cls = '') => { aviso.textContent = t; aviso.className = 'aviso ' + cls; };
  const pintarPainel = () => {
    velEl.textContent = Math.floor(v);
    marchaEl.textContent = g ? g : 'N';
    rpmEl.textContent = Math.round(rpm / 10) * 10 + ' rpm';
    agulha.style.left = clamp(rpm / RPM_MAX, 0, 1) * 100 + '%';
    const na = g && g < 3 && rpm >= JANELA[0] && rpm <= JANELA[1];
    ledsEl.classList.toggle('troca', !!na && Math.floor(performance.now() / 70) % 2 === 0);
    ledsEl.classList.toggle('corte', corte);
    leds.forEach((el, i) => { el.className = rpm >= 6000 + i * (2400 / 14) ? (i < 5 ? 'g' : i < 10 ? 'y' : 'r') : ''; });
  };
  const zerar = () => { limpar(); cancelAnimationFrame(raf); v = 0; g = 0; rpm = 0; tSim = 0; troca = 0; corte = false; trocas = []; luzes.forEach(l => l.classList.remove('on')); riscos.style.opacity = 0; carro.style.transform = ''; pintarPainel(); };
  const comecar = () => {
    zerar(); res.classList.remove('on'); res.setAttribute('aria-hidden', 'true');
    estado = 'luzes'; rotulo('Espere as luzes…', 'espera'); dizer('Não toque antes de apagarem.');
    g = 1; rpm = 3200;
    luzes.forEach((l, i) => timers.push(setTimeout(() => { l.classList.add('on'); rpm = 3200 + i * 500; pintarPainel(); }, 700 * (i + 1))));
    timers.push(setTimeout(() => { luzes.forEach(l => l.classList.remove('on')); estado = 'vai'; tApagou = performance.now(); rotulo('VAI!', 'vai'); dizer('Agora!', 'bom'); }, 700 * 5 + 600 + Math.random() * 1600));
    const vibra = () => { if (estado !== 'luzes' && estado !== 'vai') return; rpm = 5600 + Math.random() * 500; pintarPainel(); carro.style.transform = `translate(-50%, ${(Math.random() - .5) * 1.4}px)`; timers.push(setTimeout(vibra, 60)); };
    timers.push(setTimeout(vibra, 700 * 5));
  };
  const largar = () => {
    reac = performance.now() - tApagou;
    estado = 'corrida'; rotulo('Trocar marcha', ''); dizer(`Reação: ${Math.round(reac)} ms`, reac < 250 ? 'bom' : '');
    ultimo = performance.now(); raf = requestAnimationFrame(passo);
  };
  let filaTroca = false, noCorte = 0;
  const trocar = () => {
    if (g >= 3) return;
    if (troca > 0) { filaTroca = true; return; }
    const r = rpm, cortou = corte;
    trocas.push(cortou ? 'Corte' : Math.round(r / 10) * 10);
    if (cortou || r > JANELA[1]) dizer('Tarde: bateu no corte.', 'mal');
    else if (r >= JANELA[0]) dizer('Troca perfeita.', 'bom');
    else dizer(`Cedo demais: ${Math.round(r).toLocaleString('pt-BR')} rpm.`, 'mal');
    g++; troca = .08; corte = false;
    if (g === 3) rotulo('Segura até 100!', 'espera');
    gsap.fromTo(carro, { rotate: -.6 }, { rotate: 0, duration: .35, ease: 'power2.out' });
  };
  const passo = now => {
    if (estado !== 'corrida') return;
    raf = requestAnimationFrame(passo);
    const dt = Math.min(.05, (now - ultimo) / 1000); ultimo = now;
    const SUB = 1 / 240; let rest = dt;
    while (rest > 1e-6 && v < 100) {
      const h = Math.min(SUB, rest); rest -= h; tSim += h;
      if (troca > 0) { troca -= h; if (troca <= 0 && filaTroca) { filaTroca = false; trocar(); } }
      else {
        const rr = v * K[g];
        let a = A[g] * torque(Math.max(g === 1 ? 4500 : 1000, rr));
        corte = rr >= RPM_MAX - 1;
        if (corte) a = 0;
        v += a * h;
      }
      rpm = Math.min(RPM_MAX, Math.max(g === 1 ? 4500 : 1000, v * K[g]));
    }
    noCorte = corte ? noCorte + dt : 0;
    if (noCorte > 1.2 && g < 3) dizer('Troque a marcha! Está no corte.', 'mal');
    pintarPainel();
    const sh = corte ? (Math.random() - .5) * 3 : (Math.random() - .5) * .8;
    carro.style.transform = `translate(calc(-50% + ${(v * .6).toFixed(1)}px), ${sh.toFixed(2)}px)`;
    riscos.style.opacity = Math.min(1, v / 35);
    rs.forEach(r => { let x = +r.dataset.x - dt * (v / 40); if (x < -.3) x += 1.3; r.dataset.x = x; r.style.transform = `translateX(${(x * riscos.clientWidth).toFixed(0)}px)`; });
    if (v >= 100) fim();
  };
  const fim = () => {
    estado = 'fim'; cancelAnimationFrame(raf); velEl.textContent = 100;
    const t = tSim;
    $('#jTempo').textContent = fmt(t);
    $('#jResTit').textContent = t <= 3.26 ? 'Volta de piloto.' : t <= 3.45 ? 'Mão firme.' : t <= 3.8 ? 'Quase lá.' : 'Bora treinar.';
    $('#jReac').textContent = Math.round(reac) + ' ms';
    const f = x => x === undefined ? 'Não trocou' : typeof x === 'string' ? x : x.toLocaleString('pt-BR') + ' rpm';
    $('#jT1').textContent = f(trocas[0]); $('#jT2').textContent = f(trocas[1]);
    if (!recorde || t < recorde) { recorde = t; try { localStorage.setItem('gudev-911-largada', String(t)); } catch (e) {} $('#jResTit').textContent += ' Recorde novo.'; }
    mostrarRecorde();
    rotulo('Começar', ''); dizer('Chegou aos 100.', 'bom');
    gsap.to(carro, { x: 0, duration: 1.2, ease: 'expo.out' });
    setTimeout(() => { res.classList.add('on'); res.setAttribute('aria-hidden', 'false'); $('#jDeNovo').focus({ preventScroll: true }); }, 450);
  };
  const apertar = () => {
    if (estado === 'pronto' || estado === 'fim' || estado === 'queimou') comecar();
    else if (estado === 'luzes') { limpar(); estado = 'queimou'; luzes.forEach(l => l.classList.add('on')); dizer('Queimou a largada. Espere apagarem.', 'mal'); rotulo('Tentar de novo', ''); rpm = 0; pintarPainel(); }
    else if (estado === 'vai') largar();
    else if (estado === 'corrida') trocar();
  };
  btn.addEventListener('pointerdown', e => { e.preventDefault(); apertar(); });
  btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); apertar(); } });
  btn.addEventListener('click', e => { if (e.detail === 0) return; e.preventDefault(); }); /* o toque já foi tratado no pointerdown */
  $('#jDeNovo').addEventListener('click', () => { res.classList.remove('on'); res.setAttribute('aria-hidden', 'true'); comecar(); btn.focus({ preventScroll: true }); });
  /* espaço joga quando a pista está na tela */
  let pistaVis = false; visivel($('#pista'), v2 => { pistaVis = v2; if (!v2 && estado !== 'pronto' && estado !== 'fim') { zerar(); estado = 'pronto'; rotulo('Começar'); dizer('Pronto quando você estiver.'); } });
  addEventListener('keydown', e => {
    if (!pistaVis || e.repeat || e.key !== ' ' || document.activeElement === btn || /input|textarea|button|a/i.test(document.activeElement.tagName)) return;
    e.preventDefault(); apertar();
  });
  gsap.from('#jogoTit', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 70%' } });
}

/* =====================================================================
 * 07 · CAMPO — foto em WebGL e trigo SÓ no primeiro plano, abaixo das rodas
 * (as hastes moram no espaço da foto: nunca nascem em cima do carro)
 * ===================================================================== */
{ const sec = $('#campo'), cv = $('#campoGL'), reserva = $('#campoReserva');
  const gl = cv.getContext('webgl', { antialias: true, alpha: false, premultipliedAlpha: false });
  let p = 0; const caps = $$('.cap', sec);
  progresso(sec, v => { p = v; caps.forEach(c => c.classList.toggle('on', p >= +c.dataset.de && p < +c.dataset.ate)); });
  caps[0].classList.add('on');
  if (gl) {
    reserva.style.visibility = 'hidden';
    const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
    const prog = (vs, fs) => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); return pr; };
    const pFoto = prog(`attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0.,1.);}`,
      `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 esc,cen;uniform float zoom;
       void main(){vec2 uv=cen+(v-.5)*esc/zoom;vec3 c=texture2D(t,clamp(uv,0.,1.)).rgb;
       float vg=smoothstep(1.25,.35,length((v-.5)*vec2(1.,1.2)));gl_FragColor=vec4(c*mix(.8,1.,vg),1.);}`);
    const bufQ = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufQ); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const tex = gl.createTexture();
    let foto = null;
    carregar('img/trigo.webp').then(im => { if (!im) return; foto = im; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); });
    /* hastes no espaço da foto (uv da imagem); a base fica entre y .70 e 1.03 e a ponta nunca sobe além de .645 (as rodas acabam em ~.62) */
    const pTrigo = prog(`
      attribute vec2 aBase;attribute vec3 aL;attribute float aH;
      uniform float uT,uIa,uK,uW;uniform vec2 uEsc,uCen;uniform float uZoom;uniform vec3 uPt[8];
      varying float vT,vS,vD,vLado;
      void main(){
        float t=aL.x,lado=aL.y,s=aL.z;vec2 b=aBase;float h=aH;
        float d=clamp((b.y-.70)/.33,0.,1.);
        float w=sin(uT*1.1+b.x*7.+s*6.283)*.5+sin(uT*2.1+b.x*17.+b.y*11.)*.2;
        float dobra=w*(.08+.12*s);
        for(int i=0;i<8;i++){vec2 q=vec2((b.x-uPt[i].x)*uIa,(b.y-h*.6)-uPt[i].y);
          float f=exp(-dot(q,q)/(.004+.01*d))*uPt[i].z;dobra+=sign(q.x+.0001)*f*1.35;}
        dobra=clamp(dobra,-1.25,1.25);
        float tt=t*t;
        vec2 img=vec2(b.x+dobra*tt*h*.95/uIa,b.y-t*h*(1.-.3*min(abs(dobra),1.)));
        vec2 scr=(img-uCen)*uZoom/uEsc+.5;
        float espiga=smoothstep(.7,.78,t)*(1.-smoothstep(.97,1.,t));
        float larg=((.0016+.0034*d)*(1.-t*.75)+espiga*(.0034+.004*d)*(.85+.15*sin(t*70.)))*uK;
        scr.x+=lado*larg/uW*1000.;
        gl_Position=vec4(scr.x*2.-1.,1.-scr.y*2.,0.,1.);
        vT=t;vS=s;vD=d;vLado=lado;
      }`,
      `precision mediump float;varying float vT,vS,vD,vLado;
       void main(){vec3 base=mix(vec3(.26,.18,.09),vec3(.13,.09,.05),vD);
         vec3 meio=mix(vec3(.58,.44,.25),vec3(.40,.29,.16),vD);
         vec3 ponta=mix(vec3(.95,.82,.58),vec3(.80,.64,.40),vS*.6+vD*.4);
         vec3 c=vT<.62?mix(base,meio,vT/.62):mix(meio,ponta,smoothstep(.62,.85,vT));
         float a=1.-smoothstep(.55,1.,abs(vLado))*.85;
         gl_FragColor=vec4(c,a);}`);
    const N = innerWidth < 700 ? 1300 : 2400, SEG = 7;
    const hastes = Array.from({ length: N }, () => { const r = Math.random(); return { x: Math.random() * 1.1 - .05, y: .70 + Math.pow(r, .7) * .33, s: Math.random() }; }).sort((a, b) => a.y - b.y);
    const vb = [], vl = [], vh = [], idx = [];
    hastes.forEach((hs, n) => {
      const d = clamp((hs.y - .70) / .33, 0, 1);
      const H = Math.min((.05 + d * .2) * (.75 + hs.s * .5), hs.y - .645);
      for (let j = 0; j <= SEG; j++) for (const lado of [-1, 1]) { vb.push(hs.x, hs.y); vl.push(j / SEG, lado, hs.s); vh.push(H); }
      const o = n * (SEG + 1) * 2;
      for (let j = 0; j < SEG; j++) { const a = o + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
    const mk = arr => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return b; };
    const bB = mk(vb), bL = mk(vl), bH = mk(vh);
    const ext = gl.getExtension('OES_element_index_uint');
    const usa32 = (N * (SEG + 1) * 2) > 65535 && ext;
    const bI = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, usa32 ? new Uint32Array(idx) : new Uint16Array(idx), gl.STATIC_DRAW);
    const tipoI = usa32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    const nIdx = usa32 ? idx.length : Math.min(idx.length, Math.floor(65535 / ((SEG + 1) * 2)) * SEG * 6);
    const U = (pr, n) => gl.getUniformLocation(pr, n);
    /* geometria da câmera: no deitado mostra a faixa do carro até o trigo; no celular, a foto inteira */
    let esc = [1, 1], cen = [.5, .5], zoom = 1;
    const telaParaFoto = (x, y) => [cen[0] + (x - .5) * esc[0] / zoom, cen[1] + (y - .5) * esc[1] / zoom];
    const pts = Array.from({ length: 8 }, () => ({ x: -9, y: -9, s: 0 })); let ip = 0, ult = null, mexeu = false;
    const toque = (sx, sy, forca = 1) => {
      const [x, y] = telaParaFoto(sx, sy);
      if (ult && Math.hypot((sx - ult[0]) * cv.clientWidth, (sy - ult[1]) * cv.clientHeight) < 14) { pts[(ip + 7) % 8].s = forca; return; }
      pts[ip] = { x, y, s: forca }; ip = (ip + 1) % 8; ult = [sx, sy];
    };
    const ponto = e => { const r = cv.getBoundingClientRect(); toque((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (!mexeu) { mexeu = true; $('#campoDica').style.opacity = 0; } };
    cv.addEventListener('pointermove', ponto); cv.addEventListener('pointerdown', ponto);
    let fantasma = -1, vis = false, ultimoT = performance.now(), tempo = 0;
    visivel(sec, v => { vis = v; if (v && fantasma < 0 && !REDUZ) fantasma = 0; if (v) { ultimoT = performance.now(); requestAnimationFrame(quadro); } });
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    function quadro(now) {
      if (!vis) return;
      requestAnimationFrame(quadro);
      const dt = Math.min(.05, (now - ultimoT) / 1000); ultimoT = now;
      if (!foto) return;
      tempo += REDUZ ? 0 : dt;
      const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
      const asp = w / h, ia = foto.width / foto.height;
      esc = asp > ia ? [1, ia / asp] : [asp / ia, 1];
      const pp = REDUZ ? 0 : p;
      cen = [.5, asp > ia ? .585 - pp * .03 : .52 - pp * .02];
      zoom = 1 + pp * .16;
      if (fantasma >= 0 && fantasma < 1 && !mexeu) { fantasma += dt / 2.4; toque(.08 + fantasma * .84, .92 - Math.sin(fantasma * Math.PI) * .06, 1); }
      pts.forEach(q => q.s *= Math.exp(-dt / .9));
      gl.disable(gl.BLEND);
      gl.useProgram(pFoto);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufQ); const la = gl.getAttribLocation(pFoto, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(U(pFoto, 'esc'), esc[0], esc[1]); gl.uniform2f(U(pFoto, 'cen'), cen[0], cen[1]); gl.uniform1f(U(pFoto, 'zoom'), zoom);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U(pFoto, 't'), 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(la);
      gl.enable(gl.BLEND);
      gl.useProgram(pTrigo);
      const liga = (b, n, k) => { const l = gl.getAttribLocation(pTrigo, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0); return l; };
      const l1 = liga(bB, 'aBase', 2), l2 = liga(bL, 'aL', 3), l3 = liga(bH, 'aH', 1);
      gl.uniform1f(U(pTrigo, 'uT'), tempo); gl.uniform1f(U(pTrigo, 'uIa'), ia); gl.uniform1f(U(pTrigo, 'uW'), cv.clientWidth);
      gl.uniform1f(U(pTrigo, 'uK'), (asp < 1 ? 1.25 : 1) * zoom); gl.uniform1f(U(pTrigo, 'uZoom'), zoom);
      gl.uniform2f(U(pTrigo, 'uEsc'), esc[0], esc[1]); gl.uniform2f(U(pTrigo, 'uCen'), cen[0], cen[1]);
      gl.uniform3fv(U(pTrigo, 'uPt'), new Float32Array(pts.flatMap(q => [q.x, q.y, q.s])));
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI);
      gl.drawElements(gl.TRIANGLES, nIdx, tipoI, 0);
      [l1, l2, l3].forEach(l => gl.disableVertexAttribArray(l));
    }
  } else { cv.remove(); $('#campoDica').remove(); }
}

/* =====================================================================
 * 08 · FECHO — a página desmonta (FallingText do React Bits, reescrito com Matter.js)
 * ===================================================================== */
{ const sec = $('#fecho'), mesa = $('#mesa'), tit = $('#fechoTit'), bt = $('#desmontar'), dicaM = $('#mesaDica');
  GD.inView(sec, d => { if (d) sec.classList.add('on'); }, { threshold: .2 });
  const texto = tit.textContent.trim(); tit.setAttribute('aria-label', texto); tit.textContent = '';
  const chars = [];
  texto.split(' ').forEach((p, i, a) => {
    const w = document.createElement('span'); w.className = 'pal'; w.setAttribute('aria-hidden', 'true');
    for (const c of p) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); chars.push(s); }
    tit.appendChild(w); if (i < a.length - 1) tit.appendChild(document.createTextNode(' '));
  });
  const chips = $$('.chip', mesa);
  dicaM.textContent = TOQUE ? 'Pegue uma letra · incline o celular' : 'Pegue uma letra e jogue';
  const M = window.Matter;
  let motor = null, corpos = [], caiu = false, raf = 0, vis = false, pega = null, ult = 0, jaAuto = false;
  const desmontar = () => {
    if (caiu || !M) return;
    caiu = true; mesa.classList.add('caiu'); bt.textContent = 'Montar de novo';
    motor = M.Engine.create({ gravity: { x: 0, y: 1.1 } });
    const r0 = mesa.getBoundingClientRect(), W = r0.width, H = r0.height, t = 300;
    M.Composite.add(motor.world, [
      M.Bodies.rectangle(W / 2, H + t / 2 - 2, W * 3, t, { isStatic: true }),
      M.Bodies.rectangle(-t / 2, H / 2, t, H * 4, { isStatic: true }),
      M.Bodies.rectangle(W + t / 2, H / 2, t, H * 4, { isStatic: true }),
      M.Bodies.rectangle(W / 2, -H - t / 2, W * 3, t, { isStatic: true }),
    ]);
    chips.forEach(c => { c.style.transform = ''; });
    corpos = [...chars, ...chips].map((el, n) => {
      gsap.killTweensOf(el); el.style.transform = '';
      const r = el.getBoundingClientRect(), chip = el.classList.contains('chip');
      const hx = r.left - r0.left + r.width / 2, hy = r.top - r0.top + r.height / 2;
      const x = chip ? W * (.12 + Math.random() * .76) : hx, y = chip ? -40 - (n % 8) * 70 : hy;
      const b = M.Bodies.rectangle(x, y, Math.max(8, r.width * .9), Math.max(8, r.height * (chip ? 1 : .7)), { chamfer: { radius: chip ? r.height / 2 - 1 : 4 }, restitution: .3, friction: .3, frictionAir: .012, density: .002 });
      M.Body.setAngle(b, chip ? (Math.random() - .5) * .8 : 0);
      if (!chip) M.Body.setAngularVelocity(b, (Math.random() - .5) * .1);
      return { el, b, hx, hy };
    });
    M.Composite.add(motor.world, corpos.map(c => c.b));
    ult = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(passo);
  };
  const passo = now => {
    if (!caiu) return;
    raf = requestAnimationFrame(passo);
    if (!vis) { ult = now; return; }
    const dt = Math.min(32, now - ult); ult = now;
    if (giro.ativo) { motor.gravity.x = giro.x * 1.1; motor.gravity.y = .9 + Math.max(-.6, giro.y * .4); }
    if (dt > 16.6) { M.Engine.update(motor, dt / 2); M.Engine.update(motor, dt / 2); } else M.Engine.update(motor, dt);
    for (const c of corpos) c.el.style.transform = `translate(${(c.b.position.x - c.hx).toFixed(1)}px,${(c.b.position.y - c.hy).toFixed(1)}px) rotate(${c.b.angle.toFixed(3)}rad)`;
  };
  const montar = () => {
    if (!caiu) return;
    caiu = false; cancelAnimationFrame(raf); mesa.classList.remove('caiu'); bt.textContent = 'Desmontar a página';
    if (motor) { M.Engine.clear(motor); motor = null; } corpos = [];
    gsap.to(chars, { x: 0, y: 0, rotate: 0, duration: 1.1, ease: 'expo.out', stagger: .02, clearProps: 'transform' });
    chips.forEach(c => { c.style.transform = ''; });
  };
  bt.addEventListener('click', () => { jaAuto = true; caiu ? montar() : desmontar(); });
  /* pegar e arremessar */
  const pt = e => { const r = mesa.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  mesa.addEventListener('pointerdown', e => {
    if (!motor) return;
    const c = corpos.find(k => k.el === e.target.closest('.ch, .chip')); if (!c) return;
    e.preventDefault();
    const q = pt(e);
    const con = M.Constraint.create({ pointA: q, bodyB: c.b, pointB: { x: q.x - c.b.position.x, y: q.y - c.b.position.y }, stiffness: .12, damping: .08, length: 0 });
    M.Composite.add(motor.world, con); pega = { con, id: e.pointerId }; mesa.setPointerCapture(e.pointerId);
  });
  mesa.addEventListener('pointermove', e => { if (pega && e.pointerId === pega.id) pega.con.pointA = pt(e); });
  const solta = () => { if (pega && motor) M.Composite.remove(motor.world, pega.con); pega = null; };
  mesa.addEventListener('pointerup', solta); mesa.addEventListener('pointercancel', solta);
  /* quando a mesa fica inteira na tela, a página desmonta sozinha uma vez */
  new IntersectionObserver(([e]) => {
    vis = e.isIntersecting;
    if (e.intersectionRatio > .6 && !jaAuto && !REDUZ) { jaAuto = true; setTimeout(() => { if (vis) desmontar(); }, 1500); }
  }, { threshold: [0, .6] }).observe(mesa);
  addEventListener('resize', () => { if (caiu) montar(); });
  gsap.from(chars, { yPercent: 110, opacity: 0, duration: 1, ease: 'expo.out', stagger: .015, scrollTrigger: { trigger: mesa, start: 'top 75%' } });
}

/* botão de segurar: dá a partida e abre o WhatsApp */
{ const btn = $('#partida'), rpm = $('#rpmBtn');
  GD.hold(btn, { ms: 1300, feito: () => {
    const w = window.open(zap, '_blank', 'noopener');
    if (!w) { $('#linkZap').textContent = 'Toque aqui pra abrir o WhatsApp'; $('#linkZap').style.color = 'var(--osso)'; }
  } });
  new MutationObserver(() => { const f = parseFloat(btn.style.getPropertyValue('--fill')) || 0; rpm.textContent = (Math.round(f * 90) * 100).toLocaleString('pt-BR') + ' rpm'; }).observe(btn, { attributes: true, attributeFilter: ['style'] });
}

if (FINO && !REDUZ) GD.targetCursor({ seletor: '[data-alvo]', tamanho: 30 });

/* =====================================================================
 * ENTRADA (depois do loader)
 * ===================================================================== */
Promise.all([fontes, carregar(ED[0].img)]).then(() => {
  ScrollTrigger.refresh(); lenis && lenis.resize();
  return rodarLoader();
}).then(() => {
  if (REDUZ) return;
  const im = camAtual.querySelector('.px');
  gsap.fromTo(im, { scale: 1.14 }, { scale: 1, duration: 2.2, ease: 'expo.out' });
  gsap.fromTo(charsTitulo, { yPercent: 130 }, { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: .045, delay: .25 });
  gsap.fromTo('#subEd', { yPercent: 130 }, { yPercent: 0, duration: .9, ease: 'expo.out', delay: .5 });
  gsap.fromTo(['#kick1', '#kick2', '#textoEd'], { yPercent: 120 }, { yPercent: 0, duration: .95, ease: 'expo.out', stagger: .08, delay: .35 });
  gsap.fromTo('.kicker', { '--k': 0 }, { '--k': 1, duration: 1, ease: 'expo.out', delay: .4 });
  gsap.from(['.link-ficha', '.minis', '.cta-painel', '.painel-pe', '.aba', '.btn-pilula'], { opacity: 0, y: 16, duration: .9, ease: 'expo.out', stagger: .06, delay: .6, clearProps: 'transform,opacity' });
  gsap.fromTo('#brilho', { xPercent: -70 }, { xPercent: 70, duration: 1.6, ease: 'power2.inOut', delay: .2 });
});
addEventListener('load', () => ScrollTrigger.refresh());
})();
