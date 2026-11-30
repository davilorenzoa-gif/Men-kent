// Uso: node render.js <pasta_saida> <ini_quadro> <fim_quadro>     (sequência, 25 qps)
//      node render.js <pasta_saida> t:3.5,12,40.2 [nofotos]       (quadros soltos para conferir)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const http = require('http');
// servidor local (WebGL não aceita textura vinda de file://)
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
function servir() {
  return new Promise(res => {
    const srv = http.createServer((q, r) => {
      const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0]));
      if (!f.startsWith(__dirname) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}
(async () => {
  const srv = await servir();
  const [, , out, a, b, extra] = process.argv; fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await br.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERRO', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
  const url = `http://127.0.0.1:${srv.address().port}/index.html` + ((extra || (b && !/^\d+$/.test(b) ? b : '')) === 'nofotos' ? '?nofotos=1' : '');
  await p.goto(url);
  await p.waitForFunction(() => window.pronto || window.erro, null, { timeout: 180000 });
  const erro = await p.evaluate(() => window.erro); if (erro) { console.log('ERRO', erro); process.exit(1); }
  let list;
  if (a.startsWith('t:')) list = a.slice(2).split(',').map((x, k) => [`t${(+x).toFixed(2).padStart(7, '0')}`, +x]);
  else { list = []; for (let k = +a; k < +b; k++) list.push([String(k).padStart(5, '0'), k / 25]); }
  const t0 = Date.now();
  for (const [name, t] of list) {
    await p.evaluate(t => window.render(t), t);
    await p.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  }
  console.log(list.length, 'quadros em', ((Date.now() - t0) / 1000).toFixed(1), 's');
  await br.close(); srv.close();
})();
