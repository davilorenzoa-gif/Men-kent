// WOW 3: a prova. Xícara vista de cima com crosta de pó; a colher (dedo ou
// mouse) quebra a crosta, o líquido aparece com ondinhas, os pedaços da
// crosta são empurrados pra borda e, passado ~30% quebrado, o aroma sobe e
// as notas do lote saem da xícara e pousam na ficha.
import { gsap } from 'gsap';

export const LOTES = [
  { nome: 'Mantiqueira', regiao: 'Sul de Minas, Serra da Mantiqueira', alt: '1.100 a 1.400 m', proc: 'Natural', ponto: 'Média-clara', notas: ['mel', 'laranja', 'chocolate ao leite'], crosta: ['#8a6038', '#a7794a', '#6f4a2a'] },
  { nome: 'Alta Mogiana', regiao: 'Nordeste de São Paulo', alt: '900 a 1.100 m', proc: 'Natural', ponto: 'Média', notas: ['chocolate', 'castanha', 'caramelo'], crosta: ['#6d4527', '#8a5c35', '#55341d'] },
  { nome: 'Chapada Diamantina', regiao: 'Piatã, Bahia', alt: '1.100 a 1.400 m', proc: 'Cereja descascado', ponto: 'Clara', notas: ['frutas amarelas', 'floral', 'limão'], crosta: ['#9a6d42', '#b78958', '#7d5532'] },
];

export function montaProva({ secao, reduzido, som, aoSentir, aoTrocar }) {
  const mesa = secao.querySelector('.mesa');
  const cv = secao.querySelector('#xicara');
  const ctx = cv.getContext('2d');
  const aroma = secao.querySelector('[data-aroma]');
  const estado = secao.querySelector('[data-estado]');
  const btn = secao.querySelector('[data-quebrar]');
  const abas = [...secao.querySelectorAll('.aba')];
  const f = {
    nome: secao.querySelector('[data-l-nome]'), regiao: secao.querySelector('[data-l-regiao]'), alt: secao.querySelector('[data-l-alt]'),
    proc: secao.querySelector('[data-l-proc]'), ponto: secao.querySelector('[data-l-ponto]'), notas: secao.querySelector('[data-l-notas]'),
  };

  let lote = 0, W = 0, dpr = 1, cx = 0, cy = 0, R = 0, quebrado = 0, sentiu = false, rodando = false;
  const crosta = document.createElement('canvas'), cc = crosta.getContext('2d');
  const pedacos = [], ondas = [], fumaca = [];
  let colher = { x: -99, y: -99, vis: false, px: 0, py: 0 };

  function medir() {
    const r = mesa.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio, 2); W = r.width;
    cv.width = crosta.width = W * dpr; cv.height = crosta.height = W * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); cc.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2; cy = W / 2 - W * 0.03; R = W * 0.33;
  }
  // gera a crosta do lote: pó assentado, manchas e bolhinhas
  function geraCrosta() {
    const L = LOTES[lote];
    cc.clearRect(0, 0, W, W);
    cc.save(); cc.beginPath(); cc.arc(cx, cy, R, 0, 6.28); cc.clip();
    const g = cc.createRadialGradient(cx - R * 0.2, cy - R * 0.25, R * 0.1, cx, cy, R);
    g.addColorStop(0, L.crosta[1]); g.addColorStop(1, L.crosta[2]);
    cc.fillStyle = g; cc.fillRect(cx - R, cy - R, R * 2, R * 2);
    const n = Math.round(R * R * 0.09);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * R;
      cc.fillStyle = L.crosta[(Math.random() * 3) | 0];
      cc.globalAlpha = 0.35 + Math.random() * 0.6;
      const s = 0.6 + Math.random() * 1.8;
      cc.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, s, s);
    }
    cc.globalAlpha = 1;
    for (let i = 0; i < 26; i++) { // bolhas da florada
      const a = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * R * 0.92, b = 1.5 + Math.random() * 4;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      cc.fillStyle = 'rgba(40,22,10,.35)'; cc.beginPath(); cc.arc(x, y, b, 0, 6.28); cc.fill();
      cc.fillStyle = 'rgba(255,240,215,.45)'; cc.beginPath(); cc.arc(x - b * 0.35, y - b * 0.35, b * 0.35, 0, 6.28); cc.fill();
    }
    cc.restore();
    quebrado = 0; sentiu = false; pedacos.length = 0; ondas.length = 0; fumaca.length = 0;
    aroma.replaceChildren();
    estado.textContent = 'Crosta inteira';
  }
  // desenho da xícara
  function desenha(t) {
    ctx.clearRect(0, 0, W, W);
    // sombra e porcelana
    ctx.fillStyle = 'rgba(60,40,25,.18)'; ctx.beginPath(); ctx.ellipse(cx + W * 0.025, cy + W * 0.04, R * 1.24, R * 1.22, 0, 0, 6.28); ctx.fill();
    const p = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.5, R * 0.2, cx, cy, R * 1.25);
    p.addColorStop(0, '#ffffff'); p.addColorStop(0.75, '#efeae2'); p.addColorStop(1, '#d6cfc2');
    ctx.fillStyle = p; ctx.beginPath(); ctx.arc(cx, cy, R * 1.2, 0, 6.28); ctx.fill();
    ctx.strokeStyle = 'rgba(120,100,80,.25)'; ctx.lineWidth = 1; ctx.stroke();
    // líquido
    const l = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, 0, cx, cy, R);
    l.addColorStop(0, '#3d2112'); l.addColorStop(1, '#1d0e06');
    ctx.fillStyle = l; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.28); ctx.fill();
    // reflexo da janela no café
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.28); ctx.clip();
    ctx.fillStyle = 'rgba(255,245,230,.10)'; ctx.beginPath(); ctx.ellipse(cx - R * 0.35, cy - R * 0.45, R * 0.42, R * 0.16, -0.5, 0, 6.28); ctx.fill();
    // ondinhas da colher
    for (let i = ondas.length - 1; i >= 0; i--) {
      const o = ondas[i]; o.v -= 0.016 * 0.9;
      if (o.v <= 0) { ondas.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(255,235,210,${o.v * 0.22})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(o.x, o.y, (1 - o.v) * R * 0.5 + 4, 0, 6.28); ctx.stroke();
    }
    // crosta (com os buracos)
    ctx.drawImage(crosta, 0, 0, W, W);
    // pedaços empurrados
    for (const pd of pedacos) {
      pd.x += pd.vx; pd.y += pd.vy; pd.vx *= 0.9; pd.vy *= 0.9;
      const dx = pd.x - cx, dy = pd.y - cy, d = Math.hypot(dx, dy);
      if (d > R - pd.r) { pd.x = cx + dx / d * (R - pd.r); pd.y = cy + dy / d * (R - pd.r); }
      ctx.fillStyle = pd.cor; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(pd.x, pd.y, pd.r, 0, 6.28); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.restore();
    // vapor/aroma (depois de quebrar)
    for (let i = fumaca.length - 1; i >= 0; i--) {
      const s = fumaca[i]; s.vida -= 0.006; s.y -= 0.6; s.fase += 0.04;
      if (s.vida <= 0) { fumaca.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(255,255,255,${Math.min(0.35, s.vida * 0.5)})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const yy = s.y - k * 9, xx = s.x + Math.sin(s.fase + k * 0.6) * 8 * (k / 8 + 0.3);
        k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
      }
      ctx.stroke();
    }
    // colher
    if (colher.vis) {
      ctx.save(); ctx.translate(colher.x, colher.y);
      const ang = Math.atan2(colher.y - colher.py, colher.x - colher.px) || -0.6;
      ctx.rotate(-0.9);
      ctx.fillStyle = 'rgba(30,20,10,.25)'; ctx.beginPath(); ctx.ellipse(5, 6, 15, 11, 0, 0, 6.28); ctx.fill();
      const m = ctx.createLinearGradient(-14, -10, 14, 10); m.addColorStop(0, '#f4f4f2'); m.addColorStop(0.5, '#a9aab0'); m.addColorStop(1, '#e3e4e6');
      ctx.fillStyle = m; ctx.beginPath(); ctx.ellipse(0, 0, 15, 11, 0, 0, 6.28); ctx.fill();
      ctx.fillRect(12, -2.5, 70, 5);
      ctx.restore();
      void ang;
    }
  }
  // quebra: apaga a crosta num traço e empurra pedaços pra fora do traço
  function quebra(x0, y0, x1, y1) {
    const L = LOTES[lote];
    cc.save(); cc.globalCompositeOperation = 'destination-out'; cc.lineCap = 'round';
    cc.strokeStyle = 'rgba(0,0,0,.85)'; cc.lineWidth = R * 0.2;
    cc.beginPath(); cc.moveTo(x0, y0); cc.lineTo(x1, y1); cc.stroke();
    // borda irregular: a crosta racha em migalhas, não em corte reto
    cc.fillStyle = 'rgba(0,0,0,.9)';
    for (let k = 0; k < 7; k++) {
      const u = Math.random(), a = Math.random() * 6.28, rr = R * (0.09 + Math.random() * 0.06);
      cc.beginPath(); cc.arc(x0 + (x1 - x0) * u + Math.cos(a) * rr, y0 + (y1 - y0) * u + Math.sin(a) * rr, 1.5 + Math.random() * R * 0.035, 0, 6.28); cc.fill();
    }
    cc.restore();
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d;
    if (Math.hypot(x1 - cx, y1 - cy) < R) {
      for (let k = 0; k < 3; k++) {
        const lado = Math.random() < 0.5 ? -1 : 1;
        pedacos.push({ x: x1 + nx * lado * R * 0.1, y: y1 + ny * lado * R * 0.1, vx: nx * lado * (2 + Math.random() * 3) + dx * 0.1, vy: ny * lado * (2 + Math.random() * 3) + dy * 0.1, r: 2 + Math.random() * 4, cor: L.crosta[(Math.random() * 3) | 0] });
      }
      if (pedacos.length > 260) pedacos.splice(0, pedacos.length - 260);
      if (Math.random() < 0.35) ondas.push({ x: x1, y: y1, v: 1 });
    }
  }
  // mede quanto já quebrou (amostra baixa)
  const am = document.createElement('canvas'); am.width = am.height = 32; const ac = am.getContext('2d', { willReadFrequently: true });
  function medeQuebrado() {
    ac.clearRect(0, 0, 32, 32); ac.drawImage(crosta, 0, 0, 32, 32);
    const d = ac.getImageData(0, 0, 32, 32).data;
    let dentro = 0, aberto = 0;
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const px = (x + 0.5) / 32 * W, py = (y + 0.5) / 32 * W;
      if (Math.hypot(px - cx, py - cy) > R * 0.95) continue;
      dentro++; if (d[(y * 32 + x) * 4 + 3] < 140) aberto++;
    }
    quebrado = dentro ? aberto / dentro : 0;
    if (!sentiu) estado.textContent = quebrado < 0.04 ? 'Crosta inteira' : 'Quebrando: ' + Math.round(Math.min(1, quebrado / 0.3) * 100) + '%';
    if (!sentiu && quebrado > 0.3) libera();
  }
  // o aroma sobe e as notas saem da xícara
  function libera() {
    sentiu = true;
    const L = LOTES[lote];
    estado.textContent = 'Aroma: ' + L.notas.join(', ');
    som && som.aroma();
    for (let i = 0; i < 9; i++) fumaca.push({ x: cx + (Math.random() - 0.5) * R * 1.2, y: cy + (Math.random() - 0.2) * R * 0.6, vida: 1 + Math.random() * 0.6, fase: Math.random() * 6 });
    const chips = [...f.notas.children];
    L.notas.forEach((nota, i) => {
      const el = document.createElement('span'); el.className = 'nota-voo'; el.textContent = nota;
      aroma.appendChild(el);
      const xs = (i - 1) * W * 0.24;
      gsap.timeline({ delay: i * 0.22 })
        .fromTo(el, { xPercent: -50, yPercent: -50, x: 0, y: W * 0.02, scale: 0.4, opacity: 0 }, { x: xs, y: -W * 0.3 - (i % 2) * W * 0.06, scale: 1, opacity: 1, duration: reduzido ? 0.2 : 1.1, ease: 'power3.out' })
        .add(() => chips[i] && chips[i].classList.add('is-sentida'), reduzido ? 0.2 : 0.9);
    });
    aoSentir && aoSentir(lote, L);
    acorda();
  }
  function quadro() {
    desenha();
    if (fumaca.length || ondas.length || pedacos.some(p => Math.abs(p.vx) + Math.abs(p.vy) > 0.05) || colher.vis) requestAnimationFrame(quadro);
    else rodando = false;
  }
  function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }

  // ponteiro: a colher
  let ultimoAm = 0, desce = false;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { desce = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); colher.px = x; colher.py = y; colher.x = x; colher.y = y; colher.vis = true; acorda(); });
  cv.addEventListener('pointermove', e => {
    const [x, y] = pos(e);
    colher.px = colher.x; colher.py = colher.y; colher.x = x; colher.y = y; colher.vis = true;
    // no mouse, passar por cima já mexe; no toque, só arrastando
    if (desce || e.pointerType === 'mouse') {
      if (Math.hypot(x - cx, y - cy) < R * 1.05) {
        quebra(colher.px, colher.py, x, y);
        if (som && Math.random() < 0.08) som.colher();
        const agora = performance.now();
        if (agora - ultimoAm > 140) { ultimoAm = agora; medeQuebrado(); }
      }
    }
    acorda();
  });
  const sobe = () => { desce = false; };
  cv.addEventListener('pointerup', sobe); cv.addEventListener('pointercancel', sobe);
  cv.addEventListener('pointerleave', () => { colher.vis = false; desce = false; acorda(); });

  // botão (teclado e quem não quer arrastar): a colher passa sozinha
  btn.addEventListener('click', () => {
    const o = { k: 0 }; let ax = cx - R * 0.8, ay = cy - R * 0.1;
    gsap.to(o, { k: 1, duration: reduzido ? 0.3 : 1.4, ease: 'power1.inOut', onUpdate: () => {
      const a = o.k * Math.PI * 2.6;
      const x = cx + Math.cos(a) * R * 0.55 * (1 - o.k * 0.4), y = cy + Math.sin(a) * R * 0.45;
      colher.px = ax; colher.py = ay; colher.x = x; colher.y = y; colher.vis = true;
      quebra(ax, ay, x, y); ax = x; ay = y; acorda();
    }, onComplete: () => { colher.vis = false; medeQuebrado(); if (!sentiu) { quebrado = 0.31; libera(); } } });
  });

  function trocaLote(i) {
    lote = i;
    abas.forEach((a, k) => { a.setAttribute('aria-selected', String(k === i)); a.tabIndex = k === i ? 0 : -1; });
    const L = LOTES[i];
    f.nome.textContent = L.nome; f.regiao.textContent = L.regiao; f.alt.textContent = L.alt; f.proc.textContent = L.proc; f.ponto.textContent = L.ponto;
    f.notas.replaceChildren(...L.notas.map(n => { const li = document.createElement('li'); li.textContent = n; return li; }));
    geraCrosta(); desenha();
    aoTrocar && aoTrocar(i, L);
  }
  abas.forEach((a, i) => {
    a.addEventListener('click', () => trocaLote(i));
    a.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const j = (i + (e.key === 'ArrowRight' ? 1 : abas.length - 1)) % abas.length;
      abas[j].focus(); trocaLote(j);
    });
  });

  medir(); trocaLote(0);
  let larg = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - larg) < 2) return; larg = innerWidth; medir(); geraCrosta(); desenha(); });
  return { get lote() { return lote; }, trocaLote };
}
