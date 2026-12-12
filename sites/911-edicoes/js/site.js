/* 911 · Edições — estudo de design GuDev (12/12/2026)
 * Topo em tela dividida (ref. Black Badge, Dribbble) com os tempos do MotionSites "Car Configurator";
 * Estúdio 360 com as vistas da folha; ficha com odômetro (React Bits CountUp, kit GuDev);
 * campo de trigo em WebGL que abre no dedo. Método de máscara, curvas e Lenis do Profitize "Rastro".
 * Tudo escrito do zero. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const REDUZ = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINO = matchMedia('(hover: hover) and (pointer: fine)').matches;
const root = document.documentElement;

/* ---------------- DADOS · TROQUE AQUI ---------------- */
const WHATS = '5511964650141';
const MSG = 'Oi! Vi o estudo "911 · Edições" da GuDev e quero um site assim pro meu negócio.';
const ED = [
  { img: 'img/e1-perfil.webp', titulo: 'GT3 RS', sub: 'Perfil · Branco', k1: 'Feito para', k2: 'o tempo de volta',
    txt: 'Perfil limpo, asa em pescoço de cisne e pinças amarelas. O GT3 RS é o 911 da geração 992 pensado para a pista, com placa para a rua.',
    fundo: '#dde4ee', tinta: '#161a21', pos: '50% 40%', mpos: '50% 46%' },
  { img: 'img/e2-farol.webp', titulo: '992', sub: 'Farol · Estúdio', k1: 'Quatro pontos', k2: 'de luz',
    txt: 'O farol redondo está no 911 desde 1963. Dentro dele, a geração 992 desenha a assinatura de quatro pontos em LED.',
    fundo: '#3f1a0b', tinta: '#f3ece3', pos: '50% 74%', mpos: '40% 70%' },
  { img: 'img/e3-tabaco.webp', titulo: 'Tabaco', sub: 'Coupé · Couro caramelo', k1: 'Bronze por fora,', k2: 'caramelo por dentro',
    txt: 'Pintura bronze, bancos concha em couro caramelo e o teto descendo numa linha só até o motor, atrás.',
    fundo: '#2e1d13', tinta: '#f3ece3', pos: '50% 66%', mpos: '42% 62%' },
  { img: 'img/e4-frente.webp', titulo: 'GT3', sub: 'De frente · Estúdio', k1: 'Dois faróis,', k2: 'uma silhueta',
    txt: 'Capô com duas entradas de ar, faróis redondos e o para-choque rente ao chão. De frente, ninguém confunde um 911.',
    fundo: '#24161a', tinta: '#f3ece3', pos: '50% 64%', mpos: '50% 62%' },
];
const GIRO = Array.from({ length: 10 }, (_, i) => `img/giro-${String(i).padStart(2, '0')}.webp`);
const PINOS = [
  { vista: 0, x: .262, y: .49, num: '01', tit: 'Farol de quatro pontos', img: 'img/close-13.webp', txt: 'LED com a assinatura de quatro pontos da geração 992. O desenho redondo é o mesmo desde o primeiro 911, de 1963.' },
  { vista: 3, x: .775, y: .62, num: '02', tit: 'Roda e freio', img: 'img/close-14.webp', txt: 'Rodas com porca central, como nos carros de corrida, e a pinça do freio aparecendo entre os raios.' },
  { vista: 4, x: .74, y: .32, num: '03', tit: 'Asa em pescoço de cisne', img: 'img/close-15.webp', txt: 'A asa é presa por cima. Assim o ar passa limpo pela face de baixo, que é a que mais trabalha.' },
  { vista: 5, x: .5, y: .465, num: '04', tit: 'Lanterna de ponta a ponta', img: 'img/close-16.webp', txt: 'Uma faixa de luz atravessando a traseira inteira: a marca da geração 992 vista de trás.' },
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
const essenciais = [ED[0].img, ...GIRO.slice(0, 3)];
const resto = [...ED.slice(1).map(e => e.img), ...GIRO.slice(3), 'img/trigo.webp'];
let feitos = 0; const total = essenciais.length + resto.length;
const tudo = [...essenciais, ...resto].map(s => carregar(s).then(r => { feitos++; return r; }));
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
      const alvo = tempo > 6.5 ? 1 : Math.min(real, tempo / 1.3); // nunca antes de 1,3 s, nunca mais de 6,5 s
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

/* ---------------- texto em letras / palavras ---------------- */
function letras(el, texto) {
  el.innerHTML = '';
  const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = texto; el.appendChild(sr);
  const cs = [];
  for (const ch of texto) {
    const w = document.createElement('span'); w.className = 'mi'; w.setAttribute('aria-hidden', 'true');
    const c = document.createElement('span'); c.className = 'c'; c.textContent = ch === ' ' ? ' ' : ch;
    w.appendChild(c); el.appendChild(w); cs.push(c);
  }
  return cs;
}
function palavras(el) {
  const t = el.textContent.trim(); el.setAttribute('aria-label', t); el.textContent = '';
  t.split(/\s+/).forEach((p, i, a) => {
    const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
    const s = document.createElement('span'); s.textContent = p; s.style.transitionDelay = (i * .06) + 's';
    w.appendChild(s); el.appendChild(w); if (i < a.length - 1) el.appendChild(document.createTextNode(' '));
  });
}
$$('[data-palavras]').forEach(palavras);

/* =====================================================================
 * 01 · EDIÇÕES — tela dividida, troca com cortina medida (MotionSites)
 * ===================================================================== */
const palco = $('#palco');
const WIPE = [[0, 0], [.03, .03], [.086, .26], [.157, .53], [.229, .68], [.3, .77], [.371, .85], [.443, .895], [.57, .945], [.72, .975], [1, 1]];
const easeWipe = t => { for (let i = 1; i < WIPE.length; i++) if (t <= WIPE[i][0]) { const [a, va] = WIPE[i - 1], [b, vb] = WIPE[i]; return va + (vb - va) * (t - a) / (b - a); } return 1; };
let atual = 0, ocupado = false, fila = null;
const mob = () => innerWidth <= 900;

function camada(i) {
  const c = document.createElement('div'); c.className = 'camada';
  const px = document.createElement('div'); px.className = 'px'; px.style.cssText = 'position:absolute;inset:-2%;will-change:transform';
  const im = document.createElement('img'); im.src = ED[i].img; im.alt = `${ED[i].titulo}, ${ED[i].sub.toLowerCase()}`; im.decoding = 'async';
  im.style.setProperty('--pos', mob() ? ED[i].mpos : ED[i].pos);
  px.appendChild(im); c.appendChild(px);
  palco.insertBefore(c, palco.querySelector('.titulo'));
  return c;
}
function aplicarCores(i) {
  root.style.setProperty('--tinta', ED[i].tinta);
  palco.classList.toggle('escuro', ED[i].tinta !== ED[0].tinta);
  palco.style.setProperty('--fundo', ED[i].fundo);
}
let camAtual = camada(0); aplicarCores(0);
let charsTitulo = letras($('#tituloEd'), ED[0].titulo);
$('#subEd').textContent = ED[0].sub;
$('#kick1').textContent = ED[0].k1; $('#kick2').textContent = ED[0].k2; $('#textoEd').textContent = ED[0].txt;

/* índice */
const lista = $('#listaIndice');
ED.forEach((e, i) => {
  const b = document.createElement('button'); b.className = 'item'; b.dataset.alvo = '';
  b.innerHTML = `<img src="${e.img}" alt="" style="object-position:${e.mpos}"><span><b>${String(i + 1).padStart(2, '0')} · ${e.titulo}</b><span>${e.sub}</span></span>`;
  b.addEventListener('click', () => { fecharIndice(); trocar(i); });
  lista.appendChild(b);
});
function marcarIndice() { $$('#listaIndice .item').forEach((b, i) => b.setAttribute('aria-current', i === atual)); }
marcarIndice();

function trocar(prox, dir) {
  prox = (prox + ED.length) % ED.length;
  if (prox === atual && !ocupado) return;
  if (ocupado) { fila = prox; return; }
  if (dir === undefined) dir = prox > atual ? 1 : -1;
  ocupado = true;
  const antiga = camAtual, nova = camada(prox), W = palco.clientWidth;
  const img = nova.querySelector('.px'), imgVelha = antiga.querySelector('.px');
  const de = dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
  const slide = (mob() ? .16 : .3125) * W * dir;
  aplicarCores(prox);
  const tl = gsap.timeline({ onComplete: () => { antiga.remove(); ocupado = false; if (fila !== null) { const f = fila; fila = null; trocar(f); } } });
  const D = REDUZ ? .01 : 1;
  /* cortina e carro entrando (1,4 s na tabela medida; 1,8 s outCubic no deslize) */
  tl.fromTo(nova, { clipPath: de }, { clipPath: 'inset(0 0 0 0)', duration: 1.4 * D, ease: easeWipe }, 0)
    .fromTo(img, { x: slide, scale: 1.06 }, { x: 0, scale: 1, duration: 1.8 * D, ease: 'power3.out' }, 0)
    .to(imgVelha, { x: -slide * .22, scale: 1.04, filter: 'brightness(.55)', duration: 1.4 * D, ease: easeWipe }, 0)
    .fromTo('#brilho', { xPercent: dir > 0 ? 70 : -70 }, { xPercent: dir > 0 ? -70 : 70, duration: 1.3 * D, ease: 'power2.inOut' }, .05);
  /* título sai letra a letra e entra de novo */
  tl.to(charsTitulo, { yPercent: -130, duration: .38 * D, ease: 'power3.in', stagger: .02 }, 0)
    .to('#subEd', { yPercent: -130, duration: .35 * D, ease: 'power3.in' }, 0)
    .add(() => {
      charsTitulo = letras($('#tituloEd'), ED[prox].titulo);
      $('#subEd').textContent = ED[prox].sub;
      gsap.fromTo(charsTitulo, { yPercent: 130 }, { yPercent: 0, duration: 1.05 * D, ease: 'expo.out', stagger: .045 });
      gsap.fromTo('#subEd', { yPercent: 130 }, { yPercent: 0, duration: .9 * D, ease: 'expo.out', delay: .12 });
    }, .45);
  /* painel: linhas saem, trocam, entram pela máscara */
  const linhas = ['#kick1', '#kick2', '#textoEd'];
  tl.to(linhas, { yPercent: -110, opacity: 0, duration: .35 * D, ease: 'power3.in', stagger: .04 }, 0)
    .to('.kicker', { '--k': 0, duration: .3 * D, ease: 'power3.in' }, 0)
    .add(() => {
      $('#kick1').textContent = ED[prox].k1; $('#kick2').textContent = ED[prox].k2; $('#textoEd').textContent = ED[prox].txt;
      gsap.fromTo(linhas, { yPercent: 120, opacity: 1 }, { yPercent: 0, duration: .9 * D, ease: 'expo.out', stagger: .08 });
      gsap.to('.kicker', { '--k': 1, duration: .9 * D, ease: 'expo.out', delay: .15 });
    }, .5);
  atual = prox; camAtual = nova;
  $('#rodaNum').style.transform = `translateY(${-prox * 1.2}em)`;
  $('#barraEd').style.transform = `translateX(${prox * 100}%)`;
  $('#contadorSr').textContent = `Edição ${prox + 1} de ${ED.length}`;
  marcarIndice();
}
$('#prox').addEventListener('click', () => trocar(atual + 1, 1));
$('#ant').addEventListener('click', () => trocar(atual - 1, -1));
/* arrastar / deslizar no palco */
{ let x0 = null, y0 = 0;
  palco.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; x0 = e.clientX; y0 = e.clientY; });
  addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) dx < 0 ? trocar(atual + 1, 1) : trocar(atual - 1, -1); });
}
/* parallax leve no mouse (só com mouse) */
if (FINO && !REDUZ) {
  const alvo = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  palco.addEventListener('pointermove', e => { const r = palco.getBoundingClientRect(); alvo.x = (e.clientX - r.left) / r.width - .5; alvo.y = (e.clientY - r.top) / r.height - .5; });
  palco.addEventListener('pointerleave', () => { alvo.x = alvo.y = 0; });
  gsap.ticker.add((t, dtms) => {
    const k = 1 - Math.exp(-(dtms / 1000) / .35);
    cur.x += (alvo.x - cur.x) * k; cur.y += (alvo.y - cur.y) * k;
    $$('.px', palco).forEach(p => { p.style.translate = `${(-cur.x * 18).toFixed(2)}px ${(-cur.y * 12).toFixed(2)}px`; });
  });
}

/* índice + menu */
const indice = $('#indice'), veu = $('#veu'), menu = $('#menu');
function abrirIndice() { indice.classList.add('aberto'); veu.classList.add('on'); indice.setAttribute('aria-hidden', 'false'); lenis && lenis.stop(); setTimeout(() => $('#listaIndice .item').focus(), 300); }
function fecharIndice() { indice.classList.remove('aberto'); veu.classList.remove('on'); indice.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); }
$('#abaIndice').addEventListener('click', abrirIndice);
$('#fechaIndice').addEventListener('click', fecharIndice);
veu.addEventListener('click', fecharIndice);
function abrirMenu() { menu.classList.add('aberto'); menu.setAttribute('aria-hidden', 'false'); $('#abreMenu').setAttribute('aria-expanded', 'true'); lenis && lenis.stop(); setTimeout(() => $('#fechaMenu').focus(), 200); }
function fecharMenu() { if (!menu.classList.contains('aberto')) return; menu.classList.remove('aberto'); menu.setAttribute('aria-hidden', 'true'); $('#abreMenu').setAttribute('aria-expanded', 'false'); lenis && lenis.start(); }
$('#abreMenu').addEventListener('click', abrirMenu);
$('#fechaMenu').addEventListener('click', fecharMenu);

/* nav: some ao descer, volta ao subir; fora do topo vira clara */
{ const nav = $('#nav'), faixa = $('.nav-faixa'); let ult = 0;
  const upd = y => {
    const fora = y > innerHeight * .8;
    nav.classList.toggle('rolou', fora); faixa.classList.toggle('on', fora);
    nav.classList.toggle('mostra', fora && y < ult);
    if (fora) { nav.querySelector('.nav-esq').style.color = 'var(--osso)'; nav.querySelector('.nav-dir').style.color = 'var(--osso)'; }
    else { nav.querySelector('.nav-esq').style.color = ''; nav.querySelector('.nav-dir').style.color = ''; }
    ult = y;
  };
  lenis ? lenis.on('scroll', e => upd(e.scroll)) : addEventListener('scroll', () => upd(scrollY), { passive: true });
}

/* teclado */
const heroVisivel = () => scrollY < innerHeight * .6;
addEventListener('keydown', e => {
  if (e.key === 'Escape') { fecharMenu(); fecharIndice(); fecharLupa(); return; }
  if (menu.classList.contains('aberto') || indice.classList.contains('aberto')) return;
  if (/input|textarea/i.test(document.activeElement.tagName)) return;
  if (heroVisivel()) {
    if (e.key === 'ArrowRight') trocar(atual + 1, 1);
    if (e.key === 'ArrowLeft') trocar(atual - 1, -1);
  } else if (giroVisivel) {
    if (e.key === 'ArrowRight') { giroArr -= 1; }
    if (e.key === 'ArrowLeft') { giroArr += 1; }
  }
});

/* ---------------- mini 360 no painel (o "watch video" da referência) ---------------- */
let giroImgs = [];
Promise.all(GIRO.map(carregar)).then(ims => { giroImgs = ims; });
{ const cv = $('#mini360'), ctx = cv.getContext('2d'); let vis = true;
  new IntersectionObserver(([e]) => vis = e.isIntersecting).observe(cv);
  const t0 = performance.now();
  const quadro = now => {
    requestAnimationFrame(quadro);
    if (!vis || !giroImgs.length || !giroImgs[0]) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth * dpr, h = cv.clientHeight * dpr;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const a = REDUZ ? 0 : ((now - t0) / 700) % GIRO.length, i0 = Math.floor(a), f = smooth(.55, 1, a - i0);
    desenhaVista(ctx, w, h, i0, f, 1.15, 0);
  };
  requestAnimationFrame(quadro);
}
function desenhaVista(ctx, w, h, i0, f, zoom, borrao) {
  const A = giroImgs[i0 % GIRO.length], B = giroImgs[(i0 + 1) % GIRO.length];
  if (!A) return;
  const ar = A.width / A.height;
  let dw = w * zoom, dh = dw / ar; if (dh < h * zoom * .98) { dh = h * zoom; dw = dh * ar; }
  const x = (w - dw) / 2, y = (h - dh) / 2;
  const sh = dw * .022;
  ctx.globalAlpha = 1; ctx.drawImage(A, x - f * sh, y, dw, dh);
  if (borrao > 0) { ctx.globalAlpha = .16 * borrao; ctx.drawImage(A, x - f * sh - borrao * sh, y, dw, dh); ctx.drawImage(A, x - f * sh + borrao * sh, y, dw, dh); }
  if (B && f > 0) { ctx.globalAlpha = f; ctx.drawImage(B, x + (1 - f) * sh, y, dw, dh); }
  ctx.globalAlpha = 1;
  return { x, y, dw, dh };
}

/* =====================================================================
 * 02 · ESTÚDIO 360 — a rolagem dá uma volta, o arrasto soma
 * ===================================================================== */
let giroVisivel = false, giroArr = 0;
{ const sec = $('#giro'), cv = $('#cena360'), ctx = cv.getContext('2d');
  const graus = $('#graus'), ag = $('#reguaAg'), regua = $('#regua');
  for (let i = 0; i <= 36; i++) { const t = document.createElement('i'); if (i % 9 === 0) t.className = 'mil'; t.style.left = (i / 36 * 100) + '%'; regua.appendChild(t); }
  const N = GIRO.length;
  let pScroll = 0, a = 0, arr = 0, vel = 0, rect = null;
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: s => { pScroll = s.progress; } });
  new IntersectionObserver(([e]) => { giroVisivel = e.isIntersecting; if (!e.isIntersecting) fecharLupa(); }, { threshold: 0 }).observe(sec);
  /* arrastar */
  let arrastando = false, xa = 0;
  cv.addEventListener('pointerdown', e => { arrastando = true; xa = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!arrastando) return; arr -= (e.clientX - xa) / (cv.clientWidth * .5) * 2.4; xa = e.clientX; });
  cv.addEventListener('pointerup', () => { arrastando = false; arr = Math.round(arr); });
  cv.addEventListener('pointercancel', () => { arrastando = false; });
  /* pinos */
  const caixa = $('#pinos');
  const pinosEl = PINOS.map((p, i) => {
    const b = document.createElement('button'); b.className = 'pino'; b.dataset.alvo = '';
    b.setAttribute('aria-label', `${p.tit}: ver de perto`); b.innerHTML = `<span>${p.num}</span><em>${p.tit}</em>`;
    b.addEventListener('click', () => abrirLupa(p, b)); caixa.appendChild(b); carregar(p.img);
    return b;
  });
  let ultimo = performance.now();
  const quadro = now => {
    requestAnimationFrame(quadro);
    const dt = Math.min(.05, (now - ultimo) / 1000); ultimo = now;
    if (!giroVisivel && Math.abs(vel) < .01) return;
    if (!giroImgs.length || !giroImgs[0]) return;
    arr += (giroArr - 0) ; giroArr = 0;
    const alvo = pScroll * N + arr;
    const antes = a;
    a += (alvo - a) * (REDUZ ? 1 : 1 - Math.exp(-dt / .09));
    vel = (a - antes) / Math.max(dt, 1e-3);
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    ctx.clearRect(0, 0, w, h);
    const am = ((a % N) + N) % N, i0 = Math.floor(am), f = REDUZ ? Math.round(am - i0) : smooth(.12, .88, am - i0);
    const zoom = mob() ? 1.32 : Math.min(1, (h / w) * 1.8 * .98 / 1) * 1;
    const r = desenhaQuadro(w, h, i0, f, clamp(Math.abs(vel) / 6, 0, 1));
    rect = r && { x: r.x / dpr, y: r.y / dpr, w: r.dw / dpr, h: r.dh / dpr, sh: r.sh / dpr };
    const deg = Math.round(am / N * 360) % 360;
    graus.textContent = String(deg).padStart(3, '0');
    ag.style.transform = `translateX(${(am / N) * regua.clientWidth}px)`;
    /* pinos visíveis perto da vista deles */
    PINOS.forEach((p, i) => {
      let d = Math.abs(am - p.vista); d = Math.min(d, N - d);
      const on = d < .28 && rect && Math.abs(vel) < 3;
      const el = pinosEl[i];
      el.classList.toggle('on', !!on);
      if (rect) { el.style.left = (rect.x + p.x * rect.w) + 'px'; el.style.top = (rect.y + p.y * rect.h) + 'px'; }
    });
  };
  function desenhaQuadro(w, h, i0, f, borrao) {
    const A = giroImgs[i0], B = giroImgs[(i0 + 1) % N];
    const ar = A.width / A.height;
    let dw, dh;
    if (mob()) { dw = w * 1.62; dh = dw / ar; }
    else { dw = Math.min(w * .98, h * .9 * ar); dh = dw / ar; }
    const x = (w - dw) / 2, y = (h - dh) / 2 + h * (mob() ? .02 : .04);
    const sh = dw * .02;
    ctx.globalAlpha = 1; ctx.drawImage(A, x - f * sh, y, dw, dh);
    if (borrao > .05) { ctx.globalAlpha = .18 * borrao; ctx.drawImage(A, x - f * sh - borrao * sh * 1.5, y, dw, dh); ctx.drawImage(A, x - f * sh + borrao * sh * 1.5, y, dw, dh); }
    if (B && f > 0) { ctx.globalAlpha = f; ctx.drawImage(B, x + (1 - f) * sh, y, dw, dh); }
    ctx.globalAlpha = 1;
    return { x, y, dw, dh, sh };
  }
  cv.style.maskImage = cv.style.webkitMaskImage = 'radial-gradient(ellipse 58% 62% at 50% 54%, #000 62%, transparent 100%)';
  requestAnimationFrame(quadro);
}

/* lupa: o disco abre do ponto tocado (tabela de raio do MotionSites, em escala log) */
const RAIO = [[0, 9], [.07, 14], [.15, 19], [.22, 25], [.28, 29], [.37, 38], [.43, 62], [.52, 110], [.58, 200], [.65, 330]];
const raioEm = t => { t = clamp(t, 0, .65); for (let i = 1; i < RAIO.length; i++) if (t <= RAIO[i][0]) { const [a, va] = RAIO[i - 1], [b, vb] = RAIO[i]; const k = (t - a) / (b - a); return Math.exp(Math.log(va) + (Math.log(vb) - Math.log(va)) * k); } return 330; };
let lupaAberta = false, lupaAnim = 0;
function abrirLupa(p, el) {
  const lupa = $('#lupa'), fixo = $('#giro .fixo').getBoundingClientRect(), r = el.getBoundingClientRect();
  const lx = r.left + r.width / 2 - fixo.left, ly = r.top + r.height / 2 - fixo.top;
  lupa.style.setProperty('--lx', lx + 'px'); lupa.style.setProperty('--ly', ly + 'px');
  $('#lupaImg').src = p.img; $('#lupaImg').alt = p.tit;
  $('#lupaNum').textContent = `[ ${p.num} ] De perto`; $('#lupaTit').textContent = p.tit; $('#lupaTxt').textContent = p.txt;
  lupa.classList.add('aberta'); lupa.setAttribute('aria-hidden', 'false'); lupaAberta = true;
  const max = Math.hypot(Math.max(lx, fixo.width - lx), Math.max(ly, fixo.height - ly)) * 1.05;
  const img = $('#lupaImg'); cancelAnimationFrame(lupaAnim);
  const t0 = performance.now(), dur = REDUZ ? 1 : 650;
  const passo = now => {
    const t = clamp((now - t0) / dur, 0, 1) * .65, v = raioEm(t);
    lupa.style.clipPath = `circle(${(v / 330 * max).toFixed(1)}px at ${lx}px ${ly}px)`;
    img.style.transform = `scale(${Math.pow(Math.max(1, 330 / v), .45).toFixed(3)})`;
    if (t < .65) lupaAnim = requestAnimationFrame(passo);
    else { lupa.style.clipPath = 'none'; $('#lupaVoltar').focus({ preventScroll: true }); }
  };
  lupaAnim = requestAnimationFrame(passo);
}
function fecharLupa() {
  if (!lupaAberta) return; lupaAberta = false;
  const lupa = $('#lupa'), lx = parseFloat(lupa.style.getPropertyValue('--lx')), ly = parseFloat(lupa.style.getPropertyValue('--ly'));
  const fixo = $('#giro .fixo').getBoundingClientRect();
  const max = Math.hypot(Math.max(lx, fixo.width - lx), Math.max(ly, fixo.height - ly)) * 1.05;
  cancelAnimationFrame(lupaAnim);
  const t0 = performance.now(), dur = REDUZ ? 1 : 480;
  const passo = now => {
    const k = clamp((now - t0) / dur, 0, 1), t = (1 - k) * .65, v = raioEm(t);
    lupa.style.clipPath = `circle(${(k >= 1 ? 0 : v / 330 * max).toFixed(1)}px at ${lx}px ${ly}px)`;
    if (k < 1) lupaAnim = requestAnimationFrame(passo); else { lupa.classList.remove('aberta'); lupa.setAttribute('aria-hidden', 'true'); }
  };
  lupaAnim = requestAnimationFrame(passo);
}
$('#lupaVoltar').addEventListener('click', fecharLupa);

/* =====================================================================
 * 03 · FICHA — odômetro (CountUp do React Bits, kit GuDev) + fios que se desenham
 * ===================================================================== */
$$('#tabela [data-count]').forEach(el => GD.counter(el));
GD.inView($('#tabela'), d => { if (d) $('#tabela').classList.add('on'); }, { threshold: .2 });
gsap.from('#fichaTit .m>span', { yPercent: 130, duration: 1.05, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '#ficha', start: 'top 70%' } });

/* faixa na velocidade da rolagem (ScrollVelocity, kit) */
GD.marquee($('.faixa-vel'), { vel: 46 });
gsap.from('#giro .giro-cab .m>span', { yPercent: 130, duration: 1.05, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '#giro', start: 'top 60%' } });

/* =====================================================================
 * 04 · CAMPO — trigo em WebGL na frente da foto; o dedo abre caminho
 * ===================================================================== */
{ const sec = $('#campo'), cv = $('#campoGL'), reserva = $('#campoReserva');
  const gl = cv.getContext('webgl', { antialias: true, alpha: false, premultipliedAlpha: false });
  let p = 0; const caps = $$('.cap', sec);
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: s => {
    p = s.progress;
    caps.forEach(c => c.classList.toggle('on', p >= +c.dataset.de && p < +c.dataset.ate));
  } });
  caps[0].classList.add('on');
  if (gl) {
    reserva.style.visibility = 'hidden';
    const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
    const prog = (vs, fs) => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); return pr; };
    /* foto (cover + avanço da câmera) */
    const pFoto = prog(`attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0.,1.);}`,
      `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 esc;uniform vec2 foco;uniform float zoom;uniform vec2 par;
       void main(){vec2 uv=(v-.5)*esc+.5;uv=foco+(uv-foco)/zoom+par;vec3 c=texture2D(t,clamp(uv,0.,1.)).rgb;
       float vg=smoothstep(1.25,.35,length((v-.5)*vec2(1.,1.2)));gl_FragColor=vec4(c*mix(.78,1.,vg),1.);}`);
    const bufQ = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufQ); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const tex = gl.createTexture();
    let foto = null;
    carregar('img/trigo.webp').then(im => { if (!im) return; foto = im; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); });
    /* hastes */
    const pTrigo = prog(`
      attribute vec2 aBase;attribute vec3 aL;attribute float aH;
      uniform float uT,uAsp,uP,uK;uniform vec3 uPt[8];
      varying float vT,vS,vD;
      void main(){
        float t=aL.x,lado=aL.y,s=aL.z;vec2 b=aBase;
        float d=clamp((b.y-.56)/.5,0.,1.);
        float k=uP*(.25+d*.95);
        b.x=.5+(b.x-.5)*(1.+k*.9);b.y+=k*.34;
        float h=aH*(1.+uP*.7*d);
        float w=sin(uT*1.25+b.x*6.5+s*6.283)*.55+sin(uT*2.3+b.x*15.+b.y*9.)*.22;
        float dobra=w*(.10+.16*s)*(.6+.4*sin(uT*.37));
        for(int i=0;i<8;i++){vec2 q=vec2((b.x-uPt[i].x)*uAsp,(b.y-h*.55)-uPt[i].y);
          float f=exp(-dot(q,q)/(.0135+.02*d))*uPt[i].z;dobra+=sign(q.x+.0001)*f*1.25;}
        dobra=clamp(dobra,-1.3,1.3);
        float tt=t*t;
        float x=b.x+dobra*tt*h*.95/uAsp;
        float y=b.y-t*h*(1.-.32*min(abs(dobra),1.));
        float larg=(.0026+.0052*d)*(1.-t*.9)*uK;
        x+=lado*larg/uAsp;
        gl_Position=vec4(x*2.-1.,1.-y*2.,0.,1.);
        vT=t;vS=s;vD=d;
      }`,
      `precision mediump float;varying float vT,vS,vD;
       void main(){vec3 base=mix(vec3(.30,.20,.10),vec3(.20,.13,.07),vD);
         vec3 meio=mix(vec3(.62,.46,.26),vec3(.52,.38,.21),vS);
         vec3 ponta=mix(vec3(.93,.80,.56),vec3(.85,.68,.43),vS);
         vec3 c=vT<.6?mix(base,meio,vT/.6):mix(meio,ponta,(vT-.6)/.4);
         c*=mix(1.06,.72,vD*(1.-vT*.6));
         gl_FragColor=vec4(c,1.);}`);
    const N = innerWidth < 700 ? 1500 : 2800, SEG = 5;
    const hastes = Array.from({ length: N }, () => { const r = Math.random(); return { x: Math.random() * 1.2 - .1, y: .56 + Math.pow(r, .62) * .54, s: Math.random() }; }).sort((a, b) => a.y - b.y);
    const vb = [], vl = [], vh = [], idx = [];
    hastes.forEach((hs, n) => {
      const d = clamp((hs.y - .56) / .5, 0, 1), H = (.05 + d * .3) * (.75 + hs.s * .5);
      for (let j = 0; j <= SEG; j++) for (const lado of [-1, 1]) { vb.push(hs.x, hs.y); vl.push(j / SEG, lado, hs.s); vh.push(H); }
      const o = n * (SEG + 1) * 2;
      for (let j = 0; j < SEG; j++) { const a = o + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
    const mk = (arr) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return b; };
    const bB = mk(vb), bL = mk(vl), bH = mk(vh);
    const ext = gl.getExtension('OES_element_index_uint');
    const bI = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI);
    const usa32 = idx.length && Math.max(...idx.slice(-6)) > 65535;
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, usa32 && ext ? new Uint32Array(idx) : new Uint16Array(idx), gl.STATIC_DRAW);
    const tipoI = usa32 && ext ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    const L = n => gl.getAttribLocation(pTrigo, n), U = (pr, n) => gl.getUniformLocation(pr, n);
    /* rastro do dedo */
    const pts = Array.from({ length: 8 }, () => ({ x: -9, y: -9, s: 0 })); let ip = 0, ult = null, mexeu = false;
    const toque = (x, y, forca = 1) => {
      if (ult && Math.hypot((x - ult.x) * cv.clientWidth, (y - ult.y) * cv.clientHeight) < 14) { pts[(ip + 7) % 8].s = forca; return; }
      pts[ip] = { x, y, s: forca }; ip = (ip + 1) % 8; ult = { x, y };
    };
    cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); toque((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (!mexeu) { mexeu = true; $('#campoDica').style.opacity = 0; } });
    cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); toque((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    /* rajada fantasma quando a seção entra: mostra que o trigo reage */
    let fantasma = -1, vis = false;
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && fantasma < 0 && !REDUZ) fantasma = 0; }, { threshold: 0 }).observe(sec);
    let ultimoT = performance.now(), tempo = 0;
    const quadro = now => {
      requestAnimationFrame(quadro);
      const dt = Math.min(.05, (now - ultimoT) / 1000); ultimoT = now;
      if (!vis || !foto) return;
      tempo += REDUZ ? 0 : dt;
      if (fantasma >= 0 && fantasma < 1 && !mexeu) { fantasma += dt / 2.4; toque(.08 + fantasma * .84, .8 - Math.sin(fantasma * Math.PI) * .1, 1); }
      pts.forEach(q => q.s *= Math.exp(-dt / .9));
      const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
      const asp = w / h, ia = foto.width / foto.height;
      const esc = asp > ia ? [1, ia / asp] : [asp / ia, 1];
      const pp = REDUZ ? 0 : p;
      gl.useProgram(pFoto);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufQ); const la = gl.getAttribLocation(pFoto, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(U(pFoto, 'esc'), esc[0], esc[1]); gl.uniform2f(U(pFoto, 'foco'), .5, .56);
      gl.uniform1f(U(pFoto, 'zoom'), 1 + pp * .2); gl.uniform2f(U(pFoto, 'par'), 0, (asp > ia ? .06 : 0) - pp * .015);
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U(pFoto, 't'), 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(la);
      gl.useProgram(pTrigo);
      const liga = (b, n, k) => { const l = L(n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0); return l; };
      const l1 = liga(bB, 'aBase', 2), l2 = liga(bL, 'aL', 3), l3 = liga(bH, 'aH', 1);
      gl.uniform1f(U(pTrigo, 'uT'), tempo); gl.uniform1f(U(pTrigo, 'uAsp'), asp); gl.uniform1f(U(pTrigo, 'uP'), pp);
      gl.uniform1f(U(pTrigo, 'uK'), asp < 1 ? 1.5 : 1);
      gl.uniform3fv(U(pTrigo, 'uPt'), new Float32Array(pts.flatMap(q => [q.x, q.y, q.s])));
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI);
      gl.drawElements(gl.TRIANGLES, idx.length, tipoI, 0);
      [l1, l2, l3].forEach(l => gl.disableVertexAttribArray(l));
    };
    requestAnimationFrame(quadro);
  } else { cv.remove(); $('#campoDica').remove(); }
}

/* =====================================================================
 * 05 · FECHO — segurar dá a partida (HoldToConfirm do kit) e abre o WhatsApp
 * ===================================================================== */
GD.inView($('#fecho'), d => { if (d) $('#fecho').classList.add('on'); }, { threshold: .25 });
{ const btn = $('#partida'), rpm = $('#rpmBtn');
  GD.hold(btn, { ms: 1300, feito: () => {
    const w = window.open(zap, '_blank', 'noopener');
    if (!w) { $('#linkZap').textContent = 'Toque aqui pra abrir o WhatsApp'; $('#linkZap').style.color = 'var(--osso)'; }
  } });
  new MutationObserver(() => { const f = parseFloat(btn.style.getPropertyValue('--fill')) || 0; rpm.textContent = (Math.round(f * 90) * 100).toLocaleString('pt-BR') + ' rpm'; }).observe(btn, { attributes: true, attributeFilter: ['style'] });
}

/* mira no cursor (TargetCursor, kit) */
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
  gsap.from(['.cartao-360', '.link-ficha', '.painel-pe', '.aba', '.btn-pilula'], { opacity: 0, y: 16, duration: .9, ease: 'expo.out', stagger: .06, delay: .6, clearProps: 'transform,opacity' });
  gsap.fromTo('#brilho', { xPercent: -70 }, { xPercent: 70, duration: 1.6, ease: 'power2.inOut', delay: .2 });
});
addEventListener('load', () => ScrollTrigger.refresh());
})();
