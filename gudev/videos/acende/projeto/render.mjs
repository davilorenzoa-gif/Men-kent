// node render.mjs prova 0.6,1.4,...        -> folha de provas (540x960)
// node render.mjs filme [LxA] [saida.mp4]  -> renderiza quadro a quadro, em paralelo
import { build } from 'esbuild'; import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn, execFileSync } from 'child_process'; import os from 'os';
const { chromium } = createRequire(import.meta.url)('playwright');
const AQUI = path.dirname(new URL(import.meta.url).pathname), SITE = path.resolve(AQUI, '../../../../sites/gas-nobre'), TMP = process.env.TMPQ || path.join(os.tmpdir(), 'acende'); fs.mkdirSync(TMP, { recursive: true });
const [, , modo, a1, a2] = process.argv, [L, A] = modo === 'filme' && a1 ? a1.split('x').map(Number) : modo === 'filme' ? [1080, 1920] : [540, 960];
await build({ entryPoints: [AQUI + '/filme.js'], bundle: true, format: 'esm', minify: true, outfile: TMP + '/filme.js', nodePaths: [SITE + '/node_modules'], logLevel: 'error' });
const HTML = `<!doctype html><meta charset=utf8><style>@font-face{font-family:Familjen;src:url(fonts/familjen.woff2);font-weight:400 700}body{margin:0;background:#000}canvas{display:block}</style><script>window.__t=0;performance.now=()=>window.__t*1000</script><script type=module>import{monta,DUR}from'/filme.js';await document.fonts.load('500 92px Familjen');const f=await monta(${L},${A});f.quadro(0);f.quadro(0);window.f=f;window.DUR=DUR</script>`;
const M = { js: 'text/javascript', webp: 'image/webp', woff2: 'font/woff2' };
const s = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end(HTML); } const f = u === '/filme.js' ? TMP + u : path.join(SITE, u); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', M[f.split('.').pop()] || 'text/plain'); r.end(fs.readFileSync(f)); });
await new Promise(k => s.listen(0, k)); const b = await chromium.launch();
const pagina = async () => { const p = await b.newPage({ viewport: { width: L, height: A } }); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 700))); p.on('console', m => m.type() === 'error' && console.log('C', m.text().slice(0, 500))); await p.goto(`http://localhost:${s.address().port}/`); await p.waitForFunction('window.f', null, { timeout: 90000 }); return p; };
const foto = (p, t) => p.evaluate(t => { f.quadro(t); return f.r.domElement.toDataURL('image/jpeg', .95).slice(23); }, t).then(x => Buffer.from(x, 'base64'));
if (modo === 'prova') {
  const ts = a1.split(',').map(Number), N = Math.min(3, ts.length); await Promise.all([...Array(N).keys()].map(async k => { const p = await pagina(); for (let i = k; i < ts.length; i += N) fs.writeFileSync(`${TMP}/p${i}.jpg`, await foto(p, ts[i])); }));
  const c = 7, w = 270, h = 480; execFileSync('ffmpeg', ['-v', 'error', '-y', ...ts.flatMap((_, i) => ['-i', `${TMP}/p${i}.jpg`]), '-filter_complex', ts.map((_, i) => `[${i}]scale=${w}:${h}[a${i}]`).join(';') + ';' + ts.map((_, i) => `[a${i}]`).join('') + `xstack=inputs=${ts.length}:fill=gray:layout=` + ts.map((_, i) => `${i % c * w}_${(i / c | 0) * h}`).join('|'), '-frames:v', '1', TMP + '/prova.png']);
} else {
  const FPS = 30, N = 3, p0 = await pagina(), total = Math.round(await p0.evaluate('DUR') * FPS), BL = 24; let prox = 0, t0 = Date.now(); const Q = TMP + '/q'; fs.mkdirSync(Q, { recursive: true });
  const tr = async p => { while (prox < total) { const a = prox; prox += BL; for (let i = a; i < Math.min(total, a + BL); i++) { const f = `${Q}/${String(i).padStart(4, '0')}.jpg`; if (!fs.existsSync(f)) { fs.writeFileSync(f + '.t', await foto(p, i / FPS)); fs.renameSync(f + '.t', f); } } console.log(a, ((Date.now() - t0) / 1000 | 0) + 's'); } };
  await Promise.all([tr(p0), ...Array.from({ length: N - 1 }, async () => tr(await pagina()))]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', Q + '/%04d.jpg', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', a2 || TMP + '/mudo.mp4']);
}
await b.close(); s.close();
