// Director's Cut 2.0: grava cada site FUNCIONANDO, no tempo do filme (30 q/s), com o relógio da página controlado.
// O relógio falso (page.clock) segura timers/rAF (GSAP, rolagem, canvas) e as animações de CSS são avançadas
// à mão, 1/30 s por quadro: as interações caem exatamente nos tempos da música.
// node capturar-sites2.js [nome,...]   → assets/sites2/<seq>/000.jpg … + meta.json (toques em coordenadas 0..1)
const { chromium } = require('playwright');
const fs = require('fs');
const R = __dirname + '/../../../../sites/';
const FPS = 30, DT = 1000 / FPS;
const B = n => 18.58 + .7026 * n;                     // tempo n da grade da música (s)
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

// cada sequência: página, celular?, escala, começo no filme, duração, preparo (rolagem inicial) e roteiro
const SEQ = {
  // Katraka: o interruptor do farol do Fusca (desligado → lanterna → farol baixo → farol alto), um estágio por tempo
  katraka: {
    page: 'katraka/index.html', mob: 1, dpr: 3, t0: 26.33, dur: 29.82 - 26.33,
    async prep(pg) { return pg.evaluate(() => { const s = document.querySelector('#farol'); const top = s.getBoundingClientRect().top + scrollY; return { top, len: s.offsetHeight - innerHeight }; }); },
    scroll(t, P) { // degraus: p = .04 (desligado), .26, .50, .80 — troca seca no tempo
      const st = [[0, .04], [B(13), .26], [B(14), .50], [B(15), .80]];
      let p = st[0][1]; for (const [tt, pp] of st) if (t >= tt - .001) p = pp;
      return P.top + p * P.len;
    },
  },
  katraka_hero: {
    page: 'katraka/index.html', mob: 1, dpr: 3, t0: 29.82, dur: 1.45,
    async prep() { return {}; }, scroll() { return 0; },
  },
  // Andrade: do vergalhão à armação pronta (corte, dobra, armação, entrega), a rolagem chega em cada passo no tempo
  andrade: {
    page: 'andrade-ferro-e-aco/index.html', mob: 0, dpr: 2, t0: 31.93, dur: 35.44 - 31.93,
    async prep(pg) { return pg.evaluate(() => { const s = document.querySelector('#processo'); const top = s.getBoundingClientRect().top + scrollY; return { top, len: s.offsetHeight - innerHeight }; }); },
    scroll(t, P) {
      const k = [[31.93, .06], [B(20), .10], [B(21), .36], [B(22), .62], [B(23), .90], [99, .90]];
      for (let i = 0; i < k.length - 1; i++) if (t < k[i + 1][0]) {
        const [a, pa] = k[i], [b, pb] = k[i + 1]; const u = eio(Math.min(1, Math.max(0, (t - (b - .5)) / .5)));
        return P.top + (pa + (pb - pa) * (t < b - .5 ? 0 : u)) * P.len;
      }
      return P.top + .9 * P.len;
    },
  },
  andrade_hero: {
    page: 'andrade-ferro-e-aco/index.html', mob: 0, dpr: 2, t0: 35.44, dur: 1.45,
    async prep() { return {}; }, scroll() { return 0; },
  },
  // Péçaí: monte o pedido, uma caixa no palete por tempo; depois a mensagem que vai pro WhatsApp
  pecai: {
    page: 'pecai/index.html', mob: 1, dpr: 3, t0: 37.55, dur: 41.06 - 37.55,
    async prep(pg) { return pg.evaluate(() => { const r = document.querySelector('.total').getBoundingClientRect(); return { y: r.bottom + scrollY - innerHeight + 36 }; }); },
    scroll(t, P) { return P.y; },
    taps: [[B(28), 'acai-10'], [B(29), 'acai-10'], [B(30), 'cupuacu-10'], [B(31), 'acai-2']],
    next: 'pecai_msg',
  },
  pecai_msg: {
    t0: 41.06, dur: 1.45, cont: 1, dpr: 3,
    async prep(pg) { return pg.evaluate(() => { const b = document.querySelector('#form .btn-pedir').getBoundingClientRect(); return { y: b.bottom + scrollY - innerHeight + 60 }; }); },
    scroll(t, P) { return P.y; },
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
  const dir = __dirname + '/assets/sites2/' + name; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const P = await S.prep(pg);
  // assenta no ponto de partida antes de gravar (a seção calcula o estado dela)
  await pg.evaluate(y => window.scrollTo(0, Math.round(y)), S.scroll(S.t0, P));
  for (let k = 0; k < 45; k++) await advance(pg);
  await pg.waitForTimeout(300);
  const n = Math.ceil(S.dur * FPS) + 2, taps = [];
  const pend = (S.taps || []).slice();
  for (let i = 0; i < n; i++) {
    const t = S.t0 + i / FPS;
    await pg.evaluate(y => window.scrollTo(0, Math.round(y)), S.scroll(t, P));
    while (pend.length && t >= pend[0][0] - .001) {
      const [tt, k] = pend.shift();
      const r = await pg.evaluate(k => { const b = document.querySelector(`.mais[data-k="${k}"]`); const q = b.getBoundingClientRect(); b.click(); return { x: (q.left + q.width / 2) / innerWidth, y: (q.top + q.height / 2) / innerHeight }; }, k);
      taps.push({ t: tt, ...r });
    }
    await advance(pg);
    await pg.screenshot({ path: `${dir}/${String(i).padStart(3, '0')}.jpg`, quality: 90, type: 'jpeg' });
  }
  fs.writeFileSync(dir + '/meta.json', JSON.stringify({ t0: S.t0, fps: FPS, n, w: vp.width * S.dpr, h: vp.height * S.dpr, taps }, null, 1));
  console.log(name, n, 'quadros', taps.length ? taps.length + ' toques' : '');
}

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const only = process.argv[2] ? process.argv[2].split(',') : null;
  for (const [name, S] of Object.entries(SEQ)) {
    if (S.cont || (only && !only.includes(name))) continue;
    const vp = S.mob ? { width: 390, height: 844 } : { width: 1440, height: 900 };
    const c = await b.newContext({ viewport: vp, deviceScaleFactor: S.dpr, isMobile: !!S.mob, hasTouch: !!S.mob, reducedMotion: 'no-preference' });
    const pg = await c.newPage();
    await pg.route(/lenis/, r => r.abort());
    // o GSAP da Péçaí vem do cdnjs (bloqueado aqui): serve a mesma versão do npm (o hash SRI confere)
    await pg.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/gsap\/3\.13\.0\/(\w+\.min\.js)/, (r) => {
      const f = r.request().url().match(/(\w+\.min\.js)$/)[1];
      r.fulfill({ path: __dirname + '/node_modules/gsap/dist/' + f, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } });
    });           // rolagem nativa: quem controla a rolagem é o roteiro
    await pg.clock.install();
    await pg.goto('file://' + R + S.page, { waitUntil: 'load', timeout: 60000 });
    await pg.addStyleTag({ content: 'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}' });
    // carrega imagens preguiçosas e dispara as entradas: desce a página inteira em tempo real e volta
    const Hh = await pg.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Hh; y += vp.height * .6) { await pg.evaluate(y => scrollTo(0, y), y); await pg.clock.runFor(400); await pg.waitForTimeout(120); }
    await pg.evaluate(() => scrollTo(0, 0)); await pg.clock.runFor(3000); await pg.waitForTimeout(800);
    await grava(pg, name, S, vp);
    if (S.next) await grava(pg, S.next, SEQ[S.next], vp);
    await c.close();
  }
  await b.close();
})();
