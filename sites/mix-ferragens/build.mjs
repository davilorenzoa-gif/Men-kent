// NODE_PATH=<pasta com three@0.188 e esbuild>/node_modules node build.mjs
import { createRequire } from 'module';
const require = createRequire(process.env.NODE_PATH + '/');
await require('esbuild').build({ entryPoints: [new URL('./src/app.js', import.meta.url).pathname], bundle: true, minify: !process.env.DEV, format: 'iife', target: 'es2020', nodePaths: [process.env.NODE_PATH], outfile: new URL('./js/app.js', import.meta.url).pathname, legalComments: 'none' });
console.log('js/app.js pronto');
