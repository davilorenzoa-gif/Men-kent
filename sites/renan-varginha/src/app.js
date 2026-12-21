/* ====== DADOS · TROQUE AQUI ====== */
const DADOS = { whatsapp: '5524999972532', nome: 'Dr. Renan Varginha' };
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sv = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, raiz = document.documentElement;
const wa = t => 'https://wa.me/' + DADOS.whatsapp + '?text=' + encodeURIComponent(t);
$$('[data-wa]').forEach(a => a.href = wa(a.dataset.wa));

/* títulos: palavra por palavra */
$$('[data-pal]').forEach(h => { const w = h.textContent.trim().split(/\s+/); h.textContent = ''; w.forEach((p, i) => { const a = document.createElement('span'), b = document.createElement('span'); a.className = 'w'; b.style.setProperty('--i', i); b.textContent = p; a.append(b); h.append(a, i < w.length - 1 ? ' ' : ''); }); });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('veio'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); $$('.vai').forEach(e => io.observe(e));

/* gavetas */
$$('[data-gav]').forEach(b => b.onclick = e => { e.preventDefault(); $('#' + b.dataset.gav).showModal(); });
$$('dialog').forEach(d => { d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fecha]')) d.close(); }); });

/* ---------- viagem pelo corpo ---------- */
const FATO = { figado: ['Fígado', 'Produz a bile e filtra o sangue.'], vesicula: ['Vesícula', 'Guarda a bile entre as refeições.'], vias: ['Vias biliares', 'Levam a bile do fígado até o intestino.'], estomago: ['Estômago', 'Começa a digestão dos alimentos.'], pancreas: ['Pâncreas', 'Produz enzimas da digestão e insulina.'], duodeno: ['Duodeno', 'Primeira parte do intestino. Recebe a bile e o suco do pâncreas.'], intestino: ['Intestino', 'Absorve nutrientes e água.'], esofago: ['Esôfago', 'Leva o alimento da boca até o estômago.'], baco: ['Baço', 'Filtra o sangue e participa da defesa do corpo.'] };
const SEGN = { seg1: 'I, o lobo caudado', seg2: 'II', seg3: 'III', seg4: 'IV', seg5: 'V', seg6: 'VI', seg8: 'VIII', seg9: 'VII' };
// trechos da rolagem (0 a 1)
const T = { fig: [.015, .15], area: [.27, .45], voo: [.58, .637] };
// nome, começo e fim na rolagem, e pra que lado ele sai
const PASSA = [['Intestino', .632, .7, -.5, .5], ['Estômago', .69, .785, .55, -.45], ['Vesícula', .772, .862, -.55, .4], ['Fígado', .848, .935, .5, -.5]];
const NADA = ['nenhum'], FOCO = { hbp: ['figado', 'vesicula', 'vias', 'pancreas', 'duodeno'], onc: ['esofago', 'estomago', 'figado', 'pancreas', 'intestino'], ger: NADA, vid: NADA, dig: null };
const ETI = { dig: [[[.1, 1.42, 0], 'Esôfago'], [[.8, .3, .6], 'Estômago'], ['intestino', 'Intestinos']], hbp: [['figado', 'Fígado'], ['vesicula', 'Vesícula'], ['pancreas', 'Pâncreas']], ger: [[[0, -1, 1.05], 'Umbigo'], [[-.78, -2.3, .85], 'Virilha']], vid: [[[0, -1, 1.05], 'Câmera'], [[-.95, -.25, .95], 'Pinça'], [[.95, -.25, .95], 'Pinça']] };
const corpo = $('#corpo'), palco = $('#palco'), topo = $('#inicio'), tela = $('#cena'), achado = $('#achado'), etis = $('#etis'), trilho = $('#trilho');
let C = null, vw = innerWidth, vh = innerHeight, cel = vw < 820, atual = '', H = vh, qs = null, sel = 'dig', ar = null;
const etiEl = [0, 1, 2, 3].map(() => { const e = document.createElement('div'); e.className = 'eti'; e.innerHTML = '<i></i><span></span>'; etis.append(e); return e; });
function mede() { vw = innerWidth; vh = palco.clientHeight || innerHeight; cel = vw < 820; H = tela.clientHeight || vh; if (C) C.mede(); }
let tR; addEventListener('resize', () => { if (cel && innerWidth === vw) return; clearTimeout(tR); tR = setTimeout(mede, 120); });

// poses: desktop com o objeto à direita, celular com o objeto em cima
const pose = () => cel ? {
  heroi: [-.36, 1 - 2 * Math.min(1.04 * vw, (vh < 700 ? .4 : .5) * vh) / vh + .2, .46, -.1, .62, .05, -.25], fig: [0, .3, .84, -.1, .62, .05, -.12], fig2: [0, .3, .62, -.1, .62, .05, .3], sis: [0, .27, .66, 0, -.62, 0, 0], dig: [0, .27, .68, 0, -.6, 0, -.12], hbp: [0, .26, .98, 0, .3, 0, .1], onc: [0, .27, .68, 0, -.6, 0, .14], ger: [0, .37, .6, 0, -1, 0, -.1], vid: [0, .27, .76, 0, -.6, 0, 0], mergulho: [0, .06, 7, 0, -1, 1, 0]
} : {
  heroi: [.045, -.4, .8, -.1, .62, .05, -.25], fig: [.32, 0, 1.55, -.1, .62, .05, -.15], fig2: [.32, 0, 1.18, -.1, .62, .05, .35], sis: [.32, -.05, 1, 0, -.55, 0, 0], dig: [.32, -.05, 1.04, 0, -.5, 0, -.18], hbp: [.32, 0, 1.8, 0, .35, 0, .12], onc: [.32, -.05, 1.04, 0, -.5, 0, .2], ger: [.3, 0, 1.25, 0, -1.05, 0, -.15], vid: [.3, 0, 1.25, 0, -.7, 0, 0], mergulho: [.32, 0, 8, 0, -1, 1, 0] };
const CH = [['heroi', -.115], ['fig', .02], ['fig2', .11], ['fig2', .145], ['longe', .185], ['area', .265], ['area', .46], ['mergulho', .555]];
let P = pose();
const letras = PASSA.map(([n]) => { const e = document.createElement('b'); e.textContent = n; $('#letras').append(e); return e; });
function prog() { const r = corpo.getBoundingClientRect(), tot = r.height - vh; return { p: -r.top / tot, topo: r.top, fim: r.bottom }; }

function pinta(t) {
  const g = prog(), p = g.p, E = C.E, S = C.S;
  const fora = g.fim < 0; tela.style.visibility = fora ? 'hidden' : 'visible'; if (fora) return;
  tela.style.transform = g.fim < vh ? `translateY(${g.fim - vh}px)` : '';
  const q0 = g.topo > 0 ? -.115 * lim(g.topo / topo.offsetHeight) : p; // topo = trecho negativo
  // a câmera desliza atrás do dedo ou da roda, sem dar tranco
  qs = qs === null || calmo || Math.abs(q0 - qs) > .3 ? q0 : qs + (q0 - qs) * .16; const q = qs;
  // a área escolhida puxa o corpo pra pose dela
  const da = P[sel]; ar = ar ? ar.map((v, n) => v + (da[n] - v) * .09) : [...da]; P.area = ar; P.longe = [da[0], da[1] * .4, .004, ...da.slice(3)];
  let i = 0; while (i < CH.length - 2 && q > CH[i + 1][1]) i++;
  const A = P[CH[i][0]], B = P[CH[i + 1][0]], k = CH[i + 1][0] === 'mergulho' ? Math.pow(lim((q - CH[i][1]) / (CH[i + 1][1] - CH[i][1])), 2.4) : sv(CH[i][1], CH[i + 1][1], q), m = n => mix(A[n], B[n], k);
  E.px = m(0); E.py = m(1); E.s = m(2); E.piv.set(m(3), m(4), m(5)); E.ry = m(6); E.heroi = 1 - sv(-.1, .02, q);
  E.poseV = P.fig2; E.voa = lim((q - .14) / .125); const chegou = E.voa > 0; E.abre = chegou ? 0 : sv(.025, .1, q); E.junta = chegou ? 1 : 0; E.casca = (chegou ? sv(.2, .27, q) : 0) * (atual === 'area' && sel === 'hbp' ? .45 : 1) * (1 - sv(.5, .54, q));
  const dentro = q > .558; if (dentro !== E.dentro) { E.dentro = dentro; S.dx = S.dy = S.vx = S.vy = S.olhaX = S.olhaY = 0; }
  E.v = lim((q - .558) / .44); E.luz = sv(.95, .995, q);
  E.cx = cel ? .5 : .66; E.cy = .5;
  // íris: fecha no umbigo, troca de cena, abre lá dentro
  if (q > .5 && q < .62) { const max = Math.hypot(vw, vh); E.iris = dentro ? mix(0, max, Math.pow(lim((q - .558) / .055), 1.2)) : mix(max, 0, sv(.5, .558, q)); } else E.iris = -1;
  let novo = ''; for (const n in T) if (q >= T[n][0] && q < T[n][1]) novo = n;
  if (novo !== atual) { atual && $('#p-' + atual).classList.remove('on'); atual = novo; novo && $('#p-' + novo).classList.add('on'); E.foco = novo === 'area' ? FOCO[sel] : null; esconde(); S.puxado = S.sobre = null; if (!dentro) S.vx = S.vy = 0;
    if (novo) $$('button', trilho).forEach(b => b.classList.toggle('on', b.dataset.ir === novo)); }
  trilho.classList.toggle('noite', q > .543 && q < .965); if (dentro) $$('button', trilho).forEach(b => b.classList.toggle('on', b.dataset.ir === 'voo'));
  // ao trocar de trecho a peça volta de frente
  if (!pega && !dentro && Math.abs(S.vx) < .001) { S.dx *= atual ? .992 : .9; S.dy *= .97; }
  const L = !dentro && (atual === 'area' && !preso && ETI[sel]) || []; const lm = cel ? $('#p-area').offsetTop - 26 : vh; const pts = L.map(([o, n]) => ({ n, ...(Array.isArray(o) ? C.ponto(...o) : C.lugar(o)) })); 
  const meio = (E.px + 1) / 2 * vw, lados = [[], []]; pts.forEach(o => { o.e = cel ? o.x > meio + 4 : o.x < meio - 4; lados[+o.e].push(o); });
  etiEl.forEach((e, j) => { const o = pts[j]; e.classList.toggle('on', !!o && o.y < lm && o.y > 84); if (o) { if (e.dataset.n !== o.n) { e.dataset.n = o.n; e.lastChild.textContent = o.n; } e.classList.toggle('e', o.e); e.style.transform = `translate(${o.x}px,${o.y}px)`; } });
  if (preso && achado.classList.contains('on')) { const l = C.lugar(preso); achado.style.left = lim(l.x, 140, vw - 140) + 'px'; achado.style.top = Math.max(150, l.y - 18) + 'px'; }
  // os nomes nascem no fundo, crescem e passam pelo lado de quem olha
  letras.forEach((e, i) => { const [, a, b, dx, dy] = PASSA[i], u = (q - a) / (b - a); if (u <= 0 || u >= 1) { e.style.opacity = 0; return; } const k = Math.pow(u, 6); e.style.opacity = sv(0, .3, u) * (1 - sv(.9, 1, u));
    e.style.transform = `translate(${vw / 2 + dx * vw * k * 1.6}px,${vh * .46 + dy * vh * k * 1.4}px) translate(-50%,-50%) scale(${(.45 + .55 * sv(0, .75, u) + 5 * k) * (cel ? .46 : 1)})`; });
}
let preso = null;
function mostra(nome, tit, txt) { preso = nome; achado.innerHTML = '<b></b><span></span>'; achado.firstChild.textContent = tit; achado.lastChild.textContent = txt; achado.classList.add('on'); }
function esconde() { preso = null; achado.classList.remove('on'); }

/* o que ele opera: um toque, uma área */
$$('[data-area]').forEach(b => b.onclick = () => { sel = b.dataset.area; $$('[data-area]').forEach(o => o.setAttribute('aria-pressed', o === b)); $$('[data-painel]').forEach(p => p.hidden = p.dataset.painel !== sel); esconde(); if (C) { C.E.foco = FOCO[sel]; C.S.puxado = null; C.S.vx = 0; } });

/* girar e tocar */
let pega = null;
function liga(el) {
  el.addEventListener('pointerdown', e => { if (!C || e.target.closest('a,button,input,label')) return; pega = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), m: e.pointerType === 'mouse' }; C.S.vx = C.S.vy = 0; });
  el.addEventListener('pointermove', e => { if (!C) return; if (pega) { const dx = e.clientX - pega.x, dy = e.clientY - pega.y; pega.x = e.clientX; pega.y = e.clientY; if (C.E.dentro) { C.S.olhaX = lim(C.S.olhaX + dx * .0035, -.7, .7); if (pega.m) C.S.olhaY = lim(C.S.olhaY + dy * .0035, -.5, .5); return; } C.S.vx = dx * .0062; if (pega.m) C.S.vy = dy * .004; if (Math.abs(e.clientX - pega.x0) > 12) $('#dica1').classList.add('fora'); }
    else if (e.pointerType === 'mouse' && ['fig', 'area'].includes(atual)) { const r = tela.getBoundingClientRect(), h = C.toca(e.clientX, e.clientY - r.top); C.S.sobre = h ? (atual === 'fig' && SEGN[h.peca] ? h.peca : h.orgao) : null; palco.style.cursor = h ? 'pointer' : ''; } });
}
liga(topo); liga(palco);
addEventListener('pointerup', e => { if (!pega) return; const d = Math.hypot(e.clientX - pega.x0, e.clientY - pega.y0), curto = performance.now() - pega.t < 450; pega = null; if (d > 8 || !curto || !atual || C.E.dentro) return;
  const r = tela.getBoundingClientRect(), h = C.toca(e.clientX, e.clientY - r.top); C.S.puxado = null; if (!h) return esconde();
  if (atual === 'fig' && SEGN[h.peca]) { C.S.puxado = h.peca; mostra(h.peca, 'Segmento ' + SEGN[h.peca], h.peca === 'seg1' ? 'Fica atrás, perto da veia cava.' : ({ seg2: 1, seg3: 1, seg4: 1 }[h.peca] ? 'Parte do fígado esquerdo.' : 'Parte do fígado direito.')); }
  else mostra(h.orgao, ...FATO[h.orgao]); });
addEventListener('pointercancel', () => pega = null);
$$('[data-ir]').forEach(b => b.onclick = e => { e.preventDefault(); const r = corpo.getBoundingClientRect(), f = { fig: .11, area: .32, voo: .61 }[b.dataset.ir]; scrollTo({ top: scrollY + r.top + (r.height - vh) * f, behavior: calmo ? 'auto' : 'smooth' }); });

function foto0() { const [x, y, e] = pose().heroi, H = tela.clientHeight || vh, f = $('#fig0'); f.style.width = .3381 * e * H + 'px'; f.style.height = 'auto'; f.style.transform = `translate(${(x + 1) / 2 * vw - .1696 * e * H}px,${(1 - y) / 2 * H - .1345 * e * H}px)`; f.style.opacity = ''; }
let ligou = false;
function carrega3d() { if (ligou) return; ligou = true;
  const inicia = () => { try { mede(); C = window.CenaRenan.criar(tela, { pronto() { P = pose(); tela.classList.add('on'); $('#fig0').classList.add('fora'); }, erro: sem3d, pegando: () => !!pega }); window.__cena = C; } catch (e) { sem3d(); } };
  if (window.CenaRenan) return inicia(); const s = document.createElement('script'); s.src = 'js/cena.js'; s.onload = inicia; s.onerror = sem3d; document.head.append(s);
}
function sem3d() { C = null; raiz.classList.add('sem3d'); tela.style.display = 'none'; }
mede(); foto0();
// o arquivo do 3D baixa depois da página; só roda no primeiro gesto (celular fraco abre leve)
(document.readyState === 'complete' ? f => f() : f => addEventListener('load', f))(() => { if (!window.CenaRenan) setTimeout(() => { if (ligou) return; const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = 'js/cena.js'; l.fetchPriority = 'low'; document.head.append(l); }, 3000); if (scrollY > 40) carrega3d(); });
for (const n of ['pointerdown', 'pointermove', 'touchstart', 'scroll', 'keydown', 'wheel']) addEventListener(n, carrega3d, { once: true, passive: true });
addEventListener('resize', () => { P = pose(); foto0(); });

/* ---------- relógio único ---------- */
const cab = $('#cab'), barra = $('#barra'), sorriso = $('#sorriso'); let yA = scrollY; const ESC = $$('.escuro'), ag = $('#agendar');
function rolou() {
  const y = scrollY, r = corpo.getBoundingClientRect(), noTopo = r.top > 70, escuro = ESC.some(s => { const b = s.getBoundingClientRect(); return b.top < 40 && b.bottom > 40; }) || (r.bottom > 60 && prog().p > .543 && prog().p < .965 && !raiz.classList.contains('sem3d'));
  cab.classList.toggle('claro', !noTopo && !escuro); const noite = noTopo || escuro; cab.style.setProperty('--l2', noite ? '#8FD3C9' : ''); cab.style.setProperty('--l3', noite ? '#ffffff80' : ''); cab.style.setProperty('--l1', noite && !noTopo ? '#0d3454' : '');
  if (Math.abs(y - yA) > 6) { cab.classList.toggle('some', y > yA && r.bottom < 0); yA = y; }
  barra.classList.toggle('on', noTopo ? y > vh * .75 : !(r.bottom > vh && false) && ag.getBoundingClientRect().top > vh * .6 || ag.getBoundingClientRect().bottom < vh * .4);
  if (!calmo) { const s = sorriso.parentNode.getBoundingClientRect(); if (s.top < vh && s.bottom > 0) sorriso.style.transform = `translateY(${((s.top + s.height / 2) / vh - .5) * -3.4}%)`; }
}
addEventListener('scroll', rolou, { passive: true }); rolou();
(function q(t) { if (C && C.pronto) { pinta(t); if (tela.style.visibility !== 'hidden') C.quadro(t); } requestAnimationFrame(q); })(0);

/* voo pelas fotos: cada uma tem um lugar no espaço, a rolagem anda pra frente */
{ const sec = $('#voo'), pal = $('#voo-p'), it = $$('.voa', pal), PASSO = 900, N = it.length; let z = null, mx = 0, my = 0, ax = 0, ay = 0; if (!calmo) { sec.classList.add('vivo'); sec.style.height = 100 + N * 58 + 'svh';
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ax = e.clientX / vw - .5; ay = e.clientY / vh - .5; } }, { passive: true });
  (function q() { requestAnimationFrame(q); const b = sec.getBoundingClientRect(); if (b.bottom < -50 || b.top > innerHeight + 50) return; const alvo = (f => { const x = lim(f) * (N - 1), k = Math.floor(x); return (k + (x - k) - .8 * Math.sin((x - k) * 6.283) / 6.283) * PASSO; })(-b.top / (b.height - innerHeight)); // perto de cada foto o voo desacelera
    z = z === null ? alvo : z + (alvo - z) * .14; mx += (ax - mx) * .06; my += (ay - my) * .06;
    it.forEach((e, i) => { const d = z - i * PASSO - (i ? 30 : 0), vis = d > -PASSO * 3.2 && d < 860; e.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) return; const l = i ? (i % 2 ? 1 : -1) : 0, x = l * vw * (cel ? .05 : .17) - mx * 90, y = (i ? (i % 3 - 1) * vh * .07 : 0) - my * 60;
      e.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,${d}px) rotateY(${-l * 7}deg)`; e.style.opacity = sv(-PASSO * (i === 1 ? .8 : i === 2 ? 1.5 : 2.6), -PASSO * (i === 1 ? .35 : .9), d) * (1 - sv(480, 840, d)); e.style.zIndex = 100 - i; }); })(); } }

/* lupa no título */
{ const papel = $('#papel'), lupa = $('#lupa'), img = $('img', papel), Z = 2.3; let x = .5, y = .455;
  const poe = () => { const w = img.offsetWidth, h = img.offsetHeight, d = lupa.offsetWidth; lupa.style.transform = `translate(${x * w - d / 2}px,${y * h - d / 2}px)`; lupa.style.backgroundSize = `${w * Z}px ${h * Z}px`; lupa.style.backgroundPosition = `${-(x * w * Z - d / 2)}px ${-(y * h * Z - d / 2)}px`; img.style.setProperty('--ry', (x - .5) * 7 + 'deg'); img.style.setProperty('--rx', (.5 - y) * 5 + 'deg'); };
  const vai = e => { const r = papel.getBoundingClientRect(); x = lim((e.clientX - r.left) / r.width, .04, .96); y = lim((e.clientY - r.top) / r.height, .05, .95); poe(); }; let p = false;
  papel.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || p) vai(e); }); lupa.addEventListener('pointerdown', e => { p = true; lupa.setPointerCapture(e.pointerId); }); lupa.addEventListener('pointerup', () => p = false); lupa.addEventListener('pointercancel', () => p = false); papel.addEventListener('click', vai);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { lupa.style.backgroundImage = `url("${img.currentSrc || img.src}")`; poe(); if (img.complete) o.disconnect(); else img.onload = () => { o.disconnect(); lupa.style.backgroundImage = `url("${img.src}")`; poe(); }; } }, { rootMargin: '300px' }).observe(papel); addEventListener('resize', poe); }
$$('[data-copia]').forEach(b => b.onclick = async () => { const e = $('em', b); try { await navigator.clipboard.writeText(b.dataset.copia); e.textContent = 'Copiado'; } catch { e.textContent = 'Segure para copiar'; } setTimeout(() => e.textContent = 'Copiar', 1800); });

/* tv */
{ const v = $('#tv-v'), c = $('#chuvisco'), x = c.getContext('2d'), bs = $$('#canais button'); let vis = false; const fonte = n => window.VIDEOS ? VIDEOS[n] : `video/${n}.mp4`, capa = n => (window.CAPAS || {})[n] || `img/${n}.jpg`;
  function chuva(ms, meio) { if (calmo) return meio(); const t0 = performance.now(), d = x.createImageData(160, 90); let feito = false; (function q(t) { const k = (t - t0) / ms; for (let i = 0; i < d.data.length; i += 4) { const g = Math.random() * 210; d.data[i] = d.data[i + 1] = d.data[i + 2] = g; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); c.style.opacity = k < .7 ? 1 : 0; if (k > .3 && !feito) { feito = true; meio(); } if (k < 1) requestAnimationFrame(q); else c.style.opacity = 0; })(t0); }
  const liga = n => { v.poster = capa(n); v.src = fonte(n); if (vis && !calmo) v.play().catch(() => { }); };
  bs.forEach((b, i) => b.onclick = () => { bs.forEach(o => o.setAttribute('aria-pressed', o === b)); chuva(420, () => { $('#canal').textContent = i + 1; $('#tv-l').href = b.dataset.l; liga(b.dataset.v); }); });
  $('#tela').onclick = () => { const i = bs.findIndex(b => b.getAttribute('aria-pressed') === 'true'); bs[(i + 1) % bs.length].click(); };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) { if (!v.src) liga('rj1-jun'); else if (!calmo) v.play().catch(() => { }); } else v.pause(); }, { threshold: .25 }).observe($('#tela')); }

/* agendamento */
{ const n = $('#f-nome'), t = $('#f-tel'), ok = $('#f-ok'), prev = $('#previa'), num = s => { let d = s.replace(/\D/g, ''); if (d.length > 11 && d.startsWith('55')) d = d.slice(2); return d; };
  const bonito = s => { const d = num(s); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : s.trim(); };
  const msg = () => { const m = $('[name=motivo]:checked').value, q = `Meu nome é ${n.value.trim() || '___'}`, c = { 'Agendar consulta': `${q} e gostaria de agendar uma consulta com o ${DADOS.nome}.`, 'Marcar retorno': `${q} e sou paciente do ${DADOS.nome}. Gostaria de marcar um retorno.`, 'Dúvida sobre procedimento': `${q} e tenho uma dúvida geral sobre procedimentos.`, 'Outro assunto': `${q} e gostaria de falar com o atendimento do ${DADOS.nome}.` }[m]; return `Olá! ${c}\nTelefone: ${t.value.trim() ? bonito(t.value) : '___'}\n(Mensagem enviada pelo site)`; };
  const at = () => { prev.textContent = msg(); $('#hora').textContent = new Date().toTimeString().slice(0, 5); }; $('#form').addEventListener('input', at); at();
  const erro = (c, id, m) => { c.setAttribute('aria-invalid', !!m); $(id).textContent = m; return !m; };
  const vN = () => erro(n, '#e-nome', n.value.trim().length < 3 ? 'Escreva o seu nome.' : ''), vT = () => erro(t, '#e-tel', [10, 11].includes(num(t.value).length) && num(t.value)[0] !== '0' ? '' : 'Confira o número: são 10 ou 11 dígitos com o DDD.'), vO = () => erro(ok, '#e-ok', ok.checked ? '' : 'Marque para continuar.');
  t.onblur = () => { if (t.value && vT()) { t.value = bonito(t.value); at(); } }; n.onblur = () => n.value && vN(); ok.onchange = () => ok.checked && vO();
  $('#form').onsubmit = e => { e.preventDefault(); const r = [[vN(), n], [vT(), t], [vO(), ok]], f = r.find(x => !x[0]); if (f) return f[1].focus(); t.value = bonito(t.value); const u = wa(msg()); const w = open(u, '_blank'); if (w) w.opener = null; const st = $('#f-st'); st.innerHTML = '<a target="_blank" rel="noopener">Abrir o WhatsApp</a>'; st.firstChild.href = u; st.prepend(`Mensagem pronta, ${n.value.trim().split(' ')[0]}. ${w ? 'É só tocar em enviar. Não abriu? ' : 'Toque para enviar: '}`); }; }
$('#ver-mapa').onclick = e => { const f = document.createElement('iframe'); f.src = e.target.dataset.src; f.title = 'Mapa do Núcleo IMC em Resende'; $('#mapa').append(f); };
