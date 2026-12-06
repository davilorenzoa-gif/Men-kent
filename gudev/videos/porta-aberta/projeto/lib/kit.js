// Kit da cidade v2: materiais com textura no espaço do mundo (sem depender do uv de cada peça),
// sujeira de maquete (pé da parede, escorrido, pó nas quinas de cima) e lotes estáticos
// (todas as peças de um material viram UMA malha: a cidade tem milhares de peças e o render é em CPU).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const NOISE = /* glsl */`
float kh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float kn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(kh(i), kh(i + vec2(1, 0)), f.x), mix(kh(i + vec2(0, 1)), kh(i + vec2(1, 1)), f.x), f.y); }`;

// o: { ws: 1/tamanho do ladrilho em cm, grime: 0..1, streak: 0..1, top: 'xz'|'auto' }
export function worldMat(params, o = {}) {
  const m = new THREE.MeshStandardMaterial(params);
  const ws = o.ws ?? .1, grime = o.grime ?? 0, streak = o.streak ?? 0, rot = o.rotTop ? 1 : 0;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWS = { value: ws }; sh.uniforms.uGrime = { value: grime }; sh.uniforms.uStreak = { value: streak };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uWS; varying vec3 vWP; varying vec3 vWN;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        { vec4 wp4 = modelMatrix * vec4(position, 1.);
          #ifdef USE_INSTANCING
          wp4 = modelMatrix * instanceMatrix * vec4(position, 1.);
          #endif
          vec3 wp = wp4.xyz, wn = normalize(mat3(modelMatrix) * normal), an = abs(wn);
          vec2 wuv = an.y > max(an.x, an.z) - .02 ? (${rot} > 0 ? wp.zx : wp.xz) : (an.x > an.z ? vec2(wp.z, wp.y) : wp.xy);
          wuv *= uWS;
          #ifdef USE_MAP
          vMapUv = wuv;
          #endif
          #ifdef USE_NORMALMAP
          vNormalMapUv = wuv;
          #endif
          #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv = wuv;
          #endif
          vWP = wp; vWN = wn; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uGrime, uStreak; varying vec3 vWP; varying vec3 vWN;\n' + NOISE)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          float vert = 1. - abs(vWN.y);
          // pé da parede: respingo de chuva e poeira (só no que é vertical e perto do chão)
          float foot = (1. - smoothstep(.0, 1.5 + kn(vWP.xz * 1.3) * .8, vWP.y)) * vert;
          // escorrido: faixas verticais finas e irregulares
          float sx = dot(vWP.xz, vec2(1.)) * 2.6;
          float st = smoothstep(.62, .95, kn(vec2(sx, vWP.y * .08))) * smoothstep(.3, .9, kn(vec2(sx * .5 + 7., vWP.y * .5))) * vert;
          // manchas largas de tinta desbotada
          float blot = kn(vWP.xy * .23 + vWP.zz * .23) * kn(vWP.zy * .5 + 3.);
          diffuseColor.rgb *= 1. - uGrime * (foot * .42 + blot * .16) - uStreak * st * .22;
        }`);
  };
  m.customProgramCacheKey = () => 'wm' + ws + '_' + grime + '_' + streak + '_' + rot;
  return m;
}

// lote estático: geometria já no lugar (matriz aplicada) + cor por vértice
export class Batch {
  constructor() { this.parts = new Map(); }
  add(key, geo, mtx, color) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    g.applyMatrix4(mtx);
    const n = g.attributes.position.count, c = new Float32Array(n * 3), col = color || _white;
    for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    if (!this.parts.has(key)) this.parts.set(key, []);
    this.parts.get(key).push(g);
    return g;
  }
  build(scene, mats, noShadow = []) {
    const out = {};
    for (const [k, list] of this.parts) {
      if (!mats[k]) { console.warn('sem material', k); continue; }
      const g = mergeGeometries(list, false); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mats[k]); m.castShadow = !noShadow.includes(k); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix();
      scene.add(m); out[k] = m;
    }
    return out;
  }
}
const _white = new THREE.Color(1, 1, 1);

// ajudantes de transformação
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
export function T(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  _e.set(rx, ry, rz); _q.setFromEuler(_e); _s.set(sx, sy, sz); _p.set(x, y, z);
  return new THREE.Matrix4().compose(_p, _q, _s);
}
