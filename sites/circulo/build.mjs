// Monta js/carros.js e js/roupas.js (three.js junto, IIFE). Precisa de three@0.170.0 e esbuild:
//   npm i --prefix /tmp/clube-build three@0.170.0 esbuild && NODE_PATH=/tmp/clube-build/node_modules node build.mjs
import { createRequire } from 'module';
const require = createRequire(process.env.NODE_PATH + '/');
const esbuild = require('esbuild');
for (const n of ['carros', 'roupas']) {
  await esbuild.build({
    entryPoints: [new URL(`./src/${n}.js`, import.meta.url).pathname],
    bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'none',
    nodePaths: [process.env.NODE_PATH], outfile: new URL(`./js/${n}.js`, import.meta.url).pathname,
  }).catch(e => { if (!String(e).includes('roupas.js')) throw e; });
}
console.log('js pronto');
