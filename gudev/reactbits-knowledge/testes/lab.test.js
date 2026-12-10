const { chromium, devices } = require('playwright');
const fs = require('fs');
const url = 'file://' + require('path').resolve(__dirname, '../examples/lab/lab-arquivo-unico.html');
const ok = (n, c, info = '') => console.log((c ? 'PASSA ' : 'FALHA ') + n + (info ? '  [' + info + ']' : ''));
const contaRaf = () => { window.__raf = 0; const o = requestAnimationFrame; window.requestAnimationFrame = f => { window.__raf++; return o(f); }; };
(async () => {
  const b = await chromium.launch();
  let ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); let p = await ctx.newPage();
  await p.addInitScript(contaRaf);
  const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && erros.push(m.text()));
  const t0 = Date.now(); await p.goto(url); 
  const nav = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const fcp = performance.getEntriesByName('first-contentful-paint')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), fcp: fcp && Math.round(fcp.startTime) }; });
  ok('Carregamento local', nav.dcl < 1500, JSON.stringify(nav));
  await p.waitForTimeout(3000);
  // quadros por segundo de rAF parado no topo (véu anima = esperado ~60)
  let a = await p.evaluate(() => __raf); await p.waitForTimeout(1000); let topo = await p.evaluate(() => __raf) - a;
  ok('Topo parado: só o véu anima', topo <= 130, topo + ' chamadas de rAF/s');
  // rola até a tabela (véu fora da tela, nenhum efeito contínuo visível)
  await p.evaluate(() => document.getElementById('componentes').scrollIntoView()); await p.waitForTimeout(400); await p.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerleave'))); await p.waitForTimeout(2500);
  a = await p.evaluate(() => __raf); await p.waitForTimeout(1000); const parado = await p.evaluate(() => __raf) - a;
  ok('Laços dormem com nada animando na tela (mouse fora da página)', parado <= 5, parado + ' chamadas de rAF/s');
  // aba escondida
  await p.goto(url); await p.waitForTimeout(1500);
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(500); a = await p.evaluate(() => __raf); await p.waitForTimeout(1000); const escondida = await p.evaluate(() => __raf) - a;
  ok('Aba escondida para de desenhar', escondida <= 3, escondida + ' chamadas de rAF/s');
  // tarefas longas e quadros durante rolagem rápida
  await p.goto(url); await p.waitForTimeout(1500);
  await p.evaluate(() => { window.__lt = []; new PerformanceObserver(l => l.getEntries().forEach(e => __lt.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: false }); window.__q = []; let l = performance.now(); const f = n => { __q.push(n - l); l = n; if (__q.length < 400) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  for (let i = 0; i < 60; i++) { await p.mouse.wheel(0, 140); await p.waitForTimeout(16); }
  await p.waitForTimeout(1500);
  const perf = await p.evaluate(() => { const q = __q.slice(5).sort((x, y) => x - y); return { tarefasLongas: __lt, mediana: q[q.length >> 1].toFixed(1), p95: q[Math.floor(q.length * .95)].toFixed(1) }; });
  ok('Rolagem sem tarefa longa (>50 ms)', perf.tarefasLongas.length === 0, JSON.stringify(perf) + ' (Chromium sem GPU: WebGL por software)');
  // memória e ouvintes depois de muito uso
  const heap = await p.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null);
  ok('Memória JS', heap < 30, heap + ' MB');
  // todos os interruptores do painel
  await p.click('.painel-botao'); await p.waitForTimeout(500);
  const n = await p.locator('#lista .chave').count();
  for (let i = 1; i < n; i++) await p.locator('#lista .chave').nth(i).click();
  const desl = await p.evaluate(() => [...document.documentElement.classList].filter(c => c.startsWith('gd-off-')).length);
  ok('Painel desliga os 14 efeitos', desl === n - 1, desl + ' de ' + (n - 1));
  await p.keyboard.press('Escape');
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800);
  a = await p.evaluate(() => __raf); await p.waitForTimeout(1000); const tudoOff = await p.evaluate(() => __raf) - a;
  ok('Tudo desligado: nenhum laço rodando', tudoOff <= 5, tudoOff + ' rAF/s');
  await p.click('.painel-botao'); for (let i = 1; i < n; i++) await p.locator('#lista .chave').nth(i).click(); await p.keyboard.press('Escape');
  ok('Religa tudo', await p.evaluate(() => ![...document.documentElement.classList].some(c => c.startsWith('gd-off-'))));
  // links
  const links = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')));
  const internos = links.filter(h => h.startsWith('#')); const faltando = await p.evaluate(ids => ids.filter(h => h.length > 1 && !document.querySelector(h)), internos);
  const wa = links.filter(h => h.startsWith('https://wa.me/'));
  ok('Links internos existem', faltando.length === 0, internos.length + ' âncoras');
  ok('WhatsApp aponta pro número da GuDev', wa.length === 2 && wa.every(h => h.startsWith('https://wa.me/5511964650141?text=')), wa.length + ' links');
  // acessibilidade
  await p.addScriptTag({ content: fs.readFileSync(process.env.AXE || (__dirname + '/package/axe.min.js'), 'utf8') });
  const ax = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map(v => v.id + '×' + v.nodes.length));
  ok('Acessibilidade (axe, WCAG A/AA)', ax.length === 0, ax.join(', ') || 'nenhuma violação');
  // teclado: ordem de tab chega em todos os controles
  await p.goto(url); await p.waitForTimeout(800);
  const visitados = new Set(); for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); visitados.add(await p.evaluate(() => document.activeElement.id || document.activeElement.className || document.activeElement.tagName)); }
  ok('Teclado alcança cartões, segurar, adicionar e chave', ['segurar', 'adicionar', 'chaveReduz'].every(id => visitados.has(id)) && [...visitados].some(v => /cartao/.test(v)), [...visitados].slice(0, 12).join(' · ') + '…');
  ok('Sem erro de console no desktop', erros.length === 0, erros.join(' | '));
  await ctx.close();

  // ---------- celulares ----------
  for (const nome of ['iPhone 13', 'Pixel 7', 'iPhone SE', 'Galaxy S9+']) {
    ctx = await b.newContext({ ...devices[nome] }); p = await ctx.newPage();
    const e = []; p.on('pageerror', x => e.push(x.message));
    await p.goto(url); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => ({ lado: document.documentElement.scrollWidth - innerWidth, mira: !!document.querySelector('.gd-mira'), h1: document.querySelector('.hero h1').getBoundingClientRect().right <= innerWidth + 1,
      pequenos: [...document.querySelectorAll('button:not(.item .chave):not(.fechar), a.btn, .cta-mini')].filter(x => { const r = x.getBoundingClientRect(); if (!r.width || r.height >= 44) return false;
        /* área de toque real: o que o dedo acerta 22 px acima e abaixo do centro (só pra quem está visível na tela) */
        if (r.top < 30 || r.bottom > innerHeight - 30) { x.scrollIntoView({ block: 'center', behavior: 'instant' }); }
        const q = x.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2;
        const acerta = dy => { const e = document.elementFromPoint(cx, cy + dy); return e && (e === x || x.contains(e)); };
        return !(acerta(-21) && acerta(21)); }).map(x => x.className + ':' + Math.round(x.getBoundingClientRect().height)) }));
    // toque nos controles
    await p.locator('#adicionar').scrollIntoViewIfNeeded(); await p.tap('#adicionar'); await p.tap('#adicionar');
    const qtd = await p.textContent('#qtd');
    await p.tap('#chaveReduz'); const red = await p.evaluate(() => document.documentElement.classList.contains('gd-reduce')); await p.tap('#chaveReduz');
    await p.tap('.painel-botao'); await p.waitForTimeout(500); const ab = await p.evaluate(() => document.getElementById('painel').classList.contains('aberto'));
    const painelPeq = await p.evaluate(() => [...document.querySelectorAll('.item .chave, .painel .fechar')].filter(x => { x.scrollIntoView({ block: 'center', behavior: 'instant' }); const q = x.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2;
      const acerta = dy => { const e = document.elementFromPoint(cx, cy + dy); return e && (e === x || x.contains(e)); }; return !(acerta(-21) && acerta(21)); }).map(x => x.className));
    r.pequenos.push(...painelPeq.map(c => 'painel:' + c));
    await p.tap('.painel .fechar'); await p.waitForTimeout(400);
    ok(nome + ': sem rolagem lateral, sem mira, toques ok', r.lado === 0 && !r.mira && r.h1 && qtd === '2' && red && ab && !e.length, 'lado=' + r.lado + ' qtd=' + qtd + ' painel=' + ab + (e.length ? ' erros=' + e.join('|') : ''));
    ok(nome + ': área de toque ≥ 44 px (página + painel)', r.pequenos.length === 0, r.pequenos.join(', ') || 'todos ≥ 44');
    await p.screenshot({ path: require('os').tmpdir() + '/cel-' + nome.replace(/\W/g, '') + '.png' });
    await ctx.close();
  }
  await b.close();
})();
