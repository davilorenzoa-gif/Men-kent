// VARAL · cena 3D. Tudo depende de um só número, T (0 a 7), que vem da rolagem: subir desfaz.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import pecas from '../modelo/pecas.glb';
// roupas feitas no Tripo a partir de foto (blender/tripo.py deixou leves)
import gTenis from '../modelo/tenis2.glb'; import iTenis from '../modelo/tenis2.webp';
import gJeans from '../modelo/jeans.glb'; import iJeans from '../modelo/jeans.webp';
import gSocial from '../modelo/social.glb'; import iSocial from '../modelo/social.webp';
import CAM from '../modelo/camiseta.json';

const { PI, sin, cos, min, max, abs, floor, pow, hypot } = Math, TAU = PI * 2;
const lim = (v, a = 0, b = 1) => min(b, max(a, v)), lin = (t, a, b) => lim((t - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;
const S = (t, a, b) => { t = lin(t, a, b); return t * t * (3 - 2 * t); }, sai = x => 1 - pow(1 - x, 3), entra = x => x * x * x;
const V3 = THREE.Vector3, Q = THREE.Quaternion;
const TROCA = 3.62;                                   // a camiseta cobre a tela e o cenário muda atrás dela
const AZUL = 0x143ebb, LARANJA = 0xff692e, CEU = 0xe3f4ff, LEITE = 0xfffef7, TINTA = 0x102657;

// ---------- interpolação sem passar do ponto (PCHIP) ----------
function trilha(ks) {
  const t = ks.map(k => k[0]), n = ks[0].length - 1, m = [];
  for (let c = 1; c <= n; c++) {
    const d = t.slice(1).map((x, i) => (ks[i + 1][c] - ks[i][c]) / (x - t[i]));
    m.push(t.map((_, i) => i === 0 || i === t.length - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])));
  }
  return x => {
    x = lim(x, t[0], t.at(-1)); let i = 0; while (i < t.length - 2 && x > t[i + 1]) i++;
    const h = t[i + 1] - t[i], u = (x - t[i]) / h, u2 = u * u, u3 = u2 * u;
    return m.map((g, c) => (2 * u3 - 3 * u2 + 1) * ks[i][c + 1] + (u3 - 2 * u2 + u) * h * g[i] + (3 * u2 - 2 * u3) * ks[i + 1][c + 1] + (u3 - u2) * h * g[i + 1]);
  };
}
//            T     x    y    z     mira x  y   z   fov  lado(0 = centro, 1 = abre espaço pro texto)
const CAMERA = {
  largo: [trilha([[0, 0, .25, 9.5, 0, -.36, 0, 32, 1], [.55, .2, .3, 9.7, 0, -.38, 0, 32, 1], [1.15, 1.1, .7, 9.4, .25, -.35, 0, 34, 1], [1.6, .15, .12, 3.6, 0, 0, 0, 42, .35], [1.95, 0, 0, .66, 0, 0, -1, 62, 0], [3.62, 0, 0, .66, 0, 0, -1, 62, 0]]),
    trilha([[3.62, 0, .05, .5, 0, .05, 0, 62, 0], [4.02, -.55, -2.7, 5.6, .1, -.06, 0, 36, 1.05], [4.75, .5, -2.3, 5.8, .1, -.06, 0, 36, 1.05], [5.1, 0, .1, 4.7, 0, 0, 0, 38, .8], [5.85, .1, .1, 9.3, 0, .1, 0, 40, .8], [6.35, 0, 0, 18.5, 0, -.1, 8, 36, .95], [7, 0, 0, 21.6, 0, .15, 8, 32, .86]])],
  alto: [trilha([[0, 0, .25, 14.2, 0, -.38, 0, 32, 1], [.55, .1, .3, 14, 0, -.38, 0, 32, 1], [1.15, .8, .7, 13.2, .25, -.3, 0, 34, 1], [1.6, .1, .1, 4.4, 0, 0, 0, 42, .4], [1.95, 0, 0, .74, 0, 0, -1, 66, .25], [3.3, 0, 0, .74, 0, 0, -1, 66, .25], [3.62, 0, 0, .66, 0, 0, -1, 62, 0]]),
    trilha([[3.62, 0, .05, .5, 0, .05, 0, 62, 0], [4.02, -.5, -4, 6.6, 0, -.1, 0, 38, .8], [4.75, .4, -3.6, 6.8, 0, -.1, 0, 38, .8], [5.1, 0, .1, 6.6, 0, 0, 0, 40, .8], [5.85, .1, .1, 11, 0, .1, 0, 44, .8], [6.35, 0, 0, 22, 0, -.1, 8, 40, .9], [7, 0, 0, 27.5, 0, .25, 8, 34, 1]])],
};

export async function varal(canvas, op) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0, 0); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.08;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .02, 90);

  // ---------- luz: estúdio desenhado em código (sem baixar HDRI) ----------
  { const e = new THREE.Scene(), pl = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.ShaderMaterial({ side: 1, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=p.y*.5+.5;vec3 c=mix(vec3(.42,.52,.72),vec3(.78,.9,1.05),smoothstep(.1,.9,h));gl_FragColor=vec4(c*.82,1.);}' })));
    pl(7, 5, -7, 8, 7, 0xfff4e4, 7); pl(3, 9, 11, 3, 5, 0xe8f3ff, 4); pl(10, 2, 0, 12, -4, 0xffffff, 5); pl(2, 8, -12, 1, -3, 0xcfe4ff, 3);
    const p = new THREE.PMREMGenerator(r); cena.environment = p.fromScene(e, .03).texture; cena.environmentIntensity = .72; p.dispose(); }
  const sol = new THREE.DirectionalLight(0xfff1dc, 2.1); sol.castShadow = true; sol.shadow.mapSize.set(op.leve ? 1024 : 2048, op.leve ? 1024 : 2048); sol.shadow.radius = 7; sol.shadow.bias = -.0004; sol.shadow.normalBias = .025;
  Object.assign(sol.shadow.camera, { left: -4.6, right: 4.6, top: 4.6, bottom: -4.6, near: 1, far: 26 }); cena.add(sol, sol.target);

  // ---------- materiais ----------
  const bri = (c, o) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .34, clearcoat: .7, clearcoatRoughness: .22, ...o }), fos = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .72, ...o });
  const M = { esmalte: bri(0xfbf8ef, { roughness: .4 }), azul: bri(AZUL, { roughness: .3 }), laranja: bri(LARANJA, { roughness: .45, clearcoat: .35 }), branco: fos(0xfaf8f0, { roughness: .6 }), metal: new THREE.MeshStandardMaterial({ color: 0xc9d2dd, metalness: 1, roughness: .24 }), tinta: bri(TINTA, { roughness: .15 }), ceu: bri(0x9fd3f7, { roughness: .4, clearcoat: .4 }) };
  const abre = b => new Promise((ok, no) => { const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); l.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', q => ok(q.scene), no); });
  // modelo + foto dele, com a malha em números normais (dá pra dobrar e pendurar)
  const tripo = async (g, i, rough) => { const [q, bmp] = await Promise.all([abre(g), createImageBitmap(new Blob([i], { type: 'image/webp' }))]); let o; q.updateMatrixWorld(true); q.traverse(x => { if (x.isMesh) o = x; });
    const a = o.geometry, G2 = new THREE.BufferGeometry(), le = (n, k) => { const f = a.attributes[n], r2 = new Float32Array(f.count * k); for (let c = 0; c < f.count; c++) { r2[c * k] = f.getX(c); r2[c * k + 1] = f.getY(c); if (k > 2) r2[c * k + 2] = f.getZ(c); } return new THREE.BufferAttribute(r2, k); };
    G2.setAttribute('position', le('position', 3)); G2.setAttribute('normal', le('normal', 3)); G2.setAttribute('uv', le('uv', 2)); G2.setIndex(new THREE.BufferAttribute(new Uint32Array(a.index.array), 1)); G2.applyMatrix4(o.matrixWorld);
    const tx = new THREE.Texture(bmp); tx.flipY = false; tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; tx.needsUpdate = true; return { g: G2, tx, m: new THREE.MeshStandardMaterial({ map: tx, roughness: rough, side: 2 }) }; };
  const [glb, TT, TJ, TS] = await Promise.all([abre(pecas), tripo(gTenis, iTenis, .55), tripo(gJeans, iJeans, .9), tripo(gSocial, iSocial, .88)]);
  const cor = {}; glb.traverse(o => { if (o.isMesh) { const n = o.material.name, k = n + (o.geometry.attributes.color ? 'v' : ''); if (!cor[k]) { cor[k] = M[n].clone(); cor[k].vertexColors = !!o.geometry.attributes.color; } o.material = cor[k]; o.castShadow = o.receiveShadow = true; } });
  const peca = n => { const o = glb.getObjectByName(n); const g = new THREE.Group(); g.add(o.clone()); return g; };
  const malha = (g, m, s = true) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = s; return o; };
  const grupo = (...a) => { const g = new THREE.Group(); g.add(...a); return g; };

  // ---------- tubo que se move (pernas, braços, meia) ----------
  class Tubo {
    constructor(n, k, mat, raio, pinta) {
      this.n = n; this.k = k; this.raio = raio; const g = this.g = new THREE.BufferGeometry(), N = n * k, ix = [];
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      if (pinta) { const c = new Float32Array(N * 3); for (let i = 0; i < n; i++) { const q = pinta(i / (n - 1)); for (let j = 0; j < k; j++) q.toArray(c, (i * k + j) * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; ix.push(a, b, a + k, b, b + k, a + k); }
      g.setIndex(ix); this.m = malha(g, mat); this.m.frustumCulled = false; this.a = Array.from({ length: n }, () => new V3);
    }
    faz(f) {
      const { n, k, a } = this, P = this.g.attributes.position.array, NO = this.g.attributes.normal.array; for (let i = 0; i < n; i++) f(i / (n - 1), a[i]);
      const u = Tubo.u, w = Tubo.w, t = Tubo.t;
      for (let i = 0; i < n; i++) { t.subVectors(a[min(n - 1, i + 1)], a[max(0, i - 1)]).normalize(); u.set(.12, .1, 1).addScaledVector(t, -(.12 * t.x + .1 * t.y + t.z)).normalize(); w.crossVectors(t, u); const R = this.raio(i / (n - 1));
        for (let j = 0; j < k; j++) { const h = j / k * TAU, c = cos(h), s = sin(h), q = (i * k + j) * 3, x = u.x * c + w.x * s, y = u.y * c + w.y * s, z = u.z * c + w.z * s; NO[q] = x; NO[q + 1] = y; NO[q + 2] = z; P[q] = a[i].x + x * R; P[q + 1] = a[i].y + y * R; P[q + 2] = a[i].z + z * R; } }
      this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
    }
  }
  Tubo.u = new V3; Tubo.w = new V3; Tubo.t = new V3;

  // ---------- a lavadora ----------
  const CHAO = -2.1, lava = new THREE.Group(), tronco = new THREE.Group(), porta = peca('porta'), rosto = new THREE.Group(); lava.add(tronco); cena.add(lava);
  tronco.add(peca('corpo')); porta.position.set(-.86, 0, .83); porta.children[0].position.x += .86; tronco.add(porta);
  const vidro = malha(new THREE.SphereGeometry(1.5, 40, 16, 0, TAU, 0, .462), bri(0x0d2460, { roughness: .08, clearcoat: 1, clearcoatRoughness: .04, side: 2 }), false); vidro.rotation.x = PI / 2; vidro.position.set(.86, 0, -1.27); porta.add(vidro);
  rosto.position.set(.86, 0, .235); porta.add(rosto);
  const olho = new THREE.SphereGeometry(.078, 20, 16), mOlho = new THREE.MeshBasicMaterial({ color: LEITE }), olhos = [-1, 1].map(l => { const o = new THREE.Mesh(olho, mOlho); o.position.set(l * .21, .17, .02); o.scale.set(1, 1.45, .4); rosto.add(o); return o; });
  const cb = new THREE.Color(LEITE), cl = new THREE.Color(LARANJA);
  const meia = new Tubo(56, 14, fos(0xffffff, { vertexColors: true, roughness: .85 }), s => { const ponta = min(1, Math.sqrt(max(0, 1 - pow(lin(s, .93, 1), 2)))), punho = s < .05 ? 1.12 : 1; return (.064 + .012 * S(s, .55, .72) + .022 * Math.exp(-pow((s - .66) / .05, 2))) * punho * ponta + .0005; }, s => (s > .9 || (s > .6 && s < .72) || (s > .06 && s < .1) || (s > .14 && s < .18)) ? cl : cb);
  meia.m.castShadow = false; rosto.add(meia.m);
  const pernas = [-1, 1].map(l => { const t = new Tubo(16, 12, M.azul, () => .115); const p = grupo(malha(TT.g, TT.m)); p.children[0].scale.x = l; lava.add(t.m, p); return { t, p }; });
  const bracos = [-1, 1].map(l => { const t = new Tubo(16, 12, M.azul, () => .085), h = peca('luva'); h.children[0].scale.x *= -l; h.scale.setScalar(1.12); lava.add(t.m, h); return { t, h, l }; });
  // tambor
  const furo = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#e4ebf4'; x.fillRect(0, 0, 256, 128); for (const [px, py] of [[32, 32], [96, 32], [160, 32], [224, 32], [0, 96], [64, 96], [128, 96], [192, 96], [256, 96]]) { x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py + 2, 11, 0, 7); x.fill(); x.fillStyle = '#27406f'; x.beginPath(); x.arc(px, py, 9.5, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = 1000; t.colorSpace = 'srgb'; t.anisotropy = 8; return t; })();
  let mfu; const c0 = new THREE.Color(0xdfeaf8), c1 = new THREE.Color(0x2b6be6);
  const mt = new THREE.MeshStandardMaterial({ map: furo, metalness: .55, roughness: .36, side: 2, color: 0xdfeaf8 }), tambor = new THREE.Group(), R0 = .735;
  { const t1 = furo.clone(); t1.repeat.set(9, 5); mt.map = t1; const cil = malha(new THREE.CylinderGeometry(R0, R0, 1.86, 72, 1, true), mt); cil.rotation.x = PI / 2; cil.position.z = -.2; cil.castShadow = false;
    const t2 = furo.clone(); t2.repeat.set(14, 2); const mf = mt.clone(); mfu = mf; mf.map = t2; const fg = new THREE.RingGeometry(.2, R0, 72, 1), pu = fg.attributes.uv, pp = fg.attributes.position; for (let i = 0; i < pu.count; i++) pu.setXY(i, Math.atan2(pp.getY(i), pp.getX(i)) / TAU, hypot(pp.getX(i), pp.getY(i)) / R0); const fundo = malha(fg.toNonIndexed(), mf); 
    { const u = fundo.geometry.attributes.uv; for (let i = 0; i < u.count; i += 3) { const a = [0, 1, 2].map(k => u.getX(i + k)); if (max(...a) - min(...a) > .5) a.forEach((q, k) => q < 0 && u.setX(i + k, q + 1)); } }
    fundo.position.z = -1.12; const miolo = malha(new THREE.SphereGeometry(.24, 32, 12, 0, TAU, 0, PI / 2), M.metal); miolo.rotation.x = PI / 2; miolo.scale.y = .4; miolo.position.z = -1.12;
    tambor.add(cil, fundo, miolo); for (let i = 0; i < 3; i++) { const a = malha(new THREE.CapsuleGeometry(.075, 1.35, 6, 20), M.azul); a.rotation.x = PI / 2; a.position.set(cos(i * TAU / 3) * R0, sin(i * TAU / 3) * R0, -.35); a.scale.set(1.3, 1, 1.3); tambor.add(a); }
    tronco.add(tambor); }
  const borr = malha(new THREE.TorusGeometry(.72, .05, 16, 80), fos(0x2b56cf, { roughness: .5 })); borr.position.z = .74; tronco.add(borr);

  // ---------- camiseta ----------
  const bin = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
  const des = s => { const a = bin(s, Int16Array), f = new Float32Array(a.length); for (let i = 0; i < a.length; i++) f[i] = a[i] / 32767 * 2; return f; };
  const NV = CAM.n, repouso = des(CAM.pos), sim = {}; for (const k of ['tomba', 'varal']) { const c = CAM[k], B = des(c.base); for (let i = 0; i < B.length; i++) B[i] /= 2; sim[k] = { ...c, m: des(c.media), B }; }
  const gc = new THREE.BufferGeometry(), pc = new Float32Array(NV * 3); gc.setAttribute('position', new THREE.BufferAttribute(pc, 3)); gc.setAttribute('molde', new THREE.BufferAttribute(des(CAM.uv), 2)); gc.setAttribute('frente', new THREE.BufferAttribute(new Float32Array(bin(CAM.frente, Uint8Array)), 1)); gc.setIndex(new THREE.BufferAttribute(bin(CAM.tri, Uint16Array), 1));
  const estampa = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '800 190px Bricolage, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('varal', 256, 118); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; })();
  const uC = { vinco: { value: 1 }, faixa: { value: new V3(-9, -9, -9) }, lado: { value: new V3(1, -1, 1) }, molhada: { value: 0 }, estampa: { value: estampa } };
  const mC = new THREE.MeshPhysicalMaterial({ color: LARANJA, roughness: .86, side: 2, sheen: .5, sheenRoughness: .5, sheenColor: new THREE.Color(0xffb48c) });
  mC.onBeforeCompile = s => {
    Object.assign(s.uniforms, uC);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 molde;attribute float frente;varying vec2 vM;varying float vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=molde;vF=frente;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vM;varying float vF;uniform float vinco,molhada;uniform vec3 faixa,lado;uniform sampler2D estampa;
      float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
      float amassa(vec2 p){vec2 q=p+.22*vec2(nn(p*2.3),nn(p*2.3+7.));float a=0.,w=1.;for(int i=0;i<3;i++){float e=2.4+float(i)*2.1;mat2 m=mat2(cos(float(i)*1.1+.5),-sin(float(i)*1.1+.5),sin(float(i)*1.1+.5),cos(float(i)*1.1+.5));vec2 z=m*q;float n=1.-abs(2.*nn(z*vec2(e,e*.42)+float(i)*13.)-1.);n*=n;a+=w*n*n*(.35+.9*nn(q*1.7+float(i)*5.));w*=.72;}return a;}
      float passou(){vec3 y=vec3(1.31,.81,.31),d=(faixa-vM.x)*lado,k=smoothstep(0.,.12,d)*(1.-smoothstep(.27,.34,abs(vM.y-y)));return clamp(max(k.x,max(k.y,k.z)),0.,1.);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 trama=vM*150.;float px=length(fwidth(trama));float fio=(sin(trama.x*6.283)*sin(trama.y*6.283))*(1.-smoothstep(.2,.8,px));diffuseColor.rgb*=1.+.10*fio;
      float barra=vM.y;float ax=abs(vM.x);float cost=0.;{float w=fwidth(barra)*1.2+.0015;cost=max(cost,smoothstep(w,0.,abs(barra-.075)));}diffuseColor.rgb*=1.-.22*cost;
      if(vF>.5){vec2 e=(vM-vec2(.0,1.13))/vec2(.62,.31)+.5;if(e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.985,.93),texture2D(estampa,e).a*.97);}}
      if(!gl_FrontFacing==(vF>.5)){diffuseColor.rgb*=.98;}
      diffuseColor.rgb*=mix(1.,.72,molhada);float seco=vinco*(1.-passou());float am=amassa(vM*1.25);diffuseColor.rgb*=1.-.16*seco*(1.-am*.55);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.32,molhada);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);float h=am*seco*.05;float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float det=dot(dpx,r1);normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2));}`);
  };
  const camisa = new THREE.Mesh(gc, mC); camisa.castShadow = camisa.receiveShadow = true; camisa.frustumCulled = false; cena.add(camisa);
  const T1 = new Float32Array(NV * 3), T2 = new Float32Array(NV * 3), ctr = new V3;
  function quadro(s, f, out, laco) { f = laco ? ((f % s.n) + s.n) % s.n : lim(f, 0, s.n - 1.001); const i = floor(f), j = laco ? (i + 1) % s.n : i + 1, u = f - i, a = s.coef[i], b = s.coef[j]; out.set(s.m); for (let k = 0; k < s.k; k++) { const w = a[k] + (b[k] - a[k]) * u, o = k * NV * 3; for (let q = 0, n = NV * 3; q < n; q++) out[q] += w * s.B[o + q]; } const A = s.centro[i], B = s.centro[j]; ctr.set(mix(A[0], B[0], u), mix(A[1], B[1], u), mix(A[2], B[2], u)); }
  // e = { tomba: quadro, wt: peso do tombo, vento: quadro, wv: peso do vento, torce, chata }
  function veste(e) {
    const wt = e.wt || 0, wv = e.wv || 0, wr = 1 - wt - wv, ch = e.chata ?? 1; if (wt > 0) quadro(sim.tomba, e.tomba, T1, false); const ct = T1.c = ctr.clone(); if (wv > 0) quadro(sim.varal, e.vento, T2, true); const cv = ctr;
    const tw = e.torce || 0, ap = 1 - .62 * lim(abs(tw) / 5);
    for (let i = 0; i < NV; i++) { const q = i * 3; let x = repouso[q] * wr, y = repouso[q + 1] * wr, z = repouso[q + 2] * wr * ch; if (wt > 0) { x += T1[q] * wt; y += T1[q + 1] * wt; z += T1[q + 2] * wt; } if (wv > 0) { x += (T2[q] + cv.x) * wv; y += (T2[q + 1] + cv.y) * wv; z += (T2[q + 2] + cv.z) * wv; }
      if (tw) { const a = tw * y * 1.15 + (e.giro || 0), k = ap + (1 - ap) * pow(abs(y) / .85, 2.2) * .55, c = cos(a) * k, s = sin(a) * k, X = x * c - z * s; z = x * s + z * c; x = X; y *= 1.06; } else if (e.giro) { const c = cos(e.giro), s = sin(e.giro), X = x * c - z * s; z = x * s + z * c; x = X; }
      pc[q] = x; pc[q + 1] = y; pc[q + 2] = z; }
    gc.attributes.position.needsUpdate = true; gc.computeVertexNormals(); return ct;
  }

  // ---------- cenário 1: rua, cesto, nuvens ----------
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: 0x143e9b, opacity: .2 })); chao.rotation.x = -PI / 2; chao.position.y = CHAO; chao.receiveShadow = true; cena.add(chao);
  const bolo = (cs, m) => { const g = mergeGeometries(cs.map(([x, y, z, s]) => new THREE.IcosahedronGeometry(s, 4).translate(x, y, z))); return malha(g, m, false); };
  const mN = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xbfe2ff, emissiveIntensity: .32 });
  const nuv = [[[0, 0, 0, .7], [.8, -.12, .1, .55], [-.8, -.15, 0, .5], [.25, .3, -.1, .55], [1.35, -.25, 0, .35], [-1.3, -.27, .1, .33]], [[0, 0, 0, .6], [.7, -.1, .1, .42], [-.65, -.1, 0, .45], [-.1, .25, 0, .4]]];
  const nuvens = [[0, -5.2, 2.5, -7, 1.2], [1, 5.6, 3.1, -9, 1.4], [0, 8.2, -.3, -8, 1.3], [1, -7.6, -.8, -10, 1.6], [1, -.4, 4.6, -12, 1.5]].map(([k, x, y, z, s]) => { const m = bolo(nuv[k], mN); m.position.set(x, y, z); m.scale.setScalar(s); m.userData = { x, y, z }; cena.add(m); return m; });
  const cesto = peca('cesto'); const roupas = new THREE.Group(); [[0, .5, 0, .3, LEITE], [-.28, .48, .1, .24, AZUL], [.27, .5, -.1, .25, 0x8cccf5], [.1, .54, .18, .2, LARANJA], [-.1, .56, -.16, .2, 0xffc24d]].forEach(([x, y, z, s, c], i) => { const g = new THREE.IcosahedronGeometry(s, 5), p = g.attributes.position; for (let q = 0; q < p.count; q++) { const X = p.getX(q), Y = p.getY(q), Z = p.getZ(q), k = 1 + .16 * sin(X * 17 + i * 2) * sin(Z * 15 + i) + .08 * sin(Y * 31 + X * 22); p.setXYZ(q, X * k, Y * k * .7, Z * k); } g.computeVertexNormals(); const m = malha(g, fos(c, { roughness: .95 })); m.position.set(x, y, z); roupas.add(m); }); // dobra a peça num caminho: sai de dentro do cesto, passa por cima da borda e cai pra fora
  const dobra = (T0, esc, lado, x0, dentro, fora) => { const g = T0.g.clone(), p = g.attributes.position, R = .07, arco = PI * R; for (let q = 0; q < p.count; q++) { const x = p.getX(q) * esc, s0 = -p.getY(q) * esc - dentro, e = p.getZ(q) * esc * .55 + .02; let r0, y, nr, ny; if (s0 < 0) { r0 = -R; y = s0; nr = -1; ny = 0; } else if (s0 < arco) { const a = s0 / R; r0 = -R * cos(a); y = R * sin(a); nr = -cos(a); ny = sin(a); } else { r0 = R; y = -(s0 - arco); nr = 1; ny = 0; r0 += .1 * Math.pow((s0 - arco) / fora, 1.5); }
      p.setXYZ(q, x + .02 * sin(y * 9 + x * 5), y + ny * e, r0 + nr * e); } g.computeVertexNormals(); const m = malha(g, T0.m), c = grupo(m); c.rotation.y = lado; m.position.set(x0, 0, 0); return c; };
  const camCesto = dobra(TS, .56, 0, -.2, .4, .5), jeaCesto = dobra(TJ, .5, 0, .36, .5, .5); camCesto.position.set(0, .7, .55); jeaCesto.position.set(.02, .65, .43); roupas.add(camCesto, jeaCesto);
  cesto.add(roupas); cesto.scale.setScalar(1.15); cena.add(cesto);

  // ---------- cenário 2: água, bolhas e pingos ----------
  const uA = { t: { value: 0 }, nivel: { value: -1 }, agita: { value: 0 } }, ruido = 'float ond(float x,float t,float a){return a*(.022*sin(x*7.+t*2.1)+.014*sin(x*13.-t*3.3)+.03*sin(x*3.1+t*1.3));}';
  const corte = new THREE.Mesh(new THREE.CircleGeometry(R0, 64), new THREE.ShaderMaterial({ uniforms: uA, transparent: true, depthWrite: false, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform float t,nivel,agita;${ruido}
    float ca(vec2 q){float v=1e3;for(int i=0;i<3;i++){float a=float(i)*2.1;q+=.35*vec2(sin(q.y*2.+t*.9+a),cos(q.x*2.2-t*.7+a));v=min(v,abs(sin(q.x)+cos(q.y)));}return pow(1.-clamp(v,0.,1.),7.);}
    void main(){float y=nivel+ond(p.x,t,1.+agita)-p.y;if(y<0.)discard;float f=clamp(y/1.1,0.,1.);vec3 c=mix(vec3(.24,.62,.98),vec3(.03,.16,.68),f);float k=ca(p*9.);c+=vec3(.5,.8,1.)*k*.34*(1.-f*.6);float raio=pow(.5+.5*sin(p.x*9.+p.y*3.+t*.6),6.);c+=vec3(.25,.4,.5)*raio*.22*(1.-f);
    float m=smoothstep(.022,.0,y);c=mix(c,vec3(.93,.985,1.),m);gl_FragColor=vec4(c,mix(mix(.2,.36,f)+k*.16,.95,m));
    #include <colorspace_fragment>
    }` })); corte.position.z = .3; corte.renderOrder = 6;
  const sup = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.42, 40, 30).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: uA, transparent: true, side: 2, depthWrite: false, vertexShader: `uniform float t,nivel,agita;varying vec3 n;varying vec3 w;${ruido}float H(vec2 q){return ond(q.x,t,1.+agita)+(1.+agita)*.016*sin(q.y*11.+t*2.4+q.x*4.)*smoothstep(.71,.4,q.y);}
    void main(){vec3 p=position;float h=H(p.xz),e=.02;n=normalize(vec3(h-H(p.xz+vec2(e,0)),e,h-H(p.xz+vec2(0,e))));p.y=nivel+h;p.x*=1.;w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec3 n;varying vec3 w;void main(){if(length(w.xy)>${R0})discard;float s=pow(max(0.,dot(n,normalize(vec3(.3,.9,.6)))),18.);float f=1.-abs(n.y);vec3 c=mix(vec3(.36,.72,.98),vec3(.82,.95,1.),clamp(f*2.2+s*.35,0.,1.));gl_FragColor=vec4(c,.72);
    #include <colorspace_fragment>
    }` })); sup.position.z = -.41; sup.renderOrder = 5; sup.frustumCulled = false;
  const agua = grupo(sup, corte); tronco.add(agua);
  const mB = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(normalMatrix*mat3(instanceMatrix)*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n;varying vec3 v;void main(){vec3 N=normalize(n);float f=pow(1.-max(0.,dot(N,normalize(v))),2.2);float s=smoothstep(.965,.985,dot(N,normalize(vec3(-.45,.62,.64))))+.5*smoothstep(.975,.99,dot(N,normalize(vec3(.5,-.5,.7))));vec3 ir=.5+.5*cos(6.28*(f*1.1+N.y*.35+vec3(0.,.33,.62)));vec3 c=mix(vec3(.75,.92,1.),ir,.28*f)+s;gl_FragColor=vec4(c,clamp(.07+f*.85+s,0.,1.));\n#include <colorspace_fragment>\n}' });
  const NB = op.leve ? 60 : 90, bolhas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 16), mB, NB); bolhas.frustumCulled = false; bolhas.renderOrder = 7; cena.add(bolhas);
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), sb = Array.from({ length: NB }, () => ({ a: rnd() * TAU, r: Math.sqrt(rnd()), s: .008 + .03 * pow(rnd(), 3), v: .5 + rnd(), f: rnd(), z: rnd() }));
  const NP = op.leve ? 90 : 150, pingos = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0x8fd0ff, roughness: .05, clearcoat: 1, transparent: true, opacity: .85 }), NP); pingos.frustumCulled = false; cena.add(pingos);
  const sp = Array.from({ length: NP }, () => ({ a: rnd() * TAU, y: rnd() * 1 - .5, t: rnd(), v: .7 + rnd() * .8, s: .006 + rnd() * .013, z: rnd() - .5 }));

  // ---------- cenário 3: passadoria ----------
  const tabua = malha((() => { const s = new THREE.Shape(), w = 1.9, h = 1.12, q = .5; s.moveTo(-w + q, -h); s.lineTo(w - q, -h); s.quadraticCurveTo(w, -h, w, -h + q); s.lineTo(w, h - q); s.quadraticCurveTo(w, h, w - q, h); s.lineTo(-w + q, h); s.quadraticCurveTo(-w, h, -w, h - q); s.lineTo(-w, -h + q); s.quadraticCurveTo(-w, -h, -w + q, -h); return new THREE.ExtrudeGeometry(s, { depth: .08, bevelSize: .07, bevelThickness: .06, bevelSegments: 6, curveSegments: 20 }).translate(0, 0, -.2); })(), fos(0xffffff, { roughness: .95 }));
  tabua.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position.xy;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vO;').replace('#include <color_fragment>', '#include <color_fragment>\n{vec2 q=vO*4.2;q.x+=.5*mod(floor(q.y),2.);vec2 g=fract(q)-.5;float w=fwidth(q.x);float d=smoothstep(.17+w,.17-w,length(g));diffuseColor.rgb=mix(vec3(.80,.915,1.),vec3(1.,.995,.94),d);}'); };
  const ferro = grupo(peca('ferro')), fr = new THREE.Group(); ferro.children[0].rotation.x = PI / 2; fr.add(ferro); ferro.scale.setScalar(1.12); 
  const mV = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? 20 : 0, g = x.createRadialGradient(64 + cos(a) * q, 64 + sin(a) * q, 0, 64 + cos(a) * q, 64 + sin(a) * q, 40); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return new THREE.CanvasTexture(c); })();
  const vapor = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mV, transparent: true, depthWrite: false, rotation: i })); s.renderOrder = 8; return s; });
  const passa = grupo(tabua, fr, ...vapor); cena.add(passa);
  function caminho(k) { // 3 passadas: direita, esquerda, direita
    const y = [.5, 0, -.5], P = []; const t = lim(k, 0, 1) * 3.0, i = min(2, floor(t)), u = t - i, ida = i % 2 ? -1 : 1, x = mix(-1.34, 1.34, S(u, .04, .86)) * ida;
    const vira = S(u, .84, 1), yy = i < 2 ? mix(y[i], y[i + 1], vira) : y[2]; return { x, y: yy, i, u, ida, ang: (i % 2 ? PI : 0) + (i < 2 ? vira * PI * (i ? 1 : 1) : 0) };
  }

  // ---------- cenário 4: varal ----------
  const varalG = new THREE.Group(); cena.add(varalG);
  const uV = { t: { value: 0 }, forca: { value: 1 } };
  const lencol = (w, h, tipo, c1, c2, fase) => { const m = new THREE.MeshStandardMaterial({ color: c1, roughness: .92, side: 2 }); m.customProgramCacheKey = () => 'pano-' + tipo; m.onBeforeCompile = s => { Object.assign(s.uniforms, uV, { fase: { value: fase }, dim: { value: new THREE.Vector2(w, h) }, c2: { value: new THREE.Color(c2) } });
      const o = 'uniform float t,forca,fase;uniform vec2 dim;varying vec2 vU;\nvec3 pano(vec2 u){float d=1.-u.y,x=(u.x-.5)*dim.x;float pr=(u.x*4.);float cai=.05*(1.-abs(sin(pr*3.14159)))*(1.-d);float a=forca*d*(.35+.65*d);float z=a*(.34*sin(x*1.3-t*1.9+fase)+.13*sin(x*3.4+d*2.6-t*3.1+fase*2.))+forca*d*d*(.28+.22*sin(t*.9+fase))+.045*sin(x*9.+fase)*(1.-d*.6);return vec3(x*(1.-.03*d),(u.y-1.)*dim.y+cai-a*.1,z);}\n';
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + o).replace('#include <beginnormal_vertex>', 'vU=uv;vec3 P0=pano(uv);vec3 objectNormal=normalize(cross(pano(uv+vec2(.01,0.))-P0,pano(uv+vec2(0.,.01))-P0));').replace('#include <begin_vertex>', 'vec3 transformed=P0;');
      const pad = { liso: '0.', listra: 'smoothstep(-w,w,abs(fract(q.x*1.6)-.5)-.25)', xadrez: '.5*(step(.5,fract(q.x*1.7))+step(.5,fract(q.y*1.7)))', bolinha: 'smoothstep(.2+w,.2-w,length(fract(q*2.2)-.5))' }[tipo];
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 dim;uniform vec3 c2;varying vec2 vU;').replace('#include <color_fragment>', `#include <color_fragment>\n{vec2 q=vU*dim;float w=fwidth(q.x)*2.5;diffuseColor.rgb=mix(diffuseColor.rgb,c2,${pad});float b=min(min(q.x,dim.x-q.x),q.y);diffuseColor.rgb*=1.-.12*smoothstep(.012,.0,abs(b-.07));}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.16;'); };
    const o = malha(new THREE.PlaneGeometry(w, h, 40, 28), m); o.frustumCulled = false; return o; };
  const corda = (z, y) => { const c = new THREE.CatmullRomCurve3([-14, -7, 0, 7, 14].map(x => new V3(x, y + .004 * x * x, z))); return malha(new THREE.TubeGeometry(c, 60, .016, 8), fos(0xffffff, { roughness: .6 }), false); };
  const RY = .745, prega = (g, x, y, z = 0) => { const p = peca('pregador'); p.position.set(x, y, z); g.add(p); return p; };
  // peça do Tripo no varal: presa em cima, o vento cresce pra baixo
  const veste3d = (T0, x, y, z, esc, larg, fase) => { const m = T0.m.clone(); m.customProgramCacheKey = () => 'tripo-varal'; m.onBeforeCompile = s => { Object.assign(s.uniforms, uV, { fase: { value: fase } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float t,forca,fase;').replace('#include <begin_vertex>', 'vec3 transformed=position;{float d=max(0.,-position.y);transformed.z+=forca*d*(.09+.13*sin(t*1.5+fase)+.07*sin(position.x*3.+d*2.2-t*2.7+fase));transformed.x+=forca*d*.035*sin(t*1.1+fase*2.);}'); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.14;'); };
    const o = malha(T0.g, m); o.scale.setScalar(esc); o.frustumCulled = false; const g = grupo(o); prega(g, -larg, -.02); prega(g, larg, -.02); g.position.set(x, y, z); varalG.add(g); return g; };
  const pano = (x, y, z, w, h, ...r2) => { const g = new THREE.Group(); g.add(lencol(w, h, ...r2)); prega(g, -w / 2 + .1, .02); prega(g, w / 2 - .1, .02); if (w > 1.6) prega(g, 0, .02); g.position.set(x, y, z); g.userData.x = x; varalG.add(g); return g; };
  const L1 = 1.35, L2 = 1.75;
  varalG.add(corda(0, RY), corda(-3, 1.5), corda(3.1, L1), corda(5.6, L2));
  pano(-2.35, RY + .03, 0, 1.9, 1.9, 'liso', 0xffffff, 0xffffff, 1); veste3d(TS, 2.35, RY + .1, 0, 1.05, .3, 2); pano(4.5, RY + .03, 0, 1.8, 1.9, 'liso', 0xffffff, 0xffffff, 3); pano(-4.5, RY + .06, 0, 1.7, 1.8, 'listra', LEITE, 0x8cccf5, 4);
  veste3d(TJ, -1.15, 1.53, -3, 1.05, .5, 5); pano(3.4, 1.53, -3, 2, 1.7, 'listra', LEITE, LARANJA, 6); pano(6.6, 1.6, -3, 1.6, 1.9, 'liso', 0xffffff, 0xffffff, 1.4); pano(-5.4, 1.6, -3, 2.2, 1.8, 'xadrez', 0x9fd3f7, 0xffffff, 2.2);
  pano(-3.5, L1 + .04, 3.1, 2.5, 2.7, 'liso', 0xffffff, 0xffffff, 2.6); pano(3.7, L1 + .04, 3.1, 2.5, 2.5, 'listra', LEITE, 0x8cccf5, 3.7);
  const cortina = pano(0, L2 + .03, 5.6, 4.4, 4.4, 'bolinha', LEITE, LARANJA, 5.1), lat = pano(-4.6, L2 + .05, 5.6, 2.4, 2.9, 'xadrez', AZUL, 0x5f86ea, .7);
  const pregs = [prega(varalG, -.44, .74), prega(varalG, .44, .74)];

  // ---------- cenário 5: a sua porta, vista de dentro ----------
  const casa = new THREE.Group(); cena.add(casa); const ZP = 11, LP = 1.95, HP = 2.75;
  { const mp = new THREE.MeshBasicMaterial({ color: LEITE, toneMapped: false }), p = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mp); m.position.set(x, y, ZP); casa.add(m); };
    p(30, 24, -LP - 15, 0); p(30, 24, LP + 15, 0); p(LP * 2, 16, 0, HP + 8); p(60, 20, 0, CHAO - .02 - 10);
    const cx = (w, h, d, x, y, z, m) => { const o = malha(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); casa.add(o); return o; }, ar = bri(AZUL, { roughness: .45 });
    const H = HP - CHAO; for (const l of [-1, 1]) cx(.2, H + .1, .42, l * (LP + .02), CHAO + H / 2, ZP - .1, ar); cx(LP * 2 + .24, .2, .42, 0, HP + .02, ZP - .1, ar);
    const fol = new THREE.Group(); fol.position.set(-LP + .1, CHAO + .02, ZP - .3); const fo = malha(new THREE.BoxGeometry(LP * 2 - .2, H - .12, .12), bri(LARANJA, { roughness: .5 })); fo.position.set(LP - .1, H / 2, 0); fol.add(fo); const ma = malha(new THREE.SphereGeometry(.11, 24, 16), M.metal); ma.position.set(LP * 2 - .5, H * .46, .16); fol.add(ma); const ma2 = ma.clone(); ma2.position.z = -.16; fol.add(ma2); fol.rotation.y = 1.78; casa.add(fol);
    const cap = malha(new THREE.BoxGeometry(2.5, .06, 1.1), fos(0xffc24d, { roughness: 1 })); cap.position.set(0, CHAO + .03, ZP - 1.1); casa.add(cap); }
  const cabide = grupo(peca('cabide')); cena.add(cabide);

  // ---------- quadro ----------
  const est = { T: 0, tempo: 0, mx: 0, my: 0, ex: 0, ey: 0, pulo: 9, ab: 0, vel: 0 }; const tmp = new V3, m4 = new THREE.Matrix4, qq = new Q, um = new V3(1, 1, 1), ey = new THREE.Euler; let W = 1, H = 1, alto = false;
  const bez = (t, a, b, c, d) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  // corrida: fase em voltas; amp 0 parada → 1 correndo
  function poe(o) {
    const { x, z, amp, fase, ang, inclina = 0, sobe = 0, dir = 1 } = o, t = est.tempo; lava.position.set(x, 0, z); lava.rotation.y = ang;
    const bob = amp * .13 * abs(sin(fase * TAU)) + (1 - amp) * .02 * sin(t * 2.3) + sobe; tronco.position.set(0, bob, 0); tronco.rotation.set(-.02 + est.ey * .05 * (1 - amp), est.ex * .1 * (1 - amp), -inclina + amp * .05 * sin(fase * TAU) + (1 - amp) * .012 * sin(t * 1.15)); tronco.scale.set(1 + (1 - amp) * .006 * sin(t * 2.3), 1 - (1 - amp) * .008 * sin(t * 2.3), 1);
    pernas.forEach(({ t: tb, p }, i) => { const l = i ? 1 : -1, f = fase * TAU + (i ? PI : 0), hx = l * .46, hy = -1 + bob, fx = hx + dir * amp * .62 * cos(f) + l * .1, bate = (1 - amp) * (i ? max(0, sin(t * 4.6)) * .09 * (sin(t * .7) > .2 ? 1 : 0) : 0), fy = CHAO + .5 + amp * .5 * max(0, sin(f)) + sobe * .8, fz = .12 + (i ? .05 : -.05);
      p.position.set(fx, fy, fz); const ab = mix(l * .32, 1.15 * dir, amp); ey.set(-bate * 1.6, ab, 0, 'YXZ'); p.quaternion.setFromEuler(ey); if (amp > 0) { qq.setFromAxisAngle(tmp.set(0, 0, 1), dir * amp * (.5 * sin(f - .9) - .1)); p.quaternion.premultiply(qq); }
      const jx = (hx + fx) / 2 + dir * amp * .34 * max(0, sin(f + .4)) + l * .05, jy = (hy + fy) / 2 + amp * .12; tb.faz((s, v) => { const u = 1 - s; v.set(u * u * hx + 2 * u * s * jx + s * s * fx, u * u * hy + 2 * u * s * jy + s * s * (fy + .02), u * u * 0 + 2 * u * s * .1 + s * s * (fz - .1)); }); });
    bracos.forEach(({ t: tb, h, l }, i) => { const f = fase * TAU + (i ? 0 : PI), sx = l * .97, sy = .1 + bob, m = o.mao?.[i]; let hx = l * mix(1.5, 1.42, amp), hy = mix(-.42, -.1, amp) + bob + amp * .34 * sin(f) + (1 - amp) * .04 * sin(t * 2.3 + l), hz = .25 + amp * .3 * cos(f), rz = -l * mix(2.6, .5, amp), rx = 0;
      if (o.aceno && l > 0) { const a = o.aceno; hx = mix(hx, 1.62, a); hy = mix(hy, .72 + bob, a); rz = mix(rz, -.25 + .35 * sin(t * 8) * a, a); } if (m) { hx = mix(hx, m[0], m[3]); hy = mix(hy, m[1] + bob, m[3]); hz = mix(hz, m[2], m[3]); rz = mix(rz, m[4], m[3]); }
      h.position.set(hx, hy, hz); h.rotation.set(rx, 0, rz); const px = hx + sin(rz) * .15, py = hy - cos(rz) * .15, jx = sx + l * .42, jy = min(sy, hy) - .12 + (hy > sy ? .1 : -.02); tb.faz((s, v) => { const u = 1 - s; v.set(u * u * sx + 2 * u * s * jx + s * s * px, u * u * sy + 2 * u * s * jy + s * s * py, 2 * u * s * hz * .4 + s * s * hz); }); });
  }
  function cara(k) { // k: 0 meia chegando → 1 sorriso
    const t = est.tempo, q = 1 + 2.2 * pow(k - 1, 3) + 1.2 * pow(k - 1, 2), g = lim(q, 0, 1.12); meia.faz((s, v) => { const a = mix(-2.62, -.36, s / .72); let x, y, z = .02; if (s < .72) { x = .33 * cos(a); y = -.02 + .3 * sin(a) + .0; } else { const u = (s - .72) / .28; x = .33 * cos(-.36) + .035 * sin(u * 2) + .0; y = -.02 + .3 * sin(-.36) + .2 * u; x += .05 * u; } const fx = 3.6 * (1 - k) + (s - .5) * 1.5, fy = 1.1 * (1 - k) + .16 * sin(s * 7 - k * 16) , fz = 1.5 * (1 - k) + .2; v.set(mix(fx, x, g), mix(fy, y, g), mix(fz, z, g)); });
    const pis = (t % 4.3) > 4.16 || (t % 4.3 > 3.82 && t % 4.3 < 3.92) ? .12 : 1; olhos.forEach((o, i) => { o.scale.y = 1.45 * pis * sai(lin(k, .25, .6)); o.scale.x = sai(lin(k, .25, .6)); o.position.x = (i ? .21 : -.21) + est.ex * .06; o.position.y = .17 + est.ey * .05; }); rosto.position.x = .86 + est.ex * .03; rosto.position.y = est.ey * .025;
  }

  function desenha() {
    const T = est.T, t = est.tempo, antes = T < TROCA, [cx, cy, cz, tx, ty, tz, fov, lado] = CAMERA[alto ? 'alto' : 'largo'][antes ? 0 : 1](T), rua = antes, noTambor = T > 1.7 && antes, dePassar = T >= TROCA && T < 5.35, noVaral = T > 4.6, naPorta = T > 5.5;
    cam.fov = fov; cam.position.set(cx + est.ex * .12 * (noTambor ? .3 : 1), cy + est.ey * .08 * (noTambor ? .3 : 1), cz); cam.lookAt(tx, ty, tz);
    const ox = alto ? 0 : -.2 * lado * min(1, W / H / 1.35), oy = alto ? -.15 * lado : -.015; cam.setViewOffset(W, H, ox * W, oy * H, W, H); cam.zoom = H < 640 && alto ? mix(1, .86, lado) : 1; cam.updateProjectionMatrix();
    // sol acompanha o assunto
    const sz = naPorta ? 7.5 * S(T, 5.6, 6.1) : 0; sol.position.set(-4.2, 7.5, 7.5 + sz); sol.target.position.set(0, -.4, sz);
    chao.visible = !dePassar || T > 5.1; chao.material.opacity = antes ? .2 : .2 * S(T, 5.2, 5.7);
    lava.visible = rua || T > 5.9; nuvens.forEach((n, i) => { n.visible = T < 1.95 || T > 4.7; const u = n.userData; n.position.set(u.x * (T > 3 ? 1.35 : 1) + .35 * sin(t * .13 + i * 2), u.y + .08 * sin(t * .4 + i) + (T > 3 ? 1.2 - 5 * (1 - S(T, 4.7, 5.2)) : 0), u.z); });
    cesto.visible = T < 1.95; bolhas.visible = T > 1.75 && T < 3.95; pingos.visible = T > 2.55 && T < TROCA; agua.visible = noTambor; { const k = noTambor ? S(T, 1.95, 2.3) * (1 - S(T, 2.62, 2.95)) : 0; mt.color.copy(c0).lerp(c1, k); mfu.color.copy(mt.color); } passa.visible = dePassar; varalG.visible = noVaral; casa.visible = T > 5.75; cabide.visible = false; tambor.visible = borr.visible = T < TROCA;
    sol.intensity = 1.9; cena.environmentIntensity = noTambor ? 1.25 : 1.08;
    if (rua) { // chega correndo, freia, a meia vira sorriso
      const a = est.ab, ch = sai(lin(a, 0, .62)), corre = 1 - S(a, .42, .66), bx = mix(alto ? 5 : 8.5, 0, ch), freia = S(a, .4, .6) * (1 - S(a, .6, .86)), pl = est.pulo < 1 ? sin(est.pulo * PI) * .5 : 0;
      const abre = S(T, .55, .98); poe({ x: bx, z: 0, dir: -1, amp: corre, fase: a * 3.4, ang: mix(-.42, 0, S(a, .4, .72)) + (alto ? .0 : -.1) * (1 - S(T, .5, 1.3)), inclina: -corre * .14 + freia * .15, sobe: pl, aceno: S(a, .74, .86) * (1 - S(a, .95, 1)) || (pl ? 1 : 0), mao: [null, [1.5, -.72, .8, S(T, .4, .8) * (1 - S(T, 1.3, 1.6)), -2.2]] });
      cara(S(a, .5, .86)); porta.rotation.y = -2.25 * abre;
      const ce = sai(lin(T, .12, .6)); cesto.position.set(mix(alto ? 5.5 : 9, 1.72, ce), CHAO, mix(1.2, 1.5, ce)); cesto.rotation.y = -.35 + (1 - ce) * 1.4; cesto.rotation.z = .1 * sin(ce * PI);
      tambor.rotation.z = -mix(0, 7, lin(T, 1.6, 2.6)) - 26 * entra(lin(T, 2.5, 3.6)) - (noTambor ? t * .25 : 0);
    } else if (lava.visible) {
      const k = sai(lin(T, 5.95, 6.55)), corre = 1 - S(T, 6.35, 6.6); poe({ x: mix(6.5, .28, k), z: 8.7, dir: -1, amp: corre, fase: T * 5.2, ang: mix(-.5, .06, S(T, 6.3, 6.6)), inclina: -corre * .14 + .1 * sin(lin(T, 6.4, 6.8) * PI), mao: [[-1.42, .98, .55, 1, .35], null], aceno: S(T, 6.55, 6.75) }); cara(1); porta.rotation.y = 0; tambor.rotation.z = 0;
    }
    // camiseta em cada cena
    uC.molhada.value = S(T, 1.95, 2.2) * (1 - S(T, 3.05, 3.5)); uC.vinco.value = antes ? .35 + .65 * S(T, 2.5, 3.4) : 1; camisa.rotation.set(0, 0, 0); camisa.visible = true;
    if (T < .5) camisa.visible = false;
    if (antes) { uC.faixa.value.set(-9, 9, -9);
      const v = lin(T, .52, 1.62), e = v * v * (3 - 2 * v), dentro = S(T, 1.45, 1.75), qd = mix(0, 9, v) + 27 * lin(T, 1.5, 2.72), w = 1 - S(T, 2.52, 2.8), torce = 6.2 * S(T, 2.62, 3.02) * (1 - S(T, 3.1, 3.42)), giro = (S(T, 2.55, 3.55)) * TAU * 3;
      const ct = veste({ tomba: qd, wt: w, torce, giro: w < 1 ? giro : 0, chata: .8 }), esc = mix(mix(.55, .95, sin(v * PI)), .62, dentro), vem = S(T, 3.24, TROCA);
      const X = bez(e, 1.75, 2.3, alto ? .3 : .9, 0), Y = bez(e, -1.55, 1.1, 1.1, 0), Z = bez(e, 1.5, alto ? 6.4 : 5.2, 3.4, -.42);
      camisa.scale.setScalar(esc); camisa.position.set(X + ct.x * esc * dentro * w * (alto ? .3 : 1), Y + ct.y * esc * dentro * w * (alto ? .8 : 1) + .03 * (1 - w), Z + mix(0, (alto ? .66 : .66) - .3 + .42, vem)); camisa.rotation.z = (1 - dentro) * (-1.6 + v * 3) + vem * 0; camisa.rotation.x = (1 - dentro) * .6 * sin(v * 5);
      if (w < 1) camisa.position.z += .03 * sin(T * 40) * S(T, 2.7, 3) * (1 - S(T, 3.05, 3.2));
      if (T > 3.45) camisa.position.y += .0;
    } else if (T < 5.98) {
      const solta = S(T, 4.78, 5.12), k = lin(T, 3.92, 4.72); veste({ vento: t * 15, wv: solta, chata: mix(.28, 1, solta) }); camisa.scale.setScalar(1); camisa.position.set(0, 0, 0);
      const c = caminho(k), F = uC.faixa.value; ['x', 'y', 'z'].forEach((n, i) => { const id = i % 2 ? -1 : 1; F[n] = k >= 1 || c.i > i ? 9 * id : c.i === i ? c.x + .1 * id : -9 * id; }); uC.lado.value.set(1, -1, 1);
      if (dePassar) { const ch = S(T, 3.72, 3.93), vai = S(T, 4.68, 4.92); fr.position.set(c.x + (1 - ch) * -2.6 + vai * 3, c.y + vai * .8, .05 + (1 - ch) * 1.2 + vai * 2 + .1 * sin(lin(c.u, .84, 1) * PI) * (c.i < 2 ? 1 : 0)); fr.rotation.z = c.ang; ferro.rotation.y = -.3 * vai - .3 * (1 - ch);
        tabua.position.set(0, -S(T, 4.76, 5.2) * 7, -.0 - S(T, 4.76, 5.1) * 2.5); const lig = ch * (1 - vai); vapor.forEach((s, i) => { const u = (t * .55 + i / 16) % 1, a = i * 2.4; s.position.set(fr.position.x - cos(c.ang) * .3 + cos(a) * (.25 + u * .5), fr.position.y + sin(a) * .2 + u * .7, .12 + u * .8); s.scale.setScalar(.25 + u * 1.1); s.material.opacity = lig * sin(u * PI) * .85; s.visible = lig > .01; }); }
    } else { // no cabide, na mão da lavadora
      camisa.visible = cabide.visible = true; uC.faixa.value.set(9, -9, 9); veste({ vento: t * 9, wv: .45, chata: .8 }); const h = bracos[0].h; h.updateWorldMatrix(true, false); tmp.set(0, .2, .1).applyMatrix4(h.matrixWorld); const e = .92, bal = .1 * sin(T * 9) * (1 - S(T, 6.6, 6.95)) + .02 * sin(t * 1.4); cabide.position.set(tmp.x, tmp.y - .4 * e, tmp.z + .12); cabide.rotation.set(0, .18, bal); cabide.scale.setScalar(e); camisa.scale.setScalar(e); camisa.rotation.set(0, .18, bal); camisa.position.set(tmp.x + sin(bal) * 1.1, tmp.y - (.4 + .81) * e, tmp.z + .12);
    }
    if (noVaral) { uV.t.value = t; uV.forca.value = .75 + min(.7, abs(est.vel) * .5); const en = S(T, 4.72, 5.05); varalG.position.y = (1 - en) * 3.4; const lg = S(T, 4.98, 5.12); pregs.forEach((p, i) => { p.position.y = .74 + (1 - lg) * 2.2 - varalG.position.y * 1; p.visible = T < 5.98; });
      const cw = lin(T, 5.58, 6.3); cortina.position.x = mix(alto ? 5.5 : 9.5, alto ? -7 : -11, cw * cw * (3 - 2 * cw)); lat.visible = T > 5.4; varalG.children.forEach(o => { if (o.userData.x !== undefined && o !== cortina) o.position.x = o.userData.x + .03 * sin(t + o.userData.x); }); }
    // água, bolhas, pingos
    if (noTambor) { const sobe = S(T, 1.92, 2.45), desce = S(T, 2.62, 2.95); uA.t.value = t + T * 3; uA.nivel.value = mix(mix(-.9, .98, sobe), -.95, desce); uA.agita.value = 1.5 * sin(sobe * PI) + 2 * sin(desce * PI); corte.position.z = min(.32, cam.position.z - .16); }
    if (bolhas.visible) { const expl = lin(T, 3.12, TROCA + .3), nv = uA.nivel.value, viva = S(T, 1.95, 2.3) * (1 - S(T, 2.7, 2.9)), e2 = sai(expl); for (let i = 0; i < NB; i++) { const b = sb[i]; let x, y, z, s;
        if (T < 3.12) { const u = (t * .22 * b.v + b.f + T * .5) % 1; x = b.r * .66 * cos(b.a) + .02 * sin(t * 3 + i); y = mix(-.72, min(nv, .75), u); z = -.7 + b.z * .95; s = b.s * viva * lim(u * 6) * (hypot(x, y) < .72 ? 1 : 0); if (T > 2.6 && y > nv) s = 0; }
        else { const d = e2 * b.v, cz2 = antes ? 0 : -.16; x = cos(b.a) * (.12 + d * .8) * b.r; y = sin(b.a) * (.12 + d * .8) * b.r; z = mix(-.5, cam.position.z - .1 * b.z - .1 + d * .25, min(1, e2 * (.5 + b.z * .7))); s = b.s * (1 + 2.4 * d) * S(expl, 0, .12) * (antes ? 1 : 1 - S(T, TROCA, TROCA + .22)); if (!antes) { x *= 1.6; y *= 1.6; } }
        bolhas.setMatrixAt(i, m4.compose(tmp.set(x, y, z), qq.identity(), new V3(s, s, s))); } bolhas.instanceMatrix.needsUpdate = true; }
    if (pingos.visible) { const k = lin(T, 2.62, 3.4); for (let i = 0; i < NP; i++) { const p = sp[i], u = (k - p.t * .62) / .38, a = p.a + T * 6; if (u <= 0 || u >= 1) { m4.makeScale(0, 0, 0); } else { const d = .1 + u * p.v * .75; tmp.set(cos(a) * d, p.y * .8 + sin(a) * d * .7 - u * u * .1, -.42 + p.z * u * 1.3); const vx = cos(a), vy = sin(a) * .7; qq.setFromUnitVectors(V3.X || (V3.X = new V3(1, 0, 0)), new V3(vx, vy, p.z).normalize()); const s = p.s * (1 - u * .5); m4.compose(tmp, qq, new V3(s * 3.2, s, s)); } pingos.setMatrixAt(i, m4); } pingos.instanceMatrix.needsUpdate = true; }
    r.render(cena, cam);
  }
  const mede = () => { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; alto = W / H < .85; cam.aspect = W / H; r.setPixelRatio(min(devicePixelRatio || 1, op.dpr)); r.setSize(W, H, false); };
  mede();
  // compila tudo antes de aparecer: nada engasga no meio da rolagem
  { const l = []; cena.traverse(o => { if (!o.visible) { l.push(o); o.visible = true; } }); if (r.compileAsync) await r.compileAsync(cena, cam); }
  return { est, desenha, mede, qualidade(d) { op.dpr = d; mede(); }, r };
}
