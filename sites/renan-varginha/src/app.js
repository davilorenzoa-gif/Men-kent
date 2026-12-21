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
const T = { fig: [.015, .17], area: [.215, .47], alm: [.5, .765], camera: [.865, 1.01] };
const NADA = ['nenhum'], FOCO = { hbp: ['figado', 'vesicula', 'vias', 'pancreas', 'duodeno'], onc: ['esofago', 'estomago', 'figado', 'pancreas', 'intestino'], ger: NADA, vid: NADA, dig: null };
const ETI = { dig: [[[.1, 1.42, 0], 'Esôfago'], [[.8, .3, .6], 'Estômago'], ['intestino', 'Intestinos']], hbp: [['figado', 'Fígado'], ['vesicula', 'Vesícula'], ['pancreas', 'Pâncreas']], ger: [[[0, -1, 1.05], 'Umbigo'], [[-.78, -2.3, .85], 'Virilha']], vid: [[[0, -1, 1.05], 'Câmera'], [[-.95, -.25, .95], 'Pinça'], [[.95, -.25, .95], 'Pinça']] };
const corpo = $('#corpo'), palco = $('#palco'), topo = $('#inicio'), tela = $('#cena'), mira = $('#mira'), miraG = $('#mira-g'), toque = $('#toque'), achado = $('#achado'), etis = $('#etis'), trilho = $('#trilho');
let C = null, vw = innerWidth, vh = innerHeight, cel = vw < 820, atual = '', alvo = null, H = vh, sel = 'dig', ar = null, rc = 0, cx = 0, cy = 0;
const etiEl = [0, 1, 2, 3].map(() => { const e = document.createElement('div'); e.className = 'eti'; e.innerHTML = '<i></i><span></span>'; etis.append(e); return e; });
function mede() { vw = innerWidth; vh = palco.clientHeight || innerHeight; cel = vw < 820; H = tela.clientHeight || vh; rc = cel ? Math.min(vw * .455, vh * (vh < 700 ? .225 : .255)) : Math.min(vh * .42, vw * .27); cx = cel ? vw / 2 : vw * .66; cy = cel ? vh * (vh < 700 ? .53 : .49) : vh * .5;
  for (const e of [mira, toque]) { e.style.width = e.style.height = rc * 2 + 'px'; e.style.left = cx + 'px'; e.style.top = cy + 'px'; } if (C) C.mede(); }
let tR; addEventListener('resize', () => { if (cel && innerWidth === vw) return; clearTimeout(tR); tR = setTimeout(mede, 120); });

// poses: desktop com o objeto à direita, celular com o objeto em cima
const pose = () => cel ? {
  heroi: [-.36, 1 - 2 * Math.min(1.04 * vw, (vh < 700 ? .4 : .5) * vh) / vh + .2, .46, -.1, .62, .05, -.25], fig: [0, .3, .84, -.1, .62, .05, -.12], fig2: [0, .3, .62, -.1, .62, .05, .3], sis: [0, .27, .66, 0, -.62, 0, 0], dig: [0, .27, .68, 0, -.6, 0, -.12], hbp: [0, .26, .98, 0, .3, 0, .1], onc: [0, .27, .68, 0, -.6, 0, .14], ger: [0, .37, .6, 0, -1, 0, -.1], vid: [0, .27, .76, 0, -.6, 0, 0], alm: [0, .3, .68, 0, -.1, 0, 0], mergulho: [0, .06, 7, 0, -1, 1, 0]
} : {
  heroi: [.045, -.4, .8, -.1, .62, .05, -.25], fig: [.32, 0, 1.55, -.1, .62, .05, -.15], fig2: [.32, 0, 1.18, -.1, .62, .05, .35], sis: [.32, -.05, 1, 0, -.55, 0, 0], dig: [.32, -.05, 1.04, 0, -.5, 0, -.18], hbp: [.32, 0, 1.8, 0, .35, 0, .12], onc: [.32, -.05, 1.04, 0, -.5, 0, .2], ger: [.3, 0, 1.25, 0, -1.05, 0, -.15], vid: [.3, 0, 1.25, 0, -.7, 0, 0], alm: [.3, -.06, 1.06, 0, -.1, 0, 0], mergulho: [.32, 0, 8, 0, -1, 1, 0] };
const CH = [['heroi', -.115], ['fig', .02], ['fig2', .11], ['fig2', .15], ['area', .22], ['area', .47], ['alm', .51], ['alm', .765], ['mergulho', .845]];
let P = pose();
function prog() { const r = corpo.getBoundingClientRect(), tot = r.height - vh; return { p: -r.top / tot, topo: r.top, fim: r.bottom }; }

function pinta(t) {
  const g = prog(), p = g.p, E = C.E, S = C.S;
  const fora = g.fim < 0; tela.style.visibility = fora ? 'hidden' : 'visible'; if (fora) return;
  tela.style.transform = g.fim < vh ? `translateY(${g.fim - vh}px)` : '';
  const q = g.topo > 0 ? -.115 * lim(g.topo / topo.offsetHeight) : p; // topo = trecho negativo
  // a área escolhida puxa o corpo pra pose dela
  const da = P[sel]; ar = ar ? ar.map((v, n) => v + (da[n] - v) * .09) : [...da]; P.area = ar;
  let i = 0; while (i < CH.length - 2 && q > CH[i + 1][1]) i++;
  const A = P[CH[i][0]], B = P[CH[i + 1][0]], k = CH[i + 1][0] === 'mergulho' ? Math.pow(lim((q - CH[i][1]) / (CH[i + 1][1] - CH[i][1])), 2.4) : sv(CH[i][1], CH[i + 1][1], q), m = n => mix(A[n], B[n], k);
  E.px = m(0); E.py = m(1); E.s = m(2); E.piv.set(m(3), m(4), m(5)); E.ry = m(6); E.heroi = 1 - sv(-.1, .02, q);
  E.abre = sv(.025, .1, q) * (1 - sv(.15, .205, q)); E.junta = sv(.155, .235, q); E.casca = sv(.18, .25, q) * (atual === 'area' && sel === 'hbp' ? .45 : 1) * (1 - sv(.79, .83, q));
  const dentro = q > .848; if (dentro !== E.dentro) { E.dentro = dentro; S.dx = S.dy = S.vx = S.vy = 0; if (dentro) { S.yaw = S.yT = 0; S.pit = S.pT = -.1; } }
  E.cx = cx / vw; E.cy = cy / H; E.rc = rc / H;
  // íris: fecha no ponto mais fundo, troca de cena, abre lá dentro
  if (q > .79) { const max = Math.hypot(vw, vh), r = dentro ? mix(0, rc, sv(.848, .895, q)) : mix(max, 0, sv(.79, .848, q)); E.iris = r; } else E.iris = -1;
  let novo = ''; for (const n in T) if (q >= T[n][0] && q < T[n][1]) novo = n;
  if (novo !== atual) { atual && $('#p-' + atual).classList.remove('on'); atual = novo; novo && $('#p-' + novo).classList.add('on'); E.foco = novo === 'area' ? FOCO[sel] : novo === 'alm' ? AF() : null; esconde(); S.puxado = S.sobre = null; if (!dentro) S.vx = S.vy = 0;
    if (novo) $$('button', trilho).forEach(b => b.classList.toggle('on', b.dataset.ir === novo)); mira.classList.toggle('on', novo === 'camera'); toque.classList.toggle('on', novo === 'camera'); comida.classList.toggle('on', novo === 'alm'); }
  trilho.classList.toggle('noite', q > .82); trilho.classList.toggle('some', cel && q > .79);
  // ao trocar de trecho a peça volta de frente
  if (!pega && !dentro && Math.abs(S.vx) < .001) { S.dx *= atual ? .992 : .9; S.dy *= .97; }
  const L = !dentro && (atual === 'area' && !preso && ETI[sel]) || []; const lm = cel ? $('#p-area').offsetTop - 26 : vh; const pts = L.map(([o, n]) => ({ n, ...(Array.isArray(o) ? C.ponto(...o) : C.lugar(o)) })); 
  const meio = (E.px + 1) / 2 * vw, lados = [[], []]; pts.forEach(o => { o.e = cel ? o.x > meio + 4 : o.x < meio - 4; lados[+o.e].push(o); });
  etiEl.forEach((e, j) => { const o = pts[j]; e.classList.toggle('on', !!o && o.y < lm && o.y > 84); if (o) { if (e.dataset.n !== o.n) { e.dataset.n = o.n; e.lastChild.textContent = o.n; } e.classList.toggle('e', o.e); e.style.transform = `translate(${o.x}px,${o.y}px)`; } });
  if (preso && achado.classList.contains('on')) { const l = C.lugar(preso); achado.style.left = lim(l.x, 140, vw - 140) + 'px'; achado.style.top = Math.max(150, l.y - 18) + 'px'; }
  if (atual === 'alm') almoco(t); if (atual === 'camera') missao(t);
}
let preso = null;
function mostra(nome, tit, txt) { preso = nome; achado.innerHTML = '<b></b><span></span>'; achado.firstChild.textContent = tit; achado.lastChild.textContent = txt; achado.classList.add('on'); }
function esconde() { preso = null; achado.classList.remove('on'); }

/* som: desligado até a pessoa ligar */
let ac = null, som = false;
function toca(tipo, k = 0) { if (!som || !ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.connect(g).connect(ac.destination); const [f0, f1, d, v, w] = { glup: [320, 85, .2, .5, 'sine'], mexe: [110 + Math.random() * 60, 55, .16, .45, 'triangle'], gota: [420 + k * 60, 880 + k * 90, .09, .16, 'sine'], bom: [523 * Math.pow(1.122, k * 2), 523 * Math.pow(1.122, k * 2), .32, .2, 'sine'], passa: [240, 190, .07, .2, 'triangle'] }[tipo]; o.type = w; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d + .02); }
$$('[data-som]').forEach(b => b.onclick = () => { som = !som; if (som) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); toca('bom', 2); } $$('[data-som]').forEach(o => { o.setAttribute('aria-pressed', som); o.lastChild.textContent = som ? 'Som ligado' : 'Ligar o som'; }); });
const treme = n => navigator.vibrate && navigator.vibrate(n), relogio = ms => (ms / 1000).toFixed(1).replace('.', ',') + ' s';

/* o que ele opera: um toque, uma área */
$$('[data-area]').forEach(b => b.onclick = () => { sel = b.dataset.area; $$('[data-area]').forEach(o => o.setAttribute('aria-pressed', o === b)); $$('[data-painel]').forEach(p => p.hidden = p.dataset.painel !== sel); esconde(); if (C) { C.E.foco = FOCO[sel]; C.S.puxado = null; C.S.vx = 0; } });

/* digerir um almoço: escolher, engolir, misturar, espremer, absorver */
const comida = $('#comida'), alB = $('#alm-b'), alT = $('#alm-t'), alP = $('#alm-p'), pratos = $('#pratos'), alK = $('#alm-k'), foto = $('img', comida), bolus = $('#bolus');
const PRATO = { burger: { n: 'O hambúrguer', cor: ['#8a4a22', '#e2a93c', '#5b2d18'], bile: 2600, t: 'Hambúrguer tem muita gordura, e gordura pede bile. Segure o botão até esvaziar a vesícula.' }, pizza: { n: 'A pizza', cor: ['#d9532c', '#f1c980', '#4d7a35'], bile: 1700, t: 'O queijo tem gordura, e gordura pede bile. Segure o botão para espremer a vesícula.' }, maca: { n: 'A maçã', cor: ['#c23a35', '#f0dda6', '#d98a4a'], bile: 650, t: 'Maçã quase não tem gordura. Um aperto rápido na vesícula já basta.' } };
// por onde a comida passa, em coordenadas do modelo
const VIA = [[.01, 4.3, -.1], [.01, 3.5, -.25], [.01, 2.8, -.38], [.01, 2.1, -.48], [.02, 1.5, -.4], [.12, 1, -.12], [.5, .85, .06], [.46, .52, .2], [.2, .18, .4], [-.12, .1, .3], [-.38, .1, .1], [-.55, -.12, .1], [-.45, -.45, .1], [-.05, -.52, .15], [.25, -.4, .3], [.65, -.62, .45], [.25, -.85, .5], [-.45, -.95, .45], [-.2, -1.25, .5], [.6, -1.3, .45], [.45, -1.65, .45], [-.3, -1.65, .45], [-.05, -2, .35]];
const NUT = [[.65, -.62], [-.55, -.95], [.05, -1.15], [.7, -1.4], [-.4, -1.7], [.1, -2.05]];
const migas = Array.from({ length: 14 }, () => { const i = document.createElement('i'); bolus.append(i); return { e: i, a: Math.random() * 6.28, r: .35 + Math.random() * .65, v: .6 + Math.random() * 1.4 }; }), gotas = Array.from({ length: 7 }, () => { const i = document.createElement('b'); comida.append(i); return i; }), nut = NUT.map((n, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Absorver nutriente ' + (k + 1)); b.onclick = () => absorve(k); comida.append(b); return { e: b, ok: false }; });
const A = { et: 0, p: null, u: 0, uT: 0, mix: 0, bile: 0, segura: false, t0: 0, tA: 0, abs: 0, dica: 0 };
const AF = () => [null, ['esofago'], ['estomago'], ['figado', 'vesicula', 'vias', 'duodeno'], ['intestino'], null][A.et];
const TX = [['Digira um almoço.', 'Você é o aparelho digestivo. Escolha o prato.'], ['Engula.', 'O esôfago aperta por cima e empurra a comida para baixo.', 'Engolir'], ['Agora misture.', 'O estômago bate a comida com ácido. Toque rápido.', 'Misturar'], ['Esprema a vesícula.', '', 'Segure para espremer'], ['Absorva tudo.', 'O que alimenta passa do intestino para o sangue. Toque nos pontos.', 'Absorver'], ['', '', 'Comer outra coisa']];
function etapa(n) { A.et = n; A.troca = performance.now(); const x = TX[n]; alT.textContent = n === 5 ? `${A.p.n} foi em ${relogio(A.t0)}.` : x[0]; alP.textContent = n === 3 ? A.p.t : n === 5 ? 'No corpo de verdade, o caminho inteiro costuma levar de um a três dias.' : x[1]; pratos.hidden = n > 0; alB.hidden = !n; alB.firstChild.textContent = x[2] || ''; alB.style.setProperty('--k', 0); $('#alm-vai').hidden = n !== 5; alK.style.setProperty('--n', n); alK.parentNode.classList.toggle('jogo', n > 0); if (C) { C.E.foco = AF(); C.S.dx = C.S.dy = C.S.vx = 0; } nut.forEach(o => { o.ok = false; o.e.className = ''; o.e.tabIndex = n === 4 ? 0 : -1; }); }
$$('[data-prato]').forEach(b => b.onclick = () => { A.p = PRATO[b.dataset.prato]; A.u = 0; A.uT = .03; A.mix = A.bile = A.abs = 0; A.t0 = performance.now(); foto.src = $('img', b).src; migas.forEach((m, i) => m.e.style.background = A.p.cor[i % 3]); if (C) C.S.bate.vesiculaE = 1; etapa(1); alB.focus({ preventScroll: true }); toca('passa'); });
function absorve(k) { if (A.et !== 4 || nut[k].ok) return; nut[k].ok = true; nut[k].e.className = 'foi'; A.abs++; toca('gota', A.abs); treme(10); if (C) C.S.bate.delgado = .5; alB.style.setProperty('--k', A.abs / 6); if (A.abs === 6) { A.t0 = performance.now() - A.t0; setTimeout(() => { etapa(5); toca('bom', 3); if (C) C.S.bate.delgado = C.S.bate.estomago = 1; }, 450); } }
function agir() { if (performance.now() - (A.troca || 0) < (A.et === 5 ? 1100 : 380)) return; const S = C ? C.S : { bate: {} };
  if (A.et === 1) { if (A.uT < .2) { A.uT = .26; toca('glup'); treme(14); S.bate.esofago = 1; } }
  else if (A.et === 2) { A.mix++; S.bate.estomago = 1; toca('mexe'); treme(12); alB.style.setProperty('--k', A.mix / 9); if (A.mix >= 9) { A.uT = .45; setTimeout(() => A.et === 2 && etapa(3), 500); } }
  else if (A.et === 4) absorve(nut.findIndex(o => !o.ok)); else if (A.et === 5) { etapa(0); $('[data-prato]').focus({ preventScroll: true }); } }
let segurou = 0; alB.onclick = () => { if (performance.now() - segurou > 350) agir(); }; const seg = v => { if (!v && alB.dataset.p) { segurou = performance.now(); delete alB.dataset.p; } A.segura = v && A.et === 3; if (A.segura) alB.dataset.p = 1; };
alB.addEventListener('pointerdown', () => seg(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) alB.addEventListener(n, () => seg(false)); alB.addEventListener('contextmenu', e => e.preventDefault());
alB.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') seg(true); }); alB.addEventListener('keyup', () => seg(false));
function naVia(u) { const x = lim(u, 0, .9999) * (VIA.length - 1), i = Math.floor(x), f = x - i, a = VIA[i], b = VIA[i + 1]; return C.ponto(mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)); }
function almoco(t) { const dt = Math.min(50, t - (A.tA || t)); A.tA = t; const S = C.S, e = A.et; comida.dataset.e = e; if (!e) return;
  A.u += (A.uT - A.u) * (1 - Math.exp(-dt * (e === 1 ? .0032 : .004)));
  if (e === 1 && A.uT > .2 && A.u > .245) { etapa(2); toca('passa'); }
  if (e === 3) { if (A.segura) { A.bile = Math.min(1, A.bile + dt / A.p.bile); if (Math.random() < dt / 130) toca('gota', A.bile * 4); } S.bate.vesiculaE = 1 - .45 * A.bile; alB.style.setProperty('--k', A.bile); if (A.bile >= 1) { A.segura = false; A.uT = 1; treme(24); etapa(4); } }
  // um ponto só na tela: a comida inteira vira pedaços, os pedaços viram caldo
  const o = naVia(A.u); if (e === 1) o.y = Math.max(o.y, mix(cel ? 138 : 165, 95, sv(.03, .09, A.u))); const esc = cel ? .8 : 1, quebra = e === 1 ? sv(.05, .2, A.u) * .25 : e === 2 ? .25 + .75 * lim(A.mix / 9) : 1, ent = lim((A.u - .015) / .06), tam = mix(cel ? 92 : 128, cel ? 26 : 34, sv(0, 1, ent)), pb = S.bate.estomago || 0;
  foto.style.transform = `translate(${o.x}px,${o.y}px) translate(-50%,-50%) scale(${tam / 128 * (1 - quebra * .4)}) rotate(${A.u * 900 + A.mix * 40}deg)`; foto.style.opacity = 1 - sv(.3, .95, quebra);
  const raio = (e === 2 ? 15 + 20 * pb : e >= 4 ? 34 : 13) * esc * (.4 + quebra), some = e === 4 ? 1 - A.abs / 6.5 : e === 5 ? 0 : 1; bolus.style.opacity = sv(.1, .4, quebra) * some; bolus.style.transform = `translate(${o.x}px,${o.y}px)`;
  migas.forEach((m, i) => { const a = m.a + t / 900 * m.v, s = e === 2 ? 1.1 - quebra * .4 : .7; m.e.style.transform = `translate(${Math.cos(a) * m.r * raio}px,${Math.sin(a * 1.3) * m.r * raio}px) scale(${s})`; });
  if (e === 3) { const a = C.lugar('vesicula'), b = naVia(.5); gotas.forEach((g, i) => { const k = (t / 750 + i / 7) % 1; g.style.opacity = A.segura ? Math.sin(k * 3.14) : 0; g.style.transform = `translate(${mix(a.x, b.x, k)}px,${mix(a.y, b.y, k) + Math.sin(k * 3.14) * 10}px)`; }); }
  if (e >= 4) nut.forEach((n, i) => { if (n.ok && e === 5) return; const q = C.ponto(NUT[i][0], NUT[i][1], .6); n.e.style.transform = `translate(${q.x - 24}px,${q.y - 24}px)`; });
}

/* a câmera é sua: um órgão por vez, no relógio */
const pede = $('#pede'), tempo = $('#tempo'), seta = $('#seta'), vap = $('#vapor'), vx = vap.getContext('2d'), dicaB = $('#cam-dica'), pips = $$('#pips i'), ORDEM = [['intestino', 'o intestino'], ['estomago', 'o estômago'], ['figado', 'o fígado'], ['vesicula', 'a vesícula']];
const J = { i: -1, t: 0, carga: 0, antes: 0, embaca: false, limpo: null, pausa: 0, auto: false };
const diz = x => { if (pede.textContent !== x) pede.textContent = x; };
function comeca() { J.i = 0; J.t = 0; J.carga = 0; J.pausa = 0; pips.forEach(p => p.className = ''); diz('Ache ' + ORDEM[0][1] + '.'); dicaB.lastChild.textContent = 'Me mostra'; $('#cam-fim').hidden = true; seta.classList.add('on'); toca('bom', 0); }
function embaca() { J.embaca = true; J.limpo = new Uint8Array(144); const g = vx.createRadialGradient(120, 120, 10, 120, 120, 122); vx.globalCompositeOperation = 'source-over'; vx.clearRect(0, 0, 240, 240); g.addColorStop(0, '#e6efeef2'); g.addColorStop(1, '#c5d3d3fa'); vx.fillStyle = g; vx.fillRect(0, 0, 240, 240); vx.fillStyle = '#ffffff38'; for (let i = 0; i < 90; i++) { vx.beginPath(); vx.arc(Math.random() * 240, Math.random() * 240, 1 + Math.random() * 4, 0, 7); vx.fill(); } vap.classList.add('on'); seta.classList.remove('on'); diz('A lente embaçou! Esfregue com o dedo.'); dicaB.lastChild.textContent = 'Limpar'; }
function limpou() { J.embaca = false; vap.classList.remove('on'); seta.classList.add('on'); diz('Ache ' + ORDEM[J.i][1] + '.'); dicaB.lastChild.textContent = 'Me mostra'; toca('bom', 1); }
let ult = null;
function esfrega(x, y) { const X = x * 240, Y = y * 240; vx.globalCompositeOperation = 'destination-out'; vx.lineWidth = 62; vx.lineCap = 'round'; vx.beginPath(); const u = ult || [X, Y]; vx.moveTo(...u); vx.lineTo(X + .1, Y); vx.stroke(); const n = Math.ceil(Math.hypot(X - u[0], Y - u[1]) / 14) + 1; for (let s = 0; s <= n; s++) { const px = mix(u[0], X, s / n) / 20, py = mix(u[1], Y, s / n) / 20; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const i = Math.floor(px) + a, j = Math.floor(py) + b; if (i >= 0 && j >= 0 && i < 12 && j < 12) J.limpo[j * 12 + i] = 1; } } ult = [X, Y]; let c = 0; J.limpo.forEach(v => c += v); if (c > 92) { ult = null; limpou(); } }
function missao(t) { const dt = Math.min(120, t - (J.antes || t)); J.antes = t; if (J.i < 0) return; if (J.i > 3) return; J.t += dt; const tx = relogio(J.t); if (tempo.textContent !== tx) tempo.textContent = tx; if (J.embaca) { C.S.garraT = C.S.fT = 0; return; }
  if (J.pausa > 0) { J.pausa -= dt; if (J.pausa <= 0) { if (J.i === 2 && !J.jaEmbacou) { J.jaEmbacou = true; embaca(); } else { diz('Ache ' + ORDEM[J.i][1] + '.'); seta.classList.add('on'); } } return; }
  const [id] = ORDEM[J.i], ok = C.perto(id), d = C.direcao(id), dx = d.yaw - C.S.yaw, dy = d.pit - C.S.pit; seta.classList.toggle('on', !ok); seta.style.transform = `rotate(${Math.atan2(dx, dy)}rad)`;
  J.carga = lim(J.carga + (ok ? dt : -dt * .6), 0, 650); const k = J.carga / 650; miraG.style.strokeDashoffset = 1 - k; C.S.garraT = k; C.S.fT = k * .7;
  if (k >= 1) { pips[J.i].className = 'ok'; toca('bom', J.i + 1); treme(20); diz(FATO[id][0] + '. ' + FATO[id][1]); J.i++; J.carga = 0; J.pausa = 1500; miraG.style.strokeDashoffset = 1; C.S.garraT = C.S.fT = 0; seta.classList.remove('on');
    if (J.i === 4) { J.fim = performance.now(); diz(`Quatro órgãos em ${relogio(J.t)}.`); dicaB.lastChild.textContent = 'Jogar de novo'; $('#cam-fim').hidden = false; J.jaEmbacou = false; } } }
dicaB.onclick = () => { if (!C) return; if (J.i > 3 && performance.now() - J.fim < 1200) return; if (J.i < 0 || J.i > 3) return comeca(); if (J.embaca) return limpou(); const d = C.direcao(ORDEM[J.i][0]); C.S.yT = d.yaw; C.S.pT = d.pit; };
{ let a = null; const olha = (x, y) => { C.S.yT = lim(x, -.95, .95); C.S.pT = lim(y, -.6, .95); };
  toque.addEventListener('pointerdown', e => { if (!C) return; if (J.i < 0) comeca(); a = [e.clientX, e.clientY, C.S.yT, C.S.pT]; ult = null; toque.setPointerCapture(e.pointerId); e.stopPropagation(); });
  toque.addEventListener('pointermove', e => { if (!C) return; const r = J.embaca && toque.getBoundingClientRect(); if (r) { if (a) esfrega((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (a) a = [e.clientX, e.clientY, C.S.yT, C.S.pT]; } else if (a) olha(a[2] - (e.clientX - a[0]) / rc * .85, a[3] + (e.clientY - a[1]) / rc * .85); e.stopPropagation(); });
  for (const n of ['pointerup', 'pointercancel']) toque.addEventListener(n, () => { a = null; ult = null; });
  toque.addEventListener('keydown', e => { const k = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (!k || !C) return; e.preventDefault(); if (J.i < 0) comeca(); olha(C.S.yT + k[0], C.S.pT + k[1]); });
}

/* girar e tocar */
let pega = null;
function liga(el) {
  el.addEventListener('pointerdown', e => { if (!C || C.E.dentro || e.target.closest('a,button,input,label')) return; pega = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), m: e.pointerType === 'mouse' }; C.S.vx = C.S.vy = 0; });
  el.addEventListener('pointermove', e => { if (!C || C.E.dentro) return; if (pega) { const dx = e.clientX - pega.x, dy = e.clientY - pega.y; pega.x = e.clientX; pega.y = e.clientY; C.S.vx = dx * .0062; if (pega.m) C.S.vy = dy * .004; if (Math.abs(e.clientX - pega.x0) > 12) $('#dica1').classList.add('fora'); }
    else if (e.pointerType === 'mouse' && ['fig', 'area'].includes(atual)) { const r = tela.getBoundingClientRect(), h = C.toca(e.clientX, e.clientY - r.top); C.S.sobre = h ? (atual === 'fig' && SEGN[h.peca] ? h.peca : h.orgao) : null; palco.style.cursor = h ? 'pointer' : ''; } });
}
liga(topo); liga(palco);
addEventListener('pointerup', e => { if (!pega) return; const d = Math.hypot(e.clientX - pega.x0, e.clientY - pega.y0), curto = performance.now() - pega.t < 450; pega = null; if (d > 8 || !curto || !atual) return;
  const r = tela.getBoundingClientRect(), h = C.toca(e.clientX, e.clientY - r.top); C.S.puxado = null; if (!h) return esconde(); if (atual === 'alm') { if (A.et && A.et !== 3 && A.et < 5 && (AF() || []).includes(h.orgao)) agir(); return; } if (atual === 'camera') return;
  if (atual === 'fig' && SEGN[h.peca]) { C.S.puxado = h.peca; mostra(h.peca, 'Segmento ' + SEGN[h.peca], h.peca === 'seg1' ? 'Fica atrás, perto da veia cava.' : ({ seg2: 1, seg3: 1, seg4: 1 }[h.peca] ? 'Parte do fígado esquerdo.' : 'Parte do fígado direito.')); }
  else mostra(h.orgao, ...FATO[h.orgao]); });
addEventListener('pointercancel', () => pega = null);
$$('[data-ir]').forEach(b => b.onclick = e => { e.preventDefault(); const r = corpo.getBoundingClientRect(), f = { fig: .1, area: .3, alm: .6, camera: .94 }[b.dataset.ir]; scrollTo({ top: scrollY + r.top + (r.height - vh) * f, behavior: calmo ? 'auto' : 'smooth' }); });

function foto0() { const [x, y, e] = pose().heroi, H = tela.clientHeight || vh, f = $('#fig0'); f.style.width = .3381 * e * H + 'px'; f.style.height = 'auto'; f.style.transform = `translate(${(x + 1) / 2 * vw - .1696 * e * H}px,${(1 - y) / 2 * H - .1345 * e * H}px)`; f.style.opacity = ''; }
let ligou = false;
function carrega3d() { if (ligou) return; ligou = true;
  const inicia = () => { try { mede(); C = window.CenaRenan.criar(tela, { pronto() { P = pose(); tela.classList.add('on'); $('#fig0').classList.add('fora'); }, erro: sem3d, mira(o) { alvo = o; } }); window.__cena = C; } catch (e) { sem3d(); } };
  if (window.CenaRenan) return inicia(); const s = document.createElement('script'); s.src = 'js/cena.js'; s.onload = inicia; s.onerror = sem3d; document.head.append(s);
}
function sem3d() { C = null; raiz.classList.add('sem3d'); tela.style.display = 'none'; }
mede(); foto0();
// o arquivo do 3D baixa depois da página; só roda no primeiro gesto (celular fraco abre leve)
(document.readyState === 'complete' ? f => f() : f => addEventListener('load', f))(() => { if (!window.CenaRenan) setTimeout(() => { if (ligou) return; const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = 'js/cena.js'; l.fetchPriority = 'low'; document.head.append(l); }, 3000); if (scrollY > 40) carrega3d(); });
for (const n of ['pointerdown', 'pointermove', 'touchstart', 'scroll', 'keydown', 'wheel']) addEventListener(n, carrega3d, { once: true, passive: true });
addEventListener('resize', () => { P = pose(); foto0(); });

/* ---------- relógio único ---------- */
const cab = $('#cab'), barra = $('#barra'), sorriso = $('#sorriso'), filme = $('#filme'), fotos = $$('img', filme), fb = $('#filme-b'); let yA = scrollY; const ESC = $$('.escuro,.mv'), ag = $('#agendar');
function rolou() {
  const y = scrollY, r = corpo.getBoundingClientRect(), noTopo = r.top > 70, escuro = ESC.some(s => { const b = s.getBoundingClientRect(); return b.top < 40 && b.bottom > 40; }) || (r.bottom > 60 && prog().p > .82 && !raiz.classList.contains('sem3d'));
  cab.classList.toggle('claro', !noTopo && !escuro); const noite = noTopo || escuro; cab.style.setProperty('--l2', noite ? '#8FD3C9' : ''); cab.style.setProperty('--l3', noite ? '#ffffff80' : ''); cab.style.setProperty('--l1', noite && !noTopo ? '#0d3454' : '');
  if (Math.abs(y - yA) > 6) { cab.classList.toggle('some', y > yA && r.bottom < 0); yA = y; }
  barra.classList.toggle('on', noTopo ? y > vh * .75 : !(r.bottom > vh && prog().p > .8) && ag.getBoundingClientRect().top > vh * .6 || ag.getBoundingClientRect().bottom < vh * .4);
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
