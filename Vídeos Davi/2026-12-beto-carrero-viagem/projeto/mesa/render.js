// Uso: node render.js <saida> <quadro_ini> <quadro_fim>   |   node render.js <saida> t:55.4,57.0
// Cada quadro sai em até 3 subquadros (t - 1/120, t, t + 1/120) nas partes rápidas: o filme.py tira a média (borrão de movimento).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const http = require('http');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.exr': 'application/octet-stream' };
const raiz = __dirname;
const srv = http.createServer((q, r) => {
  const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
srv.listen(0, '127.0.0.1', async () => {
  const [, , out, a, b] = process.argv; fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERRO', e.message)); p.on('console', m => console.log('console', m.text()));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await p.waitForFunction(() => window.pronto || window.erro, null, { timeout: 300000 });
  const erro = await p.evaluate(() => window.erro); if (erro) { console.log('ERRO', erro); process.exit(1); }
  let lista = [];
  if (a.startsWith('t:')) lista = a.slice(2).split(',').map(v => [`t${(+v).toFixed(2).padStart(6, '0')}`, +v, false]);
  else for (let k = +a; k < +b; k++) lista.push([String(k).padStart(5, '0'), k / 30, true]);
  const t0 = Date.now();
  for (const [nome, t, subs] of lista) {
    const rap = subs && await p.evaluate(t => window.rapido(t), t);
    const offs = rap ? [[0, -1 / 120], [1, 0], [2, 1 / 120]] : [[1, 0]];
    for (const [k, dt] of offs) {
      await p.evaluate(([t, k]) => window.render(t, k), [t + dt, k]);
      await p.screenshot({ path: `${out}/${nome}${subs ? '_' + k : ''}.jpg`, type: 'jpeg', quality: 94 });
    }
  }
  console.log(lista.length, 'quadros em', ((Date.now() - t0) / 1000).toFixed(1), 's');
  await br.close(); srv.close();
});
