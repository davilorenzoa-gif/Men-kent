const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], clamp = (x, a, b) => Math.min(b, Math.max(a, x)), suave = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const calmo = matchMedia('(prefers-reduced-motion: reduce)'), doc = document.documentElement, ROTA = window.ROTA, CARRO = window.CARRO; doc.classList.add('js');
const sub = $('#subida'), palco = $('.palco'), cena = $('#cena'), falas = $$('.fala').map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b, v: -1 }));
const arq = f => (window.ARQ && window.ARQ[f]) || f; // no arquivo único tudo vem embutido

// ---------- as cinco fotos ----------
// fx/fy: pra onde a foto é enquadrada; cx: no celular em pé; min: largura mínima da foto que precisa aparecer
const CENAS = [
  { n: 'noite', w: 1920, h: 1280, a: 0, b: .165, fx: .45, fy: .62, cx: .25, z: .10, nev: .0, cn: [.1, .13, .24], clara: 0 },
  { n: 'vale', w: 1920, h: 1440, a: .225, b: .345, fx: .5, fy: .46, cx: .60, z: .10, nev: .5, cn: [1, .93, .78], clara: 1 },
  { n: 'curva', w: 1920, h: 1440, a: .405, b: .645, fx: .5, fy: .5, cx: .3, z: .035, nev: 0, cn: [1, 1, 1], clara: 0 },
  { n: 'mirante', w: 1920, h: 1080, a: .705, b: .855, fx: .5, fy: .6, cx: .715, min: .40, z: .05, nev: .85, cn: [.80, .82, .815], clara: 1 },
  { n: 'nuvem', w: 1920, h: 1080, a: .915, b: 1, fx: .5, fy: .5, cx: .55, z: .09, nev: .45, cn: [.95, .96, .98], clara: 1 }];
const NUVEM = [[.10, .12, .20], [.97, .86, .66], [.90, .90, .88], [.88, .89, .89], [.95, .96, .97]];
const onde = p => { for (let i = 0; i < 5; i++) { const c = CENAS[i]; if (p <= c.b || i === 4) return [i, 0]; if (p < CENAS[i + 1].a) return [i, (p - c.b) / (CENAS[i + 1].a - c.b)]; } };

// ---------- leituras do painel ----------
const altDe = f => { const a = ROTA.alt, x = clamp(f, 0, 1) * (a.length - 1), i = Math.min(a.length - 2, x | 0); return a[i] + (a[i + 1] - a[i]) * (x - i); };
const tab = (p, t) => { let i = 1; while (i < t.length - 1 && p > t[i][0]) i++; const [a, b] = [t[i - 1], t[i]]; return mix(a[1], b[1], clamp((p - a[0]) / (b[0] - a[0]), 0, 1)); };
const sDe = p => tab(p, [[0, 0], [.165, .12], [.345, .5], [.645, .86], [.72, 1], [1, 1]]), hDe = p => tab(p, [[0, 4.667], [.165, 5.2], [.235, 6.17], [.345, 6.5], [.43, 7.9], [.645, 8.1], [.72, 8.5], [1, 9]]);
const hora = h => { const m = Math.round(h * 60); return (m / 60 | 0) + 'h' + String(m % 60).padStart(2, '0'); };
const pf = $('#perfil'), N = ROTA.alt.length - 1, Y = a => 30 - (a - 802) / 613 * 26, pd = ROTA.alt.map((a, i) => (i ? 'L' : 'M') + (i / N * 200).toFixed(1) + ' ' + Y(a).toFixed(1)).join('');
pf.innerHTML = `<path class="t" d="${pd}"/><path class="f" d="${pd}" pathLength="1"/><circle r="3.2"/>`; const pfF = $('.f', pf), pfC = $('circle', pf), oAlt = $('#alt'), oHora = $('#hora');
const mapa = $('#mapa'), emPe = innerWidth < 760;
mapa.setAttribute('viewBox', emPe ? `${-ROTA.h - 14} -14 ${ROTA.h + 28} 1028` : `-14 -14 1028 ${ROTA.h + 28}`); mapa.innerHTML = `<g${emPe ? ' transform="rotate(90)"' : ''}><path class="t" d="${ROTA.d}"/><path class="f" d="${ROTA.d}" pathLength="1"/><circle r="7"/></g>`; const mF = $('.f', mapa), mC = $('circle', mapa), mL = mF.getTotalLength();
let ult = ''; const le = p => { const f = sDe(p), a = Math.round(altDe(f)), k = a + hora(hDe(p)); if (k === ult) return; ult = k; oAlt.textContent = a.toLocaleString('pt-BR'); oHora.textContent = hora(hDe(p)); pfF.style.strokeDashoffset = 1 - f; pfC.setAttribute('cx', f * 200); pfC.setAttribute('cy', Y(a)); };

// ---------- carregar: a noite já; o resto no primeiro gesto, na ordem da subida ----------
let M = null, cor = 'vermelho', corAntes = null, troca = 1, onda = 1, ta = 0, cur = 0, alvo = 0, visto = true, esc = 1, lentos = 0, quadros = 0, mx = 0, my = 0, px = 0, py = 0, raf = 0, morto = false;
// data: dentro do app às vezes não passa pelo fetch: abre na mão
const blobDe = async f => { const u = arq(f); if (!u.startsWith('data:')) { const r = await fetch(u); if (!r.ok) throw Error(f); return r.blob(); } const i = u.indexOf(','), b = atob(u.slice(i + 1)), a = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) a[k] = b.charCodeAt(k); return new Blob([a], { type: u.slice(5, u.indexOf(';')) }); };
const imagem = async f => createImageBitmap(await blobDe(f), { premultiplyAlpha: 'premultiply' });
const foto = c => c.p ??= Promise.all([imagem(`fotos/${c.n}.webp`), imagem(`fotos/${c.n}-d.webp`)]).then(([a, d]) => { c.t = M.textura(a, 1); c.d = M.textura(d); a.close(); d.close(); pede(); });
const TINTA = { bege: [.86, .78, .60], azul: [.20, .42, .66], verde: [.17, .34, .23], amarelo: [.90, .62, .10] };
const noite = {}, carros = {};
const abre = async () => { try { M = window.MOTOR(cena); cena.addEventListener('webglcontextlost', e => { e.preventDefault(); falha(Error('contexto perdido')); });
  const [t, n] = await Promise.all([imagem('fotos/noite-t.webp'), imagem('fotos/noite-apagada.webp'), foto(CENAS[0])]); noite.t = M.textura(t); noite.n = M.textura(n, 1); mede(); desenha(performance.now()); doc.classList.add('viva'); pede(); } catch (e) { falha(e); } };
const falha = e => { console.warn('Sem WebGL aqui:', e.message); morto = true; M = null; doc.classList.remove('viva'); doc.classList.add('sem3d'); pede(); };
// quadros do Fusca: baixa todos; decodifica em volta de onde a rolagem está
const bin = [], faltam = [...CARRO.pos.keys()].filter(i => CARRO.pos[i]).sort((a, b) => a % 4 - b % 4 || a - b); let bin2 = 0, tCar = null, tCar2 = null, noCar = -1; const qd = new Map();
const quadroCarro = i => { let c = qd.get(i); if (!c && bin[i]) { c = { im: null, u: 0 }; qd.set(i, c); createImageBitmap(bin[i], { premultiplyAlpha: 'premultiply' }).then(im => { c.im = im; pede(); }); } if (c) c.u = ++uso; return c; };
let uso = 0; const poda = () => { if (qd.size < 26) return; [...qd].sort((a, b) => a[1].u - b[1].u).slice(0, 8).forEach(([k, c]) => { c.im?.close(); qd.delete(k); }); };
const carroCor = async c => { if (!M || carros[c]) return; carros[c] = 1; try { const im = await imagem(`fotos/fusca-${c}.webp`); carros[c] = { t: M.textura(im) }; im.close(); pede(); } catch { carros[c] = null; } };
let acordou = false; const GESTOS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'scroll', 'keydown'];
const acorda = async () => { if (acordou || morto) return; acordou = true; GESTOS.forEach(e => removeEventListener(e, acorda)); await abre(); if (!M) return;
  for (const c of CENAS.slice(1, 3)) await foto(c).catch(() => {}); const puxa = async () => { while (faltam.length) { const i = faltam.shift(); await blobDe(`fotos/fusca/${String(i).padStart(2, '0')}.webp`).then(b => { bin[i] = b; pede(); }).catch(() => {}); bin2++; } }; puxa(); puxa(); puxa(); puxa(); for (const c of CENAS.slice(3)) await foto(c).catch(() => {}); await carroCor(cor); $$('input[name=cor]').forEach(i => carroCor(i.value)); };

// ---------- enquadramento ----------
const mede = () => { const d = Math.min(devicePixelRatio || 1, 2) * esc; cena.width = Math.round(palco.clientWidth * d); cena.height = Math.round(palco.clientHeight * d); };
const janela = (c, fx) => { const va = palco.clientWidth / palco.clientHeight, ia = c.w / c.h, pe = va < .9; let w = va / ia, h = 1; if (w > 1) { w = 1; h = ia / va; } if (pe && c.min && w < c.min) { w = c.min; h = w * ia / va; }
  const k = .95; w *= k; h *= k; const x = clamp((pe ? (fx ?? c.cx) : c.fx) - w / 2, .02, .98 - w), y = h > .96 ? .975 - h : clamp(c.fy - h / 2, .02, .975 - h); return [x, y, w, h]; };
// posição do Fusca entre um quadro e outro: desliza e cresce pela perspectiva, sem borrar
const chao = F => { const n = CARRO.chao.length - 1, i = clamp(F | 0, 0, n - 1), t = clamp(F - i, 0, 1), a = CARRO.chao[i], b = CARRO.chao[i + 1]; return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; };
const desenha = t => { const [i, q] = onde(cur), A = CENAS[i], B = CENAS[i + 1]; if (!A.t) return false; const va = cena.width / cena.height, u = M.poe; let carA = -1;
  const des = (c, lado) => { const ini = c === CENAS[0] ? 0 : c.a - .06, fim = c.b + .06, l = clamp((cur - ini) / (fim - ini), 0, 1), cv = c === CENAS[2]; let fx;
    if (cv) { const F = clamp((cur - .40) / .238, 0, 1) * (CARRO.chao.length - 1), i = Math.round(F), g = chao(F); fx = clamp(g[0] / 1920 + .04, .2, .66); let k = quadroCarro(i), j = i; for (let e = 1; !k?.im && e < 7; e++) for (const s of [i - e, i + e]) if (!k?.im && s >= 0 && s < CARRO.pos.length && qd.get(s)?.im) { k = qd.get(s); j = s; } for (let e = 1; e < 6; e++) if (CARRO.pos[i + e]) quadroCarro(i + e); poda();
      if (k?.im && cur > .385) { if (noCar !== j) { tCar ? M.muda(tCar, k.im) : tCar = M.textura(k.im); noCar = j; } const b = CARRO.cx[j], o = CARRO.chao[j], s = (g[1] - 665) / (o[1] - 665); u('car', (g[0] + (b[0] - o[0]) * s) / 1920, (g[1] + (b[1] - o[1]) * s) / 1440, (b[2] - b[0]) * s / 1920, (b[3] - b[1]) * s / 1440); u('carp', g[2], lado, 0); u('tin', ...(TINTA[cor] || [-1, 0, 0])); M.liga(6, tCar); carA = lado; } }
    if (c === CENAS[3] && carros[cor]?.t) { const b = CARRO.mirante, v = corAntes && carros[corAntes]?.t && troca < 1; u('car', b[0] / 1920, b[1] / 1080, (b[2] - b[0]) / 1920, (b[3] - b[1]) / 1080); u('carp', b[4], lado, v ? troca : 0); u('tin', -1, 0, 0); M.liga(6, v ? carros[corAntes].t : carros[cor].t); M.liga(7, carros[cor].t); carA = lado; }
    const L = lado ? 'B' : 'A', j = janela(c, fx), o = cv ? .012 : .022; u('j' + L, ...j); u('p' + L, -px * o + (calmo.matches ? 0 : (c === CENAS[0] ? l : l - .5) * (cv ? .006 : .018)), -py * o * .6, calmo.matches ? 0 : c.z * l, 0); u('no' + L, c === CENAS[0] ? 1 : 0); u('nv' + L, c.nev); u('c' + L, ...c.cn); };
  des(A, 0); M.liga(0, A.t); M.liga(1, A.d); let qq = q; if (q > 0) { if (B.t) { des(B, 1); M.liga(2, B.t); M.liga(3, B.d); } else qq = Math.min(q, .49); u('c0', ...NUVEM[i]); u('c1', ...NUVEM[i + 1]); }
  if (carA < 0) u('carp', 0, -1, 0); M.liga(4, noite.t); M.liga(5, noite.n); u('q', qq); u('onda', onda); u('tm', calmo.matches ? 0 : t / 1000 % 3600); u('ar', va); M.desenha(); doc.classList.toggle('clara', q > 0 ? (i ? q > .25 && (q < .8 || !!B.clara) : q > .6) : !!A.clara); doc.classList.toggle('dia', i === 2 && q < .5 || i === 1 && q > .6); return true; };

// ---------- rolagem ----------
const conta = () => { const r = sub.getBoundingClientRect(); alvo = clamp(-r.top / (r.height - innerHeight), 0, 1); visto = r.bottom > 0; doc.classList.toggle('coberta', r.bottom < 70); const m = mapa.getBoundingClientRect(); if (m.bottom > 0 && m.top < innerHeight) { const f = calmo.matches ? 1 : clamp((innerHeight * .92 - m.top) / (innerHeight * .75), 0, 1); mF.style.strokeDashoffset = 1 - f; const q = mF.getPointAtLength(f * mL); mC.setAttribute('cx', q.x); mC.setAttribute('cy', q.y); } };
// com "reduzir movimento" nada voa: cada capítulo é uma foto parada
const cap = p => { const [i, q] = onde(p), k = q > .5 ? i + 1 : i, f = [.05, .29, .54, .78, .97]; return k === 0 && p > .085 ? .13 : f[k]; };
const mostra = p => { for (const f of falas) { const e = .018, v = f.a <= 0 ? 1 - suave((p - f.b + e) / e) : f.b >= 1 ? suave((p - f.a) / e) : Math.min(suave((p - f.a) / e), 1 - suave((p - f.b + e) / e)); if (Math.abs(v - f.v) < .002) continue; f.v = v; f.el.style.opacity = v; f.el.style.visibility = v < .01 ? 'hidden' : 'visible'; f.el.style.transform = calmo.matches ? '' : `translate3d(0,${((1 - v) * (p < (f.a + f.b) / 2 ? 18 : -18)).toFixed(1)}px,0)`; } };
const pede = () => { if (!raf && !window.__pausa) raf = requestAnimationFrame(quadro); };
const quadro = t => { raf = 0; const bruto = ta ? t - ta : 16, dt = Math.min(.05, bruto / 1000); ta = t; cur = calmo.matches ? cap(alvo) : Math.abs(alvo - cur) < .00002 ? alvo : cur + (alvo - cur) * (1 - Math.exp(-dt * 6)); mostra(cur); le(cur);
  if (!M || !noite.n) { if (morto) { const [i, q] = onde(cur), c = CENAS[q > .5 ? i + 1 : i], s = arq(`fotos/${c.n}.webp`), im = $('#poster'); if (im.dataset.n !== c.n) { im.dataset.n = c.n; im.src = s; im.style.cssText = ''; im.style.objectPosition = c.cx * 100 + '% 50%'; $('#acesa').hidden = true; doc.classList.toggle('clara', !!c.clara); } } if (!calmo.matches && alvo !== cur) pede(); else ta = 0; return; }
  if (!visto) { ta = 0; return; }
  if (onda < 1) onda = Math.min(1, onda + dt / 2.6); if (troca < 1) troca = Math.min(1, troca + dt / .85); px += (mx - px) * (1 - Math.exp(-dt * 4)); py += (my - py) * (1 - Math.exp(-dt * 4)); desenha(t);
  if (document.visibilityState === 'visible' && !window.__fixo) { quadros++; if (bruto > 27) lentos++; if (quadros >= 40) { if (lentos > 20 && esc > .5) { esc = Math.max(.5, esc * .8); mede(); } quadros = lentos = 0; } }
  const quieto = onda >= 1 && troca >= 1 && cur === alvo && Math.abs(mx - px) + Math.abs(my - py) < .004, [i, q] = onde(cur); if (quieto && (calmo.matches || (!q && !CENAS[i].nev))) { ta = 0; return; } pede(); };
addEventListener('scroll', () => { conta(); pede(); }, { passive: true }); addEventListener('resize', () => { conta(); if (M) mede(); pede(); });
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calmo.matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; pede(); }, { passive: true });

// ---------- cor do Fusca e pedido ----------
const fo = $('#pedido'), rec = $('#recibo'), dataBR = v => v.split('-').reverse().join('/');
const pinta = c => { if (c === cor) return; corAntes = cor; cor = c; troca = calmo.matches ? 1 : 0; $$('input[name=cor],input[name=cor2]').forEach(k => k.checked = k.value === c); $$('.qual').forEach(e => e.textContent = c); carroCor(c); recibo(); pede(); };
$$('input[name=cor],input[name=cor2]').forEach(i => i.addEventListener('change', () => pinta(i.value)));
function texto() { const d = new FormData(fo), n = (d.get('nome') || '').trim(); return `Oi! ${n ? 'Aqui é ' + n + '. ' : ''}Quero subir a serra com o Fusca ${cor}${d.get('dia') ? ' no dia ' + dataBR(d.get('dia')) : ''}, ${d.get('gente') === '1' ? 'só eu' : 'em ' + d.get('gente') + ' pessoas'}. Tem vaga?`; }
function recibo() { rec.textContent = texto(); } fo.addEventListener('input', recibo); recibo();
{ const h = new Date(); $('#dia').min = new Date(h - h.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
fo.addEventListener('submit', e => { e.preventDefault(); const u = 'https://wa.me/5511964650141?text=' + encodeURIComponent(texto()); window.open(u, '_blank', 'noopener'); $('#saida').innerHTML = `Abrimos o WhatsApp com a mensagem pronta. Não abriu? <a href="${u}" target="_blank" rel="noopener">Abrir agora</a>`; });

conta(); cur = calmo.matches ? cap(alvo) : alvo; mostra(cur); le(cur); GESTOS.forEach(e => addEventListener(e, acorda, { passive: true })); 
// abertura sem WebGL: a foto acesa sobe por cima da apagada, no mesmo enquadramento que o WebGL usa depois
const acesa = $('#acesa'), cola2 = () => { if (morto) return; const [x, y, w, h] = janela(CENAS[0]); for (const i of [$('#poster'), acesa]) i.style.cssText = `width:${100 / w}%;height:${100 / h}%;left:${-x / w * 100}%;top:${-y / h * 100}%;object-fit:fill`; };
cola2(); addEventListener('resize', cola2); addEventListener('load', () => { acesa.src = arq('fotos/noite.webp'); acesa.decode().then(() => doc.classList.add('acesa')).catch(() => {}); });
 if (scrollY > 40) acorda();
window.__site = { acorda, get cur() { return cur; }, get M() { return M; }, pronto: () => CENAS.every(c => c.t) && Object.values(carros).filter(c => c?.t).length === 5 && bin2 === CARRO.pos.length, qd, fim() { onda = troca = 1; conta(); cur = alvo; mostra(cur); le(cur); px = py = 0; }, tira() { conta(); cur = alvo; mostra(cur); le(cur); desenha(1000); } };
