import * as T from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { RUIDO, FOGO } from './glsl.js';
import { geoCarne, matCarne, geoMiolo, matMiolo, uC, altura, raio, ESP } from './carne.js';
import { burger, PILHA } from './burger.js';

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (x, a, b) => cl((x - a) / (b - a)), L = (a, b, t) => a + (b - a) * t;
const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 3), inn = t => t * t * t, sm = t => t * t * (3 - 2 * t);
T.ShaderChunk.opaque_fragment += '\ngl_FragColor.rgb=min(gl_FragColor.rgb,vec3(3.4));';
let sem = 5; const rn = () => (sem = (sem * 48271) % 2147483647) / 2147483647;

export async function criaCena(canvas, op) {
  const cel = op.celular, R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  R.toneMapping = T.NoToneMapping; let dpr = Math.min(devicePixelRatio || 1, cel ? 1.6 : 1.5); R.setPixelRatio(dpr);
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 80); cena.background = new T.Color(.0065, .0035, .0025);
  const tex = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = new T.Texture(i); t.needsUpdate = true; ok(t); }; i.onerror = no; i.src = u; });
  const [tFogo, tBola, tCrua] = await Promise.all(['fogo', 'bola', 'crua'].map(n => tex(op.tex[n])));
  tCrua.colorSpace = T.SRGBColorSpace; tCrua.anisotropy = 8; tCrua.wrapS = tCrua.wrapT = T.MirroredRepeatWrapping; uC.tCrua.value = tCrua;
  [tFogo, tBola].forEach(t => { t.generateMipmaps = false; t.minFilter = T.LinearFilter; });

  // --- estúdio desenhado em código: 3 caixas de luz + brasa por baixo (vira o reflexo da gordura)
  { const e = new T.Scene(), bx = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new T.Color(.035, .022, .017); bx(5, 1.6, -3, 7, 4, [1, .93, .84], 6); bx(1.2, 7, 8, 1.5, 2, [1, .8, .6], 6); bx(1, 6, -8, 1, -3, [1, .42, .14], 8); bx(14, 8, 0, -7, 0, [1, .20, .03], 2.4); bx(5, .5, 3, 3, 8, [1, .95, .9], 3);
    const p = new T.PMREMGenerator(R); cena.environment = p.fromScene(e, .03).texture; cena.environmentIntensity = .62; }
  const chave = new T.DirectionalLight(0xfff0dd, 2.1); chave.position.set(-3, 5, 5); cena.add(chave);
  const frente = new T.DirectionalLight(0xffe2c4, 0); frente.position.set(1.5, .6, 8); cena.add(frente);
  const contra = new T.DirectionalLight(0xff6a22, 2.6); contra.position.set(4, 1.5, -5); cena.add(contra);
  const f1 = new T.PointLight(0xff5a14, 0, 14, 1.6), f2 = new T.PointLight(0xff8a2a, 0, 14, 1.6); f1.position.set(-1.6, -2.2, 1); f2.position.set(1.9, -2.2, -.4); cena.add(f1, f2);

  const uAspF = { value: 1 }, u = { uT: { value: 0 }, uFogo: { value: 0 }, uPx: { value: 1 }, uDedo: { value: new T.Vector3(99, 0, 0) }, uSobe: { value: 0 } };

  // --- carne inteira
  const bife = new T.Group(); cena.add(bife); const gC = geoCarne(), mC = matCarne(), inteira = new T.Mesh(gC, mC); bife.add(inteira);
  // --- fatias (mesma malha, recortada no shader, + tampas)
  const CORTES = [-9, -.78, -.36, .06, .48, .9, 9], mM = matMiolo(), fatias = [];
  for (let i = 0; i < 6; i++) { const g = new T.Group(), a = CORTES[i], b = CORTES[i + 1]; g.add(new T.Mesh(gC, matCarne(new T.Vector2(a, b)))); if (a > -9) g.add(new T.Mesh(geoMiolo(a + .002, -1), mM)); if (b < 9) g.add(new T.Mesh(geoMiolo(b - .002, 1), mM)); g.visible = false; g.userData.c = (Math.max(a, -1.7) + Math.min(b, 1.7)) / 2; bife.add(g); fatias.push(g); }

  // --- sal grosso
  const cristal = q => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, v = new T.Vector3(), pl = []; let z = q * 97 + 11; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; r(); r(); for (let i = 0; i < 9; i++) pl.push([new T.Vector3(r() - .5, r() - .5, r() - .5).normalize(), .52 + r() * .3]);
    [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(a => pl.push([new T.Vector3(...a), .5 + r() * .34])); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let k = 1.2; pl.forEach(([n, d]) => { const o = v.dot(n); if (o > .01) k = Math.min(k, d / o); }); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } g.computeVertexNormals(); return g; };
  const gS = cristal(1), gV = cristal(4);
  const mS = new T.MeshPhysicalMaterial({ color: 0xfff8ee, roughness: .3, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1.5, emissive: 0x2a211b, flatShading: true }); mS.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'float fs=1.-abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance+=vec3(.55,.47,.40)*fs*fs*.5;'); };
  const NS = 260, sal = new T.InstancedMesh(gS, mS, NS), sD = []; for (let i = 0; i < NS; i++) { const a = rn() * 6.283, r = Math.sqrt(rn()) * raio(a) * .84, x = Math.cos(a) * r, y = Math.sin(a) * r; sD.push({ x, y, z: altura(x, y, 1) + .012, e: .013 + Math.pow(rn(), 3) * .048, t: rn() * .62, r: [rn() * 6, rn() * 6, rn() * 6], v: rn() }); } sal.frustumCulled = false; bife.add(sal);
  const NV = cel ? 110 : 190, voo = new T.InstancedMesh(gV, mS, NV), vD = []; for (let i = 0; i < NV; i++) vD.push({ x: (rn() - .5) * 7, z: L(-3, 8.2, Math.pow(rn(), .8)), e: .014 + rn() * rn() * .055, f: rn(), v: .7 + rn() * .7, r: rn() * 9 }); voo.frustumCulled = false; cena.add(voo);
  const O = new T.Object3D();

  // --- grelha: barras de ferro com o ventre em brasa
  const grelha = new T.Group(); cena.add(grelha); const NB = 27;
  const mG = new T.MeshStandardMaterial({ color: 0x15110f, roughness: .5, metalness: .75 }); mG.onBeforeCompile = s => { s.uniforms.uT = u.uT; s.uniforms.uFogo = u.uFogo;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying float vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wq=instanceMatrix*vec4(position,1.);vW=wq.xyz;vB=normalize((instanceMatrix*vec4(normal,0.)).xyz).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying float vB;uniform float uT,uFogo;${RUIDO}`)
      .replace('#include <roughnessmap_fragment>', 'float ng=fbm(vW*9.);float roughnessFactor=.32+.5*ng;')
      .replace('#include <emissivemap_fragment>', `float q=fbm(vec3(vW.x*2.4,vW.z*1.6,uT*.35));float br=smoothstep(.55,-.75,vB)*smoothstep(.34,.72,q)+.55*smoothstep(.62,.8,q);
      br*=smoothstep(5.5,1.5,length(vW.xz));totalEmissiveRadiance+=mix(vec3(1.3,.09,.006),vec3(2.4,.72,.09),br*br)*br*(.35+uFogo*1.1);`); };
  const gB = new T.CylinderGeometry(.062, .062, 13, 14, 1); gB.rotateX(Math.PI / 2); const barras = new T.InstancedMesh(gB, mG, NB + 2);
  for (let i = 0; i < NB; i++) { O.position.set((i - (NB - 1) / 2) * .27, 0, 0); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); barras.setMatrixAt(i, O.matrix); }
  [-2.3, 2.3].forEach((z, k) => { O.position.set(0, -.1, z); O.rotation.set(0, Math.PI / 2, 0); O.scale.setScalar(.9); O.updateMatrix(); barras.setMatrixAt(NB + k, O.matrix); });
  barras.frustumCulled = false; grelha.add(barras);
  // brasas do fundo
  const mBr = new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float uT,uFogo;${RUIDO}void main(){vec3 p=vec3(v*1.9,0.);p.xy+=.35*vec2(vn(p*2.),vn(p*2.+5.));vec2 c=cel(p);float pd=c.y-c.x,n=fbm(vec3(v*2.4,uT*.22)),t=smoothstep(.32,.75,n+.16*sin(uT*1.7+c.x*9.));
    float gl=(1.-smoothstep(.0,.34,pd))*.9+t*.45;vec3 k=mix(vec3(.018,.010,.008),vec3(1.5,.13,.008),gl*t);k=mix(k,vec3(2.6,.85,.13),pow(gl*t,2.6));k*=.5+.5*smoothstep(.0,.3,c.x*.6+pd);
    float d=smoothstep(6.5,1.,length(v));gl_FragColor=vec4(k*d*(.25+uFogo*.95),1.);}` });
  const brasas = new T.Mesh(new T.PlaneGeometry(16, 14), mBr); brasas.rotation.x = -Math.PI / 2; brasas.position.y = -1.15; grelha.add(brasas);

  // --- fundo: brasa ao longe, sempre um pouco quente
  const fundo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthWrite: false, uniforms: { uT: u.uT, uK: { value: .4 }, uAsp: uAspF }, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.9999,1.);}',
    fragmentShader: `varying vec2 v;uniform float uT,uK,uAsp;${RUIDO}void main(){vec2 p=vec2(v.x*uAsp,v.y);float n=fbm(vec3(p*1.1+vec2(0.,-uT*.05),uT*.04));float a=exp(-pow(length((p-vec2(.35,-.95))*vec2(.62,.8)),2.)*1.1);vec3 c=vec3(.0065,.0035,.0025)+vec3(.21,.026,.004)*a*(.35+1.1*n)*uK+vec3(.030,.010,.006)*n*n*.8;gl_FragColor=vec4(c,1.);}` })); fundo.frustumCulled = false; fundo.renderOrder = -10; cena.add(fundo);
  // --- fogo filmado: vários planos, cada um num pedaço do filme
  const chamas = new T.Group(); cena.add(chamas);
  const mF = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, side: T.DoubleSide, uniforms: { ...u, tF: { value: tFogo }, uFase: { value: rn() * 36 }, uV: { value: 13 + rn() * 4 }, uK: { value: 1 }, uFlip: { value: rn() > .5 ? 1 : 0 }, uCorte: { value: .5 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D tF;uniform float uT,uFase,uV,uK,uFlip,uCorte;${FOGO}
    void main(){vec2 p=v;if(uFlip>.5)p.x=1.-p.x;float h=clamp(uK,0.,1.3);p.y=p.y/max(.25,h);if(p.y>1.)discard;float l=filme(tF,p,uT*uV+uFase,vec2(6.,6.));
     float m=smoothstep(0.,.16,v.x)*smoothstep(1.,.84,v.x)*smoothstep(0.,.10,v.y)*(1.-smoothstep(.45,1.,p.y+.10*sin(v.x*9.+uFase)));
     l=max(0.,l-(1.-m)*.75)*smoothstep(0.,.35,uK);gl_FragColor=vec4(rampaFogo(l*1.02)*m*min(1.,uK),1.);}` });
  const cham = []; const chama = (w, h, x, y, z, g = 1) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mF()); m.geometry.translate(0, h / 2, 0); m.position.set(x, y, z); m.userData.g = g; chamas.add(m); cham.push(m); return m; };
  [[7, 4.2, -2.1, -1.1, -2.2, 1], [7, 4.4, 2.3, -1.1, -2.7, 1], [5.4, 3.0, -.3, -1.1, -1.5, .9], [4.4, 1.9, -2.4, -1.1, 1.15, .62], [4.4, 1.8, 2.4, -1.1, 1.3, .62], [3.8, 1.4, .2, -1.1, 1.75, .5]].forEach(a => chama(...a));

  // --- título dentro da cena: fica atrás do bife e queima pra entrar e pra sair
  const tT = op.titulo ? new T.CanvasTexture(op.titulo) : null, uTi = { uT: u.uT, tT: { value: tT }, uVai: { value: 0 }, uSai: { value: 0 }, uK: { value: 1 } }; if (tT) tT.anisotropy = 4;
  const tit = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uTi, vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec2 v;varying vec3 w;uniform sampler2D tT;uniform float uT,uVai,uSai,uK;${RUIDO}void main(){float a=texture2D(tT,v).a;if(a<.01)discard;float n=fbm(w*1.5)*.62+fbm(w*6.)*.22+.16*v.y;
     float e=n-(1.15-uVai*1.2),s=n-(uSai*1.25-.12);float m=min(e,s);if(m<0.)discard;float br=exp(-m*26.)*step(.001,max(1.-uVai,uSai));
     float g=smoothstep(.62,-.05,v.y+.06*sin(uT*7.+v.x*9.));vec3 c=mix(vec3(.86,.76,.64),vec3(1.05,.30,.05),g*.85)*uK;c=mix(c,vec3(.02,.008,.004),smoothstep(.16,.03,m)*step(.001,max(1.-uVai,uSai))*.9);c+=vec3(3.,.62,.05)*br*1.3;gl_FragColor=vec4(c,a);}` })); tit.renderOrder = -2; tit.visible = false; if (tT) cena.add(tit);
  function poeTitulo() { if (!tT) return; const a = W / H, pe = a < .8, z = -3.1, D = 8.2 * (pe ? 1.62 : a < 1.25 ? 1.3 : 1) - z, vh = 2 * Math.tan(Math.PI / 12) * D, vw = vh * a, pr = op.titulo.width / op.titulo.height; let h = vh * (pe ? .5 : .72), w = h * pr; const mx = vw * (pe ? .915 : a < 1.25 ? .8 : .66); if (w > mx) { w = mx; h = w / pr; } tit.scale.set(w, h, 1); tit.position.set(-vw / 2 + vw * (pe ? .0425 : .035) + w / 2, pe ? vh * .5 - vh * .105 - h / 2 : vh * .02, z); }
  // --- bola de fogo que explode na câmera
  const uB = { tF: { value: tBola }, uQ: { value: 0 }, uA: { value: 0 }, uAsp: { value: 1 }, uZ: { value: 0 } };
  const bola = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: uB, vertexShader: 'varying vec2 v;uniform float uZ;void main(){v=position.xy;gl_Position=vec4(position.xy,uZ,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D tF;uniform float uQ,uA,uAsp;${FOGO}void main(){vec2 p=v*vec2(uAsp,1.)/max(uAsp,1.777)*vec2(.5,.5*1.777)*.94+vec2(.53,.5);if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)discard;float l=filme(tF,p,min(uQ,23.9),vec2(5.,5.));gl_FragColor=vec4(rampaFogo(l*1.04)*uA,smoothstep(.12,.55,l)*uA);}` })); bola.frustumCulled = false; bola.renderOrder = 20; cena.add(bola);

  // --- fagulhas (GPU)
  const NF = cel ? 420 : 760, pF = new Float32Array(NF * 3), aF = new Float32Array(NF * 4); for (let i = 0; i < NF; i++) { pF.set([(rn() - .5) * 11, rn(), L(-5, 7.5, rn())], i * 3); aF.set([rn(), rn(), rn(), rn()], i * 4); }
  const gF = new T.BufferGeometry(); gF.setAttribute('position', new T.BufferAttribute(pF, 3)); gF.setAttribute('a', new T.BufferAttribute(aF, 4));
  const uE = { ...u, uQt: { value: 1 }, uJato: { value: 0 } };
  const fag = new T.Points(gF, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: uE,
    vertexShader: `attribute vec4 a;uniform float uT,uPx,uQt,uSobe,uJato;uniform vec3 uDedo;varying float vA,vF;void main(){float v=.05+.13*a.x;float c=fract(position.y+uT*v+uSobe*(.25+.6*a.y));
     vec3 p=vec3(position.x+.55*sin(c*7.+a.z*6.3+uT*.4)*(.3+c),-3.4+c*8.5,position.z+.4*cos(c*6.+a.w*6.3));p.xy*=mix(1.,1.+uJato*2.,a.y);
     vec4 cl=viewMatrix*vec4(p,1.);vec2 dd=cl.xy/-cl.z-uDedo.xy;float k=exp(-dot(dd,dd)*46.);cl.xy+=normalize(dd+1e-4)*k*.09*-cl.z;
     gl_Position=projectionMatrix*cl;float z=-cl.z;vF=smoothstep(3.4,1.2,z);float tam=(.010+.028*a.w*a.w)*(1.+3.2*vF);gl_PointSize=clamp(tam*uPx/z,1.4,uPx*.05);
     vA=step(a.z,uQt)*smoothstep(0.,.08,c)*smoothstep(1.,.55+.3*a.x,c)*(.45+.55*sin(uT*(5.+9.*a.y)+a.w*40.))*mix(1.,.16,vF)*smoothstep(.3,.8,z);}`,
    fragmentShader: `varying float vA,vF;void main(){float d=length(gl_PointCoord-.5)*2.;float k=mix(exp(-d*d*4.5),smoothstep(1.,.82,d)*.6,vF);if(d>1.)discard;gl_FragColor=vec4(mix(vec3(2.6,.62,.07),vec3(3.2,1.5,.45),k*k)*k*max(0.,vA),1.);}` })); fag.frustumCulled = false; fag.renderOrder = 5; cena.add(fag);

  // --- fumaça
  const fum = []; for (let i = 0; i < 5; i++) { const m = new T.Mesh(new T.PlaneGeometry(4.6, 5), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...u, uS: { value: i * 7.3 }, uA: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float uT,uS,uA;${RUIDO}void main(){vec3 p=vec3(v.x*2.2+uS,v.y*1.7-uT*.32,uT*.08+uS);p.x+=.9*(fbm(p*1.2)-.5)*(.4+v.y*1.6);float n=fbm(p*1.6+.7*fbm(p*2.6));float m=smoothstep(0.,.32,v.x)*smoothstep(1.,.68,v.x)*smoothstep(0.,.12,v.y)*smoothstep(1.,.3,v.y);
     float a=smoothstep(.42,.78,n)*m*uA;gl_FragColor=vec4(mix(vec3(.30,.15,.08),vec3(.17,.16,.16),smoothstep(0.,.45,v.y)),a);}` })); m.position.set((i - 2) * .8, .1, -.9 + i * .42); m.renderOrder = 3; cena.add(m); fum.push(m); }

  // --- burger
  const B = burger(), bur = new T.Group(); Object.values(B).forEach(g => bur.add(g)); cena.add(bur);
  const VEM = { base: [-.2, -5, 3], molho: [3.4, -2, 7], carne: [-3.6, 1.2, 9], queijo: [3.2, 2.2, 8.6], alface: [-3.4, -1.6, 8.4], tomate: [2.6, 3.2, 9], cebola: [-2.4, 3, 8.8], tampa: [.4, 4.6, 9] };
  const ORD = ['base', 'molho', 'carne', 'queijo', 'alface', 'tomate', 'cebola', 'tampa'];
  const rot = {}; ORD.forEach(k => rot[k] = new T.Vector3());

  // --- pós: brilho + tremor de calor + ACES + grão
  let W = 1, H = 1; const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: cel ? 2 : 4 }); const comp = new EffectComposer(R, rt); comp.addPass(new RenderPass(cena, cam)); const bloom = new UnrealBloomPass(new T.Vector2(4, 4), .30, .55, 1.15); comp.addPass(bloom);
  const fim = new ShaderPass(new T.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, uT: u.uT, uCalor: { value: 0 }, uEsc: { value: 0 }, uAsp: { value: 1 }, uFl: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float uT,uCalor,uEsc,uAsp,uFl;${RUIDO}
    vec3 aces(vec3 c){c*=.92;mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(b*c,0.,1.);}
    void main(){vec2 p=v;if(uCalor>.01){vec3 q=vec3(v.x*uAsp*9.,v.y*7.-uT*2.4,uT*.5);p+=(vec2(vn(q),vn(q+17.))-.5)*.0085*uCalor*smoothstep(1.,.2,v.y);}
     vec3 c=texture2D(tDiffuse,p).rgb;c+=uFl*vec3(1.6,.7,.2);float d=length((v-.5)*vec2(1.,.9));c*=1.-.55*smoothstep(.35,.85,d);c=aces(c);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
     c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;c*=1.-uEsc;gl_FragColor=vec4(c,1.);}` })); comp.addPass(fim);

  function tamanho(w, h) { W = w; H = h; R.setPixelRatio(dpr); R.setSize(w, h, false); comp.setPixelRatio(dpr); comp.setSize(w, h); bloom.setSize(w * dpr * .5, h * dpr * .5); cam.aspect = w / h; cam.updateProjectionMatrix(); u.uPx.value = h * dpr * 1.87; uAspF.value = uB.uAsp.value = fim.uniforms.uAsp.value = w / h; poeTitulo(); }

  const E = { gx: 0, gy: 0, ponto: .3, sopro: 0, dedo: [0, 0], abre: 0 };        // estado vindo da página
  const pc = new T.Vector3(), al = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), eu = new T.Euler();
  const pose = (x, y, z, rx, ry, rz) => { bife.position.set(x, y, z); eu.set(rx, ry, rz, 'YXZ'); bife.quaternion.setFromEuler(eu); };

  // A cena inteira é função da rolagem (c = capítulo + andamento). Volta igual.
  function quadro(c, t, dt) {
    u.uT.value = t; const asp = cam.aspect, pe = asp < .8, est = asp < 1.25; const zoom = pe ? 1.62 : est ? 1.3 : 1;
    const ab = E.abre;                                                            // 0..1 abertura (tempo)
    const s0 = cl(c), s1 = cl(c - 1), s2 = cl(c - 2), s3 = cl(c - 3), s4 = cl(c - 4), s5 = cl(c - 5);
    const px = E.dedo[0], py = E.dedo[1], fl = 1 + .16 * Math.sin(t * 11) + .1 * Math.sin(t * 17.3 + 1) + .07 * Math.sin(t * 29);
    tit.visible = c < .85; uTi.uVai.value = seg(ab, .40, .92); uTi.uSai.value = seg(c, .22, .82); uTi.uK.value = .93 + .07 * fl;
    // câmera
    let cx = 0, cy = 0, cz = 8.2, ax = 0, ay = 0, az = 0; const G = io(seg(c, 1.72, 2.06));     // descida pra grelha
    const xH = pe ? 0 : est ? .5 : 1.55, yH = pe ? -.35 : -.12;
    let cozi = 0, mA = 0, mB = 0, bra = 0, fogo = 0, calor = 0, fumo = 0, sobe = 0, jato = 0, flash = 0;
    const naGrelha = c > 1.7 && c < 3.02, yG = -1.95; grelha.visible = naGrelha; grelha.position.y = yG;

    if (c < 3) {
      // 0 · voa do fundo do fogo até a cara e para
      const v = out(seg(ab, .16, .86)), chega = L(-26, 1.35, v), rec = io(seg(ab, .74, 1));
      let x = L(0, xH, rec), y = yH * rec + .1 * Math.sin(t * .8), z = L(chega, pe ? -1.7 : -.1, rec);
      let rx = L(5.2, .03, out(seg(ab, .1, .95))) + E.gx * 1 + .05 * Math.sin(t * .7) - py * .12, ry = L(-5.5, -.52, out(seg(ab, .1, .97))) + E.gy + px * .22 + .05 * Math.cos(t * .6), rz = L(3, .20, v);
      // 0→1 · roda e passa rente à câmera
      const k = io(s0); rx = L(rx, -1.02, k); ry = L(ry, -6.283 + .18, k); rz = L(rz, -.16, k); x = L(x, pe ? 0 : -1.35, k) + Math.sin(k * Math.PI) * .5; y = L(y, pe ? 1.15 : -.15, k); z = L(z, pe ? -1.6 : .1, k) + Math.sin(k * Math.PI) * (pe ? 2.1 : 3.1);
      // 1 · recebe o sal, balança
      rz += s1 * .42; rx += .12 * Math.sin(s1 * 9);
      // 2 · cai na grelha
      const q = inn(seg(c, 1.80, 2.13)), pul = seg(c, 2.13, 2.24), qu = Math.sin(pul * Math.PI) * .16 * (1 - pul);
      const yb = yG + .062 + ESP * 1.05; x = L(x, pe ? 0 : .55, io(seg(c, 1.72, 2.08))); z = L(z, 0, io(seg(c, 1.72, 2.08))); y = L(y, yb, q) + qu; rx = L(rx, -Math.PI / 2, io(seg(c, 1.74, 2.12))); ry = L(ry, -6.283, io(seg(c, 1.74, 2.12))); rz = L(rz, .12, io(seg(c, 1.74, 2.12)));
      // vira: sobe até a cara da pessoa com a face marcada de frente e volta
      const vi = seg(c, 2.46, 2.80), h = Math.sin(io(vi) * Math.PI); let gi = io(vi) * Math.PI;
      y += h * (pe ? 2.5 : 2.2); z += h * (pe ? 2.0 : 2.3); x -= h * (pe ? 0 : .5);
      // sai da grelha voando pro corte
      const sa = io(seg(c, 2.88, 3.0));
      pose(x, y, z, rx, ry, rz); q2.setFromAxisAngle(al.set(1, .25, 0).normalize(), gi); bife.quaternion.premultiply(q2);
      if (sa > 0) { pc.copy(bife.position); q1.copy(bife.quaternion); pose(0, 0, 0, -.62, -.42, .1); q2.setFromAxisAngle(al.set(1, 0, 0), 0); q1.slerp(bife.quaternion, sa); bife.quaternion.copy(q1); bife.position.lerpVectors(pc, al.set(0, pe ? .35 : .2, 0), sa); }
      cozi = Math.max(seg(c, 2.16, 2.75) * .92, 0); mB = sm(seg(c, 2.14, 2.42)); mA = sm(seg(c, 2.76, 2.88)); bra = cl((mB - .2) * 1.3) * (1 - seg(c, 2.62, 2.74)) + (seg(c, 2.76, 2.86)) * (1 - seg(c, 2.9, 3));
      fogo = L(L(.62, .25, s1) * seg(ab, .25, .7), 1, seg(c, 1.8, 2.2)); fogo *= 1 - .75 * seg(c, 2.88, 3.0);
      flash = Math.exp(-Math.pow((c - 2.145) / .018, 2)) * .22; jato = Math.exp(-Math.pow((c - 2.17) / .05, 2)) + .7 * Math.exp(-Math.pow((c - 2.82) / .04, 2)); fogo += jato * .35;
      calor = seg(c, 1.95, 2.15) * (1 - seg(c, 2.9, 3)) + .25 * (1 - s1) * ab; fumo = seg(c, 2.13, 2.25) * (1 - seg(c, 2.86, 2.98)); sobe = c * 1.4;
      cx = L(px * .25, pe ? 0 : -.55, G); cy = L(-py * .15, 1.55, G) ; cz = L(8.2, pe ? 7.0 : 6.6, G); ay = L(0, yG + .75, G); ax = L(0, pe ? 0 : -.35, G);
      cy = L(cy, 0, sa); cz = L(cz, 8.2, sa); ay = L(ay, 0, sa); cx *= 1 - sa; ax *= 1 - sa;
    } else { cozi = .92; mA = mB = 1; sobe = 4.2 + (c - 3) * 1.1; fogo = .25 - .1 * s3; }

    // 3 · o ponto: abre em fatias, depois elas voam na câmera
    const abre = c >= 3 ? io(seg(s3, .04, .26)) : 0, some = seg(c, 3.78, 4.12), cortada = abre > 0 && c < 4.14; inteira.visible = !cortada && c < 4; sal.visible = c > .86 && c < 3.9;
    fatias.forEach((g, i) => { g.visible = cortada; if (!cortada) return; const k = i - 2.5, f = inn(cl(some * 1.55 - i * .09)); g.position.set(k * abre * (pe ? .16 : .26), 0, 0); g.rotation.set(0, 0, 0);
      const de = abre * (pe ? 1.12 : 1.18); g.position.x += g.userData.c - g.userData.c * Math.cos(de) * .62; g.position.z = g.userData.c * Math.sin(de) * .16; g.rotation.y = 0;
      // cada fatia gira no próprio eixo pra mostrar o miolo
      pc.set(g.userData.c, 0, 0); q2.setFromAxisAngle(al.set(0, 1, 0), -de); pc.applyQuaternion(q2); g.position.x = k * abre * (pe ? .50 : .74) + g.userData.c * (1 - abre) - pc.x; g.position.z = -pc.z - Math.abs(k) * .0; g.quaternion.copy(q2);
      if (f > 0) { g.position.x += k * f * 1.5; g.position.z += f * 10.5; g.position.y += (i % 2 ? 1 : -1) * f * 1.5; g.rotateX(f * 3 * (i % 2 ? 1 : -1)); g.rotateY(f * 2.2); } });
    if (c >= 3) { pose(0, pe ? 1.25 : est ? .3 : .12, pe ? -.6 : .2, L(-.62, -.72, abre) - py * .05, L(-.42, .30, abre) + px * .16 + E.gy * .6, L(.1, 0, abre)); if (!pe) bife.position.x = L(0, est ? .5 : 1.62, abre); bife.scale.setScalar(L(1, pe ? .86 : 1.12, abre)); } else bife.scale.setScalar(pe ? L(1, .8, G * (1 - seg(c, 2.88, 3))) : 1);
    bife.visible = c < 4.14;
    uC.uPonto.value += (E.ponto - uC.uPonto.value) * Math.min(1, dt * 7);

    // sal: cai, quica e fica
    if (sal.visible) { const w = seg(c, .96, 1.62); for (let i = 0; i < NS; i++) { const d = sD[i], k = seg(w, d.t, d.t + .3), q = Math.pow(1 - k, 1.6), b = k > .8 ? Math.sin((k - .8) / .2 * Math.PI) * .05 * d.v : 0; O.position.set(d.x + q * 1.4 * (d.v - .5), d.y + q * 1.2, d.z + q * 6.5 + b); O.rotation.set(d.r[0] + q * 9, d.r[1] + q * 7, d.r[2]); O.scale.setScalar(k <= 0 ? 0 : d.e * (c >= 3 ? 1 - abre : 1)); O.updateMatrix(); sal.setMatrixAt(i, O.matrix); } sal.instanceMatrix.needsUpdate = true; }
    voo.visible = c > .72 && c < 2.05; if (voo.visible) { const w = (c - .72) / 1.33; for (let i = 0; i < NV; i++) { const d = vD[i], y = 5.4 - ((w * 2.1 * d.v + d.f * .9) * 9) + 5.2 * (1 - 0); O.position.set(d.x + .3 * Math.sin(w * 5 + d.r), y, d.z); O.rotation.set(d.r + w * 12 * d.v, d.r * 2 + w * 9, d.r); O.scale.setScalar(d.e); O.updateMatrix(); voo.setMatrixAt(i, O.matrix); } voo.instanceMatrix.needsUpdate = true; }

    // 4 · burger: peças entram por trás da câmera, param abertas, e fecham
    bur.visible = c > 3.86 && c < 5.35; let bola4 = 0;
    if (bur.visible) { const fe = io(seg(c, 4.62, 4.80)), aba = 1 - fe, sai = inn(seg(c, 4.93, 5.12)); ORD.forEach((k, i) => { const g = B[k], a = .0 + i * .042, e = out(seg(c, 3.9 + a, 4.22 + a)), v = VEM[k], y = PILHA[k] - .85 + (i - 3.5) * .235 * aba - .12 * aba + .035 * Math.sin(t * 1.1 + i) * aba; g.position.set(L(v[0], 0, e), L(v[1], y, e), L(v[2], 0, e)); const gi = (1 - e); g.rotation.set(gi * (i % 2 ? 3.4 : -3), (k === 'queijo' ? .5 : 0) + gi * 4 + (c - 4) * 1.5, gi * (i % 2 ? -1.6 : 2.2)); g.visible = e > 0; });
      const am = fe > .85 ? 1 - .05 * Math.sin(seg(fe, .85, 1) * Math.PI) : 1; const eb = pe ? L(.86, 1.12, fe) : L(.88, 1.04, fe); bur.scale.set(eb / Math.sqrt(am), eb * am, eb / Math.sqrt(am)); bur.position.set(pe ? 0 : est ? .5 : L(1.15, 1.25, fe), (pe ? .95 : L(-.08, .05, fe)), (pe ? -1.1 : -.4) + fe * (pe ? .3 : 1.0) + sai * 8); bur.rotation.set(L(.20, .12, fe) - py * .06 + sai * .8, px * .25 + E.gy, -.05 * aba);
      jato = Math.max(jato, Math.exp(-Math.pow((c - 4.80) / .03, 2))); fogo = L(fogo, .95, seg(c, 4.5, 4.85)); calor = .3 * fe; bola4 = seg(c, 4.93, 5.16); }
    if (c >= 5) { fogo = 1.05; calor = .5; sobe = 6.4 + s5; }

    // bola de fogo: na abertura (tempo) e na saída do burger (rolagem)
    const ba = seg(ab, .02, .62); let bq = ba * 24, bA = ab < 1 ? sm(seg(ba, 0, .12)) * (1 - sm(seg(ba, .62, 1))) : 0; if (bola4 > 0) { bq = 2 + bola4 * 21; bA = seg(bola4, 0, .15) * (1 - seg(c, 5.10, 5.32)); } uB.uQ.value = bq; uB.uA.value = bA; bola.visible = bA > .003; uB.uZ.value = c < 1 ? .9995 : -.999; bola.renderOrder = c < 1 ? -5 : 20;

    fogo *= 1 + E.sopro * .9; jato += E.sopro * .5;
    const baixo = naGrelha ? L(-3.1, yG - 1.1, G) : -3.1; const chao = -Math.tan(cam.fov * Math.PI / 360) * (cz * zoom + 2.6) - 1.0; chamas.position.set(0, L(chao + 1.1, naGrelha ? yG + 0 : chao + 1.1, G * (naGrelha ? 1 : 0)), naGrelha ? L(-1.2, 0, G) : -1.2); { const e = naGrelha ? L(1.3, 1, G) : c >= 5 ? 1.7 : 1.3; chamas.scale.set(e * Math.max(1, asp / 1.65), e * (pe && G < .5 ? 1.35 : 1), e); }
    cham.forEach((m, i) => { m.material.uniforms.uK.value = cl(fogo * m.userData.g * (naGrelha && i > 2 ? L(1, .8, G) : 1), 0, 1.3); m.visible = fogo > .02 && !(c < 1.75 && i > 4) && !(c >= 3 && c < 5 && i > 2); if (!pe) m.rotation.y = 0; });
    u.uFogo.value = cl(fogo, 0, 1.6); fundo.material.uniforms.uK.value = .75 + fogo * .6; f1.intensity = 26 * fogo * fl; f2.intensity = 22 * fogo * (2 - fl); f1.position.y = f2.position.y = naGrelha ? L(-2.4, yG - .5, G) : -2.4; f1.position.z = naGrelha ? .9 : 1.6; if (c >= 3) { f1.position.y = f2.position.y = -4.6; f2.position.z = 1.6; } else { f2.position.z = -.4; }
    const bq2 = seg(c, 3.9, 4.2); chave.intensity = L(2.1, 1.25, G * (c < 2.9 ? 1 : 0)) + 1.5 * bq2 + (c > 3.1 && c < 4 ? .5 : 0); frente.intensity = 1.5 * bq2 + .7 * abre * (1 - bq2); contra.intensity = (c > 3.02 && c < 4.14 ? .8 : 2.6) * (.7 + .3 * fl);
    fum.forEach((m, i) => { m.material.uniforms.uA.value = fumo * (.34 + .1 * (i % 2)) + (jato > .3 && naGrelha ? jato * .12 : 0); m.visible = fumo > .01; m.position.y = yG + 2.1; m.position.x = (pe ? 0 : .5) + (i - 2) * .7; });
    uE.uQt.value = cl(.35 + fogo * .6 + jato, 0, 1); uE.uJato.value = jato * .35; u.uSobe.value = sobe + E.sopro * .3; u.uDedo.value.set(px * Math.tan(cam.fov * Math.PI / 360) * asp, -py * Math.tan(cam.fov * Math.PI / 360), 0);
    uC.uCozi.value = cozi; uC.uMarca.value.set(mA, mB); uC.uBrasa.value = bra * (.10 + .08 * fl);
    fim.uniforms.uCalor.value = calor + E.sopro * .8; fim.uniforms.uFl.value = flash + (c < 1 ? .10 * Math.exp(-Math.pow((ab - .42) / .1, 2)) : 0); fim.uniforms.uEsc.value = c >= 5 ? 0 : 0;
    const tr = (Math.exp(-Math.pow((c - 2.15) / .02, 2)) + Math.exp(-Math.pow((c - 4.8) / .015, 2))) * .05; cam.position.set(cx + tr * Math.sin(t * 60), cy + tr * Math.cos(t * 47), cz * zoom); cam.lookAt(ax, ay, az); 
    comp.render(dt);
  }
  return { quadro, tamanho, E, cam, R, B, bur, menosPx() { if (dpr > .85) { dpr = Math.max(.8, dpr * .8); tamanho(W, H); return true; } return false; }, ORD, aquece() { bur.visible = grelha.visible = bife.visible = sal.visible = voo.visible = true; fatias.forEach(f => f.visible = true); return R.compileAsync(cena, cam); }, dpr: () => dpr,
    ponto(k, v) { B[k].getWorldPosition(v); v.y += k === 'tampa' ? .35 : .12; return v.project(cam); } };
}
