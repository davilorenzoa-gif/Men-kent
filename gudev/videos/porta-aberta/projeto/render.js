// Render do filme quadro a quadro.
// node render.js stills 2.5,9,14            → stills/<W>x<H>/s<t>.jpg
// node render.js seq <i0> <i1> <fps>        → fr<W>x<H>/<i>.jpg  (quadro i = tempo i/fps)
// node render.js events                    → events.json (tempos que o som usa)
// W/H por variável: W=1920 H=1080 node render.js ...
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = __dirname, W = +(process.env.W || 1920), H = +(process.env.H || 1080);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.exr': 'application/octet-stream', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.css': 'text/css' };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
});
const [, , mode, a, b, fps] = process.argv;
(async () => {
  await new Promise(res => srv.listen(0, '127.0.0.1', res));
  const port = srv.address().port;
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-driver-bug-workarounds'] });
  const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  pg.on('console', m => { if (['error', 'warning','log'].includes(m.type()) && !m.text().includes('GL Driver')) console.log(m.type().toUpperCase(), m.text().slice(0, 300)); });
  pg.on('pageerror', e => console.log('PAGEERR', e.message));
  await pg.goto(`http://127.0.0.1:${port}/film.html?w=${W}&h=${H}&${process.env.QS||''}`);
  await pg.evaluate(() => window.ready);
  if (process.env.PRE) await pg.evaluate(process.env.PRE);   // depuração: JS antes de renderizar
  const tag = `${W}x${H}`;
  // Com a CPU cheia, o print às vezes sai antes do navegador terminar de compor a tela (blocos pretos).
  // A página é estática depois do seek(): tira prints até dois seguidos saírem idênticos.
  async function shot(f) {
    let prev = null;
    for (let k = 0; k < 8; k++) {
      await pg.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const buf = await pg.screenshot({ type: 'jpeg', quality: 95 });
      if (prev && buf.equals(prev)) { fs.writeFileSync(f, buf); return; }
      prev = buf;
    }
    console.log('AVISO quadro instável', f); fs.writeFileSync(f, prev);
  }
  if (mode === 'events') {
    fs.writeFileSync('events.json', JSON.stringify(await pg.evaluate(() => window.EVENTS), null, 1)); console.log('events.json');
  } else if (mode === 'eval') {
    console.log(JSON.stringify(await pg.evaluate(a), null, 0));
  } else if (mode === 'campath') {
    // confere o trajeto da câmera: altura mínima e velocidade máxima
    const r = await pg.evaluate(() => { const o = []; for (let t = 0; t < 55.5; t += .01) { const c = camAt(t), A = v => Array.isArray(v) ? v : [v.x, v.y, v.z]; o.push([+t.toFixed(2), ...A(c.p).map(v => +v.toFixed(3)), ...A(c.q).map(v => +v.toFixed(2))]); } return o; });
    fs.writeFileSync('campath.json', JSON.stringify(r));   // o som usa: vento acompanha a velocidade da câmera
    console.log('baixo:', JSON.stringify(r.filter(x => x[2] < 2.0).filter((_, i) => i % 15 == 0)));
    let mx = 0, at = 0; for (let i = 1; i < r.length; i++) { const d = Math.hypot(r[i][1] - r[i - 1][1], r[i][2] - r[i - 1][2], r[i][3] - r[i - 1][3]) / .01; if (d > mx) { mx = d; at = r[i][0]; } }
    console.log('vel. máx', mx.toFixed(1), 'cm/s em', at);
  } else if (mode === 'stills') {
    const dir = process.env.STILLS || `stills/${tag}`; fs.mkdirSync(dir, { recursive: true });
    for (const t of a.split(',')) {
      const t0 = Date.now(); await pg.evaluate(t => seek(t), +t);
      await shot(`${dir}/s${(+t).toFixed(2)}.jpg`);
      console.log(t, (Date.now() - t0) + 'ms');
    }
  } else {
    const F = +fps, out = process.env.OUT || `fr${tag}`; fs.mkdirSync(out, { recursive: true });
    const t00 = Date.now(); let n = 0;
    for (let i = +a; i < +b; i++) {
      const f = `${out}/${String(i).padStart(5, '0')}.jpg`;
      if (fs.existsSync(f) && fs.statSync(f).size > 1000) continue;
      await pg.evaluate(t => seek(t), i / F);
      await shot(f); n++;
      if (n % 50 === 0) console.log(`${a}-${b}: ${i} (${((Date.now() - t00) / n / 1000).toFixed(2)} s/quadro)`);
    }
  }
  await br.close(); srv.close();
})();
