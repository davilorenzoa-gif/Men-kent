import * as THREE from 'three';
import { modelo } from './modelo.js';
import { lim, suave, mix, sorte, geoBosta, palhas, geoLetra, geoFlor, geoTufo, geoArvore, geoPedra, nuvem, girassol, minhoca } from './pecas.js';

export const R = 18;                       // raio do planeta
export const FIM = 14.2;                   // tamanho da história, em telas de rolagem
export const BICHOS = ['vaca', 'cavalo', 'galinha', 'minhoca'];
const S_BICHO = [19, 26.5, 34, 40.5], ALT = [2.3, 2.75, 1.85, 1.5];
const U_BICHO = [3.75, 4.95, 6.15, 7.35];  // onde a rolagem para na frente de cada bicho (dura .55)
const S_ENT = 58;                          // onde a bola é enterrada

// s (quanto andou) e r (raio da bola) em função de u (telas roladas)
const chaveS = [[.12, 0], [2, 11.5], [2.9, 13.2]]; U_BICHO.forEach((u, i) => chaveS.push([u, S_BICHO[i] - .5], [u + .55, S_BICHO[i] + .5])); chaveS.push([8.7, 45], [9.3, 46], [10.7, 57.4], [11, S_ENT]);
const chaveR = [[.1, .6], [2, .9]]; U_BICHO.forEach((u, i) => chaveR.push([u + .15, .9 + i * .09], [u + .55, .9 + (i + 1) * .09])); chaveR.push([20, 1.26]);
const curva = (k, u) => { if (u <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (u < k[i][0]) { const a = k[i - 1], b = k[i], t = (u - a[0]) / (b[0] - a[0]); return mix(a[1], b[1], t * t * (3 - 2 * t) * .75 + t * .25); } return k[k.length - 1][1]; };
export const andou = u => curva(chaveS, u), raio = u => curva(chaveR, u);
const NT = 2400, tabTeta = new Float32Array(NT + 1); for (let i = 1, s = andou(0); i <= NT; i++) { const u = i / NT * 12, n = andou(u); tabTeta[i] = tabTeta[i - 1] + (n - s) / raio(u); s = n; }
const teta = u => { const x = lim(u / 12) * NT, i = Math.min(NT - 1, x | 0); return mix(tabTeta[i], tabTeta[i + 1], x - i); };

const CEU = [ // u, topo, base, luz do sol, luz do ambiente, estrelas, bola acesa
  [0, '#ff8fc0', '#ffd6e4', 2.7, 1, 0, 0], [7.8, '#ff8fc0', '#ffd6e4', 2.7, 1, 0, 0], [8.2, '#7b3f8f', '#ff9a7a', 1.7, .7, 0, 0], [8.6, '#0b0820', '#33205c', .75, .42, 1, 0],
  [9.35, '#0b0820', '#33205c', .7, .4, 1, 0], [9.8, '#4a1a52', '#ff7a2b', .7, .42, .3, 1], [10.1, '#ff8f3a', '#ffd873', 1.3, .7, 0, 1], [10.7, '#ffa04a', '#ffe08a', 1.8, .85, 0, 1], [11.2, '#ff9cc4', '#ffdbe2', 2.6, 1, 0, .15], [11.5, '#ff9cc4', '#ffdbe2', 2.8, 1.05, 0, 0], [20, '#ff8fc0', '#ffd6e4', 2.9, 1.1, 0, 0]].map(k => [k[0], new THREE.Color(k[1]).convertLinearToSRGB(), new THREE.Color(k[2]).convertLinearToSRGB(), ...k.slice(3)]);

// câmera: u, distância, elevação, giro, f (arco à frente da bola), alvo y, desvio na tela x, y
const CAM_L = [[0, 16.6, .1, 0, 4.95, 1.05, 0, .12], [.12, 16.6, .1, 0, 4.95, 1.05, 0, .12], [1.7, 13, .13, -.12, 1.2, 1.2, .05, .06], [2.2, 11, .1, -.2, 0, 1.2, .2, .04], [3, 12, .12, -.1, .2, 1.4, .2, .05], [3.75, 13.6, .13, .06, 1.75, 1.45, .2, .05], [7.9, 13.6, .13, .06, 1.75, 1.45, .2, .05], [8.6, 14.5, -.03, .1, 0, 2.6, .2, .09], [9.35, 14.5, -.03, .1, 0, 2.6, .2, .09], [10.1, 13, .04, -.15, .4, 1.9, .2, .1], [11, 10.5, .2, 0, 0, .8, .19, .03], [11.6, 11, .2, 0, 0, 1.6, .19, .03], [13.4, 100, .16, 0, 0, -16, .18, .035], [20, 100, .16, 0, 0, -16, .18, .035]];
const CAM_P = [[0, 33, .12, 0, 3.05, 1.05, 0, .07], [.12, 33, .12, 0, 3.05, 1.05, 0, .07], [1.7, 25, .13, -.12, .6, 1.2, 0, .1], [2.2, 20, .1, -.2, 0, 1.2, 0, .18], [3, 21, .12, -.1, .2, 1.4, 0, .18], [3.75, 26, .16, .05, 1.05, 1.5, 0, .17], [7.9, 26, .16, .05, 1.05, 1.5, 0, .17], [8.6, 23, -.02, .1, 0, 2.3, 0, .2], [9.35, 23, -.02, .1, 0, 2.3, 0, .2], [10.1, 21, .04, -.15, .2, 1.9, 0, .2], [11, 17, .2, 0, 0, .8, 0, .17], [11.6, 18, .2, 0, 0, 1.8, 0, .17], [13.4, 165, .16, 0, 0, -16, 0, .11], [20, 165, .16, 0, 0, -16, 0, .11]];
const chave = (K, u) => { let i = 1; while (i < K.length - 1 && u > K[i][0]) i++; const a = K[i - 1], b = K[i], t = suave(a[0], b[0], u); return a.map((x, j) => j ? mix(x, b[j], t) : u); };

const ZERO = new THREE.Vector3(0, 0, 0), UM = new THREE.Vector3(1, 1, 1);
export const giraX = { vaca: Math.PI / 2, cavalo: 0, galinha: 0, minhoca: 0 }; // todo bicho passa a olhar pra +x

export async function criaMundo(env, quieto, avisa) {
  const cena = new THREE.Scene(); cena.environment = env; const rnd = sorte(7);
  const cam = new THREE.PerspectiveCamera(28, 1, .5, 500);
  // céu
  const uCeu = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, e: { value: 0 }, asp: { value: 1 }, t: { value: 0 }, g: { value: 0 } };
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: uCeu, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `precision highp float;varying vec2 v;uniform vec3 a,b;uniform float e,asp,t,g;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*n(p);p=p*2.03+7.1;k*=.5;}return s;}
float est(vec2 p,float d){vec2 i=floor(p),f=fract(p)-.5;float r=h(i);vec2 o=vec2(h(i+3.1),h(i+8.7))-.5;float m=step(d,r);return m*smoothstep(.09*fract(r*91.)+.025,.0,length(f-o*.7))*(.65+.35*sin(t*(1.+fract(r*37.)*3.)+r*60.));}
void main(){vec3 c=mix(b,a,smoothstep(.2,.95,v.y));vec2 p=(v-.5)*vec2(asp,1.);p+=vec2(g,0.);
if(e>.001){float x=dot(p,normalize(vec2(.42,1.)))-.0;float y=dot(p-vec2(.12,.0),normalize(vec2(1.,-.42)));float w=exp(-y*y*26.);float q=fb(p*vec2(3.2,3.2)+3.),q2=fb(p*7.+q*2.);
float via=w*smoothstep(.22,.85,q*.65+q2*.55);float poeira=exp(-y*y*150.)*smoothstep(.42,.72,fb(p*5.5+20.));
vec3 vc=mix(vec3(.42,.34,.78),vec3(1.,.82,.78),w*w*q2*1.4)*via*1.05;vc*=1.-poeira*.72;
float s=est(p*26.,.86)+est(p*58.+9.,.8)*.75+est(p*120.+4.,.72)*.6*(w*1.6+.25);c+=e*(vc+s*vec3(1.,.94,.88));}
c+=(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,1.);}` })); ceu.frustumCulled = false; ceu.renderOrder = -10; cena.add(ceu);

  const sol = new THREE.DirectionalLight('#fff3e2', 2.7); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .04; sol.shadow.radius = 5; cena.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight('#ffe3ee', '#a8602f', 1); cena.add(hemi);
  const brilho = new THREE.PointLight('#ffc070', 0, 40, 1.4);

  const mundo = new THREE.Group(); mundo.position.y = -R; cena.add(mundo);
  const planeta = new THREE.Group(), topo = new THREE.Group(); topo.position.y = R; mundo.add(planeta, topo); topo.add(brilho);
  const polar = (s, z, h = 0) => { const a = s / R, b = z / R; return new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)).multiplyScalar(R + h); };
  const uni = { uB: { value: -.3 }, uD: { value: polar(S_ENT, 0).normalize() }, uT: { value: 0 } };

  // chão: terra seca que vira jardim a partir de onde a bola foi enterrada
  const chaoM = new THREE.MeshStandardMaterial({ roughness: 1 });
  const NOI = `float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  chaoM.onBeforeCompile = s => { Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;uniform float uB;uniform vec3 uD;\n${NOI}`).replace('#include <color_fragment>', `#include <color_fragment>
float n1=nn(vO*.55+4.),n2=nn(vO*2.6),n3=nn(vO*13.);float an=acos(clamp(dot(normalize(vO),uD),-1.,1.));
vec3 seco=mix(vec3(.47,.2,.075),vec3(.73,.38,.16),n1*.65+n2*.35);seco*=.9+.2*n3;float pista=smoothstep(1.15,.35,abs(vO.z)+n2*.35);seco=mix(seco,vec3(.4,.165,.06),pista*.45);
vec3 verde=mix(vec3(.16,.4,.05),vec3(.44,.66,.09),n1*.6+n2*.4);verde*=.9+.2*n3;float m=smoothstep(-.03,.03,uB-an+(n2-.5)*.16);
diffuseColor.rgb=mix(seco,verde,m);float bo=smoothstep(.09,.0,abs(uB-an+(n2-.5)*.16-.02));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.08,.03),bo*.6);`); };
  const chao = new THREE.Mesh(new THREE.SphereGeometry(R, 200, 120).rotateX(Math.PI / 2), chaoM); chao.receiveShadow = true; planeta.add(chao);

  // plantas: crescem quando a onda do jardim passa por elas (tudo no shader)
  const cresce = (m, inv) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uB,uT;uniform vec3 uD;').replace('#include <begin_vertex>', `#include <begin_vertex>
vec3 ip=normalize(instanceMatrix[3].xyz);float gk=clamp((uB-acos(clamp(dot(ip,uD),-1.,1.)))/.3,0.,1.);
${inv ? 'transformed*=1.-gk;' : 'float el=gk<=0.?0.:1.-pow(2.,-9.*gk)*cos(gk*9.);transformed*=el;transformed.x+=sin(uT*1.7+ip.x*40.)*.05*transformed.y*transformed.y*.6;'}`); }; m.customProgramCacheKey = () => 'cresce' + inv; return m; };
  const jardim = []; const planta = (geo, n, { zmin = 0, e = [1, 1], inv = false, perto = false }) => { const m = new THREE.InstancedMesh(geo, cresce(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), inv), n), o = new THREE.Object3D(), cima = new THREE.Vector3(0, 1, 0), g = new THREE.Quaternion(); let i = 0, tent = 0;
    while (i < n && tent++ < n * 30) { let p; if (perto) p = polar(rnd() * 88 - 8, (rnd() - .5) * 13); else { const z = rnd() * 2 - 1, a = rnd() * 6.283, q = Math.sqrt(1 - z * z); p = new THREE.Vector3(q * Math.cos(a), q * Math.sin(a), z).multiplyScalar(R); }
      if (Math.abs(p.z) < zmin) continue; if (zmin > 1.5 && S_BICHO.some((s, k) => p.distanceTo(polar(s + 3, -2.2)) < 3.4)) continue; if (p.distanceTo(polar(S_ENT, 0)) < (zmin > 1.5 ? 8.5 : .8)) continue;
      const d = p.clone().normalize(); o.quaternion.setFromUnitVectors(cima, d).multiply(g.setFromAxisAngle(cima, rnd() * 6.28)); o.position.copy(d).multiplyScalar(R - .03); o.scale.setScalar(mix(e[0], e[1], rnd())); o.updateMatrix(); m.setMatrixAt(i++, o.matrix); }
    m.count = i; m.frustumCulled = false; planeta.add(m); if (!inv) jardim.push(m); return m; };
  planta(geoTufo('#c99a4b', '#a87434'), 260, { zmin: .9, e: [.6, 1.3], inv: true, perto: true });
  planta(geoPedra(), 90, { zmin: 1.3, e: [.3, 1.1], inv: true, perto: true });
  planta(geoTufo('#5cab2e', '#8fce3c'), 900, { zmin: .3, e: [.9, 2] });
  [['#ff4f9a', '#ffd23a'], ['#ffffff', '#ffb400'], ['#ffc51f', '#7a3d14'], ['#b06bff', '#ffe27a']].forEach(c => planta(geoFlor(...c), 230, { zmin: .5, e: [1, 2.4] }));
  planta(geoArvore('#ff74b4', '#ff9ccb'), 34, { zmin: 3, e: [1.1, 2.1] }); planta(geoArvore('#4e9e2c', '#79bf3a'), 34, { zmin: 3, e: [1, 1.9] });

  // nuvens
  const nuvens = new THREE.Group(), nm = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1, emissive: '#ffd9e6', emissiveIntensity: .35 }), ng = nuvem(rnd); mundo.add(nuvens);
  for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(ng, nm), p = polar(i / 22 * 113 + rnd() * 2, -13 - rnd() * 12, 5.5 + rnd() * 5); m.position.copy(p); m.scale.set(1, .8, .8).multiplyScalar(.7 + rnd() * .9); nuvens.add(m); }
  avisa(.25); await 0;

  // pirâmides
  const pm = new THREE.MeshStandardMaterial({ color: '#d99a4a', roughness: .95, flatShading: true }), pir = [[51.5, -9, 4.6], [55.5, -12, 6.4], [47.6, -11, 3.4]].map(([s, z, h]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(h * .82, h, 4), pm), p = polar(s, z, h / 2 - .5); m.position.copy(p); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize()); m.rotateY(.65); planeta.add(m); return m; });

  // a bola
  const giro = new THREE.Group(), bola = new THREE.Group(); topo.add(giro); giro.add(bola);
  const bolaM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, emissive: '#ff8a00', emissiveIntensity: 0 }), bolaMalha = new THREE.Mesh(geoBosta(34, .075, 2.4), bolaM); bolaMalha.castShadow = bolaMalha.receiveShadow = true; bola.add(bolaMalha); const pal = palhas(150, .99, rnd); bola.add(pal);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,215,120,1)'); gr.addColorStop(.28, 'rgba(255,170,50,.55)'); gr.addColorStop(.6, 'rgba(255,120,20,.14)'); gr.addColorStop(1, 'rgba(255,90,0,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 256, 256);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); topo.add(halo);

  // coisas que grudam na bola
  const grudes = []; const poe = (m, s, z, larg, beta, esc, alt = 0) => { m.castShadow = true; topo.add(m); grudes.push({ m, s, z, larg, beta, esc, alt }); };
  const lm = new THREE.MeshPhysicalMaterial({ color: '#4a2410', roughness: .3, clearcoat: .8, clearcoatRoughness: .22 });
  const letras = [...'BOSTA'].map((c, i) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), lm); m.receiveShadow = true; poe(m, 0, 0, 1, [.75, .35, .95, .5, .8][i], .42); return { c, m, g: grudes[grudes.length - 1] }; });
  const fl = [geoFlor('#ff4f9a'), geoFlor('#ffffff'), geoFlor('#ffc51f', '#7a3d14')], fmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 });
  [[13.2, .5, 0], [15, -.35, 1], [16.6, .6, 2], [22.4, .55, 1], [24, -.3, 0], [30, .5, 2], [31.4, .2, 0], [37, .55, 1], [43, .4, 2]].forEach(([s, z, k]) => poe(new THREE.Mesh(fl[k], fmat), s, z, .1, .2 + z, .95));

  avisa(.4);
  // bichos
  const besMalha = await modelo('besouro', { roughness: .24, metalness: .35, clearcoat: 1, clearcoatRoughness: .12, iridescence: .8, iridescenceIOR: 1.7, envMapIntensity: 1.5 }); avisa(.55);
  const uP = { value: 0 }, uF = { value: 1 }; const pernas = m => { m.onBeforeCompile = s => { s.uniforms.uP = uP; s.uniforms.uF = uF; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uP,uF;').replace('#include <begin_vertex>', `#include <begin_vertex>
float la=smoothstep(.3,.5,abs(position.z))*smoothstep(.86,.7,position.y);float ph=uP+(position.z>0.?0.:3.14)+floor(position.y*4.)*2.1;transformed.x+=la*sin(ph)*.13*uF;transformed.y+=la*max(0.,cos(ph))*.08*uF;`); }; }; pernas(besMalha.material);
  besMalha.rotation.y = Math.PI; const bes = new THREE.Group(); bes.add(besMalha); topo.add(bes);
  const malhas = {}; for (const [i, b] of ['vaca', 'cavalo', 'galinha'].entries()) { const m = await modelo(b, { roughness: .5, clearcoat: .25 }); const g = new THREE.Group(); m.rotation.y = giraX[b]; g.add(m); malhas[b] = g; avisa(.6 + i * .12); } malhas.minhoca = minhoca();
  const bichos = BICHOS.map((b, i) => { const g = new THREE.Group(), m = malhas[b]; m.rotation.y = -.5; m.scale.setScalar(ALT[i]); g.add(m); planeta.add(g);
    const lum = [0, 1, 2].map(k => { const l = new THREE.Mesh(geoBosta(8, .18, 2.2, k * 3 + i), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 })); l.castShadow = true; l.visible = false; topo.add(l); return l; }); return { g, m, lum, h: ALT[i] }; });
  const poeBichos = () => bichos.forEach((b, i) => { const v = i === 3, p = polar(S_BICHO[i] + (retrato ? [2.1, 1.9, 2, 1.9][i] : [3.35, 3.3, 3, 2.9][i]), v ? -.9 : retrato ? -2.6 : -1.9); b.g.position.copy(p); b.g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize()); });

  // cova e flor
  const cova = new THREE.Group(); topo.add(cova); const terra = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(geoBosta(4, .2, 2, i), new THREE.MeshStandardMaterial({ color: '#c98a5a', vertexColors: true, roughness: 1 })); m.castShadow = m.receiveShadow = true; const a = i / 26 * 6.283 + rnd() * .2; m.userData = { a, d: 1.5 + rnd() * .45, e: .2 + rnd() * .22 }; cova.add(m); return m; });
  const buraco = new THREE.Mesh(new THREE.CircleGeometry(1.62, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1c0b04' })); buraco.position.y = .035; cova.add(buraco);
  const monte = new THREE.Mesh(geoBosta(14, .12, 3), new THREE.MeshStandardMaterial({ color: '#c08050', vertexColors: true, roughness: 1 })); monte.receiveShadow = monte.castShadow = true; cova.add(monte);
  const flor = girassol(); topo.add(flor);

  // moscas
  const NM = quieto ? 0 : 11, corpo = new THREE.InstancedMesh(new THREE.SphereGeometry(.045, 8, 6).scale(1.5, 1, 1), new THREE.MeshStandardMaterial({ color: '#1b1210', roughness: .3 }), Math.max(1, NM)), asa = new THREE.InstancedMesh(new THREE.CircleGeometry(.07, 8).scale(1, .5, 1).rotateX(-1.2).translate(-.02, .05, 0), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }), Math.max(1, NM * 2)); corpo.frustumCulled = asa.frustumCulled = false; corpo.visible = asa.visible = NM > 0; topo.add(corpo, asa);
  const moscas = Array.from({ length: NM }, () => ({ f: rnd() * 60, v: .7 + rnd() * .8, d: .5 + rnd() * .9, x: 0, y: 0, z: 0 }));

  let retrato = false, sW = 1.2;
  function tamanho(w, h) { retrato = w / h < .85; cam.aspect = w / h; uCeu.asp.value = w / h;
    const H = retrato ? 2.75 : 2.15, sx = retrato ? .44 : 1; let s = retrato ? 1.15 : 1.2; if (tamanho.k === retrato) return; tamanho.k = retrato; poeBichos();
    letras.forEach(l => { l.m.geometry.dispose(); l.m.geometry = geoLetra(l.c, H, sx); const w = l.m.geometry.userData.w; l.g.s = s + w / 2; l.g.larg = w * .3; l.g.h = H; l.g.esc = retrato ? .4 : .5; s += w + (retrato ? .02 : .06); }); }

  const O = new THREE.Object3D(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), M = new THREE.Matrix4(), ex = new THREE.Vector3(), ey = new THREE.Vector3(), ez = new THREE.Vector3(), EZ = new THREE.Vector3(0, 0, 1);
  const tabU = s => { let a = 0, b = 12; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; andou(m) < s ? a = m : b = m; } return b; }; const guardaU = new Map(), uDe = s => { const k = s.toFixed(3); if (!guardaU.has(k)) guardaU.set(k, tabU(s)); return guardaU.get(k); };
  let ant = 0, luzN = 0;

  function atualiza(u, t, dt, mouse) {
    const s = andou(u), r = raio(u), th = teta(u), vel = Math.abs(s - ant) / Math.max(dt, .001); ant = s;
    // céu e luz
    let i = 1; while (i < CEU.length - 1 && u > CEU[i][0]) i++; const a = CEU[i - 1], b = CEU[i], k = suave(a[0], b[0], u); uCeu.a.value.lerpColors(a[1], b[1], k); uCeu.b.value.lerpColors(a[2], b[2], k); const L = j => mix(a[j], b[j], k); uCeu.e.value = L(5); uCeu.t.value = t; uCeu.g.value = s * .004;
    const aceso = L(6), noite = L(5); luzN = noite; cena.environmentIntensity = .55 * L(4); hemi.intensity = L(4) * 1.15; sol.intensity = L(3); sol.color.set('#fff3e2').lerp(new THREE.Color('#8fa0ff'), noite * .8); nm.emissiveIntensity = .35 * (1 - noite); nm.color.set('#ffffff').lerp(new THREE.Color('#4a3a86'), noite * .8);
    // planeta
    const pux = suave(11.75, 13.4, u), solta = Math.max(0, u - 12.4); planeta.rotation.z = s / R; mundo.rotation.x = pux * .62; nuvens.rotation.z = s / R * .8 + t * .004; nuvens.children.forEach(m => m.rotation.z = -nuvens.rotation.z); mundo.rotation.z = pux * (solta * .12 + (quieto ? 0 : Math.sin(t * .25) * .05));
    uni.uB.value = mix(-.3, 3.6, Math.pow(lim((u - 11.55) / 1.95), 1.35)); uni.uT.value = quieto ? 0 : t; jardim.forEach(m => m.visible = u > 11.5);
    pir.forEach(m => m.visible = u > 7.4 && u < 11.9); const pk = 1 - suave(11.4, 11.85, u); pir.forEach(m => m.scale.setScalar(Math.max(.001, pk)));
    // bola
    const afunda = suave(11.02, 11.38, u), lombo = Math.abs(Math.sin(th * 2.5)) * .05 * r; const by = r + lombo - afunda * (r * 2 + .6); giro.position.set(0, by, 0); giro.rotation.z = -th; giro.visible = afunda < 1; bola.scale.setScalar(r);
    bolaM.emissiveIntensity = aceso * 1.1; bolaM.color.setScalar(1 - aceso * .55); pal.material.emissive.set('#ffb52e'); pal.material.emissiveIntensity = aceso * 1.3; const pulsa = 1 + (quieto ? 0 : Math.sin(t * 2.2) * .03); halo.visible = aceso > .01; halo.position.set(0, by, -.3); halo.scale.setScalar(r * 8.5 * pulsa); halo.material.opacity = aceso * .95; halo.material.rotation = t * .05; brilho.position.set(0, by + 1.2, 3.4); brilho.intensity = aceso * 13;
    // grudes
    for (const g of grudes) {
      const sc = g.s - (raio(uDe(g.s - .9)) * .8 + g.larg), pega = lim((s - sc) / 1.1), gruda = pega * pega * (3 - 2 * pega), an = (g.s - s) / R; g.m.visible = afunda < 1 && (gruda > 0 || an < .9);
      p1.set(Math.sin(an) * R, Math.cos(an) * R - R, g.z); q1.setFromAxisAngle(EZ, -an);
      if (gruda > 0) { const al = -.15 - (th - teta(uDe(sc))); ez.set(Math.cos(al) * Math.cos(g.beta), Math.sin(al) * Math.cos(g.beta), Math.sin(g.beta)); ex.set(-Math.sin(al), Math.cos(al), 0); ey.crossVectors(ez, ex).normalize(); ex.crossVectors(ey, ez); 
        if (g.h) { M.makeBasis(ey.clone().negate(), ex, ez); q2.setFromRotationMatrix(M); p2.copy(ez).multiplyScalar(r * 1.0 + .03).addScaledVector(ex, -g.h * g.esc / 2); } else { q2.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ez); p2.copy(ez).multiplyScalar(r * .93); }
        p2.y += by; p1.lerp(p2, gruda); q1.slerp(q2, gruda); }
      g.m.position.copy(p1); g.m.quaternion.copy(q1); g.m.scale.setScalar(mix(1, g.esc, gruda));
    }
    // besouro: empurra, sobe na bola pra olhar as estrelas, desce, enterra e comemora
    const sobe = suave(8.35, 8.7, u) * (1 - suave(9.25, 9.55, u)), pula = suave(11.0, 11.4, u), sai = suave(11.46, 11.72, u), atras = -(r + .32), passo = Math.sin(s * 5);
    let x = atras / R, bx = Math.sin(x) * R, byy = Math.cos(x) * R - R, rz = -x - .06 + passo * .03, ry = 0; const ar = Math.sin(sobe * Math.PI) * .5;
    bx = mix(bx, 0, sobe); byy = mix(byy, r * 2 + .02, sobe) + ar; rz = mix(rz, .22, sobe); ry = sobe * (-1.2 + (u - 8.7) * 5);
    if (pula > 0) { bx = mix(atras, 0, pula); byy = mix(byy, .42, pula) + Math.sin(pula * Math.PI) * 2.3 + (pula === 1 && !quieto ? Math.abs(Math.sin(t * 5)) * .25 * (1 - sai) : 0); ry = -pula * (Math.PI / 2 + 6.283); }
    if (sai > 0) { bx = mix(bx, 2.3, sai); byy = mix(byy, -.12, sai) + Math.sin(sai * Math.PI) * 1.2; }
    bes.position.set(bx, byy + (sobe < .01 && !pula ? Math.abs(passo) * .04 : 0), sai * .9); bes.rotation.set(0, ry, rz * (1 - pula)); bes.scale.setScalar(1.42); uP.value = s * 4 + (sobe > .5 || pula > .5 ? t * 4 : 0); uF.value = 1;
    // bichos produzem
    bichos.forEach((b, j) => { const q = (u - U_BICHO[j]) / .55; const foi = u > 11.7 ? suave(11.8, 12.3, u) : 1 - suave(3.2, 5.6, s - S_BICHO[j]); b.g.visible = foi > .01 && (Math.abs(S_BICHO[j] - s) < 17 || u > 11.7); b.g.scale.setScalar(Math.max(.001, foi)); let ap = 0; const resp = quieto ? 0 : Math.sin(t * 2 + j) * .012;
      b.lum.forEach((l, n) => { const v = lim((q - .12 - n * .2) / .36); ap = Math.max(ap, suave(0, .12, v) * (1 - suave(.12, .3, v))); ap = Math.max(ap, suave(-.12, 0, (q - .12 - n * .2) / .36) * (v <= 0 ? 1 : 0)); l.visible = v > 0 && v < 1 && u < 9; if (!l.visible) return;
        b.m.localToWorld(p1.set(j === 3 ? .5 : -.42, j === 3 ? .8 : j === 0 ? .55 : .45, j === 3 ? .3 : 0)); topo.worldToLocal(p1); p2.set(0, by, 0); l.position.lerpVectors(p1, p2, v); l.position.y += Math.sin(v * Math.PI) * 1.5; l.scale.setScalar(b.h * .11 * Math.min(1, v * 6) * (1 - suave(.85, 1, v) * .6)); l.rotation.set(v * 7, v * 5, n); });
      b.m.scale.set(b.h * (1 + ap * .07), b.h * (1 - ap * .1 + resp), b.h * (1 + ap * .07)); });
    // cova
    const ab = suave(10.9, 11.05, u), fe = suave(11.36, 11.5, u); cova.visible = u > 10.88; buraco.scale.setScalar(Math.max(.001, ab * (1 - fe))); monte.scale.set(1.5 * fe + .001, .42 * fe + .001, 1.5 * fe + .001); terra.forEach((m, n) => { const d = m.userData, e = ab * (1 + Math.sin(n * 7) * .1); m.position.set(Math.cos(d.a) * d.d * mix(.6, 1, ab) * mix(1, .85, fe), .08 + Math.sin(ab * Math.PI) * (1 + n % 3 * .4), Math.sin(d.a) * d.d * mix(.6, 1, ab) * mix(1, .85, fe)); m.scale.setScalar(Math.max(.001, d.e * e)); });
    const ff = lim((u - 11.58) / .7); flor.visible = ff > 0; flor.position.y = .25; flor.userData.abre(ff); flor.rotation.z = quieto ? 0 : Math.sin(t * 1.3) * .03; flor.scale.multiplyScalar(1 + pux * 1.1);
    // moscas
    if (NM) { const vis = (1 - noite) * (1 - aceso) * (1 - suave(10.9, 11.05, u)); corpo.visible = asa.visible = vis > .02; if (vis > .02) moscas.forEach((m, n) => { const w = t * m.v * 1.6 + m.f, d = r + m.d; const X = Math.sin(w * 1.3) * d + Math.sin(w * 3.7) * .25, Y = by + .3 + Math.sin(w * 1.9 + 1) * d * .6, Z = Math.cos(w * 1.1) * d * .8 + .5; p1.set(m.x - mouse.p.x, m.y - mouse.p.y, 0); const di = p1.length(), fo = mouse.on ? Math.max(0, 1.7 - di) * 2.2 : 0; p1.normalize(); const c = 1 - Math.exp(-dt * 6); m.x += (X + p1.x * fo - m.x) * c; m.y += (Math.max(.15, Y + p1.y * fo) - m.y) * c; m.z += (Z - m.z) * c; O.position.set(m.x, m.y, m.z); O.rotation.set(0, w * 2, Math.sin(w * 4) * .3); O.scale.setScalar(vis); O.updateMatrix(); corpo.setMatrixAt(n, O.matrix); for (const l of [0, 1]) { O.rotation.x = (l ? 1 : -1) * (.4 + Math.sin(t * 90 + n) * .7); O.updateMatrix(); asa.setMatrixAt(n * 2 + l, O.matrix); } }); corpo.instanceMatrix.needsUpdate = asa.instanceMatrix.needsUpdate = true; }
    // câmera
    let [, D, el, gy, f, ty, vx, vy] = chave(retrato ? CAM_P : CAM_L, u); if (!retrato) D *= Math.max(1, 1.8 / cam.aspect); const rol = -f / R; const mx = quieto ? 0 : mouse.sx * .05 * (1 - pux * .6), my = quieto ? 0 : mouse.sy * .03; const cy = Math.sin(el + my) * D, cr = Math.cos(el + my) * D; p1.set(Math.sin(gy + mx) * cr, ty + cy + R, Math.cos(gy + mx) * cr).applyAxisAngle(EZ, rol); p1.y -= R; p2.set(0, ty + R, 0).applyAxisAngle(EZ, rol); p2.y -= R;
    cam.position.copy(p1); cam.up.set(0, 1, 0).applyAxisAngle(EZ, rol); cam.lookAt(p2); atualiza.vista = [vx, vy]; 
    const abr = mix(10, 27, pux); if (Math.abs(sol.shadow.camera.right - abr) > .01) { const c = sol.shadow.camera; c.left = c.bottom = -abr; c.right = c.top = abr; c.near = 1; c.far = 130; c.updateProjectionMatrix(); } sol.target.position.set(Math.sin(f / R) * R * (1 - pux), mix(0, -R, pux), 0); sol.position.copy(sol.target.position).add(p1.set(-14, 30, 22).multiplyScalar(mix(1, 1.6, pux)));
    return { noite, r, by };
  }
  return { cena, cam, atualiza, tamanho, malhas, bola: giro };
}
