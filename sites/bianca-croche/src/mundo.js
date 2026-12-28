// O mundo de crochê por onde a coberta voa: planeta de retalhos, bichos, letreiro, arco-íris e sol.
import * as T from 'three';
import { la, casca, elips, V, tuboLa, geoV2, geoBola } from './pontos.js';
export const RP = 70, CHAO = -3.1, MAR = [21, 40], VIAGEM = 84;
const ss = T.MathUtils.smoothstep;
// altura do chão: x = lado, s = distância no caminho
export const alt = (x, s) => { const mar = ss(s, MAR[0] - 2, MAR[0] + 1) * (1 - ss(s, MAR[1] - 1, MAR[1] + 2)), b = ss(Math.abs(x), 3.4, 11); return -x * x / 80 - .5 * mar + (1 - mar) * b * (1.3 + 1.1 * Math.sin(s * .33 + (x > 0 ? 1.7 : 0)) + .6 * Math.sin(s * .71 + x * .4)) + mar * .1 * Math.sin(s * 1.5 + x * .5); };
const c3 = c => { const k = new T.Color(c); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };

function chao(uS) {
  const NS = 220, NX = 44, S0 = -16, S1 = VIAGEM + 46, X = 26, pos = [], xs = [], idx = [];
  for (let i = 0; i <= NS; i++) for (let j = 0; j <= NX; j++) { const s = S0 + (S1 - S0) * i / NS, u = j / NX * 2 - 1, x = X * (Math.sign(u) * Math.pow(Math.abs(u), 1.35)), r = RP + alt(x, s), a = s / RP; pos.push(x, r * Math.cos(a), -r * Math.sin(a)); xs.push(x, s); }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NX; j++) { const q = i * (NX + 1) + j, r = q + NX + 1; idx.push(q, q + 1, r, q + 1, r + 1, r); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aXS', new T.Float32BufferAttribute(xs, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.MeshLambertMaterial({ color: '#ffffff' });
  m.onBeforeCompile = s => {
    s.uniforms.uS = uS;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aXS; varying vec2 vXS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvXS=aXS;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vXS; uniform float uS; vec3 pN; float pZ;
      float hs(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*4358.5); }
      void ponto(vec2 p){ pZ=-.1; pN=vec3(0.,0.,1.); for(int j=-1;j<=1;j++){ float r=floor(p.y)+float(j), dy=p.y-r-.5, cx=fract(p.x-mod(r,2.)*.5)-.5;
        for(int k=0;k<2;k++){ float l=k==0?-1.:1.; float an=-l*.48; vec2 d=vec2(cx-l*.25,dy), q=vec2(d.x*cos(an)+d.y*sin(an),-d.x*sin(an)+d.y*cos(an)); float e=1.-q.x*q.x/.09-q.y*q.y/.4356;
          if(e>0.){ float z=.3*sqrt(e)-.05*dy; if(z>pZ){ pZ=z; vec2 g=vec2(q.x/.09,q.y/.4356); pN=normalize(vec3(g.x*cos(an)-g.y*sin(an),g.x*sin(an)+g.y*cos(an),z/.09)); } } } } }`)
      .replace('#include <color_fragment>', `
        const float W=.34; vec2 pp=vXS/W; ponto(pp); float longe=smoothstep(.22,.75,fwidth(pp.y));
        vec2 ret=vXS/(W*16.); vec2 id=floor(ret), f=fract(ret); float h=hs(id);
        vec3 c=h<.24?${c3('#a8dfb4')}:h<.46?${c3('#c9e79a')}:h<.62?${c3('#8fd3b0')}:h<.74?${c3('#ffe08a')}:h<.88?${c3('#ffb9c6')}:${c3('#d8c6fb')};
        vec2 b=abs(f-.5); if(max(b.x,b.y)>.5-1./32.) c=${c3('#fff4e4')};
        else if(h>.5){ vec2 k=abs(mod(floor(f*16.),4.)-1.5); if(k.x<1.&&k.y<1.) c=mix(c,vec3(1.),.42); }
        float sr=(floor(pp.y)+.5)*W + .55*sin(floor(pp.x)*W*.8);
        float mar=step(${MAR[0].toFixed(1)},sr)*step(sr,${MAR[1].toFixed(1)}); float onda=sin(sr*1.9+sin(vXS.x*.7)*.8);
        vec3 az=mix(${c3('#6fb2f0')},${c3('#97cdf9')},step(0.,onda)); if(onda>.86) az=${c3('#ffffff')};
        if(abs(sr-${MAR[0].toFixed(1)})<.8||abs(sr-${MAR[1].toFixed(1)})<.8) { c=${c3('#ffe9bd')}; mar=0.; }
        c=mix(c,az,mar);
        float ao=mix(smoothstep(-.02,.24,pZ),.8,longe); c*=mix(vec3(.6,.42,.56),vec3(1.),ao);
        vec2 som=(vXS-vec2(0.,uS))/vec2(1.5,1.25); c*=1.-.34*smoothstep(1.25,.35,length(som));
        diffuseColor.rgb=c;`)
      .replace('#include <normal_fragment_maps>', `vec3 tx=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz); vec3 ts=normalize(cross(normal,tx)); tx=cross(ts,normal);
        normal=normalize(mix(normalize(tx*pN.x+ts*pN.y+normal*pN.z),normal,longe));`);
  };
  const k = new T.Mesh(g, m); k.frustumCulled = false; return k;
}

const lisa = c => new T.MeshPhongMaterial({ color: c, shininess: 90, specular: '#777788' });
const peca = (a, f, o = {}) => { const c = casca({ geo: geoV2, w: .2, mat: la({ a, b: o.b || '#fff1df' }), forro: la({ a, inst: false, escuro: .6, lado: T.DoubleSide }), f, ...o }); c.dentro.castShadow = !!o.sombra; return c; };
const olho = (r, pai, x, y, z) => { const g = new T.Group(), b = new T.Mesh(new T.SphereGeometry(r, 18, 14), lisa('#2a1a35')), l = new T.Mesh(new T.SphereGeometry(r * .34, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff' })); l.position.set(-r * .3, r * .42, r * .82); g.add(b, l); g.position.set(x, y, z); pai.add(g); return g; };
const poe = (pai, c, x, y, z, r) => { c.grupo.position.set(x, y, z); if (r) c.grupo.rotation.set(...r); pai.add(c.grupo); return c; };

function ovelha() {
  const g = new T.Group(), LA = '#fff6ea', CARA = '#6d5a86', o = { sombra: true };
  const corpo = poe(g, peca(LA, elips(.78, .66, .92), { geo: geoBola, w: .19, pelo: 3, ...o }), 0, .72, 0);
  const cab = new T.Group(); cab.position.set(0, 1.0, .86); g.add(cab);
  const cara = poe(cab, peca(CARA, elips(.4, .44, .36), { w: .11, b: '#f59db4', rosa: q => (q.z > .15 && q.y < -.02 && q.y > -.17 && Math.abs(q.x) > .22 ? .75 : 0), ...o }), 0, 0, 0);
  poe(cab, peca(LA, elips(.42, .26, .38), { geo: geoBola, w: .17, pelo: 3 }), 0, .37, -.05);
  for (const s of [-1, 1]) { poe(cab, peca(CARA, elips(.11, .26, .07), { w: .09 }), s * .48, .06, -.02, [0, 0, s * 1.9]); for (const z of [-.45, .45]) poe(g, peca(CARA, elips(.15, .3, .15), { w: .11 }), s * .36, .16, z); }
  const olhos = [-1, 1].map(s => olho(.075, cab, s * .17, .06, .34));
  const nz = new T.Mesh(new T.SphereGeometry(.05, 10, 8), lisa('#f59db4')); nz.scale.set(1.3, .8, .8); nz.position.set(0, -.08, .37); cab.add(nz);
  corpo.dentro.userData.lugar = cara.dentro.userData.lugar = 'ovelha'; return { g, cab, olhos, alvos: [corpo.dentro, cara.dentro] };
}
function pintinho() {
  const g = new T.Group(), c = '#ffd45e', corpo = poe(g, peca(c, elips(.3, .28, .29, (r, y) => [r * (1 - .1 * y), y]), { w: .095, pelo: 3, b: '#ffab9e', rosa: q => (q.z > .1 && q.y < .06 && q.y > -.05 && Math.abs(q.x) > .15 ? .6 : 0) }), 0, .26, 0);
  const asas = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .27, .3, 0); g.add(p); poe(p, peca('#ffc53d', elips(.05, .15, .11), { w: .075 }), s * .03, -.08, 0); return p; });
  const bi = new T.Mesh(new T.ConeGeometry(.05, .1, 10), lisa('#f58a3c')); bi.rotation.x = 1.57; bi.position.set(0, .29, .32); g.add(bi);
  const olhos = [-1, 1].map(s => olho(.036, g, s * .11, .36, .245));
  corpo.dentro.userData.lugar = 'pintinho'; return { g, asas, olhos, alvos: [corpo.dentro] };
}
// deitada no eixo y: cabeça em +y, barriga em +z
function baleia() {
  const g = new T.Group(), AZ = '#7db6f2', BR = '#fff6ea';
  const f = (a, v) => { const r = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 1.75))), .72) * 1.12 + .1 * (1 - v) * Math.min(1, v * 9); return V(r * Math.sin(a), -2.35 + v * 4.3, r * .92 * Math.cos(a) - .55 * Math.pow(1 - v, 3)); };
  const corpo = poe(g, peca(AZ, f, { w: .185, b: BR, pelo: 1, rosa: (q, a, v) => (v > .24 && Math.cos(a) > .34 ? (Math.sin(a * 26) > .72 ? .55 : 1) : 0) }), 0, 0, 0);
  const cauda = new T.Group(); cauda.position.set(0, -2.25, -.55); g.add(cauda); for (const s of [-1, 1]) poe(cauda, peca(AZ, elips(.36, .82, .14), { w: .16 }), s * .52, -.36, 0, [0, 0, s * 1.0]);
  const nad = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .98, .35, .35); g.add(p); poe(p, peca(AZ, elips(.24, .66, .11), { w: .15 }), s * .3, -.42, 0, [0, 0, s * .6]); return p; });
  const olhos = [-1, 1].map(s => { const o = olho(.13, g, s * 1.02, .92, .12); o.rotation.y = s * 1.45; return o; });
  for (const s of [-1, 1]) poe(g, peca('#ff9db0', elips(.13, .13, .05), { w: .1 }), s * .97, .66, .42, [0, s * 1.15, 0]);
  corpo.dentro.userData.lugar = 'baleia'; return { g, cauda, nad, olhos, alvos: [corpo.dentro] };
}

export function fazMundo(nomeGeo) {
  const g = new T.Group(), P = new T.Group(), uS = { value: 0 }; g.add(P); P.position.y = CHAO - RP; P.add(chao(uS)); const itens = [];
  const planta = (o, x, s, y = 0, e = 1, ry = 0) => { const h = new T.Group(), a = s / RP, r = RP + alt(x, s) + y; h.position.set(x, r * Math.cos(a), -r * Math.sin(a)); h.rotation.x = -a; o.scale.multiplyScalar(e); o.rotation.y += ry; h.add(o); P.add(h); itens.push({ h, s, o, x, y }); return o; };
  const copia = o => o.clone(true);
  // árvores, pinheiros e cogumelos: 1 molde de cada, o resto é cópia
  const TR = '#b98a63', arv = ['#79c99a', '#ff9db0', '#ffd45e'].map(c => { const t = new T.Group(); poe(t, peca(TR, elips(.17, .62, .17), { w: .17 }), 0, .5, 0); poe(t, peca(c, elips(.82, .86, .8), { w: .27, pelo: 1 }), 0, 1.62, 0); return t; });
  const pin = new T.Group(); poe(pin, peca(TR, elips(.17, .5, .17), { w: .17 }), 0, .35, 0); [[.92, 1.1, .75], [.74, .95, 1.35], [.5, .85, 1.95]].forEach(([r, h, y], i) => poe(pin, peca(i % 2 ? '#6fc3a0' : '#58b391', (a, v) => V(r * Math.pow(1 - v, .8) * Math.min(1, v * 14) * Math.sin(a), (v - .15) * h, r * Math.pow(1 - v, .8) * Math.min(1, v * 14) * Math.cos(a)), { w: .23 }), 0, y, 0));
  const cog = new T.Group(); poe(cog, peca('#fff1df', elips(.3, .55, .3), { w: .17 }), 0, .42, 0); poe(cog, peca('#f0617e', (a, v) => { const h = v * 1.62, r = Math.sin(Math.min(1.57, .02 + (1 - v) * 2.2)) * .86; return V((v < .1 ? r * v * 10 : r) * Math.sin(a), h * .46, (v < .1 ? r * v * 10 : r) * Math.cos(a)); }, { w: .18, rosa: (q, a, v) => (Math.sin(a * 5 + (v > .5 ? 1.6 : 0)) > .62 && Math.sin(v * 11) > .1 ? 1 : 0) }), 0, .72, 0);
  const lista = [[-3.4, 5, 0], [4.2, 7, 3], [-5.6, 9, 1], [3.1, 11, 0], [6.6, 12, 2], [-3.9, 14, 3], [-7.4, 15, 0], [4.8, 17, 1], [-3.2, 18.4, 2], [7.6, 19, 3], [3.7, 43, 4], [-3.5, 44, 4], [-6.6, 45, 0], [6.4, 46, 1], [-3.2, 52, 3], [3.4, 53.4, 0], [5.6, 55, 4], [-5.8, 56, 2], [-3.0, 58.5, 4], [7.4, 60, 3], [-7.6, 62, 0], [3.6, 65, 1], [-3.8, 74, 3], [4.4, 77, 3], [-5.4, 80, 0], [5.6, 84, 2], [-3.6, 87, 3], [3.8, 91, 0], [-6.4, 94, 1], [6.8, 98, 3], [-4.2, 101, 3]];
  const mol = [...arv, pin, cog]; lista.forEach(([x, s, t], i) => planta(copia(mol[t]), x, s, -.08, (t === 4 ? 1.1 : 1.05) + .3 * Math.sin(i * 2.3), i * 1.3));
  // nuvens de lã no caminho
  const nuv = new T.Group(); for (const [x, y, r] of [[0, 0, .62], [-.68, -.12, .44], [.7, -.1, .48], [.2, .28, .42]]) poe(nuv, peca('#ffffff', elips(r, r * .8, r * .8), { geo: geoBola, w: .2, pelo: 2 }), x, y, 0);
  const NU = [[-2.9, 4, 3.6], [3.3, 9.5, 4.6], [-3.5, 17, 5.2], [2.7, 23, 3.0], [-5.2, 29, 4.0], [3.6, 38, 5.4], [-3.4, 47, 5.8], [3.0, 57, 3.4], [-2.9, 72, 4.4], [3.3, 76, 5.4], [-3.8, 82, 3.0], [2.9, 88, 4.6]]; NU.forEach(([x, s, y], i) => planta(copia(nuv), x, s, y, .85 + .3 * (i % 3) / 2, i * .8));
  // letreiro: o nome dela pendurado entre dois postes
  { const L = new T.Group(), gm = new T.BufferGeometry(); for (const k in nomeGeo.attributes) gm.setAttribute(k, nomeGeo.attributes[k]); gm.setIndex(nomeGeo.index); const n = new T.Mesh(gm, la({ a: '#f0617e', inst: false, fio: solto() })); n.position.set(0, 6.55, 0); n.scale.setScalar(.92); n.frustumCulled = false; L.add(n);
    for (const s of [-1, 1]) { poe(L, peca('#fff1df', (a, v) => { const r = .2 * Math.pow(Math.sin(Math.PI * Math.min(.995, Math.max(.005, v))), .1); return V(r * Math.sin(a), v * 8.1, r * Math.cos(a)); }, { w: .16, b: '#f0617e', rosa: (q, a, v) => (Math.sin(a + v * 62) > .25 ? 1 : 0) }), s * 4.35, -.2, 0); poe(L, peca('#ffd45e', elips(.36, .36, .36), { w: .15, pelo: 2 }), s * 4.35, 8.0, 0); }
    L.add(tuboLa([V(-4.35, 7.7, 0), V(-3.9, 7.0, 0), V(-3.45, 6.2, 0)], .05, 12, la({ a: '#fff1df', inst: false, fio: solto() }), 6).mesh, tuboLa([V(3.32, 6.05, 0), V(3.9, 6.8, 0), V(4.35, 7.7, 0)], .05, 12, la({ a: '#fff1df', inst: false, fio: solto() }), 6).mesh); planta(L, 0, 49, 0); }
  // túnel de arco-íris
  const AR = ['#f0617e', '#ffa66b', '#ffd45e', '#7fd0a4', '#7db6f2', '#b79bf0'], arco = new T.Group(); AR.forEach((c, i) => { const r = 9.3 - i * .33, pts = []; for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI; pts.push(V(-Math.cos(a) * r * .72, Math.sin(a) * r - .5, .05 * Math.sin(k * 2.1))); } arco.add(tuboLa(pts, .165, 84, la({ a: c, inst: false, fio: solto() }), 8, 8).mesh); });
  for (let i = 0; i < 5; i++) planta(i ? copia(arco) : arco, 0, 60 + i * 2.7);
  // sol de lã
  const sol = peca('#ffb35c', elips(6.2, 6.2, 2.2), { w: .62, b: '#ffd45e', rosa: q => (Math.sin(q.y * 2.4) > .2 ? .7 : 0) }); for (const m of [sol.mesh, sol.dentro]) m.material.fog = false; g.add(sol.grupo);
  // respingos da baleia
  const got = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshLambertMaterial({ color: '#c4e4ff' }), 46); got.frustumCulled = false; g.add(got);
  const ov = ovelha(), ba = baleia(), pi = pintinho(); const M = new T.Matrix4(), v = V(0, 0, 0), q = new T.Quaternion(), e3 = V(1, 1, 1);
  return { g, P, uS, itens, sol: sol.grupo, ov, ba, pi, got,
    lugar(x, s, y, viagem, out) { const a = (viagem - s) / RP, r = RP + alt(x, s) + y; return out.set(x, CHAO - RP + r * Math.cos(a), r * Math.sin(a)); },
    anda(viagem, t) { P.rotation.x = viagem / RP; uS.value = viagem; for (const i of itens) { const d = i.s - viagem; i.h.visible = d < 42 && d > -11; if (i.y > 1) i.o.rotation.z = .05 * Math.sin(t * .8 + i.s); else if (i.s < 100 && i.o.children.length === 2) i.o.rotation.z = .035 * Math.sin(t * 1.4 + i.s); } },
    respinga(k, x, z, y0) { got.visible = k > 0 && k < 1; if (!got.visible) return; for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .5 + (i % 7) / 7, up = 5 + (i % 5) * 1.3, t = k * 1.5; v.set(x + Math.cos(a) * r * (1 + t * 2.2), y0 + up * t - 5.4 * t * t, z + Math.sin(a) * r * (1 + t * 1.6)); got.setMatrixAt(i, M.compose(v, q, e3.setScalar((.05 + (i % 4) * .035) * Math.min(1, (1 - k) * 4)))); } got.instanceMatrix.needsUpdate = true; } };
}
function solto() { return { uDedo: { value: new T.Vector2(99, 99) }, uPuxa: { value: new T.Vector2() }, uRaio: { value: 1 } }; }
