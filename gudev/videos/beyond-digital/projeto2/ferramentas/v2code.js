// ================================================================= 2.0 · grade da música de referência
const BT = 60 / 136, BR = 4 * BT, D0 = .69;          // 136 bpm, bumbo no 1 e caixa no 2 e no 4, 1º tempo forte em 0,69 s
const Dk = k => D0 + k * BR;                         // início do compasso k
const END = 33.6;                                    // a música acaba em 30,05 s (na pancada); o resto é a assinatura
// mapa por trechos lineares: [[tempo novo, tempo da v1], ...]
function pw(t, pts) {
  if (t <= pts[0][0]) return pts[0][1] + (t - pts[0][0]);
  for (let i = 0; i < pts.length - 1; i++) { const [a, oa] = pts[i], [b, ob] = pts[i + 1]; if (t <= b) return oa + (ob - oa) * (t - a) / (b - a); }
  const [a, oa] = pts[pts.length - 1]; return oa + (t - a);
}
const MAP1 = [[Dk(2), 1.9], [Dk(3), 5.0]];                                          // Möbius
const MAP2 = [[Dk(3), 5.0], [Dk(3) + .64, 6.6], [Dk(4) + .25, 10.0], [Dk(5), 12.5]];  // partículas → camadas → mergulho
const MAP3 = [[Dk(5), 12.5], [11.75, 15.0], [12.72, 16.75], [13.36, 17.4], [14.6, 19.8], [16.25, 21.65], [16.89, 22.3], [19.6, 24.5], [23.19, 27.0], [Dk(13), 27.5]];
EVENTS.maps = { MAP1, MAP2, MAP3, bars: Array.from({ length: 18 }, (_, k) => +Dk(k).toFixed(3)), end: END };

function heroCam() { const fitW = fitDist(LOGO_W / (V ? .8 : .46), LOGO_H / .3), vh = 2 * fitW * Math.tan(THREE.MathUtils.degToRad(15)); return { fitW, vh, yo: V ? -.11 * vh : -.17 * vh }; }

// ---- atmosfera da marca: feixes volumétricos laranja, partículas metálicas, reflexo anamórfico
let beams0 = [], dust0, flare0;
function buildA0() {
  const bm = new THREE.ShaderMaterial({
    uniforms: { uI: { value: 0 }, uC: { value: new THREE.Color(1, .4, .13) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uI;uniform vec3 uC;varying vec2 vUv;void main(){float a=exp(-pow((vUv.x-.5)/.1,2.))*smoothstep(0.,.42,vUv.y)*smoothstep(1.,.55,vUv.y);gl_FragColor=vec4(uC*a*uI,1.);}`
  });
  for (const [x, y, z, rz, w, k] of [[-5.6, 4, -6, -.42, 2.6, 1], [-2.2, 5, -7.5, -.17, 2, .7], [1.7, 5, -7.5, .2, 2.4, .8], [5.3, 4, -6, .45, 2.8, 1], [0, 6, -10, 0, 4.2, .55], [-8.5, 2, -3, -.62, 2, .45], [8.5, 2, -3, .62, 2, .45]]) {
    const b = noDepth(new THREE.Mesh(new THREE.PlaneGeometry(w, 30), bm.clone())); b.position.set(x, y, z); b.rotation.z = rz; b.userData = { rz, k }; S4.add(b); beams0.push(b);
  }
  const r = rnd(55), N = 2600, pos = new Float32Array(N * 3), sz = new Float32Array(N), ph = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = -9 + r() * 18; pos[i * 3 + 1] = -4 + r() * 10; pos[i * 3 + 2] = -8 + r() * 50; sz[i] = .2 + r() * r() * 1.6; ph[i] = r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sz, 1)); g.setAttribute('aP', new THREE.BufferAttribute(ph, 1));
  dust0 = noDepth(new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uPx: { value: H * .03 }, uMap: { value: glowTex }, uT: { value: 0 }, uK: { value: 1 }, uC: { value: new THREE.Color(1, .82, .64) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aS,aP;uniform float uPx,uT,uK;varying float vA;void main(){vec3 p=position;p.y+=sin(uT*.4+aP*6.28)*.15;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float ps=aS*uPx/(-mv.z);gl_PointSize=clamp(ps,1.,40.);
      vA=(.25+.75*pow(.5+.5*sin(uT*2.6+aP*40.),8.))*uK*clamp(2.2/max(ps,1.),.06,1.)*smoothstep(.3,2.5,-mv.z);}`,
    fragmentShader: `uniform sampler2D uMap;uniform vec3 uC;varying float vA;void main(){float a=texture2D(uMap,gl_PointCoord).a;gl_FragColor=vec4(uC*1.7*a*vA,1.);}`
  }))); dust0.frustumCulled = false; S4.add(dust0);
  flare0 = noDepth(new THREE.Mesh(new THREE.PlaneGeometry(10, .22), new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uA;varying vec2 vUv;void main(){float x=abs(vUv.x-.5)*2.,y=abs(vUv.y-.5)*2.;float a=exp(-x*x*5.)*exp(-y*y*14.)+.5*exp(-x*x*60.)*exp(-y*y*3.);gl_FragColor=vec4(mix(vec3(1.,.5,.2),vec3(1.,.93,.85),exp(-x*x*30.))*a*uA*1.3,1.);}`
  }))); flare0.position.set(0, .05, .35); S4.add(flare0);
}
function setAtmos(t) {
  const I = t < Dk(2) ? .03 + .06 * sm(0, .3, t) + .03 * sm(D0, D0 + .4, t) : t < Dk(16) ? .02 + .06 * sm(Dk(15) - .1, Dk(15) + .35, t) : .045;
  beams0.forEach((b, i) => { b.material.uniforms.uI.value = I * b.userData.k; b.rotation.z = b.userData.rz + .05 * Math.sin(t * .6 + i); });
  dust0.material.uniforms.uT.value = t; dust0.material.uniforms.uK.value = t < Dk(2) ? 1 : t < Dk(16) ? .5 : .35;
  flare0.visible = logoU.band.value > .01; flare0.position.x = clamp(logoU.wave.value, -LOGO_W / 2, LOGO_W / 2); flare0.material.uniforms.uA.value = logoU.band.value;
  haze.material.color.setRGB(.012, .006, .003);
}

// ---- ABERTURA (0–4,22 s): escuro, feixes laranja, a câmera chega e a luz revela o logo; depois entra no "_"
function frameA0(t) {
  frameA4(42.49);
  shards.forEach(im => im.visible = false); ring4.visible = false; burst4.visible = false;
  const { fitW, yo } = heroCam();
  const sw = seg(t, D0, D0 + .95, x => x * x * (3 - 2 * x));
  logoU.or.value = 1; logoU.hot.value = 0;
  logoU.wave.value = lerp(-LOGO_W / 2 - .6, LOGO_W / 2 + .6, sw);                 // a varredura pinta o "Dev" de laranja
  logoU.band.value = sm(D0 - .02, D0 + .06, t) * (1 - sm(D0 + .85, D0 + 1.0, t));
  logoU.ign.value = sm(D0 + .88, D0 + .98, t) * (1 + .7 * sm(3.75, 4.2, t));     // o "_" acende; no fim brilha mais e vira a linha de luz
  S4.environmentIntensity = lerp(.07, 1.1, sm(D0 - .05, D0 + .5, t));
  S4.environmentRotation.set(.06 * Math.sin(t * .8), -.9 + t * .3, 0);
  const pA = V3(-.4, .55, fitW * 1.9), pB = V3(-1.2, .2, 1.5), lB = V3(-1.5, .02, 0);
  const H0 = V3(.35, .2 + yo * .2, fitW), lH = V3(0, yo, 0), U = V3(1.8, -.37, 0);
  let pos, look;
  if (t < 1.15) { const e = seg(t, 0, 1.15, eo); pos = pA.clone().lerp(pB, e); look = V3(0, 0, 0).lerp(lB, e); }
  else if (t < Dk(1)) { const e = seg(t, 1.15, Dk(1), eio); pos = pB.clone().lerp(H0, e); look = lB.clone().lerp(lH, e); }
  else if (t < 3.35) { const e = seg(t, Dk(1), 3.35, x => x); pos = H0.clone().add(V3(-.45 * e, .05 * e, -fitW * .04 * e)); look = lH.clone(); }
  else { const e = seg(t, 3.35, Dk(2), x => x * x * x); pos = H0.clone().add(V3(-.45, .05, -fitW * .04)).lerp(V3(U.x, U.y + .02, .42), e); look = lH.clone().lerp(U, Math.min(1, e * 1.6)); }
  camera.position.copy(pos); camera.lookAt(look);
  if (t < 3.6) setDOF(true, pos.distanceTo(V3(look.x, look.y, .02)), t < 1.3 ? .0035 : .0012, .006); else setDOF(false);
  bloom.strength = .55 + .5 * sm(3.85, 4.2, t); bloom.radius = .55; bloom.threshold = lerp(1.05, .85, sm(3.85, 4.2, t));
  grade.uniforms.uFade.value = 1 - sm(0, .22, t);
  setAtmos(t);
}
// ---- Möbius: a linha nasce laranja (vem do "_") e esfria pra branco
function frameA1v2(t) {
  frameA1(pw(t, MAP1));
  const k = sm(Dk(2), Dk(2) + .55, t);
  horizonLine.material.color.setRGB(1, lerp(.42, 1, k), lerp(.16, 1, k)).multiplyScalar(6);
  grade.uniforms.uFade.value = 0;
}
// ---- ASSINATURA (23,63–28,93 s): lascas → logo no compasso 14, onda de luz, "_" acende no 15
function frameA4v2(t) {
  const o = t < Dk(14) ? 27.5 + (t - Dk(13)) * 2.5 / BR : 30.0 + (t - Dk(14));
  frameA4(o);
  const { fitW, yo } = heroCam();
  const wa = Dk(14) + .62, wb = Dk(15) - .04;
  logoU.wave.value = lerp(-LOGO_W / 2 - .5, LOGO_W / 2 + .5, seg(t, wa, wb, x => x * x * (3 - 2 * x)));
  logoU.band.value = sm(wa - .1, wa + .05, t) * (1 - sm(wb - .05, wb + .1, t)); logoU.or.value = t > wa - .12 ? 1 : 0;
  logoU.ign.value = sm(Dk(15) - .03, Dk(15) + .08, t);
  const wide0 = V3(.35, .2, fitW * 1.22), wide1 = V3(.1, .06, fitW), q34 = V3(1.25, .3, fitW * .78), hero = V3(.7, .32 + yo * .2, fitW * .98);
  let pos, look;
  if (t < Dk(14)) { const e = seg(t, Dk(13), Dk(14), x => x); pos = wide0.clone().lerp(wide1, e); look = V3(0, 0, 0); }
  else if (t < Dk(15)) { const e = seg(t, Dk(14), Dk(15), eio); pos = wide1.clone().lerp(q34, e); look = V3(0, yo * .3 * e, 0); }
  else { const e = seg(t, Dk(15), Dk(16), eio); pos = q34.clone().lerp(hero, e); look = V3(0, lerp(yo * .3, yo, e), 0); }
  if (t < Dk(14) && t > Dk(14) - .6) { const k = (t - Dk(14) + .6) / .6; pos.x += Math.sin(t * 61) * .01 * k; pos.y += Math.cos(t * 47) * .008 * k; }
  camera.position.copy(pos); camera.lookAt(look);
  setDOF(true, pos.distanceTo(V3(look.x, look.y, .02)), t < Dk(14) ? .0003 : .0012, t < Dk(14) ? .002 : .006);
  S4.environmentRotation.set(.08 * Math.sin(t * .3), -.45 + (t - Dk(13)) * .07, 0); S4.environmentIntensity = 1.1;
}
// ---- FINAL (28,93 s–fim): o logo sobe, a frase final e a chamada com clique
const cursorOn2 = t => ((t - Dk(16)) % (2 * BT)) < BT;
function frameA5v2(t) {
  frameA4(42.49);
  shards.forEach(im => im.visible = false); ring4.visible = false; burst4.visible = false;
  logoU.hot.value = 0; logoU.band.value = 0; logoU.or.value = 1; logoU.wave.value = 99;
  logoU.ign.value = t < Dk(16) + .9 ? 1 : (cursorOn2(t) ? 1 : .08);
  const { fitW, yo } = heroCam(), hero = V3(.7, .32 + yo * .2, fitW * .98);
  const fF = fitDist(LOGO_W / (V ? .58 : .3), LOGO_H / .3), vhF = 2 * fF * Math.tan(THREE.MathUtils.degToRad(15)), yF = V ? -.2 * vhF : -.28 * vhF;
  const e = seg(t, Dk(16), Dk(16) + .85, eio5), e2 = seg(t, Dk(16) + .85, END, x => x);
  const pos = hero.clone().lerp(V3(0, yF, fF), e); pos.z -= fF * .03 * e2;
  camera.position.copy(pos); camera.lookAt(0, lerp(yo, yF, e), 0);
  S4.environmentRotation.set(.05, -.18 + .14 * Math.sin((t - Dk(16)) * .45), 0); S4.environmentIntensity = 1.0;
  floorMirror.children.forEach(m => m.material.opacity = .16);
  setDOF(false); bloom.strength = .45; bloom.threshold = 1.05;
  grade.uniforms.uFade.value = 0;
}

// ---- destaques (funções reais dos sites apontadas na tela)
const CALLS = [], _pv = V3(0, 0, 0);
function callout(def) {
  const el = document.createElement('div'); el.className = 'co';
  el.innerHTML = '<div class="ring"></div><div class="lin"></div><div class="dot"></div><div class="lab"></div>';
  el.querySelector('.lab').innerHTML = def.txt; ov.appendChild(el);
  def.el = el; def.ring = el.children[0]; def.lin = el.children[1]; def.dot = el.children[2]; def.lab = el.children[3]; CALLS.push(def); return def;
}
function updCallout(d, t) {
  const on = t >= d.t0 && t <= d.t1; d.el.style.display = on ? 'block' : 'none'; if (!on) return;
  const o = d.anchor(); o.updateMatrixWorld(true);
  _pv.copy(d.local || V3(0, 0, .01)).applyMatrix4(o.matrixWorld).project(camera);
  const x = (_pv.x * .5 + .5) * W, y = (-_pv.y * .5 + .5) * H;
  const a = eo5(clamp((t - d.t0) / .3)), b = eo5(clamp((t - d.t0 - .1) / .35)), c = eo5(clamp((t - d.t0 - .2) / .4)), q = sm(d.t1 - .22, d.t1, t);
  const side = d.side ?? (x > W / 2 ? -1 : 1), lw = d.lab.offsetWidth, lh = d.lab.offsetHeight;
  let ex = x + side * 110 * PX, ey = d.ly != null ? d.ly * H : y + (d.dy ?? -130) * PX;
  let lx = side < 0 ? ex - lw : ex; lx = clamp(lx, 36 * PX, W - lw - 36 * PX); ex = side < 0 ? lx + lw : lx;
  const ly = ey - lh / 2;
  d.dot.style.left = x + 'px'; d.dot.style.top = y + 'px'; d.dot.style.transform = `scale(${a})`;
  const rp = clamp((t - d.t0) / .7); d.ring.style.left = x + 'px'; d.ring.style.top = y + 'px'; d.ring.style.transform = `scale(${1 + rp * 3.2})`; d.ring.style.opacity = (1 - rp) * a;
  const len = Math.hypot(ex - x, ey - y), ang = Math.atan2(ey - y, ex - x);
  d.lin.style.left = x + 'px'; d.lin.style.top = y + 'px'; d.lin.style.width = len + 'px'; d.lin.style.transform = `rotate(${ang}rad) scaleX(${b})`;
  d.lab.style.left = lx + 'px'; d.lab.style.top = ly + 'px'; d.lab.style.opacity = c; d.lab.style.transform = `translateY(${(1 - c) * 14}px)`;
  d.el.style.opacity = 1 - q;
}
// ---- chamada final: botão, contato e o clique
let CTA;
const CURSOR_SVG = '<svg viewBox="0 0 32 32"><path d="M6 3 L6 27 L12.2 21 L16.6 30.5 L20.8 28.7 L16.5 19.4 L25 19.4 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
function buildCTA() {
  const el = document.createElement('div'); el.className = 'cta'; el.innerHTML = '<span>Solicite seu projeto</span><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ct = document.createElement('div'); ct.className = 'contato'; ct.innerHTML = 'WhatsApp <span>(11) 96465-0141</span>&nbsp;&nbsp;·&nbsp;&nbsp;@gudev.ofc';
  const rip = document.createElement('div'); rip.className = 'rip';
  const cur = document.createElement('div'); cur.className = 'cur'; cur.innerHTML = CURSOR_SVG;
  ov.append(el, ct, rip, cur); CTA = { el, ct, rip, cur };
}
const CTA_T = 30.03, CLICK_T = 31.15;
function updCTA(t) {
  const on = t >= CTA_T - .01;
  CTA.el.style.display = on ? 'flex' : 'none'; CTA.ct.style.display = on ? 'block' : 'none'; CTA.rip.style.display = on ? 'block' : 'none'; CTA.cur.style.display = on ? 'block' : 'none';
  if (!on) return;
  const y = (V ? .655 : .735) * H, a = clamp((t - CTA_T) / .55), sp = a <= 0 ? 0 : 1 - Math.exp(-7 * a) * Math.cos(10 * a);
  const press = t > CLICK_T ? 1 - .055 * Math.sin(Math.PI * clamp((t - CLICK_T) / .22)) : 1;
  CTA.el.style.top = y + 'px'; CTA.el.style.opacity = clamp(a * 3);
  CTA.el.style.transform = `translate(-50%,-50%) scale(${(.72 + .28 * sp) * press})`;
  CTA.el.style.filter = a < .3 ? `blur(${(1 - a / .3) * 8}px)` : 'none';
  const glow = t > CLICK_T ? Math.exp(-(t - CLICK_T) * 2.2) : 0;
  CTA.el.style.boxShadow = `0 0 0 1px rgba(255,255,255,.12) inset,0 18px 60px rgba(240,97,45,${.35 + .5 * glow}),0 0 ${40 + 80 * glow}px rgba(255,120,60,${.25 + .5 * glow})`;
  const c = eo5(clamp((t - CTA_T - .32) / .5)); CTA.ct.style.top = (y + (V ? 112 : 92) * PX) + 'px'; CTA.ct.style.opacity = c * .9; CTA.ct.style.transform = `translateY(${(1 - c) * 16}px)`;
  // cursor: entra, vai até o botão e clica
  const m = seg(t, CLICK_T - .62, CLICK_T - .04, eio), cx0 = W * .86, cy0 = H * (V ? .86 : .93), cx1 = W / 2 + 70 * PX, cy1 = y + 12 * PX;
  const cvis = clamp((t - (CLICK_T - .7)) / .15);
  CTA.cur.style.left = lerp(cx0, cx1, m) + 'px'; CTA.cur.style.top = lerp(cy0, cy1, m) + 'px'; CTA.cur.style.opacity = cvis * (1 - sm(CLICK_T + 1.1, CLICK_T + 1.5, t));
  CTA.cur.style.transform = `scale(${t > CLICK_T ? 1 - .14 * Math.sin(Math.PI * clamp((t - CLICK_T) / .2)) : 1})`;
  const r = clamp((t - CLICK_T) / .65), R0 = 300 * PX * eo(r);
  CTA.rip.style.left = (cx1 - R0) + 'px'; CTA.rip.style.top = (cy1 - R0) + 'px'; CTA.rip.style.width = CTA.rip.style.height = 2 * R0 + 'px'; CTA.rip.style.opacity = t > CLICK_T ? (1 - r) * .9 : 0;
}
