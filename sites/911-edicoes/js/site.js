/* 911 · Edições 2.0 — estudo de design GuDev (12/12/2026)
 * Topo em tela dividida (ref. Black Badge, Dribbble) com os tempos do MotionSites "Car Configurator"
 * e a costura com rótulo + arrasto 0,35x do MotionSites "Lookbook"; portal no número 911; túnel de fotos;
 * cartas holográficas (React Bits TiltedCard reescrito); ficha com odômetro (CountUp, kit GuDev);
 * carro que troca de cor quadro a quadro; trigo em WebGL só no primeiro plano; fecho que desmonta (React Bits FallingText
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
const AB_INTRO = 54, AB_N = 200, abSrc = i => (window.__ABERTURA ? window.__ABERTURA[i] : 'img/abertura/a' + String(i).padStart(3, '0') + '.webp');
const essenciais = [ED[0].img, ...Array.from({ length: AB_INTRO }, (_, i) => abSrc(i))];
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
      if (window.__abLanterna) { setTimeout(() => window.__abLanterna(ld, faixa, fim), 360); return; }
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
 * 00 · ABERTURA (3.2) — vídeo do Google Flow do Davi em quadros num canvas preso.
 * Loader: a faixa vermelha enche e vira a lanterna do carro; o estúdio acende sozinho (quadros 0–53, 24 q/s);
 * o site aparece; a rolagem dá a volta (quadros 54–199 = 70–360 do vídeo, 1 de cada 2) trocando de cor.
 * O trecho 55–69 do vídeo (o "fantasma" do Flow, dois carros sobrepostos) ficou fora: no lugar, uma
 * passada de luz de estúdio corre pela tela e troca o quadro atrás dela (sem dois carros ao mesmo tempo).
 * ===================================================================== */
{ const sec = $('#abertura'), cv = $('#abCv'), ctx = cv.getContext('2d');
  const COR = [[4,5,4],[7,8,7],[12,14,13],[13,14,14],[13,14,13],[12,14,13],[10,12,11],[33,16,14],[32,15,13],[33,16,14],[33,16,14],[33,16,14],[33,16,14],[34,17,15],[35,19,17],[37,20,18],[36,20,19],[36,21,19],[39,23,21],[39,23,22],[41,25,23],[42,27,25],[45,30,27],[46,32,29],[48,33,31],[49,36,33],[51,38,35],[54,41,38],[55,42,40],[57,44,42],[58,46,44],[58,46,44],[58,46,44],[60,48,45],[59,48,46],[59,48,46],[60,49,47],[60,50,48],[62,52,49],[62,52,50],[62,52,50],[62,53,51],[62,54,51],[61,53,50],[59,51,49],[58,51,48],[58,50,48],[56,49,47],[55,48,46],[54,48,46],[53,47,45],[52,46,44],[52,46,44],[52,46,44],[67,48,47],[67,47,46],[67,48,47],[67,48,46],[66,47,46],[66,48,47],[66,47,46],[66,47,46],[65,47,46],[65,46,45],[64,46,45],[65,46,45],[64,45,45],[64,45,44],[65,45,44],[65,44,43],[65,44,43],[65,43,42],[65,43,42],[66,43,42],[67,43,42],[68,43,42],[70,45,44],[72,47,45],[73,49,46],[75,52,48],[77,56,51],[79,59,53],[82,63,56],[85,66,59],[88,70,61],[92,74,65],[95,78,69],[99,83,73],[102,87,76],[106,91,80],[109,95,83],[114,100,87],[118,104,91],[122,108,95],[126,112,98],[130,117,103],[132,119,105],[134,121,107],[135,123,108],[136,123,108],[136,123,108],[136,124,109],[136,124,109],[137,124,109],[136,123,109],[136,123,108],[135,122,107],[133,121,106],[131,119,104],[129,117,102],[126,114,100],[123,112,98],[120,109,95],[118,107,94],[116,105,92],[112,102,89],[110,100,88],[107,97,85],[105,96,84],[103,94,82],[102,92,80],[101,91,79],[99,90,79],[98,89,77],[97,88,77],[98,90,79],[103,96,86],[107,101,91],[111,106,97],[115,110,101],[119,115,107],[122,119,112],[127,124,118],[130,128,123],[132,131,126],[132,131,127],[133,132,127],[133,132,128],[133,133,128],[133,133,128],[133,133,129],[134,134,129],[134,134,129],[134,134,129],[134,134,129],[134,134,130],[132,132,128],[128,129,125],[123,124,120],[118,120,116],[114,116,112],[109,110,107],[103,104,101],[97,98,95],[91,93,90],[84,86,83],[78,80,77],[71,73,70],[71,72,70],[71,72,70],[68,70,67],[67,69,66],[66,67,65],[66,66,64],[64,65,62],[64,64,61],[64,64,61],[64,64,61],[64,64,61],[65,64,62],[66,65,63],[67,66,63],[68,67,64],[69,67,65],[71,69,67],[72,70,68],[74,72,69],[75,73,71],[77,74,72],[78,75,73],[79,75,73],[79,75,73],[77,72,70],[75,69,67],[73,67,65],[72,66,64],[72,65,63],[72,65,63],[72,64,62],[72,64,62],[72,64,62],[68,60,58],[62,53,51],[55,45,43],[48,37,35],[42,31,29],[38,26,24],[34,22,21],[31,19,18],[30,18,17]];
  const ORIG = i => i < AB_INTRO ? i + 1 : 70 + 2 * (i - AB_INTRO);
  const NOMES = [['Preto', 0, 69], ['Vermelho', 70, 128], ['Bronze', 129, 212], ['Branco', 213, 268], ['Grafite', 269, 302], ['Preto', 303, 999]];
  const GRAUS = [[1, 0], [54, 40], [70, 90], [165, 180], [240, 270], [330, 360], [360, 360]];
  const grau = o => { for (let i = 1; i < GRAUS.length; i++) if (o <= GRAUS[i][0]) { const [a, va] = GRAUS[i - 1], [b, vb] = GRAUS[i]; return va + (vb - va) * (o - a) / (b - a); } return 360; };
  const IA = 478 / 850, LUZ_Y = .492, LUZ_X0 = .18, LUZ_X1 = .85, VARRE = .07;
  const im = new Array(AB_N).fill(null);
  const pegar = i => { if (im[i] !== null) return; im[i] = false; const x = new Image(); x.decoding = 'async'; x.onload = () => { im[i] = x; pedir(); }; x.src = abSrc(i); };
  for (let i = 0; i < AB_INTRO; i++) pegar(i);
  /* a volta carrega logo depois (de 3 em 3 primeiro, pra ter algo em qualquer ponto da rolagem) */
  const resto360 = () => { for (let i = AB_INTRO; i < AB_N; i += 3) pegar(i); setTimeout(() => { for (let i = AB_INTRO; i < AB_N; i++) pegar(i); }, 600); };
  let W = 0, H = 0, dpr = 1, pedido = false, intro = REDUZ ? AB_INTRO - 1 : 8, introAcabou = REDUZ, p = 0, nomeAtual = -1;
  const mini = document.createElement('canvas'); mini.width = 18; mini.height = 32; const mctx = mini.getContext('2d');
  const borda = document.createElement('canvas'), bctx = borda.getContext('2d');
  const geo = () => {
    const pc = W / H > .8; let dw, dh;
    if (pc) { dh = H * 1.14; dw = dh * IA; } else { dh = Math.max(H, W / IA); dw = dh * IA; }
    return { pc, dw, dh, dx: (W - dw) / 2, dy: (H - dh) / 2 };
  };
  const medir = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); pedir(); };
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(desenhar); } };
  const perto = i => { for (let d = 0; d < AB_N; d++) { if (im[i - d]) return i - d; if (im[i + d] && i + d >= AB_INTRO) return i + d; } return -1; };
  /* desenha um quadro no painel (celular: tela cheia; PC: coluna no meio com o próprio quadro desfocado nas laterais) */
  function pintar(img, g, c) {
    const amb = c.map(v => Math.round(v * .32));
    if (g.pc) {
      mctx.drawImage(img, 0, 0, 18, 32);
      ctx.globalAlpha = 1; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(mini, -W * .1, -H * .1, W * 1.2, H * 1.2);
      ctx.fillStyle = `rgba(${amb},.72)`; ctx.fillRect(0, 0, W, H);
      /* coluna com as bordas sumindo (máscara num canvas à parte) */
      const bw = Math.ceil(g.dw), bh = Math.ceil(g.dh);
      if (borda.width !== bw * dpr) { borda.width = bw * dpr; borda.height = bh * dpr; }
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0); bctx.globalCompositeOperation = 'source-over'; bctx.clearRect(0, 0, bw, bh);
      bctx.drawImage(img, 0, 0, bw, bh);
      bctx.globalCompositeOperation = 'destination-in';
      const l = bctx.createLinearGradient(0, 0, bw, 0); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(.12, '#000'); l.addColorStop(.88, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)');
      bctx.fillStyle = l; bctx.fillRect(0, 0, bw, bh);
      ctx.drawImage(borda, g.dx, g.dy, g.dw, g.dh);
    } else ctx.drawImage(img, g.dx, g.dy, g.dw, g.dh);
    sec.style.setProperty('--amb', amb.join(' '));
  }
  function desenhar() {
    pedido = false; if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = geo();
    ctx.fillStyle = '#0a0a0a'; ctx.fillRect(0, 0, W, H);
    let k;
    if (!introAcabou) k = Math.min(intro, AB_INTRO - 1);
    else if (p < VARRE) {
      /* passada de luz: o quadro do fim do vídeo (vermelho) entra atrás de uma faixa de estúdio que corre da direita pra esquerda */
      const a = im[AB_INTRO - 1], b = im[AB_INTRO] || im[perto(AB_INTRO)];
      if (!a) return;
      const t = p / VARRE, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      pintar(a, g, COR[AB_INTRO - 1]);
      if (b && e > 0) {
        const x = W * (1.12 - e * 1.24);
        ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W - x + 2, H); ctx.clip(); pintar(b, g, COR[AB_INTRO]); ctx.restore();
        const lb = W * .16, gr = ctx.createLinearGradient(x - lb, 0, x + lb, 0);
        gr.addColorStop(0, 'rgba(255,250,244,0)'); gr.addColorStop(.5, 'rgba(255,250,244,.92)'); gr.addColorStop(1, 'rgba(255,250,244,0)');
        ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = gr; ctx.fillRect(x - lb, 0, lb * 2, H); ctx.globalCompositeOperation = 'source-over';
      }
      marcar(t < .5 ? AB_INTRO - 1 : AB_INTRO);
      return;
    } else k = perto(Math.round(AB_INTRO + (p - VARRE) / (1 - VARRE) * (AB_N - 1 - AB_INTRO)));
    if (k < 0 || !im[k]) return;
    pintar(im[k], g, COR[k]); marcar(k);
  }
  function marcar(k) {
    const o = ORIG(k);
    $('#abGrau').textContent = String(Math.round(grau(o))).padStart(3, '0') + '°';
    const n = NOMES.findIndex(([, a, b]) => o >= a && o <= b);
    if (n !== nomeAtual) {
      const el = $('#abNome'), dir = n > nomeAtual ? 1 : -1, primeiro = nomeAtual < 0; nomeAtual = n;
      if (primeiro) { el.textContent = NOMES[n][0]; return; }
      gsap.killTweensOf(el);
      gsap.to(el, { yPercent: -110 * dir, duration: .2, ease: 'power3.in', onComplete: () => { el.textContent = NOMES[n][0]; gsap.fromTo(el, { yPercent: 110 * dir }, { yPercent: 0, duration: .7, ease: 'expo.out' }); } });
    }
  }
  const pronta = () => {
    introAcabou = true; sec.classList.add('pronta'); root.classList.remove('abrindo'); lenis && lenis.start(); pedir(); resto360();
  };
  addEventListener('resize', medir); medir();
  progresso(sec, v => {
    p = Math.min(1, Math.max(0, v));
    $('#abBarra').style.transform = `scaleX(${p.toFixed(3)})`;
    $('#abDica').style.opacity = p > .03 ? 0 : 1;
    if (!introAcabou && p > .01) { intro = AB_INTRO - 1; pronta(); }
    pedir();
  });
  /* o loader chama isto quando a faixa acende: a faixa encolhe até a lanterna e o vídeo toca */
  window.__abLanterna = (ld, faixa, fim) => {
    const g = geo(), y = g.dy + g.dh * LUZ_Y, x0 = g.dx + g.dw * LUZ_X0, x1 = g.dx + g.dw * LUZ_X1;
    lenis && lenis.stop(); intro = 8; pedir();
    ld.classList.add('morfa');
    gsap.to(faixa, { left: x0, right: W - x1, top: y, duration: .9, ease: 'expo.inOut' });
    gsap.to(faixa, { opacity: 0, duration: .5, delay: .75, ease: 'power2.out', onComplete: () => ld.remove() });
    const t0 = performance.now() + 750;
    const toca = now => {
      if (introAcabou) return;
      intro = Math.max(8, Math.min(AB_INTRO - 1, 8 + Math.floor((now - t0) / 1000 * 24)));
      pedir();
      if (intro >= AB_INTRO - 1) { pronta(); fim(); return; }
      requestAnimationFrame(toca);
    };
    requestAnimationFrame(toca);
  };
  if (REDUZ) pronta();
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
  const c = document.createElement('div'); c.className = 'camada'; c.style.zIndex = i ? 0 : 1; /* todas visíveis (já rasterizadas), só a ordem muda */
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
  /* 3.1: a cortina é feita só de transform (camada entra de lado, a foto dentro anda o contrário e fica parada na tela).
     O clip-path animado repintava a foto de 1200x2500 a cada quadro: no celular era o atraso que o Davi gravou. */
  const pxNova = pxs[prox], img = nova.querySelector('img'), imgVelha = antiga.querySelector('img'), veuVelho = antiga.querySelector('.escurece');
  const slide = (mob() ? .14 : .26) * W * dir;
  nova.style.zIndex = ++zTopo; nova.style.visibility = 'visible'; nova.querySelector('img').removeAttribute('aria-hidden');
  antiga.querySelector('img').setAttribute('aria-hidden', 'true');
  aplicarCores(prox);
  const D = REDUZ ? .01 : 1;
  const tl = tlTroca = gsap.timeline({ onComplete: () => {
    gsap.set(antiga, { x: 0, rotate: 0 }); gsap.set(imgVelha, { x: 0, scale: 1 }); gsap.set(veuVelho, { opacity: 0 });
  } });
  tl.fromTo(nova, { x: dir * W, rotate: 0 }, { x: 0, duration: .95 * D, ease: easeWipe, force3D: true }, 0)
    .fromTo(pxNova, { x: -dir * W }, { x: 0, duration: .95 * D, ease: easeWipe, force3D: true }, 0)
    .fromTo(img, { x: slide, scale: 1.05 }, { x: 0, scale: 1, duration: 1.25 * D, ease: 'power3.out', force3D: true }, 0)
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
  tl.to(charsTitulo, { yPercent: -130, duration: .12 * D, ease: 'power3.in', stagger: .006 }, 0)
    .to('#subEd', { yPercent: -130, duration: .12 * D, ease: 'power3.in' }, 0)
    .add(() => {
      charsTitulo = letras($('#tituloEd'), ED[prox].titulo);
      $('#subEd').textContent = ED[prox].sub;
      gsap.fromTo(charsTitulo, { yPercent: 130 }, { yPercent: 0, duration: .75 * D, ease: 'expo.out', stagger: .028 });
      gsap.fromTo('#subEd', { yPercent: 130 }, { yPercent: 0, duration: .7 * D, ease: 'expo.out', delay: .06 });
    }, .13 * D);
  const linhas = ['#kick1', '#kick2', '#textoEd'];
  tl.to(linhas, { yPercent: -110, opacity: 0, duration: .12 * D, ease: 'power3.in', stagger: .01 }, 0)
    .to('.kicker', { '--k': 0, duration: .12 * D, ease: 'power3.in' }, 0)
    .add(() => {
      $('#kick1').textContent = ED[prox].k1; $('#kick2').textContent = ED[prox].k2; $('#textoEd').textContent = ED[prox].txt;
      gsap.fromTo(linhas, { yPercent: 120, opacity: 1 }, { yPercent: 0, duration: .7 * D, ease: 'expo.out', stagger: .05 });
      gsap.to('.kicker', { '--k': 1, duration: .7 * D, ease: 'expo.out', delay: .08 });
    }, .15 * D);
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
    nav.querySelector('.nav-esq').style.color = 'var(--osso)';
    nav.querySelector('.nav-dir').style.color = 'var(--osso)';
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
    /* 3.3: zoom de 1,3x saiu (deixava a foto mole); só um respiro de 6% */
    foto.style.transform = `translateY(${(W / H < .8 ? -11 * e : 0).toFixed(2)}vh) scale(${(1.06 - .06 * e).toFixed(4)}) translateX(${((1 - e) * -1).toFixed(2)}%)`;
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
      /* 3.1: no celular entra 1 foto de cada 2, menor e mais aberta pros lados (antes amontoava) */
      c.pula = m && (cartas.indexOf(c) % 2 === 1);
      c.w = (ar > 1 ? (m ? .56 : .32) : (m ? .36 : .17)) * W; c.h = c.w / ar;
      c.x = Math.cos(c.ang) * c.raio * W * (m ? .62 : .5) - c.w / 2;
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
      if (c.pula || z > 860 || z < -LONGE) { if (c.on) { c.fig.style.visibility = 'hidden'; c.on = false; } return; }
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
    flash.style.opacity = smooth(.9, .99, ps).toFixed(3); /* 3.1: some no escuro da página (o clarão bege parecia um bloco) */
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
    carro: window.__CARRO911 || 'modelo/carro911.bin', hdri: 'modelo/estudio-noite.jpg', hdriClaro: 'modelo/estudio-claro.jpg', sombra: 'modelo/sombra.png', giro,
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
 * 06 · CORES — a rolagem pinta o carro quadro a quadro (vídeo do Google Flow do Davi, 81 quadros ampliados)
 * e o estúdio muda de luz junto: o fundo da seção e a luz ambiente seguem a cor média da pintura de cada quadro.
 * Receita do Pingado (05): canvas preso, quadros pré-carregados, desenha o mais perto que já chegou.
 * ===================================================================== */
{ const sec = $('#cores'), cv = $('#coresCv'), ctx = cv.getContext('2d');
  const N = 81, COR = [[82,43,46],[83,43,47],[83,43,47],[83,43,47],[84,44,47],[84,44,48],[84,44,48],[85,44,48],[84,44,48],[85,44,48],[85,44,48],[84,44,48],[85,44,48],[84,43,48],[85,44,48],[85,44,48],[86,44,49],[86,44,49],[86,44,49],[86,45,49],[85,45,49],[84,47,50],[82,49,51],[80,50,53],[77,52,54],[73,53,54],[69,54,55],[67,57,57],[67,60,61],[68,64,65],[70,68,70],[71,71,73],[71,72,73],[71,72,74],[71,72,74],[71,72,74],[72,73,75],[72,73,75],[72,73,75],[72,73,75],[72,73,75],[72,73,75],[72,73,75],[71,73,75],[72,73,75],[71,73,75],[71,73,75],[71,73,75],[71,73,76],[71,73,75],[74,75,76],[80,78,76],[85,79,74],[87,80,73],[91,81,73],[95,82,70],[100,83,68],[106,85,67],[111,87,65],[113,87,64],[113,87,64],[111,86,62],[108,82,60],[106,80,57],[106,79,56],[107,79,55],[109,79,56],[111,80,55],[115,81,55],[117,83,55],[117,83,55],[117,83,56],[118,84,56],[117,83,56],[117,83,56],[117,83,56],[117,83,56],[117,83,56],[116,82,56],[117,83,56],[116,83,56]];
  const NOMES = [['Vermelho', 0, 26], ['Grafite', 26, 57], ['Bronze', 57, N]];
  const src = i => (window.__CORES ? window.__CORES[i] : 'img/cores/c' + String(i).padStart(2, '0') + '.webp');
  const im = new Array(N).fill(null);
  const pegar = i => { if (im[i] !== null) return; im[i] = false; const x = new Image(); x.decoding = 'async'; x.onload = () => { im[i] = x; if (Math.abs(i - alvo) < 3) pedir(); }; x.src = src(i); };
  let alvo = 0, mostrado = -1, nomeAtual = 0, W = 0, H = 0, dpr = 1, pedido = false;
  pegar(0);
  /* os outros só quando a seção chega perto (não pesa no topo) */
  visivel(sec, v => { if (v) for (let i = 0; i < N; i += 4) pegar(i); if (v) setTimeout(() => { for (let i = 0; i < N; i++) pegar(i); }, 400); }, '150% 0px');
  const medir = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); mostrado = -1; pedir(); };
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(desenhar); } };
  const perto = i => { for (let d = 0; d < N; d++) { if (im[i - d]) return i - d; if (im[i + d]) return i + d; } return -1; };
  function desenhar() {
    pedido = false; const k = perto(alvo); if (k < 0 || (k === mostrado && cv.width)) return;
    mostrado = k; const img = im[k], c = COR[k];
    /* fundo = a cor da pintura bem escura; luz = a mesma cor clara */
    const amb = c.map(v => Math.round(v * .3)), luz = c.map(v => Math.min(255, Math.round(v * 1.9)));
    sec.style.setProperty('--amb', amb.join(' '));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgb(${amb})`; ctx.fillRect(0, 0, W, H);
    /* desktop: cobre a tela; celular: o carro ocupa 1,5x a largura e fica no meio */
    const asp = W / H, ia = 16 / 9;
    let dw, dh; if (asp >= 1) { dw = Math.max(W, H * ia); dh = dw / ia; } else { dw = W * 1.3; dh = dw / ia; }
    const dx = W / 2 - dw * .52, dy = H * (asp >= 1 ? .5 : .5) - dh * .5;
    ctx.drawImage(img, dx, dy, dw, dh);
    /* a luz do estúdio puxa a cor do carro (overlay leve) */
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .35; ctx.fillStyle = `rgb(${luz})`; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(W / 2, dy + dh * .42, 0, W / 2, dy + dh * .42, Math.max(W, dh) * .6);
    g.addColorStop(0, `rgba(${luz},.14)`); g.addColorStop(1, `rgba(${luz},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    /* bordas do quadro somem na cor do fundo (sem emenda) */
    ctx.globalCompositeOperation = 'source-over';
    const fade = (x0, y0, x1, y1) => { const l = ctx.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, `rgba(${amb},1)`); l.addColorStop(1, `rgba(${amb},0)`); return l; };
    const fy = dh * .2, fx = Math.min(dw * .08, W * .12);
    ctx.fillStyle = fade(0, dy, 0, dy + fy); ctx.fillRect(0, dy - 1, W, fy + 1);
    ctx.fillStyle = fade(0, dy + dh, 0, dy + dh - fy); ctx.fillRect(0, dy + dh - fy, W, fy + 1);
    if (dx > -fx) { ctx.fillStyle = fade(Math.max(dx, 0), 0, Math.max(dx, 0) + fx, 0); ctx.fillRect(0, 0, Math.max(dx, 0) + fx, H); }
    if (dx + dw < W + fx) { ctx.fillStyle = fade(Math.min(dx + dw, W), 0, Math.min(dx + dw, W) - fx, 0); ctx.fillRect(Math.min(dx + dw, W) - fx, 0, W, H); }
    /* nome da cor troca com máscara (sobe e entra), números e bolinhas acompanham */
    const n = NOMES.findIndex(([, a, b]) => k >= a && k < b);
    if (n !== nomeAtual) {
      const dir = n > nomeAtual ? 1 : -1; nomeAtual = n; const el = $('#coresNome');
      gsap.killTweensOf(el);
      gsap.to(el, { yPercent: -110 * dir, duration: .22, ease: 'power3.in', onComplete: () => {
        el.textContent = NOMES[n][0]; $('#coresNum').textContent = `0${n + 1} / 03`;
        gsap.fromTo(el, { yPercent: 110 * dir }, { yPercent: 0, duration: .7, ease: 'expo.out' }); } });
    }
    $$('.cores-trilho i').forEach((b, i) => b.classList.toggle('on', i === n));
  }
  addEventListener('resize', medir); medir();
  if (!ctx) sec.classList.add('sem-cv');
  progresso(sec, p => {
    alvo = Math.round(Math.min(1, Math.max(0, p)) * (N - 1));
    $('#coresBarra').style.transform = `scaleX(${p.toFixed(3)})`;
    $('#coresDica').style.opacity = p > .04 ? 0 : 1;
    pedir();
  });
  gsap.from('#coresTit', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 70%' } });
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
}).then(() => new Promise(ok => { let foi = false; ScrollTrigger.create({ trigger: '#edicoes', start: 'top 85%', once: true, onEnter: () => { if (!foi) { foi = true; ok(); } } }); })).then(() => {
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
