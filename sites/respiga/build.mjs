// Monta js/respiga.js (three.js junto, IIFE). Precisa de three@0.170.0 e esbuild:
//   npm i --prefix /tmp/respiga-build three@0.170.0 esbuild && NODE_PATH=/tmp/respiga-build/node_modules node build.mjs
import { createRequire } from 'module';
const require = createRequire(process.env.NODE_PATH + '/');
const esbuild = require('esbuild');
await esbuild.build({
  entryPoints: [new URL('./src/respiga.js', import.meta.url).pathname],
  bundle: true, minify: !process.env.DEV, format: 'iife', target: 'es2020', legalComments: 'none',
  nodePaths: [process.env.NODE_PATH], outfile: new URL('./js/respiga.js', import.meta.url).pathname,
});
console.log('js pronto');
