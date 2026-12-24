import * as T from 'three';
import { partitura, nota, mesa, COLCHEIA, ENTRADA } from './musica.js';
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search || location.hash.slice(1));
const PARA = (Q.get('para') || '').slice(0, 28), CARTAO = Q.has('para') || Q.has('cartao') || !!window.NATAL.cartao, FILME = Q.has('filme'), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches && !FILME;
const S = (window.NATAL.sites).map((s, k) => ({...s, k})).filter(s => !CARTAO || s.pub), N = S.length, VOO = Math.ceil(N / 6), M = partitura(VOO);
const VEL = 3.7, FIM = M.fim + 1.2, rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(11);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x;
const io = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;

const R = new T.WebGLRenderer({canvas: $('#c'), antialias: true, preserveDrawingBuffer: FILME}); R.outputColorSpace = T.SRGBColorSpace;
const FUNDO = new T.Color('#0b2019'), cena = new T.Scene(); R.setClearColor(FUNDO);
const cam = new T.PerspectiveCamera(50, 1, .08, 400);
/* ---------- a árvore fica no fim do caminho; a altura e o raio mandam em tudo ---------- */
const ALT = 7.9, RAIO = 2.5, PE = -3.9, ZC = -VEL * M.arvore, eixo = new T.Vector3(0, 0, 0);
let PERTO = 2.6, DIST = 12, girar = 0, vgirar = 0;
const arv = new T.Group(); cena.add(arv);

/* cartões: 1 malha instanciada, textura única com todos os sites */
const CEL = window.NATAL.cel, atlas = new T.TextureLoader().load(window.NATAL.atlas, () => { pronto(); }); atlas.colorSpace = T.SRGBColorSpace; atlas.generateMipmaps = true; atlas.anisotropy = 8; atlas.flipY = false;
const LC = 1, AC = CEL.h / CEL.w, geo = new T.PlaneGeometry(LC, AC), uvs = new Float32Array(N * 2), luz = new Float32Array(N);
S.forEach((s, i) => { uvs[i * 2] = s.k % CEL.col; uvs[i * 2 + 1] = Math.floor(s.k / CEL.col); });
geo.setAttribute('cel', new T.InstancedBufferAttribute(uvs, 2)); const aLuz = new T.InstancedBufferAttribute(luz, 1); geo.setAttribute('luz', aLuz);
const VS_CARTAO = `attribute vec2 cel;attribute float luz;varying vec2 u;varying vec2 c;varying float l;varying float z;varying float lado;void main(){u=uv;c=cel;l=luz;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}`;
const matC = new T.ShaderMaterial({side: T.DoubleSide, transparent: true, uniforms: {m: {value: atlas}, g: {value: new T.Vector2(CEL.col, CEL.lin)}, t: {value: new T.Vector2(CEL.w, CEL.h)}, f: {value: FUNDO}, nev: {value: 26}, esc: {value: 0}},
  vertexShader: VS_CARTAO, fragmentShader: `uniform sampler2D m;uniform vec2 g,t;uniform vec3 f;uniform float nev,esc;varying vec2 u,c;varying float l,z;
  float cx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  void main(){vec2 a=vec2(1.,t.y/t.x),p=(u-.5)*a;float d=cx(p,a*.5-.012,.075);float w=fwidth(d);float al=1.-smoothstep(-w,w,d);if(al<.01)discard;
  vec3 col;if(gl_FrontFacing){vec2 q=vec2(u.x,1.-u.y);vec2 mg=.8/t;q=clamp(q,mg,1.-mg);col=texture2D(m,(c+q)/g).rgb;}else col=vec3(.012,.03,.022);
  float bo=smoothstep(-.03,-.012,d);float fr=gl_FrontFacing?1.:.12;col=mix(col,vec3(1.,.62,.28)*(.35+l*.95)*fr,bo*.85);col*=1.-esc*.72;col+=vec3(1.,.55,.22)*l*.045*fr;
  col=mix(col,f,1.-exp(-pow(z/nev,2.)));gl_FragColor=vec4(col,al*smoothstep(.1,.5,z));
  #include <colorspace_fragment>
  }`});
const cart = new T.InstancedMesh(geo, matC, N); cart.frustumCulled = false; cena.add(cart);
/* cartão ampliado (textura própria, maior) */
const lupa = new T.InstancedMesh(new T.PlaneGeometry(LC, AC), matC.clone(), 1); lupa.geometry.setAttribute('cel', new T.InstancedBufferAttribute(new Float32Array(2), 2)); lupa.geometry.setAttribute('luz', new T.InstancedBufferAttribute(new Float32Array([.25]), 1));
lupa.material.uniforms.nev.value = 999; lupa.material.depthTest = false; lupa.renderOrder = 9; lupa.frustumCulled = false; lupa.visible = false; cena.add(lupa);

const voo = S.map((s, i) => { const lado = i % 2 ? 1 : -1, a = rnd(); return {t: ENTRADA + i * COLCHEIA, x: lado * (.56 + a * .42), y: [.15, 1.05, -.5, .6, 1.5, -.15][i % 6] + (rnd() - .5) * .35, ry: -lado * (.3 + rnd() * .3), rz: (rnd() - .5) * .22, lado}; });
const slot = S.map((s, i) => { const u = (i + .5) / N, q = Math.sqrt(1 - u * .985), h = 1 - q; return {h, r: RAIO * q * .98 + .16, a: i * 2.39996, y: PE + .62 + h * (ALT - .85), e: .47 * (.78 + .3 * q)}; });

/* galhos: agulhas de verdade, crescem de baixo pra cima */
{ const P = [], B = [], H = [], C = []; const cor = new T.Color(), up = new T.Vector3(0, 1, 0), d = new T.Vector3(), n = new T.Vector3(), l = new T.Vector3(), o = new T.Vector3();
  for (let g = 0; g < 760; g++) { const q = Math.sqrt(1 - (g + .5) / 760 * .996), h = 1 - q, a = g * 2.39996 + rnd() * .3, comp = RAIO * q * (.86 + rnd() * .2) + .05, y = PE + .55 + h * (ALT - .5), queda = .34 + .2 * q;
    const na = Math.round(18 + 62 * q);
    for (let k = 0; k < na; k++) { const f = .12 + .88 * Math.sqrt((k + rnd()) / na), r = f * comp; o.set(Math.cos(a) * r, y - f * f * queda * comp * .55 + .06, Math.sin(a) * r);
      const w = (1 - f) * .3 + .06; o.x += (rnd() - .5) * w * 2; o.z += (rnd() - .5) * w * 2; o.y += (rnd() - .5) * w;
      d.set(Math.cos(a) * .8 + (rnd() - .5) * 1.7, .1 + (rnd() - .5) * 1.3, Math.sin(a) * .8 + (rnd() - .5) * 1.7).normalize(); l.crossVectors(d, n.set(rnd() - .5, rnd() - .5, rnd() - .5)).normalize();
      const L = .13 + rnd() * .13, g2 = .013; for (const [s, e] of [[-1, 0], [1, 0], [0, 1]]) { P.push(o.x + l.x * g2 * s + d.x * L * e, o.y + l.y * g2 * s + d.y * L * e, o.z + l.z * g2 * s + d.z * L * e); B.push(0, y, 0); H.push(h); cor.setHSL(.37 + rnd() * .05, .58, (.006 + .05 * f * f * f) * (.5 + rnd()) * (e ? 1.7 : .8)); C.push(cor.r, cor.g, cor.b); } } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('b', new T.Float32BufferAttribute(B, 3)); G.setAttribute('h', new T.Float32BufferAttribute(H, 1)); G.setAttribute('cor', new T.Float32BufferAttribute(C, 3));
  var matG = new T.ShaderMaterial({side: T.DoubleSide, uniforms: {k: {value: 0}, ac: {value: 0}, esc: {value: 0}, f: {value: FUNDO}}, vertexShader: `attribute vec3 b,cor;attribute float h;uniform float k;varying vec3 c;varying float q;void main(){float g=smoothstep(h*.72,h*.72+.28,k);g=1.-pow(1.-g,3.);vec3 p=mix(b,position,g);p.y-=(1.-g)*.5;c=cor;q=length(position.xz-b.xz);gl_Position=g<.002?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec3 c;varying float q;uniform float ac,esc;uniform vec3 f;void main(){vec3 o=c*(1.+ac*vec3(1.1,.75,.4));gl_FragColor=vec4(o*(1.-esc*.7),1.);
    #include <colorspace_fragment>
    }`}); arv.add(new T.Mesh(G, matG));
  var tronco = new T.Mesh(new T.CylinderGeometry(.09, .2, 1.1, 10), new T.MeshBasicMaterial({color: '#1c0f08'})); tronco.position.y = PE + .4; arv.add(tronco);
  var miolo = new T.Mesh(new T.ConeGeometry(RAIO * .74, ALT * .86, 24, 1, true), new T.MeshBasicMaterial({color: '#04100b'})); miolo.position.y = PE + .75 + ALT * .43; arv.add(miolo); }

/* lâmpadas: o mesmo fio que faz o caminho se enrola na árvore */
const NL = 420, fio = {A: [], B: [], c: [], f: []};
for (let i = 0; i < NL; i++) { const u = i / NL, a = u * 62, z = ZC * u * 1.04 + 2; fio.A.push(Math.cos(a) * 2.5, Math.sin(a) * 2.05, z); const q = Math.sqrt(1 - u * .985), b = u * Math.PI * 2 * 11; fio.B.push(Math.cos(b) * (RAIO * q * 1.02 + .13), PE + .5 + (1 - q) * (ALT - .55) + Math.sin(u * 700) * .03, Math.sin(b) * (RAIO * q * 1.02 + .13)); const lar = i % 7 === 3; fio.c.push(1, lar ? .36 : .74, lar ? .05 : .38); fio.f.push(rnd()); }
const gL = new T.BufferGeometry(); gL.setAttribute('position', new T.Float32BufferAttribute(fio.B, 3)); gL.setAttribute('pa', new T.Float32BufferAttribute(fio.A, 3)); gL.setAttribute('cor', new T.Float32BufferAttribute(fio.c, 3)); gL.setAttribute('f', new T.Float32BufferAttribute(fio.f, 1));
const matL = new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: {k: {value: 0}, t: {value: 0}, px: {value: 1}, eixo: {value: eixo}, gi: {value: 0}, bri: {value: 1}, esc: {value: 0}},
  vertexShader: `attribute vec3 pa,cor;attribute float f;uniform float k,t,px,gi;uniform vec3 eixo;varying vec3 c;varying float b;void main(){float e=clamp(k*1.7-f*.7,0.,1.);e=e*e*(3.-2.*e);float s=sin(gi),q=cos(gi);vec3 B=vec3(q*position.x+s*position.z,position.y,-s*position.x+q*position.z)+eixo;vec3 p=mix(pa,B,e);p.y+=sin(e*3.1416)*1.6*(f-.3);
  vec4 v=viewMatrix*vec4(p,1.);c=cor;b=.62+.38*sin(t*(1.2+f*2.)+f*40.);b*=mix(exp(-pow(-v.z/34.,2.)),1.,e);gl_PointSize=clamp(px*.34/-v.z,1.5,px*.16);b*=smoothstep(.2,1.2,-v.z);gl_Position=projectionMatrix*v;}`,
  fragmentShader: `varying vec3 c;varying float b;uniform float bri,esc;void main(){float d=length(gl_PointCoord-.5)*2.;float n=smoothstep(.26,.12,d);float h=pow(max(0.,1.-d),2.6);gl_FragColor=vec4((c*h*.75+vec3(1.,.93,.8)*n)*b*bri*(1.-esc*.8),1.);}`});
const lamp = new T.Points(gL, matL); lamp.frustumCulled = false; cena.add(lamp);

/* neve: uma caixa que anda com a câmera */
{ const n = 900, p = new Float32Array(n * 3), f = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = rnd(); p[i * 3 + 1] = rnd(); p[i * 3 + 2] = rnd(); f[i] = rnd(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('f', new T.BufferAttribute(f, 1));
  var matN = new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {t: {value: 0}, o: {value: new T.Vector3()}, px: {value: 1}}, vertexShader: `attribute float f;uniform float t,px;uniform vec3 o;varying float a;void main(){vec3 L=vec3(16.,13.,24.);vec3 q=position*L+vec3(sin(t*.5+f*30.)*.5,-t*(.35+f*.4),0.);vec3 p=mod(q-o+L*.5,L)-L*.5+o;vec4 v=viewMatrix*vec4(p,1.);a=(.25+.6*f)*smoothstep(12.,7.,-v.z)*smoothstep(.3,1.,-v.z);gl_PointSize=clamp(px*(.022+.03*f)/-v.z,1.,px*.03);gl_Position=projectionMatrix*v;}`, fragmentShader: `varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.86,.94,.92,a*smoothstep(1.,.35,d));}`}); const m = new T.Points(g, matN); m.frustumCulled = false; m.renderOrder = 3; cena.add(m); }

/* chão de neve com a luz da árvore */
const chao = new T.Mesh(new T.CircleGeometry(16, 64), new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {k: {value: 0}, esc: {value: 0}}, vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 p;uniform float k,esc;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){float r=length(p);float m=n(p*1.3)*.6+n(p*4.)*.3;vec3 c=mix(vec3(.022,.062,.058),vec3(1.,.58,.28)*.42,exp(-r*r*.07)*k);c*=.75+.4*m;c*=mix(1.,.35,exp(-r*r*.55));gl_FragColor=vec4(c*(1.-esc*.7),k*pow(smoothstep(15.5,2.,r),1.4));
  #include <colorspace_fragment>
  }`})); chao.rotation.x = -Math.PI / 2; cena.add(chao);

/* a estrela: é o "_" do logo, aberto em leque */
const estrela = new T.Group(), barras = [], gB = new T.PlaneGeometry(1, .17), mB = new T.MeshBasicMaterial({color: '#ff5b0a', depthTest: false, transparent: true});
for (let i = 0; i < 5; i++) { const b = new T.Mesh(gB, mB); b.renderOrder = 6; barras.push(b); estrela.add(b); }
const halo = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: {k: {value: 1}}, vertexShader: `varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 u;uniform float k;void main(){float d=length(u)*2.;gl_FragColor=vec4(vec3(1.,.34,.05)*pow(max(0.,1.-d),3.)*.75*k,1.);}`})); halo.renderOrder = 5; estrela.add(halo); cena.add(estrela);

/* ---------- quadro: tudo sai de um número só (o ponto da música) ---------- */
let W = 1, H = 1, deslY = 0, deslX = 0, dpr = 1;
function medir() { W = innerWidth; H = innerHeight; dpr = FILME ? devicePixelRatio : Math.min(devicePixelRatio, 2); R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H;
  const larg = W / H > 1.05; PERTO = larg ? 1.75 : 2.55; const t = Math.tan(25 * Math.PI / 180); DIST = larg ? 11.4 : Math.max(13.3, 5.75 / (2 * t * cam.aspect)); deslX = larg ? -.2 : 0; deslY = larg ? .012 : cl((H / W - 1.2) * .14, 0, .085); eixo.z = ZC - 6 - DIST; }
const mt = new T.Matrix4(), pos = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), eu = new T.Euler(), es = new T.Vector3(), sel = {i: -1, k: 0, alvo: 0}, tmp = new T.Vector3();
const P = S.map(() => ({p: new T.Vector3(), q: new T.Quaternion(), e: 1}));
export function quadro(p, rel) {
  const kv = sm(0, 2.2, p), zc = p < M.arvore ? -VEL * p : ZC - 6 * (1 - (1 - cl((p - M.arvore) / 3.4)) ** 3), kA = cl((p - M.arvore) / (M.fim - M.arvore - .6)), fim = sm(M.fim - 2.4, M.fim, p);
  cam.position.set(Math.sin(p * .5) * .16 * (1 - kA), Math.cos(p * .37) * .1 * (1 - kA) + kA * .25, zc); cam.rotation.set(0, 0, Math.sin(p * .43) * .05 * (1 - kA));
  cam.setViewOffset(W, H, W * deslX * sm(.35, 1, kA), H * deslY * sm(.35, 1, kA), W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const gi = girar + (kA > 0 ? (1 - (1 - kA) ** 2) * 1.6 : 0); arv.position.copy(eixo); arv.rotation.y = gi;
  matG.uniforms.k.value = sm(.02, .8, kA); matG.uniforms.ac.value = fim; tronco.scale.setScalar(Math.max(.001, sm(0, .2, kA))); { const m = Math.max(.001, sm(.1, .85, kA)); miolo.scale.set(sm(.05, .5, kA) || .001, m, sm(.05, .5, kA) || .001); miolo.position.y = PE + .75 + ALT * .43 * m; }
  chao.position.set(0, PE - .05, eixo.z); chao.material.uniforms.k.value = sm(.2, .9, kA);
  for (let i = 0; i < N; i++) { const v = voo[i], s = slot[i], o = P[i], z0 = -VEL * v.t - PERTO; let br = 0;
    const l0 = M.arvore + .1 + (i / N) * (M.fim - M.arvore - 3.2), e = cl((p - l0) / 2.6);
    if (e <= 0) { o.p.set(v.x, v.y + Math.sin(p * 1.3 + i) * .03, z0); eu.set(0, v.ry, v.rz); o.q.setFromEuler(eu); o.e = 1; const dt = p - v.t; br = dt > -.12 ? Math.exp(-Math.max(0, dt) * 3.5) * sm(-.12, 0, dt) : 0; }
    else { const k = io(e), a1 = s.a - gi, volta = Math.PI / 2 + v.lado * .17, alvo = a1 + Math.PI * 2 * Math.ceil((volta + 2.2 - a1) / (Math.PI * 2)), a = mix(volta, alvo, 1 - (1 - e) ** 2.2), r = mix(DIST + 2.2, s.r, 1 - (1 - e) ** 2.6);
      o.p.set(Math.cos(a) * r, mix(v.y * .9, s.y, k), Math.sin(a) * r + eixo.z); eu.set(-.16 * k, Math.PI / 2 - a, v.rz * .6, 'YXZ'); q1.setFromEuler(eu); eu.set(0, v.ry * (1 - e), v.rz); o.q.setFromEuler(eu).slerp(q1, sm(.5, .97, e)); o.e = mix(1, s.e, sm(.1, .8, e)); br = Math.sin(e * Math.PI) * .5 + (e > .8 && e < 1 ? .5 * (1 - e) * 5 : 0); }
    luz[i] = br + (sel.i === i ? 0 : 0); mt.compose(o.p, o.q, es.setScalar(sel.i === i && sel.k > .01 ? .0001 : o.e)); cart.setMatrixAt(i, mt); }
  aLuz.needsUpdate = cart.instanceMatrix.needsUpdate = true; matC.uniforms.nev.value = mix(mix(1.5, 21, sm(.1, 2.6, p)), 60, sm(0, .3, kA));
  const esc = io(sel.k); for (const m of [matC, matG, matL, chao.material]) m.uniforms.esc.value = esc * .8;
  lupa.visible = sel.k > .01; if (lupa.visible) { const o = P[sel.i], d = 3, vh = 2 * d * Math.tan(25 * Math.PI / 180), e2 = Math.min(vh * .66 / AC, vh * cam.aspect * .8); tmp.set(0, vh * (.035 - deslY), -d); tmp.applyMatrix4(cam.matrixWorld); pos.lerpVectors(o.p, tmp, esc); q2.copy(cam.quaternion); q1.copy(o.q).slerp(q2, esc); mt.compose(pos, q1, es.setScalar(mix(o.e, e2, esc))); lupa.setMatrixAt(0, mt); lupa.instanceMatrix.needsUpdate = true; }
  matL.uniforms.k.value = kA * 1.15; matL.uniforms.t.value = rel; matL.uniforms.px.value = H * dpr; matL.uniforms.gi.value = gi; matL.uniforms.bri.value = kv * (1 + fim * .25);
  matN.uniforms.t.value = rel; matN.uniforms.o.value.copy(cam.position); matN.uniforms.px.value = H * dpr;
  /* o "_" pisca na abertura, vira o fim do caminho e se abre em estrela no topo */
  const topo = tmp.set(0, PE + ALT + .28, eixo.z), dist = cam.position.distanceTo(topo), abre = io(cl((p - M.fim + 1.9) / 1.5)), ang = mix(mix(.17, .034, sm(0, 2.4, p)), .07, sm(0, .8, kA)); topo.y *= sm(.0, .55, kA); topo.x = 0;
  estrela.position.copy(topo); estrela.quaternion.copy(cam.quaternion); const tam = kA > .8 ? mix(dist * ang, .8, sm(.8, 1, kA)) : dist * ang; estrela.scale.setScalar(tam);
  barras.forEach((b, i) => { b.rotation.z = abre * (i * Math.PI / 5 + Math.PI / 2 + Math.sin(rel * .7) * .03); b.scale.set(1, mix(1, .5, abre), 1); });
  mB.opacity = (p <= 0 ? (rel % 1.1 < .62 ? 1 : .12) : 1) * (1 - esc * .8); halo.scale.setScalar(mix(2.2, 5.2, abre)); halo.material.uniforms.k.value = mB.opacity * mix(.6, 1.1, abre);
  R.render(cena, cam);
}
/* ---------- textos ---------- */
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], dia = s => { const [, m, d] = s.d.split('-'); return `${+d} ${MES[m - 1]}`; };
let hud = -2; function placar(p) { const i = p < ENTRADA - .3 || p > M.arvore + .4 ? -1 : cl(Math.floor((p - ENTRADA + .12) / COLCHEIA), 0, N - 1); if (i === hud) return; hud = i; $('#hud').classList.toggle('on', i >= 0); if (i >= 0) { $('#dia').textContent = dia(S[i]); $('#nome').textContent = S[i].n; } }
const fala = window.NATAL.fala; $('#oi').textContent = CARTAO ? (PARA ? `${PARA}, isto é pra você.` : 'Isto é pra você.') : fala.oi; $('#tit').textContent = CARTAO ? (PARA ? `Feliz Natal, ${PARA}.` : 'Feliz Natal.') : fala.tit; $('#sub').textContent = CARTAO ? 'Que todo mundo encontre você em 2027. Um abraço, GuDev.' : `${N} sites em ${fala.dias} dias. Toque em um.`;
/* ---------- a corda: o dedo adianta e volta a música ---------- */
let pt = 0, v = 0, extra = 0, ligado = false, ac, saida, mudo = false, ult = 0, idx = 0, arr = null;
function som() { if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); saida = mesa(ac); } catch { ac = null; } }
const toca = (e, k = 1) => ac && !mudo && nota(ac, saida, ac.currentTime + .005, {...e, v: e.v * k});
function comeca() { som(); ac?.resume?.(); document.body.dataset.fase = 'voo'; sel.alvo = 0; girar = vgirar = extra = 0; pt = calmo ? FIM : 0; idx = calmo ? M.ev.length : 0; v = 0; ligado = true; if (calmo) toca({f: 1046, v: .5, d: 3}); }
function passo(agora) { requestAnimationFrame(passo); if (document.hidden) { ult = agora; return; } const dt = Math.min(.05, (agora - ult) / 1000 || 0); ult = agora; const rel = agora / 1000;
  if (ligado) { v += (1 - v) * (1 - Math.exp(-dt * 3)); extra *= Math.exp(-dt * 3.2); const a = pt; pt = cl(pt + (v + extra) * dt, 0, FIM);
    if (pt >= a) while (idx < M.ev.length && M.ev[idx].t <= pt) { toca(M.ev[idx]); idx++; } else while (idx > 0 && M.ev[idx - 1].t > pt) { idx--; toca(M.ev[idx], .7); }
    const f = pt >= M.fim - .5 ? 'arvore' : 'voo'; if (document.body.dataset.fase !== f) document.body.dataset.fase = f; }
  if (pt >= M.fim) { if (!arr) { vgirar += (.09 * (1 - sel.k) - vgirar) * (1 - Math.exp(-dt * 1.4)); girar += vgirar * dt; } }
  sel.k += (sel.alvo - sel.k) * (1 - Math.exp(-dt * 7)); if (!sel.alvo && sel.k < .008) { sel.k = 0; sel.i = -1; }
  placar(pt); quadro(ligado ? pt : 0, rel); }
const c = $('#c'), ray = new T.Raycaster(), pts = new T.Vector2();
c.addEventListener('pointerdown', e => { arr = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now()}; c.setPointerCapture(e.pointerId); });
c.addEventListener('pointermove', e => { if (!arr || !ligado) return; const dx = e.clientX - arr.x, dy = e.clientY - arr.y; arr.x = e.clientX; arr.y = e.clientY; if (pt < M.fim) extra = cl(extra - dy * .035 + 0, -7, 7); else if (!sel.alvo) { const g = dx / W * 4.2; girar += g; vgirar = cl(mix(vgirar, g * 60, .35), -5, 5); } });
const solta = e => { if (!arr) return; const an = Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0), r = performance.now() - arr.t; arr = null; if (e.type === 'pointerup' && an < 9 && r < 500 && pt >= M.fim) toque(e); };
c.addEventListener('pointerup', solta); c.addEventListener('pointercancel', solta);
addEventListener('wheel', e => { if (ligado && pt < M.fim) extra = cl(extra + e.deltaY * .006, -7, 7); }, {passive: true});
function abre(i) { if (i < 0) return; sel.i = i; sel.k = 0; sel.alvo = 1; const s = S[i], a = lupa.geometry.attributes.cel, u = lupa.material.uniforms; a.setXY(0, uvs[i * 2], uvs[i * 2 + 1]); a.needsUpdate = true; u.m.value = atlas; u.g.value.set(CEL.col, CEL.lin); u.t.value.set(CEL.w, CEL.h);
  $('#fd').textContent = dia(s); $('#fn').textContent = s.n; document.body.classList.add('ficha'); toca(M.ev.filter(e => e.v > .6)[i % 40] || {f: 784, v: .5, d: 2}); 
  if (window.NATAL.grande) new T.TextureLoader().load(window.NATAL.z?.[s.id] || window.NATAL.grande.replace('*', s.id), t => { if (sel.i !== i) return t.dispose(); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; u.m.value = t; u.g.value.set(1, 1); a.setXY(0, 0, 0); a.needsUpdate = true; }, undefined, () => {}); }
function fecha() { sel.alvo = 0; document.body.classList.remove('ficha'); }
function toque(e) { if (sel.alvo) return fecha(); pts.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(pts, cam); cart.boundingSphere = null; const h = ray.intersectObject(cart).find(h => { tmp.set(0, 0, 1).applyQuaternion(P[h.instanceId].q); return tmp.dot(ray.ray.direction) < -.1; }); if (h) abre(h.instanceId); }
addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); if (!ligado || pt < M.fim) return; if (e.key === 'ArrowLeft') vgirar = -1.6; if (e.key === 'ArrowRight') vgirar = 1.6; });
$('#corda').onclick = comeca; $('#denovo').onclick = () => { fecha(); comeca(); }; $('#som').onclick = () => { mudo = !mudo; $('#som').textContent = mudo ? 'Ligar o som' : 'Tirar o som'; };
let ok; const carregou = new Promise(r => ok = r); function pronto() { R.initTexture(atlas); ok(); document.body.classList.add('pronto'); }
addEventListener('resize', medir); medir();
window.__natal = {quadro, medir, carregou, M, FIM, N, abre, fecha, sel, placar, vai: p => { ligado = true; pt = p; idx = M.ev.findIndex(e => e.t > p); if (idx < 0) idx = M.ev.length; document.body.dataset.fase = p >= M.fim - .5 ? 'arvore' : 'voo'; },
  async wav() { const o = new OfflineAudioContext(2, (M.fim + 5.5) * 44100 | 0, 44100), s = mesa(o); M.ev.forEach(e => nota(o, s, e.t, e)); const b = await o.startRendering(); const a = b.getChannelData(0), d = b.getChannelData(1), x = new Int16Array(a.length * 2); for (let i = 0; i < a.length; i++) { x[i * 2] = cl(a[i], -1, 1) * 32767; x[i * 2 + 1] = cl(d[i], -1, 1) * 32767; } let r = ''; const u = new Uint8Array(x.buffer); for (let i = 0; i < u.length; i += 32768) r += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(r); }};
if (FILME) document.body.classList.add('filme'); else requestAnimationFrame(passo);
