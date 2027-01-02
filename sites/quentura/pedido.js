(() => {
  const $ = s => document.querySelector(s), raiz = document.documentElement, lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const foto = n => (window.ARQ && window.ARQ[n]) || `img/${n}.webp`;
  // TROQUE AQUI: sabores (preços de exemplo) e WhatsApp
  const ZAP = '5511964650141';
  const SAB = [
    ['dacasa', 'Da casa', 'linguiça, cogumelo, azeitona e pimentão', 64],
    ['margherita', 'Margherita', 'muçarela, tomate e manjericão fresco', 56],
    ['brava', 'Três carnes', 'calabresa, presunto e linguiça moída', 62],
    ['folha', 'Rúcula', 'rúcula, queijo fresco e molho de tomate', 66],
    ['horta', 'Da horta', 'milho, abobrinha, pimentão e cebola roxa', 58],
    ['napolitana', 'Tomate e queijo', 'tomate em cubos, queijo e orégano', 54]];
  const met = [0, 1]; let ativa = 0, perto = false;
  const reais = v => 'R$ ' + v.toFixed(2).replace('.', ','), lista = $('#sabores'), bm = [...document.querySelectorAll('.metades button')], pedacos = [$('.met.a'), $('.met.b')], disco = $('#disco');
  lista.innerHTML = SAB.map((s, i) => `<li><button type="button" data-i="${i}"><img alt="" loading="lazy" width="60" height="60" src="${foto(s[0])}"><div><b>${s[1]}</b><span>${s[2]}</span></div><em>${reais(s[3])}</em></button></li>`).join('');
  const com = $('#com'), sem = $('#sem'), min = $('#min'), nome = $('#nome'), nt = $('#nomeTampa');
  const cor = t => { const P = [[22, 90, 40, 150], [40, 176, 50, 150], [55, 240, 84, 60], [70, 255, 168, 40], [88, 255, 243, 214]]; let i = 0; while (i < 3 && t > P[i + 1][0]) i++; const k = lim((t - P[i][0]) / (P[i + 1][0] - P[i][0]), 0, 1); return `rgb(${[1, 2, 3].map(c => Math.round(P[i][c] + (P[i + 1][c] - P[i][c]) * k))})`; };
  const quanto = tau => Math.round(22 + 68 * Math.exp(-min.value / tau));
  function tampa() { nt.textContent = nome.value.trim() || 'Sua caixa'; nt.style.transform = ''; const L = nt.parentNode.clientWidth * .86, w = nt.offsetWidth, A = nt.parentNode.clientHeight * .6 / nt.offsetHeight; nt.style.transform = `scale(${Math.min(L / w, A).toFixed(3)})`; }
  function tudo() {
    if (perto) for (const k of [0, 1]) { const u = `url("${foto(SAB[met[k]][0])}")`; if (pedacos[k].dataset.s !== String(met[k])) { const ja = pedacos[k].dataset.s; pedacos[k].dataset.s = met[k]; pedacos[k].style.backgroundImage = u; if (ja) { pedacos[k].classList.remove('novo'); void pedacos[k].offsetWidth; pedacos[k].classList.add('novo'); } } bm[k].querySelector('i').style.backgroundImage = u; }
    for (const k of [0, 1]) { bm[k].querySelector('b').textContent = SAB[met[k]][1]; bm[k].setAttribute('aria-checked', k === ativa); bm[k].tabIndex = k === ativa ? 0 : -1; }
    lista.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === met[ativa]));
    disco.setAttribute('aria-label', met[0] === met[1] ? `Pizza inteira de ${SAB[met[0]][1]}` : `Pizza meio ${SAB[met[0]][1]}, meio ${SAB[met[1]][1]}`);
    const c = quanto(42), s = quanto(15); for (const [e, t] of [[com, c], [sem, s]]) { e.textContent = t + '°'; e.style.color = cor(Math.max(t, 36)); e.style.fontStretch = Math.round(50 + lim((t - 22) / 66, 0, 1) * 100) + '%'; }
    $('#minTxt').textContent = min.value + ' minutos'; min.setAttribute('aria-valuetext', `${min.value} minutos, chega a ${c} graus`);
    const v = Math.max(SAB[met[0]][3], SAB[met[1]][3]); $('#preco').textContent = reais(v);
    const q = met[0] === met[1] ? `Inteira de ${SAB[met[0]][1]}` : `Meio ${SAB[met[0]][1]}, meio ${SAB[met[1]][1]}`;
    $('#pedir').href = `https://wa.me/${ZAP}?text=` + encodeURIComponent(`Oi! Montei uma pizza no site da Quentura (demo da GuDev):\n${q}${nome.value.trim() ? `\nNome na tampa: ${nome.value.trim()}` : ''}\nMoro a uns ${min.value} minutos\nTotal: ${reais(v)} (preço de exemplo)`);
  }
  lista.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { met[ativa] = +b.dataset.i; tudo(); } });
  const ativar = k => { ativa = k; tudo(); };
  bm.forEach((b, k) => { b.onclick = () => ativar(k); b.onkeydown = e => { if (/Arrow/.test(e.key)) { e.preventDefault(); ativar(1 - k); bm[1 - k].focus(); } }; });
  min.oninput = tudo; nome.oninput = () => { tampa(); tudo(); };
  // girar a pizza com inércia; toque curto escolhe a metade
  let g = -.18, v = 0, ult = 0, ja = null, andou = 0, roda = 0;
  const ang = e => { const r = disco.parentNode.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); }, gira = () => disco.style.setProperty('--g', g.toFixed(4) + 'rad');
  disco.addEventListener('pointerdown', e => { ja = ang(e); andou = 0; v = 0; ult = performance.now(); cancelAnimationFrame(roda); disco.setPointerCapture(e.pointerId); });
  disco.addEventListener('pointermove', e => { if (ja === null) return; const a = ang(e), d = Math.atan2(Math.sin(a - ja), Math.cos(a - ja)), t = performance.now(); g += d; andou += Math.abs(d); v = v * .6 + d / Math.max(1, t - ult) * .4; ult = t; ja = a; gira(); });
  const solta = e => { if (ja === null) return; ja = null; if (e.type === 'pointerup' && andou < .04) { ativar(Math.cos(ang(e) - g) < 0 ? 0 : 1); return; } if (performance.now() - ult > 90) return; let t0 = performance.now(); const f = t => { const dt = Math.min(40, t - t0); t0 = t; g += v * dt; v *= Math.exp(-dt / 420); gira(); if (Math.abs(v) > .00002) roda = requestAnimationFrame(f); }; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) roda = requestAnimationFrame(f); };
  disco.addEventListener('pointerup', solta); disco.addEventListener('pointercancel', solta);
  gira(); tudo(); (document.fonts ? document.fonts.ready : Promise.resolve()).then(tampa);

  // o 3D (cidade + cena) só começa a baixar depois que a primeira tela está pronta
  const d3 = () => { if (!window.ARQ) for (const s of ['dados/cidade.js', 'cena.js']) { const e = document.createElement('script'); e.src = s; e.async = false; e.onerror = () => raiz.classList.add('sem3d'); document.body.append(e); } perto = true; tudo(); };
  const jaja = () => setTimeout(d3, 700); document.readyState === 'complete' ? jaja() : addEventListener('load', jaja);

  // topo: a marca só aparece quando a tampa sai; some o botão quando o pedido está na tela
  const topo = () => { const y = scrollY, h = innerHeight, m = $('#monte').getBoundingClientRect(); raiz.classList.toggle('fora', y > h * .45); raiz.classList.toggle('claro', m.top < innerHeight * .75 && m.bottom > 60); };
  addEventListener('scroll', topo, { passive: true }); topo();

  // rodapé: o dedo deixa calor nas letras e elas esfriam
  const mc = $('#marcao'), cx = mc.getContext('2d'), peq = document.createElement('canvas'), px = peq.getContext('2d'), NX = 124, NY = 20; peq.width = NX; peq.height = NY;
  let a = new Float32Array(NX * NY), b = new Float32Array(NX * NY), mask = null, vivo = false, ve = false, P = null; const img = px.createImageData(NX, NY);
  const FE = [[0, 42, 15, 74], [.2, 90, 14, 116], [.42, 143, 15, 120], [.62, 232, 69, 47], [.82, 255, 176, 26], [1, 255, 246, 214]], LUT = Array.from({ length: 256 }, (_, k) => { const t = k / 255; let i = 0; while (i < 4 && t > FE[i + 1][0]) i++; const q = (t - FE[i][0]) / (FE[i + 1][0] - FE[i][0]); return [1, 2, 3].map(c => FE[i][c] + (FE[i + 1][c] - FE[i][c]) * q); });
  function pinta() { for (let k = 0; k < NX * NY; k++) { const c = LUT[Math.min(255, a[k] * 255 | 0)]; img.data[k * 4] = c[0]; img.data[k * 4 + 1] = c[1]; img.data[k * 4 + 2] = c[2]; img.data[k * 4 + 3] = 255; } px.putImageData(img, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.imageSmoothingQuality = 'high'; cx.drawImage(peq, 0, 0, mc.width, mc.height); cx.globalCompositeOperation = 'destination-in'; if (mask) cx.drawImage(mask, 0, 0); }
  function molde() { const w = mc.clientWidth * Math.min(2, devicePixelRatio || 1) | 0; if (!w || mc.width === w && mask) return; mc.width = w; mc.height = w * 196 / 1240 | 0; mask = document.createElement('canvas'); mask.width = mc.width; mask.height = mc.height; const c = mask.getContext('2d'); c.font = '900 200px Anybody'; try { c.fontStretch = 'ultra-expanded'; } catch { } const m = c.measureText('QUENTURA'), L = m.actualBoundingBoxLeft; c.scale(w / (m.actualBoundingBoxRight + L), mc.height / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)); c.fillText('QUENTURA', L, m.actualBoundingBoxAscent); pinta(); }
  function passa() { let q = 0; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const k = y * NX + x, e = x ? k - 1 : k, d = x < NX - 1 ? k + 1 : k, c = y ? k - NX : k, z = y < NY - 1 ? k + NX : k, n = (a[k] * 6 + a[e] + a[d] + a[c] + a[z]) / 10 * .985; b[k] = n < .004 ? 0 : n; if (n > q) q = n; } [a, b] = [b, a]; pinta(); vivo = q > .004 && ve; if (vivo) requestAnimationFrame(passa); }
  const esq = (X, Y, f) => { const p = P || [X, Y], n = Math.ceil(Math.hypot(X - p[0], Y - p[1])) + 1; for (let i = 1; i <= n; i++) { const cx = p[0] + (X - p[0]) * i / n, cy = p[1] + (Y - p[1]) * i / n; for (let y = Math.max(0, cy - 5 | 0); y < Math.min(NY, cy + 6); y++) for (let x = Math.max(0, cx - 5 | 0); x < Math.min(NX, cx + 6); x++) { const d = ((x - cx) ** 2 + (y - cy) ** 2) / 25; if (d < 1) a[y * NX + x] = Math.min(1, a[y * NX + x] + f * (1 - d)); } } P = [X, Y]; if (!vivo) { vivo = true; requestAnimationFrame(passa); } };
  const dedo = e => { const t = e.touches ? e.touches[0] : e, r = mc.getBoundingClientRect(); esq((t.clientX - r.left) / r.width * NX, (t.clientY - r.top) / r.height * NY, .22); };
  for (const t of ['pointermove', 'pointerdown', 'touchmove']) mc.addEventListener(t, dedo, { passive: true }); mc.addEventListener('pointerleave', () => { P = null; }); mc.addEventListener('touchend', () => { P = null; }, { passive: true });
  const prep = () => document.fonts.load('900 100px Anybody').then(() => { mask = null; molde(); tampa(); }); prep(); let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(prep, 150); });
  let passou = false; new IntersectionObserver(e => { ve = e[0].isIntersecting; if (ve && !passou && !matchMedia('(prefers-reduced-motion: reduce)').matches) { passou = true; let x = -4; P = null; const f = () => { esq(x, 10 + Math.sin(x * .11) * 5, .2); x += 2.2; x < NX + 4 ? requestAnimationFrame(f) : P = null; }; f(); } }, { threshold: .5 }).observe(mc);
})();
