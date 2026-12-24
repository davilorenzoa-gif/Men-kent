// Grava a tela quadro a quadro (30 q/s): PDF sofrido -> mesa giratória -> pedido. node gravar.js <saida>
const { chromium } = require('playwright'), fs = require('fs');
const OUT = process.argv[2], FPS = 30, DUR = 13, N = DUR * FPS, W = 1024, H = 640; fs.mkdirSync(OUT, { recursive: true });
const SITE = 'file://' + require('path').resolve(__dirname, '../../../efeitos/mesa-giratoria/index.html');
const io = x => { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2; };
const K = (L, t) => { if (t <= L[0][0]) return L[0].slice(1); for (let i = 0; i < L.length - 1; i++) if (t < L[i + 1][0]) { const k = io((t - L[i][0]) / (L[i + 1][0] - L[i][0])); return L[i].slice(1).map((v, j) => v + (L[i + 1][j + 1] - v) * k); } return L.at(-1).slice(1); };
const PDF = [[0, .62, 0, 0], [.35, .62, 0, 0], [.85, 2.1, 330, 260], [1.15, 2.1, 330, 260], [1.55, 2.1, -420, 120], [1.75, 2.1, -420, 120], [2.05, 2.1, 60, -640], [2.35, 1.1, 0, -120]];
const VIRA = 2.5;                                                   // o PDF sai e a mesa chega
const MOUSE = [[0, 520, 380], [.4, 520, 380], [.85, 380, 250], [1.15, 380, 250], [1.55, 700, 330], [2.05, 480, 470], [3.7, 640, 200], [4.35, 640, 200], [4.75, 640, 455], [5.0, 640, 455], [5.75, 640, 130], [6.15, 640, 560], [6.6, 640, 560], [7.25, 200, 562], [8.2, 200, 562], [8.75, 640, 200], [9.15, 640, 455], [9.35, 640, 455], [9.7, 640, 200], [10.1, 640, 455], [10.45, 640, 455], [10.95, 200, 562], [11.35, 200, 562], [11.75, 408, 562], [12.3, 408, 562], [12.8, 512, 470]];
const AP = [[4.4, 4.72], [5.8, 6.1], [7.4, 7.48], [8.8, 9.12], [9.75, 10.07], [11.05, 11.13], [11.9, 11.98]];   // botão apertado
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5 }), p = await c.newPage();
  await p.clock.install(); await p.goto(SITE); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => {
    const it = ['Frango na brasa c/ salada', 'Linguine c/ mexilhao', 'Pizza da casa (8 ped.)', 'Milho e linguica', 'Salada de gravatinha', 'Frutas c/ roma'], pr = ['46,00', '62,00', '58,00', '39,00', '34,00', '22,00'];
    const s = document.createElement('style'); s.textContent = `#pdf{position:fixed;inset:0;z-index:50;background:#525659;overflow:hidden;color:#111;will-change:transform}#pdf header{position:absolute;z-index:2;inset:0 0 auto;height:44px;background:#323639;color:#eee;font:500 15px Arial,sans-serif;display:flex;align-items:center;justify-content:space-between;padding:0 18px;box-shadow:0 2px 6px #0006}#folha{position:absolute;left:50%;top:50%;width:620px;height:860px;margin:-430px 0 0 -310px;background:#fffef2;padding:34px 40px;font:14px/1.5 "Times New Roman",Liberation Serif,serif;box-shadow:0 4px 20px #0008}#folha h3{text-align:center;font:700 30px "Times New Roman",Liberation Serif,serif;color:#a00;text-decoration:underline;margin-bottom:12px}#folha h4{background:#a00;color:#ff0;text-align:center;font:700 15px Arial;margin:9px 0 4px}#folha div{display:flex;gap:4px}#folha div i{flex:1;border-bottom:1px dotted #555;margin-bottom:5px}#seta{position:fixed;z-index:99;left:0;top:0;width:34px;pointer-events:none;filter:drop-shadow(0 2px 3px #0008)}`; document.head.append(s);
    const bl = (t, a, z) => `<h4>${t}</h4>` + it.slice(a, z).concat(it.slice(0, 3)).map((x, i) => `<div>${x}${i > 1 ? ' (consultar)' : ''}<i></i>R$ ${pr[(a + i) % 6]}</div>`).join('');
    const d = document.createElement('div'); d.id = 'pdf'; d.innerHTML = `<header><span>cardapio_FINAL_v3 (2).pdf</span><span>1 / 7</span><span>100%</span></header><div id="folha"><h3>CARDAPIO</h3>${bl('PRATOS QUENTES', 0, 4)}${bl('MASSAS E PIZZAS', 2, 5)}${bl('SALADAS', 4, 6)}${bl('SOBREMESAS', 5, 6)}<p style="font-size:9px;text-align:center;margin-top:12px">*Precos sujeitos a alteracao sem aviso previo. Consulte o garcom.</p></div>`; document.body.append(d);
    const m = document.createElement('div'); m.id = 'seta'; m.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 2l14 11-6.4.7 3.6 6.9-3 1.5-3.5-7L5 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>'; document.body.append(m);
    window.levaTopo = () => { const dl = document.querySelector('dialog[open]'); if (dl && m.parentNode !== dl) dl.append(m); };
  });
  let ap = false; const log = []; let ant = 0;
  for (let i = 0; i < N; i++) {
    const t = i / FPS, [z, x, y] = K(PDF, t), [mx, my] = K(MOUSE, t), sai = io((t - VIRA) / .42), quer = AP.some(([a, b]) => t >= a && t < b);
    if (i === Math.round((VIRA + .08) * FPS)) await p.evaluate(() => { rot = 190; vel = -330; alvo = 0; liga(); });
    await p.mouse.move(mx, my); if (quer !== ap) { ap = quer; await (ap ? p.mouse.down() : p.mouse.up()); }
    await p.clock.runFor(1000 / FPS);
    const e = await p.evaluate(([z, x, y, mx, my, sai, ap, dt]) => {
      const q = document.querySelector('#pdf'); if (q) { q.style.transform = `translateY(${-sai * 104}%)`; q.querySelector('#folha').style.transform = `translate(${x}px,${y}px) scale(${z})`; q.querySelector('header span:last-child').textContent = Math.round(z * 160) + '%'; if (sai >= 1) q.remove(); }
      levaTopo(); const s = document.querySelector('#seta'), dl = s.parentNode.tagName === 'DIALOG' ? s.parentNode.getBoundingClientRect() : { left: 0, top: 0 }; if (dl.width) s.style.position = 'fixed'; s.style.transform = `translate(${mx - 5}px,${my - 2}px) scale(${ap ? .86 : 1})`;
      for (const a of document.getAnimations()) { if (!a.__m) { a.__m = 1; a.pause(); } const f = a.effect.getComputedTiming().endTime, n = (+a.currentTime || 0) + dt; if (n >= f) a.finish(); else a.currentTime = n; }
      return [rot, atual, conta()];
    }, [z, x, y, mx, my, sai, ap, 1000 / FPS]);
    log.push([t, e[0] - ant, e[1], e[2], ap ? 1 : 0]); ant = e[0];
    await p.screenshot({ path: `${OUT}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 93 });
  }
  fs.writeFileSync(OUT + '/log.json', JSON.stringify(log)); await b.close(); console.log('ok', N);
})();
