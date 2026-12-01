// ================================================================= 3.0 · trilha original a 120 bpm (compasso = 2 s)
const BT = .5, BR = 2, LIGHT = 1.0;                  // a luz acende no logo em 1,0 s
const Dk = k => k * BR;
const END = 34.0;
function pw(t, pts) {
  if (t <= pts[0][0]) return pts[0][1] + (t - pts[0][0]);
  for (let i = 0; i < pts.length - 1; i++) { const [a, oa] = pts[i], [b, ob] = pts[i + 1]; if (t <= b) return oa + (ob - oa) * (t - a) / (b - a); }
  const [a, oa] = pts[pts.length - 1]; return oa + (t - a);
}
// trechos da v1 reaproveitados: camadas (4–8 s) e projetos (8–19,8 s); chicotes centrados em 12 e 16 s
const MAP2 = [[4.0, 7.0], [5.6, 10.0], [8.0, 12.5]];
const MAP3 = [[8.0, 12.5], [10.4, 15.0], [11.68, 16.75], [12.32, 17.4], [13.6, 19.8], [15.68, 21.65], [16.32, 22.3], [19.8, 24.45]];
const T3 = { shatter: 3.2, layers: 4.0, projects: 8.0, hall: 20.0, logo: 26.0, ign: 27.0, glide: 29.4 };
EVENTS.maps = { MAP2, MAP3, T3, end: END };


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

function heroCam3() { const fitW = fitDist(LOGO_W / (V ? .8 : .46), LOGO_H / .3, 30), vh = 2 * fitW * Math.tan(THREE.MathUtils.degToRad(15)); return { fitW, vh, yo: V ? -.11 * vh : -.17 * vh }; }
function setAtmos3(t) {
  const I = t < T3.layers ? .03 + .06 * sm(0, .35, t) + .03 * sm(LIGHT, LIGHT + .4, t) : t < T3.logo ? .022 : .03 + .05 * sm(T3.ign - .1, T3.ign + .4, t);
  beams0.forEach((b, i) => { b.material.uniforms.uI.value = I * b.userData.k; b.rotation.z = b.userData.rz + .05 * Math.sin(t * .6 + i); });
  dust0.material.uniforms.uT.value = t; dust0.material.uniforms.uK.value = t < T3.layers ? 1 : .45;
  flare0.visible = logoU.band.value > .01; flare0.position.x = clamp(logoU.wave.value, -LOGO_W / 2, LOGO_W / 2); flare0.material.uniforms.uA.value = logoU.band.value;
  haze.material.color.setRGB(.012, .006, .003);
}
const offShards = () => { shards.forEach(im => im.visible = false); ring4.visible = false; burst4.visible = false; };

// ---- ABERTURA (0–4 s): escuro → um risco de luz laranja cruza a tela e encontra o logo → a luz varre o metal → o logo se parte em lascas
function frameOpen3(t) {
  if (t >= T3.shatter) return frameShatter3(t);
  frameA4(42.49); offShards(); hall.visible = false;
  const { fitW, yo } = heroCam3();
  const sw = seg(t, LIGHT, LIGHT + .95, x => x * x * (3 - 2 * x));
  logoU.or.value = 1; logoU.hot.value = 0;
  logoU.wave.value = lerp(-LOGO_W / 2 - .6, LOGO_W / 2 + .6, sw);
  logoU.band.value = sm(LIGHT - .02, LIGHT + .06, t) * (1 - sm(LIGHT + .85, LIGHT + 1.0, t));
  logoU.ign.value = sm(LIGHT + .88, LIGHT + .98, t);
  S4.environmentIntensity = lerp(.06, 1.1, sm(LIGHT - .05, LIGHT + .5, t));
  S4.environmentRotation.set(.06 * Math.sin(t * .8), -.9 + t * .3, 0);
  const pA = V3(-.4, .5, fitW * 1.7), pB = V3(-1.2, .2, 1.5), lB = V3(-1.5, .02, 0), H0 = V3(.35, .2 + yo * .2, fitW), lH = V3(0, yo, 0);
  let pos, look;
  if (t < 1.4) { const e = seg(t, 0, 1.4, eo); pos = pA.clone().lerp(pB, e); look = V3(0, 0, 0).lerp(lB, e); }
  else { const e = seg(t, 1.4, 2.7, eio); pos = pB.clone().lerp(H0, e); look = lB.clone().lerp(lH, e); pos.x -= .3 * seg(t, 2.7, T3.shatter, x => x); }
  camera.position.copy(pos); camera.lookAt(look);
  setDOF(true, pos.distanceTo(V3(look.x, look.y, .02)), t < 1.5 ? .0035 : .0012, .006);
  bloom.strength = .55; bloom.radius = .55; bloom.threshold = 1.05;
  grade.uniforms.uFade.value = 1 - sm(0, .2, t);
  setAtmos3(t);
  if (t < LIGHT) { const e = seg(t, .12, LIGHT, x => x * x * (3 - 2 * x)); flare0.visible = true; flare0.position.set(lerp(-11, -LOGO_W / 2 - .6, e), .05, .35); flare0.material.uniforms.uA.value = .75 * sm(.12, .4, t); }
}
function frameShatter3(t) {
  const u = clamp((t - T3.shatter) / (T3.layers - T3.shatter));
  frameA4(30.0 - .001 - 1.7 * eo(u));                // o tempo da montagem ao contrário: as lascas saem do logo
  shards[0].material.roughness = .3;
  ring4.visible = false; burst4.visible = false; hall.visible = false;
  logoU.or.value = 1; logoU.wave.value = 99; logoU.ign.value = 1; logoU.band.value = 0; logoU.hot.value = 0;
  const { fitW, yo } = heroCam3(), H0 = V3(.05, .2 + yo * .2, fitW);
  const pos = H0.clone().lerp(V3(0, 0, 3.0), ei(u)); camera.position.copy(pos); camera.lookAt(0, yo * (1 - u), 0);
  setDOF(false);
  S4.environmentIntensity = .8; S4.environmentRotation.set(.06, -.9 + t * .3, 0);
  bloom.strength = .45; bloom.threshold = 1.35; grade.uniforms.uFade.value = 0;
  setAtmos3(t);
}

// ---- PROJETOS: luz própria de cada marca (Katraka quente, Andrade aço frio + amarelo, Péçaí roxo e verde)
function beamMat(c) {
  return new THREE.ShaderMaterial({
    uniforms: { uI: { value: .045 }, uC: { value: new THREE.Vector3(...c) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uI;uniform vec3 uC;varying vec2 vUv;void main(){float a=exp(-pow((vUv.x-.5)/.16,2.))*smoothstep(0.,.35,vUv.y)*smoothstep(1.,.55,vUv.y);gl_FragColor=vec4(uC*a*uI,1.);}`
  });
}
function buildProjLights() {
  const L = (c, I, d, x, y, z) => { const l = new THREE.PointLight(c, I, d, 2); l.position.set(x, y, z); S3.add(l); };
  L(0xff7a30, 5, 6, -2.3, .5, 1.3); L(0xffb070, 3, 6, 1.6, -1.2, 1.4);
  L(0x86b6ff, 11, 7, 10.2, 2.0, .8); L(0xffcf4a, 3.5, 6, 6.2, -1.0, 1.0);
  L(0xa35cff, 11, 6, 14.2, 1.2, 1.6); L(0x3ddc6a, 6.5, 6, 17.9, -1.1, 1.4);
  [[1, .5, .2], [1, .5, .2], [.62, .74, 1], [.62, .74, 1], [.66, .32, 1], [.24, .86, .42]].forEach((c, i) => { if (beams[i]) beams[i].material = beamMat(c); });
}

// ---- O MOMENTO WOW: salão escuro, telas dos 3 sites flutuando, uma luz laranja corre no chão até o logo
let hall, hallU, comet, cometLight, cometBar, HP = [];
const HALL_Z0 = 60;
const PANELS = [['katraka', 0, false, -3.3, 2.5, 54, .38], ['andrade', 0, true, 3.6, 3.0, 47, -.32], ['pecai', 0, false, -3.2, 2.5, 40, .36], ['katraka', 150, false, 3.3, 2.4, 33, -.36], ['andrade', 120, true, -3.7, 3.0, 26, .3]];
async function buildHall() {
  hall = new THREE.Group(); S4.add(hall); const FY = -.56;
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0d0d0e, metalness: .85, roughness: .32 });
  const lineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(1.25) });
  for (let z = 8; z <= 64; z += 6.5) for (const sd of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(.5, 14, .5), pillarMat); p.position.set(sd * 6.4, FY + 7, z); hall.add(p);
    const l = new THREE.Mesh(new THREE.BoxGeometry(.028, 14, .028), lineMat); l.position.set(sd * 6.14, FY + 7, z + .26); hall.add(l);
  }
  for (const x of [-2.6, 2.6]) { const c = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, 62), lineMat); c.position.set(x, 9.6, 35); hall.add(c); }
  hallU = { comet: { value: 60 }, amp: { value: 0 } };
  const fl = noDepth(new THREE.Mesh(new THREE.PlaneGeometry(14, 74), new THREE.ShaderMaterial({
    uniforms: hallU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float comet,amp;varying vec3 vW;void main(){float x=abs(vW.x);float dz=vW.z-comet;
      float path=exp(-x*x/.008)*(.12+1.6*exp(-dz*dz/3.)+.55*exp(-max(dz,0.)/7.)*step(0.,dz));
      float glow=exp(-x*x/.8)*(.5*exp(-dz*dz/6.));
      float pil=exp(-pow((x-6.14)/.1,2.))*.12;
      vec3 c=vec3(1.,.42,.13)*(path+glow*.35)*amp+vec3(1.)*pil*amp+vec3(.55,.57,.62)*.006*exp(-x*x/40.);
      gl_FragColor=vec4(c,1.);}`
  }))); fl.rotation.x = -Math.PI / 2; fl.position.set(0, FY + .003, 35); hall.add(fl);
  comet = noDepth(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(1, .5, .2).multiplyScalar(2.6), blending: THREE.AdditiveBlending, depthWrite: false }))); comet.scale.set(.6, .24, 1); hall.add(comet);
  cometBar = noDepth(new THREE.Mesh(new THREE.BoxGeometry(.05, .03, 2.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .55, .25).multiplyScalar(7) }))); hall.add(cometBar);
  cometLight = new THREE.PointLight(0xff7a30, 14, 14, 2); hall.add(cometLight);
  for (const [site, f, desk, x, y, z, r] of PANELS) {
    const w = desk ? 5.6 : 2.3, h = desk ? 3.5 : 4.98, g = new THREE.Group(); hall.add(g);
    const tex = screenTex(); await setScreen(tex, site, f);
    g.add(new THREE.Mesh(slab(w + .1, h + .1, desk ? .1 : .2, .06, .01), M.titanium));
    const sMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); sMat.color.setScalar(.88);
    const s = new THREE.Mesh(rrGeo(w, h, desk ? .06 : .16), sMat); s.position.z = .032; g.add(s);
    const gl = new THREE.Mesh(rrGeo(w + .06, h + .06, desk ? .08 : .18), M.glass); gl.position.z = .036; g.add(gl);
    const mm = new THREE.Mesh(rrGeo(w, h, desk ? .06 : .16), new THREE.ShaderMaterial({
      uniforms: { map: { value: tex } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide,
      vertexShader: `varying vec2 vUv;varying float vY;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `uniform sampler2D map;varying vec2 vUv;varying float vY;void main(){vec3 c=texture2D(map,vUv).rgb;float a=.17*smoothstep(-6.,-.65,vY);gl_FragColor=vec4(c*a,a);}`
    })); hall.add(mm);
    HP.push({ g, mm, x, y, z, r, h });
  }
}
function hallCamZ(t, fitW) { const u = clamp((t - T3.hall) / (T3.logo - T3.hall)); return lerp(HALL_Z0, fitW, .3 * u + .7 * eio(u)); }
function layoutHall(t, fitW) {
  const FY = -.56;
  HP.forEach((p, i) => {
    let ti = T3.hall; for (let s = T3.hall; s < T3.logo; s += .02) if (hallCamZ(s, fitW) > p.z + 9) ti = s;      // quando a câmera chega perto
    const k = seg(t, ti - .55, ti + .45, eio);
    const x = lerp(p.x * .22, p.x, k), y = p.y + .09 * Math.sin(t * .9 + i * 1.7), ry = lerp(0, p.r, k);
    p.g.position.set(x, y, p.z - .8 * k); p.g.rotation.set(.03 * Math.sin(t * .7 + i), ry, 0);
    p.mm.position.set(x, 2 * FY - y, p.z - .8 * k); p.mm.rotation.set(0, ry, 0); p.mm.scale.set(1, -1, 1);
  });
}
function frameHall3(t) {
  frameA4(42.49); offShards(); hall.visible = true;
  const { fitW, yo } = heroCam3(), u = clamp((t - T3.hall) / (T3.logo - T3.hall));
  logoU.or.value = 0; logoU.wave.value = -9; logoU.band.value = 0; logoU.ign.value = 0; logoU.hot.value = 0;
  layoutHall(t, fitW);
  const cz = lerp(52, .4, Math.pow(u, 1.15));
  hallU.comet.value = cz; hallU.amp.value = sm(T3.hall, T3.hall + .4, t);
  comet.position.set(0, -.5, cz); cometBar.position.set(0, -.54, cz + 1.0); cometLight.position.set(0, .5, cz + .6); cometLight.intensity = 14 * hallU.amp.value * (1 - .75 * sm(.82, 1, u));
  const z = hallCamZ(t, fitW), heroY = .2 + yo * .2, lu = sm(.72, 1, u);
  camera.fov = lerp(44, 30, sm(.7, 1, u));
  camera.position.set(.35 * Math.sin(u * 3.2) * (1 - lu), lerp(1.7, heroY, sm(.55, 1, u)), z);
  camera.lookAt(lerp(.25 * Math.sin(u * 3.2 + .6), 0, lu), lerp(1.3, yo, lu), lerp(z - 20, 0, lu));
  S4.environmentIntensity = lerp(.45, .8, sm(.8, 1, u)); S4.environmentRotation.set(.05, -.4 + u * .5, 0);
  setDOF(true, lerp(14, z, lu), .0011, .006);
  bloom.strength = .6; bloom.radius = .55; bloom.threshold = 1.0; grade.uniforms.uFade.value = 0;
  setAtmos3(t);
}
// ---- FINAL: a luz chega no logo, "DIGITAL EXPERIENCES", a frase, o botão e o clique
const cursorOn3 = t => ((t - T3.glide) % 1.0) < .5;
function frameFinal3(t) {
  frameA4(42.49); offShards(); hall.visible = true;
  const { fitW, yo } = heroCam3(), heroY = .2 + yo * .2;
  layoutHall(t, fitW); hallU.comet.value = .4; hallU.amp.value = 1 - sm(T3.logo, T3.logo + .6, t);
  comet.visible = cometBar.visible = t < T3.logo + .15; cometLight.intensity = 3.5 * hallU.amp.value;
  const wa = T3.logo, wb = T3.logo + .95;
  logoU.or.value = 1; logoU.hot.value = 0;
  logoU.wave.value = lerp(-LOGO_W / 2 - .5, LOGO_W / 2 + .5, seg(t, wa, wb, x => x * x * (3 - 2 * x)));
  logoU.band.value = sm(wa - .05, wa + .05, t) * (1 - sm(wb - .05, wb + .1, t));
  logoU.ign.value = t < T3.glide + .9 ? sm(T3.ign - .03, T3.ign + .08, t) : (cursorOn3(t) ? 1 : .08);
  const fF = fitDist(LOGO_W / (V ? .58 : .3), LOGO_H / .3, 30), vhF = 2 * fF * Math.tan(THREE.MathUtils.degToRad(15)), yF = V ? -.2 * vhF : -.28 * vhF;
  const e1 = seg(t, T3.logo, T3.glide, x => x), e = seg(t, T3.glide, T3.glide + .85, eio5), e2 = seg(t, T3.glide + .85, END, x => x);
  const hero = V3(.45 * e1, heroY, fitW * (1 - .05 * e1));
  const pos = hero.clone().lerp(V3(0, yF, fF), e); pos.z -= fF * .03 * e2;
  camera.position.copy(pos); camera.lookAt(0, lerp(yo, yF, e), 0);
  S4.environmentIntensity = lerp(.8, 1.1, sm(T3.logo, T3.logo + .5, t)); S4.environmentRotation.set(.05, .1 + .14 * Math.sin((t - T3.logo) * .45), 0);
  floorMirror.children.forEach(m => m.material.opacity = .18);
  if (t < T3.glide) setDOF(true, pos.distanceTo(V3(0, yo, .02)), .0011, .006); else setDOF(false);
  bloom.strength = .5; bloom.threshold = 1.05; grade.uniforms.uFade.value = 0;
  setAtmos3(t);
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
const CTA_T = 30.9, CLICK_T = 31.95;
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
