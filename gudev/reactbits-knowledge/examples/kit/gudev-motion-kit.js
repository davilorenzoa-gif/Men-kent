/*!
 * GuDev Motion Kit — efeitos de interface em JS puro, sem dependência.
 * Código escrito pela GuDev do zero, a partir do ESTUDO das técnicas do React Bits
 * (reactbits.dev, MIT + Commons Clause). Nenhuma linha do React Bits foi copiada.
 * Documentação: gudev/reactbits-knowledge/examples/README.md
 *
 * Uso: <script src="gudev-motion-kit.js"></script> e chamar GD.<efeito>(elemento, opções).
 * Todo efeito: respeita prefers-reduced-motion, pausa fora da tela, trata toque,
 * e pode ser ligado/desligado com GD.set('<nome>', true|false).
 */
(function (global) {
  'use strict';

  const mmReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mmFine = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);

  const GD = {
    get reduced() { return mmReduce.matches || document.documentElement.classList.contains('gd-reduce'); },
    get fine() { return mmFine.matches; },
    flags: {},
    clamp, lerp, smooth,
  };

  /* ---------- liga/desliga por nome (painel de demonstração) ---------- */
  const listeners = {};
  GD.on = name => GD.flags[name] !== false;
  GD.set = (name, value) => {
    GD.flags[name] = value;
    document.documentElement.classList.toggle('gd-off-' + name, !value);
    (listeners[name] || []).forEach(fn => fn(value));
  };
  GD.watch = (name, fn) => { (listeners[name] = listeners[name] || []).push(fn); };

  /* ---------- laço que dorme (padrão aprendido) ----------
   * tick(dt, agora) devolve true enquanto ainda tem coisa mexendo. */
  GD.loop = function (tick) {
    let raf = 0, last = 0;
    const frame = now => {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      if (tick(dt, now) && !document.hidden) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const api = { wake() { if (!raf) raf = requestAnimationFrame(frame); }, stop() { cancelAnimationFrame(raf); raf = 0; last = 0; } };
    document.addEventListener('visibilitychange', () => { last = 0; if (!document.hidden) api.wake(); });
    return api;
  };

  /* ---------- mola calibrada pelo tempo ----------
   * chega no alvo em ~`tempo` segundos; zeta = amortecimento (0.6–0.8). */
  GD.spring = function (s, alvo, dt, tempo = 0.35, zeta = 0.7) {
    const w = 4.6 / Math.max(tempo, 0.01);
    const n = Math.ceil(dt / 0.008), h = dt / n;
    for (let i = 0; i < n; i++) { s.v += (w * w * (alvo - s.x) - 2 * zeta * w * s.v) * h; s.x += s.v * h; }
    return Math.abs(alvo - s.x) > 0.0005 || Math.abs(s.v) > 0.0005;
  };

  /* ---------- visível na tela ---------- */
  GD.inView = function (el, cb, opts = {}) {
    const io = new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting, e)), { threshold: opts.threshold ?? 0, rootMargin: opts.rootMargin ?? '0px' });
    io.observe(el);
    return io;
  };

  /* =================================================================
   * TEXTO
   * ================================================================= */

  /* Texto só pro leitor de tela (aria-label em <span>/<p> é ignorado; axe: aria-prohibited-attr). */
  GD.rotulo = function (el, texto) {
    let sr = el.querySelector(':scope > .gd-sr');
    if (!sr) { sr = document.createElement('span'); sr.className = 'gd-sr'; sr.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0'; }
    sr.textContent = texto; el.appendChild(sr);
    return sr;
  };

  /* Quebra em letras ou palavras, mantendo a leitura pro leitor de tela. */
  GD.split = function (el, modo = 'chars') {
    if (el.dataset.gdSplit) return el.querySelectorAll('.gd-p');
    const texto = el.textContent.replace(/\s+/g, ' ').trim();
    el.textContent = '';
    let i = 0;
    texto.split(' ').forEach((palavra, w, arr) => {
      const pw = document.createElement('span');
      pw.className = 'gd-w'; pw.setAttribute('aria-hidden', 'true');
      if (modo === 'words') { pw.classList.add('gd-p'); pw.style.setProperty('--i', i++); pw.textContent = palavra; }
      else for (const ch of palavra) {
        const c = document.createElement('span');
        c.className = 'gd-c gd-p'; c.style.setProperty('--i', i++); c.textContent = ch; pw.appendChild(c);
      }
      el.appendChild(pw);
      if (w < arr.length - 1) el.appendChild(document.createTextNode(' '));
    });
    GD.rotulo(el, texto);
    el.dataset.gdSplit = modo;
    el.style.setProperty('--n', i);
    return el.querySelectorAll('.gd-p');
  };

  /* Entrada ao aparecer: [data-reveal] ganha .is-in (CSS faz o resto). */
  GD.reveal = function (raiz = document) {
    const els = raiz.querySelectorAll('[data-reveal]');
    els.forEach(el => {
      const modo = el.dataset.reveal;
      if (modo === 'chars' || modo === 'words') GD.split(el, modo);
      if (GD.reduced) { el.classList.add('is-in'); return; }
      const io = GD.inView(el, dentro => { if (dentro) { el.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    });
  };

  /* Decodificar: caracteres aleatórios até o texto certo, sem mudar a largura. */
  GD.decrypt = function (el, { duracao = 1.1, chars = 'ABCDEFGHJKLMNPRSTUVXZ0123456789#%&*' } = {}) {
    const final = el.textContent;
    const alvo = document.createElement('span'); alvo.setAttribute('aria-hidden', 'true');
    el.textContent = ''; el.appendChild(alvo); GD.rotulo(el, final);
    el.style.minWidth = el.getBoundingClientRect().width + 'px';
    alvo.textContent = final;
    el.style.minWidth = alvo.getBoundingClientRect().width + 'px';
    const rodar = () => {
      if (GD.reduced || !GD.on('decrypt')) { alvo.textContent = final; return; }
      const t0 = performance.now();
      const passo = now => {
        const p = clamp((now - t0) / 1000 / duracao, 0, 1);
        const fixas = Math.floor(p * final.length);
        let s = '';
        for (let i = 0; i < final.length; i++) {
          const c = final[i];
          s += (i < fixas || c === ' ') ? c : chars[(Math.random() * chars.length) | 0];
        }
        alvo.textContent = s;
        if (p < 1) requestAnimationFrame(passo); else alvo.textContent = final;
      };
      requestAnimationFrame(passo);
    };
    GD.inView(el, dentro => { if (dentro && !el.dataset.gdDone) { el.dataset.gdDone = 1; rodar(); } }, { threshold: 0.6 });
    el.addEventListener('pointerenter', () => { if (GD.fine) rodar(); });
    return { rodar };
  };

  /* Palavra que troca numa frase fixa; a largura anima pra frase não pular. */
  GD.rotate = function (el, palavras, { intervalo = 2400 } = {}) {
    el.textContent = '';
    GD.rotulo(el, palavras[0]);
    el.classList.add('gd-rot');
    let i = 0, timer = 0, visivel = true;
    const montar = (palavra, entrando) => {
      const w = document.createElement('span');
      w.className = 'gd-rot-w' + (entrando ? ' is-enter' : '');
      w.setAttribute('aria-hidden', 'true');
      [...palavra].forEach((ch, k) => { const c = document.createElement('span'); c.textContent = ch; c.style.setProperty('--i', k); w.appendChild(c); });
      return w;
    };
    let atual = montar(palavras[0], false);
    el.appendChild(atual);
    const medir = w => { el.style.width = w.getBoundingClientRect().width + 'px'; };
    requestAnimationFrame(() => medir(atual));
    const trocar = () => {
      if (!visivel || GD.reduced || !GD.on('rotate')) return;
      i = (i + 1) % palavras.length;
      const nova = montar(palavras[i], true);
      el.appendChild(nova);
      medir(nova);
      atual.classList.add('is-leave');
      const velha = atual; setTimeout(() => velha.remove(), 700);
      requestAnimationFrame(() => requestAnimationFrame(() => nova.classList.remove('is-enter')));
      atual = nova;
    };
    GD.inView(el, d => { visivel = d; });
    timer = setInterval(trocar, intervalo);
    return { parar() { clearInterval(timer); } };
  };

  /* Máquina de escrever com ritmo humano. */
  GD.type = function (el, frases, { vel = 42, apagar = 22, pausa = 1800 } = {}) {
    const txt = document.createElement('span'); txt.setAttribute('aria-hidden', 'true');
    const cur = document.createElement('span'); cur.className = 'gd-caret'; cur.setAttribute('aria-hidden', 'true');
    el.textContent = ''; el.append(txt, cur); GD.rotulo(el, frases.join(', '));
    if (GD.reduced) { txt.textContent = frases[0]; return; }
    let f = 0, n = 0, dir = 1, vis = false;
    GD.inView(el, d => { vis = d; });
    const passo = () => {
      if (!vis || !GD.on('type')) return setTimeout(passo, 400);
      const frase = frases[f];
      n += dir; txt.textContent = frase.slice(0, n);
      if (dir > 0 && n >= frase.length) { dir = -1; return setTimeout(passo, pausa); }
      if (dir < 0 && n <= 0) { dir = 1; f = (f + 1) % frases.length; return setTimeout(passo, 300); }
      const humano = dir > 0 ? vel * (0.6 + Math.random() * 0.9) + (/[,.]/.test(frase[n - 1]) ? 180 : 0) : apagar;
      setTimeout(passo, humano);
    };
    setTimeout(passo, 600);
  };

  /* Pressão: letras engordam/alargam perto do cursor (fonte variável wght+wdth+slnt). */
  GD.pressure = function (el, { raio = 0.42, eixos = { wght: [380, 1000], wdth: [80, 151], slnt: [0, -10] } } = {}) {
    GD.split(el, 'chars');
    const letras = [...el.querySelectorAll('.gd-c')];
    const estado = letras.map(() => ({ x: 0, v: 0 }));
    const cache = new Array(letras.length).fill('');
    const mouse = { x: -1e4, y: -1e4, dentro: false };
    const anel = [];
    let centros = [], visivel = false, larg = 1;
    const medir = () => {
      const r = el.getBoundingClientRect(); larg = r.width;
      centros = letras.map(l => { const b = l.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    };
    const ajustarFonte = () => {
      el.style.fontSize = '';
      letras.forEach(l => l.style.fontVariationSettings = `'wght' 760, 'wdth' 118`);
      const pai = el.parentElement.getBoundingClientRect().width;
      const natural = el.scrollWidth || 1;
      const atual = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = Math.min(atual * (pai * 0.96) / natural, window.innerHeight * 0.42) + 'px';
      cache.fill('');
    };
    const loop = GD.loop((dt, now) => {
      if (!visivel) return false;
      if (!centros.length) medir();
      let mexendo = false;
      const t = now / 1000;
      letras.forEach((l, i) => {
        const c = centros[i];
        let p = 0;
        if (mouse.dentro && GD.on('pressure')) {
          const d = Math.hypot(mouse.x - c.x, (mouse.y - c.y) * 1.4) / (larg * raio);
          p = Math.max(0, 1 - d); p = p * p * (3 - 2 * p);
        } else if (!GD.reduced && GD.on('pressure')) {
          const onda = 0.5 + 0.5 * Math.cos(Math.PI * 2 * (i / letras.length - t * 0.18));
          p = 0.55 * onda * onda * onda;
        }
        for (const r of anel) {
          const idade = t - r.t; if (idade > 1.4) continue;
          const off = (Math.hypot(r.x - c.x, r.y - c.y) - idade * larg * 0.9) / (larg * 0.12);
          if (Math.abs(off) < 1) { const s = (1 - off * off) ** 2 * (1 - idade / 1.4); p = 1 - (1 - p) * (1 - s); }
        }
        if (GD.spring(estado[i], p, dt, 0.28, 0.8)) mexendo = true;
        const q = clamp(estado[i].x, 0, 1);
        const v = `'wght' ${Math.round(lerp(eixos.wght[0], eixos.wght[1], q))}, 'wdth' ${Math.round(lerp(eixos.wdth[0], eixos.wdth[1], q))}, 'slnt' ${lerp(eixos.slnt[0], eixos.slnt[1], q).toFixed(1)}`;
        if (v !== cache[i]) { l.style.fontVariationSettings = v; cache[i] = v; }
      });
      while (anel.length && t - anel[0].t > 1.4) anel.shift();
      return mexendo || !mouse.dentro || anel.length > 0;
    });
    const mover = e => { mouse.x = e.clientX; mouse.y = e.clientY; const r = el.getBoundingClientRect(); mouse.dentro = e.clientY > r.top - 120 && e.clientY < r.bottom + 120; loop.wake(); };
    window.addEventListener('pointermove', mover, { passive: true });
    el.addEventListener('pointerdown', e => { anel.push({ x: e.clientX, y: e.clientY, t: performance.now() / 1000 }); loop.wake(); });
    document.documentElement.addEventListener('pointerleave', () => { mouse.dentro = false; });
    window.addEventListener('scroll', () => { centros = []; }, { passive: true });
    window.addEventListener('resize', () => { ajustarFonte(); centros = []; });
    document.fonts.ready.then(() => { ajustarFonte(); centros = []; });
    GD.inView(el, d => { visivel = d; if (d) { centros = []; loop.wake(); } });
    GD.watch('pressure', () => loop.wake());
  };

  /* Frase que acende palavra por palavra com a rolagem (scrub). */
  GD.scrollWords = function (el) {
    const ps = [...GD.split(el, 'words')];
    let ativo = false;
    const atualizar = () => {
      if (!ativo) return;
      const r = el.getBoundingClientRect(), vh = innerHeight;
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
      ps.forEach((w, i) => {
        const k = GD.reduced || !GD.on('scrollWords') ? 1 : clamp(p * ps.length * 1.15 - i, 0, 1);
        w.style.opacity = (0.14 + 0.86 * k).toFixed(3);
        w.style.transform = `translateY(${((1 - k) * 0.18).toFixed(3)}em)`;
      });
    };
    GD.inView(el, d => { ativo = d; atualizar(); }, { rootMargin: '20% 0px' });
    window.addEventListener('scroll', atualizar, { passive: true });
    GD.watch('scrollWords', atualizar);
    atualizar();
  };

  /* Odômetro: cada dígito é uma coluna 0–9 que rola até o valor (só número real!). */
  GD.counter = function (el) {
    const valor = el.dataset.count;
    el.textContent = '';
    const cols = [...valor].map((ch, i) => {
      const box = document.createElement('span'); box.setAttribute('aria-hidden', 'true');
      if (!/\d/.test(ch)) { box.className = 'gd-odo-sep'; box.textContent = ch; el.appendChild(box); return null; }
      box.className = 'gd-odo'; const fita = document.createElement('span'); fita.className = 'gd-odo-fita';
      for (let d = 0; d <= 9; d++) { const s = document.createElement('span'); s.textContent = d; fita.appendChild(s); }
      box.appendChild(fita); el.appendChild(box);
      return { fita, alvo: +ch, i };
    }).filter(Boolean);
    GD.rotulo(el, valor);
    const rodar = () => cols.forEach(c => {
      c.fita.style.transitionDelay = GD.reduced ? '0s' : (c.i * 0.09) + 's';
      c.fita.style.transform = `translateY(${-c.alvo * 10}%)`;
    });
    GD.inView(el, d => { if (d) rodar(); }, { threshold: 0.6 });
  };

  /* =================================================================
   * PROFUNDIDADE E CURSOR
   * ================================================================= */

  /* Ímã: só o mais próximo reage (registro global); desligado no toque. */
  const imas = [];
  let imaPonteiro = null;
  const imaLoop = GD.loop(dt => {
    let mexe = false;
    let dono = null, melhor = Infinity;
    if (imaPonteiro && GD.on('magnet') && !GD.reduced) for (const m of imas) {
      const r = m.el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const fora = Math.hypot(Math.max(0, Math.abs(imaPonteiro.x - cx) - r.width / 2), Math.max(0, Math.abs(imaPonteiro.y - cy) - r.height / 2));
      if (fora < m.raio && fora < melhor) { melhor = fora; dono = { m, cx, cy }; }
    }
    for (const m of imas) {
      const ativo = dono && dono.m === m;
      const ax = ativo ? (imaPonteiro.x - dono.cx) / m.forca : 0;
      const ay = ativo ? (imaPonteiro.y - dono.cy) / m.forca : 0;
      const a = GD.spring(m.x, ax, dt, ativo ? 0.25 : 0.45, ativo ? 0.85 : 0.5);
      const b = GD.spring(m.y, ay, dt, ativo ? 0.25 : 0.45, ativo ? 0.85 : 0.5);
      m.el.style.transform = `translate3d(${m.x.x.toFixed(2)}px, ${m.y.x.toFixed(2)}px, 0)`;
      if (m.alvoInterno) m.alvoInterno.style.transform = `translate3d(${(m.x.x * 0.35).toFixed(2)}px, ${(m.y.x * 0.35).toFixed(2)}px, 0)`;
      if (a || b) mexe = true;
    }
    return mexe || !!dono;
  });
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; imaPonteiro = { x: e.clientX, y: e.clientY }; imaLoop.wake(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { imaPonteiro = null; imaLoop.wake(); });
  GD.magnet = function (el, { raio = 90, forca = 3 } = {}) {
    imas.push({ el, raio, forca, x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, alvoInterno: el.querySelector('[data-magnet-inner]') });
  };

  /* Cartão com inclinação 3D + holofote + reflexo (variáveis CSS). */
  GD.tilt = function (el, { max = 10 } = {}) {
    const s = { rx: { x: 0, v: 0 }, ry: { x: 0, v: 0 }, luz: { x: 0, v: 0 } };
    let alvo = { rx: 0, ry: 0, luz: 0 }, mx = 50, my = 50;
    const loop = GD.loop(dt => {
      const on = GD.on('tilt') && !GD.reduced;
      const a = GD.spring(s.rx, on ? alvo.rx : 0, dt, 0.4, 0.75);
      const b = GD.spring(s.ry, on ? alvo.ry : 0, dt, 0.4, 0.75);
      const c = GD.spring(s.luz, GD.on('spotlight') ? alvo.luz : 0, dt, 0.3, 1);
      el.style.setProperty('--rx', s.rx.x.toFixed(2) + 'deg');
      el.style.setProperty('--ry', s.ry.x.toFixed(2) + 'deg');
      el.style.setProperty('--luz', clamp(s.luz.x, 0, 1).toFixed(3));
      el.style.setProperty('--mx', mx.toFixed(1) + '%');
      el.style.setProperty('--my', my.toFixed(1) + '%');
      return a || b || c;
    });
    const mover = e => {
      const r = el.getBoundingClientRect();
      const px = clamp((e.clientX - r.left) / r.width, 0, 1), py = clamp((e.clientY - r.top) / r.height, 0, 1);
      mx = px * 100; my = py * 100;
      if (e.pointerType !== 'touch') alvo = { rx: (0.5 - py) * max, ry: (px - 0.5) * max, luz: 1 };
      else alvo = { rx: 0, ry: 0, luz: 1 };
      loop.wake();
    };
    el.addEventListener('pointermove', mover);
    el.addEventListener('pointerdown', mover);
    el.addEventListener('pointerleave', () => { alvo = { rx: 0, ry: 0, luz: 0 }; loop.wake(); });
    el.addEventListener('focus', () => { mx = 50; my = 30; alvo = { rx: 0, ry: 0, luz: 0.8 }; loop.wake(); });
    el.addEventListener('blur', () => { alvo = { rx: 0, ry: 0, luz: 0 }; loop.wake(); });
  };

  /* Mira que abraça o alvo ([data-alvo]); só com mouse. */
  GD.targetCursor = function ({ seletor = '[data-alvo]', tamanho = 34 } = {}) {
    if (!GD.fine) return;
    const raiz = document.createElement('div'); raiz.className = 'gd-mira'; raiz.setAttribute('aria-hidden', 'true');
    const cantos = [0, 1, 2, 3].map(i => { const c = document.createElement('span'); c.className = 'gd-mira-c gd-mira-c' + i; raiz.appendChild(c); return c; });
    const ponto = document.createElement('span'); ponto.className = 'gd-mira-p'; raiz.appendChild(ponto);
    document.body.appendChild(raiz);
    document.documentElement.classList.add('gd-tem-mira');
    const m = { x: innerWidth / 2, y: innerHeight / 2 };
    const st = { x: { x: m.x, v: 0 }, y: { x: m.y, v: 0 }, w: { x: tamanho / 2, v: 0 }, h: { x: tamanho / 2, v: 0 }, giro: 0, pres: { x: 0, v: 0 }, aperta: { x: 0, v: 0 } };
    let alvo = null, dentro = false, apertado = false;
    const loop = GD.loop(dt => {
      const on = GD.on('targetCursor');
      raiz.style.display = on ? '' : 'none';
      document.documentElement.classList.toggle('gd-tem-mira', on);
      if (!on) return false;
      if (alvo && !alvo.isConnected) alvo = null;
      const r = alvo && alvo.getBoundingClientRect();
      let gx = m.x, gy = m.y, gw = tamanho / 2, gh = tamanho / 2;
      if (r) { gx = r.left + r.width / 2 + (m.x - r.left - r.width / 2) * 0.06; gy = r.top + r.height / 2 + (m.y - r.top - r.height / 2) * 0.06; gw = r.width / 2 + 7; gh = r.height / 2 + 7; }
      let mexe = false;
      mexe = GD.spring(st.x, gx, dt, r ? 0.22 : 0.09, 0.8) || mexe;
      mexe = GD.spring(st.y, gy, dt, r ? 0.22 : 0.09, 0.8) || mexe;
      mexe = GD.spring(st.w, gw, dt, 0.24, 0.62) || mexe;
      mexe = GD.spring(st.h, gh, dt, 0.24, 0.62) || mexe;
      mexe = GD.spring(st.pres, dentro ? 1 : 0, dt, 0.25, 1) || mexe;
      mexe = GD.spring(st.aperta, apertado ? 1 : 0, dt, 0.12, 0.7) || mexe;
      if (!r && !GD.reduced && dentro) { st.giro += dt * 120; mexe = true; } else st.giro = lerp(st.giro, Math.round(st.giro / 90) * 90, Math.min(1, dt * 14));
      const k = 1 - st.aperta.x * 0.18;
      raiz.style.transform = `translate3d(${st.x.x}px, ${st.y.x}px, 0) rotate(${r ? 0 : st.giro}deg)`;
      raiz.style.opacity = st.pres.x.toFixed(3);
      const w = st.w.x * k, h = st.h.x * k;
      cantos[0].style.transform = `translate(${-w}px, ${-h}px)`;
      cantos[1].style.transform = `translate(${w}px, ${-h}px) rotate(90deg)`;
      cantos[2].style.transform = `translate(${w}px, ${h}px) rotate(180deg)`;
      cantos[3].style.transform = `translate(${-w}px, ${h}px) rotate(270deg)`;
      return mexe;
    });
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      m.x = e.clientX; m.y = e.clientY; dentro = true;
      const t = e.target.closest && e.target.closest(seletor);
      alvo = t || null; loop.wake();
    }, { passive: true });
    addEventListener('pointerdown', () => { apertado = true; loop.wake(); });
    addEventListener('pointerup', () => { apertado = false; loop.wake(); });
    document.documentElement.addEventListener('pointerleave', () => { dentro = false; loop.wake(); });
    GD.watch('targetCursor', () => loop.wake());
  };

  /* Faísca no clique: um canvas pequeno por explosão. */
  GD.clickSpark = function (raiz, { cor = '#ff7a2f', n = 9, raio = 34 } = {}) {
    raiz.addEventListener('pointerdown', e => {
      if (!GD.on('clickSpark') || GD.reduced) return;
      const lado = (raio + 20) * 2, dpr = Math.min(devicePixelRatio || 1, 2);
      const cv = document.createElement('canvas');
      cv.width = cv.height = lado * dpr;
      Object.assign(cv.style, { position: 'fixed', left: e.clientX - lado / 2 + 'px', top: e.clientY - lado / 2 + 'px', width: lado + 'px', height: lado + 'px', pointerEvents: 'none', zIndex: 9999 });
      cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv);
      const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
      const faiscas = Array.from({ length: n }, (_, i) => ({ a: (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.4, r: 0.8 + Math.random() * 0.4 }));
      const t0 = performance.now();
      const quadro = now => {
        const p = (now - t0) / 480;
        ctx.clearRect(0, 0, lado, lado);
        if (p >= 1) return cv.remove();
        const e2 = 1 - Math.pow(1 - p, 3), comp = 11 * (1 - p);
        ctx.strokeStyle = cor; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - smooth(clamp((p - 0.5) / 0.5, 0, 1));
        for (const f of faiscas) {
          const d = raio * e2 * f.r, x = lado / 2 + Math.cos(f.a) * d, y = lado / 2 + Math.sin(f.a) * d;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(f.a) * comp, y + Math.sin(f.a) * comp); ctx.stroke();
        }
        requestAnimationFrame(quadro);
      };
      requestAnimationFrame(quadro);
    });
  };

  /* =================================================================
   * ROLAGEM
   * ================================================================= */

  /* Faixa infinita que acelera e inclina com a velocidade da rolagem. */
  GD.marquee = function (el, { vel = 40 } = {}) {
    const trilho = el.querySelector('.gd-marquee-trilho');
    const original = trilho.innerHTML;
    trilho.innerHTML = original + original;
    trilho.querySelectorAll(':scope > *').forEach((n, i, all) => { if (i >= all.length / 2) n.setAttribute('aria-hidden', 'true'); });
    let x = 0, larg = 1, ultimaY = scrollY, velRol = { x: 0, v: 0 }, visivel = false;
    const medir = () => { larg = trilho.scrollWidth / 2; };
    const loop = GD.loop(dt => {
      if (!visivel) return false;
      const dy = scrollY - ultimaY; ultimaY = scrollY;
      GD.spring(velRol, clamp(dy / Math.max(dt, 0.001) / 1500, -3, 3), dt, 0.35, 1);
      const on = GD.on('marquee') && !GD.reduced;
      if (on) x -= (vel + Math.abs(velRol.x) * vel * 3) * dt * (velRol.x < -0.05 ? -1 : 1);
      if (x <= -larg) x += larg; if (x > 0) x -= larg;
      trilho.style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${on ? (-velRol.x * 6).toFixed(2) : 0}deg)`;
      return true;
    });
    GD.inView(el, d => { visivel = d; if (d) { medir(); loop.wake(); } });
    addEventListener('resize', medir);
  };

  /* Moldura que cresce até tela cheia na rolagem (seção presa com sticky). */
  GD.scrollExpand = function (secao) {
    const quadro = secao.querySelector('.gd-expand-quadro');
    const atualizar = () => {
      const r = secao.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = GD.reduced || !GD.on('scrollExpand') ? 1 : clamp(-r.top / Math.max(total * 0.7, 1), 0, 1);
      const e = smooth(p);
      const w0 = innerWidth < 700 ? 0.78 : 0.44, h0 = innerWidth < 700 ? 0.5 : 0.58;
      quadro.style.setProperty('--p', e.toFixed(4));
      quadro.style.width = (lerp(w0, 1, e) * 100).toFixed(3) + 'vw';
      quadro.style.height = (lerp(h0, 1, e) * 100).toFixed(3) + 'svh';
      quadro.style.borderRadius = lerp(28, 0, e).toFixed(2) + 'px';
    };
    addEventListener('scroll', atualizar, { passive: true });
    addEventListener('resize', atualizar);
    GD.watch('scrollExpand', atualizar);
    atualizar();
  };

  /* =================================================================
   * MICROINTERAÇÕES
   * ================================================================= */

  /* Segurar pra confirmar: o líquido sobe enquanto pressiona. */
  GD.hold = function (btn, { ms = 1100, feito } = {}) {
    let raf = 0, t0 = 0, p = 0, segurando = false;
    const rotulo = btn.querySelector('[data-hold-label]');
    const original = rotulo ? rotulo.textContent : '';
    const pintar = () => btn.style.setProperty('--fill', p.toFixed(4));
    const passo = now => {
      if (segurando) p = clamp((now - t0) / ms, 0, 1); else p = Math.max(0, p - 0.06);
      pintar();
      if (segurando && p >= 1) { segurando = false; btn.classList.add('is-done'); if (rotulo) rotulo.textContent = btn.dataset.done || 'Feito'; feito && feito(); setTimeout(() => { btn.classList.remove('is-done'); p = 0; pintar(); if (rotulo) rotulo.textContent = original; }, 2200); return; }
      if (segurando || p > 0) raf = requestAnimationFrame(passo);
    };
    const comecar = e => { if (btn.classList.contains('is-done')) return; if (e.type === 'keydown' && e.repeat) return; if (e.type === 'keydown' && !/^( |Enter)$/.test(e.key)) return; e.preventDefault(); segurando = true; t0 = performance.now() - p * ms; cancelAnimationFrame(raf); raf = requestAnimationFrame(passo); };
    const parar = () => { if (!segurando) return; segurando = false; cancelAnimationFrame(raf); raf = requestAnimationFrame(passo); };
    btn.addEventListener('pointerdown', comecar);
    btn.addEventListener('keydown', comecar);
    ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(ev => btn.addEventListener(ev, parar));
    btn.addEventListener('contextmenu', e => e.preventDefault());
  };

  /* Chave que estica com a velocidade e amassa no fim (botão role=switch). */
  GD.squish = function (sw, aoMudar) {
    const pol = sw.querySelector('.gd-sw-pol');
    const s = { x: { x: sw.getAttribute('aria-checked') === 'true' ? 1 : 0, v: 0 } };
    const loop = GD.loop(dt => {
      const alvo = sw.getAttribute('aria-checked') === 'true' ? 1 : 0;
      const mexe = GD.spring(s.x, alvo, dt, GD.reduced ? 0.01 : 0.38, 0.55);
      const estica = clamp(Math.abs(s.x.v) * 0.09, 0, 0.45);
      pol.style.transform = `translateX(calc(${s.x.x.toFixed(4)} * var(--curso))) scaleX(${(1 + estica).toFixed(3)}) scaleY(${(1 - estica * 0.45).toFixed(3)})`;
      return mexe;
    });
    sw.addEventListener('click', () => { const v = sw.getAttribute('aria-checked') !== 'true'; sw.setAttribute('aria-checked', String(v)); aoMudar && aoMudar(v); loop.wake(); });
    /* se outro código trocar o aria-checked, a bolinha acompanha */
    new MutationObserver(() => loop.wake()).observe(sw, { attributes: true, attributeFilter: ['aria-checked'] });
    loop.wake();
    return loop;
  };

  /* =================================================================
   * FUNDO: véu de luz em WebGL2 (ideia do Aurora/DarkVeil, shader nosso)
   * ================================================================= */
  GD.veil = function (canvas, { cores = [[1, 0.42, 0.1], [1, 0.72, 0.35], [0.55, 0.16, 0.06]], fundo = [0.04, 0.035, 0.03], velocidade = 1 } = {}) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) { canvas.classList.add('gd-sem-webgl'); return null; }
    const vs = `#version 300 es
    in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
    const fs = `#version 300 es
    precision highp float;
    uniform vec2 uRes; uniform float uT; uniform vec2 uM; uniform float uMOn; uniform float uIntro;
    uniform vec3 uC0, uC1, uC2, uFundo;
    out vec4 o;
    float h(vec2 p){ p = fract(p*vec2(127.1,311.7)); p += dot(p,p+19.19); return fract(p.x*p.y); }
    float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
    void main(){
      vec2 uv = gl_FragCoord.xy/uRes;
      float asp = uRes.x/uRes.y;
      vec2 p = vec2(uv.x*asp, uv.y);
      vec3 col = uFundo;
      vec2 m = vec2(uM.x*asp, uM.y);
      for (int i=0;i<3;i++){
        float fi = float(i);
        float x = p.x*(0.9+0.25*fi) + fi*1.7;
        float ondas = 0.10*sin(x*1.3 + uT*(0.18+0.05*fi)) + 0.16*(fbm(vec2(x*0.7, uT*0.05+fi*3.))-0.5);
        float centro = 0.70 - 0.11*fi + ondas;
        float puxa = uMOn * 0.10 * exp(-pow((p.x-m.x)*2.2, 2.)) * (m.y - centro);
        float d = uv.y - (centro + puxa);
        float larg = 0.06 + 0.07*fbm(vec2(x*1.1, uT*0.07+fi));
        float faixa = exp(-d*d/(larg*larg)) ;
        float veios = 0.55 + 0.45*fbm(vec2(x*3.2, uv.y*9. - uT*0.25));
        vec3 c = i==0 ? uC0 : (i==1 ? uC1 : uC2);
        col += c * faixa * veios * (0.55 - 0.12*fi);
      }
      // brilho vindo do topo, calma embaixo (onde fica o texto)
      col += uC0 * 0.10 * smoothstep(0.35, 1.0, uv.y);
      col *= mix(0.25, 1.0, smoothstep(0.05, 0.55, uv.y));
      col = mix(uFundo, col, uIntro);
      col += (h(gl_FragCoord.xy + uT) - 0.5) * 0.035;  // grão
      o = vec4(col, 1.);
    }`;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(x)); return x; };
    let U = () => null, pronto = false;
    /* monta tudo na GPU; roda de novo quando o celular devolve o contexto */
    const montar = () => {
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      U = n => gl.getUniformLocation(pr, n);
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform3fv(U('uC0'), cores[0]); gl.uniform3fv(U('uC1'), cores[1]); gl.uniform3fv(U('uC2'), cores[2]); gl.uniform3fv(U('uFundo'), fundo);
      pronto = true;
    };
    try { montar(); } catch (err) { console.warn('GD.veil: sem fundo WebGL, usando o fallback em CSS.', err.message); canvas.classList.add('gd-sem-webgl'); return null; }
    let t = 7, intro = GD.reduced ? 1 : 0, visivel = true;
    const m = { x: 0.5, y: 0.6 }, ms = { x: { x: 0.5, v: 0 }, y: { x: 0.6, v: 0 }, on: { x: 0, v: 0 } };
    let mOn = 0;
    const ajustar = () => {
      const dpr = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1 : 1.5) * 0.75; // véu é macio: 75% da resolução basta
      canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U('uRes'), canvas.width, canvas.height);
    };
    const loop = GD.loop(dt => {
      if (!visivel || !pronto) return false;
      const anda = GD.on('veil') && !GD.reduced;
      if (anda) t += dt * velocidade;
      intro = Math.min(1, intro + dt / 2.2);
      GD.spring(ms.x, m.x, dt, 0.9, 1); GD.spring(ms.y, m.y, dt, 0.9, 1); GD.spring(ms.on, mOn, dt, 0.8, 1);
      gl.uniform1f(U('uT'), t); gl.uniform1f(U('uIntro'), smooth(intro));
      gl.uniform2f(U('uM'), ms.x.x, ms.y.x); gl.uniform1f(U('uMOn'), ms.on.x);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return anda || intro < 1 || Math.abs(ms.on.x - mOn) > 0.001;
    });
    addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); m.x = (e.clientX - r.left) / r.width; m.y = 1 - (e.clientY - r.top) / r.height; mOn = e.pointerType === 'mouse' && m.y > 0 && m.y < 1 ? 1 : 0; loop.wake(); }, { passive: true });
    new ResizeObserver(() => { ajustar(); loop.wake(); }).observe(canvas);
    GD.inView(canvas, d => { visivel = d; if (d) loop.wake(); });
    GD.watch('veil', () => loop.wake());
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); pronto = false; });
    canvas.addEventListener('webglcontextrestored', () => {
      try { montar(); ajustar(); loop.wake(); } catch (err) { canvas.classList.add('gd-sem-webgl'); }
    });
    ajustar(); loop.wake();
    return loop;
  };

  global.GD = GD;
})(window);
