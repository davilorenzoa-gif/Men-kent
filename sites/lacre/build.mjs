// Monta sites/lacre/index.html: Three.js + app + fotos num arquivo só (abre offline, menos as fontes).
// Uso: node sites/lacre/build.mjs   (antes, se faltar src/*-base.ts: ferramentas/puxar-originkit.sh)
import { build } from 'esbuild';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = dirname(fileURLToPath(import.meta.url));
const r = await build({
  entryPoints: [join(raiz, 'src/app.ts')], bundle: true, minify: !process.env.DEV,
  format: 'iife', target: 'es2020', write: false, legalComments: 'none',
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
let html = readFileSync(join(raiz, 'src/pagina.html'), 'utf8').replace('<!--APP-->', () => `<script>${js}</script>`);
for (const f of readdirSync(join(raiz, 'img'))) {
  const nome = f.replace(/\.webp$/, '');
  const url = 'data:image/webp;base64,' + readFileSync(join(raiz, 'img', f)).toString('base64');
  html = html.split('IMG:' + nome).join(url);
}
writeFileSync(join(raiz, 'index.html'), html);
console.log('index.html', Math.round(html.length / 1024), 'KB');
