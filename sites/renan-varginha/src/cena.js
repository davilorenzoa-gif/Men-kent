// Cena 3D do Dr. Renan: fígado em segmentos, aparelho digestivo e câmera da videolaparoscopia.
// Anatomia: BodyParts3D (c) DBCLS, CC BY 4.0. Tudo num relógio só: a página manda o progresso, a cena desenha.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { toCreasedNormals, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import glb from '../modelo/orgaos.glb';

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sv = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const V = (x, y, z) => new T.Vector3(x, y, z);

// cor de tecido, brilho e textura de cada órgão
const TEC = {
  figado: ['#5e1c18', '#7f2f26', 7], vesicula: ['#3c5a24', '#64803a', 6], vias: ['#64802a', '#93a03f', 9], estomago: ['#b4604f', '#cd8371', 5],
  pancreas: ['#bd7f3f', '#d9a35f', 16], ducto: ['#e2d9a5', '#f1ecc8', 8], duodeno: ['#ad5b49', '#c87c66', 7], delgado: ['#b86654', '#d38c79', 6],
  colon: ['#8f4a3c', '#b06b5a', 5], apendice: ['#a05444', '#bd7764', 6], esofago: ['#a35048', '#bd6e64', 7], baco: ['#431524', '#5e2434', 8],
};
// na base, seg7 repete o volume do seg6 e o seg9 ocupa o lugar anatômico do VII: por isso o seg7 sai e o seg9 é o VII
const SEG = ['seg1', 'seg2', 'seg3', 'seg4', 'seg5', 'seg6', 'seg8', 'seg9'];
export const GRUPO = { figado: SEG, vesicula: ['vesicula'], vias: ['vias'], estomago: ['estomago'], pancreas: ['pancreas', 'ducto'], duodeno: ['duodeno'], intestino: ['delgado', 'colon', 'apendice'], esofago: ['esofago'], baco: ['baco'] };
const donoDe = {}; for (const g in GRUPO) GRUPO[g].forEach(n => donoDe[n] = g);

// ruído pronto numa textura 3D (rgb = inclinação, a = valor): 1 leitura no lugar de dezenas de contas por pixel
const NT = 48, NC = 6; let ruido = null;
function fazRuido() {
  if (ruido) return ruido; const N = NT, v = new Float32Array(N * N * N), d = new Uint8Array(N * N * N * 4); let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  for (const [c, peso] of [[NC, .55], [NC * 2, .3], [NC * 4, .15]]) { const g = Float32Array.from({ length: c * c * c }, rnd), i0 = [], i1 = [], f = []; for (let i = 0; i < N; i++) { const x = i / N * c, k = Math.floor(x), t = x - k; i0[i] = k; i1[i] = (k + 1) % c; f[i] = t * t * (3 - 2 * t); }
    let o = 0; for (let z = 0; z < N; z++) { const z0 = i0[z] * c * c, z1 = i1[z] * c * c, fz = f[z]; for (let y = 0; y < N; y++) { const y0 = i0[y] * c, y1 = i1[y] * c, fy = f[y], a = z0 + y0, b = z0 + y1, e = z1 + y0, h = z1 + y1; for (let x = 0; x < N; x++, o++) { const p = i0[x], q = i1[x], fx = f[x]; v[o] += peso * mix(mix(mix(g[a + p], g[a + q], fx), mix(g[b + p], g[b + q], fx), fy), mix(mix(g[e + p], g[e + q], fx), mix(g[h + p], g[h + q], fx), fy), fz); } } } }
  const e = N / NC / 2 * .5 * 127, em = (x, y, z) => v[((z + N) % N * N + (y + N) % N) * N + (x + N) % N], b = x => Math.max(0, Math.min(255, 127.5 + x)); let o = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { d[o++] = b((em(x + 1, y, z) - em(x - 1, y, z)) * e); d[o++] = b((em(x, y + 1, z) - em(x, y - 1, z)) * e); d[o++] = b((em(x, y, z + 1) - em(x, y, z - 1)) * e); d[o++] = v[(z * N + y) * N + x] * 255; }
  ruido = new T.Data3DTexture(d, N, N, N); ruido.wrapS = ruido.wrapT = ruido.wrapR = T.RepeatWrapping; ruido.magFilter = ruido.minFilter = T.LinearFilter; ruido.needsUpdate = true; return ruido;
}
const LE = `uniform highp sampler3D uN;vec4 rd(vec3 p){vec4 t=texture(uN,p/${NC}.);t.xyz=(t.xyz*2.-1.)*2.;return t;}`;

function tecido(nome) {
  const [a, b, f] = TEC[nome];
  // no celular, sem a segunda camada de verniz: quase o mesmo brilho com bem menos conta
  const m = innerWidth < 820 ? new T.MeshStandardMaterial({ color: '#fff', roughness: .38, envMapIntensity: .95 }) : new T.MeshPhysicalMaterial({ color: '#fff', roughness: .46, clearcoat: .55, clearcoatRoughness: .3, envMapIntensity: .75 });
  const u = m.userData.u = { uN: { value: fazRuido() }, uA: { value: new T.Color(a) }, uB: { value: new T.Color(b) }, uF: { value: f }, uP: { value: 0 }, uPorc: { value: new T.Color('#d5e0df') }, uLuz: { value: 0 }, uAcende: { value: new T.Color('#ff7a4a') } };
  if (innerWidth >= 820) m.defines = { ...m.defines, FINO: 1 }; // relevo fino só em tela grande
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform vec3 uA,uB,uPorc,uAcende;uniform float uF,uP,uLuz;' + LE)
      .replace('#include <color_fragment>', `float r1=rd(vO*uF).a;float vv=rd(vO*uF*.55+r1*1.4).a;float veia=smoothstep(.46,.5,vv)*smoothstep(.55,.5,vv);
        vec3 tec=mix(uA,uB,smoothstep(.3,.7,r1));tec=mix(tec,uA*.62,veia*.35);diffuseColor.rgb=mix(tec,uPorc,uP);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef FINO
        normal=normalize(normal-(viewMatrix*vec4(rd(vO*uF*1.7).xyz,0.)).xyz*mix(.09,.03,uP));
#endif
`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.6);
        outgoingLight+=mix(uB*.55,vec3(.75,.9,.9)*.35,uP)*fr;outgoingLight+=uAcende*uLuz*(.18+fr*.9);
        #include <opaque_fragment>`);
  };
  return m;
}
// Dentro do abdome só existe uma luz: a da ponta da câmera. Então a conta da luz é feita à mão, curta, e o celular agradece.
const TECD = { figado: ['#4a120e', '#8a2f22', 7, .15, 0], vesicula: ['#47662a', '#8fa650', 5, .5, .1], vias: ['#7d8a35', '#b6b45c', 8, .3, .2], estomago: ['#c4665a', '#eba396', 4, .8, .1], pancreas: ['#c98c46', '#e9b970', 14, .4, .4], ducto: ['#c98c46', '#e9b970', 14, .4, .4], duodeno: ['#c05a4c', '#e99484', 5, .8, .1], delgado: ['#c8604f', '#f2a592', 5, 1, .12], colon: ['#a9503f', '#dd8c78', 4, .9, .3], apendice: ['#c26a58', '#eba08d', 6, .8, 0], esofago: ['#b05a50', '#d98a7e', 6, .6, 0], baco: ['#431524', '#73304a', 8, .1, 0], parede: ['#a8463a', '#de8a72', 3.2, 1, .55] };
const lente = { uM: { value: new T.Vector3() }, uV: { value: new T.Vector3(0, 0, 1) }, uC: { value: new T.Vector4(.0235, .1294, .2275, 0) } };
function endo(nome) {
  const [a, b, f, vasos, gord] = TECD[nome];
  return new T.ShaderMaterial({ side: nome === 'parede' ? T.BackSide : T.FrontSide, uniforms: { uN: { value: fazRuido() }, uV: lente.uV, uA: { value: new T.Color(a) }, uB: { value: new T.Color(b) }, k: { value: new T.Vector3(f, vasos, gord) } },
    vertexShader: 'varying vec3 o,v,n;void main(){vec4 p=modelViewMatrix*vec4(position,1.);o=(modelMatrix*vec4(position,1.)).xyz;v=p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec3 o,v,n;uniform vec3 uA,uB,uV,k;${LE}
    void main(){vec4 g=rd(o*k.x*1.9),l=rd(o*k.x*.6+3.);float d=length(v);vec3 V=-v/d,N=normalize(n);N=faceforward(N,-V,N);
      N=normalize(N-(viewMatrix*vec4(g.xyz*.11+l.xyz*.13,0.)).xyz);
      vec3 c=mix(uA,uB,smoothstep(.3,.68,l.a*.6+g.a*.4));
      float w=rd(o*k.x*.42+g.a*.35).a,vs=smoothstep(.026,.004,abs(w-.5))+.6*smoothstep(.016,.003,abs(l.a-.56));c=mix(c,vec3(.36,.02,.025),min(vs,1.)*.62*k.y);
      c=mix(c,vec3(.93,.62,.22),smoothstep(.55,.7,rd(o*1.5+9.).a)*k.z);
      vec3 L=normalize(V+vec3(.0,.16,0.));float nl=max(dot(N,L),0.),nh=max(dot(N,normalize(L+V)),0.),at=3.1/(.55+d*d*1.25);
      vec3 q=c*(nl*.86+.05)*at;q+=c*vec3(.5,.1,.07)*pow(1.-nl,2.)*at*.35;
      q+=vec3(1.,.95,.88)*(pow(nh,190.)*1.7+pow(nh,34.)*.16)*at*smoothstep(.0,.3,nl);
      q=mix(vec3(.02,.003,.003),q,exp(-d*d*.045));float m=length(gl_FragCoord.xy-uV.xy)/uV.z;q*=1.-.6*smoothstep(.45,1.,m);
      q=(q*(2.51*q+.03))/(q*(2.43*q+.59)+.14);gl_FragColor=vec4(pow(clamp(q,0.,1.),vec3(1./2.2)),1.);}` });
}

export function criar(canvas, aviso = {}) {
  const pegando = aviso.pegando || (() => false);
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.setClearColor(0, 0);
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .05, 60); cam.position.z = 12;
  const pm = new T.PMREMGenerator(R); cena.environment = pm.fromScene(new RoomEnvironment(), .04).texture; cena.environmentIntensity = .62;
  const chave = new T.DirectionalLight('#fff4ea', 2.5); chave.position.set(-3, 5, 7); cena.add(chave);
  const contra = new T.DirectionalLight('#ffdccb', .7); contra.position.set(5, 1, -4); cena.add(contra);
    const rig = new T.Group(), giro = new T.Group(), corpo3 = new T.Group(); rig.add(giro); giro.add(corpo3); cena.add(rig);
  // cópia do fígado aberto: é ela que voa pra cima de quem rola, enquanto o corpo chega por trás
  const rigV = new T.Group(), giroV = new T.Group(), corpoV = new T.Group(), VO = {}; rigV.add(giroV); giroV.add(corpoV); rigV.visible = false; cena.add(rigV);

  const M = {}, base = {}; let pronto = false, larg = 1, alt = 1, cel = false;
  // casca do corpo: só a borda aparece
  const casca = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, c: { value: new T.Color('#1c6e68') } },
    vertexShader: 'varying vec3 n,v;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;y=position.y;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec3 n,v;varying float y;uniform float k;uniform vec3 c;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2);float b=smoothstep(-3.0,-1.9,y)*smoothstep(4.9,3.2,y);gl_FragColor=vec4(c,f*.62*k*b);}' });
  // parede do abdome vista por dentro
  const parede = new T.Mesh(new T.SphereGeometry(1, 48, 32), endo('parede'));
  parede.scale.set(2.5, 3.5, 2.05); parede.position.set(0, -.45, .15); parede.visible = false;
  // íris: círculo que fecha e abre, desenhado aqui mesmo (antes era uma sombra gigante em CSS, que travava)
  const iris = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: lente, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform vec3 uM;uniform vec4 uC;void main(){float a=max(uC.a,smoothstep(uM.z-1.2,uM.z+.4,length(gl_FragCoord.xy-uM.xy)));if(a<.004)discard;gl_FragColor=vec4(uC.rgb,a);}' })); iris.frustumCulled = false; iris.renderOrder = 99; iris.visible = false; cena.add(iris);
  // pinça
  const aco = new T.MeshStandardMaterial({ color: '#c9ced2', metalness: 1, roughness: .28 }), pinca = new T.Group(), garras = [];
  { const h = new T.Mesh(new T.CylinderGeometry(.028, .028, 4, 20), aco); h.position.y = 2.16; pinca.add(h);
    const p = new T.Mesh(new T.CylinderGeometry(.03, .03, .07, 20), new T.MeshStandardMaterial({ color: '#22303a', roughness: .5 })); p.position.y = .2; pinca.add(p);
    for (const s of [-1, 1]) { const g = new T.Group(), j = new T.Mesh(new T.CapsuleGeometry(.0135, .15, 6, 12), aco); j.scale.z = 1.5; j.position.y = -.08; g.position.y = .17; g.add(j); g.userData.s = s; garras.push(g); pinca.add(g); } pinca.visible = false; }

  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength), '', g => {
    g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => { if (!o.isMesh) return;
      let geo = new T.BufferGeometry(); const p = o.geometry.attributes.position, a = new Float32Array(p.count * 3), v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(a, i * 3); }
      geo.setAttribute('position', new T.BufferAttribute(a, 3)); geo.setIndex(o.geometry.index); const nome = o.parent.name in TEC || !o.name ? o.parent.name : o.name;
      if (nome === 'diafragma' || nome === 'seg7') return;
      if (nome.startsWith('seg')) geo = toCreasedNormals(geo, 1.15); else { geo = mergeVertices(geo, 1e-4); geo.computeVertexNormals(); }
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      const m = new T.Mesh(geo, nome === 'corpo' ? casca : tecido(nome.startsWith('seg') ? 'figado' : nome)); m.name = nome; M[nome] = m; base[nome] = geo.boundingBox.getCenter(V());
      if (nome === 'corpo') m.renderOrder = 5; else m.userData = { fora: m.material, dentro: endo(nome.startsWith('seg') ? 'figado' : nome) }; corpo3.add(m); });
    for (const n of [...SEG, 'vias', 'vesicula']) corpoV.add(VO[n] = new T.Mesh(M[n].geometry, M[n].material));
    corpo3.add(parede, pinca); mede();
    // prepara as duas versões de cada material já, pra não engasgar no meio da rolagem
    const vai = () => { if (pronto) return; pronto = true; aviso.pronto && aviso.pronto(); };
    for (const n in M) if (n !== 'corpo') M[n].material = M[n].userData.dentro; R.compile(cena, cam); for (const n in M) if (n !== 'corpo') M[n].material = M[n].userData.fora; R.compileAsync(cena, cam).then(vai, vai);
  }, e => aviso.erro && aviso.erro(e));

  const cFig = V(-.1, .62, .05), dirSeg = {
    seg1: V(.1, -.2, -1.0), seg2: V(.95, .5, -.1), seg3: V(.95, -.45, .45), seg4: V(.12, .1, .75), seg5: V(-.45, -.55, .7), seg6: V(-.75, -.75, -.2), seg7: V(-.95, -.1, -.85), seg8: V(-.55, .85, .35), seg9: V(-.3, .75, -.8) };
  const vem = { esofago: V(0, 3.5, 0), estomago: V(3.4, 1, 1), baco: V(4, .4, -1), pancreas: V(3, -1.4, 1.5), ducto: V(3, -1.4, 1.5), duodeno: V(-3.4, -1, 1), delgado: V(1, -4, 1.5), colon: V(-2, -4.5, 0), apendice: V(-2, -4.5, 0) };
  const ordem = ['vesicula', 'vias', 'estomago', 'duodeno', 'pancreas', 'ducto', 'esofago', 'baco', 'delgado', 'colon', 'apendice'];

  const E = { heroi: 1, abre: 0, junta: 0, casca: 0, foco: null, dentro: false, cx: .5, cy: .5, rc: .42, px: 0, py: 0, s: 1, piv: V(0, 0, 0), rx: 0, ry: 0, iris: -1, voa: 0, poseV: null, v: 0, luz: 0 };
  const S = { puxado: null, sobre: null, dx: 0, dy: 0, vx: 0, vy: 0, porc: {}, luz: {}, tira: {}, olhaX: 0, olhaY: 0 };
  let sujo = true, dprMax = Math.min(devicePixelRatio || 1, innerWidth < 820 ? 1.6 : 1.75), passo = 0, nq = 0, antes = 0, chega = false, estava = false;
  // o voo por dentro: por onde a câmera passa e pra onde ela olha
  const rota = new T.CatmullRomCurve3([[0, -1.15, 2.05], [.05, -1.7, 1.45], [.5, -1.45, 1.02], [.62, -.75, 1.12], [.75, -.1, 1.2], [.2, .1, 1.22], [-.42, -.02, 1.08], [-.62, .55, 1.12], [-.15, 1.35, 1.2], [.1, 2.3, 1.05]].map(a => V(...a)), false, 'centripetal');
  const olhar = new T.CatmullRomCurve3([[0, -1.3, 0], [.1, -1.5, 0], [.2, -.4, .55], [.65, .3, .5], [.2, .5, .5], [-.5, .3, .5], [-.7, .75, .55], [-.2, 1.5, .75], [.05, 2.6, .9], [.1, 3.6, .7]].map(a => V(...a)), false, 'centripetal');
  function mede() { larg = canvas.clientWidth || innerWidth; alt = canvas.clientHeight || innerHeight; cel = larg < 820; R.setPixelRatio(E.dentro && cel ? Math.min(dprMax, 1.25) : dprMax); R.setSize(larg, alt, false); cam.aspect = larg / alt; cam.updateProjectionMatrix(); sujo = true; }
  const altV = 2 * 12 * Math.tan(14 * Math.PI / 180);

  const ray = new T.Raycaster(), P = V(), q = V(), q2 = V(), cimaY = V(0, 1, 0);
  function toca(x, y, lista) { ray.setFromCamera({ x: x / larg * 2 - 1, y: -(y / alt * 2 - 1) }, cam); const h = ray.intersectObjects((lista || Object.keys(M).filter(n => n !== 'corpo')).map(n => M[n]).filter(m => m && m.visible), false)[0]; return h ? { peca: h.object.name, orgao: donoDe[h.object.name], ponto: h.point } : null; }

  let t0 = 0;
  function quadro(t) {
    const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; if (!pronto) return;
    const k = 1 - Math.exp(-dt * 9), k2 = 1 - Math.exp(-dt * 5); let mexe = false;
    const segue = (o, c, alvo, f) => { const a = o[c] ?? 0, d = alvo - a; if (Math.abs(d) > .0008) { o[c] = a + d * f; mexe = true; } else o[c] = alvo; return o[c]; };
    // inércia do dedo
    if (Math.abs(S.vx) + Math.abs(S.vy) > .0004) { S.dx += S.vx; S.dy += S.vy; S.vx *= .93; S.vy *= .9; mexe = true; }
    S.dy = lim(S.dy, -.9, .9);
    const cor = E.foco; // conjunto de órgãos em cor (null = todos)
    for (const n in M) { if (n === 'corpo') continue; const g = donoDe[n], u = M[n].userData.fora.userData.u;
      u.uP.value = segue(S.porc, n, !E.dentro && cor && !cor.includes(g) ? 1 : 0, k2); 
      u.uLuz.value = segue(S.luz, n, S.sobre === n || S.sobre === g || S.puxado === n ? .55 : 0, k); }
    if (E.dentro !== estava) { estava = E.dentro; mede(); for (const n in M) if (n !== 'corpo') M[n].material = M[n].userData[estava ? 'dentro' : 'fora']; }
    if (E.dentro) {
      rig.position.set(0, 0, 0); rig.scale.setScalar(1); giro.rotation.set(0, 0, 0); corpo3.position.set(0, 0, 0);
      for (const n in M) { M[n].visible = n !== 'corpo' && n !== 'esofago' && n !== 'ducto'; M[n].position.set(0, 0, 0); M[n].scale.setScalar(1); }
      parede.visible = pinca.visible = true;
      rigV.visible = false; S.olhaX *= pegando() ? 1 : .95; S.olhaY *= pegando() ? 1 : .95;
      const v = lim(E.v), anda = calmo ? 0 : 1; rota.getPoint(v, cam.position); olhar.getPoint(v, q); cam.position.y += Math.sin(t / 1100) * .012 * anda; cam.position.x += Math.sin(t / 1500) * .01 * anda;
      cam.fov = cel ? 74 : 58; cam.near = .02; cam.up.set(Math.sin(v * 9) * .16, 1, 0); cam.lookAt(q); cam.rotateY(S.olhaX); cam.rotateX(S.olhaY); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      // a pinça trabalha perto da vesícula e a câmera passa rente ao cabo
      pinca.position.set(-.36, .2, .78); q2.set(1.5, -.9, 1.5).sub(pinca.position).normalize(); pinca.quaternion.setFromUnitVectors(cimaY, q2); const ab = .5 + .5 * Math.sin(t / 700) * anda; garras.forEach(g => g.rotation.z = g.userData.s * mix(.34, .08, ab)); mexe = !calmo || mexe;
    } else {
      if (cam.fov !== 28) { cam.fov = 28; cam.near = .05; cam.position.set(0, 0, 12); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); }
      parede.visible = pinca.visible = false;
      const osc = calmo ? 0 : Math.sin(t / 2600) * .09 * E.heroi + Math.sin(t / 3400) * .05; if (!calmo) mexe = true;
      rigV.visible = E.voa > 0 && E.voa < 1; if (rigV.visible && E.poseV) { const p = E.poseV; rigV.position.set(p[0] * altV * cam.aspect / 2, p[1] * altV / 2, 0); rigV.scale.setScalar(p[2]); giroV.rotation.set(S.dy, p[6] + S.dx + osc, 0); corpoV.position.set(-p[3], -p[4], -p[5]); rigV.updateMatrixWorld(true);
        [...SEG, 'vesicula', 'vias'].forEach((n, i) => { const m = VO[n], d = dirSeg[n], f = Math.pow(lim((E.voa - i * .045) / .55), 2.1) * 1.12; q.set((d ? d.x : .1) * .95, (d ? d.y : -.6) * .8, 12); corpoV.worldToLocal(q).sub(base[n]); m.position.copy(d || q2.set(0, 0, 0)).multiplyScalar(d ? .62 : 0).lerp(q, f); m.rotation.set(f * 1.6 * (i % 2 ? 1 : -1), f * 1.2, 0); m.visible = f < 1.1; }); }
      rig.position.set(E.px * altV * cam.aspect / 2, E.py * altV / 2, 0); rig.scale.setScalar(E.s); giro.rotation.set(E.rx + S.dy, E.ry + S.dx + osc, 0); corpo3.position.copy(E.piv).multiplyScalar(-1);
      for (const n of SEG) { const m = M[n]; if (!m) continue; segue(S.tira, n, S.puxado === n ? 1 : 0, k); m.position.copy(dirSeg[n]).multiplyScalar(E.abre * .62 + S.tira[n] * .5); m.visible = true; }
      ordem.forEach((n, i) => { const m = M[n]; if (!m) return; const dentroF = n === 'vesicula' || n === 'vias', l = dentroF ? 1 : sv(i * .06 - .12, i * .06 + .4, E.junta); m.visible = l > .002;
        if (dentroF) { m.position.set(0, 0, 0); } else m.position.copy(vem[n]).multiplyScalar((1 - l) * 1.15); });
      casca.uniforms.k.value = E.casca; if (M.corpo) M.corpo.visible = E.casca > .01;
    }
    if (!mexe && !sujo) return; sujo = false;
    const dp = R.getPixelRatio(); iris.visible = E.iris >= 0 || E.luz > 0; lente.uM.value.set(E.cx * larg * dp, (1 - E.cy) * alt * dp, (E.iris < 0 ? 9999 : E.iris) * dp); lente.uV.value.set(larg * dp / 2, alt * dp / 2, Math.hypot(larg, alt) * dp / 2);
    if (E.luz > 0) lente.uC.value.set(1, 1, 1, E.luz); else lente.uC.value.set(.0235, .1294, .2275, 0);
    R.setClearColor('#06213A', E.dentro ? 1 : 0); R.render(cena, cam);
    // se o aparelho não der conta, baixa a nitidez aos poucos; se baixar não ajudar (modo de economia), devolve
    if (dt < .05) { passo += dt; nq++; } if (nq === 30) { const m = passo / nq; passo = nq = 0; if (antes) { if (m > antes * .93) { dprMax = Math.min(dprMax + .25, 1.75); chega = true; mede(); } antes = 0; } else if (!chega && m > .0225 && dprMax > .95) { antes = m; dprMax -= .25; mede(); } }
  }
  return {
    E, S, quadro, mede, toca, get pronto() { return pronto; },
    // onde está cada órgão na tela (px do canvas)
    lugar(nome) { const l = GRUPO[nome] || [nome]; P.set(0, 0, 0); let c = 0; for (const n of l) if (M[n]) { P.add(q.copy(base[n]).add(M[n].position)); c++; } P.multiplyScalar(1 / c); corpo3.localToWorld(P); P.project(cam); return { x: (P.x + 1) / 2 * larg, y: (1 - P.y) / 2 * alt }; },
    ponto(x, y, z) { P.set(x, y, z); corpo3.localToWorld(P); P.project(cam); return { x: (P.x + 1) / 2 * larg, y: (1 - P.y) / 2 * alt }; },
    // placa presa no espaço: posição na tela e distância até a câmera
    placa(x, y, z) { P.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); const d = -P.z; P.applyMatrix4(cam.projectionMatrix); return { x: (P.x + 1) / 2 * larg, y: (1 - P.y) / 2 * alt, d }; },
    nitidez: () => R.getPixelRatio(),
    limpa() { R.clear(); }, suja() { sujo = true; }, info: () => R.info.render,
  };
}
if (typeof window !== 'undefined') window.CenaRenan = { criar, GRUPO };
