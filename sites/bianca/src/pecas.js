import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import letras from './letras.json';
export const AMARELO = '#ffc61a', COBALTO = '#1b3fe0', CREME = '#fff6df', TINTA = '#10163a';
const de64 = (s, Tp) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Tp(u.buffer); };
export const plastico = (cor, o = {}) => new T.MeshPhysicalMaterial({ color: cor, roughness: .34, clearcoat: .7, clearcoatRoughness: .16, ...o });

// Estúdio desenhado em código: sala clara com três caixas de luz (serve de reflexo pro plástico e pro ouro)
export function estudio(renderer) {
  const s = new T.Scene(), sala = new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=p.y*.5+.5;gl_FragColor=vec4(mix(vec3(.30,.27,.24),vec3(.80,.83,.90),smoothstep(.1,.95,h)),1.);}' })); s.add(sala);
  const luz = (w, h, x, y, z, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  luz(9, 6, -7, 9, 8, 6.5); luz(3, 10, 12, 3, 5, 5); luz(12, 2.4, 0, 6, -13, 5); luz(5, 5, 3, 14, 0, 3);
  const g = new T.PMREMGenerator(renderer), rt = g.fromScene(s, .02); g.dispose(); return rt.texture;
}
export function letra(ch, alt, mat) {
  const L = letras[ch], sp = new T.ShapePath();
  for (const c of L.c) { if (c[0] === 'M') sp.moveTo(c[1], c[2]); else if (c[0] === 'L') sp.lineTo(c[1], c[2]); else if (c[0] === 'Q') sp.quadraticCurveTo(...c.slice(1)); else if (c[0] === 'C') sp.bezierCurveTo(...c.slice(1)); }
  const g = new T.ExtrudeGeometry(sp.toShapes(false), { depth: .16, bevelEnabled: true, bevelThickness: .055, bevelSize: .026, bevelOffset: -.012, bevelSegments: 6, curveSegments: 10 }); g.center(); const k = alt / L.h; g.scale(k, k, k);
  const m = new T.Mesh(g, mat); m.userData.w = L.w * k; return m;
}
const OLHO = new T.SphereGeometry(1, 20, 14), PRETO = plastico('#0b0b12', { roughness: .12, clearcoat: 1 }), BRANCO = new T.MeshBasicMaterial({ color: '#fff' });
const vinil = plastico('#ffffff', { vertexColors: true }), ouro = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .2, metalness: .82, clearcoat: .5 }), geos = {};
export const sombraMat = new T.MeshPhysicalMaterial({ color: '#122a9c', roughness: .7 }); // quem ainda não saiu da máquina
export function boneco(id) {
  const d = window.BONECOS[id];
  if (!geos[id]) {
    const g = geos[id] = new T.BufferGeometry(), p = de64(d.p, Int16Array), n = de64(d.n, Int8Array), c = de64(d.c, Uint8Array), P = new Float32Array(p.length), C = new Float32Array(c.length);
    for (let i = 0; i < p.length; i++) P[i] = p[i] / 32767 * 2; for (let i = 0; i < c.length; i++) C[i] = (c[i] / 255) ** 2;
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3, true)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(de64(d.i, Uint16Array), 1));
  }
  const G = new T.Group(), corpo = new T.Group(), m = new T.Mesh(geos[id], id === 'trofeu' ? ouro : vinil); m.castShadow = m.receiveShadow = true; corpo.add(m); G.add(corpo);
  const olhos = [], extra = [];
  for (const [t, x, y, z, r] of d.m) {
    if (t === 'olho') { const o = new T.Group(); o.position.set(x, y, z); const b = new T.Mesh(OLHO, PRETO); b.scale.setScalar(r); const h = new T.Mesh(OLHO, BRANCO); h.scale.setScalar(r * .3); o.add(b, h); o.userData = { r, h }; corpo.add(o); olhos.push(o); }
    else { const v = new T.Mesh(new T.SphereGeometry(r, 32, 14, 0, 6.2832, 0, Math.PI / 2), vidro('#d9f6ff', .12)); v.position.set(x, y, z); v.renderOrder = 6; corpo.add(v); extra.push(v); }
  }
  G.userData = { id, corpo, malha: m, mat: m.material, olhos, extra, pisca: 1 + Math.random() * 4 };
  return G;
}
export function aceso(G, sim) { const u = G.userData; u.malha.material = sim ? u.mat : sombraMat; u.olhos.forEach(o => o.visible = sim); u.extra.forEach(o => o.visible = sim); }
// o brilho do olho anda pro lado do dedo e de vez em quando pisca
export function olha(G, mx, my, t) {
  const u = G.userData; if (t > u.pisca) { u.pisca = t + 1.8 + Math.random() * 4.5; u.fecha = t; } const f = u.fecha ? Math.min(1, Math.abs((t - u.fecha) / .07 - 1)) : 1;
  for (const o of u.olhos) { const r = o.userData.r, h = o.userData.h, x = -.22 + mx * .42, y = .4 + my * .32; h.position.set(x * r, y * r, Math.sqrt(Math.max(.1, 1 - x * x - y * y)) * r * .92); o.scale.y = Math.max(.08, f); }
}
export function vidro(cor = '#ffffff', base = .05, lado = T.FrontSide) {
  return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: lado, uniforms: { cor: { value: new T.Color(cor) }, base: { value: base }, op: { value: 1 } },
    vertexShader: 'varying vec3 n,v,w;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);w=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 n,v,w;uniform vec3 cor;uniform float base,op;
float cx(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
void main(){vec3 N=normalize(n);float f=pow(1.-abs(dot(N,normalize(v))),2.6);vec2 q=N.xy;q=mat2(.94,-.34,.34,.94)*(q-vec2(-.5,.52));
float j=1.-smoothstep(-.012,.02,cx(q,vec2(.13,.17))-.03);j*=smoothstep(.0,.02,abs(q.x-.02))*step(.2,N.z);vec2 r=N.xy-vec2(.62,-.45);float j2=(1.-smoothstep(.0,.08,abs(length(N.xy)-.86)-.02))*smoothstep(.2,.9,dot(normalize(N.xy),normalize(vec2(.8,-.6))));
float a=base+f*.62+j*.62+j2*.28;gl_FragColor=vec4(cor,clamp(a,0.,.95)*op);
#include <colorspace_fragment>
}` });
}
const SEMI = new T.SphereGeometry(1, 28, 12, 0, 6.2832, 0, Math.PI / 2 + .02), BAIXO = SEMI.clone().rotateX(Math.PI), ANEL = new T.TorusGeometry(1, .035, 8, 40).rotateX(Math.PI / 2), ROLO = new T.CylinderGeometry(.17, .17, .72, 14).rotateZ(1.2), matC = {}, creme = plastico(CREME);
const GROSSA = new T.MeshPhysicalMaterial({ color: '#ffffff', side: T.BackSide, roughness: .6 });
export function capsula(cor, papel = true) {
  const G = new T.Group(), m = matC[cor] || (matC[cor] = [plastico(cor, { side: T.DoubleSide }), vidro(cor === '#2b1c78' || cor === COBALTO ? '#b9c6ff' : cor, .2)]);
  const cima = new T.Group(), baixo = new T.Group(); baixo.add(new T.Mesh(BAIXO, m[0]), new T.Mesh(ANEL, m[0])); const c = new T.Mesh(SEMI, m[1]); c.renderOrder = 3; cima.add(c); G.add(baixo, cima);
  let rolo = null; if (papel) { rolo = new T.Mesh(ROLO, creme); G.add(rolo); } G.userData = { cima, baixo, rolo }; return G;
}
function placa(w, h, px, des) { const c = document.createElement('canvas'); c.width = w * px; c.height = h * px; const x = c.getContext('2d'); des(x, c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
export function etiqueta(txt, w = 1.5, h = .3, fundo = CREME, cor = COBALTO) { return placa(w, h, 256, (x, W, H) => { x.fillStyle = fundo; x.fillRect(0, 0, W, H); x.fillStyle = cor; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = H * .78; x.font = `${f}px Bagel`; while (x.measureText(txt).width > W * .92) x.font = `${f *= .94}px Bagel`; x.fillText(txt, W / 2, H * .54); }); }

export function maquina(nome) {
  const G = new T.Group(), az = plastico(COBALTO), cr = plastico(CREME), cromo = new T.MeshStandardMaterial({ color: '#e9edf5', metalness: 1, roughness: .16 }), ink = new T.MeshStandardMaterial({ color: '#0b1138', roughness: .8 });
  const add = (g, m, x = 0, y = 0, z = 0, pai = G) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
  // casca do corpo sem tampa: a câmera desce por dentro
  const s = new T.Shape(), R = .5, W = 1.4, D = 1.12; s.moveTo(-W + R, -D); s.lineTo(W - R, -D); s.quadraticCurveTo(W, -D, W, -D + R); s.lineTo(W, D - R); s.quadraticCurveTo(W, D, W - R, D); s.lineTo(-W + R, D); s.quadraticCurveTo(-W, D, -W, D - R); s.lineTo(-W, -D + R); s.quadraticCurveTo(-W, -D, -W + R, -D);
  const furo = new T.Path(); furo.absarc(0, 0, .78, 0, Math.PI * 2, true); s.holes.push(furo);
  const cg = new T.ExtrudeGeometry(s, { depth: 2.12, bevelEnabled: true, bevelThickness: .12, bevelSize: .1, bevelSegments: 6, curveSegments: 20 }); cg.rotateX(-Math.PI / 2); add(cg, az, 0, .34, 0);
  for (const [x, z] of [[-1, .8], [1, .8], [-1, -.8], [1, -.8]]) add(new T.CylinderGeometry(.2, .15, .24, 20), cr, x, .12, z);
  add(new T.LatheGeometry([[.8, 0], [1.16, 0], [1.2, .06], [1.14, .2], [1.02, .28], [.8, .28], [.8, 0]].map(p => new T.Vector2(...p)), 56), cr, 0, 2.55, 0);
  // frente
  const f = 1.25; add(new RoundedBoxGeometry(2.3, 2.02, .1, 5, .05), cr, 0, 1.4, f);
  const faixa = new T.Mesh(new T.PlaneGeometry(2.02, .4), new T.MeshStandardMaterial({ map: etiqueta(nome, 2.02, .4), roughness: .5 })); faixa.position.set(0, 2.12, f + .056); G.add(faixa);
  const knob = new T.Group(); knob.position.set(0, 1.36, f + .06); G.add(knob);
  const base = new T.CylinderGeometry(.54, .56, .1, 56).rotateX(Math.PI / 2); add(base, cromo, 0, 0, .03, knob);
  const gira = new T.Group(); gira.position.z = .1; knob.add(gira); add(new T.CylinderGeometry(.45, .47, .14, 56).rotateX(Math.PI / 2), az, 0, 0, .03, gira); add(new RoundedBoxGeometry(.92, .22, .24, 5, .09), cr, 0, 0, .16, gira); add(new T.SphereGeometry(.055, 16, 10), plastico(AMARELO), .33, 0, .285, gira);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; add(new T.SphereGeometry(.026, 8, 6), ink, Math.cos(a) * .5, Math.sin(a) * .5, .085, knob); }
  add(new RoundedBoxGeometry(1.04, .5, .1, 4, .05), az, 0, .62, f + .02); add(new RoundedBoxGeometry(.84, .36, .06, 4, .03), ink, 0, .61, f + .055);
  add(new RoundedBoxGeometry(1.12, .1, .42, 4, .045), cr, 0, .35, f + .2);
  // globo
  const GY = 3.98, GR = 1.45, corte = 2.42; const gg = new T.SphereGeometry(GR, 56, 36, 0, 6.2832, .36, corte - .36); const tras = new T.Mesh(gg, vidro('#ffffff', .1, T.BackSide)), frente = new T.Mesh(gg, vidro('#ffffff', .035)); tras.renderOrder = 1; frente.renderOrder = 8; tras.position.y = frente.position.y = GY; G.add(tras, frente);
  const tampa = new T.Group(); tampa.position.set(0, GY + 1.33, 0); G.add(tampa); add(new T.LatheGeometry([[0, .36], [.28, .32], [.5, .19], [.6, .04], [.6, -.04], [.52, -.07], [0, -.07]].reverse().map(p => new T.Vector2(...p)), 48), az, 0, 0, 0, tampa); add(new T.SphereGeometry(.13, 24, 16), plastico(CREME), 0, .44, 0, tampa);
  tampa.traverse(o => o.castShadow = false);
  return { G, gira, knob, tampa, frente, tras, GY, GR, boca: new T.Vector3(0, .62, f + .3) };
}
