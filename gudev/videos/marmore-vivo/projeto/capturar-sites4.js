// grava cada site no trecho que se mexe, quadro a quadro (30 q/s), relógio da página controlado
const { chromium } = require('playwright'); const fs = require('fs');
const FPS = 30, DT = 1000 / FPS, eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const SEQ = {
  s911: { page: '911-edicoes', dur: 3.4, y0: 0, y1: 2700, warm: 9000 },
  fornalha: { page: 'fornalha', dur: 2.5, y0: 1750, y1: 3800 },
  curva: { page: 'curva', dur: 2.5, y0: 700, y1: 4600 },
  oleira: { page: 'oleira', dur: 2.5, y0: 0, y1: 3000 },
  nor: { page: 'atelier-nor', dur: 2.5, y0: 2400, y1: 7600 },
  sola: { page: 'sola', dur: 2.5, y0: 0, y1: 0, taps: [[.55, 270, 604], [1.4, 324, 604]] },
};
async function advance(pg) {
  await pg.clock.runFor(DT);
  await pg.evaluate(dt => { for (const a of document.getAnimations()) { if (!a.__m) { a.__m = 1; a.pause(); } a.currentTime = (a.currentTime || 0) + dt; } }, DT);
}
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(SEQ);
  for (const name of only) {
    const S = SEQ[name]; const dir = 'sites/' + name; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const pg = await c.newPage(); pg.on('pageerror', e => console.log(name, 'PE', e.message.slice(0, 150)));
    await pg.route(/lenis/, r => r.abort());
    await pg.clock.install();
    await pg.goto('http://localhost:8770/' + S.page + '/index.html', { waitUntil: 'load', timeout: 90000 });
    await pg.addStyleTag({ content: 'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}' });
    const Hh = await pg.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Math.min(Hh, S.y1 + 3000); y += 500) { await pg.evaluate(y => scrollTo(0, y), y); await pg.clock.runFor(300); await pg.waitForTimeout(80); }
    await pg.evaluate(y => scrollTo(0, y), S.y0); await pg.clock.runFor(S.warm || 3000); await pg.waitForTimeout(1500);
    for (let k = 0; k < 30; k++) await advance(pg);
    const n = Math.ceil(S.dur * FPS), taps = (S.taps || []).slice();
    for (let i = 0; i < n; i++) {
      const t = i / FPS; await pg.evaluate(y => scrollTo(0, Math.round(y)), S.y0 + (S.y1 - S.y0) * eio(Math.min(1, t / S.dur)));
      while (taps.length && t >= taps[0][0]) { const [, x, y] = taps.shift(); await pg.touchscreen.tap(x, y); }
      await advance(pg);
      await pg.screenshot({ path: `${dir}/${String(i).padStart(3, '0')}.jpg`, quality: 88, type: 'jpeg' });
    }
    console.log(name, n); await c.close();
  }
  await b.close();
})();
