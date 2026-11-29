// Monta sites/reis-e-reis/index.html: Three.js + GSAP + Lenis + app.js + HDRIs num arquivo só.
// Uso: node sites/reis-e-reis/build.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = dirname(fileURLToPath(import.meta.url));
const r = await build({
  entryPoints: [join(raiz, 'src/app.js')], bundle: true, minify: !process.env.DEV,
  format: 'iife', target: 'es2020', write: false, legalComments: 'none',
  loader: { '.exr': 'dataurl' },
  // o HDRI do galpão só serve pro modo render (gera as fotos); fora dele não entra no site
  plugins: [{ name: 'sem-galpao', setup(b) { if (process.env.RENDER) return; b.onResolve({ filter: /warehouse\.exr$/ }, () => ({ path: 'x', namespace: 'vazio' })); b.onLoad({ filter: /.*/, namespace: 'vazio' }, () => ({ contents: 'export default ""', loader: 'js' })); } }],
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync(join(raiz, 'src/pagina.html'), 'utf8').replace('<!--APP-->', () => `<script>${js}</script>`);
writeFileSync(join(raiz, 'index.html'), html);
console.log('index.html', Math.round(html.length / 1024), 'KB');
