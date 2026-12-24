// Prepara um projeto (vídeo, site ou imagem) pro avaliador (Codex, pelo GitHub). Ver gudev/21-AVALIADOR-CODEX.md
// Vídeo: gancho (0–3 s, 8 quadros) + 1 quadro por segundo. Site: telas em ordem + rolagem fina da maior seção presa.
// Uso: node gudev/ferramentas/avaliar_projeto.js <sites/nome | https://... | video.mp4 | imagem.jpg ...> [--nome x] [--contexto "..."]
// Saída: avaliacoes/<nome>/ com as folhas .jpg, PEDIDO.md e, em site, relatorio.md
const { execFileSync, spawn } = require('child_process');
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const a = process.argv.slice(2);
const op = n => { const i = a.indexOf(n); return i < 0 ? '' : a.splice(i, 2)[1] || ''; };
const nomeOp = op('--nome'), contexto = op('--contexto');
if (!a.length) { console.error('Uso: node gudev/ferramentas/avaliar_projeto.js <site|video|imagens> [--nome x] [--contexto "..."]'); process.exit(1); }
const RAIZ = path.resolve(__dirname, '../..');
const ext = path.extname(a[0]).toLowerCase(), url = /^https?:/i.test(a[0]);
const tipo = url ? 'site' : /^\.(mp4|mov|webm|mkv)$/.test(ext) ? 'video' : /^\.(jpe?g|png|webp)$/.test(ext) ? 'imagem' : 'site';
const nome = (nomeOp || (url ? new URL(a[0]).hostname : path.basename(a[0], ext))).replace(/[^\w.-]/g, '-');
const OUT = path.join(RAIZ, 'avaliacoes', nome);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'avaliar-'));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const ff = (...x) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...x]);

// itens: [{f: arquivo, r: rótulo}] -> folhas numeradas com o rótulo embaixo de cada quadro
async function folhas(b, itens, base, col, porFolha, largura) {
  for (let i = 0, n = 1; i < itens.length; i += porFolha, n++) {
    const p = await b.newPage({ viewport: { width: col * largura + (col + 1) * 10, height: 600 } });
    await p.setContent(`<body style="margin:0;background:#111;color:#fff;font:600 20px system-ui"><div style="padding:10px;display:grid;gap:10px;grid-template-columns:repeat(${col},1fr)">${
      itens.slice(i, i + porFolha).map(({ f, r }) => `<div><img style="width:100%;display:block" src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}">${r}</div>`).join('')}</div>`, { waitUntil: 'load' });
    await p.screenshot({ path: path.join(OUT, `${base}-${String(n).padStart(2, '0')}.jpg`), fullPage: true, type: 'jpeg', quality: 78 });
    await p.close();
  }
}

(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  if (tipo === 'video') {
    const [w, h, d] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'csv=p=0', a[0]]).toString().trim().split(/[,\n]/).map(Number);
    const quadro = (t, k) => { const f = path.join(tmp, k + '.jpg'); ff('-ss', t.toFixed(2), '-i', a[0], '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '3', f); return { f, r: t.toFixed(1) + ' s' }; };
    const [col, larg] = w > h ? [2, 760] : [4, 400];
    await folhas(b, Array.from({ length: 8 }, (_, i) => quadro(Math.min(i * 0.42, d - 0.1), 'g' + i)), '1-gancho', col, 8, larg);
    const it = []; for (let t = 0.5; t < d - 0.05; t += Math.max(1, d / 60)) it.push(quadro(t, 'q' + it.length));
    await folhas(b, it, '2-video', col, 8, larg);
  } else if (tipo === 'imagem') {
    a.forEach((f, i) => ff('-i', f, '-vf', "scale='min(1600,iw)':-2", '-frames:v', '1', '-q:v', '3', path.join(OUT, `imagem-${String(i + 1).padStart(2, '0')}.jpg`)));
  } else {
    execFileSync('node', [path.join(__dirname, 'inspecao_visual.js'), a[0], tmp, '--larguras', '390,1440', '--max', '24'], { stdio: 'inherit' });
    for (const [w, col, por, larg] of [[390, 4, 8, 390], [1440, 2, 6, 900]]) {
      const fs_ = fs.readdirSync(tmp).filter(f => f.startsWith(`tela-${w}-`)).sort();
      await folhas(b, fs_.map((f, i) => ({ f: path.join(tmp, f), r: `tela ${i + 1} de ${fs_.length}` })), w === 390 ? '1-celular' : '2-computador', col, por, larg);
    }
    fs.copyFileSync(path.join(tmp, 'relatorio.md'), path.join(OUT, 'relatorio.md'));
    // rolagem fina: 12 paradas dentro da maior seção presa (sticky/pin), no celular
    let srv, base = a[0];
    if (!url) { const porta = 20000 + process.pid % 20000; srv = spawn('python3', ['-m', 'http.server', String(porta), '--bind', '127.0.0.1', '-d', a[0]], { stdio: 'ignore' }); base = `http://127.0.0.1:${porta}/`; await new Promise(r => setTimeout(r, 1500)); }
    try {
      const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await p.goto(base, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(2500);
      const s = await p.evaluate(() => {
        let m = null;
        for (const e of document.querySelectorAll('body *')) {
          const pai = e.classList.contains('pin-spacer') ? e : getComputedStyle(e).position === 'sticky' && e.offsetHeight > innerHeight * .6 ? e.parentElement : null;
          if (!pai || pai === document.body || pai.tagName === 'MAIN') continue;
          const r = pai.getBoundingClientRect(); if (r.height > innerHeight * 1.5 && (!m || r.height > m.h)) m = { y: r.top + scrollY, h: r.height };
        }
        return m;
      });
      if (s) {
        const it = [];
        for (let i = 0; i < 12; i++) {
          await p.evaluate(async y => { const de = scrollY; for (let k = 1; k <= 8; k++) { scrollTo(0, de + (y - de) * k / 8); await new Promise(r => setTimeout(r, 40)); } }, s.y + (s.h - 844) * i / 11);
          await p.waitForTimeout(800);
          const f = path.join(tmp, `r${i}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 75 }); it.push({ f, r: `rolagem ${Math.round(i / 11 * 100)}%` });
        }
        await folhas(b, it, '3-rolagem', 4, 12, 390);
      }
    } finally { srv?.kill(); }
  }
  await b.close();
  const L = fs.readdirSync(OUT).filter(f => f.endsWith('.jpg')).sort();
  fs.writeFileSync(path.join(OUT, 'PEDIDO.md'), `# Avaliar: ${nome} (${tipo})\n\n${contexto || 'Sem contexto extra.'}\n\nOrigem: \`${a.join('`, `')}\`\n\nAbrir nesta ordem:\n${L.map(f => `- \`${f}\``).join('\n')}\n`);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`Pronto: avaliacoes/${nome}/ (${L.length} folhas)`);
})().catch(e => { console.error(e); process.exit(1); });
