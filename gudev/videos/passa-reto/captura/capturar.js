// PASSA RETO? · grava os 3 sites FUNCIONANDO, no tempo do Reels (30 q/s), com o relógio da página controlado.
// Base: gudev/videos/cidade-invisivel/projeto/capturar-sites2.js (mesma técnica). Tela vertical 360×640 @3 = 1080×1920.
// node capturar.js [nome,...]  → quadros/<nome>/000.jpg … + meta.json; depois ./encode.sh faz os MP4 em film/assets/sites/
const { chromium } = require('playwright');
const fs = require('fs');
const R = __dirname + '/../../../../sites/';
const FPS = 30, DT = 1000 / FPS;
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

// passos em tempo do Reels: [t, posição 0..1 dentro da seção]; troca seca (degrau) ou com 0,4 s de rolagem
function passos(k, suave) {
  return (t, P) => {
    let p = k[0][1];
    for (let i = 0; i < k.length; i++) {
      const [tt, pp] = k[i];
      if (!suave) { if (t >= tt - .001) p = pp; continue; }
      if (t >= tt) { const a = i ? k[i - 1][1] : pp; p = a + (pp - a) * eio(Math.min(1, (t - tt) / .4)); }
    }
    return P.top + p * P.len;
  };
}

const SEQ = {
  // Katraka: o interruptor do farol do Fusca, um estágio por tempo forte (desligado → lanterna → baixo → alto)
  katraka: {
    page: 'katraka/index.html', t0: 3.5, dur: 4.5,
    async prep(pg) { return pg.evaluate(() => { const s = document.querySelector('#farol'); return { top: s.getBoundingClientRect().top + scrollY, len: s.offsetHeight - innerHeight }; }); },
    scroll: passos([[0, .04], [4.5, .26], [5.5, .50], [6.5, .80]], false),
  },
  // Andrade: do vergalhão à armação pronta, um passo por compasso (corte, dobra, armação, entrega)
  andrade: {
    page: 'andrade-ferro-e-aco/index.html', t0: 8.0, dur: 4.0,
    async prep(pg) { return pg.evaluate(() => { const s = document.querySelector('#processo'); return { top: s.getBoundingClientRect().top + scrollY, len: s.offsetHeight - innerHeight }; }); },
    scroll: passos([[0, .10], [8.9, .36], [9.9, .62], [10.9, .90]], true),
  },
  // Péçaí: monta o pedido, uma caixa no palete por tempo; depois a mensagem que vai pro WhatsApp
  pecai: {
    page: 'pecai/index.html', t0: 12.0, dur: 2.5,
    async prep(pg) { return pg.evaluate(() => { const r = document.querySelector('.total').getBoundingClientRect(); return { y: r.bottom + scrollY - innerHeight + 36 }; }); },
    scroll: (t, P) => P.y,
    taps: [[12.5, 'cupuacu-10'], [13.0, 'cupuacu-10'], [13.5, 'cupuacu-2'], [14.0, 'cupuacu-1']],
    next: 'pecai_msg',
  },
  pecai_msg: {
    t0: 14.5, dur: 1.5, cont: 1,
    async prep(pg) { return pg.evaluate(() => { const b = document.querySelector('#form .btn-pedir').getBoundingClientRect(); return { y: b.bottom + scrollY - innerHeight + 60 }; }); },
    scroll: (t, P) => P.y,
  },
  // topo de cada site (montagem rápida do fim): 1 s cada, parado na abertura
  katraka_topo: { page: 'katraka/index.html', t0: 0, dur: 1.0, async prep() { return {}; }, scroll: () => 0 },
  andrade_topo: { page: 'andrade-ferro-e-aco/index.html', t0: 0, dur: 1.0, async prep() { return {}; }, scroll: () => 0 },
  pecai_topo: { page: 'pecai/index.html', t0: 0, dur: 1.0, async prep() { return {}; }, scroll: () => 0 },
};

async function advance(pg) {
  await pg.clock.runFor(DT);
  await pg.evaluate(dt => {
    for (const a of document.getAnimations()) {
      if (!a.__m) { a.__m = 1; a.pause(); }
      a.currentTime = (a.currentTime == null ? 0 : a.currentTime) + dt;
    }
  }, DT);
}

async function grava(pg, name, S, vp) {
  const dir = __dirname + '/quadros/' + name; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const P = await S.prep(pg);
  await pg.evaluate(y => window.scrollTo(0, Math.round(y)), S.scroll(S.t0, P));
  for (let k = 0; k < 45; k++) await advance(pg);
  await pg.waitForTimeout(300);
  const n = Math.round(S.dur * FPS), taps = [], pend = (S.taps || []).slice();
  for (let i = 0; i < n; i++) {
    const t = S.t0 + i / FPS;
    await pg.evaluate(y => window.scrollTo(0, Math.round(y)), S.scroll(t, P));
    while (pend.length && t >= pend[0][0] - .001) {
      const [tt, k] = pend.shift();
      const r = await pg.evaluate(k => { const b = document.querySelector(`.mais[data-k="${k}"]`); const q = b.getBoundingClientRect(); b.click(); return { x: (q.left + q.width / 2) / innerWidth, y: (q.top + q.height / 2) / innerHeight }; }, k);
      taps.push({ t: tt, ...r });
    }
    await advance(pg);
    await pg.screenshot({ path: `${dir}/${String(i).padStart(3, '0')}.jpg`, quality: 92, type: 'jpeg' });
  }
  fs.writeFileSync(dir + '/meta.json', JSON.stringify({ t0: S.t0, fps: FPS, n, w: vp.width * 3, h: vp.height * 3, taps }, null, 1));
  console.log(name, n, 'quadros', taps.length ? taps.length + ' toques' : '');
}

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const only = process.argv[2] ? process.argv[2].split(',') : null;
  const vp = { width: 360, height: 640 };
  for (const [name, S] of Object.entries(SEQ)) {
    if (S.cont || (only && !only.includes(name))) continue;
    const c = await b.newContext({ viewport: vp, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' });
    const pg = await c.newPage();
    await pg.route(/lenis/, r => r.abort());
    // o GSAP da Péçaí vem do cdnjs (bloqueado aqui): serve a mesma versão do npm (o hash SRI confere)
    await pg.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/gsap\/3\.13\.0\/(\w+\.min\.js)/, (r) => {
      const f = r.request().url().match(/(\w+\.min\.js)$/)[1];
      r.fulfill({ path: __dirname + '/node_modules/gsap/dist/' + f, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } });
    });
    await pg.clock.install();
    await pg.goto('file://' + R + S.page, { waitUntil: 'load', timeout: 60000 });
    await pg.addStyleTag({ content: 'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}' });
    // carrega imagens preguiçosas e dispara as entradas: desce a página inteira e volta
    const Hh = await pg.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Hh; y += vp.height * .6) { await pg.evaluate(y => scrollTo(0, y), y); await pg.clock.runFor(400); await pg.waitForTimeout(100); }
    await pg.evaluate(() => scrollTo(0, 0)); await pg.clock.runFor(3000); await pg.waitForTimeout(800);
    await grava(pg, name, S, vp);
    if (S.next) await grava(pg, S.next, SEQ[S.next], vp);
    await c.close();
  }
  await b.close();
})();
