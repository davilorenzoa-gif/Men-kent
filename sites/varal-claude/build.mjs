// Monta js/varal.js (three.js, modelos e tecido juntos). Precisa de three@0.170.0 e esbuild:
//   npm i --prefix /tmp/varal-build three@0.170.0 esbuild && NODE_PATH=/tmp/varal-build/node_modules node build.mjs
import { createRequire } from 'module';
const require = createRequire(process.env.NODE_PATH + '/'), esbuild = require('esbuild');
await esbuild.build({ entryPoints: [new URL('./src/pagina.js', import.meta.url).pathname], bundle: true, minify: !process.env.DEV, format: 'iife', target: 'es2020', legalComments: 'none', loader: { '.glb': 'binary', '.webp': 'binary' }, nodePaths: [process.env.NODE_PATH], outfile: new URL('./js/varal.js', import.meta.url).pathname });
