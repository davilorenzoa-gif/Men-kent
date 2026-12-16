/* MÃO FIRME · liga tudo: imagens, abertura, rolagem (GSAP ScrollTrigger, sempre em scrub que volta),
   estilos com o flash seguindo o mouse (mola, método do cardápio do Pente Fino), parede de flash,
   estúdio, dúvidas, gaveta de orçamento → WhatsApp. */
(function () {
  const A = p => (window.__IMG && window.__IMG[p]) || p;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduz) document.documentElement.classList.add('sem-mov');
  const WHATS = '5511964650141'; // conceito: vai pro WhatsApp da GuDev
  gsap.registerPlugin(ScrollTrigger);

  // ---------- imagens ----------
  const imgs = [...document.querySelectorAll('img[data-src]')];
  const primeiras = imgs.filter(i => i.closest('#heroi'));
  imgs.forEach(i => { if (!i.closest('#heroi')) { i.loading = 'lazy'; i.decoding = 'async'; i.src = A(i.dataset.src); } });

  // ---------- abertura: o nome é contornado pela agulha enquanto carrega e depois enche de tinta ----------
  const ab = document.getElementById('abertura');
  const contorno = ab.querySelector('.lt'), nivel = document.getElementById('ab-nivel'), pct = document.getElementById('ab-pct');
  let carregadas = 0; const total = primeiras.length + 1; // +1 = fontes
  let mostrado = 0, alvo = 0, abriu = false;
  const t0 = performance.now();
  function passoAb() {
    mostrado += (alvo - mostrado) * 0.12;
    const minimo = Math.min(1, (performance.now() - t0) / 1400); // nunca mais rápido que 1,4 s: a linha precisa ser vista
    const v = Math.min(mostrado, minimo);
    contorno.style.strokeDashoffset = 1600 * (1 - Math.min(1, v * 1.15));
    nivel.setAttribute('y', 200 - 200 * Math.max(0, (v - 0.55) / 0.45));
    pct.textContent = Math.round(v * 100) + '%';
    if (v > 0.995 && !abriu) { abriu = true; abrir(); return; }
    requestAnimationFrame(passoAb);
  }
  const conta = () => { carregadas++; alvo = carregadas / total; };
  primeiras.forEach(i => { i.onload = i.onerror = conta; i.src = A(i.dataset.src); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(conta);
  setTimeout(() => { alvo = 1; }, 5000); // rede lenta: não prende ninguém
  function abrir() {
    window.Tinta.init();
    ab.classList.add('fora');
    setTimeout(() => { ab.remove(); }, 1100);
    window.Tinta.intro();
    window.Pele.iniciar();
    ScrollTrigger.refresh();
  }
  if (reduz) { ab.remove(); primeiras.forEach(i => i.src = A(i.dataset.src)); window.Tinta.init(); window.Tinta.intro(); window.Pele.iniciar(); }
  else requestAnimationFrame(passoAb);

  // ---------- nav: some ao descer, volta ao subir ----------
  const nav = document.querySelector('.nav'); let ultY = 0;
  addEventListener('scroll', () => { const y = scrollY; nav.classList.toggle('some', y > ultY && y > 300 && !document.body.classList.contains('gav-aberta')); ultY = y; }, { passive: true });

  // ---------- títulos: palavra por palavra ----------
  document.querySelectorAll('.gigante').forEach(h => {
    if (h.closest('#heroi')) return;
    const quebra = n => {
      [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return; if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'palavra'; const s = document.createElement('span'); s.textContent = p; w.appendChild(s); frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') quebra(c);
      });
    };
    quebra(h);
    h.querySelectorAll('.palavra>span').forEach((s, i) => s.style.transitionDelay = (i * 0.06) + 's');
    ScrollTrigger.create({ trigger: h, start: 'top 85%', onEnter: () => h.classList.add('vista'), onLeaveBack: () => h.classList.remove('vista') });
  });

  if (!reduz) {
    // ---------- 02 · do papel à pele: preso, 5 telas de rolagem ----------
    ScrollTrigger.create({
      trigger: '#pele', start: 'top top', end: () => '+=' + innerHeight * 4.2, pin: '.pele-pin', scrub: true,
      onUpdate: s => window.PeleProcesso && window.PeleProcesso.progresso(s.progress)
    });

    // ---------- 04 · parede: trilho horizontal preso, folhas balançam com a velocidade ----------
    const trilho = document.getElementById('trilho');
    const folhas = [...trilho.children];
    const dist = () => Math.max(0, trilho.scrollWidth - innerWidth);
    let giro = 0, giroAlvo = 0;
    gsap.to(trilho, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '#parede', start: 'top top', end: () => '+=' + dist(), pin: '.par-pin', scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: s => { giroAlvo = Math.max(-7, Math.min(7, s.getVelocity() / -260)); }
      }
    });
    gsap.ticker.add(() => {
      giroAlvo *= 0.9; giro += (giroAlvo - giro) * 0.12;
      folhas.forEach((f, i) => f.style.transform = `rotate(${(giro * (i % 2 ? 1 : 0.8)).toFixed(2)}deg)`);
    });

    // ---------- 06 · estúdio: a foto abre de dentro (clip-path em scrub) e o zoom sai de 1,06 pra 1 ----------
    document.querySelectorAll('.foto').forEach(f => {
      gsap.fromTo(f, { clipPath: 'inset(14% 10% 14% 10% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 6px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 95%', end: 'top 40%', scrub: true } });
      gsap.fromTo(f.querySelector('img'), { scale: 1.12 }, { scale: 1.0, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // ---------- 08 · rodapé: a tinta escorre das letras conforme a rolagem ----------
    // os pingos saem do pé das letras de verdade: desenha o nome num canvas igual ao SVG e procura as colunas com tinta na base
    const pingos = document.getElementById('pingos');
    const fazerPingos = () => {
      pingos.innerHTML = '';
      const c = document.createElement('canvas'); c.width = 1400; c.height = 470; const x = c.getContext('2d');
      try { x.fontStretch = 'extra-condensed'; } catch (e) {}
      x.font = '900 380px Archivo, Impact, sans-serif'; x.textAlign = 'left';
      const larg = x.measureText('MÃO FIRME').width; x.save(); x.translate(10, 0); x.scale(1380 / larg, 1); x.fillText('MÃO FIRME', 0, 330); x.restore();
      const linha = y => x.getImageData(0, y, 1400, 1).data;
      const base = linha(322); const cols = [];
      let i0 = -1;
      for (let i = 0; i <= 1400; i++) { const tem = i < 1400 && base[i * 4 + 3] > 200; if (tem && i0 < 0) i0 = i; if (!tem && i0 >= 0) { if (i - i0 > 14) cols.push([i0, i]); i0 = -1; } }
      cols.forEach(([a, b], k) => {
        const n = (b - a) > 70 ? 2 : 1;
        for (let j = 0; j < n; j++) {
          const w = Math.min(22, (b - a) * 0.45) - j * 4; const cx = a + (b - a) * (n === 1 ? 0.5 : 0.28 + j * 0.44) + ((k * 7) % 5 - 2);
          const r = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          r.dataset.x = cx; r.dataset.w = w; r.dataset.max = 30 + ((k * 37 + j * 23) % 100); r.dataset.k = (k + j) % 4;
          pingos.appendChild(r);
        }
      });
      pingar(ultK);
    };
    let ultK = 0;
    const pingar = k => { ultK = k; pingos.querySelectorAll('path').forEach(r => {
      const x = +r.dataset.x, w = +r.dataset.w, L = +r.dataset.max * Math.max(0, Math.min(1, k * 1.5 - r.dataset.k * 0.13));
      r.setAttribute('d', `M${x - w / 2} 318 h${w} v${L} a${w / 2} ${w / 2} 0 0 1 -${w} 0 z`);
    }); };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(fazerPingos);
    ScrollTrigger.create({ trigger: '.marca-pe', start: 'top bottom', end: 'bottom bottom', scrub: true, onUpdate: s => pingar(s.progress) });
  } else {
    document.querySelectorAll('.passos li').forEach(li => li.classList.add('ativo'));
  }

  // ---------- 03 · estilos: linha ativa + flash que segue o mouse com mola ----------
  const linhas = [...document.querySelectorAll('#linhas li')];
  const segue = document.getElementById('segue');
  const cartas = {};
  linhas.forEach(li => { const k = li.dataset.k; if (!cartas[k]) { const im = new Image(); im.alt = ''; im.src = A('img/flash/' + k + '.webp'); segue.appendChild(im); cartas[k] = im; } });
  let atual = null;
  const ativar = li => {
    if (atual === li) return; atual = li;
    linhas.forEach(l => l.classList.toggle('ativo', l === li));
    Object.entries(cartas).forEach(([k, im]) => im.classList.toggle('on', li && li.dataset.k === k));
  };
  const temMouse = matchMedia('(hover: hover) and (min-width: 861px)').matches;
  if (temMouse) {
    const m = { x: innerWidth / 2, y: innerHeight / 2 }, p = { x: m.x, y: m.y }, v = { x: 0, y: 0 };
    let rodando = false, dentro = false;
    const lista = document.getElementById('linhas');
    lista.addEventListener('pointerenter', () => { dentro = true; segue.style.opacity = 1; if (!rodando) { rodando = true; requestAnimationFrame(mola); } });
    lista.addEventListener('pointerleave', () => { dentro = false; segue.style.opacity = 0; });
    addEventListener('pointermove', e => { m.x = e.clientX; m.y = e.clientY; }, { passive: true });
    linhas.forEach(li => li.addEventListener('pointerenter', () => ativar(li)));
    // mola criticamente amortecida (K=170, C=2·√K), inclina com a velocidade
    function mola() {
      const K = 170, C = 2 * Math.sqrt(K), dt = 1 / 60;
      const ax = K * (m.x - p.x) - C * v.x, ay = K * (m.y - p.y) - C * v.y;
      v.x += ax * dt; v.y += ay * dt; p.x += v.x * dt; p.y += v.y * dt;
      const inc = Math.max(-18, Math.min(18, v.x * 0.02));
      const lado = p.x > innerWidth * 0.55 ? -300 : 60;
      segue.style.transform = `translate(${p.x + lado}px,${p.y - 150}px) rotate(${inc}deg)`;
      if (dentro || Math.abs(v.x) + Math.abs(v.y) > 1) requestAnimationFrame(mola); else rodando = false;
    }
  } else {
    // sem mouse: acende a linha que passa pelo meio da tela
    linhas.forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 55%', end: 'bottom 55%', onToggle: s => s.isActive && ativar(li) }));
    linhas.forEach(li => { const im = li.querySelector('.mini'); if (im) im.src = A(im.dataset.src); });
  }
  ativar(linhas[0]);

  // ---------- 07 · dúvidas ----------
  document.querySelectorAll('#faq button').forEach(b => b.addEventListener('click', () => {
    const aberto = b.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('#faq button').forEach(x => x.setAttribute('aria-expanded', 'false'));
    b.setAttribute('aria-expanded', aberto ? 'false' : 'true');
  }));

  // ---------- gaveta de orçamento (4 passos) → WhatsApp ----------
  const gav = document.getElementById('orcamento');
  const passos = [...gav.querySelectorAll('.passo')], pontos = [...gav.querySelectorAll('.pontos i')];
  const bVolta = document.getElementById('g-volta'), bSegue = document.getElementById('g-segue');
  const gTam = document.getElementById('g-tam'), gTamTxt = document.getElementById('g-tam-txt'), gNome = document.getElementById('g-nome'), resumo = document.getElementById('resumo');
  const dados = { ideia: '', local: '', tam: 8, primeira: '', estilo: '' };
  let passo = 0, quemAbriu = null;
  function mostra(i) {
    passo = i; passos.forEach((p, k) => p.classList.toggle('on', k === i)); pontos.forEach((p, k) => p.classList.toggle('on', k <= i));
    bVolta.style.visibility = i ? 'visible' : 'hidden';
    bSegue.textContent = i === 3 ? 'Mandar no WhatsApp' : 'Continuar';
    if (i === 3) resumo.textContent = texto(false);
    const foco = passos[i].querySelector('button,input'); foco && setTimeout(() => foco.focus({ preventScroll: true }), 60);
  }
  function texto(comNome) {
    const l = ['Oi! Quero um orçamento de tatuagem.'];
    if (comNome && gNome.value.trim()) l[0] = `Oi! Sou ${gNome.value.trim()} e quero um orçamento de tatuagem.`;
    if (dados.estilo) l.push('Estilo: ' + dados.estilo);
    if (dados.ideia) l.push('Ideia: ' + dados.ideia);
    if (dados.local) l.push('Lugar: ' + dados.local);
    l.push('Tamanho: uns ' + dados.tam + ' cm');
    if (dados.primeira) l.push(dados.primeira);
    return l.join('\n');
  }
  window.abrirOrcamento = (pre = {}) => {
    Object.assign(dados, pre);
    if (pre.tam) { gTam.value = pre.tam; gTamTxt.textContent = pre.tam + ' cm'; }
    gav.querySelectorAll('.opcoes').forEach(g => { const c = g.dataset.campo; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', dados[c] && dados[c].startsWith(b.dataset.v) ? 'true' : 'false')); });
    quemAbriu = document.activeElement;
    document.body.classList.add('gav-aberta'); gav.setAttribute('aria-hidden', 'false');
    mostra(pre.ideia ? (pre.local ? 2 : 1) : 0);
  };
  const fechar = () => { document.body.classList.remove('gav-aberta'); gav.setAttribute('aria-hidden', 'true'); quemAbriu && quemAbriu.focus && quemAbriu.focus({ preventScroll: true }); };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-orc]'); if (a) { e.preventDefault(); window.abrirOrcamento(a.dataset.estilo ? { estilo: a.dataset.estilo } : {}); }
    if (e.target.closest('[data-fecha]')) fechar();
  });
  gav.querySelectorAll('.opcoes').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    dados[g.dataset.campo] = b.dataset.v;
    if (g.dataset.campo !== 'primeira') setTimeout(() => mostra(Math.min(3, passo + 1)), 260);
  }));
  gTam.addEventListener('input', () => { dados.tam = +gTam.value; gTamTxt.textContent = gTam.value + ' cm'; });
  bVolta.addEventListener('click', () => mostra(Math.max(0, passo - 1)));
  bSegue.addEventListener('click', () => {
    if (passo < 3) return mostra(passo + 1);
    open('https://wa.me/' + WHATS + '?text=' + encodeURIComponent(texto(true)), '_blank', 'noopener');
  });
  addEventListener('keydown', e => {
    if (!document.body.classList.contains('gav-aberta')) return;
    if (e.key === 'Escape') fechar();
    if (e.key === 'Tab') { // foco preso na gaveta
      const f = [...gav.querySelectorAll('button,input')].filter(x => x.offsetParent !== null);
      if (!f.length) return; const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  mostra(0);
  addEventListener('load', () => ScrollTrigger.refresh());
})();
