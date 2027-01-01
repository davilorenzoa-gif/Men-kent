/* RÉSTIA · página: a rolagem manda no sol, na bancada e nos vidros; o formulário manda na janela. */
(() => {
/* ===== TROQUE AQUI ===== */
const WHATS = '5511964650141';           // WhatsApp da GuDev (conceito)
const NOMES = { ipe: 'Ipê', sol: 'Sol', losango: 'Losangos', concreto: 'Concreto' };
const VIDROS = [
  ['Catedral', 'Liso, com uma ondulação leve. Dá pra ver a cena quase inteira.'],
  ['Martelado', 'Cheio de batidinhas. Quebra a imagem e espalha brilho.'],
  ['Soprado', 'Estrias e bolhas de ar, como nos vitrais antigos.'],
  ['Opalescente', 'Leitoso. Passa a claridade e não passa a cena: é o do banheiro.'],
  ['Craquelê', 'A superfície trinca de propósito, e cada caco pega um pedaço da vista.']];
/* ======================= */
const M = window.MOTOR, D = window.DESENHOS, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, es = t => t * t * (3 - 2 * t), raiz = document.documentElement, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const hhmm = h => { const m = Math.round(h * 60 / 5) * 5; return String(m / 60 | 0).padStart(2, '0') + 'h' + String(m % 60).padStart(2, '0'); };
const tela = $('#tela'), sec = Object.fromEntries($$('[data-cena],#servicos,#ponte,#duvidas').map(e => [e.id, e]));
const op = { desenho: 'ipe', paleta: 'ipe', med: '' }, cfg = { lado: 'N', est: 'inverno', hora: 10 };
let VW = 0, VH = 0, sujo = true, ok = false, mixv = 1, trocaT = 0, mouse = [0, 0], alvoM = [0, 0], ativo = 0, barras = [0, .2, .4, .6, .8, 1], ultima = '', noSala = false;
const est = { ry: 0, hora: 10 };

/* ---------- formulário ---------- */
const capa = (o, w) => M.pinta(o, w);
function desenhos() {
  const b = $('.des'); b.textContent = ''; for (const k in NOMES) { const e = document.createElement('button'); e.type = 'button'; e.dataset.k = k; e.setAttribute('aria-pressed', k === op.desenho); e.append(capa({ desenho: k, paleta: op.paleta }, 170), NOMES[k]); e.onclick = () => troca({ desenho: k }); b.append(e); }
}
function paletas() { const b = $('.pal'); for (const k in M.PAL) { const e = document.createElement('button'), i = document.createElement('i'); e.type = 'button'; e.dataset.k = k; e.setAttribute('aria-pressed', k === op.paleta); for (const n of [2, 1, 5, 3]) { const s = document.createElement('b'); s.style.background = M.PAL[k].c[n]; i.append(s); } e.append(i, M.PAL[k].n); e.onclick = () => troca({ paleta: k }); b.append(e); } }
function troca(n) {
  Object.assign(op, n); if (n.paleta) desenhos(); $$('.des button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === op.desenho)); $$('.pal button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === op.paleta)); texto();
  if (ok) { M.vitral({ ...op }); mixv = calmo ? 1 : 0; trocaT = performance.now(); sujo = true; }
}
const LADO = { N: 'norte', L: 'leste', O: 'oeste', S: 'sul' };
function texto() {
  const hs = []; for (let h = 5; h <= 19; h += .25) { const s = M.sol(h, cfg.lado, cfg.est); if (s.alt > 1 && s.d[1] > .03) hs.push(h); }
  const mes = cfg.est === 'verao' ? 'dezembro' : 'junho', r = x => { const a = x | 0, m = Math.round((x - a) * 60); return a + 'h' + (m ? String(m).padStart(2, '0') : ''); };
  const furo = hs.length && hs[hs.length - 1] - hs[0] > hs.length * .25, curto = hs.length < 6;
  $('#veredito').textContent = !hs.length ? `Em ${mes}, essa janela não pega sol direto em São Paulo. Aí a gente indica vidro opalescente.` : furo ? `Em ${mes}, o sol só raspa essa janela no começo e no fim do dia.` : curto ? `Em ${mes}, essa janela quase não pega sol direto.` : `Em ${mes}, bate sol direto aqui das ${r(hs[0])} às ${r(hs[hs.length - 1])}.`;
  const n = D[op.desenho].p.length, l = $('#larg').value || '?', a = $('#altu').value || '?'; $('#h2').textContent = hhmm(cfg.hora); $('#horaR').setAttribute('aria-valuetext', hhmm(cfg.hora));
  $('#resumo').textContent = `${NOMES[op.desenho]}, ${n} peças, cores ${M.PAL[op.paleta].n}, ${l} × ${a} cm${op.med ? ', com “' + op.med + '”' : ''}.`;
  $('#zap').href = `https://wa.me/${WHATS}?text=` + encodeURIComponent(`Oi! Montei uma janela no site da Réstia:\n• Desenho: ${NOMES[op.desenho]} (${n} peças)\n• Cores: ${M.PAL[op.paleta].n}\n• Medida: ${l} x ${a} cm\n• Lado da casa: ${LADO[cfg.lado]}${op.med ? '\n• Número ou iniciais: ' + op.med : ''}\nQuanto fica?`);
}
$$('#lado input').forEach(i => i.onchange = () => { cfg.lado = i.value; texto(); sujo = true; }); $$('#estacao input').forEach(i => i.onchange = () => { cfg.est = i.value; texto(); sujo = true; });
$('#horaR').oninput = e => { cfg.hora = +e.target.value; texto(); sujo = true; $('.dica').classList.add('fim'); };
for (const s of ['#larg', '#altu']) $(s).oninput = e => { e.target.value = e.target.value.replace(/\D/g, ''); texto(); };
let tIni; $('#ini').oninput = e => { clearTimeout(tIni); tIni = setTimeout(() => troca({ med: e.target.value.trim().toUpperCase() }), 260); }; $('#monta').onsubmit = e => e.preventDefault();
$$('.abas button').forEach(b => b.onclick = () => { $$('.abas button').forEach(x => x.setAttribute('aria-selected', x === b)); $$('fieldset').forEach(f => f.classList.toggle('on', f.dataset.g === b.dataset.aba)); });
/* arrastar a sala move o sol */
{ const z = $('#janela .preso'); let p = null; z.addEventListener('pointerdown', e => { if (e.target.closest('#monta')) return; p = [e.clientX, cfg.hora]; }); addEventListener('pointermove', e => { if (!p) return; cfg.hora = clamp(p[1] + (e.clientX - p[0]) / VW * 11, 6, 18); $('#horaR').value = cfg.hora; texto(); $('.dica').classList.add('fim'); sujo = true; }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => p = null); }

/* ---------- vitrais pequenos dos serviços (o do restauro perde e ganha peças na rolagem) ---------- */
const FALTA = [18, 31, 44, 52, 60, 67, 75, 83, 96, 104];
function serv(c, prog = 0) {
  const t = c.dataset.v, x = c.getContext('2d'), w = c.width, h = c.height, o = { janela: ['sol', 'ipe'], bandeira: ['sol', 'brasa'], banheiro: ['concreto', 'claro'], restauro: ['ipe', 'ipe'] }[t]; x.clearRect(0, 0, w, h);
  if (t === 'restauro') { const d = D.ipe, k = w / 170, H = 230 * k, C = M.PAL.ipe.c, n = Math.round(prog * FALTA.length); x.save(); x.scale(k, k); x.lineJoin = 'round'; d.p.forEach(([r, p], i) => { const f = FALTA.indexOf(i); if (f >= n) return; x.beginPath(); for (let j = 0; j < p.length; j += 2) x[j ? 'lineTo' : 'moveTo'](p[j], 230 - p[j + 1]); x.closePath(); x.fillStyle = C[r]; x.fill(); x.strokeStyle = '#111'; x.lineWidth = 1.5; x.stroke(); }); x.strokeRect(1, 1, 168, 228); x.restore(); return; }
  const v = M.pinta({ desenho: o[0], paleta: o[1], med: '' }, 340); if (t === 'bandeira') { x.save(); x.beginPath(); x.ellipse(w / 2, h, w / 2 - 4, h - 4, 0, Math.PI, 0); x.closePath(); x.clip(); x.drawImage(v, v.width * .06, v.height * (1 - 62 / 230) - v.width * .44, v.width * .88, v.width * .44, 0, 0, w, h); x.restore(); x.lineWidth = 7; x.strokeStyle = '#0b0b0b'; x.beginPath(); x.ellipse(w / 2, h, w / 2 - 4, h - 4, 0, Math.PI, 0); x.closePath(); x.stroke(); }
  else if (t === 'banheiro') x.drawImage(v, 0, 0, v.width * .667, v.height, 0, 0, w, h); else x.drawImage(v, 0, 0, w, h);
}
const sombra = c => { const l = c.nextElementSibling, k = .5; l.width = c.width * k; l.height = c.height * k; const x = l.getContext('2d'); x.translate(0, l.height); x.scale(k, -k); x.drawImage(c, 0, 0); };
let nRest = -1; const pecas = $$('.peca canvas[data-v]');

/* ---------- vidros ---------- */
const tiras = $('.tiras'); VIDROS.forEach(([n], i) => { const b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.setAttribute('role', 'tab'); s.textContent = n; b.append(s); const vai = () => { escolha = i; escT = sec.vidros ? progresso(sec.vidros) : 0; }; b.onclick = vai; b.onpointerenter = e => e.pointerType === 'mouse' && vai(); b.onfocus = vai; tiras.append(b); });
let escolha = null, escT = 0; const bts = $$('button', tiras), vtx = $('.vtx');
$('[data-n=pecas]').textContent = D.ipe.p.length; $('[data-n=soldas]').textContent = D.ipe.j.length / 2;

/* ---------- rolagem ---------- */
const caixa = new Map(); function mede() { VW = innerWidth; VH = innerHeight; const dpr = Math.min(devicePixelRatio || 1, VW < 900 ? 1.75 : 1.5), h = $('#palco').clientHeight, k = Math.min(1, Math.sqrt(2.6e6 / (VW * h * dpr * dpr))) * dpr; const w = Math.round(VW * k), hh = Math.round(h * k); if (tela.width !== w || tela.height !== hh) { tela.width = w; tela.height = hh; } est.dpr = k; for (const k in sec) { const e = sec[k]; caixa.set(e, [e.getBoundingClientRect().top + scrollY, e.offsetHeight]); } sujo = true; const K = VW / h >= 1 ? 'L' : 'P'; if (ok && !M.temCamera(K)) { trocando = true; M.camera(K).then(() => { trocando = false; sujo = true; }); } }
let trocando = false; const progresso = e => { const [t, h] = caixa.get(e); return clamp((est.ry - t) / Math.max(1, h - VH)); }, entra = e => clamp((est.ry + VH - caixa.get(e)[0]) / VH), visivel = e => { const [t, h] = caixa.get(e); return est.ry + VH > t + 1 && est.ry < t + h - 1; };
const falas = $$('.fala'), passos = $$('.passos li'); const liga = (l, n) => l.forEach((e, i) => { e.classList.toggle('on', i === n); e.classList.toggle('foi', i < n); });
const topo = $('#topo'); let yA = 0;
addEventListener('scroll', () => { const y = scrollY; const claro = ['servicos', 'ponte', 'duvidas'].some(k => { const [t, h] = caixa.get(sec[k]); return y + 36 >= t && y + 36 < t + h; }); const [tj, hj] = caixa.get(sec.janela), [tb, hb] = caixa.get(sec.processo); const oak = y > tb - 40 && y < tb + (hb - VH) * .84; topo.classList.toggle('claro', claro || oak); topo.classList.toggle('fundo', claro); topo.classList.toggle('some', (y > yA && y > VH * .6) || (y > tj - VH * .5 && y < tj + hj - VH * .6)); yA = y; }, { passive: true });
addEventListener('resize', mede); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') alvoM = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; }, { passive: true });
$('#rodape').addEventListener('touchmove', e => { alvoM = [e.touches[0].clientX / innerWidth * 2 - 1, 0]; }, { passive: true });

function quadro(t) {
  requestAnimationFrame(quadro); const y = scrollY; const d = y - est.ry; est.ry = calmo || Math.abs(d) < .4 || Math.abs(d) > VH * 2.5 ? y : est.ry + d * .16; // deslize curto que amacia a roda do mouse
  for (let i = 0; i < 2; i++) mouse[i] += (alvoM[i] - mouse[i]) * .07;
  if (mixv < 1) { mixv = Math.min(1, (t - trocaT) / 1000); }
  // serviços: a mancha de cor deita de um lado pro outro, como sombra de relógio de sol
  if (visivel(sec.servicos)) { pecas.forEach(c => { const r = c.parentElement.getBoundingClientRect(), p = clamp(1 - (r.top + r.height * .4) / VH, -.1, 1.1); c.nextElementSibling.style.setProperty('--s', (mix(-44, 44, p)).toFixed(1)); if (c.dataset.v === 'restauro') { const n = Math.round(clamp((p - .3) / .35) * FALTA.length); if (n !== nRest) { nRest = n; serv(c, n / FALTA.length); sombra(c); } } }); }
  if (!ok || trocando) return;
  let e = null; const fina = matchMedia('(max-width:899px)').matches;
  if (visivel(sec.dia)) {
    const p = progresso(sec.dia); est.hd = mix(10.4, fina ? 14.6 : 15.7, p);
    liga(falas, p < .26 ? 0 : p < .64 ? 1 : 2); $('#hora').textContent = hhmm(est.hd); const a = Math.PI * (1 - clamp((est.hd - 6) / 12)); $('#solzinho').setAttribute('cx', 60 + 54 * Math.cos(a)); $('#solzinho').setAttribute('cy', 46 - 42 * Math.sin(a) ** .8);
    e = { cena: 'sala', hora: est.hd, frente: 'N', mix: 1, exp: 1, par: [mouse[0] * .07, 0, .25 * p], hero: 1 };
  } else if (visivel(sec.vidros) && !(visivel(sec.ponte) && caixa.get(sec.ponte)[0] < est.ry)) {
    const p = progresso(sec.vidros); if (escolha !== null && Math.abs(p - escT) > .06) escolha = null; const n = escolha ?? Math.min(4, p * 5 | 0), g = fina ? .40 : .44, o = (1 - g) / 4; let s = 0, mx = 0;
    for (let i = 0; i < 4; i++) { s += i === n ? g : o; const v = s - barras[i + 1]; mx = Math.max(mx, Math.abs(v)); barras[i + 1] += calmo ? v : v * .13; } if (mx < .0006) { s = 0; for (let i = 0; i < 4; i++) barras[i + 1] = s += i === n ? g : o; }
    const H = $('#palco').clientHeight; bts.forEach((b, i) => { b.setAttribute('aria-selected', i === n); if (fina) { b.style.left = ''; b.style.width = ''; b.style.top = barras[i] * H + 'px'; b.style.height = (barras[i + 1] - barras[i]) * H + 'px'; } else { b.style.top = b.style.height = ''; b.style.left = barras[i] * 100 + '%'; b.style.width = (barras[i + 1] - barras[i]) * 100 + '%'; } });
    if (vtx.dataset.n !== '' + n) { vtx.dataset.n = n; vtx.textContent = VIDROS[n][1]; } if (fina) { vtx.style.left = ''; vtx.style.top = (barras[n + 1] * H - vtx.offsetHeight - 62) + 'px'; } else { vtx.style.top = ''; vtx.style.left = `calc(${barras[n] * 100}% + 78px)`; } vtx.style.opacity = clamp((barras[n + 1] - barras[n] - g * .78) / (g * .2));
    e = { cena: 'vidros', barras: [...barras], m: [mouse[0], mouse[1]], dpr: est.dpr };
  } else if (visivel(sec.processo) && !(visivel(sec.janela) && entra(sec.janela) > .004)) {
    const p = progresso(sec.processo); liga(passos, p < .17 ? 0 : p < .52 ? 1 : p < .65 ? 2 : p < .81 ? 3 : 4); e = { cena: 'bancada', prog: p, hora: 10, frente: 'N', mix: 1 };
  } else if (visivel(sec.janela)) {
    const k = es(entra(sec.janela)), r = fina ? [0, $('#monta').offsetHeight / $('#palco').clientHeight * k, 1, 0] : [0, 0, 1 - 400 / VW * k, 1]; if (fina) r[3] = 1 - r[1]; est.hora += (cfg.hora - est.hora) * (calmo ? 1 : .14); if (Math.abs(cfg.hora - est.hora) < .003) est.hora = cfg.hora;
    e = { cena: 'sala', hora: est.hora, frente: cfg.lado, estacao: cfg.est, mix: es(mixv), exp: 1, regiao: r, focoY: fina && VW / (VH * r[3]) > 1 ? -.11 : 0, par: [mouse[0] * .05, 0, 0] };
  } else if (visivel(sec.rodape)) { const q = VW < 900 ? Math.sin(t / 2600) * .6 : 0; e = { cena: 'letras', m: [clamp(mouse[0] + q, -1, 1), mouse[1]], on: es(clamp(entra(sec.rodape) * 1.5 - .35)) }; }
  // o vitral da página é sempre o Ipê; o do formulário é o que a pessoa montou
  const janela = e && e.cena === 'sala' && !e.hero, igual = op.desenho === 'ipe' && op.paleta === 'ipe' && !op.med; if (e && (e.cena === 'sala' || e.cena === 'bancada') && janela !== noSala) { noSala = janela; if (!igual) { M.vitral(janela ? { ...op } : { desenho: 'ipe', paleta: 'ipe', med: '' }, true); mixv = 1; sujo = true; } }
  if (!e) return; const c = JSON.stringify(e, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v); if (c === ultima && !sujo) return; ultima = c; sujo = false; M.desenha(e);
}
/* A página abre com a foto da sala (é o mesmo quadro do motor). O motor só liga no primeiro gesto: dedo, mouse, roda ou teclado. */
const GESTOS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll']; let acordou = false;
async function acorda() {
  if (acordou) return; acordou = true; GESTOS.forEach(g => removeEventListener(g, acorda));
  try {
    if (!window.SALA) await new Promise((ok, ruim) => { const s = document.createElement('script'); s.src = 'dados/sala.js'; s.onload = ok; s.onerror = ruim; document.head.append(s); });
    M.sujo = () => sujo = true; await M.inicia(tela, { ...op }); ok = true; mede(); requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('pronta')));
    tela.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false; raiz.classList.remove('pronta'); }); tela.addEventListener('webglcontextrestored', () => location.reload());
  } catch (x) { console.warn(x); raiz.classList.add('semgl'); mede(); }
}
async function comeca() {
  raiz.style.setProperty('--f', 1); $('#capa').decode().catch(() => {}).then(() => { raiz.classList.add('abre'); setTimeout(() => raiz.classList.add('aberta'), 1600); });
  GESTOS.forEach(g => addEventListener(g, acorda, { passive: true })); mede(); est.ry = scrollY; requestAnimationFrame(quadro); if (scrollY > 10) acorda(); new ResizeObserver(mede).observe(document.body);
  const calma = window.requestIdleCallback || setTimeout; texto(); calma(() => { desenhos(); paletas(); calma(() => pecas.forEach(c => { serv(c); sombra(c); })); });
}
window.RESTIA = { op, cfg, est }; (window.requestIdleCallback || setTimeout)(comeca, { timeout: 400 });
})();
