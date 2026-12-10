const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
await p.goto('file://' + require('path').resolve(__dirname, '../examples/lab/lab-arquivo-unico.html')); await p.waitForTimeout(800);
await p.locator('#segurar').scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
const bb = await p.locator('#segurar').boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
const cdp = await ctx.newCDPSession(p);
const toque = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
// 1) dedo solta cedo (400 ms)
await toque('touchStart', [{ x, y }]); await p.waitForTimeout(400); await toque('touchEnd', []); await p.waitForTimeout(300);
const cedo = await p.evaluate(() => document.getElementById('segurar').classList.contains('is-done'));
// 2) dedo segura 1,4 s
await toque('touchStart', [{ x, y }]); await p.waitForTimeout(1400);
const r = await p.evaluate(() => [document.getElementById('segurar').classList.contains('is-done'), document.getElementById('segurar').innerText]);
await toque('touchEnd', []);
// 3) segurar e arrastar o dedo pra rolar (deve cancelar, não enviar)
await p.waitForTimeout(2500);
await toque('touchStart', [{ x, y }]); for (let i = 1; i <= 8; i++) { await toque('touchMove', [{ x, y: y - i * 25 }]); await p.waitForTimeout(40); } await toque('touchEnd', []); await p.waitForTimeout(300);
const arrastou = await p.evaluate(() => document.getElementById('segurar').classList.contains('is-done'));
console.log((!cedo ? 'PASSA' : 'FALHA') + ' toque: soltar cedo não envia');
console.log((r[0] ? 'PASSA' : 'FALHA') + ' toque: segurar 1,4 s envia [' + r[1] + ']');
console.log((!arrastou ? 'PASSA' : 'FALHA') + ' toque: arrastar pra rolar não envia');
await b.close(); })();
