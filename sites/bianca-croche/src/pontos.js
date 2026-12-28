// Pontos de crochê: cada ponto é um "V" de lã instanciado numa superfície, na ordem em que uma pessoa faria.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const G = { uT: { value: 0 }, uCut: { value: new T.Vector3(0, -99, 0) }, uCutD: { value: new T.Vector3(0, 0, -1) }, uCutF: { value: 0 }, uLuz: { value: new T.Color(1, 1, 1) }, uNev: { value: new T.Vector2(60, 110) } };

function lobo(sx, sy, sz, rz, ox, oy, a = 7, b = 5) {
  const g = new T.SphereGeometry(1, a, b); const p = g.attributes.position, ply = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) ply[i] = p.getY(i) * 5.2 + Math.atan2(p.getX(i), p.getZ(i));
  g.setAttribute('aPly', new T.BufferAttribute(ply, 1)); g.deleteAttribute('uv');
  g.scale(sx, sy, sz); g.rotateZ(rz); g.translate(ox, oy, 0); return g;
}
export const geoV = mergeGeometries([lobo(.3, .66, .3, .48, -.25, 0), lobo(.3, .66, .3, -.48, .25, 0)]);
export const geoV2 = mergeGeometries([lobo(.3, .66, .3, .48, -.25, 0, 5, 4), lobo(.3, .66, .3, -.48, .25, 0, 5, 4)]); // o mesmo ponto, leve, pro mundo
export const geoBola = lobo(.62, .6, .55, 0, 0, 0, 7, 5); // ponto pipoca (ovelha e nuvem)
export const geoPA = lobo(.42, .56, .36, 0, 0, 0, 7, 5); // ponto alto da coberta (um lobo comprido)

const cor = c => ({ value: new T.Color(c) });
// tipo: 'v' = ponto instanciado, 'fio' = tubo de lã, 'forro' = superfície de dentro
export function la({ a = '#fff1df', b = '#ff9db0', inst = true, colcha = null, fio = null, escuro = 1, lado = T.FrontSide }) {
  const u = { uProg: { value: 1e6 }, uA: cor(a), uA0: cor(a), uOnda: { value: 1e6 }, uB: cor(b), uEsc: { value: escuro }, ...(colcha || {}), ...(fio || {}) };
  const m = new T.MeshLambertMaterial({ side: lado });
  m.userData.u = u; m.userData.fio = fio;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, G);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      ${inst ? 'attribute float aOrd; attribute float aRosa;' : ''} ${inst || fio ? 'attribute float aPly;' : ''}
      uniform float uProg,uOnda,uT,uCutF; uniform vec3 uA,uA0,uB,uCut,uCutD;
      varying vec3 vC; varying float vPly,vAO; varying vec3 vVista;
      ${fio ? 'uniform vec2 uDedo,uPuxa; uniform float uRaio;' : ''}
      ${colcha ? `uniform float uCobre,uAba,uVoo,uMeio; uniform mat4 uManta;
        float alt(vec2 q){ float d=exp(-pow(abs(q.x)/1.2,4.)-pow(abs(q.y+.35)/1.38,4.)); vec2 e=(q-vec2(.6,-.85))/.46, h=(q-vec2(-.6,-.85))/.46;
          float cai=max(0.,abs(q.x)-1.15); return   .16-1.1*cai*cai+.11*sin(q.x*5.4+.6)*smoothstep(-1.1,-2.6,q.y)+d*1.16+.24*(exp(-dot(e,e))+exp(-dot(h,h)))+.045*sin(q.x*5.+q.y*2.)*sin(q.y*3.-q.x); }
        vec3 cobre(vec3 p){ float z=alt(p.xy); float o=.05*sin(p.x*1.7+uT*1.1)*cos(p.y*1.4-uT*.8); float yy=p.y-uMeio, be=smoothstep(.7,2.,length(vec2(p.x,yy))); o=mix(o,be*(.2*sin(yy*2.6+uT*5.)+.1*sin(p.x*3.1-uT*4.)+.12),uVoo);
          return vec3(p.xy, p.z+mix(o,z-uAba,uCobre)); }` : ''}`)
      .replace('#include <begin_vertex>', `
        float g=1.; ${inst ? `g=clamp((uProg-aOrd)/7.,0.,1.); { float q=g-1.; g=1.+2.1*q*q*q+1.1*q*q; }` : ''}
        vec3 transformed=position*g;
        ${inst ? 'vC=mix(mix(uA0,uA,smoothstep(0.,40.,uOnda-aOrd)),uB,aRosa); vAO=smoothstep(-.34,.2,position.z);' : 'vC=uA; vAO=1.;'}
        vPly=${inst || fio ? 'aPly' : '0.'};`)
      .replace('#include <project_vertex>', `
        vec4 lp=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          lp=instanceMatrix*lp;
        #endif
        vec4 wp=modelMatrix*lp;
        ${colcha ? `vec3 b0=vec3(wp.xy,0.); vec3 n0=normalize(inverseTransformDirection(vNormal,viewMatrix));
          vec3 c0=cobre(b0), cx=cobre(b0+vec3(.03,0.,0.))-c0, cy=cobre(b0+vec3(0.,.03,0.))-c0; vec3 cn=normalize(cross(cx,cy));
          vec3 nn=normalize(normalize(cx)*n0.x+normalize(cy)*n0.y+cn*n0.z);
          wp.xyz=c0+cn*wp.z; wp=uManta*wp; vNormal=normalize((viewMatrix*uManta*vec4(nn,0.)).xyz);` : ''}
        ${fio ? `float k=exp(-dot(wp.xy-uDedo,wp.xy-uDedo)/(uRaio*uRaio)); wp.xy+=uPuxa*k; wp.y+=.012*sin(uT*1.6+wp.x*2.2);` : ''}
        vec3 dc=wp.xyz-uCut; wp.xyz+=uCutD*uCutF*exp(-dot(dc,dc)/.2);
        vec4 mvPosition=viewMatrix*wp; vVista=-mvPosition.xyz; gl_Position=projectionMatrix*mvPosition;`)
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition=wp;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vC; varying float vPly,vAO; varying vec3 vVista; uniform float uEsc;`)
      .replace('#include <color_fragment>', `float ply=.5+.5*sin(vPly*${fio ? '1.' : '2.4'}); diffuseColor.rgb=vC*mix(vec3(.62,.4,.5),vec3(1.),vAO)*mix(vec3(.5,.24,.36),vec3(1.),uEsc)*${inst || fio ? 'mix(.8,1.04,ply)' : '1.'};`)
      .replace('#include <opaque_fragment>', `float rim=pow(1.-abs(dot(normalize(normal),normalize(vVista))),2.2);
        outgoingLight+=diffuseColor.rgb*rim*.34;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'la' + [inst, !!colcha, !!fio].join();
  return m;
}

// pelinhos soltos da lã: é o que tira a cara de plástico
export function matPelo(u, fio) {
  return new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...u, ...(fio || {}), ...G }, vertexShader: `attribute float aOrd,aP; uniform vec2 uNev; uniform float uProg,uT; varying float vA; ${fio ? 'uniform vec2 uDedo,uPuxa; uniform float uRaio;' : 'attribute float aRosa; uniform float uOnda; uniform vec3 uA0;'} uniform vec3 uA,uB; varying vec3 vC;
    void main(){ vec4 wp=modelMatrix*vec4(position,1.); ${fio ? 'float k=exp(-dot(wp.xy-uDedo,wp.xy-uDedo)/(uRaio*uRaio)); wp.xy+=uPuxa*k; wp.y+=.012*sin(uT*1.6+wp.x*2.2); vC=uA;' : 'vC=mix(mix(uA0,uA,smoothstep(0.,40.,uOnda-aOrd)),uB,aRosa);'}
    wp.x+=aP*.012*sin(uT*2.+position.y*9.+aOrd); vA=(1.-aP*.75)*${fio ? '1.' : 'step(aOrd,uProg)'}; vec4 mv=viewMatrix*wp; vA*=1.-smoothstep(uNev.x*.6,mix(uNev.x,uNev.y,.45),-mv.z); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uLuz; varying vec3 vC; varying float vA; void main(){ gl_FragColor=vec4(mix(vC,vec3(1.),.35)*uLuz,vA*.5); #include <colorspace_fragment>
    }`.replace(' #include', '\n#include') });
}
let sem = 7; const sorte = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
function fiapo(pos, ap, o, nx, ny, nz, tam) { // 3 pontos, curvado
  const dx = (sorte() - .5) * 1.7, dy = (sorte() - .5) * 1.7, dz = (sorte() - .5) * 1.7, a = [o.x, o.y, o.z], b = [o.x + (nx + dx * .5) * tam * .55, o.y + (ny + dy * .5) * tam * .55, o.z + (nz + dz * .5) * tam * .55], c = [o.x + (nx * .75 + dx * 1.1) * tam, o.y + (ny * .75 + dy * 1.1) * tam, o.z + (nz * .75 + dz * 1.1) * tam];
  pos.push(...a, ...b, ...b, ...c); ap.push(0, .45, .45, 1);
}
const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), P = new T.Vector3(), Q = new T.Vector3();
// f(a, v) → Vector3; a = volta (0 = frente), v = 0..1 de baixo pra cima
export function casca({ f, w = .125, inv = false, rosa = null, mat, forro, ord0 = 0, geo = geoV, pelo = 0 }) {
  let len = 0; for (const a of [0, 1.57, 3.14, 4.71]) for (let i = 0; i < 24; i++) len += P.copy(f(a, i / 24)).distanceTo(Q.copy(f(a, (i + 1) / 24))) / 4;
  const rows = Math.max(3, Math.round(len / (w * .9))), M = [], ro = [], or = []; const linhas = [];
  for (let i = 0; i < rows; i++) {
    const k = inv ? rows - 1 - i : i, v = (k + .5) / rows;
    let C = 0; for (let j = 0; j < 24; j++) C += P.copy(f(j / 24 * 6.2832, v)).distanceTo(Q.copy(f((j + 1) / 24 * 6.2832, v)));
    const n = Math.max(5, Math.round(C / w));
    for (let j = 0; j < n; j++) {
      const a = ((j + (k % 2) * .5) / n) * Math.PI * 2; P.copy(f(a, v));
      X.copy(f(a + .02, v)).sub(f(a - .02, v)).normalize(); Y.copy(f(a, Math.min(1, v + .01))).sub(f(a, Math.max(0, v - .01))).normalize();
      Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X);
      M.push(new T.Matrix4().makeBasis(X.clone().multiplyScalar(C / n), Y.clone().multiplyScalar(w), Z.clone().multiplyScalar(w)).setPosition(P));
      ro.push(rosa ? rosa(P, a, v) : 0); or.push(ord0 + M.length);
    }
    linhas.push(M.length);
  }
  const g = new T.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  g.setAttribute('aOrd', new T.InstancedBufferAttribute(new Float32Array(or), 1)); g.setAttribute('aRosa', new T.InstancedBufferAttribute(new Float32Array(ro), 1));
  const mesh = new T.InstancedMesh(g, mat, M.length); M.forEach((m, i) => mesh.setMatrixAt(i, m)); mesh.frustumCulled = false; mesh.receiveShadow = true;
  let fp = null; if (pelo) { const ps = [], ap = [], oo = [], rr = [], cx = V(0, 0, 0), cz = V(0, 0, 0); M.forEach((m, i) => { X.setFromMatrixColumn(m, 0); Y.setFromMatrixColumn(m, 1); Z.setFromMatrixColumn(m, 2); cz.copy(Z).normalize(); for (let k = 0; k < pelo; k++) { cx.setFromMatrixPosition(m).addScaledVector(X, sorte() - .5).addScaledVector(Y, sorte() - .5).addScaledVector(Z, .22); fiapo(ps, ap, cx, cz.x, cz.y, cz.z, w * (.22 + sorte() * .42)); for (let q = 0; q < 4; q++) { oo.push(or[i]); rr.push(ro[i]); } } });
    const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); h.setAttribute('aP', new T.Float32BufferAttribute(ap, 1)); h.setAttribute('aOrd', new T.Float32BufferAttribute(oo, 1)); h.setAttribute('aRosa', new T.Float32BufferAttribute(rr, 1)); mat.userData.pelo ||= matPelo(mat.userData.u); fp = new T.LineSegments(h, mat.userData.pelo); fp.frustumCulled = false; }
  // forro: fecha os buracos, faz sombra e serve de alvo do toque
  const NA = 20, NV = Math.min(rows, 18), pos = [], idx = [];
  for (let i = 0; i <= NV; i++) { const v = inv ? 1 - i / NV : i / NV; for (let j = 0; j <= NA; j++) { const a = j / NA * 6.2832; P.copy(f(a, T.MathUtils.clamp(v, .002, .998))); X.copy(f(a + .02, v)).sub(f(a - .02, v)); Y.copy(f(a, Math.min(1, v + .02))).sub(f(a, Math.max(0, v - .02))); Z.crossVectors(X, Y); if (Z.lengthSq() > 1e-12) P.addScaledVector(Z.normalize(), -w * .1); pos.push(P.x, P.y, P.z); } }
  for (let i = 0; i < NV; i++) for (let j = 0; j < NA; j++) { const q = i * (NA + 1) + j, r = q + NA + 1; inv ? idx.push(q, r, q + 1, q + 1, r, r + 1) : idx.push(q, q + 1, r, q + 1, r + 1, r); }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); fg.setIndex(idx); fg.computeVertexNormals();
  const dentro = new T.Mesh(fg, forro); dentro.castShadow = true; dentro.receiveShadow = true;
  const grupo = new T.Group(); grupo.add(mesh, dentro); if (fp) mesh.add(fp);
  return { grupo, mesh, dentro, n: M.length, f, inv, ate(q) { mesh.visible = q > 0; mesh.count = Math.max(1, Math.min(M.length, Math.ceil(q))); if (fp) fp.geometry.setDrawRange(0, Math.max(0, Math.min(M.length, Math.floor(q) - 3)) * pelo * 4); const l = linhas.findIndex(x => x > q - 2), r = l < 0 ? rows : l; dentro.visible = r > 0; fg.setDrawRange(0, Math.floor(r / rows * NV) * NA * 6); },
    ponto(q, giro, out) { const k = T.MathUtils.clamp(q / M.length, 0, 1); return out.copy(f(giro, inv ? 1 - k : k)); } };
}
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const elips = (rx, ry, rz, fn) => (a, v) => { const h = -Math.PI / 2 + Math.PI * v; let r = Math.cos(h), y = Math.sin(h); if (fn) [r, y] = fn(r, y); return V(rx * r * Math.sin(a), ry * y, rz * r * Math.cos(a)); };

// tubo de lã (três cabos torcidos) por uma lista de pontos
export function tuboLa(pts, raio, seg, mat, rad = 10, torce = 9, pelo = 0) {
  const c = new T.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 1200; const L = c.getLength(), fr = c.computeFrenetFrames(seg, false);
  const pos = [], nor = [], ply = [], idx = [];
  for (let i = 0; i <= seg; i++) { const p = c.getPointAt(i / seg), n = fr.normals[i], b = fr.binormals[i]; const s = i / seg * L;
    for (let j = 0; j <= rad; j++) { const t = j / rad * 6.2832, ph = 3 * t - s * torce, r = raio * (1 + .13 * Math.cos(ph)), dn = .36 * Math.sin(ph); const cx = Math.cos(t), sx = Math.sin(t);
      pos.push(p.x + r * (cx * n.x + sx * b.x), p.y + r * (cx * n.y + sx * b.y), p.z + r * (cx * n.z + sx * b.z));
      const nx = cx - dn * -sx * -1, ny = sx + dn * cx; nor.push(nx * n.x + ny * b.x, nx * n.y + ny * b.y, nx * n.z + ny * b.z); ply.push(ph + 1.57); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('aPly', new T.Float32BufferAttribute(ply, 1)); g.setIndex(idx);
  const mesh = new T.Mesh(g, mat); mesh.frustumCulled = false;
  let fp = null; if (pelo) { const ps = [], ap = [], o = V(0, 0, 0); for (let i = 0; i < seg; i++) for (let k = 0; k < pelo; k++) { const q = (i * (rad + 1) + (sorte() * rad | 0)) * 3; fiapo(ps, ap, o.set(pos[q], pos[q + 1], pos[q + 2]), nor[q], nor[q + 1], nor[q + 2], raio * (.3 + sorte() * .55)); } const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); h.setAttribute('aP', new T.Float32BufferAttribute(ap, 1)); h.setAttribute('aOrd', new T.Float32BufferAttribute(new Float32Array(ap.length), 1)); fp = new T.LineSegments(h, matPelo(mat.userData.u, mat.userData.fio)); fp.frustumCulled = false; mesh.add(fp); }
  return { mesh, curva: c, seg, faixa(a, b) { if (fp) { const i = Math.round(a * seg), k = Math.round(b * seg); fp.geometry.setDrawRange(i * pelo * 4, Math.max(0, k - i) * pelo * 4); } const i = Math.round(a * seg), k = Math.round(b * seg); g.setDrawRange(i * rad * 6, Math.max(0, k - i) * rad * 6); } };
}
