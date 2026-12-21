// node ferramentas/assar.mjs -> src/assado.js: o que o celular calculava ao vivo agora vem pronto.
//  - MAPA: para cada direção da câmera, qual órgão aparece no centro e a que distância (antes: raio contra 83 mil triângulos)
//  - CAMINHO: linha do meio do esôfago ao intestino grosso, por onde a comida passa
import * as T from 'three'; import { readFileSync, writeFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready; const doc = await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }).readBinary(new Uint8Array(readFileSync('modelo/orgaos.glb')));
const DONO = { vesicula: 'vesicula', vias: 'vias', estomago: 'estomago', pancreas: 'pancreas', ducto: 'pancreas', duodeno: 'duodeno', delgado: 'intestino', colon: 'intestino', apendice: 'intestino', esofago: 'esofago', baco: 'baco' };
const ORD = ['', 'figado', 'vesicula', 'vias', 'estomago', 'pancreas', 'duodeno', 'intestino', 'esofago', 'baco'];
const P = {}, L = [];
for (const n of doc.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; const nome = n.getName() || n.getParentNode()?.getName(); if (['diafragma', 'seg7', 'corpo'].includes(nome)) continue;
  const w = new T.Matrix4().fromArray(n.getWorldMatrix()); for (const pr of m.listPrimitives()) { const p = pr.getAttribute('POSITION'), a = new Float32Array(p.getCount() * 3), e = [], v = new T.Vector3(); for (let i = 0; i < p.getCount(); i++) { p.getElement(i, e); v.fromArray(e).applyMatrix4(w).toArray(a, i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setIndex([...pr.getIndices().getArray()]); g.computeBoundingBox(); g.computeBoundingSphere(); const o = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide })); o.name = nome; L.push(o); P[nome] = a;
    console.log(nome.padEnd(10), pr.getIndices().getCount() / 3 | 0, 'tri', g.boundingBox.min.toArray().map(x => x.toFixed(2)).join(' '), '|', g.boundingBox.max.toArray().map(x => x.toFixed(2)).join(' ')); } }
// a câmera anda em cima da própria linha de visada: a direção basta
const W = 64, H = 48, org = new T.Vector3(.1, -1, 1.78), ray = new T.Raycaster(); let ids = '', ds = '', cont = {};
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const y = -.95 + 1.9 * i / (W - 1), p = -.6 + 1.55 * j / (H - 1), d = new T.Vector3(Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)); ray.set(org, d); const h = ray.intersectObjects(L, false)[0], n = h ? (h.object.name.startsWith('seg') ? 'figado' : DONO[h.object.name]) : ''; cont[n] = (cont[n] || 0) + 1; ids += ORD.indexOf(n); ds += String.fromCharCode(35 + Math.min(80, Math.round((h ? h.distance : 3) * 20))).replace('\\', ']'); }
console.log(cont); for (let j = H - 1; j >= 0; j -= 3) console.log(ids.slice(j * W, j * W + W));
// linha do meio por fatias
const fatia = (n, eixo, a, b, k) => { const A = P[n], r = []; for (let s = 0; s < k; s++) { const c = a + (b - a) * (s + .5) / k, m = Math.abs(b - a) / k * .8; let x = 0, y = 0, z = 0, q = 0; for (let i = 0; i < A.length; i += 3) if (Math.abs(A[i + eixo] - c) < m) { x += A[i]; y += A[i + 1]; z += A[i + 2]; q++; } if (q) r.push([x / q, y / q, z / q].map(v => +v.toFixed(2))); } return r; };
const info = { eso: fatia('esofago', 1, 3.2, .9, 8), est: fatia('estomago', 1, 1.4, -.6, 6), duo: fatia('duodeno', 1, .2, -1, 6), del: fatia('delgado', 1, -.6, -2.6, 5) }; console.log(JSON.stringify(info, null, 0));
writeFileSync('src/assado.js', `// gerado por ferramentas/assar.mjs\nexport const ORD=${JSON.stringify(ORD)},W=${W},H=${H},IDS=${JSON.stringify(ids)},DIST=${JSON.stringify(ds)};\n`);
