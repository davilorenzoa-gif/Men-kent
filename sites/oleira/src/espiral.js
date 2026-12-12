// Rodapé: peças girando numa espiral de 3 voltas que passa atrás da palavra gigante.
// Recriado do zero a partir dos NÚMEROS do prompt grátis "Pottery Spiral" (MotionSites):
// raio 470·s, centro 50%/44%, 34 peças de 70·s px, deriva 1%/s, 0,0043% por px de rolagem,
// suavização de 110 ms, entrada de fora pra dentro em 1,1 s + 0,85 s. Aqui a página continua rolando
// (não sequestra a roda): a rolagem só empurra a espiral.
const TILES = 34, DERIVA = 0.001, EMPURRA = 0.0043, SUAVE = 110, ATRASO = 1100, ENTRA = 850;

export function montaEspiral(rodape, { encaixaPalavra, fotos }) {
  const orbita = rodape.querySelector('#orbita');
  const palavra = rodape.querySelector('#palavraRodape');
  const rotulo = rodape.querySelector('#rotuloRodape');
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiles = [];
  for (let i = 0; i < TILES; i++) { const t = document.createElement('div'); t.className = 'tile'; orbita.appendChild(t); tiles.push(t); }
  let base = 0, empurro = 0, t0 = 0, visivel = false, iniciou = false, ult = 0, yAnt = scrollY;

  function caminho() {
    const w = rodape.clientWidth, h = rodape.clientHeight, tel = w < 820 && h > w;
    const s = Math.max(0.42, Math.min(w / 1440, h / 900));
    const rx = tel ? w * 0.62 : 470 * s, ry = rx;
    const cx = w * 0.5, cy = h * (tel ? 0.42 : 0.44);
    const lado = tel ? Math.round(Math.min(w * 0.115, 60)) : Math.round(70 * s);
    const A = 6 * Math.PI, P = t => { const a = A * t, f = 1 - 0.95 * t; return [cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]; };
    const D = t => { const a = A * t, f = 1 - 0.95 * t; return [rx * (-Math.sin(a) * A * f + Math.cos(a) * -0.95), ry * (Math.cos(a) * A * f + Math.sin(a) * -0.95)]; };
    const seg = 48, hh = 1 / seg; let d = `M${P(0).map(v => v.toFixed(2)).join(' ')}`;
    for (let i = 0; i < seg; i++) {
      const a = i * hh, b = a + hh, pa = P(a), pb = P(b), da = D(a), db = D(b);
      d += ` C${(pa[0] + da[0] * hh / 3).toFixed(2)} ${(pa[1] + da[1] * hh / 3).toFixed(2)} ${(pb[0] - db[0] * hh / 3).toFixed(2)} ${(pb[1] - db[1] * hh / 3).toFixed(2)} ${pb[0].toFixed(2)} ${pb[1].toFixed(2)}`;
    }
    tiles.forEach(t => { t.style.offsetPath = `path("${d}")`; t.style.width = t.style.height = lado + 'px'; });
    encaixaPalavra(palavra, 0.5, rotulo);
  }
  function pinta(agora) {
    const intro = agora - t0;
    tiles.forEach((t, i) => {
      const d = (((base + i * 100 / TILES) % 100) + 100) % 100;
      let op = Math.min(1, d / 10, (100 - d) / 10), dist = d, esc = 1;
      if (!reduzido && intro < ATRASO + ENTRA) {
        const k = Math.min(1, Math.max(0, (intro - d / 100 * ATRASO) / ENTRA)), e = Math.sin(k * Math.PI / 2);
        dist = Math.max(0, d - 2.4 * (1 - e)); op *= e; esc = 0.85 + 0.15 * e;
      }
      t.style.offsetDistance = dist.toFixed(3) + '%';
      t.style.opacity = op.toFixed(3);
      t.style.scale = esc.toFixed(3);
      t.style.zIndex = 1 + Math.floor(d / 10);
    });
  }
  function laco(agora) {
    if (!visivel) return;
    const dt = Math.min(40, agora - (ult || agora)); ult = agora;
    if (!reduzido) {
      base += DERIVA * dt;
      const passo = empurro * (1 - Math.exp(-dt / SUAVE)); base += passo; empurro -= passo;
      if (Math.abs(empurro) < 1e-4) empurro = 0;
    }
    pinta(agora);
    requestAnimationFrame(laco);
  }
  addEventListener('scroll', () => { const dy = scrollY - yAnt; yAnt = scrollY; if (visivel) empurro += Math.max(-400, Math.min(400, dy)) * EMPURRA * 1.6; }, { passive: true });
  addEventListener('resize', caminho);
  new IntersectionObserver(async ([e]) => {
    visivel = e.isIntersecting;
    if (visivel && !iniciou) {
      iniciou = true;
      const lista = await fotos();
      tiles.forEach((t, i) => { if (lista.length) t.style.backgroundImage = `url(${lista[(i * 3) % lista.length]})`; });
      caminho(); t0 = performance.now();
    }
    if (visivel) { ult = 0; requestAnimationFrame(laco); }
  }, { rootMargin: '600px 0px' }).observe(rodape);
  document.fonts.ready.then(caminho);
}
