// Extrai os órgãos digestivos do BodyParts3D (npm abussola-med-models e open-anatomy-3d, CC BY 4.0) num GLB leve.
// Uso: node ferramentas/orgaos.mjs <organs-male.glb> <organs-catalog.json> <anatomy-male.glb> modelo/orgaos.glb
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { weld, simplify, reorder, quantize } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { readFileSync } from 'node:fs';
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [, , A, CAT, B, OUT] = process.argv;
const d = await io.read(A), cat = JSON.parse(readFileSync(CAT));
const node = d.getRoot().listNodes().find(n => n.getMesh()), prim = node.getMesh().listPrimitives()[0];
const M = node.getWorldMatrix(), pos = prim.getAttribute('POSITION'), idx = prim.getIndices(), part = prim.getAttribute('_PART');
const parts = (node.getExtras().parts) || cat.map(o => o.key);
const key = p => typeof p === 'string' ? p : (p.key || p.name);
const nomes = {}; cat.forEach(o => nomes[o.key] = o.label);
const G = { // nome no site -> peças da FMA; razão de simplificação
  seg2: ['fma15739'], seg3: ['fma15741'], seg4: ['fma15742'], seg5: ['fma15743'], seg6: ['fma15744'], seg7: ['fma15745'], seg8: ['fma15746'], seg9: ['fma15747'], seg1: ['fma13365'],
  vesicula: ['fma7202'], vias: ['fma71885','fma71887','fma71888','fma71867','fma71889','fma71868','fma71886','fma71869','fma14670','fma14669','fma71870','fma14539','fma14668'],
  estomago: ['fma7148'], pancreas: ['fma63120'], ducto: ['fma10419'], duodeno: ['fma7206'],
  delgado: ['fma16981','fma16983','fma16982','fma14964','fma14965','fma14966','fma11338'],
  colon: ['fma14546','fma14545','fma14547','fma14544','fma15043','fma15042','fma15044'], apendice: ['fma14542'], esofago: ['fma7131'], baco: ['fma7196'],
};
const alvo = { seg: 3600, vesicula: 1800, vias: 7000, estomago: 7000, pancreas: 6000, ducto: 1200, duodeno: 3500, delgado: 22000, colon: 26000, apendice: 700, esofago: 2500, baco: 2500, corpo: 9000, diafragma: 2500 };
const doc = new Document(), buf = doc.createBuffer(), cena = doc.createScene();
const p4 = (m, v) => [m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12], m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13], m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]];
const O = [0, 1.12, 0.02], E = 10; // origem no meio do abdome, 1 unidade = 10 cm
function add(nome, tri) { // tri: lista de posições já no mundo
  const pp = new Float32Array(tri.length * 3); tri.forEach((v, i) => { pp[i*3] = (v[0]-O[0])*E; pp[i*3+1] = (v[1]-O[1])*E; pp[i*3+2] = (v[2]-O[2])*E; });
  const ii = new Uint32Array(tri.length).map((_, i) => i);
  const pr = doc.createPrimitive().setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(pp).setBuffer(buf)).setIndices(doc.createAccessor().setType('SCALAR').setArray(ii).setBuffer(buf));
  cena.addChild(doc.createNode(nome).setMesh(doc.createMesh(nome).addPrimitive(pr)));
  return tri.length / 3;
}
const porPeca = new Map(), n = idx.getCount();
for (let i = 0; i < n; i += 3) { const k = key(parts[part.getScalar(idx.getScalar(i))]); if (!porPeca.has(k)) porPeca.set(k, []); porPeca.get(k).push(i); }
const quer = {};
for (const [nome, ks] of Object.entries(G)) {
  const tri = [];
  for (const k of ks) { const l = porPeca.get(k); if (!l) { console.log('faltou', nome, k, nomes[k]); continue; } for (const i of l) for (let j = 0; j < 3; j++) tri.push(p4(M, pos.getElement(idx.getScalar(i + j), []))); }
  quer[nome] = add(nome, tri);
}
const e = await io.read(B);
for (const [de, nome, corte] of [['skin', 'corpo', v => v[1] > .72 && v[1] < 1.62 && Math.abs(v[0]) < .235], ['diaphragm', 'diafragma', () => true]]) {
  const nn = e.getRoot().listNodes().find(x => x.getName() === de && x.getMesh()), pr = nn.getMesh().listPrimitives()[0], ps = pr.getAttribute('POSITION'), ix = pr.getIndices(), m = nn.getWorldMatrix(), tri = [];
  for (let i = 0; i < ix.getCount(); i += 3) { const t = [0,1,2].map(j => p4(m, ps.getElement(ix.getScalar(i+j), []))); if (t.every(corte)) tri.push(...t); }
  quer[nome] = add(nome, tri);
}
await doc.transform(weld({}));
if (process.env.VER) e.getRoot().listNodes().forEach(x => console.log(x.getName(), !!x.getMesh()));
const { simplifyPrimitive } = await import('@gltf-transform/functions');
for (const nd of doc.getRoot().listNodes()) {
  const nome = nd.getName(), al = alvo[nome.startsWith('seg') ? 'seg' : nome], p = nd.getMesh().listPrimitives()[0], t0 = quer[nome];
  if (al < t0) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: al / t0, error: .004, lockBorder: nome.startsWith('seg') });
  const a = p.getAttribute('POSITION'); console.log(nome, t0, '->', p.getIndices().getCount() / 3, 'min', a.getMin([]).map(x => +x.toFixed(2)), 'max', a.getMax([]).map(x => +x.toFixed(2)));
}
await doc.transform(reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 12 }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
await io.write(OUT, doc);
