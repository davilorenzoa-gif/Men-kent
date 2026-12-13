// Monta js/app.js (three.js + src/app.js num IIFE só). Precisa de three@0.170.0 e esbuild:
//   npm i --prefix /tmp/sola-build three@0.170.0 esbuild && NODE_PATH=/tmp/sola-build/node_modules node build.mjs
import { createRequire } from 'module';
const require = createRequire(process.env.NODE_PATH + '/');
const esbuild = require('esbuild');
await esbuild.build({
  entryPoints: [new URL('./src/app.js', import.meta.url).pathname],
  bundle: true, minify: true, format: 'iife', target: 'es2020',
  nodePaths: [process.env.NODE_PATH],
  outfile: new URL('./js/app.js', import.meta.url).pathname,
  legalComments: 'none',
});
console.log('js/app.js pronto');
