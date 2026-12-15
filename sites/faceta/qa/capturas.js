// QA visual da FACETA: node qa/capturas.js [largura] [altura] [prefixo]
// Sobe um servidor, aciona o 3D, rola até cada momento e tira print. Lista erros do console.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const W = +process.argv[2] || 1440, H = +process.argv[3] || 900, pre = process.argv[4] || 'd';
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: W < 860, isMobile: W < 860 });
  const erros = [];
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') erros.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', (e) => erros.push('pageerror: ' + e.message));
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(__dirname, `${pre}-${W}-00-poster.png`) });
  await p.mouse.move(W * 0.62, H * 0.4);
  await p.evaluate(() => window.dispatchEvent(new Event('scroll')));
  await p.waitForFunction(() => window.__faceta && window.__faceta.api(), null, { timeout: 30000 });
  await p.waitForTimeout(2500);
  const momentos = process.env.MOMENTOS ? process.env.MOMENTOS.split(',') : ['0', '1', '2', '2.35', '2.6', '2.85', '3.5', '4', '5.5', '6', '7', '8', '9', '10'];
  for (const m of momentos) {
    const y = await p.evaluate((m) => {
      const a = window.__faceta.ancoras(); const i = Math.floor(+m), f = +m - i;
      const ya = a[Math.min(i, a.length - 1)][0], yb = a[Math.min(i + 1, a.length - 1)][0];
      return ya + (yb - ya) * f;
    }, m);
    await p.evaluate((y) => window.scrollTo(0, y), y);
    await p.waitForTimeout(2200);
    await p.screenshot({ path: path.join(__dirname, `${pre}-${W}-${m.padStart(2, '0')}.png`) });
  }
  const info = await p.evaluate(() => ({ info: window.__faceta.info(), larguraDoc: document.documentElement.scrollWidth, altura: document.documentElement.scrollHeight }));
  console.log(JSON.stringify(info));
  console.log(erros.length ? erros.join('\n') : 'console limpo');
  await b.close(); srv.close();
});
