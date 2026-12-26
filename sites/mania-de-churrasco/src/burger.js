import * as T from 'three';
import { RUIDO, RELEVO } from './glsl.js';
const mat = (o, cab, cor, h, extra = '') => { const m = new T.MeshPhysicalMaterial(o); m.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;float gH,gR=.5;${RUIDO}${RELEVO}${cab}`)
    .replace('#include <color_fragment>', `#include <color_fragment>\n${cor}`).replace('#include <normal_fragment_maps>', `normal=relevo(normal,${h});`)
    .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=diffuseColor.rgb*.05;${extra}`);
}; m.customProgramCacheKey = () => cor; return m; };
const ruido = (x, y, z) => Math.sin(x * 1.7 + 2 * Math.sin(y * 1.3 + z)) * .5 + Math.sin(y * 2.9 + x * 1.1 - z * 2) * .3 + Math.sin(z * 5.1 + x * 4.3 + y * 3.7) * .2;
const torno = (pf, seg = 96) => { const v = []; const c = new T.CatmullRomCurve3(pf.map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal'); for (const p of c.getPoints(pf.length * 5)) v.push(new T.Vector2(Math.max(0, p.x), p.y)); return new T.LatheGeometry(v, seg); };
const mexe = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, ...q); } g.computeVertexNormals(); return g; };

export function burger() {
  const G = {}, add = (k, ...ms) => { const g = new T.Group(); ms.forEach(m => g.add(m)); G[k] = g; };
  const pao = mat({ roughness: .44, clearcoat: .55, clearcoatRoughness: .32 }, '', `
    float al=clamp((vO.y+.02)/.88,0.,1.),n=fbm(vO*3.2);float t=al*1.15+.35*(n-.5);
    vec3 c=mix(vec3(.92,.62,.30),vec3(.84,.40,.11),smoothstep(.02,.3,t));c=mix(c,vec3(.60,.20,.035),smoothstep(.3,.78,t));c=mix(c,vec3(.36,.095,.016),smoothstep(.75,1.15,t));
    float po=smoothstep(.6,.72,vn(vO*17.))*.25;diffuseColor.rgb=c*(1.-po*al);gH=.010*n+.0022*vn(vO*46.);`, 'gH');
  const miolo = mat({ roughness: .85 }, '', `vec2 w=cel(vO*vec3(13.,1.,13.));float r=length(vO.xz);diffuseColor.rgb=mix(vec3(.88,.68,.40),vec3(.52,.24,.07),smoothstep(.55,1.,r+.3*(fbm(vO*5.)-.5)))*(.72+.4*smoothstep(0.,.5,w.x));gH=.03*w.x;`, 'gH');
  const domo = mexe(torno([[0, 0], [.6, 0], [.93, .0], [1.03, .06], [1.06, .16], [1.03, .3], [.93, .45], [.74, .58], [.48, .67], [.22, .705], [0, .71]]), (x, y, z) => { const k = 1 + .022 * ruido(x * 2, y * 2, z * 2) ; const dobra = .035 * Math.exp(-Math.pow((x * .8 + z * .6 + .12 * Math.sin(z * 2)) / .07, 2)) * Math.max(0, y - .3); return [x * k, y * k - dobra, z * k]; });
  const disco = (y, r = .97) => { const d = new T.Mesh(new T.CircleGeometry(r, 64), miolo); d.rotation.x = y > .1 ? -Math.PI / 2 : Math.PI / 2; d.position.y = y; return d; };
  // o shader do miolo lê vO no plano XY do círculo
  miolo.onBeforeCompile = (f => s => { f(s); s.vertexShader = s.vertexShader.replace('vO=position;', 'vO=position.xzy;'); })(miolo.onBeforeCompile);
  domo.scale(1, 1.24, 1); domo.computeVertexNormals(); add('tampa', new T.Mesh(domo, pao), disco(-.006));
  const base = mexe(torno([[0, 0], [.7, 0], [.95, .02], [1.03, .09], [1.03, .2], [.98, .275], [.9, .29], [0, .29]]), (x, y, z) => { const k = 1 + .018 * ruido(x * 2 + 4, y * 2, z * 2); return [x * k, y, z * k]; });
  add('base', new T.Mesh(base, pao), disco(.296));

  const carne = mat({ roughness: .45, clearcoat: .45, clearcoatRoughness: .38 }, '', `
    float n0=fbm(vO*9.);vec3 q=vO+.12*vec3(vn(vO*5.),vn(vO*5.+9.),vn(vO*5.+4.));vec2 w=cel(q*vec3(12.,15.,12.)+.5*n0);float n=fbm(vO*5.);
    float g=.30+.70*smoothstep(-.02,.34,w.y-w.x+.25*(n0-.4));vec3 c=mix(vec3(.022,.008,.004),mix(vec3(.40,.155,.065),vec3(.20,.064,.024),n*1.2),g);
    c=mix(c,vec3(.42,.22,.10),smoothstep(.72,.8,vn(vO*11.))*.45);
    float top=smoothstep(.6,.95,abs(normalize(vNormal).y));float b=smoothstep(.3,.2,abs(fract(vO.x/.3+.1*n)-.5)+.08*vn(vO*30.))*smoothstep(.24,.27,vO.y);c=mix(c,vec3(.012,.006,.004),b*.9);
    diffuseColor.rgb=c;gH=.026*smoothstep(0.,.5,w.y-w.x)+.03*n0+.012*vn(vO*32.)-.02*b;`, 'gH');
  const patty = mexe(torno([[0, 0], [.5, 0], [.86, .015], [1.0, .08], [1.03, .17], [.98, .26], [.84, .305], [.5, .315], [0, .315]], 120), (x, y, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), k = 1 + (.05 * Math.sin(a * 3 + 1) + .035 * Math.sin(a * 7 + 2) + .03 * ruido(x * 5, y * 6, z * 5)) * Math.min(1, r); return [x * k, y + .018 * ruido(x * 4, 1, z * 4), z * k]; });
  add('carne', new T.Mesh(patty, carne));

  // queijo derretido: quadrado que cai na borda da carne
  const qg = new T.PlaneGeometry(2.24, 2.24, 70, 70); qg.rotateX(-Math.PI / 2);
  mexe(qg, (x, y, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), e = Math.max(0, r - .92), g = 1 + .5 * Math.sin(a * 5 + 1) + .25 * Math.sin(a * 9); const q = e ? 1 - .72 * e / r : 1; return [x * q, -Math.min(.36, Math.pow(e, 1.15) * 1.05 * g) + .008 * ruido(x * 3, 0, z * 3), z * q]; });
  const queijo = mat({ roughness: .28, clearcoat: .55, clearcoatRoughness: .25, side: T.DoubleSide }, '', `diffuseColor.rgb=vec3(1.,.44,.020)*(.93+.12*vn(vO*4.));gH=.012*vn(vO*5.);`, 'gH', 'totalEmissiveRadiance+=vec3(.20,.065,.0);');
  const qm = new T.Mesh(qg, queijo), q2 = new T.Mesh(qg, queijo); q2.position.y = -.035; q2.scale.set(.992, 1, .992); add('queijo', qm, q2); G.queijo.rotation.y = .5;

  // alface crespa
  const A = 520, R = 30, P = [], C = [], I = [];
  for (let i = 0; i < A; i++) { const t = i / A * Math.PI * 2, cx = Math.cos(t), sz = Math.sin(t), folha = Math.abs(Math.sin(t * 2.5 + .6)); for (let j = 0; j <= R; j++) { const q = j / R, e = Math.max(0, q - .45) / .55, e2 = e * e;
    const f1 = t * 14 + 2.4 * Math.sin(t * 3 + 1), f2 = t * 37 + 3 * Math.sin(t * 5), w = ruido(cx * 3, sz * 3, 2);
    const r = .02 + (1.02 + .17 * folha + .05 * w) * q + e2 * (.055 * Math.cos(f1) + .035 * Math.cos(f2)) , y = e * (.075 * Math.sin(f1) + .07 * w) + e2 * e * .055 * Math.sin(f2) - e2 * .16 + .03 * folha * q; P.push(r * cx, y, r * sz);
    const k = e * .75 + .25 * (.5 + .5 * Math.sin(f1)) * e, cl2 = .5 + .5 * Math.sin(f2) * e; C.push(.46 - .33 * k + .05 * cl2, .56 - .24 * k + .07 * cl2, .13 - .10 * k); } }
  for (let i = 0; i < A; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = ((i + 1) % A) * (R + 1) + j; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const ag = new T.BufferGeometry(); ag.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ag.setAttribute('color', new T.Float32BufferAttribute(C, 3)); ag.setIndex(I); ag.computeVertexNormals();
  const alface = mat({ roughness: .42, clearcoat: .4, side: T.DoubleSide, vertexColors: true }, '', `float ve=smoothstep(.06,.0,abs(fract(atan(vO.z,vO.x)*5.+.6*fbm(vO*4.))-.5));diffuseColor.rgb=mix(diffuseColor.rgb*(.75+.5*fbm(vO*8.)),vec3(.62,.72,.34),ve*.35);gH=.02*fbm(vO*12.)+.012*ve;`, 'gH', 'totalEmissiveRadiance+=diffuseColor.rgb*.12;');
  add('alface', new T.Mesh(ag, alface));

  // tomate-cereja
  const tom = mat({ roughness: .3, clearcoat: .7, clearcoatRoughness: .16 }, '', `diffuseColor.rgb=mix(vec3(.55,.014,.008),vec3(.72,.09,.015),smoothstep(.1,.22,vO.y))*(.9+.2*fbm(vO*6.));gH=.003*vn(vO*9.);`, 'gH');
  const tg = new T.SphereGeometry(.235, 40, 28); tg.scale(1, .82, 1); const ts = [];
  [[.6, .35], [-.15, .74], [-.72, .12], [-.3, -.66], [.5, -.52], [0, 0]].forEach(([x, z], i) => { const m = new T.Mesh(tg, tom); m.position.set(x, .13, z); m.rotation.set(i, i * 2, .3); ts.push(m); }); add('tomate', ...ts);

  // cebola crispy: tirinhas empanadas enroladas
  const ceb = mat({ roughness: .62, clearcoat: .25 }, '', `float n=fbm(vO*22.);diffuseColor.rgb=mix(vec3(.62,.28,.055),vec3(.22,.062,.012),smoothstep(.35,.7,n));gH=.022*n+.01*vn(vO*60.);`, 'gH');
  let sem = 7; const rn = () => (sem = (sem * 16807) % 2147483647) / 2147483647; const gs = [];
  for (let k = 0; k < 5; k++) { const pts = [], r = .14 + rn() * .13, v = .7 + rn() * .9; for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI * v; pts.push(new T.Vector3(Math.cos(a) * r, .05 * Math.sin(a * 2 + k), Math.sin(a) * r * .8)); } gs.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 22, .03 + rn() * .012, 7)); }
  const cs = []; gs.forEach((g, k) => { const im = new T.InstancedMesh(g, ceb, 22), o = new T.Object3D(); for (let i = 0; i < 22; i++) { const a = rn() * 6.28, r = Math.sqrt(rn()) * .86; o.position.set(Math.cos(a) * r, .03 + rn() * .2 * (1.05 - r * .7), Math.sin(a) * r); o.rotation.set(rn() * 1.2 - .6, rn() * 6.28, rn() * 1.2 - .6); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } cs.push(im); }); add('cebola', ...cs);

  // molho
  const mo = mexe(torno([[0, 0], [.7, 0], [.92, .012], [.96, .04], [.9, .066], [.6, .075], [0, .07]], 120), (x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z), g = Math.max(0, Math.sin(a * 6 + 1.2) * .5 + Math.sin(a * 11) * .5), k = 1 + (.09 * g + .02 * Math.sin(a * 4)) * r; return [x * k, y - .17 * g * Math.pow(Math.min(1, r), 9), z * k]; });
  add('molho', new T.Mesh(mo, mat({ roughness: .2, clearcoat: .9, clearcoatRoughness: .12, side: T.DoubleSide }, '', `diffuseColor.rgb=mix(vec3(.80,.70,.42),vec3(.30,.36,.08),smoothstep(.70,.78,vn(vO*24.))*.7);gH=.012*vn(vO*6.);`, 'gH')));
  return G;
}
// altura de cada peça montada (de baixo pra cima)
export const PILHA = { base: 0, molho: .29, carne: .36, queijo: .69, alface: .8, tomate: .8, cebola: .98, tampa: 1.1 };
