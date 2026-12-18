/* GT3 RS · The Art of Performance — orquestração.
   GSAP 3.13 + ScrollTrigger + Lenis. Seções presas usam sticky (não pin) e progresso do ScrollTrigger. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IMG = window.__IMG || {};
  function src(n) { return IMG[n] || ('img/' + n); }
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MOB = function () { return innerWidth < 900; };
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'expo.out' });
  history.scrollRestoration = 'manual'; scrollTo(0, 0);

  /* ---------- rolagem suave ---------- */
  var lenis = null;
  if (!RM && window.Lenis) {
    lenis = new Lenis({ lerp: .09, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    lenis.stop();
  }
  function irPara(alvo) {
    var el = alvo === 'topo' ? 0 : document.getElementById(alvo);
    if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    else if (el === 0) scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }

  /* ---------- WebGL ---------- */
  var canvasH = $('#heroi'), heroi = null;
  try { heroi = window.Heroi && Heroi(canvasH, src('hero.webp'), src('hero-prof.png'), function () { pronto.heroi = true; checa(); }); } catch (e) { console.warn(e); heroi = null; }
  if (!heroi) { document.documentElement.classList.add('sem-gl'); $('#heroiReserva').style.backgroundImage = 'url(' + src('hero.webp') + ')'; canvasH.style.display = 'none'; }
  var tunel = null;
  try { tunel = window.Tunel && Tunel($('#tunelgl')); } catch (e) { console.warn(e); tunel = null; }
  if (!tunel) { $('#tunelgl').style.display = 'none'; }

  /* ---------- carregamento ---------- */
  var barra = $('#barra'), bootNum = $('#bootNum');
  var pronto = { heroi: !heroi, fontes: false, tempo: false };
  var carga = { v: 0 }, alvoCarga = 0;
  document.fonts && document.fonts.ready.then(function () { pronto.fontes = true; checa(); });
  setTimeout(function () { pronto.fontes = true; checa(); }, 2500);
  setTimeout(function () { pronto.tempo = true; checa(); }, RM ? 0 : 900);
  setTimeout(function () { pronto.heroi = true; checa(); }, 9000); // nunca prender a página
  function contar() { var n = 0, k; for (k in pronto) n += pronto[k] ? 1 : 0; return n / 3; }
  var BW = Math.min(innerWidth * .36, 420);
  gsap.set(barra, { x: (innerWidth - BW) / 2, y: innerHeight / 2, width: BW, scaleX: 0 });
  var tickCarga = gsap.ticker.add(function () {
    alvoCarga = contar(); carga.v += (alvoCarga - carga.v) * .08;
    gsap.set(barra, { scaleX: carga.v });
    bootNum.textContent = String(Math.round(carga.v * 100)).padStart(3, '0');
  });
  var abriu = false;
  function checa() {
    if (abriu || contar() < 1) return;
    abriu = true;
    setTimeout(abrir, 350);
  }

  function ajustaTitulo(h1, max) { // maior largura (eixo wdth) que cabe
    var w = max; h1.style.fontVariationSettings = '"wdth" ' + w;
    var lim = h1.parentElement.clientWidth;
    while (w > 25 && Math.max.apply(null, $$('.mask>span', h1).map(function (s) { return s.scrollWidth; })) > lim) { w -= 4; h1.style.fontVariationSettings = '"wdth" ' + w; }
    return w;
  }

  function abrir() {
    gsap.ticker.remove(tickCarga);
    gsap.set(barra, { scaleX: 1 });
    bootNum.textContent = '100';
    var h1 = $('#introH1'), wFinal = ajustaTitulo(h1, MOB() ? 70 : 112);
    h1.style.fontVariationSettings = '"wdth" 25';
    var tl = gsap.timeline({ onComplete: function () { lenis && lenis.start(); document.body.style.overflow = ''; } });
    document.body.style.overflow = 'hidden';
    if (heroi) {
      var L = heroi.lanterna();
      tl.to(barra, { x: L.x, y: L.y - 1, width: L.w, duration: RM ? 0 : 1.25, ease: 'expo.inOut' })
        .to('#boot', { opacity: 0, duration: RM ? 0 : .9, ease: 'power2.inOut' }, RM ? 0 : .55)
        .to(heroi.est, { revela: 1, duration: RM ? 0 : 3.2, ease: 'power2.inOut' }, RM ? 0 : 1.05)
        .to(barra, { opacity: 0, duration: RM ? 0 : .8, ease: 'power1.in' }, RM ? 0 : 1.4);
    } else {
      tl.to('#boot', { opacity: 0, duration: .6 }).to(barra, { opacity: 0, duration: .3 }, 0);
    }
    tl.add('texto', RM ? 0 : 2.1)
      .from('#introH1 .mask>span', { yPercent: 130, duration: RM ? 0 : 1.4, stagger: .12 }, 'texto')
      .to({ w: 25 }, { w: wFinal, duration: RM ? 0 : 2.2, ease: 'expo.out', onUpdate: function () { h1.style.fontVariationSettings = '"wdth" ' + this.targets()[0].w.toFixed(1); } }, 'texto')
      .to(['#introTopo', '#introSub', '#rolar', '#introPre'], { opacity: 1, duration: RM ? 0 : 1.2, stagger: .08, ease: 'power2.out' }, RM ? 0 : 2.5)
      .to(['#nav', '.aviso'], { opacity: 1, duration: RM ? 0 : 1, ease: 'power2.out' }, RM ? 0 : 2.6)
      .set('#boot', { display: 'none' });
    iniciarRolagem();
  }

  /* ---------- ticker único ---------- */
  var vis = { heroi: true, tunel: false, motor: false };
  gsap.ticker.add(function (t) {
    var ms = t * 1000;
    if (lenis) lenis.raf(ms);
    if (heroi && vis.heroi) heroi.quadro(ms);
    if (tunel && vis.tunel) tunel.quadro(ms);
    if (vis.tunel) hudTunel();
  });
  gsap.ticker.lagSmoothing(0);

  /* paralaxe por ponteiro e giro do celular */
  addEventListener('pointermove', function (e) {
    var x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1;
    if (heroi) { heroi.est.tmx = x; heroi.est.tmy = y; }
    if (tunel) { tunel.est.tmx = x; tunel.est.tmy = y; }
  }, { passive: true });
  addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    var x = Math.max(-1, Math.min(1, e.gamma / 25)), y = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
    if (heroi) { heroi.est.tmx = x; heroi.est.tmy = y; }
    if (tunel) { tunel.est.tmx = x; tunel.est.tmy = y * .5; }
  }, { passive: true });

  /* ---------- nav, índice, som ---------- */
  var capN = $('#capN'), capT = $('#capT'), capAtual = '';
  function mudaCap(c) {
    if (c === capAtual) return; capAtual = c;
    var p = c.split('|');
    gsap.to([capN, capT], { yPercent: -110, opacity: 0, duration: RM ? 0 : .25, ease: 'power3.in', onComplete: function () {
      capN.textContent = p[0]; capT.textContent = p[1];
      gsap.fromTo([capN, capT], { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: RM ? 0 : .6, stagger: .04 });
    } });
  }
  var dlg = $('#indice');
  $('#btnIndice').addEventListener('click', function () { dlg.showModal(); lenis && lenis.stop(); });
  dlg.addEventListener('close', function () { lenis && lenis.start(); });
  $$('[data-fechar]').forEach(function (b) { b.addEventListener('click', function () { b.closest('dialog').close(); }); });
  $$('[data-ir]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var d = a.closest('dialog'); if (d) d.close();
      var alvo = a.getAttribute('data-ir');
      irPara(alvo);
      if (alvo === 'topo' && a.closest('.fim') && heroi) { // "Ligar de novo": apaga e acende
        setTimeout(function () { heroi.est.revela = 0; gsap.to(heroi.est, { revela: 1, duration: 3, ease: 'power2.inOut', delay: .4 }); }, 1300);
      }
    });
  });
  var btnSom = $('#btnSom');
  btnSom.addEventListener('click', function () {
    var on = !Som.ligado(); Som.ligar(on);
    btnSom.setAttribute('aria-pressed', on); btnSom.setAttribute('aria-label', on ? 'Desligar o som' : 'Ligar o som');
    btnSom.classList.toggle('som-on', on);
  });

  /* ---------- títulos em máscara ---------- */
  function mascaras(raiz) {
    var spans = $$('.cab h2 .mask>span', raiz);
    if (!spans.length || RM) return;
    gsap.from(spans, { yPercent: 130, duration: 1.3, stagger: .1, scrollTrigger: { trigger: spans[0].closest('.cab'), start: 'top 78%' } });
    var p = $('.cab p', raiz); if (p) gsap.from(p, { y: 24, opacity: 0, duration: 1.2, delay: .25, scrollTrigger: { trigger: p, start: 'top 85%' } });
  }

  function iniciarRolagem() {
    /* progresso geral + capítulo */
    gsap.to('#prog', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 0, end: 'max', scrub: true } });
    $$('[data-cap]').forEach(function (s) {
      ScrollTrigger.create({ trigger: s, start: 'top 50%', end: 'bottom 50%', onToggle: function (st) { if (st.isActive) mudaCap(s.getAttribute('data-cap')); } });
    });
    $$('section').forEach(mascaras);

    /* 01 intro */
    ScrollTrigger.create({ trigger: '#topo', start: 'top top', end: 'bottom bottom', onToggle: function (st) { vis.heroi = st.isActive || st.progress < .02; },
      onUpdate: function (st) {
        var p = st.progress;
        if (heroi) { heroi.est.dolly = .38 * sm(p / .8); heroi.est.zoom = 1 + .06 * sm(p / .8); heroi.est.saida = .9 * sm((p - .78) / .22); }
        gsap.set('.titulo', { y: -innerHeight * .18 * sm(p / .35), opacity: 1 - sm((p - .05) / .25) });
        gsap.set(['#introTopo', '#rolar'], { opacity: Math.min(1, 1 - sm(p / .12)) });
        var f = sm((p - .32) / .12) * (1 - sm((p - .66) / .12));
        gsap.set('#introFala', { opacity: f, y: (1 - sm((p - .32) / .14)) * 30 - sm((p - .66) / .2) * 30 });
      } });

    /* 02 exterior */
    exterior();
    /* 03 túnel */
    ScrollTrigger.create({ trigger: '#aero', start: 'top bottom', end: 'bottom top', onToggle: function (st) { vis.tunel = st.isActive; if (tunel) tunel.est.vivo = st.isActive; if (!st.isActive) Som.vento(0); } });
    ScrollTrigger.create({ trigger: '#aero', start: 'top top', end: 'bottom bottom', onUpdate: function (st) { if (tunel) tunel.est.prog = st.progress; else velSemGL = st.progress; } });
    /* 04 motor */
    motor();
    freios();
    cockpit();
    pista();
    galeria();
    ficha();
    fim();
    ScrollTrigger.refresh();
  }
  function sm(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

  /* ---------- 02 · exterior ---------- */
  var PINOS = [
    { x: .365, y: .515, n: '01', t: 'Radiador central', p: 'Um radiador só, no nariz, no lugar dos três de antes. O ar quente sai pelas aberturas do capô, e as laterais ficam livres para a aerodinâmica ativa.' },
    { x: .646, y: .484, n: '02', t: 'Lâminas no para-lama', p: 'Aberturas com lâminas sobre as rodas dianteiras tiram o ar das caixas de roda.' },
    { x: .24, y: .79, n: '03', t: 'Splitter dianteiro', p: 'No lugar do spoiler, um splitter com sideblades nas pontas. Na frente, elementos ativos trabalham junto com a asa traseira.' },
    { x: .713, y: .651, n: '04', t: 'Entradas e sideblades', p: 'Entradas de ar atrás das rodas dianteiras e sideblades guiam o fluxo pela lateral. Atrás, mais uma entrada na caixa de roda.' },
    { x: .88, y: .328, n: '05', t: 'Asa pescoço-de-cisne', p: 'Dois elementos: o principal fixo e o de cima movido por hidráulica (DRS). A borda superior fica acima do teto, pela primeira vez num Porsche de rua.' },
    { n: '06', t: 'Aletas no teto', p: 'Direcionam o ar para fora, para a admissão traseira respirar ar mais frio. (Não aparecem nesta foto.)' }
  ];
  function exterior() {
    var cx = $('#pinos'), lista = $('#listaExt'), det = $('#detExt'), atual = -1, mov = $('#fotoExt img');
    PINOS.forEach(function (d, i) {
      if (d.x != null) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'pino'; b.setAttribute('aria-label', d.t); b.setAttribute('aria-pressed', 'false');
        b.innerHTML = '<span>' + d.n + '</span>'; b.addEventListener('click', function () { escolhe(i); }); cx.appendChild(b); d.el = b;
      }
      var li = document.createElement('li'), bt = document.createElement('button'); bt.type = 'button'; bt.setAttribute('aria-pressed', 'false');
      bt.innerHTML = '<span class="mono">' + d.n + '</span>' + d.t; bt.addEventListener('click', function () { escolhe(i); });
      li.appendChild(bt); lista.appendChild(li); d.li = bt;
    });
    function escolhe(i) {
      if (i === atual) return; atual = i;
      PINOS.forEach(function (d, k) { d.el && d.el.setAttribute('aria-pressed', k === i); d.li.setAttribute('aria-pressed', k === i); });
      var d = PINOS[i];
      gsap.to(det, { opacity: 0, y: -8, duration: RM ? 0 : .2, ease: 'power2.in', onComplete: function () {
        det.innerHTML = '<span class="mono" style="color:#8b877f">' + d.n + ' / 06</span><h3 style="margin-top:10px">' + d.t + '</h3><p>' + d.p + '</p><p class="fonte mono">Fonte: Porsche Newsroom</p>';
        gsap.fromTo(det, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: RM ? 0 : .7 });
      } });
    }
    escolhe(0);
    function posPinos() { // cover da imagem → posição dos pinos
      var r = mov.getBoundingClientRect(), W = r.width, H = r.height, s = Math.max(W / 1600, H / 1280), px = MOB() ? .42 : .5;
      var ox = (W - 1600 * s) * px, oy = (H - 1280 * s) * .5, top = 0;
      PINOS.forEach(function (d) { if (d.el) { d.el.style.left = (ox + d.x * 1600 * s) + 'px'; d.el.style.top = (top + oy + d.y * 1280 * s) + 'px'; } });
    }
    posPinos(); addEventListener('resize', posPinos);
    var pinosEl = $('#pinos');
    gsap.to('#fotoExt .cortina', { scaleX: 0, transformOrigin: '100% 50%', duration: RM ? 0 : 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '#fotoExt', start: 'top 75%' } });
    gsap.to('.pino', { opacity: 1, duration: .6, stagger: .08, delay: RM ? 0 : 1, ease: 'power2.out', scrollTrigger: { trigger: '#fotoExt', start: 'top 75%' } });
    if (!RM) gsap.fromTo([mov, pinosEl], { y: function () { return mov.offsetHeight * .07; } }, { y: function () { return -mov.offsetHeight * .07; }, ease: 'none', scrollTrigger: { trigger: '#fotoExt', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  }

  /* ---------- 03 · HUD do túnel ---------- */
  var velSemGL = 0, velV = $('#velV'), reguaE = $('#reguaEnche'), c200 = $('#c200'), c285 = $('#c285'), m200 = $('#m200'), m285 = $('#m285'), ultKm = -1;
  function hudTunel() {
    var v = tunel ? tunel.est.vel : Math.min(1, velSemGL / .92), km = Math.round(296 * v);
    Som.vento(v);
    if (km === ultKm) return; ultKm = km;
    velV.textContent = km; velV.style.fontVariationSettings = '"wdth" ' + (40 + v * 100).toFixed(0);
    reguaE.style.transform = 'scaleX(' + v + ')';
    c200.classList.toggle('on', km >= 200); m200.classList.toggle('ativa', km >= 200);
    c285.classList.toggle('on', km >= 285); m285.classList.toggle('ativa', km >= 285);
  }
  var MODOS = {
    normal: 'Os dois elementos inclinados: o ar acelera por baixo da asa e empurra o carro contra o chão.',
    drs: 'DRS: ao toque de um botão, dentro de uma faixa de uso definida, o elemento de cima se achata. Menos arrasto nas retas.',
    airbrake: 'Airbrake: numa frenagem de emergência em alta velocidade, os elementos da frente e de trás vão ao máximo e viram freio.'
  };
  $$('[data-modo]').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.getAttribute('data-modo');
      $$('[data-modo]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      if (tunel) tunel.est.modo = m;
      var t = $('#modoTxt'); gsap.fromTo(t, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .6 }); t.textContent = MODOS[m];
    });
  });
  $('#modoTxt').textContent = tunel ? MODOS.normal : 'Seu navegador não abriu o WebGL2: a cena 3D da asa não aparece, os números continuam valendo.';

  /* ---------- 04 · motor ---------- */
  var rpmAtual = 1000;
  function motor() {
    var rpmEl = $('#rpm'), marchaEl = $('#marcha'), luzes = $('#luzes'), dados = $$('.dado');
    for (var i = 0; i < 15; i++) { var l = document.createElement('i'); if (i >= 10) l.className = 'v'; luzes.appendChild(l); }
    var LZ = $$('i', luzes), INI = [0, 3800, 6300, 6800, 7150, 7450, 7700, 7900], ativo = false, ult = -1;
    function marchaDe(p) {
      if (p < .03) return { g: 0, rpm: 1000 + 120 * Math.sin(p * 400) };
      var q = Math.min(.9999, (p - .03) / .9), g = Math.floor(q * 7) + 1, t = q * 7 - (g - 1);
      if (p > .93) return { g: 7, rpm: 8650 + 60 * Math.sin(p * 900) };
      var e = 1 - Math.pow(1 - t, 1.6);
      return { g: g, rpm: INI[g] + (9000 - INI[g]) * Math.min(1, e * 1.04) };
    }
    ScrollTrigger.create({ trigger: '#motor', start: 'top top', end: 'bottom bottom', onToggle: function (st) { ativo = st.isActive; if (!ativo) Som.motor(rpmAtual, 0); },
      onUpdate: function (st) {
        var m = marchaDe(st.progress), r = Math.min(9000, Math.round(m.rpm / 10) * 10);
        rpmAtual = r;
        Som.motor(r, ativo ? 1 : 0);
        if (r === ult) return; ult = r;
        rpmEl.textContent = String(r).padStart(4, '0');
        rpmEl.style.fontVariationSettings = '"wdth" ' + (25 + (r - 1000) / 8000 * 126).toFixed(1);
        rpmEl.classList.toggle('corte', r >= 8950);
        marchaEl.textContent = m.g ? m.g : 'N';
        var acesas = Math.max(0, Math.min(15, Math.round((r - 6200) / (8900 - 6200) * 15)));
        LZ.forEach(function (x, k) { x.classList.toggle('on', k < acesas); });
        luzes.classList.toggle('pisca', r >= 8950);
        dados.forEach(function (d) { d.classList.toggle('on', st.progress >= parseFloat(d.getAttribute('data-em'))); });
        atualizaAgulha(r, m.g);
      } });
  }

  /* ---------- 04b · freios ---------- */
  function freios() {
    var NS = 'http://www.w3.org/2000/svg', furos = $('#furos'), pist = $('#pistoes');
    for (var a = 0; a < 3; a++) for (var i = 0; i < 24; i++) {
      var ang = (i / 24 + a * .011) * Math.PI * 2, r = 160 + a * 14, c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', (Math.cos(ang) * r).toFixed(1)); c.setAttribute('cy', (Math.sin(ang) * r).toFixed(1)); c.setAttribute('r', 2.6); c.setAttribute('class', 'tr f');
      furos.appendChild(c);
    }
    [-110, -90, -70].forEach(function (g) {
      var ang = g * Math.PI / 180, c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', (Math.cos(ang) * 196).toFixed(1)); c.setAttribute('cy', (Math.sin(ang) * 196).toFixed(1)); c.setAttribute('r', 16); c.setAttribute('class', 'tr r'); c.setAttribute('data-d', '');
      pist.appendChild(c);
    });
    var tr = $$('#svgFreio [data-d]');
    tr.forEach(function (p) { var L = p.getTotalLength ? p.getTotalLength() : 1000; p.style.strokeDasharray = L; p.style.strokeDashoffset = RM ? 0 : L; p._L = L; });
    if (RM) return;
    gsap.to(tr, { strokeDashoffset: 0, ease: 'none', stagger: .06, scrollTrigger: { trigger: '#svgFreio', start: 'top 80%', end: 'center 45%', scrub: .6 } });
    gsap.fromTo(furos, { rotation: -40, svgOrigin: '0 0' }, { rotation: 40, svgOrigin: '0 0', ease: 'none', scrollTrigger: { trigger: '#freios', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.desenho .txt div', { opacity: 0, y: 16, duration: .9, stagger: .07, scrollTrigger: { trigger: '.desenho .txt', start: 'top 80%' } });
  }

  /* ---------- 05 · cockpit ---------- */
  var agulha = $('#agulha'), tacoMarcha = $('#tacoMarcha');
  function atualizaAgulha(r, g) { if (!agulha) return; agulha.setAttribute('transform', 'rotate(' + (-135 + r / 10000 * 270).toFixed(1) + ')'); if (g != null) tacoMarcha.textContent = g ? g : 'N'; }
  function cockpit() {
    var NS = 'http://www.w3.org/2000/svg', g = $('#tacoMarcas');
    for (var i = 0; i <= 40; i++) {
      var a = (-135 + i / 40 * 270) * Math.PI / 180, maior = i % 4 === 0, r1 = maior ? 128 : 138, l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', Math.sin(a) * r1); l.setAttribute('y1', -Math.cos(a) * r1); l.setAttribute('x2', Math.sin(a) * 146); l.setAttribute('y2', -Math.cos(a) * 146);
      l.setAttribute('stroke', i >= 36 ? '#ff3b3f' : 'rgba(236,233,226,.6)'); l.setAttribute('stroke-width', maior ? 2 : 1); g.appendChild(l);
      if (maior) { var t = document.createElementNS(NS, 'text'); t.setAttribute('x', Math.sin(a) * 108); t.setAttribute('y', -Math.cos(a) * 108 + 4); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', 'cl-tx'); t.setAttribute('style', 'font-size:14px'); t.textContent = i / 4; g.appendChild(t); }
    }
    atualizaAgulha(1000, 0);
    var cl = $('#cluster'), T = { normal: ['Tudo à mão.', 'Conta-giros analógico no centro e duas telas de 7" nas laterais, como no 911 GT3.'], track: ['Só o essencial.', 'Track Screen: as telas laterais escondem navegação, mídia e consumo, e ficam com o que importa na pista.'] };
    $$('[data-painel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-painel');
        $$('[data-painel]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        cl.classList.toggle('track', m === 'track');
        $('#painelT').textContent = T[m][0]; $('#painelP').textContent = T[m][1];
        gsap.fromTo(['#painelT', '#painelP'], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .6, stagger: .06 });
      });
    });
    // ao entrar: varredura do ponteiro (0 → 9.000 → marcha lenta)
    var o = { r: 0 };
    ScrollTrigger.create({ trigger: '#cluster', start: 'top 70%', once: true, onEnter: function () {
      if (RM) return;
      gsap.timeline().to(o, { r: 9000, duration: .9, ease: 'power2.out', onUpdate: function () { atualizaAgulha(o.r); } })
        .to(o, { r: 1000, duration: 1.1, ease: 'power2.inOut', onUpdate: function () { atualizaAgulha(o.r); } });
    } });
    gsap.from('.fatos li', { opacity: 0, y: 14, duration: .9, stagger: .08, scrollTrigger: { trigger: '.fatos', start: 'top 85%' } });
  }

  /* ---------- 06 · pista ---------- */
  function pista() {
    var P = window.PISTA, svg = $('#svgPista'), base = $('#pBase'), feito = $('#pFeito'), carro = $('#pCarro');
    svg.setAttribute('viewBox', P.viewBox);
    // reorganiza a volta para começar na T13 (linha de largada)
    var pts = P.d.replace(/[MZ]/g, '').trim().split(' L').map(function (s) { var a = s.trim().split(' '); return [+a[0], +a[1]]; });
    var acc = [0]; for (var i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var tot = acc[acc.length - 1], f0 = 0;
    P.marcas.forEach(function (m) { if (m[0] === 'T13') f0 = m[1]; });
    var i0 = 0; while (i0 < acc.length - 1 && acc[i0] / tot < f0) i0++;
    var rot = pts.slice(i0).concat(pts.slice(1, i0 + 1));
    var d = 'M' + rot.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L');
    base.setAttribute('d', d); feito.setAttribute('d', d);
    var marcas = P.marcas.filter(function (m) { return m[0]; }).map(function (m) { return [m[0] === 'T13' ? 'T13 · Largada' : m[0], ((m[1] - f0) % 1 + 1) % 1]; }).sort(function (a, b) { return a[1] - b[1]; });
    var L = feito.getTotalLength(); feito.style.strokeDasharray = L; feito.style.strokeDashoffset = L;
    var crono = $('#crono'), km = $('#cronoKm'), curva = $('#curva'), nomeAtual = '';
    function fmt(s) { var m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(3); }
    function poe(p) {
      feito.style.strokeDashoffset = L * (1 - p);
      var pt = feito.getPointAtLength(L * p); carro.setAttribute('cx', pt.x); carro.setAttribute('cy', pt.y);
      crono.textContent = fmt(409.328 * p);
      km.textContent = (20.832 * p).toFixed(1).replace('.', ',') + ' km de 20,832';
      var nome = marcas[0][0]; for (var k = 0; k < marcas.length; k++) if (marcas[k][1] <= p + 1e-6) nome = marcas[k][0];
      if (p >= .999) nome = '6:49.328 · volta fechada';
      if (nome !== nomeAtual) {
        nomeAtual = nome;
        var sp = document.createElement('span'); sp.textContent = nome;
        var velho = curva.firstElementChild; curva.appendChild(sp);
        if (RM) { velho && velho.remove(); return; }
        gsap.fromTo(sp, { yPercent: 100 }, { yPercent: -100 * (velho ? 1 : 0), duration: .5, ease: 'expo.out' });
        if (velho) gsap.to(velho, { yPercent: -100, duration: .5, ease: 'expo.out', onComplete: function () { velho.remove(); gsap.set(sp, { yPercent: 0 }); } });
      }
    }
    poe(0);
    ScrollTrigger.create({ trigger: '#pista', start: 'top top', end: 'bottom bottom', onUpdate: function (st) { poe(Math.min(1, st.progress / .94)); } });
  }

  /* ---------- 07 · galeria ---------- */
  var GAL = [
    { f: 'estudio-vermelho.webp', c: 'p-g', t: 'Estúdio, vermelho', k: 'Imagem gerada por IA', pos: '50% 55%' },
    { f: 'rua-perfil.webp', c: 'p-m', t: 'Perfil, Washington (EUA)', k: 'Foto real · CC BY 4.0', pos: '50% 60%' },
    { f: 'estudio-grafite.webp', c: 'p-a', t: 'Estúdio, grafite', k: 'Imagem gerada por IA', pos: '38% 55%' },
    { f: 'rua-traseira.webp', c: 'p-g', t: 'Traseira, Washington (EUA)', k: 'Foto real · CC BY 4.0', pos: '50% 55%' },
    { f: 'estudio-bronze.webp', c: 'p-b', t: 'Estúdio, bronze', k: 'Imagem gerada por IA', pos: '55% 55%' },
    { f: 'rua-perfil-2.webp', c: 'p-m', t: 'Perfil oposto, Washington (EUA)', k: 'Foto real · CC BY 4.0', pos: '50% 62%' }
  ];
  function galeria() {
    var fita = $('#fita'), lb = $('#lb'), lbImg = $('#lbImg'), idx = 0;
    GAL.forEach(function (g, i) {
      var f = document.createElement('figure'); f.className = 'peca ' + g.c;
      f.innerHTML = '<button type="button" aria-label="Abrir em tela cheia: ' + g.t + '"><img src="' + src(g.f) + '" alt="911 GT3 RS — ' + g.t + '" loading="lazy" decoding="async" style="object-position:' + g.pos + '"><span class="tag mono">' + (g.k.indexOf('IA') > 0 ? 'Estúdio · IA' : 'Rua · foto real') + '</span></button><figcaption class="mono"><b>' + g.t + '</b><span>' + String(i + 1).padStart(2, '0') + '</span></figcaption>';
      $('button', f).addEventListener('click', function () { abre(i); });
      fita.appendChild(f);
    });
    function mostra(i) {
      idx = (i + GAL.length) % GAL.length; var g = GAL[idx];
      lbImg.src = src(g.f); lbImg.alt = '911 GT3 RS — ' + g.t; $('#lbT').textContent = g.t; $('#lbC').textContent = g.k + ' · ' + String(idx + 1).padStart(2, '0') + ' / ' + String(GAL.length).padStart(2, '0');
      if (!RM) gsap.fromTo(lbImg, { opacity: 0, scale: .985 }, { opacity: 1, scale: 1, duration: .7 });
    }
    function abre(i) { mostra(i); lb.showModal(); lenis && lenis.stop(); }
    lb.addEventListener('close', function () { lenis && lenis.start(); });
    $('#lbAnt').addEventListener('click', function () { mostra(idx - 1); });
    $('#lbProx').addEventListener('click', function () { mostra(idx + 1); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') mostra(idx + 1); if (e.key === 'ArrowLeft') mostra(idx - 1); });
    var x0 = null; $('#lbVista').addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    $('#lbVista').addEventListener('pointerup', function (e) { if (x0 == null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) mostra(idx + (dx < 0 ? 1 : -1)); });
    ScrollTrigger.matchMedia({
      '(min-width: 901px)': function () {
        var tw = gsap.to(fita, { x: function () { return -(fita.scrollWidth - innerWidth); }, ease: 'none', scrollTrigger: { trigger: '.faixa', start: 'top top', end: 'bottom bottom', scrub: .4, invalidateOnRefresh: true } });
        if (!RM) $$('.peca img', fita).forEach(function (im) {
          gsap.fromTo(im, { xPercent: -6, scale: 1.14 }, { xPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: { trigger: im.closest('.peca'), containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
        });
      }
    });
  }

  /* ---------- 08 · ficha ---------- */
  var FICHA = [
    ['Motor', 'porsche.com', [['Motor', 'Boxer 6 cil., aspirado'], ['Cilindrada', '4,0 L'], ['Potência', '386 kW · 525 cv a 8.500 rpm'], ['Torque', '465 Nm a 6.300 rpm'], ['Giro máximo', '9.000 rpm'], ['Câmbio', 'PDK 7 marchas, mais curta que a do GT3']]],
    ['Desempenho', 'Newsroom', [['0–100 km/h', '3,2 s'], ['Velocidade máxima', '296 km/h (em 7ª)'], ['Nordschleife, 20,832 km', '6:49.328'], ['Diferença p/ o 911 GT3', '−10,6 s']]],
    ['Aerodinâmica', 'Newsroom', [['Downforce a 200 km/h', '409 kg'], ['Downforce a 285 km/h', '860 kg'], ['Em relação ao 991.2 GT3 RS', '2×'], ['Em relação ao 911 GT3 (992)', '3×'], ['Asa', '2 elementos, DRS hidráulico'], ['Modo airbrake', 'Sim']]],
    ['Chassi e freios', 'Newsroom', [['Suspensão dianteira', 'Duplo A, braços em gota'], ['Bitola dianteira vs. GT3', '+29 mm'], ['Freio dianteiro', '408 × 36 mm · 6 pistões'], ['Freio traseiro', '380 mm · 4 pistões'], ['Modos de condução', 'Normal · Sport · Track'], ['Peso (DIN)', '1.450 kg']]]
  ];
  function ficha() {
    var tab = $('#tab');
    FICHA.forEach(function (g) {
      var d = document.createElement('div'); d.className = 'grupo';
      d.innerHTML = '<h3>' + g[0] + '<small>fonte: ' + g[1] + '</small></h3><dl>' + g[2].map(function (l) { return '<div class="linha"><i></i><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl>';
      tab.appendChild(d);
    });
    var f = document.createElement('p'); f.className = 'fonte-f mono';
    f.innerHTML = 'Fontes: <a href="https://newsroom.porsche.com/en/2022/products/porsche-911-gt3-rs-world-premiere-29177.html" target="_blank" rel="noopener">lançamento (Porsche Newsroom, 17/08/2022)</a>, <a href="https://newsroom.porsche.com/en/2022/products/porsche-911-gt3-rs-dream-lap-nuerburgring-nordschleife-30028.html" target="_blank" rel="noopener">volta em Nürburgring (2022)</a> e páginas do modelo em porsche.com. Sem preço de propósito.';
    tab.appendChild(f);
    if (!RM) $$('.grupo').forEach(function (g) {
      gsap.from($$('.linha', g), { opacity: 0, y: 14, duration: .8, stagger: .05, scrollTrigger: { trigger: g, start: 'top 82%' } });
      gsap.from($$('.linha i', g), { scaleY: 0, duration: .6, stagger: .05, delay: .2, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 82%' } });
    });
  }

  /* ---------- fim ---------- */
  function fim() {
    var h2 = $('#fimH'), wf = ajustaTitulo(h2, MOB() ? 70 : 112);
    h2.style.fontVariationSettings = '"wdth" 25';
    var o = { w: 25 };
    gsap.timeline({ scrollTrigger: { trigger: '#fim', start: 'top 70%', end: 'center center', scrub: RM ? false : .8 } })
      .to('#fimLuz', { scaleX: 1, ease: 'power2.inOut', duration: 1 }, 0)
      .to(o, { w: wf, ease: 'power2.out', duration: 1, onUpdate: function () { h2.style.fontVariationSettings = '"wdth" ' + o.w.toFixed(1); } }, 0);
    addEventListener('resize', function () { wf = ajustaTitulo(h2, MOB() ? 70 : 112); h2.style.fontVariationSettings = '"wdth" ' + Math.min(o.w, wf); });
  }

  addEventListener('resize', function () { if (heroi) heroi.medir(); });
})();
