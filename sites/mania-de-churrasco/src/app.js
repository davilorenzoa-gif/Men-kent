import { Vector3 } from 'three';
import { criaCena } from './cena.js';
const D = document, H = D.documentElement, $ = s => D.querySelector(s), $$ = s => [...D.querySelectorAll(s)];
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), out = t => 1 - Math.pow(1 - t, 3);
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* topo ganha fundo depois da cena */
{ const t = $('#topo'), f = () => t.classList.toggle('cheio', !H.classList.contains('js3d') && scrollY > 40 || $('#cardapio').getBoundingClientRect().top < 40 && !(H.classList.contains('js3d') && $('#fim').getBoundingClientRect().top < 60)); addEventListener('scroll', f, { passive: true }); f(); }
/* ---------- pratos: o prato desliza pelo balcão com a rolagem ---------- */
const pr = $('#pratos'), itens = $$('.prato'), abas = $$('#indice button');
if (!calmo) {
  pr.classList.add('preso'); const n = itens.length; pr.style.setProperty('--n', n); let ult = -1, vis = false, p = 0, alvo = 0, raf = 0;
  const partes = itens.map(e => ({ e, img: e.querySelector('.louca'), nome: e.querySelector('h3'), leg: e.querySelector('p') }));
  const le = () => { const r = pr.getBoundingClientRect(); alvo = cl(-r.top / (r.height - innerHeight)) * (n - 1); };
  const pinta = () => {
    p += (alvo - p) * .16; if (Math.abs(alvo - p) < .0008) p = alvo;
    // cada prato para um instante no meio e depois sai de lado
    const b = Math.floor(p), f = p - b, k = f < .24 ? 0 : f > .76 ? 1 : (f - .24) / .52, q = b + k * k * (3 - 2 * k);
    partes.forEach((o, i) => { const d = i - q, a = Math.abs(d); const on = a < 1; o.e.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
      o.img.style.transform = `translate3d(${d * 108}vw,${a * a * 5}vh,0) rotate(${d * 9}deg)`; o.nome.style.transform = `translate3d(${d * -104}vw,0,0)`; o.leg.style.opacity = cl(1 - a * 3.4); });
    const at = Math.round(q); if (at !== ult) { ult = at; abas.forEach((x, i) => x.setAttribute('aria-current', i === at)); const x = abas[at], t = x.parentNode.parentNode; t.scrollTo({ left: x.offsetLeft - t.clientWidth / 2 + x.offsetWidth / 2, behavior: 'smooth' }); }
    raf = vis && p !== alvo ? requestAnimationFrame(pinta) : 0;
  };
  const acorda = () => { if (vis) { le(); if (!raf) raf = requestAnimationFrame(pinta); } };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; acorda(); }, { rootMargin: '20%' }).observe(pr); addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', acorda);
  abas.forEach((b, i) => b.onclick = () => scrollTo({ top: pr.offsetTop + (pr.offsetHeight - innerHeight) * i / (n - 1), behavior: 'smooth' })); le(); p = alvo; pinta();
} else abas.forEach((b, i) => b.onclick = () => itens[i].scrollIntoView());

/* ---------- burgers: arrastar com inércia no computador ---------- */
{ const t = $('#trilho'); let x0 = null, s0 = 0, v = 0, ux = 0, id = 0, moveu = 0;
  t.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; cancelAnimationFrame(id); x0 = ux = e.clientX; s0 = t.scrollLeft; v = moveu = 0; t.classList.add('puxa'); });
  addEventListener('pointermove', e => { if (x0 === null) return; t.scrollLeft = s0 - (e.clientX - x0); v = .7 * v + .3 * (ux - e.clientX); ux = e.clientX; });
  addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; const anda = () => { v *= .94; t.scrollLeft += v; if (Math.abs(v) > .4) id = requestAnimationFrame(anda); else t.classList.remove('puxa'); }; anda(); });
  $$('[data-anda]').forEach(b => b.onclick = () => t.scrollBy({ left: b.dataset.anda * t.clientWidth * .6, behavior: 'smooth' })); }

/* ---------- monte seu prato: 1 especial OU 3 tradicionais ---------- */
{ const F = $('#monta'), corte = () => F.querySelector('[name=corte]:checked'), esp = $$('[name=esp]'), trad = $$('[name=trad]'), aviso = $('#regra'), nota = $('#pedido'), foto = $('#fotoPrato'), cop = $('#copiar');
  let txt = '';
  const pinta = () => {
    const e = esp.find(x => x.checked), t = trad.filter(x => x.checked), cheio = !!e || t.length === 3;
    trad.forEach(x => x.disabled = !x.checked && t.length >= 3);
    const falta = 3 - t.length; aviso.textContent = e ? 'Fechado: 1 acompanhamento especial.' : t.length === 3 ? 'Fechado: 3 tradicionais.' : t.length ? `Falta${falta > 1 ? 'm' : ''} ${falta} tradiciona${falta > 1 ? 'is' : 'l'}, ou troque tudo por 1 especial.` : 'Escolha 1 especial ou 3 tradicionais.';
    const ac = e ? [e.value] : t.map(x => x.value); $('#nCorte').textContent = corte().value; $('#nAcomp').innerHTML = ''; (ac.length ? ac : ['seus acompanhamentos']).forEach(a => { const l = D.createElement('li'); l.textContent = a; if (!ac.length) l.className = 'vazio'; $('#nAcomp').append(l); });
    const f = corte().dataset.f; if (foto.dataset.f !== f) { foto.src = $('#p-' + f + ' img').src; foto.dataset.f = f; }
    cop.disabled = !cheio; nota.classList.toggle('cheio', cheio); txt = `${corte().value} com ${ac.join(', ')}`;
  };
  F.addEventListener('change', e => { if (e.target.name === 'esp') trad.forEach(x => x.checked = false); if (e.target.name === 'trad') esp.forEach(x => x.checked = false); pinta(); });
  const voz = $('#copiado'); cop.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(txt); } catch { const a = D.createElement('textarea'); a.value = txt; D.body.append(a); a.select(); ok = D.execCommand('copy'); a.remove(); } voz.textContent = ok ? 'Copiado. Agora é só pedir no balcão ou achar no iFood.' : txt; };
  pinta(); }

/* ---------- espeto do tempo ---------- */
{ const e = $('#espeto'); if (!calmo) { let v = false; const f = () => { if (!v) return; const r = e.getBoundingClientRect(); e.style.setProperty('--p', cl((innerHeight * .78 - r.top) / r.height)); }; new IntersectionObserver(x => { v = x[0].isIntersecting; f(); }).observe(e); addEventListener('scroll', f, { passive: true }); } }

/* ---------- cena 3D ---------- */
const desiste = m => { H.classList.remove('js3d', 'pronto'); if (m) console.warn('Sem 3D:', m); };
if (H.classList.contains('js3d')) liga().catch(e => desiste(e && e.message));
async function liga() {
  const cv = $('#cena'), palco = $('#palco'), celular = innerWidth < 800;
  await Promise.all([D.fonts.load('900 200px "Big Shoulders"', 'FOGO'), new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)))]);
  // título desenhado em canvas pra morar dentro da cena
  const tc = D.createElement('canvas'), g = tc.getContext('2d'), F = celular ? 560 : 760, ft = `900 ${F}px "Big Shoulders"`; g.font = ft; const lar = Math.max(g.measureText('FOGO').width, g.measureText('FORTE').width); tc.width = lar + 20; tc.height = F * 1.68; g.font = ft; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText('FOGO', 6, F * .83); g.fillText('FORTE', 6, F * 1.64);
  const base = window.TEX || { fogo: 'tex/fogo.webp', bola: 'tex/bola.webp', crua: 'tex/crua.webp' };
  const C = await criaCena(cv, { celular, tex: base, titulo: tc }); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); desiste('contexto perdido'); vivo = false; });
  let vivo = true, larg = 0, alt = 0; const tam = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w === larg && Math.abs(h - alt) < 2) return; larg = w; alt = h; C.tamanho(w, h); }; tam(); new ResizeObserver(tam).observe(cv);
  await C.aquece();
  const E = C.E, fim = $('#fim'), blocos = $$('#palco [data-c]').map(e => ({ e, c: e.dataset.c.split(',').map(Number), l: [...e.querySelectorAll('.l>span')], ctrl: e.querySelector('button,input,a') }));
  // rolagem (em telas) -> capítulo
  const MAPA = [[0, 0], [1.3, 1], [2.6, 2], [5.0, 3], [7.2, 4], [9.6, 4.86], [10.3, 5.04], [11.3, 5.36]];
  const lerC = () => { const v = innerHeight, y = scrollY / v; const rf = fim.getBoundingClientRect(); if (rf.top < v) return 5.5; for (let i = 1; i < MAPA.length; i++) if (y <= MAPA[i][0]) { const [a, b] = MAPA[i - 1], [d, e] = MAPA[i]; return b + (e - b) * (y - a) / (d - a); } return 6; };
  let c = lerC(), ini = 0, ant = 0, gx = 0, gy = 0, vx = 0, vy = 0, pega = null, dx = 0, dy = 0, lento = 0, cont = 0, sopra = false, inicio = scrollY > 60 ? 1 : 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || pega) { dx = e.clientX / innerWidth * 2 - 1; dy = e.clientY / innerHeight * 2 - 1; } if (pega) { vy = (e.clientX - pega[0]) * .009; vx = (e.clientY - pega[1]) * .006; gy += vy; if (e.pointerType === 'mouse') gx += vx; pega = [e.clientX, e.clientY]; } }, { passive: true });
  palco.addEventListener('pointerdown', e => { if (e.target.closest('a,button,input')) return; pega = [e.clientX, e.clientY]; palco.classList.add('pega'); }); const solta = () => { pega = null; palco.classList.remove('pega'); }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  addEventListener('deviceorientation', e => { if (e.gamma == null || pega) return; dx = cl(e.gamma / 28, -1, 1); dy = cl((e.beta - 45) / 40, -1, 1); }, { passive: true });
  // ponto da carne
  const PT = [['Selada', '46 °C'], ['Mal passada', '50 °C'], ['Ao ponto pra mal', '54 °C'], ['Ao ponto', '58 °C'], ['Ao ponto pra bem', '64 °C'], ['Bem passada', '70 °C']], sl = $('#ponto'), pn = $('#pnome'), pg = $('#pgrau');
  const pt = () => { const v = +sl.value / 100, i = Math.min(5, Math.floor(v * 6)); E.ponto = v; pn.textContent = PT[i][0]; pg.textContent = PT[i][1]; sl.setAttribute('aria-valuetext', PT[i][0]); sl.style.setProperty('--v', v); }; sl.oninput = pt; pt();
  // atiçar
  const at = $('#atica'), liga2 = v => e => { sopra = v; at.classList.toggle('on', v); if (e && v) e.preventDefault(); }; at.addEventListener('pointerdown', liga2(true)); ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => at.addEventListener(k, liga2(false))); at.addEventListener('contextmenu', e => e.preventDefault()); at.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); liga2(true)(); } }); at.addEventListener('keyup', liga2(false)); at.addEventListener('blur', liga2(false));
  // rótulos do burger
  const rot = $$('#rotulos li').map(e => ({ e, k: e.dataset.k, lado: e.dataset.l })), v3 = new Vector3();
  const som = criaSom(() => ({ c, sopro: E.sopro, abre: E.abre }));
  H.classList.add('pronto'); window.__cena = { C, get c() { return c; }, get abre() { return E.abre; } };

  function passo(t) {
    if (!vivo) return; requestAnimationFrame(passo); if (D.hidden) { ant = t; return; }
    const alvo = lerC(); if (alvo === 6) { ant = t; if (cv.style.visibility !== 'hidden') cv.style.visibility = 'hidden'; c = 5.36; som.anda(); return; } cv.style.visibility = '';
    const bruto = t - ant, dt = Math.min(.05, bruto / 1000); ant = t; if (!ini) ini = t;
    if (alvo === 5.5) c = 5.5; else if (c === 5.5 && alvo < 5.3) c = alvo; else { c += (alvo - c) * (1 - Math.exp(-dt * 8.5)); if (Math.abs(alvo - c) > 1.6) c = alvo; }
    E.abre = inicio ? 1 : cl(E.abre + dt / 2.9 * (1 + Math.min(4, c * 14)));
    if (!pega) { gy += vy; gx += vx; vy *= Math.exp(-dt * 3); vx *= Math.exp(-dt * 3); gx *= Math.exp(-dt * 1.2); const v = Math.round(gy / 6.2832) * 6.2832; gy += (v - gy) * (1 - Math.exp(-dt * .9)); } E.gx = gx; E.gy = gy;
    E.dedo[0] += (dx - E.dedo[0]) * (1 - Math.exp(-dt * 5)); E.dedo[1] += (dy - E.dedo[1]) * (1 - Math.exp(-dt * 5)); E.sopro += ((sopra ? 1 : 0) - E.sopro) * (1 - Math.exp(-dt * (sopra ? 5 : 2)));
    C.quadro(c, t / 1000, Math.max(dt, .001)); som.anda();
    // textos: entram e saem pela linha, no compasso da rolagem
    for (const b of blocos) { const [a0, a1, s0, s1] = b.c, i = a0 < 0 ? cl((E.abre - .62) / .34) : cl((c - a0) / (a1 - a0)), s = cl((c - s0) / (s1 - s0)), on = i > 0 && s < 1; if (on !== b.on) { b.on = on; b.e.style.visibility = on ? 'visible' : 'hidden'; } if (!on) continue;
      const n = b.l.length; b.l.forEach((l, k) => { const e = out(cl(i * (1 + n * .16) - k * .16)), x = cl(s * (1 + n * .12) - k * .12); l.style.transform = `translate3d(0,${(1 - e) * 112 - x * x * 112}%,0)`; }); }
    if (c > 4 && c < 5) { const k = cl((c - 4.30) / .08) * (1 - cl((c - 4.58) / .05)); rot.forEach((o, i) => { const a = cl(k * 2.2 - i * .16); o.e.style.opacity = a; if (a <= 0) return; C.ponto(o.k, v3); const X = (v3.x * .5 + .5) * larg, Y = (-v3.y * .5 + .5) * alt, meio = Math.min(larg * .30, alt * (larg < 800 ? .16 : .235)); o.e.style.transform = `translate3d(${o.lado === 'd' ? X + meio * (larg < 800 ? .40 : .62) : X - meio * .62}px,${Y}px,0)`; o.e.style.setProperty('--a', a); }); }
    // se o aparelho não acompanha, baixa a resolução (nunca a cena)
    if (bruto < 200) { lento = lento * .95 + bruto * .05; if (++cont > 70 && lento > 27) { cont = 0; lento = 16; C.menosPx(); } }
  }
  requestAnimationFrame(passo);
}

/* ---------- som: tudo sintetizado, só liga no botão ---------- */
function criaSom(est) {
  const b = $('#som'); let A = null, on = false, g, chia, fundo, estalo = 0, uc = 0; b.hidden = false;
  b.onclick = () => { on = !on; b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? 'Som ligado' : 'Som'; if (on && !A) monta(); if (A) { A.resume(); g.gain.setTargetAtTime(on ? .5 : 0, A.currentTime, .12); } };
  let ruido; function monta() { A = new (window.AudioContext || window.webkitAudioContext)(); g = A.createGain(); g.gain.value = 0; g.connect(A.destination); const n = A.sampleRate * 3; ruido = A.createBuffer(1, n, A.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const faz = (tipo, f, q) => { const s = A.createBufferSource(); s.buffer = ruido; s.loop = true; const x = A.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q; const v = A.createGain(); v.gain.value = 0; s.connect(x).connect(v).connect(g); s.start(Math.random()); return v; };
    fundo = faz('lowpass', 210, .5); chia = faz('bandpass', 5200, .6); }
  const est1 = (f, dur, vol, tipo = 'bandpass') => { const s = A.createBufferSource(); s.buffer = ruido; const x = A.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = 1.6; const v = A.createGain(), t = A.currentTime; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(x).connect(v).connect(g); s.start(t, Math.random() * 2, dur + .02); };
  return { anda() { if (!on || !A || A.state !== 'running') return; const { c, sopro } = est(), t = A.currentTime, some = c > 5.3 && c < 5.45 ? 0 : 1; const grelha = cl((c - 2.12) / .04) * (1 - cl((c - 2.9) / .08)); fundo.gain.setTargetAtTime((.35 + .5 * grelha + sopro * .7) * some, t, .1); chia.gain.setTargetAtTime((.32 * grelha + sopro * .12 * (c < 3 ? 1 : 0)) * some, t, .08);
    if (t > estalo && some) { estalo = t + .04 + Math.random() * .34; est1(900 + Math.random() * 3800, .02 + Math.random() * .04, .25 + Math.random() * .5); }
    const passou = x => (uc < x && c >= x) || (uc > x && c <= x); if (passou(2.13)) { est1(180, .5, 1.6, 'lowpass'); est1(5600, 1.3, .8); } if (passou(2.79)) { est1(160, .4, 1.4, 'lowpass'); est1(6000, 1.1, .7); } if (passou(4.94)) est1(260, 1.4, 1.8, 'lowpass'); if (c > 1.05 && c < 1.6 && Math.abs(c - uc) > .002) est1(7000 + Math.random() * 3000, .015, .16); uc = c; } };
}
