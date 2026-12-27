// NODE_PATH=<pasta>/node_modules node converter.mjs bonecos.glb  -> modelos/bonecos.js (posição 16 bits, normal e cor 8 bits, sem loader)
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire(process.env.NODE_PATH + '/');
const { NodeIO } = require('@gltf-transform/core'); const F = require('@gltf-transform/functions'); const { MeshoptSimplifier } = require('meshoptimizer');
await MeshoptSimplifier.ready; const doc = await new NodeIO().read(process.argv[2]);
await doc.transform(F.weld(), F.simplify({ simplifier: MeshoptSimplifier, ratio: .6, error: .004 }));
const b = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'), sai = {};
for (const n of doc.getRoot().listNodes()) { if (!n.getMesh()) continue;
  const pr = n.getMesh().listPrimitives()[0], P = pr.getAttribute('POSITION').getArray(), N = pr.getAttribute('NORMAL').getArray(), c = pr.getAttribute('COLOR_0'), nv = P.length / 3, I = Uint16Array.from(pr.getIndices().getArray());
  const C = new Uint8Array(nv * 3); for (let i = 0; i < nv; i++) { const e = c.getElement(i, []); for (let k = 0; k < 3; k++) C[i * 3 + k] = Math.round(Math.sqrt(Math.min(1, Math.max(0, e[k]))) * 255); } // raiz: guarda melhor os escuros
  sai[n.getName()] = { p: b(Int16Array.from(P, v => Math.round(v / 2 * 32767))), n: b(Int8Array.from(N, v => Math.round(v * 127))), c: b(C), i: b(I), m: n.listChildren().map(k => [k.getName().split('_')[0], ...k.getTranslation().map(v => +v.toFixed(3)), +k.getScale()[0].toFixed(3)]) };
  console.log(n.getName(), nv, I.length / 3); }
const o = 'window.BONECOS=' + JSON.stringify(sai) + ';'; fs.writeFileSync(new URL('../modelos/bonecos.js', import.meta.url), o); console.log((o.length / 1024 | 0) + ' KB');
