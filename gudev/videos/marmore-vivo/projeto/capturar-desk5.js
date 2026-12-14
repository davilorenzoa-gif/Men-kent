// grava a versão de computador (1440x1080, 4:3) de cada site pras TVs, 12 q/s
// Uso: rodar na pasta do projeto com o servidor dos sites em localhost:8770 (python3 -m http.server na pasta sites/). Saída em desk/<site>/NNN.jpg (fora do repo).
const { chromium } = require('playwright'); const fs = require('fs');
const FPS = 12, DT = 1000 / FPS, DUR = 4.2, eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const L = { '911-edicoes': [0, 2200, 9000], fornalha: [0, 2600], curva: [0, 2600], oleira: [0, 2600], 'atelier-nor': [0, 2600], sola: [0, 0], katraka: [0, 2600], 'andrade-ferro-e-aco': [0, 2600], pecai: [0, 2600], 'king-lanches': [0, 2600], vereda: [0, 2600], tribunal: [0, 2600] };
async function advance(pg) { await pg.clock.runFor(DT); await pg.evaluate(dt => { for (const a of document.getAnimations()) { if (!a.__m) { a.__m = 1; a.pause(); } a.currentTime = (a.currentTime || 0) + dt; } }, DT); }
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(L);
  for (const name of only) {
    const [y0, y1, warm] = L[name]; const dir = 'desk/' + name; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const c = await b.newContext({ viewport: { width: 1440, height: 1080 } }); const pg = await c.newPage();
    pg.on('pageerror', e => console.log(name, 'PE', e.message.slice(0, 120))); await pg.route(/lenis/, r => r.abort()); await pg.clock.install();
    try { await pg.goto('http://localhost:8770/' + name + '/index.html', { waitUntil: 'load', timeout: 90000 }); } catch (e) { console.log(name, 'load', e.message.slice(0, 80)); }
    await pg.addStyleTag({ content: 'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}' });
    const Hh = await pg.evaluate(() => document.documentElement.scrollHeight); const Y1 = Math.min(y1, Math.max(0, Hh - 1080));
    for (let y = 0; y < Math.min(Hh, Y1 + 2000); y += 500) { await pg.evaluate(y => scrollTo(0, y), y); await pg.clock.runFor(300); await pg.waitForTimeout(60); }
    await pg.evaluate(y => scrollTo(0, y), y0); await pg.clock.runFor(warm || 3000); await pg.waitForTimeout(1200);
    for (let k = 0; k < 12; k++) await advance(pg);
    const n = Math.ceil(DUR * FPS);
    for (let i = 0; i < n; i++) { await pg.evaluate(y => scrollTo(0, Math.round(y)), y0 + (Y1 - y0) * eio(i / (n - 1)));
      await advance(pg); await pg.screenshot({ path: `${dir}/${String(i).padStart(3, '0')}.jpg`, quality: 85, type: 'jpeg', scale: 'css' }); }
    console.log(name, n, Hh); await c.close();
  }
  await b.close();
})();
