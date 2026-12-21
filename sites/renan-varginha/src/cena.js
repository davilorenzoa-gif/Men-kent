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

const RUIDO = `
float h3(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.3+n3(p*4.3+3.)*.15;}`;

function tecido(nome) {
  const [a, b, f] = TEC[nome];
  const m = new T.MeshPhysicalMaterial({ color: '#fff', roughness: .46, clearcoat: .55, clearcoatRoughness: .3, envMapIntensity: .75 });
  const u = m.userData.u = { uA: { value: new T.Color(a) }, uB: { value: new T.Color(b) }, uF: { value: f }, uP: { value: 0 }, uPorc: { value: new T.Color('#d5e0df') }, uLuz: { value: 0 }, uMol: { value: 0 }, uAcende: { value: new T.Color('#ff7a4a') } };
  if (innerWidth >= 820) m.defines = { ...m.defines, FINO: 1 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=(modelMatrix*vec4(position,1.)).xyz*0.+position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform vec3 uA,uB,uPorc,uAcende;uniform float uF,uP,uLuz,uMol;' + RUIDO)
      .replace('#include <color_fragment>', `float r1=fb(vO*uF);float veia=smoothstep(.46,.5,n3(vO*uF*.55+r1*1.4))*smoothstep(.55,.5,n3(vO*uF*.55+r1*1.4));
        vec3 tec=mix(uA,uB,smoothstep(.25,.75,r1));tec=mix(tec,uA*.62,veia*.35);
        diffuseColor.rgb=mix(tec,uPorc,uP);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        
#ifdef FINO
{float e=.012;vec3 q=vO*uF*1.7;float c=fb(q);vec3 g=vec3(fb(q+vec3(e*9.,0,0))-c,fb(q+vec3(0,e*9.,0))-c,fb(q+vec3(0,0,e*9.))-c)/(e*9.);
        normal=normalize(normal-normalize(vec3(viewMatrix*vec4(g,0.))+1e-5)*length(g)*mix(.09,.03,uP));}
#endif
`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.6);
        outgoingLight+=mix(uB*.55,vec3(.75,.9,.9)*.35,uP)*fr*(1.-uMol*.75);outgoingLight+=uAcende*uLuz*(.18+fr*.9);
        #include <opaque_fragment>`);
  };
  return m;
}

export function criar(canvas, aviso = {}) {
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.setClearColor(0, 0);
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .05, 60); cam.position.z = 12;
  const pm = new T.PMREMGenerator(R); cena.environment = pm.fromScene(new RoomEnvironment(), .04).texture; cena.environmentIntensity = .62;
  const chave = new T.DirectionalLight('#fff4ea', 2.5); chave.position.set(-3, 5, 7); cena.add(chave);
  const contra = new T.DirectionalLight('#ffdccb', .7); contra.position.set(5, 1, -4); cena.add(contra);
  const farol = new T.SpotLight('#fff3e6', 0, 9, .95, .75, 1.25); cena.add(farol, farol.target);
  const rig = new T.Group(), giro = new T.Group(), corpo3 = new T.Group(); rig.add(giro); giro.add(corpo3); cena.add(rig);

  const M = {}, base = {}; let pronto = false, larg = 1, alt = 1, cel = false;
  // casca do corpo: só a borda aparece
  const casca = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, c: { value: new T.Color('#1c6e68') } },
    vertexShader: 'varying vec3 n,v;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;y=position.y;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec3 n,v;varying float y;uniform float k;uniform vec3 c;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2);float b=smoothstep(-3.0,-1.9,y)*smoothstep(4.9,3.2,y);gl_FragColor=vec4(c,f*.62*k*b);}' });
  // parede do abdome vista por dentro
  const parede = new T.Mesh(new T.SphereGeometry(1, 72, 48), (() => { const m = tecido('duodeno'); m.side = T.BackSide; m.userData.u.uA.value.set('#a5554a'); m.userData.u.uB.value.set('#cf8474'); m.userData.u.uF.value = 5; m.roughness = .5; return m; })());
  parede.scale.set(2.5, 3.5, 2.05); parede.position.set(0, -.45, .15); parede.visible = false;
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
      if (nome === 'corpo') m.renderOrder = 5; corpo3.add(m); });
    corpo3.add(parede, pinca); pronto = true; mede(); aviso.pronto && aviso.pronto();
  }, e => aviso.erro && aviso.erro(e));

  const cFig = V(-.1, .62, .05), dirSeg = {
    seg1: V(.1, -.2, -1.0), seg2: V(.95, .5, -.1), seg3: V(.95, -.45, .45), seg4: V(.12, .1, .75), seg5: V(-.45, -.55, .7), seg6: V(-.75, -.75, -.2), seg7: V(-.95, -.1, -.85), seg8: V(-.55, .85, .35), seg9: V(-.3, .75, -.8) };
  const vem = { esofago: V(0, 3.5, 0), estomago: V(3.4, 1, 1), baco: V(4, .4, -1), pancreas: V(3, -1.4, 1.5), ducto: V(3, -1.4, 1.5), duodeno: V(-3.4, -1, 1), delgado: V(1, -4, 1.5), colon: V(-2, -4.5, 0), apendice: V(-2, -4.5, 0) };
  const ordem = ['vesicula', 'vias', 'estomago', 'duodeno', 'pancreas', 'ducto', 'esofago', 'baco', 'delgado', 'colon', 'apendice'];

  const E = { heroi: 1, abre: 0, junta: 0, casca: 0, foco: null, dentro: false, cx: .5, cy: .5, rc: .42, px: 0, py: 0, s: 1, piv: V(0, 0, 0), rx: 0, ry: 0 };
  const S = { puxado: null, sobre: null, dx: 0, dy: 0, vx: 0, vy: 0, porc: {}, luz: {}, tira: {}, alvoS: V(), yaw: 0, pit: 0, yT: 0, pT: 0, fundo: 0, fT: 0, garra: 0, garraT: 0 };
  let sujo = true, dprMax = Math.min(devicePixelRatio || 1, 1.75), lento = 0;
  function mede() { larg = canvas.clientWidth || innerWidth; alt = canvas.clientHeight || innerHeight; cel = larg < 820; R.setPixelRatio(cel ? Math.min(dprMax, 1.6) : dprMax); R.setSize(larg, alt, false); cam.aspect = larg / alt; cam.updateProjectionMatrix(); sujo = true; }
  const altV = 2 * 12 * Math.tan(14 * Math.PI / 180);

  const ray = new T.Raycaster(), P = V(), q = V(), q2 = V(), cimaY = V(0, 1, 0);
  function toca(x, y, lista) { ray.setFromCamera({ x: x / larg * 2 - 1, y: -(y / alt * 2 - 1) }, cam); const h = ray.intersectObjects((lista || Object.keys(M).filter(n => n !== 'corpo')).map(n => M[n]).filter(m => m && m.visible), false)[0]; return h ? { peca: h.object.name, orgao: donoDe[h.object.name], ponto: h.point } : null; }

  let t0 = 0, tR = 0, noAlvo = null;
  function quadro(t) {
    const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; if (!pronto) return;
    const k = 1 - Math.exp(-dt * 9), k2 = 1 - Math.exp(-dt * 5); let mexe = false;
    const segue = (o, c, alvo, f) => { const a = o[c] ?? 0, d = alvo - a; if (Math.abs(d) > .0008) { o[c] = a + d * f; mexe = true; } else o[c] = alvo; return o[c]; };
    // inércia do dedo
    if (Math.abs(S.vx) + Math.abs(S.vy) > .0004) { S.dx += S.vx; S.dy += S.vy; S.vx *= .93; S.vy *= .9; mexe = true; }
    S.dy = lim(S.dy, -.9, .9);
    const cor = E.foco; // conjunto de órgãos em cor (null = todos)
    for (const n in M) { if (n === 'corpo') continue; const g = donoDe[n], u = M[n].material.userData.u;
      u.uP.value = segue(S.porc, n, !E.dentro && cor && !cor.includes(g) ? 1 : 0, k2); u.uMol.value = E.dentro ? 1 : 0;
      u.uLuz.value = segue(S.luz, n, S.sobre === n || S.sobre === g || S.puxado === n ? .55 : 0, k); M[n].material.clearcoat = E.dentro ? 1 : .55; M[n].material.roughness = E.dentro ? .36 : .46; }
    if (E.dentro) {
      rig.position.set(0, 0, 0); rig.scale.setScalar(1); giro.rotation.set(0, 0, 0); corpo3.position.set(0, 0, 0);
      for (const n in M) { M[n].visible = n !== 'corpo'; M[n].position.set(0, 0, 0); M[n].scale.setScalar(1); }
      parede.visible = pinca.visible = true; chave.intensity = 0; contra.intensity = 0; cena.environmentIntensity = .1; farol.intensity = 5.2; cena.fog = nevoa; R.setClearColor('#1a0605', 1);
      segue(S, 'yaw', S.yT, k2); segue(S, 'pit', S.pT, k2); segue(S, 'fundo', S.fT, k2); segue(S, 'garra', S.garraT, k);
      const resp = calmo ? 0 : Math.sin(t / 900) * .012;
      const dir = V(Math.sin(S.yaw) * Math.cos(S.pit), Math.sin(S.pit), -Math.cos(S.yaw) * Math.cos(S.pit));
      cam.fov = 2 * Math.atan(Math.tan(.56) / (2 * E.rc)) * 180 / Math.PI; cam.near = .02; cam.setViewOffset(larg, alt, (.5 - E.cx) * larg, (.5 - E.cy) * alt, larg, alt); cam.position.set(.1, -1.0 + resp, 1.78).addScaledVector(dir, .05 + S.fundo * .75); cam.up.set(Math.sin(S.yaw) * .12, 1, 0); cam.lookAt(q.copy(cam.position).add(dir)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      farol.position.copy(cam.position).addScaledVector(cam.up, .06); farol.target.position.copy(q); 
      if (t - tR > 90) { tR = t; ray.set(cam.position, dir); const h = ray.intersectObjects(Object.keys(M).filter(n => n !== 'corpo').map(n => M[n]), false)[0]; const o = h ? donoDe[h.object.name] : null; if (h) S.alvoS.copy(h.point); else S.alvoS.copy(cam.position).addScaledVector(dir, 1.6); if (o !== noAlvo) { noAlvo = o; aviso.mira && aviso.mira(o); } }
      const porta = P.set(1.35, -1.15, 1.75); q2.copy(S.alvoS).sub(porta).normalize(); S.ponta = S.ponta || S.alvoS.clone(); q.copy(S.alvoS).addScaledVector(q2, -.2 + .1 * S.garra); S.ponta.lerp(q, k2 * .8);
      pinca.position.copy(S.ponta); q2.copy(porta).sub(S.ponta).normalize(); pinca.quaternion.setFromUnitVectors(cimaY, q2);
      garras.forEach(g => g.rotation.z = g.userData.s * mix(.34, .06, S.garra)); mexe = true;
    } else {
      if (cam.fov !== 28) { cam.clearViewOffset(); cam.fov = 28; cam.near = .05; cam.position.set(0, 0, 12); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); }
      parede.visible = pinca.visible = false; chave.intensity = 2.5; contra.intensity = .7; cena.environmentIntensity = .62; farol.intensity = 0; cena.fog = null; R.setClearColor(0, 0);
      const osc = calmo ? 0 : Math.sin(t / 2600) * .09 * E.heroi + Math.sin(t / 3400) * .05; if (!calmo) mexe = true;
      rig.position.set(E.px * altV * cam.aspect / 2, E.py * altV / 2, 0); rig.scale.setScalar(E.s); giro.rotation.set(E.rx + S.dy, E.ry + S.dx + osc, 0); corpo3.position.copy(E.piv).multiplyScalar(-1);
      for (const n of SEG) { const m = M[n]; if (!m) continue; segue(S.tira, n, S.puxado === n ? 1 : 0, k); m.position.copy(dirSeg[n]).multiplyScalar(E.abre * .62 + S.tira[n] * .5); m.visible = true; }
      ordem.forEach((n, i) => { const m = M[n]; if (!m) return; const dentroF = n === 'vesicula' || n === 'vias', l = dentroF ? 1 : sv(i * .06 - .12, i * .06 + .4, E.junta); m.visible = l > .002;
        if (dentroF) { m.position.set(0, 0, 0); m.scale.setScalar(1); } else { m.position.copy(vem[n]).multiplyScalar((1 - l) * 1.15); m.scale.setScalar(1); } });
      casca.uniforms.k.value = E.casca; if (M.corpo) M.corpo.visible = E.casca > .01;
    }
    if (!mexe && !sujo) return; sujo = false;
    const a = performance.now(); R.render(cena, cam); const g = performance.now() - a;
    if (dt > .03) lento++; else lento = Math.max(0, lento - .5); if (lento > 40 && dprMax > 1) { dprMax = Math.max(1, dprMax - .25); lento = 0; mede(); }
  }
  const nevoa = new T.Fog('#1a0605', 1.6, 5.2);
  return {
    E, S, quadro, mede, toca, get pronto() { return pronto; },
    // onde está cada órgão na tela (px do canvas)
    lugar(nome) { const l = GRUPO[nome] || [nome]; P.set(0, 0, 0); let c = 0; for (const n of l) if (M[n]) { P.add(q.copy(base[n]).add(M[n].position)); c++; } P.multiplyScalar(1 / c); corpo3.localToWorld(P); P.project(cam); return { x: (P.x + 1) / 2 * larg, y: (1 - P.y) / 2 * alt }; },
    ponto(x, y, z) { P.set(x, y, z); corpo3.localToWorld(P); P.project(cam); return { x: (P.x + 1) / 2 * larg, y: (1 - P.y) / 2 * alt }; },
    direcao(nome) { const l = GRUPO[nome]; P.set(0, 0, 0); l.forEach(n => P.add(base[n])); P.multiplyScalar(1 / l.length); P.sub(cam.position); return { yaw: Math.atan2(P.x, -P.z), pit: Math.atan2(P.y, Math.hypot(P.x, P.z)) }; },
    limpa() { R.clear(); }, suja() { sujo = true; }, info: () => R.info.render,
  };
}
if (typeof window !== 'undefined') window.CenaRenan = { criar, GRUPO };
