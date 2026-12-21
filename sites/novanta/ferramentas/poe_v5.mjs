import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import fs from 'fs';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const d = await io.read('sf90-liso.glb');
const m = d.getRoot().listMaterials()[0];
m.getBaseColorTexture().setImage(fs.readFileSync('cor-junta.jpg')).setMimeType('image/jpeg');
const orm = m.getMetallicRoughnessTexture();
orm.setImage(fs.readFileSync('orm-novo.png')).setMimeType('image/png');
m.setOcclusionTexture(orm); m.setOcclusionStrength(1);
const nt = m.getNormalTexture();
console.log('normal:', !!nt, nt && nt.getMimeType(), nt && nt.getImage().length);
if (!nt) { const t = d.createTexture('normal').setImage(fs.readFileSync('tex/NormalGL_01a28b65-8f63-74e8-931e-39d21fc4f28f-png')).setMimeType('image/png'); m.setNormalTexture(t); }
await io.write('sf90-v5.glb', d); console.log('ok');
