// busto em estilhaços com volume: casca de cada triângulo extrudada pra dentro (miolo + laterais de pedra crua)
import * as T from 'three';
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function buildShards(srcGeo, { K = 64, thick = .02, seed = 7, origin } = {}) {
  const g0 = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo.clone();
  if (!g0.attributes.normal) g0.computeVertexNormals();
  g0.computeBoundingBox(); const BB = g0.boundingBox, BC = BB.getCenter(new T.Vector3()), BS = BB.getSize(new T.Vector3());
  const P = g0.attributes.position, N = g0.attributes.normal, UV = g0.attributes.uv, NT = P.count / 3, r = rng(seed);
  // sementes: mais densas perto da origem da rachadura (pedaços menores lá), pesos variam o tamanho
  const seeds = [], wts = [];
  while (seeds.length < K) { const t = Math.floor(r() * NT) * 3; const c = new T.Vector3(P.getX(t), P.getY(t), P.getZ(t)); const d = origin ? c.distanceTo(origin) / BS.y : .5; if (r() < Math.exp(-d * 1.6) + .25) { seeds.push(c); wts.push((r() * r()) * .0016); } }
  const cell = new Int32Array(NT), cen = seeds.map(() => new T.Vector3()), cnt = new Int32Array(K), tc = new T.Vector3();
  for (let t = 0; t < NT; t++) { tc.set(0, 0, 0); for (let j = 0; j < 3; j++) tc.x += P.getX(t * 3 + j) / 3, tc.y += P.getY(t * 3 + j) / 3, tc.z += P.getZ(t * 3 + j) / 3;
    let b = 0, bd = 1e9; for (let k = 0; k < K; k++) { const d = tc.distanceToSquared(seeds[k]) - wts[k]; if (d < bd) { bd = d; b = k; } } cell[t] = b; cen[b].add(tc); cnt[b]++; }
  cen.forEach((c, k) => c.divideScalar(Math.max(1, cnt[k])));
  const maxD = Math.max(...cen.map(c => origin ? c.distanceTo(origin) : 0)) || 1;
  const cdir = cen.map(c => { const d = c.clone().sub(BC); d.y *= .5; d.normalize(); d.x += (r() - .5) * .6; d.y += (r() - .35) * .6; d.z += (r() - .5) * .6 + .35; return d.normalize().multiplyScalar(.5 + r() * .8); });
  const cax = cen.map(() => new T.Vector3(r() - .5, r() - .5, r() - .5).normalize()), cspin = cen.map(() => (.6 + r() * 2.2) * (r() < .5 ? -1 : 1));
  const cdel = cen.map(c => origin ? c.distanceTo(origin) / maxD : r());
  // monta: por triângulo, casca de fora (grupo 0), miolo + 3 laterais (grupo 1)
  const out = { pos: [], nor: [], uv: [], c: [], d: [], ax: [], sp: [], dl: [], side: [] };
  const push = (p, n, uv, k, side) => { out.pos.push(p.x, p.y, p.z); out.nor.push(n.x, n.y, n.z); out.uv.push(uv[0], uv[1]); out.c.push(cen[k].x, cen[k].y, cen[k].z); out.d.push(cdir[k].x, cdir[k].y, cdir[k].z); out.ax.push(cax[k].x, cax[k].y, cax[k].z); out.sp.push(cspin[k]); out.dl.push(cdel[k]); out.side.push(side); };
  const A = [], Bv = [], Nn = [], U = [];
  const outer = [], inner = [];
  for (let t = 0; t < NT; t++) { const k = cell[t]; const p = [], q = [], n = [], uv = [];
    for (let j = 0; j < 3; j++) { const v = t * 3 + j; p.push(new T.Vector3(P.getX(v), P.getY(v), P.getZ(v))); n.push(new T.Vector3(N.getX(v), N.getY(v), N.getZ(v))); uv.push(UV ? [UV.getX(v), UV.getY(v)] : [0, 0]); }
    for (let j = 0; j < 3; j++) q.push(p[j].clone().addScaledVector(n[j], -thick * (.7 + .6 * ((k * 37 % 11) / 11))));
    outer.push([p, n, uv, k]); inner.push([p, q, uv, k]); }
  for (const [p, n, uv, k] of outer) for (let j = 0; j < 3; j++) push(p[j], n[j], uv[j], k, 0);
  const g0n = out.pos.length / 3;
  const fn = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3();
  for (const [p, q, uv, k] of inner) {
    // miolo (invertido)
    e1.subVectors(q[2], q[0]); e2.subVectors(q[1], q[0]); fn.crossVectors(e1, e2).normalize();
    push(q[0], fn, uv[0], k, 1); push(q[2], fn, uv[2], k, 1); push(q[1], fn, uv[1], k, 1);
    for (let j = 0; j < 3; j++) { const a = p[j], b = p[(j + 1) % 3], c = q[(j + 1) % 3], d = q[j];
      e1.subVectors(b, a); e2.subVectors(d, a); fn.crossVectors(e2, e1).normalize();
      push(a, fn, uv[j], k, 1); push(d, fn, uv[j], k, 1); push(b, fn, uv[(j + 1) % 3], k, 1);
      push(b, fn, uv[(j + 1) % 3], k, 1); push(d, fn, uv[j], k, 1); push(c, fn, uv[(j + 1) % 3], k, 1); }
  }
  const g = new T.BufferGeometry(); const f = a => new Float32Array(a);
  g.setAttribute('position', new T.BufferAttribute(f(out.pos), 3)); g.setAttribute('normal', new T.BufferAttribute(f(out.nor), 3)); g.setAttribute('uv', new T.BufferAttribute(f(out.uv), 2));
  g.setAttribute('aC', new T.BufferAttribute(f(out.c), 3)); g.setAttribute('aD', new T.BufferAttribute(f(out.d), 3)); g.setAttribute('aX', new T.BufferAttribute(f(out.ax), 3)); g.setAttribute('aS', new T.BufferAttribute(f(out.sp), 1)); g.setAttribute('aL', new T.BufferAttribute(f(out.dl), 1)); g.setAttribute('aSide', new T.BufferAttribute(f(out.side), 1));
  g.addGroup(0, g0n, 0); g.addGroup(g0n, out.pos.length / 3 - g0n, 1);
  return { geo: g, seeds, wts, BB, BC, BS, cen, cdir, cax, cspin, cdel };
}
// transforma qualquer MeshStandardMaterial no material dos estilhaços (mesma física no vertex shader)
export function shardMaterial(mat, U, K, inner = false) {
  if (inner) { mat.polygonOffset = true; mat.polygonOffsetFactor = 2; mat.polygonOffsetUnits = 6; }
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
    attribute vec3 aC;attribute vec3 aD;attribute vec3 aX;attribute float aS;attribute float aL;uniform float uSim;uniform float uConv;uniform vec3 uConvP;varying vec3 vObj;
    mat3 rotA(vec3 a,float s){float c=cos(s),si=sin(s),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*si,o*a.z*a.x-a.y*si,o*a.x*a.y-a.z*si,o*a.y*a.y+c,o*a.y*a.z+a.x*si,o*a.z*a.x+a.y*si,o*a.y*a.z-a.x*si,o*a.z*a.z+c);}`)
      .replace('#include <beginnormal_vertex>', `float s=max(0.,uSim-aL*.9);float ang=aS*s*(1.-uConv)+uConv*aS*1.5;mat3 RM=rotA(aX,ang);vec3 objectNormal=RM*vec3(normal);
      #ifdef USE_TANGENT
      vec3 objectTangent=RM*vec3(tangent.xyz);
      #endif`)
      .replace('#include <begin_vertex>', `vObj=position;vec3 off=aD*(s*.34+s*s*.02)+vec3(0.,-.018*s*s,0.);
      vec3 pc=aC+off; vec3 tgt=mix(pc,uConvP+(aC-uConvP)*.18,uConv);
      vec3 transformed=tgt+RM*(position-aC)*(1.-.75*uConv);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    uniform float uSeam;uniform float uCrack;uniform float uGrow;uniform float uHot;uniform vec3 uOrg;uniform vec3 uSeeds[${K}];uniform float uW[${K}];uniform vec3 uGold;uniform float uDis;varying vec3 vObj;
    float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453);}
    float edgeD(vec3 p){float d1=1e9;int i1=0;for(int i=0;i<${K};i++){float d=dot(p-uSeeds[i],p-uSeeds[i])-uW[i];if(d<d1){d1=d;i1=i;}}
      float best=1e9;vec3 a=uSeeds[i1];for(int i=0;i<${K};i++){if(i==i1)continue;vec3 b=uSeeds[i];float dd=((dot(p-b,p-b)-uW[i])-(dot(p-a,p-a)-uW[i1]))/(2.*length(b-a));best=min(best,dd);}return best;}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    ${inner ? `diffuseColor.rgb*=.92+.08*h3(floor(vObj*900.));totalEmissiveRadiance+=uGold*uHot*.55;` : `
    float ed=edgeD(vObj);float grow=1.-smoothstep(uGrow-.025,uGrow,distance(vObj,uOrg));
    float wob=.0014+.001*sin(vObj.y*420.+vObj.x*260.+vObj.z*180.);
    float line=1.-smoothstep(wob*.5,wob,ed);float halo=1.-smoothstep(0.,.01,ed);
    float ck=line*grow*uCrack;diffuseColor.rgb*=1.-ck*.6;
    totalEmissiveRadiance+=uGold*(ck*1.5*uHot+halo*grow*uCrack*.2*uHot);
    float gold=line*uSeam;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.72,.35),gold);metalnessFactor=mix(metalnessFactor,1.,gold);roughnessFactor=mix(roughnessFactor,.25,gold);totalEmissiveRadiance+=uGold*gold*.9;`}
    float dn=h3(floor(vObj*260.))*.5+h3(floor(vObj*60.))*.5;if(dn<uDis-.02)discard;totalEmissiveRadiance+=uGold*4.*(1.-smoothstep(0.,.06,dn-uDis))*step(.001,uDis);`);
  };
  return mat;
}
