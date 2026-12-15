// Monta js/main.js (interface, ~10 KB) e js/cena.js (Three.js, só baixa no 1º gesto).
//   npm i --prefix /tmp/fx three@0.170.0 esbuild && NODE_PATH=/tmp/fx/node_modules node build.mjs
import { createRequire } from 'module';
const require = createRequire(process.env.NODE_PATH + '/');
const esbuild = require('esbuild');
const aqui = (p) => new URL(p, import.meta.url).pathname;
for (const [e, s] of [['src/main.js', 'js/main.js'], ['src/cena.js', 'js/cena.js']]) {
  const r = await esbuild.build({ entryPoints: [aqui(e)], outfile: aqui(s), bundle: true, minify: true, format: 'iife', target: 'es2020', nodePaths: [process.env.NODE_PATH], legalComments: 'none', metafile: true });
  console.log(s, (Object.values(r.metafile.outputs)[0].bytes / 1024).toFixed(1) + ' KB');
}
