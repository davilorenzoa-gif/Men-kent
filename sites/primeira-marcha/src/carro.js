import { Group, Box3, Vector3, Vector4, Matrix4, Color, MeshPhysicalMaterial, Mesh, Points, BufferGeometry, BufferAttribute, ShaderMaterial, AdditiveBlending, CylinderGeometry, SphereGeometry, DoubleSide, MeshBasicMaterial } from 'three';
import { LIB, FIM } from './glsl.js';
// Fusca: "Beetle/Fusca (Version 1)" de soujagah, CC BY 4.0, alterado (pintura, rodas, faróis).
const FX = .565, FY = .735, FZ = 1.735;
export function carro(g, U) {
  const c = g.scene, cx = new Box3().setFromObject(c, true), t = cx.getSize(new Vector3()), m = cx.getCenter(new Vector3());
  c.position.sub(new Vector3(m.x, cx.min.y, m.z)); const capo = new Box3().setFromObject(c.getObjectByName('Beetle_Fusca_Version_1_Part17'), true).getCenter(new Vector3());
  const piv = new Group(); piv.add(c); piv.rotation.y = capo.z > 0 ? Math.PI : 0; piv.scale.setScalar(4.1 / Math.max(t.x, t.z));
  const raiz = new Group(), corpo = new Group(); corpo.add(piv); raiz.add(corpo); raiz.updateMatrixWorld(true);
  const E = { uTinta: { value: new Color('#f1e6cf') }, uInv: { value: new Matrix4() }, uRoda: { value: [0, 1, 2, 3].map(() => new Vector4()) }, uGiro: { value: 0 }, uVel: { value: 0 }, uLuzes: { value: 1 }, uFreio: { value: .25 } };
  // acha as rodas pelos pontos que tocam o chão
  const v = new Vector3(), G = {};
  c.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.y > .03) continue; const k = (v.x > 0 ? 0 : 1) + (v.z > 0 ? 0 : 2); const q = G[k] || (G[k] = { n: 0, z: 0, a: 9, b: -9 }); q.n++; q.z += v.z; q.a = Math.min(q.a, v.x); q.b = Math.max(q.b, v.x); } });
  for (const k in G) { const q = G[k]; E.uRoda.value[k].set((q.a + q.b) / 2, .315, q.z / q.n, Math.max(.09, (q.b - q.a) / 2 + .03)); }
  const cache = new Map(), vidros = [];
  c.traverse(o => {
    if (!o.isMesh) return; const a = o.material;
    // o modelo mistura roda e vidro no mesmo material transparente: desenha em 2 passes (opaco com profundidade, depois vidro)
    for (const passe of a.transparent ? ['opaco', 'vidro'] : ['normal']) { const ck = a.uuid + passe;
    if (!cache.has(ck)) {
      const principal = /Material01/.test(a.name);
      const n = new MeshPhysicalMaterial({ map: a.map, normalMap: a.normalMap, color: a.color, metalness: a.metalness, roughness: passe === 'vidro' ? .06 : a.roughness, transparent: passe === 'vidro', opacity: a.opacity, depthWrite: passe !== 'vidro', side: a.side, alphaTest: a.alphaTest, clearcoat: 1, clearcoatRoughness: .05 });
      if (a.normalScale) n.normalScale.copy(a.normalScale);
      n.customProgramCacheKey = () => 'fusca' + principal + passe;
      n.onBeforeCompile = s => {
        Object.assign(s.uniforms, U, E);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uInv;varying vec3 vCar,vW9;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW9=(modelMatrix*vec4(transformed,1.)).xyz;vCar=(uInv*vec4(vW9,1.)).xyz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + LIB + `uniform vec3 uTinta;uniform vec4 uRoda[4];uniform float uGiro,uVel,uLuzes,uFreio;varying vec3 vCar,vW9;
vec3 hsv9(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-10)),d/(q.x+1e-10),q.x);}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
${passe === 'opaco' ? 'if(diffuseColor.a<.88)discard;diffuseColor.a=1.;' : passe === 'vidro' ? 'if(diffuseColor.a>=.88)discard;' : ''}
float pM=0.,pR=0.,pP=0.,pC=0.;{vec3 l=diffuseColor.rgb;vec3 h=hsv9(pow(max(l,vec3(0.)),vec3(1./2.2)));float lu=dot(l,vec3(.2126,.7152,.0722));
float te=smoothstep(.22,.36,h.y)*smoothstep(.43,.47,h.x)*(1.-smoothstep(.56,.6,h.x))*(1.-smoothstep(.82,.9,h.z));float rf=.257;
${principal ? 'float ci=(1.-smoothstep(.06,.12,h.y))*smoothstep(.55,.62,h.z)*(1.-smoothstep(.86,.92,h.z));if(ci>te){te=ci;rf=.52;}' : ''}
${passe==='opaco'?'pC=(1.-smoothstep(.10,.2,h.y))*smoothstep(.62,.74,h.z);':''}
pM=te;diffuseColor.rgb=mix(l,uTinta*clamp(lu/rf,.55,1.25),pM);}
for(int i=0;i<4;i++){vec4 R=uRoda[i];vec2 q=vec2(vCar.z-R.z,vCar.y-R.y);float d=length(q);if(abs(vCar.x-R.x)<R.w&&d<R.y*1.05){pR=1.;float r=d/R.y;pP=smoothstep(.66,.69,r);
  float an=atan(q.y,q.x)+uGiro;float bor=1.-clamp(uVel/9.,0.,.85);float fu=smoothstep(.1,.5,cos(an*8.))*smoothstep(.40,.43,r)*smoothstep(.58,.55,r);
  float cal=1.-smoothstep(.34,.36,r);vec3 aco=mix(vec3(.50,.47,.40),vec3(.82),cal);aco*=1.-fu*.92*mix(.35,1.,bor);aco*=1.-.7*smoothstep(.03,.0,abs(r-.37));
  diffuseColor.rgb=mix(aco,vec3(.016)*(1.+.5*step(.93,r)),pP);if(pP>.5&&r>.70&&r<.84)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.53,.48),smoothstep(.70,.715,r)*smoothstep(.84,.825,r));}}
pM*=1.-pR;pC*=1.-pR;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.71,.69),pC);`)
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.0,pM);metalnessFactor=mix(metalnessFactor,mix(.7,0.,pP),pR);metalnessFactor=mix(metalnessFactor,.96,pC);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.36,pM);roughnessFactor=mix(roughnessFactor,mix(.28,.9,pP),pR);roughnessFactor=mix(roughnessFactor,.16,pC);')
        .replace('#include <opaque_fragment>', `{
vec2 b=vec2(abs(vCar.x)-.60,vCar.y-.60);float lt=smoothstep(.13,.05,length(b*vec2(1.3,.8)))*step(vCar.z,-1.45);outgoingLight+=vec3(1.,.04,.015)*lt*uFreio*uLuzes*2.2;
float baixo=smoothstep(.0,.55,vCar.y);outgoingLight*=mix(.35,1.,baixo);}
outgoingLight=ar(outgoingLight,vW9);outgoingLight=max(mix(vec3(dot(outgoingLight,vec3(.2126,.7152,.0722))),outgoingLight,1.35),0.);
#include <opaque_fragment>`);
      };
      cache.set(ck, n);
    }
    if (passe === 'vidro') vidros.push([o, cache.get(ck)]); else { o.material = cache.get(ck); o.frustumCulled = false; } }
  });
  vidros.forEach(([o, m]) => { const k = new Mesh(o.geometry, m); k.frustumCulled = false; k.renderOrder = 6; o.add(k); });
  // ótica do farol: refletor claro atrás da lente do modelo (que é vazada)
  const gL = new SphereGeometry(.15, 24, 10, 0, 6.2832, 0, .72); gL.translate(0, -.15, 0); gL.rotateX(Math.PI / 2);
  const mL = new MeshPhysicalMaterial({ color: 0xdfe6ea, metalness: .25, roughness: .22, clearcoat: 1, clearcoatRoughness: .03, emissive: 0xffe2b0 }); mL.customProgramCacheKey = () => 'lente';
  mL.onBeforeCompile = s => { Object.assign(s.uniforms, U, E); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL,vW9;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vW9=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + LIB + 'uniform float uLuzes;varying vec3 vL,vW9;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(normal+vec3(sin(vL.x*260.)*.22,0.,0.));').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.62+.38*smoothstep(-.2,.9,sin(vL.x*260.));').replace('#include <opaque_fragment>', 'outgoingLight+=vec3(1.,.84,.58)*uLuzes*(1.2+5.*exp(-dot(vL.xy,vL.xy)*420.));outgoingLight=ar(outgoingLight,vW9);\n#include <opaque_fragment>'); };
  mL.emissiveIntensity = 0; [-1, 1].forEach(l => { const k = new Mesh(gL, mL); k.position.set(FX * l, FY, FZ); k.rotation.x = -.3; k.frustumCulled = false; corpo.add(k); });
  // brilho dos faróis e das lanternas + feixe na neblina
  const gp = new BufferGeometry(); gp.setAttribute('position', new BufferAttribute(new Float32Array([FX, FY, FZ + .04, -FX, FY, FZ + .04, .6, .6, -1.72, -.6, .6, -1.72]), 3)); gp.setAttribute('aN', new BufferAttribute(new Float32Array([1, 1, -1, -1]), 1));
  const br = new Points(gp, new ShaderMaterial({ uniforms: { ...U, ...E }, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader: LIB + `attribute float aN;uniform float uPx,uLuzes;varying vec3 vK;void main(){vec4 w=modelMatrix*vec4(position,1.);vec3 f=normalize((modelMatrix*vec4(0.,0.,aN,0.)).xyz);vec3 v=uCam-w.xyz;float L=length(v);float k=max(dot(f,v/L),0.);
  float od=uNuv.z>0.?coluna(w.xyz,uNuv.x):0.;vK=(aN>0.?vec3(1.,.80,.50)*(.10+pow(k,3.)*1.0+pow(k,40.)*1.5):vec3(1.,.06,.02)*.34*pow(k,1.5))*uLuzes*exp(-od*.6);w.xyz+=v/L*.25;gl_Position=projectionMatrix*viewMatrix*w;gl_PointSize=max(uPx*(aN>0.?1.15:.5)*(1.+1.5*(1.-exp(-od)))/L,uPx*.006);}`,
    fragmentShader: `varying vec3 vK;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;float k=1.-r;gl_FragColor=vec4(vK*(pow(k,3.)*.7+pow(k,12.)*2.),1.);${FIM}}` }));
  br.frustumCulled = false; corpo.add(br);
  const cone = new CylinderGeometry(.09, 2.6, 15, 28, 1, true); cone.translate(0, -7.5, 0); cone.rotateX(-Math.PI / 2 - .035);
  const mc = new ShaderMaterial({ uniforms: { ...U, ...E }, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, vertexShader: `varying vec3 vP,vW,vN;void main(){vP=position;vN=normalize((modelMatrix*vec4(normal,0.)).xyz);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: LIB + `uniform float uLuzes;varying vec3 vP,vW,vN;void main(){float z=vP.z/15.;float e=pow(abs(dot(normalize(vN),normalize(uCam-vW))),2.2);float n=texture2D(tRuido,vW.xz*.05+vW.y*.06+uT*.004).g;float d=uNuv.z/(1.+exp(-(uNuv.x-vW.y)/uNuv.y))*34.+.10;
  gl_FragColor=vec4(vec3(1.,.82,.55)*uLuzes*min(d,1.1)*e*pow(1.-z,2.2)*(.4+n)*.022,1.);${FIM}}` });
  const cones = [-1, 1].map(l => { const k = new Mesh(cone, mc); k.position.set(.565 * l, FY, FZ); k.frustumCulled = false; corpo.add(k); return k; });
  raiz.corpo = corpo; raiz.modelo = piv; raiz.U = E; raiz.extras = [br, ...cones]; raiz.preto = new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide });
  return raiz;
}
