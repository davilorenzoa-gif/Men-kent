import * as THREE from 'three';
import { MIX, ANEL, FRASE, CX, CY } from './logo.js';
// Chapa de MDF que a Router entalha. O entalhe é um mapa de profundidade desenhado num canvas 2D:
// o shader tira dele relevo, sombra dentro do corte e o miolo cru do MDF.
export const L = 5.5, A = 3.7, E = .05;            // 2750 x 1850 mm (1 unidade = 500 mm); espessura exagerada pra ler
const PW = 1024, PH = 689;
const vert = `varying vec2 vU; varying vec3 vV; void main(){ vU=uv; vec4 m=modelViewMatrix*vec4(position,1.); vV=m.xyz; gl_Position=projectionMatrix*m; }`;
const frag = `
uniform sampler2D uH,uMad; uniform vec3 uCor,uMiolo; uniform float uVeio,uVaza,uCamada,uFer; uniform vec2 uPos; uniform mat3 uN; uniform vec3 uLuz; varying vec2 vU; varying vec3 vV;
float h(vec2 u){ return texture2D(uH,u).r; }
float r(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 px=vec2(1./${PW}.,1./${PH}.); float d=h(vU);
  if(uVaza>.5 && d>.55) discard;
  if(uCamada>.5){ gl_FragColor=vec4(uMiolo*(.34+.2*(1.-uCamada*.12)),1.);
    #include <colorspace_fragment>
    return; }
  float a=h(vU+vec2(px.x,0.)),b=h(vU-vec2(px.x,0.)),c=h(vU+vec2(0.,px.y)),e=h(vU-vec2(0.,px.y));
  vec3 n=normalize(vec3((a-b)*2.4,(c-e)*2.4,1.));
  vec3 N=normalize(uN*n), Lz=normalize(uLuz), V=normalize(-vV);
  vec3 lt=normalize(transpose(uN)*Lz);                      // luz no plano da chapa
  float som=1.; for(int i=1;i<9;i++){ float k=float(i); float di=h(vU+lt.xy*vec2(1.,1.486)*k*.0016); som=min(som,1.-smoothstep(.0,.35,(d-di)-k*.075)); }
  vec3 lam=mix(uCor,texture2D(uMad,vU*vec2(1.35,.9)).rgb*vec3(1.12,1.,.84),uVeio);
  float g=r(floor(vU*vec2(${PW}.,${PH}.)*.9)); vec3 mi=uMiolo*(.86+.2*g)*(1.-.22*d);
  float corte=smoothstep(.05,.16,d);
  vec3 cor=mix(lam,mi,corte);
  float dif=max(dot(N,Lz),0.); vec3 H=normalize(Lz+V);
  float sp=pow(max(dot(N,H),0.),mix(46.,8.,corte))*mix(.34,.03,corte);
  float fr=pow(1.-max(dot(N,V),0.),3.)*mix(.22,.0,corte);
  vec2 q=(vU-uPos)*vec2(1.486,1.); float somb=uFer*.5*exp(-dot(q-vec2(.03,-.02),q-vec2(.03,-.02))*170.);
  vec3 o=cor*(.42+.72*dif*mix(.38,1.,som))*(1.-somb)+sp+fr*vec3(.8,.88,1.);
  gl_FragColor=vec4(o,1.);
  #include <colorspace_fragment>
}`;
const lin = c => new THREE.Color(c);
export class Chapa {
  constructor({ cor = '#0a1fb8', madeira = null, vaza = false, miolo = '#c99a62' } = {}) {
    this.cv = Object.assign(document.createElement('canvas'), { width: PW, height: PH }); this.x = this.cv.getContext('2d', { willReadFrequently: false });
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter;
    this.g = new THREE.Group(); this.vaza = vaza; this.pos = new THREE.Vector2(.5, .5); this.fila = []; this.n = 0; this.pronto = true; this.sujo = true;
    const u = c => ({ uH: { value: this.tex }, uMad: { value: madeira }, uCor: { value: lin(cor) }, uMiolo: { value: lin(miolo) }, uVeio: { value: madeira ? 1 : 0 }, uVaza: { value: vaza ? 1 : 0 }, uCamada: { value: c }, uFer: { value: 1 }, uPos: { value: this.pos }, uN: { value: new THREE.Matrix3() }, uLuz: { value: new THREE.Vector3(-.55, .62, .62) } });
    this.mats = []; const geo = new THREE.PlaneGeometry(L, A);
    for (let i = 0; i < (vaza ? 7 : 1); i++) { const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: u(i), side: i ? THREE.DoubleSide : THREE.FrontSide }); this.mats.push(m); const p = new THREE.Mesh(geo, m); p.position.z = -i * E * 1.7 / 6; this.g.add(p); if (!i) this.topo = p; }
    if (!vaza) { const m = new THREE.MeshStandardMaterial({ color: miolo, roughness: .9 }), b = new THREE.Mesh(new THREE.BoxGeometry(L, A, E), m); b.position.z = -E / 2 - .003; b.castShadow = true; this.g.add(b); this.caixa = b; }
    this.limpa();
  }
  limpa() { this.x.setTransform(1, 0, 0, 1, 0, 0); this.x.globalCompositeOperation = 'source-over'; this.x.fillStyle = '#000'; this.x.fillRect(0, 0, PW, PH); this.fila = []; this.n = 0; this.pronto = true; this.sujo = true; }
  // passe: pontos em px do canvas, largura, profundidade 0..1, recorte opcional
  passe(pts, w, d, clip, vel = 1) { let t = 0; const c = [0]; for (let i = 1; i < pts.length; i++) { t += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); c.push(t); } this.fila.push({ pts, c, t, w, d, clip, vel, p: 0 }); this.pronto = false; }
  risca(p, q, w, d, clip) { const x = this.x; x.save(); if (clip) x.clip(clip); x.globalCompositeOperation = 'lighten'; const v = Math.round(d * 255); x.lineCap = x.lineJoin = 'round';
    x.strokeStyle = `rgb(${v * .45 | 0},0,0)`; x.lineWidth = w + 2.4; x.beginPath(); x.moveTo(...p); for (const k of q) x.lineTo(...k); x.stroke(); x.strokeStyle = `rgb(${v},0,0)`; x.lineWidth = w; x.stroke(); x.restore(); this.sujo = true; }
  // anda dt segundos pela fila; devolve true se está cortando
  anda(dt, total) { let resto = dt * total; while (this.fila.length && resto > .001) { const f = this.fila[0], a = f.p, b = Math.min(f.t, a + resto * f.vel); resto -= (b - a) / f.vel;
      const em = s => { let i = 1; while (i < f.c.length - 1 && f.c[i] < s) i++; const k = (s - f.c[i - 1]) / (f.c[i] - f.c[i - 1] || 1); return [f.pts[i - 1][0] + (f.pts[i][0] - f.pts[i - 1][0]) * k, f.pts[i - 1][1] + (f.pts[i][1] - f.pts[i - 1][1]) * k]; };
      const q = []; for (let i = 0; i < f.c.length; i++) if (f.c[i] > a && f.c[i] < b) q.push(f.pts[i]); const fim = em(b); q.push(fim); f.mk ? this.abre(em(a), q, f.mk) : this.risca(em(a), q, f.w, f.d, f.clip); f.p = b; this.pos.set(fim[0] / PW, 1 - fim[1] / PH);
      if (b >= f.t - .01) { f.fim && f.fim(); this.fila.shift(); } }
    if (!this.fila.length) this.pronto = true; return !this.pronto; }
  tudo() { while (this.fila.length) this.anda(1, 1e5); }
  comprimento() { return this.fila.reduce((s, f) => s + f.t / f.vel, 0); }
  atualiza(cam, ferramenta) { if (this.sujo) { this.tex.needsUpdate = true; this.sujo = false; } this.topo.updateWorldMatrix(true, false); const m = new THREE.Matrix4().multiplyMatrices(cam.matrixWorldInverse, this.topo.matrixWorld); for (const k of this.mats) { k.uniforms.uN.value.getNormalMatrix(m); k.uniforms.uFer.value = ferramenta; } }
  // ---------- desenhos ----------
  logo() { const s = 1.44, T = (x, y) => [(x - CX) * s + PW / 2, (y - CY) * s + PH / 2], el = []; for (let i = 0; i <= 90; i++) { const a = -Math.PI / 2 - i / 90 * Math.PI * 2; el.push(T(CX + Math.cos(a) * ANEL.rx, CY + Math.sin(a) * ANEL.ry)); }
    this.passe(el, ANEL.w * s, .85, null, 1.5); const M = new DOMMatrix().translate(PW / 2, PH / 2).scale(s).translate(-CX, -CY);
    const zz = (d, x0, x1, y0, y1, passo, w, v) => { const c = new Path2D(); c.addPath(new Path2D(d), M); const p = []; let i = 0; for (let x = x0; x <= x1 + passo; x += passo, i++) { const a = T(x, y0), b = T(x, y1); p.push(...(i % 2 ? [b, a] : [a, b])); } this.passe(p, w, .85, c, v); };
    zz(MIX[0], 142, 300, 203, 315, 11, 24, 3.4); zz(MIX[1], 334, 371, 203, 315, 11, 24, 3); zz(MIX[2], 392, 540, 203, 315, 11, 24, 3.4); zz(FRASE, 130, 545, 325, 368, 7, 16, 6); }
  desenho(nome, texto) { const p = 78, W = PW - p, H = PH - p; this.passe([[p, p], [W, p], [W, H], [p, H], [p, p]], 3, .3, null, 2);
    if (nome === 'colmeia') { const R = 62, dx = R * 1.5, dy = R * Math.sqrt(3); for (let i = 0, x = p + 74; x < W - 44; i++, x += dx) { const cl = []; for (let y = p + 66 + (i % 2) * dy / 2; y < H - 44; y += dy) cl.push(y); if (i % 2) cl.reverse(); for (const y of cl) this.poligono(x, y, R - 9, 6, 0); } }
    if (nome === 'grade') { const n = 13, m = 8, sx = (W - p - 50) / n, sy = (H - p - 40) / m; for (let j = 0; j < m; j++) for (let k = 0; k < n; k++) { const i = j % 2 ? n - 1 - k : k; this.poligono(p + 25 + sx * (i + .5), p + 20 + sy * (j + .5), 27, 4, Math.PI / 4); } }
    if (nome === 'ondas') for (let j = 0; j < 9; j++) { const q = [], y0 = p + 42 + j * 56; for (let i = 0; i <= 60; i++) { const t = (j % 2 ? 60 - i : i) / 60; q.push([p + 38 + t * (W - p - 76), y0 + Math.sin(t * 9 + j * .55) * 26 * (1 - .5 * Math.abs(t - .5))]); } this.passe(q, 25, 1, null, 1.4); }
    if (nome === 'nome') { const x = this.x, t = (texto || 'SEU NOME').toUpperCase(); let f = 330; const F = () => `900 ${f}px Archivo, sans-serif`; x.font = F(); const l = x.measureText(t).width; f = Math.min(330, f * (W - p - 110) / l); x.font = F(); const larg = x.measureText(t).width, x0 = (PW - larg) / 2, base = PH / 2 + f * .35;
      // letra em máscara: o zigue-zague da Router revela
      const mk = Object.assign(document.createElement('canvas'), { width: PW, height: PH }), c = mk.getContext('2d'); c.font = F(); c.fillStyle = '#f00'; c.fillText(t, x0, base); this.mascara(mk, x0 - 6, x0 + larg + 6, base - f * .74, base + f * .12); } }
  poligono(x, y, r, n, g) { const v = []; for (let i = 0; i <= n; i++) { const a = g + i / n * Math.PI * 2; v.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } this.passe(v, 5, 1, null, 1.6); const F = this.fila[this.fila.length - 1]; F.fim = () => { const c = this.x; c.globalCompositeOperation = 'lighten'; c.fillStyle = '#f00'; c.beginPath(); v.forEach(k => c.lineTo(...k)); c.fill(); c.globalCompositeOperation = 'source-over'; this.sujo = true; this.caiu && this.caiu(x / PW, 1 - y / PH); }; }
  // letra: o zigue-zague da fresa vai abrindo a máscara da palavra
  mascara(mk, x0, x1, y0, y1) { const n = Math.ceil((x1 - x0) / 12), p = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; p.push(...(i % 2 ? [[x, y1], [x, y0]] : [[x, y0], [x, y1]])); } this.passe(p, 14, 1, null, 3.2); this.fila[this.fila.length - 1].mk = mk; }
  abre(a, q, mk) { const X = [a, ...q].map(k => k[0]), c = this.x; c.save(); c.beginPath(); c.rect(Math.min(...X) - 8, 0, Math.max(...X) - Math.min(...X) + 16, PH); c.clip(); c.globalCompositeOperation = 'lighten'; c.drawImage(mk, 0, 0); c.restore(); this.sujo = true; }
}
// Motor da Router: carro vermelho, corpo de alumínio e sapata branca com escova preta, como a máquina dos vídeos deles.
export function router() {
  const g = new THREE.Group(), M = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), alu = M('#cfd4da', .28, .95), aco = M('#e8ebee', .15, 1), verm = new THREE.MeshPhysicalMaterial({ color: '#a30a18', roughness: .38, clearcoat: .45, clearcoatRoughness: .2, envMapIntensity: .6 }), br = M('#f4f4f2', .45, 0), pr = M('#15161a', .95, 0);
  const add = (geo, m, y, x = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }, C = (a, b, h, s = 40) => new THREE.CylinderGeometry(a, b, h, s);
  g.fresa = add(C(.035, .035, .34, 12), aco, .12); add(C(.09, .06, .1, 6), alu, .32); add(C(.11, .11, .07, 6), aco, .4);
  const cerdas = add(C(.36, .39, .17, 90, 1), pr, .2); cerdas.material = pr; add(C(.4, .38, .13), br, .34); add(new THREE.BoxGeometry(.5, .13, .5), br, .34, -.32);
  add(C(.24, .24, .16), alu, .5); add(C(.3, .3, 1.05), alu, 1.1); for (let i = 0; i < 9; i++) add(new THREE.TorusGeometry(.302, .014, 8, 48).rotateX(Math.PI / 2), M('#8f969e', .4, .9), .72 + i * .095); add(C(.2, .29, .14), M('#22252b', .5, .3), 1.69); add(C(.045, .045, .3, 12), pr, 1.86);
  const cx = (w, h, d, x, y, z) => { const s = new THREE.Shape(), r = .07; s.moveTo(-w/2+r, -h/2); s.lineTo(w/2-r, -h/2); s.quadraticCurveTo(w/2, -h/2, w/2, -h/2+r); s.lineTo(w/2, h/2-r); s.quadraticCurveTo(w/2, h/2, w/2-r, h/2); s.lineTo(-w/2+r, h/2); s.quadraticCurveTo(-w/2, h/2, -w/2, h/2-r); s.lineTo(-w/2, -h/2+r); s.quadraticCurveTo(-w/2, -h/2, -w/2+r, -h/2); const q = new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: .02, bevelThickness: .02, bevelSegments: 3, curveSegments: 8 }); add(q, verm, y, x, z); };
  cx(.98, .92, .34, 0, 1.2, -.62); cx(.98, .2, .52, 0, .86, -.42); cx(.98, .2, .52, 0, 1.52, -.42); add(C(.13, .13, .9, 20), M('#b58a56', .8, 0), .82, -.44, .02);
  const t = new THREE.Group(); g.rotation.x = Math.PI / 2; t.add(g); t.fresa = g.fresa; return t;
}
