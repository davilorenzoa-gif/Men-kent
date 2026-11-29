// Monta js/cena3d.js (Three.js 0.170 + as cenas do selo e do forno + HDRI studio do Poly Haven, CC0).
// Uso: node sites/oliveira/build.mjs   (precisa de `npm install` nesta pasta uma vez)
// O index.html NÃO precisa de build: é editável direto (bloco DADOS · TROQUE AQUI).
import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = dirname(fileURLToPath(import.meta.url));
const r = await build({
  entryPoints: [join(raiz, 'src/cena.js')], bundle: true, minify: !process.env.DEV,
  format: 'iife', target: 'es2019', write: false, legalComments: 'none',
  loader: { '.exr': 'dataurl' },
});
const js = '/* Oliveira 3D: Three.js 0.170 (MIT) + HDRI studio do Poly Haven (CC0). Fonte: src/cena.js */\n' + r.outputFiles[0].text;
writeFileSync(join(raiz, 'js/cena3d.js'), js);
console.log('js/cena3d.js', Math.round(js.length / 1024), 'KB');
