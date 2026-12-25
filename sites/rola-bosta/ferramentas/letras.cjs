// Contorno das letras da Bagel Fat One (OFL) pra extrudar em 3D. NODE_PATH=<pasta>/node_modules node letras.cjs
const ot = require('opentype.js'), fs = require('fs'), path = require('path');
const bf = fs.readFileSync(path.join(process.env.NODE_PATH, '@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff'));
const f = ot.parse(bf.buffer.slice(bf.byteOffset, bf.byteOffset + bf.length));
const o = {}; for (const c of 'BOSTA') { const g = f.charToGlyph(c), p = g.getPath(0, 0, 1), b = p.getBoundingBox();
  o[c] = { w: +(b.x2 - b.x1).toFixed(4), h: +(b.y2 - b.y1).toFixed(4), c: p.commands.map(k => [k.type, ...['x1','y1','x2','y2','x','y'].filter(z => z in k).map(z => +((z[0] === 'x' ? k[z] - b.x1 : b.y2 - k[z])).toFixed(4))]) }; }
fs.writeFileSync(path.join(__dirname, '../src/letras.json'), JSON.stringify(o)); console.log(Object.entries(o).map(([k, v]) => k + ' ' + v.w + 'x' + v.h + ' ' + v.c.length));
