// Demonstração dos sites dentro das fichas: grava cada site FUNCIONANDO no celular, no relógio do filme (24 q/s),
// com o relógio da página controlado (page.clock segura timers/rAF; animações de CSS avançadas à mão).
// Cada toque/degrau cai num tempo da música. Base: gudev/videos/cidade-invisivel/projeto/capturar-sites2.js.
// node capturar-demos.js [pecai,katraka,andrade]  → assets/demo/<nome>/000.jpg … + meta.json
const { chromium } = require('playwright');
const fs = require('fs');
const R = __dirname + '/../../../../sites/';
const FPS = 24, DT = 1000 / FPS;
const O = 3.0, BP = .61233, B = n => O + .109 + BP * n, DB = k => B(1 + 4 * k);   // mesmos tempos do film.js
// trecho das demonstrações (film.js): um celular, três lojas, 2 compassos cada; grava de PRE antes a POS depois
const D1 = DB(12), D2 = DB(14), D3 = DB(16), LEN = 8 * BP, PRE = .5, POS = .4;
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const degraus = (t, st, P, ease = .35) => {   // rolagem que muda de degrau no tempo, com uma escorregada curta antes
  let p = st[0][1];
  for (let i = 1; i < st.length; i++) { const [tt, pp] = st[i], pa = st[i - 1][1]; if (t >= tt) p = pp; else if (t > tt - ease) { p = pa + (pp - pa) * eio((t - (tt - ease)) / ease); break; } else break; }
  return P.top + p * P.len;
};
const SEQ = {
  // Péçaí: monte o pedido, uma caixa no palete por tempo
  pecai: {
    page: 'pecai/index.html', t0: D1,
    // começa com o açaí de 10 L no alto (os toques aparecem na tela) e, depois do último toque, desce até o total
    async prep(pg) { return pg.evaluate(() => { const a = document.querySelector('.mais[data-k="acai-10"]').getBoundingClientRect(), r = document.querySelector('.total').getBoundingClientRect();
      return { top: a.top + scrollY - 44, len: (r.bottom + scrollY - innerHeight + 30) - (a.top + scrollY - 44) }; }); },
    scroll(t, P) { return degraus(t, [[0, 0], [D1 + 6 * BP, 1]], P, .55); },
    taps: [[D1 + 2 * BP, 'acai-10'], [D1 + 3 * BP, 'acai-10'], [D1 + 4 * BP, 'cupuacu-10'], [D1 + 5 * BP, 'acai-2']],
  },
  // Katraka: o interruptor do farol do Fusca (desligado → lanterna → farol baixo → farol alto), um estágio por tempo
  katraka: {
    page: 'katraka/index.html', t0: D2,
    async prep(pg) { return pg.evaluate(() => { const s = document.querySelector('#farol'); const top = s.getBoundingClientRect().top + scrollY; return { top, len: s.offsetHeight - innerHeight }; }); },
    scroll(t, P) { const a = D2; return degraus(t, [[0, .04], [a + 2 * BP, .26], [a + 3.5 * BP, .50], [a + 5 * BP, .80]], P, .001); },
  },
  // Andrade: do vergalhão à armação pronta (corte, dobra, armação), a rolagem chega em cada passo no tempo
  andrade: {
    page: 'andrade-ferro-e-aco/index.html', t0: D3,
    async prep(pg) { return pg.evaluate(() => { const s = document.querySelector('#processo'); const top = s.getBoundingClientRect().top + scrollY; return { top, len: s.offsetHeight - innerHeight }; }); },
    scroll(t, P) { const a = D3; return degraus(t, [[0, .06], [a + 2 * BP, .10], [a + 3 * BP, .36], [a + 4 * BP, .62], [a + 5 * BP, .90]], P); },
  },
};

async function advance(pg) {
  await pg.clock.runFor(DT);
  await pg.evaluate(dt => {
    for (const a of document.getAnimations()) {
      if (!a.__m) { a.__m = 1; a.pause(); }
      const ct = a.currentTime == null ? 0 : a.currentTime;
      a.currentTime = ct + dt;
    }
  }, DT);
}

async function grava(pg, name, S, vp) {
  const dir = __dirname + '/assets/demo/' + name; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const P = await S.prep(pg);
  const T0 = S.t0 - PRE;
  await pg.evaluate(y => window.scrollTo(0, Math.round(y)), S.scroll(T0, P));
  for (let k = 0; k < 45; k++) await advance(pg);
  await pg.waitForTimeout(300);
  const n = Math.ceil((PRE + LEN + POS) * FPS), taps = [], pend = (S.taps || []).slice();
  for (let i = 0; i < n; i++) {
    const t = T0 + i / FPS;
    await pg.evaluate(y => window.scrollTo(0, Math.round(y)), S.scroll(t, P));
    while (pend.length && t >= pend[0][0] - .001) {
      const [tt, k] = pend.shift();
      const r = await pg.evaluate(k => { const b = document.querySelector(`.mais[data-k="${k}"]`); const q = b.getBoundingClientRect(); b.click(); return { x: (q.left + q.width / 2) / innerWidth, y: (q.top + q.height / 2) / innerHeight }; }, k);
      taps.push({ t: tt, ...r });
    }
    await advance(pg);
    await pg.screenshot({ path: `${dir}/${String(i).padStart(3, '0')}.jpg`, quality: 86, type: 'jpeg' });
  }
  fs.writeFileSync(dir + '/meta.json', JSON.stringify({ t0: T0, fps: FPS, n, w: vp.width, h: vp.height, taps }, null, 1));
  console.log(name, n, 'quadros', taps.length ? taps.length + ' toques' : '');
}

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const only = process.argv[2] ? process.argv[2].split(',') : null;
  for (const [name, S] of Object.entries(SEQ)) {
    if (only && !only.includes(name)) continue;
    const vp = { width: 390, height: 844 };
    const c = await b.newContext({ viewport: vp, deviceScaleFactor: 1.25, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' });
    const pg = await c.newPage();
    await pg.route(/lenis/, r => r.abort());   // rolagem nativa: quem controla a rolagem é o roteiro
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
    for (let y = 0; y < Hh; y += vp.height * .6) { await pg.evaluate(y => scrollTo(0, y), y); await pg.clock.runFor(400); await pg.waitForTimeout(120); }
    await pg.evaluate(() => scrollTo(0, 0)); await pg.clock.runFor(3000); await pg.waitForTimeout(800);
    await grava(pg, name, S, vp);
    await c.close();
  }
  await b.close();
})();
