// Uso: node render.js <saida> <quadro_ini> <quadro_fim>   (30 q/s)   |   node render.js <saida> t:1.5,4.2   |   node render.js <saida> json:lista.json
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const http = require('http');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf' };
const raiz = __dirname;
const srv = http.createServer((q, r) => {
  const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
srv.listen(0, '127.0.0.1', async () => {
  const [, , out, a, b] = process.argv; fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERRO', e.message)); p.on('console', m => console.log('console', m.text()));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await p.waitForFunction(() => window.pronto || window.erro, null, { timeout: 120000 });
  const erro = await p.evaluate(() => window.erro); if (erro) { console.log('ERRO', erro); process.exit(1); }
  let lista = [];
  if (a.startsWith('t:')) lista = a.slice(2).split(',').map(v => [`t${(+v).toFixed(2).padStart(6, '0')}`, +v]);
  else if (a.startsWith('json:')) lista = JSON.parse(fs.readFileSync(a.slice(5), 'utf8'));   // [[nome, tempo da abertura], ...]
  else for (let k = +a; k < +b; k++) lista.push([String(k).padStart(5, '0'), k / 30]);
  const t0 = Date.now();
  for (const [nome, t] of lista) {
    await p.evaluate(t => window.render(t), t);
    await p.screenshot({ path: `${out}/${nome}.jpg`, type: 'jpeg', quality: 95 });
  }
  console.log(lista.length, 'quadros em', ((Date.now() - t0) / 1000).toFixed(1), 's');
  await br.close(); srv.close();
});
