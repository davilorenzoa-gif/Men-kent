// Matéria Viva · GuDev (16/12/2026). Recriado do zero a partir do reel "a study in transformation"
// da Active Theory (só o movimento visto em quadros; nenhum código deles).
// A rolagem leva a peça por 5 matérias. A troca é uma frente que atravessa a peça com ondulação.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// ===== TROQUE AQUI =====
const MATERIAS = [
  { nome: 'Vidro',        cor: '#dfe9f3', metal: 0, rug: 0.04, trans: 1, verniz: 0, grao: 0 },
  { nome: 'Cromo',        cor: '#ffffff', metal: 1, rug: 0.03, trans: 0, verniz: 0, grao: 0 },
  { nome: 'Laca preta',   cor: '#0c0e13', metal: 0, rug: 0.22, trans: 0, verniz: 1, grao: 0 },
  { nome: 'Metal jateado',cor: '#8d949c', metal: 1, rug: 0.42, trans: 0, verniz: 0, grao: 1 },
  { nome: 'Cerâmica',     cor: '#f1ede6', metal: 0, rug: 0.62, trans: 0, verniz: 0, grao: 0.12 },
];
// =======================

const canvas = document.getElementById('cena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const fundo = new THREE.Color(getComputedStyle(document.body).getPropertyValue('--fundo').trim() || '#b9c6cf');
scene.background = fundo;
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
camera.position.set(0, 0, 9);

// ---- forma: um "a" geométrico de cantos redondos (contorno + furo), extrudado
function contorno(pts, r, path) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const da = new THREE.Vector2(a[0] - p[0], a[1] - p[1]); const db = new THREE.Vector2(b[0] - p[0], b[1] - p[1]);
    const rr = Math.min(r, da.length() * 0.45, db.length() * 0.45);
    da.normalize().multiplyScalar(rr); db.normalize().multiplyScalar(rr);
    const s = [p[0] + da.x, p[1] + da.y], e = [p[0] + db.x, p[1] + db.y];
    if (i === 0) path.moveTo(s[0], s[1]); else path.lineTo(s[0], s[1]);
    path.quadraticCurveTo(p[0], p[1], e[0], e[1]);
  }
  path.closePath();
  return path;
}
const fora = [[-0.15, 1.05], [1.0, 1.05], [1.0, -0.72], [1.28, -1.05], [0.8, -1.05], [0.66, -0.86], [0.2, -1.05], [-0.62, -1.05], [-1.05, -0.35], [-0.78, 0.62]];
const furo = [[-0.62, -0.72], [0.42, -0.72], [0.66, -0.3], [0.66, 0.74], [-0.02, 0.74], [-0.45, 0.42], [-0.74, -0.25]];
const shape = contorno(fora, 0.32, new THREE.Shape());
shape.holes.push(contorno(furo.slice().reverse(), 0.26, new THREE.Path()));
let geo = new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.11, bevelSegments: 8, curveSegments: 18 });
geo.deleteAttribute('uv'); geo.deleteAttribute('normal');
geo = mergeVertices(geo, 1e-4);
geo.computeVertexNormals();
geo = new TessellateModifier(0.06, 9).modify(geo);
geo.deleteAttribute('normal');
geo = mergeVertices(geo, 1e-4);
geo.computeVertexNormals();
geo.center();

// ---- material: MeshPhysical com os parâmetros trocados por fragmento entre "de" e "para"
const U = {
  uProg: { value: 0 }, uTempo: { value: 0 },
  uCorA: { value: new THREE.Color() }, uCorB: { value: new THREE.Color() },
  uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, // metal, rug, trans, verniz
  uGA: { value: 0 }, uGB: { value: 0 },
};
const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.5, roughness: 0.5, transmission: 1, thickness: 1.4, ior: 1.5, attenuationColor: new THREE.Color('#cddff0'), attenuationDistance: 6, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.15, specularIntensity: 1 });
const NOISE = `
vec3 m289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 m289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 perm(vec4 x){return m289(((x*34.)+1.)*x);}vec4 tis(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
i=m289(i);vec4 p=perm(perm(perm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
vec4 norm=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
// frente da troca: atravessa da esquerda-baixo pra direita-cima, torta pelo ruído
float frente(vec3 p){return (p.x*0.55+p.y*0.4+p.z*0.2)*0.36+0.5+snoise(p*1.3)*0.09;}
`;
mat.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', `#include <common>\nuniform float uProg,uTempo;varying vec3 vObj;${NOISE}`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vObj = position;
      float f = frente(position);
      float d = f - (uProg*1.3-0.15);
      float onda = exp(-d*d*90.) ;
      transformed += normal * onda * (0.05 + 0.05*snoise(position*3.0 + uTempo*0.8));`);
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', `#include <common>\nuniform float uProg,uTempo,uGA,uGB;uniform vec3 uCorA,uCorB;uniform vec4 uA,uB;varying vec3 vObj;${NOISE}
      float mixK(){ float f=frente(vObj); return smoothstep(f-0.035, f+0.035, uProg*1.3-0.15); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      float K = mixK();
      vec4 P = mix(uA, uB, K);
      diffuseColor.rgb = mix(uCorA, uCorB, K);`)
    .replace('#include <metalnessmap_fragment>', `float metalnessFactor = P.x;`)
    .replace('#include <roughnessmap_fragment>', `float roughnessFactor = P.y;`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        float g = mix(uGA, uGB, K);
        float fr = frente(vObj); float dd = fr - (uProg*1.3-0.15);
        float h = g*0.0012*snoise(vObj*55.0) + exp(-dd*dd*200.)*0.03*snoise(vObj*7.0+uTempo);
        vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
        vec3 r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1);
        vec3 gr=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
        normal=normalize(abs(det)*normal-gr);
      }`)
    .replace('#include <transmission_fragment>', THREE.ShaderChunk.transmission_fragment.replace('material.transmission = transmission;', 'material.transmission = transmission * P.z;'))
    .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
      material.clearcoat = P.w;`);
};
const peca = new THREE.Mesh(geo, mat);
const grupo = new THREE.Group(); grupo.add(peca); scene.add(grupo);

// sombra macia de contato (textura gerada)
{
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(20,30,40,.38)'); g.addColorStop(1, 'rgba(20,30,40,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  s.rotation.x = -Math.PI / 2; s.position.y = -1.55; scene.add(s);
}

// estúdio de softboxes gerado em código (cromo precisa de luz forte pra refletir; sem arquivo)
{
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentRotation = new THREE.Euler(0.2, 0.6, 0);
}

// ---- rolagem → etapa + progresso da troca (com mola; volta junto quando sobe)
const N = MATERIAS.length;
const rotulos = [...document.querySelectorAll('[data-etapa]')];
let alvo = 0, atual = 0;
function lerRolagem() {
  const max = document.documentElement.scrollHeight - innerHeight;
  alvo = max > 0 ? (scrollY / max) * (N - 1) : 0;
}
addEventListener('scroll', lerRolagem, { passive: true });
let px = 0, py = 0, mx = 0, my = 0;
addEventListener('pointermove', (e) => { px = (e.clientX / innerWidth - 0.5); py = (e.clientY / innerHeight - 0.5); }, { passive: true });

function tamanho() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.position.z = w < 700 ? 12.5 : 9;
  camera.updateProjectionMatrix();
}
addEventListener('resize', tamanho); tamanho(); lerRolagem();

const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const relogio = new THREE.Clock();
let ultimaEtapa = -1;
function quadro() {
  const dt = Math.min(relogio.getDelta(), 0.05), t = relogio.elapsedTime;
  atual += (alvo - atual) * (1 - Math.exp(-dt * 5));
  const i = Math.min(Math.floor(atual), N - 2), k = atual - i;
  const A = MATERIAS[i], B = MATERIAS[i + 1];
  U.uCorA.value.set(A.cor); U.uCorB.value.set(B.cor);
  U.uA.value.set(A.metal, A.rug, A.trans, A.verniz); U.uB.value.set(B.metal, B.rug, B.trans, B.verniz);
  U.uGA.value = A.grao; U.uGB.value = B.grao;
  // a frente só anda no meio do trecho: a peça fica parada mostrando cada matéria
  U.uProg.value = THREE.MathUtils.smoothstep(k, 0.18, 0.82);
  U.uTempo.value = t;
  mx += (px - mx) * 0.06; my += (py - my) * 0.06;
  grupo.rotation.y = (reduz ? 0 : Math.sin(t * 0.35) * 0.22) + mx * 0.7 + Math.sin(atual * 1.7) * 0.55;
  grupo.rotation.x = my * 0.35 + (reduz ? 0 : Math.sin(t * 0.5) * 0.05);
  grupo.position.y = reduz ? 0 : Math.sin(t * 0.8) * 0.05;
  const e = Math.round(atual);
  if (e !== ultimaEtapa) { ultimaEtapa = e; rotulos.forEach((r, j) => r.classList.toggle('on', j % N === e)); document.getElementById('cont').textContent = String(e + 1).padStart(2, '0'); }
  renderer.render(scene, camera);
  requestAnimationFrame(quadro);
}
quadro();
document.documentElement.classList.add('pronto');
