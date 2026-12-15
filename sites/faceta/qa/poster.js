// Gera img/poster-desktop.webp e poster-mobile.webp a partir da própria cena 3D (?poster=1). node qa/poster.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { let f = path.join(raiz, q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [nome, w, h, dpr] of [['desktop', 1920, 1080, 1], ['mobile', 430, 932, 2]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    await p.goto(`http://localhost:${srv.address().port}/?poster=1`);
    await p.waitForFunction(() => window.__faceta && window.__faceta.api());
    await p.waitForTimeout(4000);
    await p.screenshot({ path: path.join(raiz, `img/poster-${nome}.png`) });
    await p.close();
  }
  await b.close(); srv.close();
});
