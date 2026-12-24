// npm i --prefix /tmp/natal-build three@0.180 esbuild && NODE_PATH=/tmp/natal-build/node_modules node build.mjs
import { createRequire } from 'module';
const require = createRequire(process.env.NODE_PATH + '/'), aqui = p => new URL(p, import.meta.url).pathname;
await require('esbuild').build({entryPoints: [aqui('./src/natal.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'none', nodePaths: [process.env.NODE_PATH], outfile: aqui('./js/natal.js')});
