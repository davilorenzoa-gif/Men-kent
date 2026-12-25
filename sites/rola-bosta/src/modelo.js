import * as THREE from 'three';
// Lê os modelos de modelos/*.js (window.__M). Altura 1, pés em y = 0. Sem fetch: funciona embutido.
const by = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
export async function modelo(nome, extra = {}) {
  const m = window.__M[nome], g = new THREE.BufferGeometry();
  const p = new Int16Array(by(m.p)), f = new Float32Array(p.length); for (let i = 0; i < p.length; i++) f[i] = p[i] / 32767 * m.a;
  g.setAttribute('position', new THREE.BufferAttribute(f, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(by(m.n)), 3, true));
  g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(by(m.u)), 2, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(by(m.i)), 1)); g.computeBoundingBox();
  const im = new Image(); im.src = m.t; await im.decode();
  const t = new THREE.Texture(im); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
  const o = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map: t, roughness: .55, ...extra })); o.castShadow = true;
  delete window.__M[nome]; return o;
}
