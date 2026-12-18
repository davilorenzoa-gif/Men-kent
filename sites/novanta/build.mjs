// Monta js/novanta.js (three.js junto, IIFE). Precisa de three@0.170.0 e esbuild:
//   npm i --prefix /tmp/novanta-build three@0.170.0 esbuild && NODE_PATH=/tmp/novanta-build/node_modules node build.mjs
import { createRequire } from 'module';
const require = createRequire(process.env.NODE_PATH + '/');
const esbuild = require('esbuild');
await esbuild.build({
  entryPoints: [new URL('./src/novanta.js', import.meta.url).pathname],
  bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'none',
  nodePaths: [process.env.NODE_PATH], outfile: new URL('./js/novanta.js', import.meta.url).pathname,
});
console.log('js pronto');
