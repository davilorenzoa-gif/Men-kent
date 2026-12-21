// node build.mjs  -> gera js/cena.js (three + modelo) e index.html (src/pagina.html + src/estilo.css + src/app.js)
import { build } from 'esbuild'; import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
mkdirSync('js', { recursive: true });
await build({ entryPoints: ['src/cena.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: 'js/cena.js', legalComments: 'none', loader: { '.glb': 'binary' } });
if (existsSync('src/pagina.html')) {
  const app = (await build({ entryPoints: ['src/app.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false })).outputFiles[0].text;
  const css = (await build({ entryPoints: ['src/estilo.css'], bundle: true, minify: true, write: false, external: ['*.woff2', '*.webp'] })).outputFiles[0].text;
  let h = readFileSync('src/pagina.html', 'utf8').replaceAll('<!--FIGADO-->', readFileSync('src/figado-logo.txt', 'utf8')).replace('/*CSS*/', () => css).replace('/*APP*/', () => app.replace(/<\/script/g, '<\\/script'));
  writeFileSync('index.html', h); console.log('index', h.length >> 10, 'KB');
}
