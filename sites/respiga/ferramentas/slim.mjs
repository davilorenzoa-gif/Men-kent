import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { simplify, weld, dedup, prune, quantize, getBounds } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder': MeshoptDecoder,'meshopt.encoder': MeshoptEncoder});
const doc = await io.read(process.argv[2]);
const ratio = +process.argv[4];
await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.0008 }), dedup(), prune());
for (const n of doc.getRoot().listNodes()) { if (!n.getMesh()) continue; const b = getBounds(n);
  const p = n.getMesh().listPrimitives()[0]; const tri = p.getIndices().getCount()/3;
  console.log(n.getName(), 'tri', tri|0, 'min', b.min.map(v=>v.toFixed(3)).join(','), 'max', b.max.map(v=>v.toFixed(3)).join(','), 't', n.getTranslation().map(v=>v.toFixed(3)).join(','), 's', n.getScale().map(v=>v.toFixed(4)).join(',')); }
await doc.transform(quantize());
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
await io.write(process.argv[3], doc);
