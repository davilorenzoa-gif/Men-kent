import ROTA from './rota.json'; import POSTES from './postes.json'; import { sDe, hDe } from './tempo.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], clamp = (x, a, b) => Math.min(b, Math.max(a, x)), suave = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const calmo = matchMedia('(prefers-reduced-motion: reduce)'), emb = new URLSearchParams(location.search).has('embed'), celular = matchMedia('(max-width:760px), (pointer:coarse)').matches;
const doc = document.documentElement; doc.classList.add('js'); if (emb) doc.classList.add('embed');
const sub = $('#subida'), palco = $('.palco'), cena = $('#cena'), luzes = $('#luzes'), falas = $$('.fala').map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b, v: -1 })), fim = $('.mirante');

// ---------- leituras: altitude, hora, perfil ----------
const altDe = s => { const a = ROTA.alt, x = clamp(s / ROTA.comp, 0, 1) * (a.length - 1), i = Math.min(a.length - 2, x | 0); return a[i] + (a[i + 1] - a[i]) * (x - i); };
const hora = h => { const m = Math.round(h * 60); return (m / 60 | 0) + 'h' + String(m % 60).padStart(2, '0'); };
const pf = $('#perfil'), N = ROTA.alt.length - 1, X = i => i / N * 200, Y = a => 30 - (a - 802) / 613 * 26; const pd = ROTA.alt.map((a, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(a).toFixed(1)).join('');
pf.innerHTML = `<path class="t" d="${pd}"/><path class="f" d="${pd}" pathLength="1"/><circle r="3.2"/>`; const pfF = $('.f', pf), pfC = $('circle', pf), oAlt = $('#alt'), oHora = $('#hora');
const mapa = $('#mapa'); const emPe = innerWidth < 760; // no celular o mapa fica em pé: o pé da serra embaixo, o mirante em cima
mapa.setAttribute('viewBox', emPe ? `${-ROTA.h - 14} -14 ${ROTA.h + 28} 1028` : `-14 -14 1028 ${ROTA.h + 28}`); mapa.innerHTML = `<g${emPe ? ' transform="rotate(90)"' : ''}><path class="t" d="${ROTA.d}"/><path class="f" d="${ROTA.d}" pathLength="1"/><circle r="7"/></g>`; const mF = $('.f', mapa), mC = $('circle', mapa), mL = mF.getTotalLength();
let ult = ''; const le = (s, h) => { const a = Math.round(altDe(s)), k = a + hora(h); if (k === ult) return; ult = k; oAlt.textContent = a.toLocaleString('pt-BR'); oHora.textContent = hora(h); const f = clamp(s / ROTA.comp, 0, 1); pfF.style.strokeDashoffset = 1 - f; pfC.setAttribute('cx', f * 200); pfC.setAttribute('cy', Y(a)); };

// ---------- abertura: os postes acendem um a um, na posição real, antes de existir 3D ----------
const foto = $('#apagada'), acesa = new Image(); let onda = calmo.matches ? 1 : 0, P, g2 = luzes.getContext('2d');
const qual = () => innerWidth / innerHeight < .8 ? 'c' : 'd';
// a máscara de luz é pequena (1/5 do tamanho) e cada poste pronto fica desenhado: sai barato até em celular fraco
const mas = document.createElement('canvas'), gm = mas.getContext('2d'); let feitos = 0;
const bola = (g, a, b, R, f) => { const z = g.createRadialGradient(a, b, 0, a, b, R); z.addColorStop(0, `rgba(0,0,0,${f})`); z.addColorStop(.45, `rgba(0,0,0,${f * .85})`); z.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = z; g.fillRect(a - R, b - R, 2 * R, 2 * R); };
const pinta = () => { const W = palco.clientWidth, H = palco.clientHeight, q = Math.min(devicePixelRatio || 1, 1.5), cw = Math.round(W * q), ch = Math.round(H * q); if (luzes.width !== cw || luzes.height !== ch) { luzes.width = cw; luzes.height = ch; mas.width = Math.ceil(W / 5); mas.height = Math.ceil(H / 5); feitos = 0; } if (!acesa.naturalWidth) return;
  const iw = acesa.naturalWidth, ih = acesa.naturalHeight, k = Math.max(W / iw, H / ih), x0 = (W - iw * k) / 2, y0 = (H - ih * k) / 2; g2.setTransform(q, 0, 0, q, 0, 0); g2.globalCompositeOperation = 'source-over'; g2.clearRect(0, 0, W, H); if (onda >= 1) { g2.drawImage(acesa, x0, y0, iw * k, ih * k); return; }
  gm.setTransform(mas.width / W, 0, 0, mas.height / H, 0, 0); const n = P.length, arg = (i, f) => [P[i][0] * iw * k + x0, P[i][1] * ih * k + y0, P[i][2] * ih * k * (.4 + .6 * suave(f)), f];
  while (feitos < n && (onda * 1.12 - feitos / n) * 9 >= 1) bola(gm, ...arg(feitos++, 1));
  g2.drawImage(mas, 0, 0, W, H); for (let i = feitos; i < n; i++) { const f = clamp((onda * 1.12 - i / n) * 9, 0, 1); if (!f) break; bola(g2, ...arg(i, f)); }
  const t = suave((onda - .8) / .2); if (t) { g2.fillStyle = `rgba(0,0,0,${t})`; g2.fillRect(0, 0, W, H); }
  g2.globalCompositeOperation = 'source-in'; g2.drawImage(acesa, x0, y0, iw * k, ih * k); };
const abre = () => { const q = qual(); P = POSTES[q]; acesa.src = $(q === 'c' ? '#src-c' : '#src-d').href; acesa.decode().then(() => { doc.classList.add('acesa'); const t0 = performance.now(); if (calmo.matches) { onda = 1; return pinta(); } const passo = t => { onda = clamp((t - t0) / 2300, 0, 1); pinta(); if (onda < 1 && !M) requestAnimationFrame(passo); }; requestAnimationFrame(passo); }).catch(() => {}); };

// ---------- 3D: só entra no primeiro gesto ----------
let M = null, pedindo = false, cor = '#9c0c07', hx = null, giro = 0, giroA = 0, embalo = 0, parado = 0, cur = 0, alvo = 0, ta = 0, visto = true, esc = 1, lentos = 0, quadros = 0, fundo = false;
const script = () => new Promise((ok, ruim) => { if (window.SERRA) return ok(); const s = document.createElement('script'), b = $('#serra-js'); if (b) { s.textContent = b.textContent; document.head.append(s); return window.SERRA ? ok() : ruim(Error('3D')); } s.src = 'serra.js'; s.onload = ok; s.onerror = () => ruim(Error('serra.js')); document.head.append(s); });
const acorda = async () => { if (pedindo) return; pedindo = true; GESTOS.forEach(e => removeEventListener(e, acorda)); doc.classList.add('buscando');
  try { await script(); const m = await window.SERRA.liga({ canvas: cena, celular }); m.cor(cor); m.E.tinta.set(cor); m.onda = 9999; m.quadro(calmo.matches ? cap(cur) : cur, 0, 0); cena.addEventListener('webglcontextlost', e => { e.preventDefault(); M = null; doc.classList.remove('viva'); doc.classList.add('sem3d'); }); M = m; ta = 0; doc.classList.add('viva'); pede(); }
  catch (e) { console.warn('Sem 3D neste aparelho:', e.message); doc.classList.add('sem3d'); } doc.classList.remove('buscando'); };
const GESTOS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'scroll', 'keydown'];

// ---------- rolagem ----------
const conta = () => { const r = sub.getBoundingClientRect(); alvo = clamp(-r.top / (r.height - innerHeight), 0, 1); visto = r.bottom > 0; doc.classList.toggle('coberta', r.bottom < innerHeight * .5); const m = mapa.getBoundingClientRect(); if (m.bottom > 0 && m.top < innerHeight) { const f = calmo.matches ? 1 : clamp((innerHeight * .92 - m.top) / (innerHeight * .75), 0, 1); mF.style.strokeDashoffset = 1 - f; const q = mF.getPointAtLength(f * mL); mC.setAttribute('cx', q.x); mC.setAttribute('cy', q.y); } };
// com "reduzir movimento" a câmera não voa: cada capítulo é um quadro parado
const MEIO = [0, .185, .27, .42, .55, .735, .86, 1], LIM = [.07, .225, .33, .485, .65, .79, .925, 2], cap = p => MEIO[LIM.findIndex(l => p < l)];
const mostra = p => { for (const f of falas) { const e = .018, v = f.a <= 0 ? 1 - suave((p - f.b + e) / e) : f.b >= 1 ? suave((p - f.a) / e) : Math.min(suave((p - f.a) / e), 1 - suave((p - f.b + e) / e)); if (Math.abs(v - f.v) < .002) continue; f.v = v; f.el.style.opacity = v; f.el.style.visibility = v < .01 ? 'hidden' : 'visible'; f.el.style.transform = calmo.matches ? '' : `translate3d(0,${((1 - v) * (p < (f.a + f.b) / 2 ? 18 : -18)).toFixed(1)}px,0)`; } };
let raf = 0; const pede = () => { if (!raf && !window.__pausa) raf = requestAnimationFrame(quadro); };
const quadro = t => { raf = 0; const dt = Math.min(.05, ta ? (t - ta) / 1000 : .016); const bruto = ta ? t - ta : 16; ta = t; const antes = cur;
  cur = calmo.matches ? alvo : Math.abs(alvo - cur) < .00002 ? alvo : cur + (alvo - cur) * (1 - Math.exp(-dt * 5.5)); mostra(cur); parado = Math.abs(cur - antes) < .00002 ? parado + dt : 0;
  const s = sDe(cur); le(s, cur > .93 && hx !== null ? hx : hDe(cur)); if (cur < .9 && hx !== null) { hx = null; rg.value = 6.58; legenda(); }
  if (!M) { if (alvo !== cur) pede(); else ta = 0; return; }
  if (!visto) { ta = 0; return; }
  if (!calmo.matches) { if (parado > .15) embalo += dt * 9 * Math.exp(-embalo / 45); giro += (giroA - giro) * (1 - Math.exp(-dt * 7)); M.embalo = embalo; M.giro = giro * suave((cur - .9) / .06); if (cur < .88) giroA = 0; }
  const w = cur > .93 ? suave((cur - .93) / .03) : 0; M.quadro(calmo.matches ? cap(cur) : cur, t / 1000, calmo.matches ? 0 : dt, hx === null ? null : hDe(cur) + (hx - hDe(cur)) * w);
  // aparelho fraco: baixa a resolução aos poucos, nunca a cena
  if (document.visibilityState === 'visible') { quadros++; if (bruto > 27) lentos++; if (quadros >= 40) { if (lentos > 20 && esc > .55) { esc = Math.max(.55, esc * .82); M.escala(esc); } quadros = lentos = 0; } }
  if (calmo.matches && alvo === cur) { ta = 0; return; } pede(); };
addEventListener('scroll', () => { conta(); pede(); }, { passive: true }); addEventListener('resize', () => { conta(); if (M) M.mede(); else pinta(); pede(); });

// ---------- mirante: segurar a hora, girar em volta, trocar a cor ----------
const rg = $('#sol'), oS = $('#sol-h'), nomes = { '#9c0c07': 'vermelho', '#e3d3ac': 'bege', '#2f6f9f': 'azul', '#2f5a3c': 'verde', '#e9a51c': 'amarelo' };
const legenda = () => { const v = +rg.value; oS.textContent = hora(v); rg.setAttribute('aria-valuetext', hora(v)); rg.style.setProperty('--f', (v - 4.6) / 2.9); };
rg.addEventListener('input', () => { hx = +rg.value; legenda(); acorda(); pede(); }); legenda();
$$('input[name=cor]').forEach(i => i.addEventListener('change', () => { cor = i.value; $$('input[name=cor],input[name=cor2]').forEach(k => k.checked = k.value === cor); M?.cor(cor); acorda(); recibo(); pede(); }));
$$('input[name=cor2]').forEach(i => i.addEventListener('change', () => { const k = $(`input[name=cor][value="${i.value}"]`); k.checked = true; k.dispatchEvent(new Event('change')); }));
let px = null; palco.addEventListener('pointerdown', e => { if (cur > .92 && !e.target.closest('.painel,a,button')) px = [e.clientX, giroA]; }); addEventListener('pointermove', e => { if (px) { giroA = clamp(px[1] - (e.clientX - px[0]) * .005, -.9, .75); pede(); } }); ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => px = null));

// ---------- pedido ----------
const fo = $('#pedido'), rec = $('#recibo'); const dataBR = v => v ? v.split('-').reverse().join('/') : '';
function texto() { const d = new FormData(fo), n = (d.get('nome') || '').trim(); return `Oi! ${n ? 'Aqui é ' + n + '. ' : ''}Quero subir a serra com o Fusca ${nomes[cor]}${d.get('dia') ? ' no dia ' + dataBR(d.get('dia')) : ''}, ${d.get('gente') === '1' ? 'só eu' : 'em ' + d.get('gente') + ' pessoas'}. Tem vaga?`; }
function recibo() { rec.textContent = texto(); } fo.addEventListener('input', recibo); recibo();
const dia = $('#dia'); { const h = new Date(); dia.min = new Date(h - h.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
fo.addEventListener('submit', e => { e.preventDefault(); const u = 'https://wa.me/5511964650141?text=' + encodeURIComponent(texto()); const w = window.open(u, '_blank', 'noopener'); $('#saida').innerHTML = `Abrimos o WhatsApp com a mensagem pronta. Não abriu? <a href="${u}" target="_blank" rel="noopener">Abrir agora</a>`; });

conta(); cur = alvo; mostra(cur); le(sDe(cur), hDe(cur)); if (!emb) GESTOS.forEach(e => addEventListener(e, acorda, { passive: true })); abre(); if (scrollY > 40) acorda();
window.__site = { get M() { return M; }, get cur() { return cur; }, acorda, cola() { conta(); cur = alvo; ta = 0; quadro(performance.now()); } };
