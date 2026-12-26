import * as T from 'three';
import { RUIDO, RELEVO } from './glsl.js';
import CONTORNO from './contorno.js';           // raio por ângulo tirado da silhueta da textura

export const ESP = .3;                            // meia espessura
const NC = CONTORNO.length;
export const raio = a => { a = ((a / (Math.PI * 2)) % 1 + 1) % 1 * NC; const i = Math.floor(a), f = a - i; return CONTORNO[i % NC] * (1 - f) + CONTORNO[(i + 1) % NC] * f; };
const onda = (x, y, s = 0) => .5 * Math.sin(x * 2.1 + 1.3 + s) * Math.cos(y * 2.7 + .4) + .3 * Math.sin(x * 4.7 + y * 3.1 + s * 2) + .2 * Math.sin(y * 8.3 - x * 5.9 + s);
// meia altura da peça em (x,y): borda arredondada + ondulação da carne
export function altura(x, y, lado) {
  const r = Math.hypot(x, y), R = raio(Math.atan2(y, x)), d = Math.max(0, R - r), k = Math.min(1, d / .34);
  return ESP * Math.pow(1 - Math.pow(1 - k, 2.6), 1 / 2.6) * (1 + .13 * onda(x, y, lado * 3)) ;
}
export function geoCarne() {
  const A = 180, B = 34, P = [], I = [], N0 = [];
  for (const L of [1, -1]) for (let j = 0; j <= B; j++) for (let i = 0; i < A; i++) {
    const a = i / A * Math.PI * 2, R = raio(a), q = j / B, fi = q * Math.PI / 2;         // q=0 borda, 1 centro
    const d = q < .55 ? .34 * (1 - Math.cos(q / .55 * Math.PI / 2)) : .34 + (R - .34) * (q - .55) / .45, r = R - d;
    const x = Math.cos(a) * r, y = Math.sin(a) * r; P.push(x, y, L * altura(x, y, L));
  }
  const n1 = (B + 1) * A;
  for (let l = 0; l < 2; l++) for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) {
    const a = l * n1 + j * A + i, b = l * n1 + j * A + (i + 1) % A, c = a + A, d = b + A; l ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c);
  }
  // cola as duas metades na borda
  const g = new T.BufferGeometry(); for (let k = 0; k < I.length; k++) if (I[k] >= n1 && I[k] < n1 + A) I[k] -= n1;
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export const uC = { tCrua: { value: null }, uCozi: { value: 0 }, uMarca: { value: new T.Vector2(0, 0) }, uBrasa: { value: 0 }, uEsc: { value: .28 }, uPonto: { value: .3 } };

export function matCarne(clip) {
  const m = new T.MeshPhysicalMaterial({ roughness: .5, clearcoat: .34, clearcoatRoughness: .30, envMapIntensity: 1 });
  m.userData.clip = { value: clip || new T.Vector2(-9, 9) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uC, { uClip: m.userData.clip });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vON;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO,vON;uniform sampler2D tCrua;uniform float uCozi,uBrasa,uEsc;uniform vec2 uMarca,uClip;float gH,gR,gCar;${RUIDO}${RELEVO}`)
      .replace('#include <map_fragment>', `
      if(vO.x<uClip.x||vO.x>uClip.y)discard;
      vec3 n0=normalize(vON);float lado=smoothstep(.72,.25,abs(n0.z));
      vec2 uv=vO.xy*uEsc+.5;
      vec3 topo=texture2D(tCrua,uv).rgb;
      // lateral: a cor da borda escorre pela espessura, com fibra
      float fz=vn(vec3(atan(vO.y,vO.x)*26.,vO.z*7.,2.));vec2 pr=vO.xy*(.955-.05*fz-.03*abs(vO.z)/.3)*uEsc+.5;
      vec3 lat=texture2D(tCrua,pr).rgb*(.82+.3*vn(vec3(atan(vO.y,vO.x)*60.,vO.z*16.,5.)));
      vec3 cru=mix(topo,lat,lado);
      float lum=dot(cru,vec3(.3,.5,.2)),gord=smoothstep(.36,.66,cru.g/max(cru.r,.02));
      cru=mix(cru*vec3(1.08,.8,.8),cru*vec3(1.05,.98,.9),gord);
      float n1=fbm(vO*6.),n2=vn(vO*34.),n3=vn(vO*80.);
      vec3 dour=mix(vec3(.46,.17,.055),vec3(.19,.055,.016),smoothstep(.3,.68,n1+.22*(n2-.5)))*(.62+1.5*lum);
      vec3 dgor=mix(vec3(.62,.33,.105),vec3(.30,.11,.025),smoothstep(.35,.7,n1));
      vec3 coz=mix(dour,dgor,gord*.8);
      float k=clamp(uCozi*1.5-.5*n1-.15*(1.-lado)*gord,0.,1.);
      vec3 cinza=mix(vec3(.36,.19,.14),vec3(.62,.44,.32),gord);         // passa pelo rosado-acinzentado antes de dourar
      vec3 c=mix(cru,cinza*(.6+lum),smoothstep(0.,.4,k)*.8);c=mix(c,coz,smoothstep(.25,.95,k));
      // marcas da grelha: barras inclinadas, uma face de cada vez
      float face=n0.z>0.?uMarca.x:uMarca.y;float b=(vO.x*.94+vO.y*.34)/.27+.13*(vn(vO*3.)-.5);
      float barra=smoothstep(.31,.19,abs(fract(b)-.5)+.10*(n2-.5)+.06*(n3-.5));
      float marca=barra*face*(1.-smoothstep(.1,.75,lado))*smoothstep(.05,.3,n1+.25*face);
      gCar=marca;c=mix(c,vec3(.020,.009,.005)*(1.+2.*n3),marca*.93);
      c=mix(c,vec3(.03,.012,.006),smoothstep(.62,.8,n1+.1*n3)*k*.55);     // crosta tostada
      diffuseColor.rgb=c;
      gH=.007*lum*(1.-.3*k)+.008*n1+(.0016+.008*k)*n2+(.0004+.0034*k)*n3-.022*marca+.02*lado*vn(vec3(atan(vO.y,vO.x)*40.,vO.z*9.,1.));
      gR=mix(mix(.40,.30,gord),.50-.22*smoothstep(.45,.7,n2),k)+.25*marca;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gR,.16,1.);')
      .replace('#include <normal_fragment_maps>', 'normal=relevo(normal,gH*1.0);')
      .replace('#include <clearcoat_normal_fragment_maps>', 'clearcoatNormal=relevo(clearcoatNormal,gH*.3);')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=diffuseColor.rgb*vec3(.10,.03,.03)*(1.-uCozi);
      totalEmissiveRadiance+=vec3(1.6,.16,.01)*uBrasa*gCar*smoothstep(.45,.75,vn(vO*22.));`);
  };
  m.customProgramCacheKey = () => 'carne'; return m;
}

// Miolo: tampa do corte em x = c, com a cor pela profundidade (dist. até a crosta) e pelo ponto
export function geoMiolo(c, dir) {
  const W = 72, H = 18, P = [], D = [], I = []; let y0 = 0, y1 = 0;
  for (let y = 0; y < 2; y += .004) if (Math.hypot(c, y) < raio(Math.atan2(y, c))) y1 = y; else break;
  for (let y = 0; y > -2; y -= .004) if (Math.hypot(c, y) < raio(Math.atan2(y, c))) y0 = y; else break;
  for (let i = 0; i <= W; i++) { const u = .5 - .5 * Math.cos(i / W * Math.PI), y = y0 + (y1 - y0) * u, zt = altura(c, y, 1), zb = -altura(c, y, -1);
    for (let j = 0; j <= H; j++) { const z = zb + (zt - zb) * j / H; P.push(c, y, z); D.push(Math.min(zt - z, z - zb, (y - y0) * .8, (y1 - y) * .8)); } }
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { const a = i * (H + 1) + j, b = a + H + 1; dir > 0 ? I.push(a, b, a + 1, b, b + 1, a + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aD', new T.Float32BufferAttribute(D, 1)); g.setIndex(I);
  g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 ? 0 : dir), 3)); return g;
}
export function matMiolo() {
  const m = new T.MeshPhysicalMaterial({ roughness: .5, clearcoat: .4, clearcoatRoughness: .35, side: T.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uC);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aD;varying float vD;varying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vD=aD;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO;varying float vD;uniform float uPonto;float gH;${RUIDO}${RELEVO}
      vec3 pt(float t){vec3 c=mix(vec3(.42,.022,.018),vec3(.62,.075,.055),smoothstep(0.,.3,t));c=mix(c,vec3(.68,.19,.14),smoothstep(.25,.55,t));c=mix(c,vec3(.55,.27,.17),smoothstep(.5,.78,t));return mix(c,vec3(.30,.155,.085),smoothstep(.75,1.05,t));}`)
      .replace('#include <map_fragment>', `
      vec3 q=vec3(vO.x*3.,vO.y*3.+.7*vO.z,vO.z*3.);
      float w=fbm(q*1.6),fib=vn(vec3(q.y*5.+w*3.,q.z*26.+w*5.,q.x)),gr=vn(q*30.);
      float d=vD/.3+.10*(w-.5);
      float larg=mix(.38,1.15,uPonto);float t=mix(1.,uPonto*.97,smoothstep(0.,larg,d));t+=.07*(fib-.5);
      vec3 c=pt(t)*(.84+.26*fib+.05*gr);
      // marmoreio
      float mr=smoothstep(.035,.0,abs(fbm(vec3(q.y*1.5,q.z*2.2,3.)+w*.6)-.47))*smoothstep(.12,.3,d);c=mix(c,vec3(.80,.50,.36),mr*.26);
      c=mix(vec3(.045,.018,.008),c,smoothstep(.015,.075,vD+.018*(gr-.5)));
      diffuseColor.rgb=c;gH=.007*fib+.0012*gr+.006*w;`)
      .replace('#include <normal_fragment_maps>', 'normal=relevo(normal,gH);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(.14,.05,.04);');
  };
  return m;
}
