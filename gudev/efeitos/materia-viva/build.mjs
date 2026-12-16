// Monta index.html (three + src/app.js). Precisa de three@0.170.0 e esbuild:
//   npm i --prefix /tmp/mv three@0.170.0 esbuild && NODE_PATH=/tmp/mv/node_modules node build.mjs
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(process.env.NODE_PATH + '/');
const esbuild = require('esbuild');
const aqui = (f) => new URL(f, import.meta.url).pathname;
const r = await esbuild.build({ entryPoints: [aqui('./src/app.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', nodePaths: [process.env.NODE_PATH], write: false, legalComments: 'none' });
const js = r.outputFiles[0].text;
const html = fs.readFileSync(aqui('./src/pagina.html'), 'utf8')
  .replace('/*APP*/', () => js.replace(/<\/script/g, '<\\/script'));
fs.writeFileSync(aqui('./index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(0), 'KB');
