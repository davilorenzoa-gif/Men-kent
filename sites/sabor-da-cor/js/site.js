/* Sabor da Cor · site.js (GuDev, 13/12/2026)
 * Abertura (selo que se desenha pelo carregamento real e vira o selo do topo), rolagem,
 * "da fruta à paleta", rótulo, roda das cores (números do MotionSites Gelatolab), pedido pro WhatsApp,
 * onda que revela a praia e as letras que derretem no fim.
 */
(function () {
  'use strict';
  /* ================= TROQUE AQUI ================= */
  const ZAP = '5511985059975'; // WhatsApp da casa (link da bio do Instagram)
  const FRUTAS = [ // capítulos do "da fruta à paleta" (fotos ilustrativas)
    { nome: 'Manga', titulo: 'A manga', sub: 'vira paleta.', a: 'img/manga.webp', b: 'img/paleta-foguete.webp', fundo: '#ffe6ad', tinta: '#4d2c00' },
    { nome: 'Morango', titulo: 'O morango', sub: 'vira sorvete.', a: 'img/morango.webp', b: 'img/sorvete-morango.webp', fundo: '#ffd3d8', tinta: '#5a0a1b' },
    { nome: 'Amora', titulo: 'A amora', sub: 'vira paleta.', a: 'img/amora.webp', b: 'img/paleta-amora.webp', fundo: '#e7d3ee', tinta: '#35103c' },
    { nome: 'Melancia', titulo: 'A melancia', sub: 'vira paleta.', a: 'img/melancia.webp', b: 'img/paleta-melancia.webp', fundo: '#ffd9e1', tinta: '#5a1025' },
  ];
  const CORES = [ // roda "Escolha pela cor": frutas DESSA COR (exemplos), não é o cardápio da casa
    { id: 'amarelo', nome: 'Amarelo', frutas: 'frutas dessa cor: manga, maracujá, abacaxi', img: 'img/paleta-foguete.webp', fundo: '#ffd36b', tinta: '#4a2b00', c: '#ffb21c' },
    { id: 'vermelho', nome: 'Vermelho', frutas: 'frutas dessa cor: morango, acerola, cereja', img: 'img/sorvete-morango.webp', fundo: '#ff9fab', tinta: '#5a0a1b', c: '#e8304a' },
    { id: 'roxo', nome: 'Roxo', frutas: 'frutas dessa cor: amora, açaí, jabuticaba', img: 'img/paleta-amora.webp', fundo: '#cfa9dc', tinta: '#2e0b36', c: '#6a2370' },
    { id: 'rosa', nome: 'Rosa', frutas: 'frutas dessa cor: melancia, goiaba, pitaya', img: 'img/paleta-melancia.webp', fundo: '#ffbccb', tinta: '#5a1025', c: '#f2577a' },
    { id: 'verde', nome: 'Verde', frutas: 'frutas dessa cor: limão, kiwi, hortelã', img: 'img/limao.webp', fundo: '#d3eb9f', tinta: '#1d3805', c: '#97c93d' },
    { id: 'colorido', nome: 'Colorido', frutas: 'uma cor de cada: pra quem não decide', img: 'img/paletas-duo.webp', fundo: '#bfe0ff', tinta: '#062a63', c: 'conic-gradient(#ffb21c,#e8304a,#6a2370,#97c93d,#ffb21c)' },
  ];
  /* =============================================== */

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const celular = () => innerWidth <= 820;
  const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const mistura = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join(',')})`; };
  const zap = txt => `https://wa.me/${ZAP}?text=${encodeURIComponent(txt)}`;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- links de WhatsApp com mensagem pronta por lugar ---------- */
  const MSG = {
    topo: 'Oi, Sabor da Cor! Vim pelo site. Quais sabores de fruta vocês têm hoje?',
    evento: 'Oi, Sabor da Cor! Vim pelo site. Queria levar o sorvete de vocês pra um evento. Data: __ · Lugar: __ · Pessoas: __. Como funciona?',
    visite: 'Oi, Sabor da Cor! Vim pelo site. Qual o horário de vocês hoje aí na Gonzaguinha?',
    fim: 'Oi, Sabor da Cor! Vim pelo site. Quais sabores de fruta vocês têm hoje?',
    flutua: 'Oi, Sabor da Cor! Vim pelo site. Quais sabores de fruta vocês têm hoje?',
  };
  $$('[data-zap]').forEach(a => { a.href = zap(MSG[a.dataset.zap] || MSG.topo); });

  /* ---------- rolagem suave só no computador ---------- */
  let lenis = null;
  if (fino && !reduz && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    lenis.stop();
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const alvo = $(a.getAttribute('href')); if (alvo) { e.preventDefault(); lenis.scrollTo(alvo, { duration: 1.4 }); } }));
  }

  /* =================================================================
   * 00 · ABERTURA: o contorno do selo se desenha pelo carregamento real
   * ================================================================= */
  const ab = $('#abertura'), contorno = $('#ab-contorno'), cheio = $('#ab-cheio'), pct = $('#ab-pct');
  contorno.setAttribute('d', window.MARCA_D); cheio.setAttribute('d', window.MARCA_D);
  const L = contorno.getTotalLength();
  contorno.style.strokeDasharray = L; contorno.style.strokeDashoffset = L;

  // imagens das partículas (entram na contagem do carregamento)
  const palcoFruta = $('#fruta .palco');
  const fotos = [];
  FRUTAS.forEach(f => [f.a, f.b].forEach(src => {
    const im = new Image(); im.className = 'img-real'; im.alt = ''; im.decoding = 'async'; im.src = src;
    palcoFruta.insertBefore(im, $('.cap', palcoFruta)); fotos.push(im);
  }));
  const pesos = [...fotos, ...$$('img')].filter((v, i, a) => a.indexOf(v) === i && v.loading !== 'lazy');
  let carregado = 0, total = pesos.length + 1, mostrado = 0, terminou = false;
  const conta = () => { carregado++; };
  pesos.forEach(im => { if (im.complete) conta(); else { im.addEventListener('load', conta, { once: true }); im.addEventListener('error', conta, { once: true }); } });
  document.fonts.ready.then(conta);
  const t0 = performance.now();
  (function loader() {
    const real = carregado / total, tempo = performance.now() - t0;
    const alvo = Math.min(real, tempo / 900); // nunca mais rápido que 0,9 s (o desenho precisa ser visto)
    mostrado += (alvo - mostrado) * (reduz ? 1 : .12);
    if (tempo > 7000) mostrado = 1;
    contorno.style.strokeDashoffset = (L * (1 - mostrado)).toFixed(1);
    pct.textContent = Math.round(mostrado * 100) + '%';
    if (mostrado > .995 && !terminou) { terminou = true; abrir(); return; }
    requestAnimationFrame(loader);
  })();

  function abrir() {
    const selo = $('#selo'), r = selo.getBoundingClientRect();
    const raio = r.width / 2;
    const svgAb = $('svg', ab), rs = svgAb.getBoundingClientRect(), rm = $('svg', selo).getBoundingClientRect();
    const tl = gsap.timeline({ onComplete: () => { ab.remove(); document.documentElement.classList.remove('abrindo'); if (lenis) lenis.start(); ScrollTrigger.refresh(); } });
    if (reduz) { tl.to(ab, { opacity: 0, duration: .3 }); entrarTopo(0); return; }
    tl.to(cheio, { opacity: 1, duration: .35, ease: 'power2.out' })
      .to(contorno, { opacity: 0, duration: .3 }, '<')
      .to(pct.parentNode, { opacity: 0, y: 10, duration: .3 }, '<')
      // a tela inteira encolhe até virar o selo do topo (mesma cor, mesmo lugar): continuidade, sem fade
      .fromTo(ab, { clipPath: `inset(0px 0px 0px 0px round 0px)` }, {
        clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round ${raio}px)`,
        duration: 1.15, ease: 'expo.inOut'
      }, '+=.15')
      .to(svgAb, {
        x: (rm.left + rm.width / 2) - (rs.left + rs.width / 2), y: (rm.top + rm.height / 2) - (rs.top + rs.height / 2),
        scale: rm.width / rs.width, duration: 1.15, ease: 'expo.inOut'
      }, '<');
    entrarTopo(1.5);
  }
  function entrarTopo(atraso) {
    gsap.from('.topo-txt .m > span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .08, delay: atraso });
    gsap.from('.topo-txt p, .topo-txt .linha, .fatos span, .dica', { y: 24, opacity: 0, duration: .9, ease: 'expo.out', stagger: .06, delay: atraso + .2 });
    gsap.from('.selo .nome', { opacity: 0, y: 14, duration: .8, ease: 'expo.out', delay: atraso - .2 });
    gsap.from('#nav', { yPercent: -120, duration: .9, ease: 'expo.out', delay: atraso + .1 });
  }

  /* ---------- selo: inclina com o dedo/mouse e com o giro do celular; sobe com a rolagem ---------- */
  const selo = $('#selo');
  const sx = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { sx.tx = (e.clientX / innerWidth - .5) * 2; sx.ty = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; sx.tx = clamp(e.gamma / 25, -1, 1); sx.ty = clamp((e.beta - 45) / 25, -1, 1); }, { passive: true });
  let rolTopo = 0;
  ScrollTrigger.create({ trigger: '#topo', start: 'top top', end: 'bottom top', onUpdate: s => { rolTopo = s.progress; } });
  gsap.ticker.add(() => {
    sx.x += (sx.tx - sx.x) * .08; sx.y += (sx.ty - sx.y) * .08;
    const base = celular() ? 'translateX(-50%)' : 'translateY(-54%)';
    selo.style.transform = `${base} translateY(${(-rolTopo * 30).toFixed(1)}vh) perspective(900px) rotateY(${(sx.x * 9).toFixed(2)}deg) rotateX(${(-sx.y * 7).toFixed(2)}deg) rotate(${(rolTopo * -10).toFixed(2)}deg)`;
  });

  /* ---------- menu some ao descer e volta ao subir; botão flutuante ---------- */
  const nav = $('#nav'), flutua = $('#flutua');
  let ultY = 0;
  const gestos = ['#topo', '#cores', '#pedido', '#fim'].map(s => $(s));
  function aoRolar() {
    const y = scrollY;
    nav.classList.toggle('some', y > ultY && y > innerHeight * .6);
    ultY = y;
    const meio = innerHeight * .6;
    const emGesto = gestos.some(el => { const r = el.getBoundingClientRect(); return r.top < meio && r.bottom > meio; });
    flutua.classList.toggle('escondido', emGesto);
  }
  addEventListener('scroll', aoRolar, { passive: true });

  /* =================================================================
   * 02 · MANIFESTO: palavras acendem com a rolagem; o selo do fundo se desenha
   * ================================================================= */
  (function () {
    const frase = $('#frase');
    // quebra em palavras preservando os <span class="it">
    const ws = [];
    [...frase.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach(p => { if (!p) return; if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p)); else { const s = document.createElement('span'); s.textContent = p; s.style.display = 'inline-block'; frag.appendChild(s); ws.push(s); } });
        frase.replaceChild(frag, n);
      } else { n.style.display = 'inline-block'; ws.push(n); }
    });
    gsap.set(ws, { opacity: .14 });
    gsap.timeline({ scrollTrigger: { trigger: frase, start: 'top 82%', end: 'bottom 45%', scrub: .6 } })
      .to(ws, { opacity: 1, stagger: .1, ease: 'none', duration: .3 });
    const esp = $('#manifesto .espiral-fundo path'); const Le = esp.getTotalLength();
    gsap.fromTo(esp, { strokeDasharray: Le, strokeDashoffset: Le }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 30%', scrub: true } });
    gsap.to('#manifesto .espiral-fundo', { rotate: 18, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top bottom', end: 'bottom top', scrub: true } });
  })();

  /* =================================================================
   * 03 · DA FRUTA À PALETA (partículas, scrub)
   * ================================================================= */
  (function () {
    const P = window.PARTICULAS;
    if (P && P.iniciar) P.iniciar(fotos);
    const sec = $('#fruta'), olho = $('#fr-olho'), titulo = $('#fr-titulo'), sub = $('#fr-sub'), estado = $('#fr-estado'), barra = $('#fr-barra');
    const etapas = $$('#fr-etapas li');
    let cap = -1;
    const SEG = FRUTAS.length * 2 - 1;
    function trocarCap(i) {
      if (i === cap) return; const ant = cap; cap = i;
      const f = FRUTAS[i];
      etapas.forEach((li, j) => li.classList.toggle('on', j === i));
      const sobe = ant < i ? 1 : -1;
      gsap.to([titulo, sub], { yPercent: -110 * sobe, duration: .28, ease: 'power3.in', onComplete: () => {
        olho.textContent = String(i + 1).padStart(2, '0') + ' · ' + f.nome;
        titulo.textContent = f.titulo; sub.textContent = f.sub;
        gsap.fromTo([titulo, sub], { yPercent: 110 * sobe }, { yPercent: 0, duration: .6, ease: 'expo.out', stagger: .05 });
      } });
    }
    ScrollTrigger.create({
      trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: s => {
        const p = clamp(s.progress * (SEG + .5) - .2, 0, SEG);
        P && P.set(p);
        const k = Math.min(Math.floor(p), SEG - 1), f = p - k;
        // fundo: passa da cor de uma fruta pra outra só nos trechos "sorvete → próxima fruta"
        const ci = Math.floor(k / 2), impar = k % 2 === 1;
        const tc = impar ? gsap.parseEase('power2.inOut')(clamp((f - .2) / .6, 0, 1)) : 0;
        const A = FRUTAS[ci], B = FRUTAS[Math.min(ci + 1, FRUTAS.length - 1)];
        sec.style.setProperty('--c-fundo', mistura(A.fundo, B.fundo, tc));
        sec.style.setProperty('--c-tinta', mistura(A.tinta, B.tinta, tc));
        trocarCap(Math.min(FRUTAS.length - 1, Math.floor((p + .6) / 2)));
        let txt;
        if (!impar) txt = f < .16 ? 'fruta' : f < .86 ? 'virando sorvete' : 'sorvete';
        else txt = f < .5 ? 'sorvete' : 'próxima fruta';
        if (p >= SEG) txt = 'sorvete';
        if (estado.textContent !== txt) estado.textContent = txt;
        barra.style.setProperty('--p', (p / SEG).toFixed(3));
      }
    });
  })();

  /* =================================================================
   * 04 · RÓTULO: os aditivos são riscados e caem; fica a fruta
   * ================================================================= */
  (function () {
    const xs = $$('#ingr .x'), fica = $('#ingr .fica');
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#rotulo', start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true } });
    xs.forEach((x, i) => {
      const at = i * .5;
      tl.to(x, { '--s': 1, duration: .3, ease: 'power2.out' }, at)
        .to(x, { y: () => -innerHeight * (.18 + Math.random() * .12), x: () => (Math.random() - .5) * 160, rotation: () => (Math.random() - .5) * 50, duration: .6, ease: 'power2.in' }, at + .3)
        .to(x, { opacity: 0, duration: .25, ease: 'none' }, at + .38);
    });
    // a fruta vai pro começo da lista e cresce: é o único ingrediente que sobra
    const fim = xs.length * .5 + .1;
    tl.to(fica, { x: () => xs[0].offsetLeft - fica.offsetLeft, y: () => xs[0].offsetTop - fica.offsetTop, duration: .7, ease: 'expo.inOut' }, fim)
      .fromTo(fica, { scale: 1, transformOrigin: '0% 70%' }, { scale: 2.1, duration: .7, ease: 'back.out(1.6)' }, fim + .45);
    gsap.from('.etiqueta', { rotate: -3, y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#rotulo', start: 'top 70%' } });
  })();

  /* faixa que acelera com a rolagem (kit GuDev, de ScrollVelocity do React Bits) */
  if (window.GD) GD.marquee($('#faixa'), { vel: 60 });

  /* =================================================================
   * 05 · RODA DAS CORES (geometria e tempos do MotionSites Gelatolab)
   * hold 1400 ms + giro 500 ms cubic-bezier(.42,0,.58,1); anel gira junto; fundo e tinta cruzam
   * ================================================================= */
  const roda = (function () {
    const sec = $('#cores'), anel = $('#anel'), bg = $('#roda-bg'), tituloCor = $('#titulo-cor'), nomeCor = $('#nome-cor'), frutasCor = $('#frutas-cor'), bol = $('#bolinhas');
    const n = CORES.length, STEP = 360 / n;
    const itens = CORES.map(c => {
      const d = document.createElement('div'); d.className = 'item';
      d.innerHTML = `<span class="gota"></span><img src="${c.img}" alt="" decoding="async">`;
      anel.appendChild(d); return d;
    });
    CORES.forEach((c, i) => {
      const b = document.createElement('button'); b.style.setProperty('--c', c.c); b.setAttribute('aria-label', c.nome);
      b.addEventListener('click', () => irPara(i, true)); bol.appendChild(b);
    });
    // bezier(.42,0,.58,1) resolvido por Newton (como no prompt do Gelatolab)
    const bez = (x1, y1, x2, y2) => t => {
      const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
      let u = t; for (let i = 0; i < 6; i++) { const x = ((ax * u + bx) * u + cx) * u - t, dx = (3 * ax * u + 2 * bx) * u + cx; if (Math.abs(dx) < 1e-6) break; u -= x / dx; }
      return ((ay * u + by) * u + cy) * u;
    };
    const EASE = bez(.42, 0, .58, 1);
    let p = 0, u = 1, G = {};
    function layout() {
      const W = sec.clientWidth, H = sec.clientHeight;
      const retrato = W / H < .9;
      if (retrato) { u = Math.min(W / 390, H / 760); G = { R: 205, big: 250, small: 140, fw: W / u, bowlY: H / u * .44 }; }
      else { u = Math.min(W / 1440, H / 900); G = { R: 430, big: 470, small: 292, fw: W / u, bowlY: H / u * .5 }; }
      G.cx = G.fw / 2; G.cy = G.bowlY - G.R;
      const size = G.big / .985;
      itens.forEach(el => { el.style.width = el.style.height = size * u + 'px'; });
      const D = 2 * G.R / .8827;
      Object.assign(bg.style, { width: D * u + 'px', height: D * u + 'px', left: 0, top: 0 });
      G.D = D;
      desenhar();
    }
    function desenhar() {
      const size = G.big / .985;
      itens.forEach((el, i) => {
        let diff = ((i - p) % n + n) % n; if (diff >= n / 2) diff -= n;
        const ang = (90 - diff * STEP) * Math.PI / 180;
        const x = G.cx + G.R * Math.cos(ang), y = G.cy + G.R * Math.sin(ang);
        const ad = Math.abs(diff);
        const sc = ad <= 1 ? 1 + (G.small / G.big - 1) * ad : G.small / G.big - (ad - 1) * .08;
        el.style.transform = `translate(${((x - size / 2) * u).toFixed(1)}px,${((y - size / 2) * u).toFixed(1)}px) scale(${Math.max(sc, .01).toFixed(3)}) rotate(${((p - i) * STEP * .35).toFixed(1)}deg)`;
        el.style.zIndex = 4 + Math.round(100 - ad * 20);
      });
      bg.style.transform = `translate(${((G.cx - G.D / 2) * u).toFixed(1)}px,${((G.cy - G.D / 2) * u).toFixed(1)}px) rotate(${(p * STEP).toFixed(1)}deg)`;
      // cores, nome (sobe e some na 1ª metade, entra de baixo na 2ª)
      const k = ((Math.floor(p) % n) + n) % n, t = p - Math.floor(p), k2 = (k + 1) % n;
      sec.style.setProperty('--r-fundo', mistura(CORES[k].fundo, CORES[k2].fundo, t));
      sec.style.setProperty('--r-tinta', mistura(CORES[k].tinta, CORES[k2].tinta, t));
      const atual = t < .5 ? CORES[k] : CORES[k2];
      const o = t < .5 ? 1 - 2 * t : 1 - 2 * (1 - t), dy = t < .5 ? -2 * t * 8 : 2 * (1 - t) * 8;
      if (frutasCor.textContent !== atual.frutas || nomeCor.textContent !== atual.nome) { nomeCor.textContent = atual.nome; frutasCor.textContent = atual.frutas; tituloCor.textContent = atual.nome.toUpperCase(); }
      [nomeCor, frutasCor].forEach(e => { e.style.opacity = o.toFixed(3); e.style.transform = `translateY(${(dy * u).toFixed(1)}px)`; });
      tituloCor.style.opacity = (.12 + .88 * o).toFixed(3);
      tituloCor.style.transform = `translateX(-50%) translateY(${(dy * u * 3).toFixed(1)}px)`;
      const sel = Math.round(((p % n) + n) % n) % n;
      $$('button', bol).forEach((b, i) => b.setAttribute('aria-current', i === sel ? 'true' : 'false'));
    }
    let anim = null;
    function tween(de, para, ms) {
      if (anim) anim.kill();
      const o = { t: 0 };
      anim = gsap.to(o, { t: 1, duration: reduz ? .001 : ms / 1000, ease: 'none', onUpdate: () => { p = de + (para - de) * EASE(o.t); desenhar(); } });
    }
    function irPara(i, manual) {
      if (manual) parar();
      const atual = Math.round(p), base = ((atual % n) + n) % n;
      let d = i - base; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      tween(p, atual + d, 500 + Math.abs(d) * 90);
    }
    const passo = s => { parar(); tween(p, Math.round(p) + s, 500); };
    $('#cor-prox').addEventListener('click', () => passo(1));
    $('#cor-ant').addEventListener('click', () => passo(-1));
    sec.addEventListener('keydown', e => { if (e.key === 'ArrowRight') passo(1); if (e.key === 'ArrowLeft') passo(-1); });
    // giro sozinho (1,4 s parado + 0,5 s girando) até a pessoa mexer
    let auto = !reduz, visivel = false, relogio = null;
    function ciclo() { clearTimeout(relogio); if (!auto || !visivel) return; relogio = setTimeout(() => { tween(p, Math.round(p) + 1, 500); ciclo(); }, 1900); }
    function parar() { auto = false; clearTimeout(relogio); }
    new IntersectionObserver(es => { visivel = es[0].isIntersecting; ciclo(); }, { threshold: .4 }).observe(sec);
    // arrastar o anel (com inércia e trava no item mais perto)
    let arr = null;
    anel.addEventListener('pointerdown', e => { parar(); if (anim) anim.kill(); arr = { x: e.clientX, p0: p, v: 0, ux: e.clientX, ut: performance.now() }; anel.setPointerCapture(e.pointerId); });
    anel.addEventListener('pointermove', e => {
      if (!arr) return;
      const now = performance.now(), dx = e.clientX - arr.x;
      p = arr.p0 - dx / (sec.clientWidth * (celular() ? .42 : .3));
      arr.v = -(e.clientX - arr.ux) / Math.max(now - arr.ut, 1) / (sec.clientWidth * .3) * 1000; arr.ux = e.clientX; arr.ut = now;
      desenhar();
    });
    const soltar = () => { if (!arr) return; const alvo = Math.round(p + clamp(arr.v * .18, -1.5, 1.5)); arr = null; tween(p, alvo, 520); };
    anel.addEventListener('pointerup', soltar); anel.addEventListener('pointercancel', soltar);
    // toque num item lateral leva ele pro meio
    anel.addEventListener('click', e => {
      const r = anel.getBoundingClientRect(), x = e.clientX - r.left;
      if (Math.abs(x - r.width / 2) > r.width * .22) passo(x > r.width / 2 ? 1 : -1);
    });
    addEventListener('resize', layout); layout();
    gsap.from(sec.querySelector('.cab h2'), { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 70%' } });
    return { atual: () => CORES[Math.round(((p % n) + n) % n) % n], item: () => itens[Math.round(((p % n) + n) % n) % n] };
  })();

  /* =================================================================
   * 06 · RAIZ: grafismo com as espirais do selo se desenhando
   * ================================================================= */
  (function () {
    const svg = $('#grafismo'); const NS = 'http://www.w3.org/2000/svg';
    svg.setAttribute('viewBox', '0 0 1600 1000');
    const defs = document.createElementNS(NS, 'defs'); const base = document.createElementNS(NS, 'path');
    base.setAttribute('id', 'gm'); base.setAttribute('d', window.MARCA_D); defs.appendChild(base); svg.appendChild(defs);
    const g = document.createElementNS(NS, 'g'); svg.appendChild(g);
    g.setAttribute('fill', 'none'); g.setAttribute('stroke', '#ffb21c'); g.setAttribute('stroke-width', '5'); g.setAttribute('fill-rule', 'evenodd');
    const cols = 7, lins = 4;
    for (let y = 0; y < lins; y++) for (let x = 0; x < cols; x++) {
      const us = document.createElementNS(NS, 'use'); us.setAttribute('href', '#gm');
      const s = .17, ox = x * 240 + (y % 2) * 120 - 60, oy = y * 270 - 40;
      us.setAttribute('transform', `translate(${ox} ${oy}) scale(${s}) rotate(${(x + y) % 2 ? 180 : 0} 510 600)`);
      g.appendChild(us);
    }
    const Lg = base.getTotalLength();
    gsap.fromTo(base, { strokeDasharray: Lg, strokeDashoffset: Lg }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '#raiz', start: 'top 85%', end: 'center 40%', scrub: true } });
    gsap.from('#raiz blockquote .m > span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '#raiz blockquote', start: 'top 78%' } });
    gsap.from('.pilar', { x: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.pilares', start: 'top 82%' } });
    if (window.GD) $$('.pilar').forEach(el => GD.tilt(el, { max: 8 }));
  })();

  /* =================================================================
   * 07 · PEDIDO → WhatsApp
   * ================================================================= */
  const pedido = (function () {
    const lista = [], ul = $('#c-lista'), prev = $('#c-previa'), env = $('#c-enviar'), total = $('#c-total'), navQ = $('#nav-qtd');
    let jeito = 'paleta', cor = CORES[0].id, q = 1;
    const chCor = $('#ch-cor');
    CORES.forEach((c, i) => {
      const b = document.createElement('button'); b.className = 'chip'; b.dataset.v = c.id; b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      b.innerHTML = `<i style="--c:${c.c};background:${c.c}"></i>${c.nome}`; chCor.appendChild(b);
    });
    function grupo(el, set) { el.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; $$('.chip', el).forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); set(b.dataset.v); }); }
    grupo($('#ch-jeito'), v => jeito = v); grupo(chCor, v => cor = v);
    $('#q-mais').addEventListener('click', () => { q = Math.min(30, q + 1); $('#q-n').textContent = q; });
    $('#q-menos').addEventListener('click', () => { q = Math.max(1, q - 1); $('#q-n').textContent = q; });
    function adicionar(j, c, n) {
      const ex = lista.find(x => x.j === j && x.c === c);
      if (ex) ex.n += n; else lista.push({ j, c, n });
      render();
      navQ.classList.add('pula'); setTimeout(() => navQ.classList.remove('pula'), 300);
    }
    $('#add').addEventListener('click', () => adicionar(jeito, cor, q));
    $('#c-nome').addEventListener('input', render); $('#c-modo').addEventListener('change', render);
    function texto() {
      const nome = $('#c-nome').value.trim();
      const linhas = lista.map(x => { const c = CORES.find(k => k.id === x.c); return `• ${x.n} ${x.j}${x.n > 1 && !/sorvete/.test(x.j) ? '' : ''} · cor ${c.nome.toLowerCase()}`; });
      return `Oi, Sabor da Cor! Vim pelo site e montei um pedido:\n${linhas.join('\n')}\nQuais sabores dessas cores vocês têm hoje? E quanto fica?\nQueria ${$('#c-modo').value}.` + (nome ? `\nMeu nome é ${nome}.` : '');
    }
    function render() {
      const n = lista.reduce((s, x) => s + x.n, 0);
      navQ.textContent = n; total.textContent = n + (n === 1 ? ' item' : ' itens');
      if (!lista.length) { ul.innerHTML = '<li class="vazio" style="display:block;background:none;animation:none">Nada ainda. Escolha um jeito e uma cor.</li>'; prev.textContent = 'A mensagem aparece aqui antes de ir pro WhatsApp.'; env.setAttribute('aria-disabled', 'true'); env.href = '#'; return; }
      ul.innerHTML = '';
      lista.forEach((x, i) => {
        const c = CORES.find(k => k.id === x.c);
        const li = document.createElement('li');
        li.innerHTML = `<i style="background:${c.c}"></i><span>${x.n}× ${x.j} · ${c.nome.toLowerCase()}</span><button aria-label="Tirar">×</button>`;
        li.querySelector('button').addEventListener('click', () => { lista.splice(i, 1); render(); });
        ul.appendChild(li);
      });
      const t = texto(); prev.textContent = t; env.href = zap(t); env.setAttribute('aria-disabled', 'false');
    }
    render();
    return { adicionar };
  })();

  // "Quero essa cor": a foto voa até o pedido do menu
  $('#quero').addEventListener('click', () => {
    const c = roda.atual(), img = $('img', roda.item()), alvo = $('#nav-pedido');
    pedido.adicionar('paleta', c.id, 1);
    $$('#ch-cor .chip').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === c.id ? 'true' : 'false'));
    nav.classList.remove('some');
    if (reduz || !img) return;
    const a = img.getBoundingClientRect(), b = alvo.getBoundingClientRect();
    const voo = img.cloneNode(); Object.assign(voo.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', zIndex: 500, pointerEvents: 'none', objectFit: 'contain' });
    document.body.appendChild(voo);
    gsap.to(voo, { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2), scale: 40 / a.width, rotation: 25, duration: .85, ease: 'power3.in', onComplete: () => voo.remove() });
    gsap.to('#quero span', { keyframes: [{ y: -6, duration: .15 }, { y: 0, duration: .3, ease: 'back.out(3)' }] });
    $('#quero span').textContent = 'No pedido! Mais uma?';
    setTimeout(() => { $('#quero span').textContent = 'Quero essa cor'; }, 1800);
  });

  /* =================================================================
   * 08 · VISITE: a onda sobe e revela a praia (clip-path com a borda em onda)
   * ================================================================= */
  (function () {
    const path = $('#onda-path'), img = $('#visite .foto img'), cartao = $('#cartao'), tit = $('#visite .titulo-praia');
    function onda(q) {
      const topo = 1.04 - q * 1.2, amp = .035 * (1 - q * .7), fase = q * 9;
      let d = 'M0,1.01 L0,' + (topo + Math.sin(fase) * amp).toFixed(4);
      for (let i = 1; i <= 24; i++) { const x = i / 24; d += ' L' + x.toFixed(4) + ',' + (topo + Math.sin(fase + x * 7.5) * amp + Math.sin(fase * .6 + x * 15) * amp * .3).toFixed(4); }
      path.setAttribute('d', d + ' L1,1.01 Z');
      img.style.transform = `scale(${(1.18 - q * .12).toFixed(3)})`;
      const k = clamp((q - .55) / .35, 0, 1);
      cartao.style.opacity = k.toFixed(3); cartao.style.transform = `translateY(${((1 - k) * 40).toFixed(1)}px)`;
      const k2 = clamp((q - .4) / .35, 0, 1);
      tit.style.opacity = k2.toFixed(3); tit.style.transform = `translateY(${((1 - k2) * 60).toFixed(1)}px)`;
    }
    onda(0);
    ScrollTrigger.create({ trigger: '#visite', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => onda(s.progress) });
  })();

  /* =================================================================
   * 09 · FIM: o "SABOR" derrete com a rolagem
   * ================================================================= */
  (function () {
    const pingos = [];
    $$('#derrete .l').forEach((l, i) => {
      const n = 2 + (i % 2);
      for (let j = 0; j < n; j++) {
        const s = document.createElement('span'); s.className = 'pingo';
        s.style.left = (12 + Math.random() * 62) + '%'; s.style.setProperty('--h', (.25 + Math.random() * .6).toFixed(2) + 'em');
        s.style.width = (.07 + Math.random() * .08).toFixed(3) + 'em';
        l.appendChild(s); pingos.push(s);
      }
    });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#derrete', start: 'top 95%', end: 'bottom 60%', scrub: .8 } });
    pingos.forEach((s, i) => tl.fromTo(s, { '--d': 0 }, { '--d': 1, duration: .6 + Math.random() * .6, ease: 'power2.in' }, Math.random() * .5));
    tl.fromTo('#derrete .l', { scaleY: 1, transformOrigin: '50% 0%' }, { scaleY: 1.06, stagger: .05, duration: .8, ease: 'sine.inOut' }, 0);
  })();

  /* ---------- cursor e faísca de cor no clique ---------- */
  if (fino && !reduz) {
    const cur = $('#cursor'); let mx = -100, my = -100, cx = -100, cy = -100;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    gsap.ticker.add(() => { cx += (mx - cx) * .22; cy += (my - cy) * .22; cur.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`; });
    $$('#sorvete, #anel').forEach(el => { el.addEventListener('pointerenter', () => cur.classList.add('grande')); el.addEventListener('pointerleave', () => cur.classList.remove('grande')); });
  }
  if (window.GD) GD.clickSpark(document.body, { cor: '#ffb21c', n: 10, raio: 38 });
  aoRolar();
})();
