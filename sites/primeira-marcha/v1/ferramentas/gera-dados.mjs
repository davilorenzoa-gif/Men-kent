// traçado real -> src/rota.json (mapa em SVG, perfil de altitude). node ferramentas/gera-dados.mjs <pasta com node_modules/esbuild e three>
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const B = process.argv[2], rq = createRequire(path.join(B, 'x.js')), es = rq('esbuild');
const out = await es.build({ stdin: { contents: "export {abreTerreno,luzes} from './src/mundo.js'", resolveDir: process.cwd() }, bundle: true, write: false, format: 'esm', platform: 'node', nodePaths: [path.join(B, 'node_modules')], loader: { '.webp': 'binary', '.bin': 'binary' } });
const M = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const meta = JSON.parse(fs.readFileSync('assets/terreno.json')), t = M.abreTerreno(new Uint8Array(fs.readFileSync('assets/terreno.bin')), meta), P = t.pista;
const X0 = Math.min(...P.x), Z0 = Math.min(...P.z), k = 1000 / (Math.max(...P.x) - X0), f = v => +v.toFixed(1); let d = '', alt = [];
for (let i = 0; i < P.n; i += 4) d += (i ? 'L' : 'M') + f((P.x[i] - X0) * k) + ' ' + f((P.z[i] - Z0) * k);
for (let i = 0; i < P.n; i += 46) alt.push(Math.round(P.y[i])); alt.push(Math.round(P.y[P.n - 1]));
fs.writeFileSync('src/rota.json', JSON.stringify({ d, h: f((Math.max(...P.z) - Z0) * k), alt, comp: meta.comp })); console.log(d.length, alt.length);
