// Grava o PRENSA rolando como se fosse uma mão no mouse, no tempo da música (30 q/s, relógio da página controlado).
// node gravar-site.js <saida_dir>  → 000.jpg … 449.jpg (1920×1080)
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, DT = 1000 / FPS, DUR = 15, N = DUR * FPS;
const SITE = 'file://' + __dirname + '/../../../../sites/prensa/index.html';

// rolagem total desejada (px) ao longo do tempo: começa leve na intro calma (0,6 s), acelera no drop (3,0 s), presa na garrafa até ~8,4 s, atravessa pros sabores, "como é feito" no fim
const C = [[0.6, 0], [3.0, 380], [8.4, 3800], [9.0, 4900], [12.4, 8300], [13.0, 8900], [15.2, 10900]];
const lin = t => { if (t <= C[0][0]) return 0; for (let i = 0; i < C.length - 1; i++) if (t < C[i + 1][0]) { const [a, pa] = C[i], [b, pb] = C[i + 1]; return pa + (pb - pa) * (t - a) / (b - a); } return C[C.length - 1][1]; };
// a mão dá um "puxão" na roda a cada 2 batidas (0,606 s): cada puxão anda o que a curva pede, com inércia
const TAU = .16, PASSO = .606, flicks = [];
for (let t = 0.6; t < DUR; t += PASSO) flicks.push([t, lin(t + PASSO) - lin(t)]);
const posY = t => flicks.reduce((s, [ti, a]) => s + (t > ti ? a * (1 - Math.exp(-(t - ti) / TAU)) : 0), 0);

const ENCHE = [0, .5], RELOGIO = 0;   // a palavra enche de suco; depois o relógio da página anda (prensa e sobe)
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

async function anima(pg, dt) {
  await pg.evaluate(dt => {
    for (const a of document.getAnimations()) {
      if (!a.__m) { a.__m = 1; a.pause(); }
      a.currentTime = (a.currentTime == null ? 0 : a.currentTime) + dt;
    }
  }, dt);
}

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  const pg = await c.newPage();
  await pg.clock.install();
  await pg.goto(SITE, { waitUntil: 'load', timeout: 60000 });
  await pg.addStyleTag({ content: 'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}' });
  await pg.waitForTimeout(1500);                      // quadros carregam (tempo real); o relógio da página segue parado
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    if (t < RELOGIO) {
      const p = Math.round(eio(Math.min(1, (t - ENCHE[0]) / (ENCHE[1] - ENCHE[0]))) * 100);
      await pg.evaluate(p => { const a = document.querySelector('#abre'); if (!a) return; a.querySelector('.cheio').style.setProperty('--p', p + '%'); document.querySelector('#abreN').textContent = p; }, p);
      await anima(pg, DT);
    } else {
      await pg.evaluate(y => window.scrollTo(0, Math.round(y)), posY(t));
      await pg.clock.runFor(DT);
      await anima(pg, DT);
    }
    await pg.screenshot({ path: `${OUT}/${String(i).padStart(3, '0')}.jpg`, quality: 92, type: 'jpeg' });
    if (i % 60 === 0) console.log('quadro', i, 'y', Math.round(posY(t)));
  }
  await b.close();
})();
