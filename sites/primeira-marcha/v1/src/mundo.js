import { BufferGeometry, BufferAttribute, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, InstancedBufferAttribute, ShaderMaterial, Mesh, Points, Group, Sphere, Vector3, DoubleSide, BackSide, SphereGeometry, AdditiveBlending, Frustum, Matrix4 } from 'three';
import { inflateSync } from 'three/examples/jsm/libs/fflate.module.js';
import Delaunator from 'delaunator';
import { LIB, FIM } from './glsl.js';

export const ENTRE = 34; // metros entre postes

export function abreTerreno(bin, m) {
  const b = inflateSync(bin); let o = 0;
  const i16 = (n, e) => { const r = new Float32Array(n); let a = 0; for (let i = 0; i < n; i++) { let v = b[o + i] | b[o + n + i] << 8; a = (a + v) << 16 >> 16; r[i] = a / e; } o += 2 * n; return r; };
  const u8 = n => { const r = new Uint8Array(n); let a = 0; for (let i = 0; i < n; i++) { a = (a + b[o + i]) & 255; r[i] = a; } o += n; return r; };
  const x = i16(m.n, 5), z = i16(m.n, 5), y = i16(m.n, 10), hor = u8(m.n), ao = u8(m.n), r = u8(m.n), g = u8(m.n), bl = u8(m.n), d = u8(m.n), s = i16(m.n, 1);
  const px = i16(m.r, 20), pz = i16(m.r, 20), py = i16(m.r, 20), lado = b.slice(o, o + m.r);
  for (let k = 0; k < 5; k++) for (const a of [px, pz]) { let ant = a[0]; for (let i = 1; i < m.r - 1; i++) { const v = a[i]; a[i] = (ant + 2 * v + a[i + 1]) / 4; ant = v; } }
  return { n: m.n, x, y, z, hor, ao, r, g, b: bl, d, s, pista: { n: m.r, x: px, y: py, z: pz, lado } };
}

const geo = (pos, idx, ex = {}) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); for (const k in ex) g.setAttribute(k, ex[k]); g.setIndex(new BufferAttribute(idx, 1)); return g; };

export function luzes(t) {
  const p = t.pista, L = []; eixos(p); // luz na ponta do braço, 1,6 m pra dentro
  for (let s = 0; s < (p.n - 1) * 2; s += ENTRE) { const i = s / 2, l = p.lado[i] ? 1 : -1, N = p.N[i]; L.push({ s, x: p.x[i] + N[0] * 4.75 * l, y: p.y[i], z: p.z[i] + N[1] * 4.75 * l, lx: p.x[i] + N[0] * 3.1 * l, ly: p.y[i] + 6.7, lz: p.z[i] + N[1] * 3.1 * l }); }
  return L;
}
function eixos(p) {
  const n = p.n, T = [], N = [];
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let x = p.x[b] - p.x[a], z = p.z[b] - p.z[a]; const l = Math.hypot(x, z) || 1; T.push([x / l, z / l]); N.push([-z / l, x / l]); }
  p.T = T; p.N = N;
}
export function terreno(t, U) {
  const pt = new Float64Array(t.n * 2), pos = new Float32Array(t.n * 3), c = new Uint8Array(t.n * 4), m = new Uint8Array(t.n * 4);
  for (let i = 0; i < t.n; i++) { pt[2 * i] = t.x[i]; pt[2 * i + 1] = t.z[i]; pos.set([t.x[i], t.y[i], t.z[i]], 3 * i); c.set([t.r[i], t.g[i], t.b[i], 255], 4 * i); m.set([t.hor[i], t.ao[i], t.d[i], 0], 4 * i); }
  // luz dos postes assada por ponto (somando os postes de verdade por perto)
  const G = new Map(), q = 20; for (const l of t.luzes) { const k = Math.floor(l.lx / q) + ',' + Math.floor(l.lz / q); (G.get(k) || G.set(k, []).get(k)).push(l); }
  for (let i = 0; i < t.n; i++) if (t.d[i] < 60) { let L = 0; const a = Math.floor(t.x[i] / q), b = Math.floor(t.z[i] / q); for (let u = -2; u < 3; u++) for (let v = -2; v < 3; v++) { const k = G.get((a + u) + ',' + (b + v)); if (k) for (const l of k) { const e = (l.lx - t.x[i]) ** 2 + (l.lz - t.z[i]) ** 2 + .6 * (l.ly - 6.7 - t.y[i]) ** 2; L += .9 * Math.exp(-e * .013) + .22 * Math.exp(-Math.sqrt(e) * .075); } } m[4 * i + 3] = Math.min(255, L * 150); }
  const tri = new Delaunator(pt).triangles, idx = new Uint32Array(tri.length);
  for (let i = 0; i < tri.length; i += 3) { const a = tri[i], b = tri[i + 1], d = tri[i + 2]; const k = (t.x[b] - t.x[a]) * (t.z[d] - t.z[a]) - (t.z[b] - t.z[a]) * (t.x[d] - t.x[a]); idx[i] = a; idx[i + 1] = k > 0 ? d : b; idx[i + 2] = k > 0 ? b : d; }
  const g = geo(pos, idx, { aC: new BufferAttribute(c, 4, true), aM: new BufferAttribute(m, 4, true), aS: new BufferAttribute(t.s, 1) });
  g.computeVertexNormals(); t.idx = idx; t.nor = g.attributes.normal.array;
  const mat = new ShaderMaterial({ uniforms: U, vertexShader: `attribute vec4 aC,aM;attribute float aS;varying vec3 vW,vN;varying vec4 vC,vM;varying float vS;
void main(){vW=position;vN=normal;vC=aC;vM=aM;vS=aS;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader: LIB + `uniform sampler2D tRocha,tChao,tCopas,tCopasN;varying vec3 vW,vN;varying vec4 vC,vM;varying float vS;
vec3 tri3(sampler2D t,vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(4.));float k=w.y/(w.x+w.y+w.z);return mix(texture2D(t,vec2(abs(n.x)>abs(n.z)?p.z:p.x,p.y)).rgb,texture2D(t,p.xz).rgb,k);}
void main(){
  float L=length(uCam-vW),d=vM.z*255.;vec3 N=normalize(vN);
  vec2 wy=vW.xz+vW.y*vec2(.9,-.6);float n1=tri3(tRuido,vW*.011,N).g,n2=texture2D(tRuido,wy*.0023).r;
  vec3 base=pow(vC.rgb,vec3(2.2))*vec3(3.7,2.85,1.95);base=mix(base,vec3(dot(base,vec3(.3,.6,.1)))*vec3(1.05,1.08,.62),.35);
  // mata: textura de copas feita com as mesmas árvores 3D, vistas de cima
  float fade=1.-smoothstep(700.,3800.,L);vec2 uc=vW.xz/64.;vec2 ud=mat2(.8,.6,-.6,.8)*vW.xz/91.+.37;float mx=smoothstep(.42,.58,n1*.6+n2*.4);
  vec2 lat=vec2(abs(N.x)>abs(N.z)?vW.z:vW.x,vW.y)/64.;float wl=smoothstep(.80,.60,N.y);
  vec3 ca=mix(mix(texture2D(tCopas,uc).rgb,texture2D(tCopas,ud).rgb,mx),texture2D(tCopas,lat).rgb,wl);vec3 cn=mix(mix(texture2D(tCopasN,uc).rgb,texture2D(tCopasN,ud).rgb,mx),texture2D(tCopasN,lat).rgb,wl);
  float lc=dot(ca,vec3(.3,.6,.1));vec3 mata=base*mix(vec3(1.),pow(ca,vec3(1.7))*vec3(3.4,2.7,4.4),.9)*(.62+.76*n2);
  float dom=mix(.6,smoothstep(.05,.8,cn.b),fade);
  vec3 Nm=normalize(N*vec3(1.,1.,1.)+vec3(cn.r-.5,0.,.5-cn.g)*2.3*fade);
  // paredão de basalto onde é íngreme, e o corte do barranco
  float corte=smoothstep(26.,9.,d)*smoothstep(5.,7.,d);
  float ing=smoothstep(.70,.50,N.y-corte*.16+(n1-.5)*.55+(n2-.5)*.25)*smoothstep(4.5,8.,d);
  vec3 r1=tri3(tRocha,vW*vec3(.10,.075,.10),N),r2=tri3(tRocha,vW*vec3(.023,.012,.023),N);
  vec3 r0=tri3(tRocha,vW*vec3(.31,.26,.31),N);vec3 ro=pow(r1,vec3(2.2))*.8+pow(r2,vec3(2.2))*.6;ro*=mix(vec3(1.),pow(r0,vec3(2.2))*3.2+.25,smoothstep(120.,20.,L));ro=mix(vec3(dot(ro,vec3(.33))),ro,.35)*vec3(.95,.93,.86)*mix(.55,1.25,n2);
  ro=mix(ro,mata*.9,smoothstep(.50,.64,tri3(tRuido,vW*.05,N).g)*.7);
  // beira da pista: terra, folha e grama rente
  vec3 ch=pow(tri3(tChao,vW*.22,N),vec3(2.2));vec2 wf=vW.xz+vW.y*vec2(.8,.6);float fin=texture2D(tRuido,wf*.09).g,ff=texture2D(tRuido,wf*.47).g;vec3 gr=mix(ch*vec3(.75,.88,.5),base*1.1,clamp(.1+1.1*fin,0.,.85))*(.25+.75*fin+.85*ff);gr=mix(gr,ro*.8,smoothstep(.52,.36,fin)*.7);
  float perto=max(smoothstep(16.,7.,d),smoothstep(60.,15.,L)*(1.-ing));
  vec3 alb=mix(mata,gr,perto*.9);vec3 Nf=normalize(mix(Nm,N,perto));
  alb=mix(alb,ro,ing);Nf=normalize(mix(Nf,N,ing*.8));
  alb=mix(alb,ch*.55,smoothstep(5.4,4.2,d));
  float ao=vM.y*mix(1.,.55+.45*dom,fade*(1.-perto));
  vec3 c=luz(alb,Nf,vW,vS,1e3,solv(vM.x),ao);c+=sodio(alb)*uLampC*vM.w*1.7*smoothstep(uOnda+30.,uOnda-30.,vS)*(.45+.55*max(Nf.y,0.))*mix(.5,1.,dom);
  c+=alb*uSunC*solv(vM.x)*.10*(1.-ing); // luz que atravessa a folha
  gl_FragColor=vec4(ar(c,vW),1.);${FIM}}` });
  const o = new Mesh(g, mat); o.frustumCulled = false; return o;
}

// ---------- pista, mureta ----------
export function pista(t, U) {
  const p = t.pista, n = p.n, { T, N } = p;
  const faixa = (perfil, passo, cond) => { // perfil: [[lado, altura, nx, ny]...]
    const pos = [], uv = [], nor = [], tg = [], hr = [], idx = []; const k = perfil.length; let ant = -1, ladoAnt = -9;
    for (let i = 0; i < n; i += passo) {
      const l = cond ? cond(i) : 1; if (!l) { ant = -1; continue; }
      if (l !== ladoAnt) ant = -1; ladoAnt = l;
      const b = pos.length / 3;
      for (const q of perfil) { const o = q[0] * l; pos.push(p.x[i] + N[i][0] * o, p.y[i] + q[1], p.z[i] + N[i][1] * o); uv.push(o, i * 2); nor.push(N[i][0] * q[2] * l, q[3], N[i][1] * q[2] * l); tg.push(T[i][0], T[i][1]); }
      if (ant >= 0) for (let j = 0; j < k - 1; j++) { if (perfil[j][4]) continue; const A = ant + j, B = b + j; idx.push(A, B, A + 1, A + 1, B, B + 1); }
      ant = b;
    }
    const g = geo(new Float32Array(pos), new Uint32Array(idx), { normal: new BufferAttribute(new Float32Array(nor), 3), uv: new BufferAttribute(new Float32Array(uv), 2), aT: new BufferAttribute(new Float32Array(tg), 2), aH: new BufferAttribute(new Float32Array(pos.length / 3).map((_, i) => t.hp(pos[3 * i], pos[3 * i + 2])), 1) });
    return g;
  };
  const VS = `attribute vec2 aT;attribute float aH;varying vec3 vW,vN;varying vec2 vU,vTg;varying float vH;void main(){vW=position;vN=normal;vU=uv;vTg=aT;vH=aH;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
  const VAR = `varying vec3 vW,vN;varying vec2 vU,vTg;varying float vH;`;
  const g1 = faixa([[-3.75, -.35, 0, 1], [-3.5, 0, 0, 1], [0, .04, 0, 1], [3.5, 0, 0, 1], [3.75, -.35, 0, 1]], 1);
  const m1 = new ShaderMaterial({ uniforms: U, side: DoubleSide, vertexShader: VS, fragmentShader: LIB + VAR + `uniform sampler2D tPista,tSomb;uniform mat4 uSombM;uniform vec4 uBase;
float sombra(vec3 w){vec4 q=uSombM*vec4(w,1.);vec2 p=q.xy*.5+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)return 0.;float s=0.;for(int i=0;i<9;i++){vec2 o=vec2(float(i-(i/3)*3)-1.,float(i/3)-1.)*.0035;s+=texture2D(tSomb,p+o).r;}return s/9.;}
void main(){
  float L=length(uCam-vW),x=vU.x,s=vU.y,ax=abs(x);float det=1.-smoothstep(40.,160.,L);
  vec2 wv=vec2(x,s);float n=texture2D(tRuido,wv*.021).g,n3=texture2D(tRuido,wv*vec2(.13,.017)).g,n4=texture2D(tRuido,wv*.35).g;
  vec3 tx=pow(texture2D(tPista,wv*.24).rgb,vec3(2.2));
  vec3 a=vec3(.20,.195,.18)*(.62+.76*n)*mix(1.,.55+dot(tx,vec3(.33))*1.9,det)*(.85+.3*n4);
  // placas de concreto: cada uma com um tom; junta a cada 5 m e no meio
  float pl=floor(s/5.)+floor(x/3.5+4.)*57.;a*=.86+.28*fract(sin(pl*12.99)*437.5);
  float aa=fwidth(s)+.012,ab=fwidth(x)+.012;float js=abs(fract(s/5.+.5)-.5)*5.;
  float j=max(1.-smoothstep(.018,.018+aa*1.3,js),1.-smoothstep(.015,.015+ab*1.3,abs(x)))*min(1.,.05/aa);a*=1.-.62*j;
  float remendo=smoothstep(.62,.64,fract(sin(pl*3.7)*91.7))*step(.965,fract(sin(pl*7.7)*51.3));a=mix(a,vec3(.06),remendo*.7);
  // trilha de pneu e risco de óleo
  float lx=ax-1.75;float tr=exp(-pow((abs(lx)-.68)/.27,2.));a*=1.-.20*tr*(.6+.8*n3);a*=1.-.34*exp(-lx*lx*7.)*smoothstep(.35,.7,n3);
  float mus=smoothstep(2.9,3.5,ax+(n-.5)*1.2);a=mix(a,vec3(.032,.042,.018),mus*.72);
  // tinta: dupla amarela e borda branca, gastas
  float gasto=smoothstep(.25,.52,n4*.6+n*.5);float am=(1.-smoothstep(.05,.05+ab,abs(ax-.14)))*gasto;float br=(1.-smoothstep(.05,.05+ab,abs(ax-3.18)))*gasto;
  float q=min(1.,.1/ab);a=mix(a,vec3(.62,.33,.03),am*.85*q);a=mix(a,vec3(.5),br*.75*q);
  float sv=solv(vH)*(1.-sombra(vW));
  // contato do carro com o chão
  vec2 lc=vW.xz-uBase.xy;vec2 c2=abs(vec2(dot(lc,vec2(uBase.w,-uBase.z)),dot(lc,uBase.zw)));
  float e=length(max(c2-vec2(.50,1.55),0.));float oc=1.-.90*exp(-e*e*5.5);
  vec3 N=normalize(vN);vec3 c=luz(a,N,vW,s,max(ax-1.,0.),sv,oc);
  // pista úmida: reflete céu e a luz dos postes em risco comprido
  float um=mix(.35,1.,smoothstep(.42,.62,n))*.9;vec3 V=normalize(uCam-vW),R=reflect(-V,N);float fr=.03+.97*pow(1.-max(V.y,0.),5.);
  c+=ceu(vec3(R.x,max(R.y,.02),R.z))*fr*um*.55*uAmb*oc;
  vec2 T=vTg,NN=vec2(-vTg.y,vTg.x);vec3 Rl=vec3(dot(R.xz,NN),dot(R.xz,T),R.y);
  for(int k=-1;k<2;k++){float sl=(floor((s+17.)/34.)+float(k))*34.;vec3 pl2=vec3(-x,sl-s,6.6);pl2.x=clamp(Rl.x/max(Rl.z,.02)*6.6,-5.2-x,5.2-x);vec3 dl=normalize(pl2);
    float h=max(dot(dl,normalize(vec3(Rl.x,Rl.y,Rl.z))),0.);c+=uLampC*smoothstep(uOnda+16.,uOnda-16.,sl)*pow(h,150.)*um*(.06+fr)*2.2*oc;}
  gl_FragColor=vec4(ar(c,vW),1.);${FIM}}` });
  const pistaM = new Mesh(g1, m1);
  // mureta baixa do lado do vale
  const g2 = faixa([[4.15, -.5, -1, 0], [4.15, .72, -1, 0, 1], [4.15, .72, 0, 1], [4.42, .72, 0, 1, 1], [4.42, .72, 1, 0], [4.42, -1.5, 1, 0]], 1, i => p.lado[i] ? 1 : -1);
  const g3 = faixa([[3.55, -.02, 0, 1], [3.75, -.16, -.5, .8], [4.0, -.16, 0, 1], [4.2, .02, -.7, .7], [4.5, .10, 0, 1]], 1, i => p.lado[i] ? -1 : 1);
  const m2 = new ShaderMaterial({ uniforms: U, side: DoubleSide, vertexShader: VS, fragmentShader: LIB + VAR + `uniform sampler2D tPista;
void main(){float s=vU.y;vec3 N=normalize(vN);float h=vW.y;float n=texture2D(tRuido,vec2(s*.05,h*.3)).g,m=texture2D(tRuido,vec2(s*.011,h*.05)).g;
  float fi=texture2D(tRuido,vec2(s*.9,h*.9)).g,tp=dot(pow(texture2D(tPista,vec2(s*.5,h*.9)).rgb,vec3(2.2)),vec3(.33));vec3 a=vec3(.17,.165,.15)*(.55+.9*n)*(.45+1.1*fi)*(.5+2.2*tp);a=mix(a,vec3(.035,.05,.018),smoothstep(.44,.62,m+(1.-N.y)*.05)*.85);a*=.55+.45*smoothstep(.0,.25,abs(N.y)+.3);
  float aa=fwidth(s)+.01;a*=1.-.6*(1.-smoothstep(.03,.03+aa,abs(fract(s/8.)-.5)*8.))*min(1.,.08/aa);
  vec3 c=luz(a,N,vW,s,1.6,solv(vH),.8);gl_FragColor=vec4(ar(c,vW),1.);${FIM}}` });
  const gr = new Group(); gr.add(pistaM, new Mesh(g2, m2), new Mesh(g3, m2)); gr.children.forEach(o => o.frustumCulled = false); gr.pista = pistaM; return gr;
}

// ---------- postes ----------
export function postes(t, U) {
  const L = t.luzes;
  const pos = [], nor = [], ss = [], idx = [];
  const tubo = (a, b, r0, r1, s) => { const d = new Vector3().subVectors(b, a).normalize(), u = new Vector3(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(), v = new Vector3().crossVectors(d, u), k = pos.length / 3; for (let j = 0; j < 6; j++) { const w = j / 6 * 6.2832; for (const [q, r] of [[a, r0], [b, r1]]) { const n = u.clone().multiplyScalar(Math.cos(w)).addScaledVector(v, Math.sin(w)); pos.push(q.x + n.x * r, q.y + n.y * r, q.z + n.z * r); nor.push(n.x, n.y, n.z); ss.push(s); } const A = k + 2 * j, B = k + 2 * ((j + 1) % 6); idx.push(A, B, A + 1, A + 1, B, B + 1); } };
  for (const q of L) { const b = new Vector3(q.x, q.y - .6, q.z), m = new Vector3(q.x, q.y + 6.4, q.z), e = new Vector3(q.lx, q.ly + .08, q.lz); tubo(b, m, .085, .055, q.s); tubo(m, e, .035, .03, q.s); const e2 = e.clone().addScaledVector(new Vector3().subVectors(e, m).normalize(), .55); tubo(e, e2, .09, .05, q.s); }
  const g = geo(new Float32Array(pos), new Uint32Array(idx), { normal: new BufferAttribute(new Float32Array(nor), 3), aS: new BufferAttribute(new Float32Array(ss), 1) });
  const o = new Mesh(g, new ShaderMaterial({ uniforms: U, vertexShader: `attribute float aS;varying vec3 vW,vN;varying float vS;void main(){vW=position;vN=normal;vS=aS;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, fragmentShader: LIB + `varying vec3 vW,vN;varying float vS;void main(){vec3 c=luz(vec3(.11,.115,.11),normalize(vN),vW,vS,4.,1.,.8);gl_FragColor=vec4(ar(c,vW),1.);${FIM}}` }));
  const lp = new Float32Array(L.length * 3), ls = new Float32Array(L.length); L.forEach((q, i) => { lp.set([q.lx, q.ly, q.lz], 3 * i); ls[i] = q.s; });
  const gp = new BufferGeometry(); gp.setAttribute('position', new BufferAttribute(lp, 3)); gp.setAttribute('aS', new BufferAttribute(ls, 1));
  const pt = new Points(gp, new ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader: LIB + `attribute float aS;uniform float uPx;varying float vI,vG;
void main(){vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float L=-m.z;
  float on=smoothstep(uOnda+12.,uOnda-12.,aS),fl=1.+1.6*exp(-pow((aS-uOnda+18.)/22.,2.));
  float od=uNuv.z>0.?coluna(position,uNuv.x):0.;float hal=1.+4.5*(1.-exp(-od*.9));
  float tam=max(uPx*1.9*hal/L,uPx*.013*(1.+700./(L+500.)));vG=clamp(uPx*.35/L/tam,.05,.3);
  vI=on*fl*exp(-od*.75)*exp(-L*.00007)*min(1.,length(uLampC)*2.);gl_PointSize=vI<.004?0.:min(tam,uPx*.5);if(vI<.004)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader: `varying float vI,vG;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;float k=1.-r;float a=atan(p.y,p.x);
  float est=pow(abs(cos(a*3.)),60.)*.30*k*k;float g=pow(k,3.2)*.42+est+smoothstep(vG,vG*.35,r)*2.2;
  gl_FragColor=vec4(mix(vec3(1.,.50,.10),vec3(1.,.86,.55),smoothstep(.3,1.4,g))*g*vI*2.3,1.);${FIM}}` }));
  o.frustumCulled = pt.frustumCulled = false; const G = new Group(); G.add(o, pt); G.L = L; G.pontos = pt; return G;
}

// ---------- mata: impostores (3 alturas de câmera por planta, com normal) ----------
const TAM = [1.67, 2.04, 1.0, 4.21, 5.03, 5.03, 4.56, 24.4];
export function mata(t, U, cota) {
  let sd = 1234567; const R = () => (sd = Math.imul(sd ^ sd >>> 15, 1 | sd), sd ^= sd + Math.imul(sd ^ sd >>> 7, 61 | sd), ((sd ^ sd >>> 14) >>> 0) / 4294967296);
  const BL = 110, baldes = new Map(), I = t.idx;
  for (let q = 0; q < I.length; q += 3) {
    const a = I[q], b = I[q + 1], c = I[q + 2], d = (t.d[a] + t.d[b] + t.d[c]) / 3; if (d > 235 || d < 4) continue;
    const ux = t.x[b] - t.x[a], uz = t.z[b] - t.z[a], uy = t.y[b] - t.y[a], vx = t.x[c] - t.x[a], vz = t.z[c] - t.z[a], vy = t.y[c] - t.y[a];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, ar2 = Math.hypot(nx, ny, nz), ny1 = Math.abs(ny) / ar2; const A = Math.abs(ny) / 2; if (ny1 < .36) continue;
    const campo = t.y[a] > 1372 ? .25 : 1;
    const dens = (d < 7 ? .60 : d < 12 ? .42 : d < 30 ? .13 : d < 90 ? .062 * campo : .046 * campo) * cota * (ny1 < .6 ? .6 : 1); let k = A * dens; k = Math.floor(k) + (R() < k % 1 ? 1 : 0);
    for (; k > 0; k--) {
      let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, mi = (f) => f[a] * w + f[b] * u + f[c] * v;
      const D = mi(t.d); if (D < 5.0) continue; const r = R(); let va, es;
      if (D < 9) { va = r < .66 ? 0 : r < .705 ? 1 : 2; } else if (D < 15) va = r < .26 ? 0 : r < .30 ? 1 : r < .62 ? 2 : 3 + Math.floor(R() * 4); else va = campo < 1 && r < .5 ? 0 : r < .05 ? 1 : r < .12 ? 2 : r < .30 ? 3 : r < .52 ? 4 : r < .74 ? 5 : r < .9 ? 6 : 7;
      es = va === 0 ? .7 + R() * .7 : va === 1 ? .62 + R() * .42 : va === 2 ? 1.1 + R() * 1.1 : va === 7 ? .30 + R() * .13 : (D < 15 ? .45 + R() * .35 : .85 + R() * .75);
      if (va > 0 && Math.hypot(mi(t.x) + 1120, mi(t.z) + 120) < 150 && mi(t.x) + mi(t.z) > -1262) { if (va !== 0 && va !== 2 || R() < .5) continue; es *= .55; }
      const s = t.s[a], B = Math.floor(s / BL); if (!baldes.has(B)) baldes.set(B, []);
      baldes.get(B).push([mi(t.x), mi(t.y) - (va > 2 ? .25 : .04), mi(t.z), TAM[va] * es, s + R() * 3, D, mi(t.hor) / 255, va + R() * .96, mi(t.r), mi(t.g), mi(t.b)]);
    }
  }
  const mat = new ShaderMaterial({ uniforms: U, side: DoubleSide, vertexShader: LIB + `attribute vec2 aQ;attribute vec4 iA,iB;attribute vec3 iC;varying vec2 vUv;varying vec3 vW,vR,vUp,vV,vC;varying vec4 vI;
void main(){float va=floor(iB.w),rd=fract(iB.w);float R=iA.w*.53;vec3 C=iA.xyz+vec3(0.,R,0.);vec3 V=normalize(uCam-C);
  float el=asin(clamp(V.y,-1.,1.))+(rd-.5)*.3;float j=el<.36?0.:el<1.0?1.:2.;
  vec3 rt=normalize(cross(vec3(0.,1.,0.),V)+1e-5),up=cross(V,rt);
  // nada na frente da lente nem entre a câmera e o Fusca
  vec3 cc=uCarro-uCam;float tt=clamp(dot(C-uCam,cc)/dot(cc,cc),0.,1.);float dl=length(C-uCam-cc*tt);float lim=dot(cc,cc)<19600.?R*1.05+.8:0.;
  float k=smoothstep(lim,lim+1.2,dl)*smoothstep(R*.8,R*.8+1.5,length(uCam-C));
  float fx=mod(rd*37.,1.)<.5?-1.:1.;
  vec3 W=C+(rt*aQ.x+up*aQ.y)*R*k;W+=rt*sin(uT*1.3+rd*30.+C.x)*.012*R*(aQ.y+1.);
  vW=W;vR=rt*fx;vUp=up;vV=V;vC=iC;vI=vec4(iB.x,iB.y,iB.z,rd);
  vUv=vec2((va+.5+aQ.x*fx*.495)/8.,(j+.5-aQ.y*.495)/3.);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);if(k<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader: LIB + `uniform sampler2D tAtlas,tAtlasN;varying vec2 vUv;varying vec3 vW,vR,vUp,vV,vC;varying vec4 vI;
void main(){vec4 t=texture2D(tAtlas,vUv);if(t.a<.42)discard;vec3 n=texture2D(tAtlasN,vUv).xyz*2.-1.;vec3 N=normalize(vR*n.x+vUp*n.y+vV*n.z+vec3(0.,.35,0.));
  vec3 a=pow(t.rgb,vec3(2.2));vec3 b=pow(vC,vec3(2.2))*vec3(3.7,2.85,1.95);float la=dot(a,vec3(.3,.6,.1)),pl=smoothstep(.16,.34,la);
  if(vUv.x<.125)a*=vec3(.52,.50,.50);
  a=mix(a*vec3(.95,1.35,.72),b*(.35+la*9.),.36*(1.-pl))*(.75+.55*vI.w);
  if(abs(floor(vUv.x*8.)-1.)<.5){float lp=dot(a,vec3(.33));a=mix(a,vec3(lp)*vec3(1.05,.95,.80)*.62,pl);}
  float sv=solv(vI.z);vec3 c=luz(a,N,vW,vI.x,max(vI.y-2.,0.),sv,.92);
  c+=a*uSunC*sv*pow(max(dot(-vV,uSun),0.),3.)*.38; // contraluz na folha
  gl_FragColor=vec4(ar(c,vW),1.);${FIM}}` });
  const G = new Group(), Q = new BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2); let tot = 0;
  for (const [B, L] of baldes) {
    const n = L.length, f = new Float32Array(n * 8), c = new Uint8Array(n * 3), ce = new Vector3(); tot += n;
    L.forEach((q, i) => { f.set(q.slice(0, 8), 8 * i); c.set([q[8], q[9], q[10]], 3 * i); ce.x += q[0] / n; ce.y += q[1] / n; ce.z += q[2] / n; });
    let r = 0; L.forEach(q => r = Math.max(r, Math.hypot(q[0] - ce.x, q[1] - ce.y, q[2] - ce.z)));
    const g = new InstancedBufferGeometry(); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aQ', Q); g.setAttribute('position', new BufferAttribute(new Float32Array(12), 3));
    const ib = new InstancedInterleavedBuffer(f, 8); g.setAttribute('iA', new InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iB', new InterleavedBufferAttribute(ib, 4, 4)); g.setAttribute('iC', new InstancedBufferAttribute(c, 3, true)); g.instanceCount = n;
    const m = new Mesh(g, mat); m.frustumCulled = false; m.userData = { ce, r: r + 6, n }; G.add(m);
  }
  G.total = tot; const fr = new Frustum(), M = new Matrix4(), sf = new Sphere();
  G.escolhe = (cam, alc) => { fr.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let v = 0; for (const m of G.children) { const u = m.userData, d = Math.max(0, u.ce.distanceTo(cam.position) - u.r); sf.center.copy(u.ce); sf.radius = u.r; m.visible = d < alc && fr.intersectsSphere(sf); if (m.visible) { m.geometry.instanceCount = Math.ceil(u.n * Math.min(1, Math.max(.12, 1.15 - d / alc))); v += m.geometry.instanceCount; } } return v; };
  return G;
}

export function ceuMalha(U) {
  const m = new Mesh(new SphereGeometry(1, 48, 32), new ShaderMaterial({ uniforms: U, side: BackSide, depthWrite: false, vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}`,
    fragmentShader: LIB + `varying vec3 vD;float h3(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5);}
void main(){vec3 d=normalize(vD);vec3 c=ceu(d);
  if(d.y>0.){vec2 q=d.xz/(d.y+.16);float w=texture2D(tRuido,q*vec2(.10,.23)+uT*.0004).r*.65+texture2D(tRuido,q*vec2(.31,.9)-uT*.0006).g*.35;float ci=smoothstep(.50,.80,w)*smoothstep(.02,.22,d.y);
    c=mix(c,(uHor*.75+uGlow*.55+uSunC*.10)*mix(.35,1.,uAmb),ci*.55);
    vec3 g=d*190.,i=floor(g);float e=h3(i);vec3 f=fract(g)-.5;c+=vec3(.8,.88,1.)*step(.9965,e)*smoothstep(.38,.0,length(f))*uStar*fract(e*911.)*smoothstep(.02,.35,d.y)*(1.-ci);}
  c+=uSunC*smoothstep(.99982,1.,dot(d,uSun))*16.+uSunC*pow(max(dot(d,uSun),0.),9000.)*3.;
  gl_FragColor=vec4(ar(c,uCam+d*(d.y<0.?30000.:9000.)),1.);${FIM}}` }));
  m.frustumCulled = false; m.renderOrder = 5; return m;
}
