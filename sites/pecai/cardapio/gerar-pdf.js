// Gera os PDFs do cardápio impresso a partir de dados/cardapio.json.
// Uso (nesta pasta):  node gerar-pdf.js
// Saída: acai-por-todos-os-cantos-A4(-sangria-3mm).pdf (página avulsa) e cardapio-pecai-A4.pdf (pra ver e mandar) e cardapio-pecai-A4-sangria-3mm.pdf (pra gráfica: 216 x 303 mm).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = __dirname;
const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${srv.address().port}/cardapio.html`;
  const b = await chromium.launch();
  for (const [saida, sangria, so, margem] of [['cardapio-pecai-A4.pdf', false], ['cardapio-pecai-A4-sangria-3mm.pdf', true], ['cardapio-pecai-A4-com-margem.pdf', false, false, true], ['acai-por-todos-os-cantos-A4.pdf', false, true], ['acai-por-todos-os-cantos-A4-sangria-3mm.pdf', true, true], ['acai-por-todos-os-cantos-A4-com-margem.pdf', false, true, true]]) {
    const p = await b.newPage();
    const avisos = [];
    p.on('console', m => { if (['error', 'warning'].includes(m.type())) avisos.push(m.text()); });
    await p.goto(url + '?' + (sangria ? 'sangria&' : '') + (so ? 'so-cantos&' : '') + (margem ? 'margem' : ''), { waitUntil: 'networkidle' });
    await p.waitForFunction(() => document.body.dataset.pronto === '1', null, { timeout: 30000 });
    if (sangria) await p.addStyleTag({ content: '@page{size:216mm 303mm;margin:0}' });
    await p.emulateMedia({ media: 'print' });
    await p.pdf({ path: path.join(raiz, saida), preferCSSPageSize: true, printBackground: true });
    const kb = Math.round(fs.statSync(path.join(raiz, saida)).size / 1024);
    console.log(saida, kb + ' KB', avisos.length ? 'AVISOS: ' + avisos.join(' | ') : '');
    await p.close();
  }
  await b.close(); srv.close();
})();
