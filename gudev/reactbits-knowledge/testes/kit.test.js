const { chromium } = require('playwright');
const url = 'file://' + __dirname + '/harness.html';
const ok = (n, c, info = '') => console.log((c ? 'PASSA ' : 'FALHA ') + n + (info ? '  [' + info + ']' : ''));
(async () => {
  const b = await chromium.launch();
  // ---------- mouse ----------
  let p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && erros.push(m.text()));
  await p.goto(url); await p.waitForTimeout(900);
  const q = f => p.evaluate(f);
  ok('01 reveal (+ texto pro leitor de tela)', await q(() => document.getElementById('rev').classList.contains('is-in') && document.querySelectorAll('#rev .gd-c').length === 8 && document.querySelector('#rev > .gd-sr').textContent === 'Olá mundo'));
  ok('02 decrypt', await q(() => document.querySelector('#dec > span[aria-hidden]').textContent === 'TEXTO FINAL' && document.querySelector('#dec > .gd-sr').textContent === 'TEXTO FINAL'));
  const r1 = await q(() => document.querySelector('#rot .gd-rot-w:last-child').textContent); await p.waitForTimeout(600);
  const r2 = await q(() => document.querySelector('#rot .gd-rot-w:last-child').textContent);
  ok('03 rotate', r1 !== r2, r1 + ' → ' + r2);
  await p.waitForTimeout(400);
  ok('04 type', await q(() => document.querySelector('#typ span').textContent.length > 0), await q(() => document.querySelector('#typ span').textContent));
  const pr = await p.locator('#pre').boundingBox();
  await p.mouse.move(pr.x + 5, pr.y + pr.height / 2, { steps: 5 }); await p.waitForTimeout(500);
  const fv = await q(() => [...document.querySelectorAll('#pre .gd-c')].map(c => c.style.fontVariationSettings));
  ok('05 pressure', new Set(fv).size > 1, fv[0] + ' … ' + fv[fv.length - 1]);
  ok('07 counter', await q(() => [...document.querySelectorAll('#cnt .gd-odo-fita')].map(f => f.style.transform).join(',')) === 'translateY(-20%),translateY(-20%),translateY(-30%)');
  const mg = await p.locator('#mag').boundingBox();
  await p.mouse.move(mg.x + mg.width + 20, mg.y + mg.height / 2, { steps: 5 }); await p.waitForTimeout(400);
  ok('08 magnet (mouse)', await q(() => document.getElementById('mag').style.transform !== '' && !/translate3d\(0\.00px, 0\.00px/.test(document.getElementById('mag').style.transform)), await q(() => document.getElementById('mag').style.transform));
  await p.locator('#tilt').scrollIntoViewIfNeeded(); await p.waitForTimeout(200); const tl = await p.locator('#tilt').boundingBox();
  await p.mouse.move(tl.x + tl.width * 0.9, tl.y + 10, { steps: 5 }); await p.waitForTimeout(500);
  const tv = await q(() => { const s = document.getElementById('tilt').style; return [s.getPropertyValue('--rx'), s.getPropertyValue('--ry'), s.getPropertyValue('--luz')]; });
  ok('09 tilt + spotlight', parseFloat(tv[0]) !== 0 && parseFloat(tv[1]) !== 0 && parseFloat(tv[2]) > 0.5, tv.join(' '));
  ok('10 targetCursor (mouse)', await q(() => !!document.querySelector('.gd-mira') && document.documentElement.classList.contains('gd-tem-mira')));
  await p.locator('#spk').scrollIntoViewIfNeeded(); const sk = await p.locator('#spk').boundingBox(); await p.mouse.move(sk.x + 5, sk.y + 5); await p.mouse.down();
  const canv = await q(() => document.querySelectorAll('body > canvas:not(#veu)').length); await p.mouse.up(); await p.waitForTimeout(700);
  ok('11 clickSpark', canv === 1 && await q(() => document.querySelectorAll('body > canvas:not(#veu)').length) === 0, 'criou 1 canvas e removeu');
  const m1 = await q(() => document.querySelector('.gd-marquee-trilho').style.transform); await p.waitForTimeout(300);
  const m2 = await q(() => document.querySelector('.gd-marquee-trilho').style.transform);
  ok('12 marquee', m1 !== m2 && await q(() => document.querySelectorAll('.gd-marquee-trilho span[aria-hidden]').length) === 2, m2);
  await p.evaluate(() => { const h = document.getElementById('hold'); window.EV = []; ['pointerdown','pointerup','pointerleave','pointercancel','blur','lostpointercapture'].forEach(t => h.addEventListener(t, () => EV.push(t + '@' + Math.round(performance.now())))); });
  await p.locator('#hold').scrollIntoViewIfNeeded(); await p.waitForTimeout(200); const hb = await p.locator('#hold').boundingBox(); await p.mouse.move(hb.x + 5, hb.y + 5); await p.mouse.down(); await p.waitForTimeout(200); await p.mouse.up(); await p.waitForTimeout(300);
  const soltou = await q(() => document.getElementById('hold').classList.contains('is-done'));
  const hb2 = await p.locator('#hold').boundingBox(); const moveu = Math.round(Math.hypot(hb2.x - hb.x, hb2.y - hb.y));
  await p.mouse.move(hb2.x + 5, hb2.y + 5); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
  const fez = await q(() => document.getElementById('hold').classList.contains('is-done')); ok('14 hold (mouse; soltar antes cancela)', !soltou && fez, 'soltou cedo→feito=' + soltou + ' segurou→feito=' + fez + ' botão andou ' + moveu + ' px na página de teste' + ' fill=' + await q(() => document.getElementById('hold').style.getPropertyValue('--fill')) + ' ev=' + await q(() => EV.join(' ')));
  await p.focus('#sq'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  ok('15 squish (teclado)', await q(() => document.getElementById('sq').getAttribute('aria-checked') === 'true' && R.sq === true));
  // rolagem
  await q(() => { document.body.style.paddingTop = '120vh'; scrollTo(0, document.getElementById('sw').offsetTop - innerHeight * 0.75); }); await p.waitForTimeout(150); await q(() => scrollBy(0, 1)); await p.waitForTimeout(300);
  const ops = await q(() => [...document.querySelectorAll('#sw .gd-p')].map(w => w.style.opacity));
  ok('06 scrollWords', new Set(ops).size > 1, ops.join(','));
  await q(() => { const e = document.getElementById('ex'); scrollTo(0, e.offsetTop + e.offsetHeight * 0.3); }); await p.waitForTimeout(300);
  const pv = await q(() => document.querySelector('.gd-expand-quadro').style.getPropertyValue('--p'));
  ok('13 scrollExpand', parseFloat(pv) > 0 && parseFloat(pv) < 1, '--p=' + pv);
  await q(() => { document.body.style.paddingTop = ''; scrollTo(0, 0); }); await p.waitForTimeout(300);
  const brilho = async () => { const buf = await p.locator('#veu').screenshot(); const { PNG } = require(__dirname + '/png.js'); return PNG(buf); };
  const px = await brilho();
  ok('16 veil (desenha)', px > 2, 'brilho médio=' + px.toFixed(1));
  ok('    sem erro no console', erros.length === 0, erros.join(' | '));
  // teclado: hold com Espaço
  await p.close(); p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); await p.goto(url); await p.waitForTimeout(500);
  await p.focus('#hold'); await p.keyboard.down(' '); await p.waitForTimeout(700); await p.keyboard.up(' ');
  ok('14b hold (teclado Espaço)', await p.evaluate(() => document.getElementById('hold').classList.contains('is-done')));
  await p.close();

  // ---------- toque (celular) ----------
  p = await (await b.newContext({ ...require('playwright').devices['iPhone 13'] })).newPage();
  const e2 = []; p.on('pageerror', e => e2.push(e.message));
  await p.goto(url); await p.waitForTimeout(800);
  ok('T10 sem mira no toque', await p.evaluate(() => !document.querySelector('.gd-mira')));
  await p.tap('#mag'); await p.waitForTimeout(300);
  ok('T08 ímã parado no toque', await p.evaluate(() => /0(\.00)?px, 0(\.00)?px|^$/.test(document.getElementById('mag').style.transform)), await p.evaluate(() => document.getElementById('mag').style.transform));
  await p.tap('#tilt'); await p.waitForTimeout(400);
  const tt = await p.evaluate(() => { const s = document.getElementById('tilt').style; return [s.getPropertyValue('--rx'), s.getPropertyValue('--luz')]; });
  ok('T09 cartão: holofote acende no toque, sem inclinar', parseFloat(tt[0]) === 0 && parseFloat(tt[1]) > 0.3, tt.join(' '));
  await p.tap('#sq'); await p.waitForTimeout(300);
  ok('T15 chave no toque', await p.evaluate(() => document.getElementById('sq').getAttribute('aria-checked') === 'true'));
  const pb = await p.locator('#pre').boundingBox();
  await p.touchscreen.tap(pb.x + 10, pb.y + 10); await p.waitForTimeout(300);
  const tf = await p.evaluate(() => [...document.querySelectorAll('#pre .gd-c')].map(c => c.style.fontVariationSettings));
  ok('T05 pressão reage ao toque (onda)', new Set(tf).size > 1, tf[0]);
  ok('    sem erro (celular)', e2.length === 0, e2.join('|'));
  await p.close();

  // ---------- reduzir movimento ----------
  p = await (await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })).newPage();
  await p.goto(url); await p.waitForTimeout(700);
  const rm = await p.evaluate(() => ({ rev: document.getElementById('rev').classList.contains('is-in'), dec: document.querySelector('#dec > span[aria-hidden]').textContent, typ: document.querySelector('#typ span[aria-hidden]').textContent, exp: document.querySelector('.gd-expand-quadro').style.getPropertyValue('--p'), sw: document.querySelector('#sw .gd-p').style.opacity }));
  ok('RM tudo no estado final', rm.rev && rm.dec === 'TEXTO FINAL' && rm.typ === 'pizzaria aberta' && rm.exp === '1.0000' && parseFloat(rm.sw) === 1, JSON.stringify(rm));
  await p.close();

  // ---------- sem WebGL2 ----------
  p = await (await b.newContext()).newPage();
  await p.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : o.call(this, t, ...a); }; });
  const e3 = []; p.on('pageerror', e => e3.push(e.message));
  await p.goto(url); await p.waitForTimeout(500);
  ok('W sem WebGL2: fallback e resto funciona', await p.evaluate(() => document.getElementById('veu').classList.contains('gd-sem-webgl') && document.getElementById('rev').classList.contains('is-in')) && !e3.length, e3.join('|'));
  await p.close();

  // ---------- shader que não compila ----------
  p = await (await b.newContext()).newPage();
  await p.addInitScript(() => { const o = WebGL2RenderingContext.prototype.getShaderParameter; WebGL2RenderingContext.prototype.getShaderParameter = function () { return false; }; });
  const e4 = []; p.on('pageerror', e => e4.push(e.message));
  await p.goto(url); await p.waitForTimeout(500);
  const lancou = await p.evaluate(() => 'veilErro' in R);
  ok('S shader falha: GD.veil não lança erro (sem try/catch de quem chama)', !lancou, lancou ? 'GD.veil lançou exceção: sem o try/catch do teste, o resto da página pararia' : 'ok');
  await p.close();

  // ---------- contexto WebGL perdido e devolvido ----------
  p = await (await b.newContext()).newPage();
  await p.goto(url); await p.waitForTimeout(600);
  await p.evaluate(async () => { const c = document.getElementById('veu'); window.__ext = c.getContext('webgl2').getExtension('WEBGL_lose_context'); __ext.loseContext(); await new Promise(r => setTimeout(r, 300)); __ext.restoreContext(); await new Promise(r => setTimeout(r, 800)); });
  const { PNG } = require(__dirname + '/png.js');
  const depois = PNG(await p.locator('#veu').screenshot());
  ok('L contexto perdido → volta a desenhar', depois > 2, 'brilho médio depois=' + depois.toFixed(1));
  await b.close();
})();
