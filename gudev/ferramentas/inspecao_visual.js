// Inspeção visual da GuDev (etapas 5 e 7 do processo obrigatório, gudev/20-PROCESSO-OBRIGATORIO.md).
// Tira foto de cada tela do site (rolando de altura em altura) em 390, 768, 1024 e 1440 px, junta tudo
// numa folha de contato por largura e anota o que dá pra medir: erro de console/JS, arquivo que não
// carregou, página mais larga que a tela (e quem estoura), alvo de toque pequeno no celular, texto
// miúdo, imagem sem alt e o 1º quadro com "reduzir movimento".
// O que ela NÃO faz: julgar se está bonito. As folhas são pra olhar (Read) e criticar, tela por tela.
//
// Uso:
//   node gudev/ferramentas/inspecao_visual.js sites/<nome> [pasta-de-saida] [--larguras 390,1440] [--espera 2500] [--max 16]
//   node gudev/ferramentas/inspecao_visual.js https://site.netlify.app [pasta]
// Saída (padrão /tmp/inspecao/<nome>/): folha-<largura>.jpg, tela-<largura>-NN.jpg, relatorio.md, relatorio.json
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const livres = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const alvo = livres[0];
if (!alvo) { console.error('Uso: node gudev/ferramentas/inspecao_visual.js sites/<nome> [saida]'); process.exit(1); }
const remoto = /^https?:/i.test(alvo);
const nome = remoto ? new URL(alvo).hostname : path.basename(path.resolve(alvo));
const SAIDA = path.resolve(livres[1] || `/tmp/inspecao/${nome}`);
const LARG = flag('--larguras', '390,768,1024,1440').split(',').map(Number);
const ESPERA = Number(flag('--espera', 2500));
const MAX = Number(flag('--max', 16));
fs.mkdirSync(SAIDA, { recursive: true });

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.hdr': 'application/octet-stream',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.ico': 'image/x-icon', '.txt': 'text/plain' };

function servir(pasta) {
  return new Promise(ok => {
    const raiz = path.resolve(pasta);
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      let f = path.join(raiz, p);
      if (!f.startsWith(raiz)) { res.writeHead(403); return res.end(); }
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) { res.writeHead(404); return res.end('404'); }
      const tam = fs.statSync(f).size; const tipo = TIPOS[path.extname(f).toLowerCase()] || 'application/octet-stream';
      const faixa = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
      if (faixa) {
        const ini = faixa[1] ? +faixa[1] : 0; const fim = faixa[2] ? +faixa[2] : tam - 1;
        res.writeHead(206, { 'Content-Type': tipo, 'Content-Range': `bytes ${ini}-${fim}/${tam}`, 'Accept-Ranges': 'bytes', 'Content-Length': fim - ini + 1 });
        return fs.createReadStream(f, { start: ini, end: fim }).pipe(res);
      }
      res.writeHead(200, { 'Content-Type': tipo, 'Content-Length': tam, 'Accept-Ranges': 'bytes' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => ok(srv));
  });
}

async function medir(p, largura) {
  return p.evaluate((largura) => {
    const doc = document.documentElement;
    const vw = doc.clientWidth;
    const estouros = [];
    if (doc.scrollWidth > vw + 1) {
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width && (r.right > vw + 1 || r.left < -1)) {
          let pai = el.parentElement, escondido = false;
          while (pai && pai !== document.body) { const o = getComputedStyle(pai).overflowX; if (o === 'hidden' || o === 'clip' || o === 'auto' || o === 'scroll') { escondido = true; break; } pai = pai.parentElement; }
          if (!escondido) estouros.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.classList[0] ? '.' + el.classList[0] : ''} (${Math.round(r.left)}→${Math.round(r.right)})`);
        }
        if (estouros.length >= 8) break;
      }
    }
    const visivel = el => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && r.width > 0 && r.height > 0; };
    const toque = [];
    if (largura <= 768) {
      for (const el of document.querySelectorAll('a[href], button, [role="button"], input, select, textarea, summary')) {
        if (!visivel(el)) continue; const r = el.getBoundingClientRect();
        if (r.width < 40 || r.height < 40) {
          const t = (el.innerText || el.getAttribute('aria-label') || el.value || el.tagName).trim().slice(0, 30);
          toque.push(`${t || el.tagName} ${Math.round(r.width)}×${Math.round(r.height)}`);
        }
      }
    }
    let miudo = 0; const exMiudo = [];
    for (const el of document.querySelectorAll('body *')) {
      if (!el.childNodes.length || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 2)) continue;
      if (!visivel(el)) continue;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 12) { miudo++; if (exMiudo.length < 5) exMiudo.push(`${fs}px "${el.textContent.trim().slice(0, 30)}"`); }
    }
    const semAlt = [...document.images].filter(i => !i.hasAttribute('alt')).map(i => (i.currentSrc || i.src).split('/').pop().slice(0, 40)).slice(0, 8);
    const h1 = document.querySelectorAll('h1').length;
    return { vw, scrollWidth: doc.scrollWidth, altura: doc.scrollHeight, estouros, toque: toque.slice(0, 12), toqueTotal: toque.length,
      miudo, exMiudo, semAlt, h1, titulo: document.title, idioma: doc.lang };
  }, largura);
}

async function folha(b, imagens, largura, arquivo) {
  const col = largura <= 768 ? 6 : 3;
  const p = await b.newPage({ viewport: { width: 1800, height: 1000 }, deviceScaleFactor: 1 });
  const html = `<html><body style="margin:0;background:#111;color:#eee;font:14px system-ui;padding:12px">
    <div style="margin-bottom:8px">${nome} · ${largura}px · ${imagens.length} telas (de cima pra baixo, esquerda → direita)</div>
    <div style="display:grid;grid-template-columns:repeat(${col},1fr);gap:10px">
    ${imagens.map((f, i) => `<figure style="margin:0"><img style="width:100%;display:block;border:1px solid #333" src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}"><figcaption style="font-size:12px;opacity:.7">${i + 1}</figcaption></figure>`).join('')}
    </div></body></html>`;
  await p.setContent(html, { waitUntil: 'load' });
  await p.screenshot({ path: arquivo, fullPage: true, type: 'jpeg', quality: 72 });
  await p.close();
}

(async () => {
  let srv = null, base = alvo;
  if (!remoto) { srv = await servir(alvo); base = `http://127.0.0.1:${srv.address().port}/`; }
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const rel = { site: alvo, quando: new Date().toISOString(), larguras: {} };
  for (const w of LARG) {
    const celular = w <= 768;
    const h = w === 390 ? 844 : w === 768 ? 1024 : w === 1024 ? 768 : 900;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: celular, hasTouch: celular, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    const erros = [], falhas = [];
    p.on('console', m => { if (m.type() === 'error') erros.push(m.text().slice(0, 200)); });
    p.on('pageerror', e => erros.push('JS: ' + e.message.slice(0, 200)));
    p.on('requestfailed', r => { if (!/^data:|^blob:/.test(r.url())) falhas.push(`${r.failure()?.errorText} ${r.url().slice(0, 120)}`); });
    p.on('response', r => { if (r.status() >= 400) falhas.push(`${r.status()} ${r.url().slice(0, 120)}`); });
    const t0 = Date.now();
    try { await p.goto(base, { waitUntil: 'load', timeout: 90000 }); } catch (e) { erros.push('carregar: ' + e.message.slice(0, 160)); }
    const carga = Date.now() - t0;
    await p.waitForTimeout(ESPERA);
    const m = await medir(p, w);
    const imagens = [];
    const passos = Math.min(MAX, Math.ceil(m.altura / h));
    const passo = passos > 1 ? (m.altura - h) / (passos - 1) : 0;
    for (let i = 0; i < passos; i++) {
      const y = Math.round(i * passo);
      // rola aos poucos até lá, pra animação presa à rolagem e revelação por IntersectionObserver acontecerem
      await p.evaluate(async (y) => { const ini = scrollY; const n = 6; for (let k = 1; k <= n; k++) { scrollTo(0, ini + (y - ini) * k / n); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 40))); } }, y);
      await p.waitForTimeout(900);
      const f = path.join(SAIDA, `tela-${w}-${String(i + 1).padStart(2, '0')}.jpg`);
      await p.screenshot({ path: f, type: 'jpeg', quality: 70 });
      imagens.push(f);
    }
    await folha(b, imagens, w, path.join(SAIDA, `folha-${w}.jpg`));
    await ctx.close();
    rel.larguras[w] = { carregouEm: carga, telas: imagens.length, erros: [...new Set(erros)].slice(0, 15), falhas: [...new Set(falhas)].slice(0, 15), ...m };
    console.log(`${w}px: ${imagens.length} telas, ${erros.length} erros, ${falhas.length} falhas, estouro ${m.scrollWidth > m.vw + 1 ? 'SIM' : 'não'}, toque pequeno ${m.toqueTotal}, texto <12px ${m.miudo}`);
  }
  // 1º quadro com "reduzir movimento", no celular
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    try { await p.goto(base, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(ESPERA); await p.screenshot({ path: path.join(SAIDA, 'reduzir-movimento-390.jpg'), type: 'jpeg', quality: 70 }); } catch (e) { rel.reduzirMovimento = 'falhou: ' + e.message.slice(0, 120); }
    await ctx.close();
  }
  await b.close(); if (srv) srv.close();

  const L = [`# Inspeção visual: ${nome}`, '', `${rel.quando} · ${alvo}`, '',
    'Medido pela máquina (abaixo). **O julgamento visual é feito olhando as folhas `folha-<largura>.jpg`, tela por tela.**', ''];
  for (const [w, r] of Object.entries(rel.larguras)) {
    L.push(`## ${w} px (${r.telas} telas, página com ${r.altura} px, carregou em ${(r.carregouEm / 1000).toFixed(1)} s)`);
    L.push(`- Título: ${r.titulo || '**sem título**'} · idioma: ${r.idioma || '**sem lang**'} · h1: ${r.h1}`);
    L.push(`- Erros de console/JS: ${r.erros.length ? '\n  - ' + r.erros.join('\n  - ') : 'nenhum'}`);
    L.push(`- Arquivos que falharam: ${r.falhas.length ? '\n  - ' + r.falhas.join('\n  - ') : 'nenhum'}`);
    L.push(`- Mais larga que a tela: ${r.scrollWidth > r.vw + 1 ? `**SIM** (${r.scrollWidth} px em ${r.vw}) ${r.estouros.join(', ')}` : 'não'}`);
    if (+w <= 768) L.push(`- Alvos de toque < 40 px: ${r.toqueTotal}${r.toque.length ? ' (' + r.toque.join('; ') + ')' : ''}`);
    L.push(`- Texto < 12 px: ${r.miudo}${r.exMiudo.length ? ' (' + r.exMiudo.join('; ') + ')' : ''}`);
    L.push(`- Imagens sem alt: ${r.semAlt.length ? r.semAlt.join(', ') : 'nenhuma'}`, '');
  }
  L.push(`Reduzir movimento: ${rel.reduzirMovimento || 'reduzir-movimento-390.jpg'}`);
  fs.writeFileSync(path.join(SAIDA, 'relatorio.md'), L.join('\n') + '\n');
  fs.writeFileSync(path.join(SAIDA, 'relatorio.json'), JSON.stringify(rel, null, 2));
  console.log(`Pronto: ${SAIDA}/relatorio.md e folha-<largura>.jpg`);
})().catch(e => { console.error(e); process.exit(1); });
