// node build.mjs  (precisa de three@0.188, mediabunny e esbuild em node_modules)
import { build } from 'esbuild';
await build({ entryPoints: ['src/app.js', 'src/video.js'], bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', outdir: '.', entryNames: '[name]', chunkNames: 'pedaco-[hash]', logLevel: 'info' });
// node build.mjs unico  -> gas-nobre-arquivo-unico.html (abre sem internet, com texturas e fonte dentro)
if (process.argv[2] === 'unico') {
  const fs = await import('fs'), { execFileSync } = await import('child_process'), b = f => fs.readFileSync(f).toString('base64');
  const leve = f => execFileSync('python3', ['-c', 'import sys,io;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGB").resize((768,768));o=io.BytesIO();i.save(o,"WEBP",quality=66);sys.stdout.buffer.write(o.getvalue())', f]).toString('base64');
  const { outputFiles: [o] } = await build({ entryPoints: ['src/app.js'], bundle: true, format: 'esm', minify: true, target: 'es2022', write: false, outdir: '.' });
  const img = Object.fromEntries(fs.readdirSync('img').filter(f => /(cor|rel)\.webp$/.test(f)).map(f => ['img/' + f, 'data:image/webp;base64,' + leve('img/' + f)]));
  let h = fs.readFileSync('index.html', 'utf8').replace(/<link[^>]+rel="?(preload|modulepreload)[^>]*>/g, '').replace(/fonts\/familjen\.woff2/g, () => 'data:font/woff2;base64,' + b('fonts/familjen.woff2'));
  h = h.replace(/<script type="module">requestAnimationFrame[^\n]*<\/script>/, () => `<script>window.IMG=${JSON.stringify(img)}</script><script type="module">await new Promise(f=>requestAnimationFrame(()=>setTimeout(f,60)));</script><script type="module">${o.text.replace(/<\/script/g, '<\\/script')}</script>`);
  if (!h.includes('window.IMG={')) throw Error('não achei o script'); fs.writeFileSync('gas-nobre-arquivo-unico.html', h); console.log((h.length / 1e6).toFixed(2) + ' MB');
}
