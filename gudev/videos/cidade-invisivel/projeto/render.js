// Render do filme quadro a quadro.
// node render.js stills 2.5,9,14            → stills/<W>x<H>/s<t>.jpg
// node render.js seq <i0> <i1> <fps>        → fr<W>x<H>/<i>.jpg  (quadro i = tempo i/fps)
// node render.js events                    → events.json (tempos que o som usa)
// W/H por variável: W=1920 H=1080 node render.js ...
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = __dirname, W = +(process.env.W || 1080), H = +(process.env.H || 1920);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.exr': 'application/octet-stream', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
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
  pg.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type().toUpperCase(), m.text().slice(0, 300)); });
  pg.on('pageerror', e => console.log('PAGEERR', e.message));
  await pg.goto(`http://127.0.0.1:${port}/${process.env.FILM||"film.html"}?w=${W}&h=${H}&lb=${process.env.LB||0}`);
  await pg.evaluate(() => window.ready);
  const tag = `${W}x${H}`;
  if (mode === 'events') {
    fs.writeFileSync('events.json', JSON.stringify(await pg.evaluate(() => window.EVENTS), null, 1)); console.log('events.json');
  } else if (mode === 'stills') {
    const dir = process.env.STILLS || `stills/${tag}`; fs.mkdirSync(dir, { recursive: true });
    for (const t of a.split(',')) {
      const t0 = Date.now(); await pg.evaluate(t => seek(t), +t);
      await pg.screenshot({ path: `${dir}/s${(+t).toFixed(2)}.jpg`, type: 'jpeg', quality: 88 });
      console.log(t, (Date.now() - t0) + 'ms');
    }
  } else {
    const F = +fps, out = process.env.OUT || `fr${tag}`; fs.mkdirSync(out, { recursive: true });
    const t00 = Date.now(); let n = 0;
    for (let i = +a; i < +b; i++) {
      const f = `${out}/${String(i).padStart(5, '0')}.jpg`;
      if (fs.existsSync(f) && fs.statSync(f).size > 1000) continue;
      await pg.evaluate(t => seek(t), i / F);
      await pg.screenshot({ path: f, type: 'jpeg', quality: 95 }); n++;
      if (n % 50 === 0) console.log(`${a}-${b}: ${i} (${((Date.now() - t00) / n / 1000).toFixed(2)} s/quadro)`);
    }
  }
  await br.close(); srv.close();
})();
