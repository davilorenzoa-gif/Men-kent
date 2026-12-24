import { varal } from './varal.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lin = (t, a, b) => lim((t - a) / (b - a)), S = (t, a, b) => { t = lin(t, a, b); return t * t * (3 - 2 * t); };
const raiz = document.documentElement, parado = matchMedia('(prefers-reduced-motion:reduce)').matches, FIM = 7;

// ---------- pedido ----------
const ZAP = '5511964650141', f = $('#pedido'), msg = $('#msg'), zap = $('#zap');
function pedido() {
  const l = f.lavar.checked, p = f.passar.checked, b = f.bairro.value.trim().replace(/\s+/g, ' '), s = l && p ? 'lavar e passar' : l ? 'lavar' : p ? 'passar' : '';
  msg.textContent = '';
  if (!s) { msg.textContent = 'Marque pelo menos um serviço.'; zap.setAttribute('aria-disabled', 'true'); zap.removeAttribute('href'); return; }
  const m = t => { const e = document.createElement('mark'); e.textContent = t; return e; };
  msg.append('Oi, GuDev! Vi o conceito da Varal e quero pedir uma coleta', ...(b ? [' no bairro ', m(b)] : []), ' para ', m(s), ' minhas roupas. Podem confirmar o atendimento, o valor e os horários de coleta e entrega?');
  zap.removeAttribute('aria-disabled'); zap.href = `https://wa.me/${ZAP}?text=${encodeURIComponent(msg.textContent)}`;
}
f.addEventListener('input', pedido); f.addEventListener('submit', e => { e.preventDefault(); if (zap.href) zap.click(); }); pedido();

// ---------- letras no varal (pêndulos com mola; o dedo passa e elas balançam) ----------
const fio = $('#fio'), letras = $$('.letra', fio).map((e, i) => ({ e, a: 0, v: 0, f: i * 1.3 })), rota = $('path', fio); let fioV = false, larg = 0;
const sag = x => { const u = x / larg * 2 - 1; return larg * .012 + larg * .035 * (1 - u * u); };
function pendura() { larg = fio.clientWidth; const alt = fio.clientHeight, ws = letras.map(l => l.e.offsetWidth), tot = ws.reduce((a, b) => a + b, 0), vao = (larg * .94 - tot) / (letras.length + 1); let x = larg * .03 + vao; letras.forEach((l, i) => { l.x = x + ws[i] / 2; l.w = ws[i]; l.y = sag(l.x) - (i < 4 ? l.e.clientHeight * .2 : 0); x += ws[i] + vao; }); let d = ''; for (let i = 0; i <= 30; i++) { const X = -20 + (larg + 40) * i / 30; d += (i ? 'L' : 'M') + X.toFixed(1) + ' ' + (sag(X) + 2).toFixed(1); } rota.setAttribute('d', d); balanca(0, 0); }
function balanca(dt, t) { for (const l of letras) { if (dt) { const vento = .035 * Math.sin(t * 1.1 + l.f) + .02 * Math.sin(t * 2.3 + l.f * 2); l.v += (-38 * (l.a - vento) - 2.3 * l.v) * dt; l.a += l.v * dt; } l.e.style.transform = `translate(${(l.x - l.w / 2).toFixed(1)}px,${l.y.toFixed(1)}px) rotate(${l.a.toFixed(4)}rad)`; } }
let px = null; fio.addEventListener('pointermove', e => { const r = fio.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (px !== null) for (const l of letras) if (Math.abs(x - l.x) < l.w * .55 && y > 0) l.v = lim(l.v - (x - px) * .045 * (y / r.height + .3), -7, 7); px = x; }); fio.addEventListener('pointerleave', () => px = null);
fio.addEventListener('pointerdown', e => { px = null; const x = e.clientX - fio.getBoundingClientRect().left; for (const l of letras) { const d = x - l.x; if (Math.abs(d) < l.w * 1.4) l.v += (d > 0 ? 3.6 : -3.6) * (1 - Math.abs(d) / (l.w * 1.6)); } });
new IntersectionObserver(([e]) => { fioV = e.isIntersecting; if (fioV) letras.forEach((l, i) => l.v += 2 - i * .3); }).observe(fio);

// ---------- rolagem → T ----------
const filme = $('#filme'), palco = $('.palco'), falas = $$('.fala').map(e => ({ e, de: +e.dataset.de, ate: +e.dataset.ate, b: $$('b', e), v: null })), topo = $('#topo'), pedir = $('.pedir'), corda = $('.corda'), pino = $('.corda b'), fFerro = $('.f-ferro'), fSol = $('.f-sol'), etq = $('.etq'), presi = $('.presilha');
let alvo = 0, T = 0, alt = 1, ini = 0, vh = 1, cena = null, ult = 0, tempo = 0, ab = parado ? 1 : 0, visivel = true, vel = 0, etA = 0, etV = 0, yAnt = 0;
const mede = () => { vh = palco.clientHeight; const r = filme.getBoundingClientRect(); ini = r.top + scrollY; alt = Math.max(1, r.height - vh); cena?.mede(); pendura(); alvoT(); };
const alvoT = () => { alvo = parado ? 0 : lim((scrollY - ini) / alt) * FIM; };
function fala(t) {
  for (const q of falas) { const i = q.de < 0 ? 1 : lin(t, q.de, q.de + .24), o = lin(t, q.ate, q.ate + .2), v = i > 0 && o < 1; if (v !== q.v) { q.v = v; q.e.classList.toggle('v', v); } if (!v) continue; q.b.forEach((b, k) => { const a = 1 - Math.pow(1 - lin(i, k * .16, .68 + k * .16), 3), s = Math.pow(lin(o, k * .1, .7 + k * .12), 2); b.style.transform = `translate3d(0,${((1 - a) * 112 - s * 116).toFixed(2)}%,0)`; }); }
  const claro = (t > 1.83 && t < 4.82); topo.classList.toggle('claro', claro && scrollY < ini + alt + vh * .9); corda.classList.toggle('claro', claro); pedir.classList.toggle('claro', claro);
  pedir.classList.toggle('some', $('#coleta').getBoundingClientRect().top < vh * .82); topo.style.position = scrollY > ini + alt ? 'absolute' : ''; topo.style.top = scrollY > ini + alt ? ini + alt + 'px' : '';
  const u = t / FIM; pino.style.transform = `translate(${(u * corda.clientWidth).toFixed(1)}px,${(24 * u * (1 - u)).toFixed(1)}px) rotate(${(vel * -14).toFixed(1)}deg)`;
  fFerro.style.opacity = t >= 3.4 && t < 5.3 ? 1 - S(t, 4.76, 5.02) : 0; fSol.style.opacity = t >= 4.7 ? 1 : 0;
}
let lentos = 0, dpr = Math.min(devicePixelRatio || 1, innerWidth < 820 ? 2 : 1.75);
function quadro(ms) {
  requestAnimationFrame(quadro); const dt = Math.min(.05, (ms - ult) / 1000 || .016), bruto = ms - ult; ult = ms; tempo += dt;
  if (fioV && !parado) balanca(dt, tempo);
  { const r = etq.getBoundingClientRect(); if (!parado && r.top < innerHeight && r.bottom > 0) { const dy = scrollY - yAnt; etV += (-46 * etA - 4.2 * etV) * dt + lim(dy * .0011, -.05, .05); etA += etV * dt; etq.style.transform = `rotate(${(etA * 9).toFixed(3)}deg) rotateX(${(etA * -46).toFixed(2)}deg)`; } yAnt = scrollY; }
  if (!visivel) return;
  const d = alvo - T, ant = T; T += Math.abs(d) < .0004 ? d : d * (1 - Math.exp(-dt * 8)); vel += ((T - ant) / dt - vel) * .12;
  if (cena && ab < 1) ab = Math.min(1, ab + dt / 2.6); fala(T);
  if (!cena) return; const e = cena.est; e.T = T; e.tempo = tempo; e.ab = ab; e.vel = vel; e.ex += (e.mx - e.ex) * .07; e.ey += (e.my - e.ey) * .07; if (e.pulo < 1) e.pulo += dt / .55; cena.desenha();
  if (bruto > 24 && bruto < 200 && tempo > 4) { if (++lentos > 45 && dpr > 1) { dpr = Math.max(1, dpr - .35); cena.qualidade(dpr); lentos = 0; } } else lentos = Math.max(0, lentos - .5);
}
addEventListener('scroll', alvoT, { passive: true }); let espera, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw && matchMedia('(pointer:coarse)').matches) return; lw = innerWidth; clearTimeout(espera); espera = setTimeout(mede, 80); });
new IntersectionObserver(([e]) => visivel = e.isIntersecting).observe(filme);
addEventListener('pointermove', e => { if (cena && e.pointerType === 'mouse') { cena.est.mx = e.clientX / innerWidth * 2 - 1; cena.est.my = 1 - e.clientY / innerHeight * 2; } }, { passive: true });
$('#cena').addEventListener('click', () => { if (cena && T < .5 && cena.est.pulo >= 1 && ab >= 1) cena.est.pulo = 0; });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const d = $(a.getAttribute('href')); if (!d) return; e.preventDefault(); const y = a.getAttribute('href') === '#inicio' ? 0 : d.getBoundingClientRect().top + scrollY; scrollTo({ top: y, behavior: 'instant' }); alvoT(); T = alvo; if (y) { $('#tc').tabIndex = -1; $('#tc').focus({ preventScroll: true }); } }));

if (parado) raiz.classList.add('parado');
document.fonts.ready.then(mede); mede(); T = alvo; fala(T); if (!parado) requestAnimationFrame(quadro);
requestAnimationFrame(() => setTimeout(async () => {
  try { await document.fonts.load('800 100px Bricolage'); cena = await varal($('#cena'), { dpr, leve: innerWidth < 820 }); cena.mede(); const e = cena.est; if (T > .3) ab = 1; e.T = T; e.ab = ab; cena.desenha(); raiz.classList.add('pronta'); if (parado) { ab = 1; visivel = false; e.ab = 1; cena.desenha(); } else ult = performance.now(); }
  catch (er) { console.warn('3D indisponível', er); raiz.classList.add('sem3d', 'parado'); mede(); ab = 1; }
  if (parado) fala(0);
}, 30));
if (/[?&]teste/.test(location.search)) window.__v = { vai(t) { alvo = T = t; ab = 1; scrollTo(0, ini + alt * t / FIM); alvo = T = t; }, get cena() { return cena; } };
