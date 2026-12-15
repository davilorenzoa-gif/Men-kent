// Monta js/main.js (GSAP + site) e js/cena3d.js (Three.js, só baixa quando precisa).
//   npm i --prefix /tmp/gd three@0.170.0 gsap@3.13.0 esbuild && NODE_PATH=/tmp/gd/node_modules node build.mjs
import { createRequire } from 'module';
const require = createRequire(process.env.NODE_PATH + '/');
const esbuild = require('esbuild');
const base = { bundle: true, minify: true, format: 'iife', target: 'es2020', nodePaths: [process.env.NODE_PATH], legalComments: 'none', metafile: true };
const aqui = (p) => new URL(p, import.meta.url).pathname;
for (const [e, s] of [['src/main.js', 'js/main.js'], ['src/cena3d.js', 'js/cena3d.js']]) {
  const r = await esbuild.build({ ...base, entryPoints: [aqui(e)], outfile: aqui(s) });
  const b = Object.values(r.metafile.outputs)[0].bytes;
  console.log(s, (b / 1024).toFixed(1) + ' KB');
}

// CSS inline no index.html (tira um pedido que bloqueava a 1ª pintura); a fonte continua em css/site.css
import fs from 'fs';
const css = fs.readFileSync(aqui('css/site.css'), 'utf8').replace(/url\(\.\.\/fonts\//g, 'url(fonts/').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n');
const idx = fs.readFileSync(aqui('index.html'), 'utf8').replace(/<!--css-->[\s\S]*?<!--\/css-->/, '<!--css--><style>' + css + '</style><!--/css-->');
fs.writeFileSync(aqui('index.html'), idx);
console.log('css inline', (css.length / 1024).toFixed(1) + ' KB');
