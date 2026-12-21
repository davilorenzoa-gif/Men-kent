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
const T = { fig: [.015, .185], sis: [.215, .315], dig: [.325, .415], hbp: [.425, .515], onc: [.525, .6], ger: [.61, .685], vid: [.695, .775], camera: [.865, 1.01] };
const FOCO = { hbp: ['figado', 'vesicula', 'vias', 'pancreas', 'duodeno'], onc: ['esofago', 'estomago', 'figado', 'pancreas', 'intestino'], ger: ['nenhum'], vid: ['nenhum'] };
const ETI = { dig: [[[.1, 1.42, 0], 'Esôfago'], [[.8, .3, .6], 'Estômago'], [[-.75, .75, .7], 'Fígado'], ['intestino', 'Intestinos']], hbp: [['figado', 'Fígado'], ['vesicula', 'Vesícula'], ['pancreas', 'Pâncreas']], ger: [[[0, -1, 1.05], 'Umbigo'], [[-.78, -2.3, .85], 'Virilha']], vid: [[[0, -1, 1.05], 'Câmera'], [[-.95, -.25, .95], 'Pinça'], [[.95, -.25, .95], 'Pinça']] };
const corpo = $('#corpo'), palco = $('#palco'), topo = $('#inicio'), tela = $('#cena'), iris = $('#iris'), mira = $('#mira'), miraG = $('#mira-g'), visto = $('#visto'), toque = $('#toque'), achado = $('#achado'), etis = $('#etis'), trilho = $('#trilho');
let C = null, vw = innerWidth, vh = innerHeight, cel = vw < 820, atual = '', achados = {}, alvo = null, foco = null, carga = 0, antes = 0, feito = false, rc = 0, cx = 0, cy = 0;
const etiEl = [0, 1, 2, 3].map(() => { const e = document.createElement('div'); e.className = 'eti'; e.innerHTML = '<i></i><span></span>'; etis.append(e); return e; });
function mede() { vw = innerWidth; vh = palco.clientHeight || innerHeight; cel = vw < 820; rc = cel ? Math.min(vw * .44, vh * .235) : Math.min(vh * .42, vw * .27); cx = cel ? vw / 2 : vw * .66; cy = cel ? vh * .47 : vh * .5;
  for (const e of [mira, toque]) { e.style.width = e.style.height = rc * 2 + 'px'; e.style.left = cx + 'px'; e.style.top = cy + 'px'; } iris.style.left = cx + 'px'; iris.style.top = cy + 'px'; if (C) C.mede(); }
let tR; addEventListener('resize', () => { if (cel && innerWidth === vw) return; clearTimeout(tR); tR = setTimeout(mede, 120); });

// poses: desktop com o objeto à direita, celular com o objeto em cima
const pose = () => cel ? {
  heroi: [-.36, 1 - 2 * Math.min(1.04 * vw, (vh < 700 ? .4 : .5) * vh) / vh + .2, .46, -.1, .62, .05, -.25], fig: [0, .3, .84, -.1, .62, .05, -.12], fig2: [0, .3, .62, -.1, .62, .05, .3], sis: [0, .27, .66, 0, -.62, 0, 0], dig: [0, .27, .68, 0, -.6, 0, -.12], hbp: [0, .26, .98, 0, .3, 0, .1], onc: [0, .27, .68, 0, -.6, 0, .14], ger: [0, .27, .78, 0, -1, 0, -.1], vid: [0, .27, .76, 0, -.6, 0, 0], mergulho: [0, .06, 7, 0, -1, 1, 0]
} : {
  heroi: [.045, -.4, .8, -.1, .62, .05, -.25], fig: [.32, 0, 1.55, -.1, .62, .05, -.15], fig2: [.32, 0, 1.18, -.1, .62, .05, .35], sis: [.32, -.05, 1, 0, -.55, 0, 0], dig: [.32, -.05, 1.04, 0, -.5, 0, -.18], hbp: [.32, 0, 1.8, 0, .35, 0, .12], onc: [.32, -.05, 1.04, 0, -.5, 0, .2], ger: [.3, 0, 1.25, 0, -1.05, 0, -.15], vid: [.3, 0, 1.25, 0, -.7, 0, 0], mergulho: [.32, 0, 8, 0, -1, 1, 0] };
const CH = [['heroi', -.115], ['fig', .02], ['fig2', .11], ['fig2', .17], ['sis', .24], ['sis', .3], ['dig', .34], ['dig', .405], ['hbp', .44], ['hbp', .505], ['onc', .54], ['onc', .59], ['ger', .62], ['ger', .675], ['vid', .71], ['vid', .76], ['mergulho', .845]];
let P = pose();
function prog() { const r = corpo.getBoundingClientRect(), tot = r.height - vh; return { p: -r.top / tot, topo: r.top, fim: r.bottom }; }

function pinta(t) {
  const g = prog(), p = g.p, E = C.E, S = C.S;
  const fora = g.fim < 0; tela.style.visibility = fora ? 'hidden' : 'visible'; if (fora) return;
  tela.style.transform = g.fim < vh ? `translateY(${g.fim - vh}px)` : '';
  const q = g.topo > 0 ? -.115 * lim(g.topo / topo.offsetHeight) : p; // topo = trecho negativo
  let i = 0; while (i < CH.length - 2 && q > CH[i + 1][1]) i++;
  const A = P[CH[i][0]], B = P[CH[i + 1][0]], k = CH[i + 1][0] === 'mergulho' ? Math.pow(lim((q - CH[i][1]) / (CH[i + 1][1] - CH[i][1])), 2.4) : sv(CH[i][1], CH[i + 1][1], q), m = n => mix(A[n], B[n], k);
  E.px = m(0); E.py = m(1); E.s = m(2); E.piv.set(m(3), m(4), m(5)); E.ry = m(6); E.heroi = 1 - sv(-.1, .02, q);
  E.abre = sv(.025, .1, q) * (1 - sv(.165, .225, q)); E.junta = sv(.175, .27, q); E.casca = sv(.2, .3, q) * (1 - .55 * sv(.41, .45, q) * (1 - sv(.515, .55, q))) * (1 - sv(.79, .83, q));
  const dentro = q > .848; if (dentro !== E.dentro) { E.dentro = dentro; S.dx = S.dy = S.vx = S.vy = 0; if (dentro) { S.yaw = S.yT = 0; S.pit = S.pT = -.1; } }
  E.cx = cx / vw; E.cy = cy / vh; E.rc = rc / vh;
  // íris: fecha no ponto mais fundo, troca de cena, abre lá dentro
  if (q > .79) { const max = Math.hypot(vw, vh), r = dentro ? mix(0, rc, sv(.848, .895, q)) : mix(max, 0, sv(.79, .848, q)); iris.style.display = 'block'; iris.style.width = iris.style.height = r * 2 + 'px'; } else iris.style.display = 'none';
  let novo = ''; for (const n in T) if (q >= T[n][0] && q < T[n][1]) novo = n;
  if (novo !== atual) { atual && $('#p-' + atual).classList.remove('on'); atual = novo; novo && $('#p-' + novo).classList.add('on'); E.foco = FOCO[novo] || (['', 'fig', 'sis', 'dig', 'camera'].includes(novo) ? null : E.foco); esconde(); S.puxado = S.sobre = null; if (!dentro) { S.vx = S.vy = 0; }
    const sec = novo === 'fig' ? 'fig' : novo === 'sis' ? 'sis' : novo === 'camera' ? 'camera' : novo ? 'dig' : ''; if (sec) $$('button', trilho).forEach(b => b.classList.toggle('on', b.dataset.ir === sec)); mira.classList.toggle('on', novo === 'camera'); toque.classList.toggle('on', novo === 'camera'); }
  trilho.classList.toggle('noite', q > .82);
  // ao trocar de trecho a peça volta de frente
  if (!pega && !dentro && Math.abs(S.vx) < .001) { S.dx *= atual ? .992 : .9; S.dy *= .97; }
  const L = !dentro && ETI[atual] || []; const pts = L.map(([o, n]) => ({ n, ...(Array.isArray(o) ? C.ponto(...o) : C.lugar(o)) })); 
  const meio = (E.px + 1) / 2 * vw, lados = [[], []]; pts.forEach(o => { o.e = cel ? o.x > meio + 4 : o.x < meio - 4; lados[+o.e].push(o); });
  etiEl.forEach((e, j) => { const o = pts[j]; e.classList.toggle('on', !!o); if (o) { if (e.dataset.n !== o.n) { e.dataset.n = o.n; e.lastChild.textContent = o.n; } e.classList.toggle('e', o.e); e.style.transform = `translate(${o.x}px,${o.y}px)`; } });
  if (preso && achado.classList.contains('on')) { const l = C.lugar(preso); achado.style.left = lim(l.x, 140, vw - 140) + 'px'; achado.style.top = Math.max(150, l.y - 18) + 'px'; }
  if (dentro) missao(t);
}
let preso = null;
function mostra(nome, tit, txt) { preso = nome; achado.innerHTML = '<b></b><span></span>'; achado.firstChild.textContent = tit; achado.lastChild.textContent = txt; achado.classList.add('on'); }
function esconde() { preso = null; achado.classList.remove('on'); }

/* missão da câmera */
function missao(t) {
  // conta o tempo na mira; se tremer na borda de outro órgão, desce devagar em vez de zerar
  const dt = Math.min(120, t - (antes || t)); antes = t; const certo = alvo && $(`[data-meta="${alvo}"]`) && !achados[alvo];
  if (certo && alvo !== foco) { foco = alvo; carga = 0; } carga = lim(carga + (certo ? dt : -dt * .5), 0, 900);
  const a = foco, k = carga / 900; miraG.style.strokeDashoffset = 1 - k; C.S.garraT = k;
  if (k >= 1) { achados[a] = 1; $(`[data-meta="${a}"]`).classList.add('ok'); $(`[data-meta="${a}"]`).setAttribute('aria-label', FATO[a][0] + ', encontrado'); carga = 0; C.S.garraT = 0; navigator.vibrate && navigator.vibrate(18);
    if (Object.keys(achados).length === 4 && !feito) { feito = true; $('#fim').textContent = 'Você achou os quatro. Na cirurgia, toda a equipe acompanha essa imagem no monitor.'; } }
}
$$('[data-meta]').forEach(b => b.onclick = () => { if (!C) return; const d = C.direcao(b.dataset.meta); C.S.yT = lim(d.yaw, -.95, .95); C.S.pT = lim(d.pit + (b.dataset.meta === 'figado' ? .1 : 0), -.6, .95); });
$('#zoom').oninput = e => { if (C) C.S.fT = e.target.value / 100; };
{ let a = null; const olha = (x, y) => { C.S.yT = lim(x, -.95, .95); C.S.pT = lim(y, -.6, .95); };
  toque.addEventListener('pointerdown', e => { a = [e.clientX, e.clientY, C.S.yT, C.S.pT]; toque.setPointerCapture(e.pointerId); e.stopPropagation(); });
  toque.addEventListener('pointermove', e => { if (!C) return; if (a) olha(a[2] - (e.clientX - a[0]) / rc * .8, a[3] + (e.clientY - a[1]) / rc * .8); else if (e.pointerType === 'mouse') { const r = toque.getBoundingClientRect(); olha((e.clientX - r.left - rc) / rc * .85, -(e.clientY - r.top - rc) / rc * .85 + .12); } e.stopPropagation(); });
  for (const n of ['pointerup', 'pointercancel']) toque.addEventListener(n, () => a = null);
}

/* girar e tocar */
let pega = null;
function liga(el) {
  el.addEventListener('pointerdown', e => { if (!C || C.E.dentro || e.target.closest('a,button,input,label')) return; pega = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), m: e.pointerType === 'mouse' }; C.S.vx = C.S.vy = 0; });
  el.addEventListener('pointermove', e => { if (!C || C.E.dentro) return; if (pega) { const dx = e.clientX - pega.x, dy = e.clientY - pega.y; pega.x = e.clientX; pega.y = e.clientY; C.S.vx = dx * .0062; if (pega.m) C.S.vy = dy * .004; if (Math.abs(e.clientX - pega.x0) > 12) $('#dica1').classList.add('fora'); }
    else if (e.pointerType === 'mouse' && ['fig', 'sis', 'dig'].includes(atual)) { const r = tela.getBoundingClientRect(), h = C.toca(e.clientX, e.clientY - r.top); C.S.sobre = h ? (atual === 'fig' && SEGN[h.peca] ? h.peca : h.orgao) : null; palco.style.cursor = h ? 'pointer' : ''; } });
}
liga(topo); liga(palco);
addEventListener('pointerup', e => { if (!pega) return; const d = Math.hypot(e.clientX - pega.x0, e.clientY - pega.y0), curto = performance.now() - pega.t < 450; pega = null; if (d > 8 || !curto || !atual) return;
  const r = tela.getBoundingClientRect(), h = C.toca(e.clientX, e.clientY - r.top); C.S.puxado = null; if (!h) return esconde();
  if (atual === 'fig' && SEGN[h.peca]) { C.S.puxado = h.peca; mostra(h.peca, 'Segmento ' + SEGN[h.peca], h.peca === 'seg1' ? 'Fica atrás, perto da veia cava.' : ({ seg2: 1, seg3: 1, seg4: 1 }[h.peca] ? 'Parte do fígado esquerdo.' : 'Parte do fígado direito.')); }
  else mostra(h.orgao, ...FATO[h.orgao]); });
addEventListener('pointercancel', () => pega = null);
$$('button', trilho).forEach(b => b.onclick = () => { const r = corpo.getBoundingClientRect(), a = T[b.dataset.ir]; const f = b.dataset.ir === 'camera' ? .93 : b.dataset.ir === 'fig' ? .1 : a[0] + .03; scrollTo({ top: scrollY + r.top + (r.height - vh) * f, behavior: calmo ? 'auto' : 'smooth' }); });

function foto0() { const [x, y, e] = pose().heroi, H = tela.clientHeight || vh, f = $('#fig0'); f.style.width = .3381 * e * H + 'px'; f.style.height = 'auto'; f.style.transform = `translate(${(x + 1) / 2 * vw - .1696 * e * H}px,${(1 - y) / 2 * H - .1345 * e * H}px)`; f.style.opacity = ''; }
let ligou = false;
function carrega3d() { if (ligou) return; ligou = true;
  const inicia = () => { try { mede(); C = window.CenaRenan.criar(tela, { pronto() { P = pose(); tela.classList.add('on'); $('#fig0').classList.add('fora'); }, erro: sem3d, mira(o) { alvo = o; const f = o && FATO[o]; visto.classList.toggle('on', !!f); if (f) { visto.innerHTML = '<b></b><span></span>'; visto.firstChild.textContent = f[0]; visto.lastChild.textContent = f[1]; } } }); window.__cena = C; } catch (e) { sem3d(); } };
  if (window.CenaRenan) return inicia(); const s = document.createElement('script'); s.src = 'js/cena.js'; s.onload = inicia; s.onerror = sem3d; document.head.append(s);
}
function sem3d() { C = null; raiz.classList.add('sem3d'); tela.style.display = 'none'; }
mede(); foto0();
// o arquivo do 3D baixa depois da página; só roda no primeiro gesto (celular fraco abre leve)
(document.readyState === 'complete' ? f => f() : f => addEventListener('load', f))(() => { if (!window.CenaRenan) setTimeout(() => { if (ligou) return; const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = 'js/cena.js'; l.fetchPriority = 'low'; document.head.append(l); }, 3000); if (scrollY > 40) carrega3d(); });
for (const n of ['pointerdown', 'pointermove', 'touchstart', 'scroll', 'keydown', 'wheel']) addEventListener(n, carrega3d, { once: true, passive: true });
addEventListener('resize', () => { P = pose(); foto0(); });

/* ---------- relógio único ---------- */
const cab = $('#cab'), barra = $('#barra'), sorriso = $('#sorriso'), filme = $('#filme'), fotos = $$('img', filme), fb = $('#filme-b'); let yA = scrollY;
function rolou() {
  const y = scrollY, r = corpo.getBoundingClientRect(), noTopo = r.top > 70, escuro = [...$$('.escuro,.mv')].some(s => { const b = s.getBoundingClientRect(); return b.top < 40 && b.bottom > 40; }) || (r.bottom > 60 && prog().p > .82);
  cab.classList.toggle('claro', !noTopo && !escuro); const noite = noTopo || escuro; cab.style.setProperty('--l2', noite ? '#8FD3C9' : ''); cab.style.setProperty('--l3', noite ? '#ffffff80' : ''); cab.style.setProperty('--l1', noite && !noTopo ? '#0d3454' : '');
  if (Math.abs(y - yA) > 6) { cab.classList.toggle('some', y > yA && r.bottom < 0); yA = y; }
  barra.classList.toggle('on', noTopo ? y > vh * .75 : !(r.bottom > vh && prog().p > .8) && $('#agendar').getBoundingClientRect().top > vh * .6 || $('#agendar').getBoundingClientRect().bottom < vh * .4);
  if (!calmo) { const s = sorriso.parentNode.getBoundingClientRect(); if (s.top < vh && s.bottom > 0) sorriso.style.transform = `translateY(${((s.top + s.height / 2) / vh - .5) * -3.4}%)`; }
}
addEventListener('scroll', rolou, { passive: true }); rolou();
(function q(t) { if (C && C.pronto) { pinta(t); if (tela.style.visibility !== 'hidden') C.quadro(t); } requestAnimationFrame(q); })(0);

/* filme de fotos: arrasta com inércia, a foto anda dentro da moldura */
{ let a = null, v = 0; const move = () => { const l = filme.scrollWidth - filme.clientWidth, k = filme.scrollLeft / l; fb.style.transform = `scaleX(${.12 + .88 * k})`; if (!calmo) fotos.forEach(f => { const r = f.parentNode.getBoundingClientRect(); f.style.transform = `translateX(${lim((r.left + r.width / 2) / vw - .5, -.7, .7) * -8}%)`; }); };
  filme.addEventListener('scroll', move, { passive: true }); move();
  filme.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; a = e.clientX; v = 0; filme.classList.add('pega'); });
  addEventListener('pointermove', e => { if (a === null) return; v = a - e.clientX; a = e.clientX; filme.scrollLeft += v; });
  addEventListener('pointerup', () => { if (a === null) return; a = null; filme.classList.remove('pega'); (function s() { if (a !== null || Math.abs(v) < .4) return; filme.scrollLeft += v; v *= .94; requestAnimationFrame(s); })(); }); }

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

/* mito ou verdade */
{ const cs = $$('.carta'), pl = $$('#placar i'); let i = 0, ok = 0;
  const arruma = () => cs.forEach((c, j) => { const n = j - i; c.style.setProperty('--n', Math.max(0, n)); c.style.zIndex = 10 - j; c.style.visibility = n > 2 || n < -1 ? 'hidden' : ''; c.inert = n !== 0; });
  const responde = r => { const c = cs[i], certo = +c.dataset.r === r; if (c.classList.contains('virou')) return; c.classList.add('virou'); c.style.transform = ''; $$('.quase', c).forEach(q => q.style.opacity = 0); $('.resp b', c).textContent = (certo ? 'Isso. É ' : 'Quase. É ') + (+c.dataset.r ? 'verdade.' : 'mito.'); pl[i].className = certo ? 'c' : 'x'; if (certo) ok++; if (i === 4) $('#mv-fim').textContent = `Você acertou ${ok} de 5.`; };
  cs.forEach(c => { $$('[data-op]', c).forEach(b => b.onclick = () => responde(+b.dataset.op)); $('[data-prox]', c).onclick = () => { if (i < 4) { c.style.transform = 'translateX(-130%) rotate(-14deg)'; i++; arruma(); } else { i = ok = 0; pl.forEach(p => p.className = ''); $('#mv-fim').textContent = ''; cs.forEach(o => { o.classList.remove('virou'); o.style.transform = ''; }); arruma(); } };
    let a = null, d = 0; c.addEventListener('pointerdown', e => { if (e.target.closest('button') || c.classList.contains('virou')) return; a = e.clientX; d = 0; c.setPointerCapture(e.pointerId); c.dataset.solta = 0; });
    c.addEventListener('pointermove', e => { if (a === null) return; d = e.clientX - a; c.style.transform = `translateX(${d}px) rotate(${d / 22}deg)`; $('.l', c).style.opacity = lim(-d / 90); $('.r', c).style.opacity = lim(d / 90); });
    const s = () => { if (a === null) return; a = null; delete c.dataset.solta; if (Math.abs(d) > 80) responde(d > 0 ? 1 : 0); else { c.style.transform = ''; $$('.quase', c).forEach(q => q.style.opacity = 0); } }; c.addEventListener('pointerup', s); c.addEventListener('pointercancel', s); }); arruma(); }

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
