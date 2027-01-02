import * as T from 'three';
import { COMUM } from './glsl.js';
const inflar = async (s, Tipo) => {
  const b = Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const r = new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip')));
  return new Tipo(await r.arrayBuffer());
};
const Q = 1 / 5;
let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
export const mistura = (a, b, t) => a + (b - a) * t;

/** Rota real (OpenStreetMap) com as quinas arredondadas e tabela de comprimento. */
export function rota(pts) {
  let p = pts.map(a => [a[0], a[1]]);
  for (let k = 0; k < 3; k++) {
    const o = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b] = [p[i], p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = Math.min(.25, 5 / L);
      o.push([mistura(a[0], b[0], f), mistura(a[1], b[1], f)], [mistura(a[0], b[0], 1 - f), mistura(a[1], b[1], 1 - f)]);
    }
    o.push(p[p.length - 1]); p = o;
  }
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const total = s[s.length - 1];
  const em = d => {
    if (d <= 0 || d >= total) { const f = d <= 0, a = f ? p[0] : p[p.length - 2], b = f ? p[1] : p[p.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = f ? d : d - total, o = f ? a : b; return [o[0] + (b[0] - a[0]) / L * k, o[1] + (b[1] - a[1]) / L * k]; }
    let lo = 0, hi = s.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; s[m] <= d ? lo = m : hi = m; }
    const t = (d - s[lo]) / (s[hi] - s[lo] || 1); return [mistura(p[lo][0], p[hi][0], t), mistura(p[lo][1], p[hi][1], t)];
  };
  const rumo = (d, j = 5) => { const a = em(d - j), b = em(d + j); return Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])); };
  return { total, em, rumo };
}

export async function cidade(C, U, R) {
  const [cnt, alt, v, rc, rv] = await Promise.all([inflar(C.cnt, Uint8Array), inflar(C.alt, Uint16Array), inflar(C.v, Int16Array), inflar(C.rc, Uint8Array), inflar(C.rv, Int16Array)]);
  const g = new T.Group();
  // ---- prédios: parede + laje, alturas medidas pela prefeitura
  let nv = 0; for (const c of cnt) nv += c;
  const P = new Float32Array(nv * 5 * 3), A = new Float32Array(nv * 5 * 4), I = new Uint32Array(nv * 6 + nv * 3);
  let k = 0, w = 0, q = 0, ox = 0, oz = 0;
  const poe = (x, y, z, h, u, t, H) => { P[w * 3] = x; P[w * 3 + 1] = y; P[w * 3 + 2] = z; A[w * 4] = h; A[w * 4 + 1] = u; A[w * 4 + 2] = t; A[w * 4 + 3] = H; return w++; };
  for (let n = 0; n < cnt.length; n++) {
    if (n % 1500 === 1499) await new Promise(r => setTimeout(r));
    const c = cnt[n], H = Math.max(2.6, alt[n] / 10), h = rnd(), pol = [];
    let x = ox, z = oz;
    for (let i = 0; i < c; i++) { x += v[k++]; z += v[k++]; if (!i) { ox = x; oz = z; } pol.push(new T.Vector2(x * Q, z * Q)); }
    let u = 0;
    for (let i = 0; i < c; i++) {
      const a = pol[i], b = pol[(i + 1) % c], L = a.distanceTo(b);
      const i0 = poe(a.x, 0, a.y, h, u, 0, H); poe(b.x, 0, b.y, h, u + L, 0, H); poe(a.x, H, a.y, h, u, 0, H); poe(b.x, H, b.y, h, u + L, 0, H);
      I.set([i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2], q); q += 6; u += L;
    }
    const b0 = w; for (const a of pol) poe(a.x, H, a.y, h, 0, 1, H);
    for (const f of T.ShapeUtils.triangulateShape(pol, [])) { I.set([b0 + f[0], b0 + f[1], b0 + f[2]], q); q += 3; }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(P.subarray(0, w * 3), 3)); geo.setAttribute('aI', new T.BufferAttribute(A.subarray(0, w * 4), 4)); geo.setIndex(new T.BufferAttribute(I.subarray(0, q), 1));
  const VC = `attribute vec4 aI;varying vec4 vI;varying vec3 vP,vV;void main(){vI=aI;vP=position;vec4 w=modelMatrix*vec4(position,1.);vV=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const nevoa = `float some(float t,vec3 v){float d=length(v-cameraPosition);float a=max(uD*2.6,170.);return mix(t,.035,1.-exp(-pow(d/a,2.2)));}`;
  const mp = new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: VC, fragmentShader: COMUM + nevoa + /* glsl */`
    varying vec4 vI;varying vec3 vP,vV;
    void main(){
      vec3 n=normalize(cross(dFdx(vV),dFdy(vV))); float perto=smoothstep(420.,60.,length(vV-cameraPosition));
      float t;
      if(vI.z>.5){ t=.05+vI.x*vI.x*.30+min(vI.w,60.)*.002+(fbm(vP.xz*.35)-.5)*.09; t+=.16*step(.86,h21(floor(vP.xz*.55)+vI.x))*step(.55,vI.x)*smoothstep(900.,250.,uD); }
      else{
        t=.15+vI.x*.10+.05*abs(n.x)+(fbm(vec2(vI.y,vP.y)*.7)-.5)*.05;
        t+=.10*exp(-vP.y*.45);                                   // parede morna perto do chao
        t-=.05*smoothstep(vI.w-.5,vI.w,vP.y);
        vec2 c=vec2(vI.y/3.1,vP.y/3.); vec2 f=fract(c),id=floor(c);
        float j=step(.24,f.x)*step(f.x,.76)*step(.34,f.y)*step(f.y,.80)*step(vP.y,vI.w-.5);
        float ac=step(.80,h21(id+floor(vI.x*97.)));
        float jan=mix(-.05,.34,ac)*j; float med=mix(-.05,.34,.2)*.24;
        t+=mix(med,jan,perto);
      }
      float r=length(vV); t+=.20*exp(-r*.2)*step(uD,90.);         // a bolsa aquece o que esta em volta
      gl_FragColor=saida(vec3(.05,.03,.09),some(t,vV));
    }` });
  const predios = new T.Mesh(geo, mp); predios.frustumCulled = false; g.add(predios);

  // ---- ruas: fita por trecho
  const rp = [], ra = [], ri = [], eixos = []; let a = 0;
  for (let n = 0; n < rc.length; n += 2) {
    const c = rc[n], L = rc[n + 1] / 20, pts = []; for (let i = 0; i < c; i++) pts.push([rv[a++] * Q, rv[a++] * Q]);
    let s = 0; eixos.push({ pts, L });
    for (let i = 0; i < c - 1; i++) {
      let [x, z] = pts[i], [X, Z] = pts[i + 1]; const d = Math.hypot(X - x, Z - z) || 1, ux = (X - x) / d, uz = (Z - z) / d, e = L * .8, b = rp.length / 3;
      for (const [px, pz, l, ss] of [[x - ux * e, z - uz * e, -1, s - e], [x - ux * e, z - uz * e, 1, s - e], [X + ux * e, Z + uz * e, -1, s + d + e], [X + ux * e, Z + uz * e, 1, s + d + e]]) { rp.push(px - uz * L * l, .04, pz + ux * L * l); ra.push(l * L, ss, L, 0); }
      ri.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); s += d;
    }
  }
  const gr = new T.BufferGeometry(); gr.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); gr.setAttribute('aI', new T.Float32BufferAttribute(ra, 4)); gr.setIndex(ri);
  const ruas = new T.Mesh(gr, new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: VC, fragmentShader: COMUM + nevoa + /* glsl */`
    varying vec4 vI;varying vec3 vP,vV;
    void main(){ float perto=smoothstep(120.,20.,length(vV-cameraPosition));
      float t=.265+(fbm(vP.xz*.22)-.5)*.07+(vn(vP.xz*9.)-.5)*.035*perto;
      float x=abs(vI.x)/vI.z; t+=.035*exp(-pow((x-.45)*6.,2.));     // trilha dos pneus, mais morna
      t-=.05*step(abs(vI.x),.07)*step(.5,fract(vI.y/6.))*perto;
      float r=length(vV.xz)/1.; t+=.17*exp(-r*r*.30)*step(uD,90.);t+=.05*smoothstep(150.,600.,uD);
      gl_FragColor=saida(vec3(.05,.03,.09),some(t,vV)); }` })); ruas.frustumCulled = false; g.add(ruas);
  // calçada e quintal
  const chao = new T.Mesh(new T.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: U, vertexShader: VC.replace('attribute vec4 aI;', '').replace('vI=aI', 'vI=vec4(0.)'), fragmentShader: COMUM + nevoa + `varying vec4 vI;varying vec3 vP,vV;void main(){float t=.15+(fbm(vP.xz*.05)-.5)*.10+(fbm(vP.xz*.9)-.5)*.05;t-=.05*smoothstep(150.,600.,uD);gl_FragColor=saida(vec3(.05,.03,.09),some(t,vV));}` })); chao.frustumCulled = false; g.add(chao);

  // ---- carros, postes e árvores
  const inst = (geom, n, frag) => {
    const m = new T.InstancedMesh(geom, new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: `varying vec3 vP,vV,vNw;varying float vH;void main(){vP=position;vH=fract(float(gl_InstanceID)*.6180339);vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vV=w.xyz;vNw=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: COMUM + nevoa + `varying vec3 vP,vV,vNw;varying float vH;void main(){float t;float face=abs(dot(normalize(cameraPosition-vV),normalize(vNw)));${frag}gl_FragColor=saida(vec3(.05,.03,.09),some(t,vV));}` }), n);
    m.frustumCulled = false; g.add(m); return m;
  };
  const sil = new T.Shape(); sil.moveTo(-2.05, .32); for (const c of [[-2.1, .75, -1.95, .86], [-1.5, .95, -1.1, .98], [-.75, 1.38, -.35, 1.43], [.5, 1.47, .9, 1.38], [1.35, 1.05, 1.75, .98], [2.1, .9, 2.06, .34]]) sil.quadraticCurveTo(...c); sil.lineTo(-2.05, .32);
  let gc = new T.ExtrudeGeometry(sil, { depth: 1.3, bevelSize: .18, bevelThickness: .18, bevelSegments: 2, curveSegments: 4 }).translate(0, -.02, -.65).rotateY(-Math.PI / 2);
  { const p = gc.attributes.position, ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); p.setX(i, p.getX(i) * (1 - .30 * ss(.85, 1.5, y)) * (1 - .16 * ss(1.3, 2.2, Math.abs(z))) ); } gc.computeVertexNormals(); }
  const junta = gs => { const P = [], N = [], I = []; let b = 0; for (const x of gs) { const p = x.attributes.position, nn = x.attributes.normal; P.push(...p.array); N.push(...nn.array); if (x.index) for (const i of x.index.array) I.push(i + b); else for (let i = 0; i < p.count; i++) I.push(i + b); b += p.count; } const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); r.setIndex(I); return r; };
  gc = junta([gc, ...[[-1, -1.28], [1, -1.28], [-1, 1.32], [1, 1.32]].map(([x, z]) => new T.CylinderGeometry(.32, .32, .2, 20).rotateZ(Math.PI / 2).translate(x * .76, .32, z))]);
  const fc = m => `t=.17+vH*.08+.05*face+.06*smoothstep(.6,.2,vP.y);float vid=smoothstep(.99,1.03,vP.y)*smoothstep(1.43,1.37,vP.y);float col=step(.5,abs(vNw.y*0.+1.))*smoothstep(.0,.03,abs(abs(vP.z-.18)-.05)-.0);t-=.10*vid*(.35+.65*col);t+=.035*smoothstep(.02,.0,abs(vP.y-.99));float rr=min(length(vec2(vP.z+1.28,vP.y-.32)),length(vec2(vP.z-1.32,vP.y-.32)));t-=.10*smoothstep(.40,.36,rr)*step(.6,abs(vP.x));t+=smoothstep(.34,.30,rr)*smoothstep(.17,.22,rr)*${m ? '.22' : '.13'}*step(.6,abs(vP.x));t+=smoothstep(.5,1.9,-vP.z)*${m ? '.52' : '(vH>.7?.40:.06)'}*smoothstep(.2,.7,vP.y);${m ? 't+=.3*smoothstep(1.7,2.,vP.z)*smoothstep(.5,.25,vP.y)+.10*vid;' : ''}`;
  const o = new T.Object3D(), NP = 620, parados = inst(gc, NP, fc(0)); let n = 0;
  for (let s = 18; s < R.total - 10 && n < 330; s += 5.6 + rnd() * 8) { const l = rnd() > .5 ? 1 : -1, [x, z] = R.em(s), r = R.rumo(s, 2); o.position.set(x + Math.cos(r) * 2.75 * l, 0, z - Math.sin(r) * 2.75 * l); o.rotation.y = r + (l < 0 ? Math.PI : 0); o.updateMatrix(); parados.setMatrixAt(n++, o.matrix); }
  const E = eixos.filter(e => e.pts.length > 1);
  while (n < NP) { const e = E[rnd() * E.length | 0], i = rnd() * (e.pts.length - 1) | 0, t = rnd(), p = e.pts[i], b = e.pts[i + 1], r = Math.atan2(-(b[0] - p[0]), -(b[1] - p[1])); o.position.set(mistura(p[0], b[0], t) + Math.cos(r) * (e.L - 1.1), 0, mistura(p[1], b[1], t) - Math.sin(r) * (e.L - 1.1)); o.rotation.y = r; o.updateMatrix(); parados.setMatrixAt(n++, o.matrix); }
  const grandes = E.filter(e => e.L > 4.5).map(e => ({ r: rota(e.pts), L: e.L })).filter(e => e.r.total > 60);
  const NM = 150, mov = inst(gc, NM, fc(1)), car = Array.from({ length: NM }, () => { const e = grandes[rnd() * grandes.length | 0]; return { e, s: rnd() * e.r.total, v: 8 + rnd() * 7 }; });
  const gp = new T.CylinderGeometry(.06, .09, 7, 6).translate(0, 3.5, 0), ga = new T.BoxGeometry(1.7, .09, .2).translate(.8, 7, 0);
  const NL = Math.floor(R.total / 30), postes = inst(junta([gp, ga]), NL, `t=.17+.04*face;t+=step(6.9,vP.y)*smoothstep(.9,1.3,vP.x)*.75;`);
  for (let i = 0; i < NL; i++) { const s = 12 + i * 30, [x, z] = R.em(s), r = R.rumo(s, 2); o.position.set(x + Math.cos(r) * 4.5, 0, z - Math.sin(r) * 4.5); o.rotation.y = r + Math.PI; o.updateMatrix(); postes.setMatrixAt(i, o.matrix); }
  const gt = new T.IcosahedronGeometry(1, 3); { const p = gt.attributes.position, t = new T.Vector3(); for (let i = 0; i < p.count; i++) { t.fromBufferAttribute(p, i); const f = 1 + .20 * Math.sin(t.x * 5 + 1) * Math.sin(t.y * 6 + 2) + .14 * Math.sin(t.z * 11 + t.x * 7) + .07 * Math.sin(t.y * 23 + t.z * 19); p.setXYZ(i, t.x * f, t.y * f * .85, t.z * f); } gt.computeVertexNormals(); }
  const NA = 130, arv = inst(gt, NA, `t=.155+.07*face+(fbm(vP.xy*7.+vH*9.)-.5)*.13;`), tron = inst(new T.CylinderGeometry(.11, .16, 3, 6).translate(0, 1.5, 0), NA, `t=.2+.04*face;`);
  for (let i = 0; i < NA; i++) { const s = rnd() * R.total, l = rnd() > .5 ? 1 : -1, [x, z] = R.em(s), r = R.rumo(s, 2), e = 1.3 + rnd() * .9; const X = x + Math.cos(r) * 5.2 * l, Z = z - Math.sin(r) * 5.2 * l; o.scale.setScalar(1); o.position.set(X, 0, Z); o.updateMatrix(); tron.setMatrixAt(i, o.matrix); o.position.y = 3 + e * .5; o.scale.setScalar(e); o.rotation.y = rnd() * 6; o.updateMatrix(); arv.setMatrixAt(i, o.matrix); } o.scale.setScalar(1);

  // ---- rastro de calor que a moto deixa
  const NS = Math.ceil(R.total / 2), tp = [], tn = [], ts = [], tl = [], ti = [];
  for (let i = 0; i <= NS; i++) { const s = i / NS * R.total, [x, z] = R.em(s), r = R.rumo(s, 3); for (const l of [-1, 1]) { tp.push(x, .09, z); tn.push(Math.cos(r) * l, 0, -Math.sin(r) * l); ts.push(s); tl.push(l); } if (i < NS) ti.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const gtl = new T.BufferGeometry(); gtl.setAttribute('position', new T.Float32BufferAttribute(tp, 3)); gtl.setAttribute('normal', new T.Float32BufferAttribute(tn, 3)); gtl.setAttribute('aS', new T.Float32BufferAttribute(ts, 1)); gtl.setAttribute('aL', new T.Float32BufferAttribute(tl, 1)); gtl.setIndex(ti);
  const rastro = new T.Mesh(gtl, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `attribute float aS,aL;uniform float uD;varying float vS,vL;void main(){vS=aS;vL=aL;vec3 p=position+normal*max(.34,uD*.0042);p.y+=uD*.004;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: COMUM + `uniform float uS;varying float vS,vL;void main(){float L=smoothstep(40.,300.,uD),a=uS-vS-mix(.0,.0,L);if(a<0.)discard;float q=exp(-a/mix(16.,900.,smoothstep(40.,500.,uD)));float w=abs(vL);float meio=mix(exp(-w*w*5.)*(.75+.25*vn(vec2(vS*3.,vL*3.))),1.,L);gl_FragColor=vec4(ferro(mix(.42+.34*q*meio,.48+.5*q,L)),uTermo*q*meio*mix(.85,1.,L)*mix(smoothstep(0.,.8,a),1.,L));}` })); rastro.frustumCulled = false; rastro.renderOrder = 3; g.add(rastro);

  return { g, anda(dt) { for (let i = 0; i < NM; i++) { const c = car[i]; c.s = (c.s + c.v * dt) % c.e.r.total; const [x, z] = c.e.r.em(c.s), r = c.e.r.rumo(c.s, 3), l = c.e.L * .45; o.position.set(x + Math.cos(r) * l, 0, z - Math.sin(r) * l); o.rotation.y = r; o.updateMatrix(); mov.setMatrixAt(i, o.matrix); } mov.instanceMatrix.needsUpdate = true; } };
}

/** Motoboy (Tripo): só a forma; a temperatura sai da posição de cada parte. */
export async function moto(C, U) {
  const [p, i] = await Promise.all([inflar(C.moto.p, Int16Array), inflar(C.moto.i, Uint16Array)]), n = p.length / 3, P = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) for (let a = 0; a < 3; a++) P[k * 3 + a] = p[k + a * n] / 32000;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(new T.BufferAttribute(i, 1)); g.computeVertexNormals();
  return new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: `varying vec3 vP,vV,vNw;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vV=w.xyz;vNw=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: COMUM + /* glsl */`
    varying vec3 vP,vV,vNw;
    float bola(vec3 c,vec3 r){return exp(-dot((vP-c)/r,(vP-c)/r));}
    void main(){ float f=abs(dot(normalize(cameraPosition-vV),normalize(vNw)));
      float t=.20+(fbm(vP.zy*22.)-.5)*.06;
      float corpo=smoothstep(-.02,.05,vP.y)*smoothstep(.235,.18,vP.z)*smoothstep(-.17,-.10,vP.z);
      corpo=max(corpo,bola(vec3(0.,-.05,.0),vec3(.3,.13,.10))*.9);
      t=mix(t,.50+(fbm(vP.xy*16.)-.5)*.20,corpo);
      t+=.30*bola(vec3(0.,.235,.02),vec3(.07,.03,.07));               // pescoco
      t+=.28*(bola(vec3(.15,.09,-.16),vec3(.035))+bola(vec3(-.15,.09,-.16),vec3(.035))); // maos
      t-=.10*smoothstep(.25,.30,vP.y);                                 // capacete
      t+=.62*bola(vec3(0.,-.17,-.045),vec3(.11,.075,.075));            // motor
      t+=.34*bola(vec3(0.,-.235,.12),vec3(.16,.035,.22));              // escape
      t+=.5*bola(vec3(0.,.05,-.32),vec3(.05,.05,.03));                 // farol
      vec2 r1=vec2(vP.z+.335,vP.y+.245),r2=vec2(vP.z-.295,vP.y+.245); float pn=max(smoothstep(.115,.135,length(r1))*step(length(r1),.17),smoothstep(.115,.135,length(r2))*step(length(r2),.17));
      t+=.24*pn*step(vP.y,-.1);
      t*=.70+.42*f; gl_FragColor=saida(vec3(.05,.03,.09),t); }` }));
}
