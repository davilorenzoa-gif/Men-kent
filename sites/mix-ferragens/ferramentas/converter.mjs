// GLB do Tripo -> modelo leve (geometria quantizada em base64 + textura WebP), sem GLTFLoader nem fetch (a CSP da prévia bloqueia).
// NODE_PATH=<pasta>/node_modules node converter.mjs entrada.glb nome triangulos texturaPx
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire(process.env.NODE_PATH + '/');
const { NodeIO } = require('@gltf-transform/core'); const { ALL_EXTENSIONS } = require('@gltf-transform/extensions');
const F = require('@gltf-transform/functions'); const { MeshoptDecoder, MeshoptSimplifier } = require('meshoptimizer'); const sharp = require('sharp');
const [,, ent, nome, tri, px] = process.argv;
await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(ent);
await doc.transform(F.dequantize(), F.flatten(), F.join(), F.weld());
const n0 = doc.getRoot().listMeshes()[0].listPrimitives()[0].getIndices().getCount() / 3;
await doc.transform(F.simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, +tri / n0), error: .01 }));
const node = doc.getRoot().listNodes().find(n => n.getMesh()); const m = node.getWorldMatrix();
const prim = node.getMesh().listPrimitives()[0];
const P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL'), U = prim.getAttribute('TEXCOORD_0'), I = prim.getIndices();
const n = P.getCount(), pos = [], nor = [], uv = [];
const v = [], tr = (a, w) => [0,1,2].map(i => m[i]*a[0] + m[4+i]*a[1] + m[8+i]*a[2] + w*m[12+i]);
const mn = [1e9,1e9,1e9], mx = [-1e9,-1e9,-1e9];
for (let i = 0; i < n; i++) { const p = tr(P.getElement(i, v), 1); p.forEach((c, k) => { mn[k] = Math.min(mn[k], c); mx[k] = Math.max(mx[k], c); }); pos.push(...p);
  let q = N ? tr(N.getElement(i, v), 0) : [0,1,0]; const l = Math.hypot(...q) || 1; nor.push(...q.map(c => c / l)); uv.push(...U.getElement(i, [0,0])); }
// normaliza: altura 1, pés no y=0, centro em x/z
const h = mx[1] - mn[1], cx = (mn[0]+mx[0])/2, cz = (mn[2]+mx[2])/2;
const amp = Math.max(mx[0]-mn[0], h, mx[2]-mn[2]) / h * 1.02;
const p16 = new Int16Array(n*3); for (let i = 0; i < n; i++) { p16[i*3] = (pos[i*3]-cx)/h/amp*32767; p16[i*3+1] = (pos[i*3+1]-mn[1])/h/amp*32767; p16[i*3+2] = (pos[i*3+2]-cz)/h/amp*32767; }
const n8 = new Int8Array(n*3).map((_, i) => Math.round(nor[i]*127)); const u16 = new Uint16Array(n*2).map((_, i) => Math.round(Math.min(1, Math.max(0, uv[i]))*65535));
const ix = new Uint16Array(I.getArray()); if (n > 65535) throw 'vértices demais';
const b = a => Buffer.from(a.buffer).toString('base64');
const tex = prim.getMaterial().getBaseColorTexture().getImage();
const w = await sharp(Buffer.from(tex)).resize(+px, +px).webp({ quality: 80 }).toBuffer();
const out = `(window.__M=window.__M||{}).${nome}={a:${amp},p:"${b(p16)}",n:"${b(n8)}",u:"${b(u16)}",i:"${b(ix)}",t:"data:image/webp;base64,${w.toString('base64')}"};\n`;
fs.writeFileSync(new URL(`../modelos/${nome}.js`, import.meta.url), out);
console.log(nome, 'tri', n0, '->', ix.length/3, 'vert', n, 'dim', mx.map((c, k) => ((c-mn[k])/h).toFixed(2)), (out.length/1024|0) + ' KB', 'tex', (w.length/1024|0));
