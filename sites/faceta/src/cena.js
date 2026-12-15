// FACETA · cena 3D (Three.js). Só baixa no 1º gesto. Tudo em código: pedra bruta, gema lapidada,
// estúdio de luz (CubeCamera), corte por planos, faíscas, casca que se desfaz e raios do "fogo".
import * as THREE from 'three';

const PEDRAS = [
  // tint = cor do corpo; ior = R,G,B exagerado pra mostrar o fogo (o real está no site)
  { tint: [0.16, 0.95, 0.88], veio: [0.2, 1.0, 0.9], ior: [1.62, 1.68, 1.75] }, // turmalina paraíba
  { tint: [1.0, 0.52, 0.22], veio: [1.0, 0.55, 0.25], ior: [1.61, 1.66, 1.72] }, // topázio imperial
  { tint: [0.62, 0.32, 1.0], veio: [0.7, 0.4, 1.0], ior: [1.54, 1.59, 1.65] }, // ametista
  { tint: [0.1, 0.8, 0.38], veio: [0.15, 0.95, 0.45], ior: [1.57, 1.62, 1.68] }, // esmeralda
];

// ruído 3D (valor) pro relevo da pedra, igual ao do shader
function hash3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function ruido(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const u = (t) => t * t * (3 - 2 * t);
  const ux = u(fx), uy = u(fy), uz = u(fz);
  let r = 0;
  for (let k = 0; k < 8; k++) {
    const a = k & 1, b = (k >> 1) & 1, c = (k >> 2) & 1;
    r += hash3(ix + a, iy + b, iz + c) * (a ? ux : 1 - ux) * (b ? uy : 1 - uy) * (c ? uz : 1 - uz);
  }
  return r;
}
const fbm = (x, y, z) => ruido(x, y, z) * 0.55 + ruido(x * 2.1, y * 2.1, z * 2.1) * 0.3 + ruido(x * 4.3, y * 4.3, z * 4.3) * 0.15;

function pedraBruta() {
  const g = new THREE.IcosahedronGeometry(1, 5);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = fbm(v.x * 1.6 + 3, v.y * 1.6, v.z * 1.6);
    const facetado = Math.round(n * 7) / 7; // patamares = cara de pedra quebrada
    const r = 0.86 + facetado * 0.32 + (n - facetado) * 0.25;
    v.multiplyScalar(r).multiply(new THREE.Vector3(1.0, 1.22, 0.92));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// brilhante redondo: anéis de 16 lados alternando meio passo (dá as facetas em pipa e triângulo)
function brilhante() {
  const N = 16, pos = [];
  const aneis = [[0.56, 0.36, 0], [0.84, 0.25, 0.5], [1, 0.07, 0], [1, 0.03, 0.5], [0.52, -0.4, 0]];
  const pt = (r, y, i, off) => { const a = ((i + off) / N) * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  const tri = (a, b, c) => pos.push(...a, ...b, ...c);
  const topo = [0, 0.36, 0], fundo = [0, -0.86, 0];
  for (let i = 0; i < N; i++) tri(topo, pt(...aneis[0].slice(0, 2), i + 1, 0), pt(...aneis[0].slice(0, 2), i, 0));
  for (let k = 0; k < aneis.length - 1; k++) {
    const [ra, ya, oa] = aneis[k], [rb, yb, ob] = aneis[k + 1];
    for (let i = 0; i < N; i++) {
      const a0 = pt(ra, ya, i, oa), a1 = pt(ra, ya, i + 1, oa), b0 = pt(rb, yb, i, ob), b1 = pt(rb, yb, i + 1, ob);
      if (ob > oa) { tri(a0, a1, b0); tri(a1, b1, b0); }
      else { tri(a0, b1, b0); tri(a0, a1, b1); }
    }
  }
  const [rl, yl, ol] = aneis[aneis.length - 1];
  for (let i = 0; i < N; i++) tri(fundo, pt(rl, yl, i, ol), pt(rl, yl, i + 1, ol));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function estudio() {
  // caixas de luz de fotógrafo de joia: é o que a gema reflete e refrata
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x010102);
  const caixa = (w, h, x, y, z, int, cor = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(int), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  caixa(7, 2.2, 0, 7, 1.5, 3.2);           // teto
  caixa(1.1, 7, -6, 0.5, 2.5, 2.4);        // tira esquerda
  caixa(1.1, 7, 6, -0.5, -1.5, 2.0);       // tira direita
  caixa(4, 0.6, 0, -2.5, 6, 1.4);          // rebatedor da frente
  caixa(1.6, 1.6, -3, 3, -6, 5.0, 0xfff2e0); // ponto quente atrás
  caixa(0.6, 0.6, 4, 4, 5, 6.0);           // pontinho que vira brilho
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; caixa(0.35, 0.35, Math.cos(a) * 6.5, -4, Math.sin(a) * 6.5, 2.2); }
  return s;
}

const SOMA = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

const NOISE_GLSL = `
float fhash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float fnoise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(fhash(i),fhash(i+vec3(1,0,0)),f.x),mix(fhash(i+vec3(0,1,0)),fhash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(fhash(i+vec3(0,0,1)),fhash(i+vec3(1,0,1)),f.x),mix(fhash(i+vec3(0,1,1)),fhash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float ffbm(vec3 p){ return fnoise(p)*.55 + fnoise(p*2.1)*.3 + fnoise(p*4.3)*.15; }`;

export function criaCena(canvas, opcoes = {}) {
  const movel = !!opcoes.movel;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const dprMax = movel ? 1.6 : 2;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprMax));
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0x000000, 0);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0, 7);

  // estúdio → cubo (refração da gema) e PMREM (pedra bruta)
  const est = estudio();
  const cubo = new THREE.WebGLCubeRenderTarget(movel ? 128 : 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  new THREE.CubeCamera(0.1, 30, cubo).update(renderer, est);
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(est, 0.02).texture;

  const luz = new THREE.DirectionalLight(0xffffff, 2.2); luz.position.set(2, 3, 4); cena.add(luz);
  const luzContra = new THREE.DirectionalLight(0xbfe9ff, 0.6); luzContra.position.set(-3, -1, -2); cena.add(luzContra);

  const grupo = new THREE.Group(); cena.add(grupo);
  const giro = new THREE.Group(); grupo.add(giro);

  // ── pedra bruta ──────────────────────────────────────────────
  const planosLocal = [
    [0.1, 0.95, 0.45], [0.92, 0.25, 0.5], [-0.85, 0.35, 0.55], [0.2, -0.75, 0.7], [-0.25, 0.1, 1], [0.5, 0.55, 0.75],
  ].map((d) => new THREE.Vector3(...d).normalize());
  const planos = planosLocal.map(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 9));
  const uPedra = { uVeio: { value: new THREE.Color(...PEDRAS[0].veio) }, uVeioK: { value: 0.9 }, uTempo: { value: 0 }, uDiss: { value: 0 }, uCursor: { value: new THREE.Vector3(0, 0, 1) } };
  const matPedra = new THREE.MeshStandardMaterial({ color: 0x3a403f, roughness: 0.82, metalness: 0.04, flatShading: true, side: THREE.DoubleSide, clippingPlanes: planos, envMapIntensity: 0.55 });
  matPedra.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uPedra);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vP;\nuniform vec3 uVeio; uniform float uVeioK, uTempo, uDiss; uniform vec3 uCursor;\n${NOISE_GLSL}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float dn = ffbm(vP * 3.1 + 7.);
        if (dn < uDiss * 1.15 - 0.08) discard;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float n = ffbm(vP * 2.4 + 3.);
        float n2 = ffbm(vP * 6.5 + 11.);
        float veio = (1. - smoothstep(0., .018, abs(n - .5))) + .45 * (1. - smoothstep(0., .012, abs(n2 - .5)));
        float perto = smoothstep(.45, 1., dot(normalize(vP), normalize(uCursor)));
        float tom = ffbm(vP * 4. + 20.);
        diffuseColor.rgb *= mix(vec3(.62, .6, .55), vec3(1.15, 1.1, 1.02), tom);
        totalEmissiveRadiance += uVeio * veio * uVeioK * (.18 + 1.1 * perto);
        diffuseColor.rgb = mix(diffuseColor.rgb, uVeio * .35, clamp(veio, 0., 1.) * .45);
        float borda = smoothstep(.035, 0., dn - (uDiss * 1.15 - 0.08));
        totalEmissiveRadiance += uVeio * borda * step(.001, uDiss) * .9;`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        if (!gl_FrontFacing) {
          // por dentro: geodo escuro com cristalzinhos que piscam
          float g = ffbm(vP * 7.);
          vec3 c = mix(vec3(.015, .02, .024), uVeio * .42, smoothstep(.3, .85, g));
          float br = step(.975, fhash(floor(vP * 38.))) * (.5 + .5 * sin(uTempo * 3. + fhash(floor(vP * 38.)) * 30.));
          gl_FragColor = vec4(c + uVeio * br * 1.6, 1.);
        }`);
  };
  const pedra = new THREE.Mesh(pedraBruta(), matPedra);
  giro.add(pedra);

  // ── gema ─────────────────────────────────────────────────────
  const uGema = {
    uEnv: { value: cubo.texture }, uTint: { value: new THREE.Vector3(...PEDRAS[0].tint) }, uIor: { value: new THREE.Vector3(...PEDRAS[0].ior) },
    uLuz: { value: 0 }, uAlpha: { value: 1 }, uLuzDir: { value: new THREE.Vector3(0.4, 0.8, 0.6).normalize() }, uTempo: { value: 0 },
  };
  const matGema = new THREE.ShaderMaterial({
    uniforms: uGema, transparent: true, depthWrite: true, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vW; varying vec3 vN; varying vec3 vNo; varying vec3 vO;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vO = position; vNo = normal; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform samplerCube uEnv; uniform vec3 uTint, uIor, uLuzDir; uniform float uLuz, uAlpha, uTempo;
      varying vec3 vW; varying vec3 vN; varying vec3 vNo; varying vec3 vO;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
      void main(){
        vec3 N = normalize(vN);
        vec3 V = normalize(vW - cameraPosition);
        if (dot(N, V) > 0.) N = -N;
        // id da faceta (quantizado: sem chuvisco) + caleidoscópio do pavilhão visto pela mesa
        vec3 q = floor(normalize(vNo) * 50. + .5);
        float setor = floor((atan(vO.z, vO.x) + 3.14159) / 6.28318 * 16.);
        float anel = floor(length(vO.xz) * 3.2);
        float mesa = step(.97, normalize(vNo).y);
        vec3 k = q + mesa * vec3(setor * 1.37, anel * 2.11, 0.);
        float id = h(k + 1.7);
        vec3 jit = normalize(vec3(h(k + 11.) - .5, h(k + 23.) - .5, h(k + 37.) - .5));
        vec3 R = reflect(V, N);
        vec3 refl = textureCube(uEnv, R).rgb;
        vec3 col;
        for (int i = 0; i < 3; i++) {
          vec3 T = refract(V, N, 1. / uIor[i]);
          vec3 Ni = normalize(-N + jit * .85);
          vec3 T2 = reflect(T, Ni);
          vec3 T3 = reflect(T2, normalize(N + jit.zxy * .6));
          float a = textureLod(uEnv, T2, 1.)[i], b = textureLod(uEnv, T3, 1.)[i]; // lod fixo: sem costura no caleidoscópio
          col[i] = a * .65 + b * .45;
        }
        vec3 corpo = col * uTint * (1.25 + uLuz * 1.6) + uTint * .05;
        float fres = .04 + .96 * pow(1. - max(dot(-V, N), 0.), 5.);
        vec3 c = mix(corpo, refl * (.9 + .4 * uTint), clamp(fres * .85, 0., 1.));
        float g = pow(max(dot(R, uLuzDir), 0.), 60. + id * 260.);
        c += vec3(1., .98, .95) * g * (1.2 + 5. * uLuz);
        c += uTint * pow(id, 18.) * (.4 + .6 * sin(uTempo * 2.5 + id * 40.)) * (.25 + uLuz);
        gl_FragColor = vec4(c, uAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const gema = new THREE.Mesh(brilhante(), matGema);
  gema.scale.setScalar(0.6);
  gema.renderOrder = 2;
  giro.add(gema);

  // ── laser de corte (anel + lâmina) ───────────────────────────
  const matAnel = new THREE.ShaderMaterial({
    uniforms: { uCor: { value: new THREE.Color(...PEDRAS[0].veio) }, uA: { value: 0 } },
    transparent: true, depthWrite: false, ...SOMA, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uCor; uniform float uA; varying vec2 vU;
      void main(){ float r = length(vU - .5) * 2.; float anel = exp(-pow((r - .97) * 34., 2.)); float lamina = smoothstep(1., .2, r) * .07;
      gl_FragColor = vec4((uCor * .6 + vec3(.6)) * (anel * 2.2 + lamina), 1.) * uA; }`,
  });
  const anel = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), matAnel);
  anel.renderOrder = 3; giro.add(anel);

  // ── faíscas ──────────────────────────────────────────────────
  const NF = movel ? 220 : 420;
  const fPos = new Float32Array(NF * 3), fVel = new Float32Array(NF * 3), fVida = new Float32Array(NF);
  const gF = new THREE.BufferGeometry();
  gF.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  gF.setAttribute('vida', new THREE.BufferAttribute(fVida, 1));
  const matF = new THREE.ShaderMaterial({
    uniforms: { uCor: { value: new THREE.Color(...PEDRAS[0].veio) }, uPx: { value: renderer.getPixelRatio() } },
    transparent: true, depthWrite: false, ...SOMA,
    vertexShader: `attribute float vida; varying float vV; uniform float uPx;
      void main(){ vV = vida; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = uPx * (2. + 5. * vida) * (6. / -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCor; varying float vV;
      void main(){ float d = length(gl_PointCoord - .5); if (vV <= 0.) discard; float a = smoothstep(.5, 0., d) * vV;
      gl_FragColor = vec4(mix(uCor, vec3(1., .95, .85), vV) * a * 2., a); }`,
  });
  const faiscas = new THREE.Points(gF, matF); faiscas.frustumCulled = false; faiscas.renderOrder = 4;
  giro.add(faiscas);
  let proxF = 0;
  const _eixoA = new THREE.Vector3(), _eixoB = new THREE.Vector3();
  function solta(d, c, r, n) {
    _eixoA.set(0, 1, 0); if (Math.abs(d.y) > 0.9) _eixoA.set(1, 0, 0);
    _eixoA.cross(d).normalize(); _eixoB.crossVectors(d, _eixoA).normalize();
    for (let k = 0; k < n; k++) {
      const i = proxF; proxF = (proxF + 1) % NF;
      const a = Math.random() * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const px = d.x * c + (_eixoA.x * ca + _eixoB.x * sa) * r, py = d.y * c + (_eixoA.y * ca + _eixoB.y * sa) * r, pz = d.z * c + (_eixoA.z * ca + _eixoB.z * sa) * r;
      fPos[i * 3] = px; fPos[i * 3 + 1] = py; fPos[i * 3 + 2] = pz;
      const v = 0.6 + Math.random() * 1.6;
      fVel[i * 3] = (_eixoA.x * ca + _eixoB.x * sa) * v + d.x * 0.6; fVel[i * 3 + 1] = (_eixoA.y * ca + _eixoB.y * sa) * v + d.y * 0.6 + 0.4; fVel[i * 3 + 2] = (_eixoA.z * ca + _eixoB.z * sa) * v + d.z * 0.6;
      fVida[i] = 0.6 + Math.random() * 0.4;
    }
  }

  // ── raios do fogo (teste da luz) ─────────────────────────────
  const raios = new THREE.Group(); raios.position.z = -0.6; grupo.add(raios);
  const matRaio = (cor) => new THREE.ShaderMaterial({
    uniforms: { uCor: { value: cor }, uA: { value: 0 } }, transparent: true, depthWrite: false, ...SOMA,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uCor; uniform float uA; varying vec2 vU;
      void main(){ float l = pow(1. - vU.y, 1.6) * smoothstep(0., .08, vU.y); float w = 1. - abs(vU.x - .5) * 2.; gl_FragColor = vec4(uCor * l * w * uA * 1.4, 1.); }`,
  });
  const NR = 22;
  for (let i = 0; i < NR; i++) {
    const cor = new THREE.Color().setHSL(i / NR, 0.9, 0.6);
    const g = new THREE.PlaneGeometry(0.16, 5.5); g.translate(0, 2.75, 0);
    const m = new THREE.Mesh(g, matRaio(cor));
    m.rotation.z = (i / NR) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
    m.scale.x = 0.5 + Math.random() * 1.2;
    m.renderOrder = 1; raios.add(m);
  }

  // ── estado, suavização (número do MotionSites Aperture: 1 − e^(−dt·k)) ──
  const atual = { x: 0, y: 0, s: 1, tilt: 0.2, corte: 0, diss: 0, gema: 0, pedra: 1, luz: 0, raios: 0, quilate: 1, giroV: 0.25 };
  let alvo = { ...atual };
  let pedraIdx = 0;
  const corAlvo = { tint: new THREE.Vector3(...PEDRAS[0].tint), ior: new THREE.Vector3(...PEDRAS[0].ior), veio: new THREE.Color(...PEDRAS[0].veio) };
  const cursor = new THREE.Vector2(0.3, 0.2);
  let arrasto = 0, velArrasto = 0, anguloY = 0.4;
  let parado = false;
  const reduz = !!opcoes.reduz;

  function tamanho() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  tamanho();
  addEventListener('resize', tamanho);

  const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1);
  let t0 = performance.now(), tempo = 0;
  let avisa; const pronto = new Promise((r) => { avisa = r; });
  function quadro(agora) {
    const dt = Math.min(0.05, (agora - t0) / 1000); t0 = agora;
    if (parado) return;
    tempo += dt;
    const k = 1 - Math.exp(-dt * 6), kr = 1 - Math.exp(-dt * 14);
    for (const c of ['x', 'y', 's', 'tilt', 'gema', 'pedra', 'quilate', 'giroV']) atual[c] += (alvo[c] - atual[c]) * k;
    for (const c of ['corte', 'diss', 'luz', 'raios']) atual[c] += (alvo[c] - atual[c]) * kr;

    grupo.position.set(atual.x, atual.y, 0);
    grupo.scale.setScalar(atual.s);
    // giro: sozinho + arrasto com inércia + um pouco de "seguir a luz"
    velArrasto *= Math.pow(0.04, dt);
    anguloY += (reduz ? 0 : atual.giroV * (1 + atual.luz * 5)) * dt + velArrasto * dt;
    giro.rotation.set(atual.tilt + cursor.y * 0.12, anguloY + cursor.x * 0.18, 0);

    // cores trocam continuamente (nunca fade de imagem)
    uGema.uTint.value.lerp(corAlvo.tint, kr * 0.6);
    uGema.uIor.value.lerp(corAlvo.ior, kr * 0.6);
    uPedra.uVeio.value.lerp(corAlvo.veio, kr * 0.6);
    matAnel.uniforms.uCor.value.copy(uPedra.uVeio.value);
    matF.uniforms.uCor.value.copy(uPedra.uVeio.value);

    uGema.uLuz.value = atual.luz;
    uGema.uAlpha.value = Math.min(1, atual.gema);
    uGema.uTempo.value = tempo; uPedra.uTempo.value = tempo;
    gema.visible = atual.gema > 0.01;
    gema.scale.setScalar(0.6 * Math.cbrt(atual.quilate));
    uPedra.uDiss.value = atual.diss;
    pedra.visible = atual.pedra > 0.01 && atual.diss < 0.99;
    uGema.uLuzDir.value.set(cursor.x * 1.2 + 0.3, 0.8 - cursor.y * 0.6, 0.7).normalize();
    uPedra.uCursor.value.set(cursor.x * 1.6, -cursor.y * 1.6, 1.0).applyQuaternion(_q.copy(giro.quaternion).invert());
    luz.position.set(cursor.x * 5, -cursor.y * 4 + 1.5, 4);

    // cortes: cada um ocupa 1/6 do progresso; o plano entra de fora (c=1,6) até a profundidade final
    giro.updateMatrixWorld(true);
    const n = planosLocal.length, pc = atual.corte * n;
    let ativo = -1, cAtivo = 0, fAtivo = 0;
    for (let i = 0; i < n; i++) {
      const f = Math.min(1, Math.max(0, pc - i));
      const e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
      const c = 1.65 - e * (1.65 - 0.6);
      const d = planosLocal[i];
      // plano local: mantém n·p ≤ c → normal −d, constante c; depois vai pro mundo
      planos[i].normal.copy(d).negate(); planos[i].constant = c;
      _m.copy(pedra.matrixWorld);
      planos[i].applyMatrix4(_m);
      if (f > 0.02 && f < 0.98) { ativo = i; cAtivo = c; fAtivo = f; }
    }
    if (ativo >= 0 && !reduz) {
      const d = planosLocal[ativo];
      const r = Math.sqrt(Math.max(0, 1.12 * 1.12 - cAtivo * cAtivo)) * 1.08;
      anel.position.copy(d).multiplyScalar(cAtivo);
      anel.quaternion.setFromUnitVectors(_z, d);
      anel.scale.setScalar(r);
      matAnel.uniforms.uA.value = Math.sin(fAtivo * Math.PI) * 1.1;
      if (Math.abs(alvo.corte - atual.corte) > 0.0004) solta(d, cAtivo, r * 0.97, movel ? 2 : 4);
    } else matAnel.uniforms.uA.value = 0;
    anel.visible = matAnel.uniforms.uA.value > 0.01;

    // faíscas: gravidade no mundo ≈ −y local (o giro é pequeno no corte)
    let vivas = 0;
    for (let i = 0; i < NF; i++) {
      if (fVida[i] <= 0) continue;
      vivas++;
      fVida[i] -= dt * 1.4;
      fVel[i * 3 + 1] -= 3.2 * dt;
      fPos[i * 3] += fVel[i * 3] * dt; fPos[i * 3 + 1] += fVel[i * 3 + 1] * dt; fPos[i * 3 + 2] += fVel[i * 3 + 2] * dt;
    }
    faiscas.visible = vivas > 0;
    if (vivas) { gF.attributes.position.needsUpdate = true; gF.attributes.vida.needsUpdate = true; }

    // raios do fogo
    raios.visible = atual.raios > 0.01;
    if (raios.visible) {
      raios.rotation.z = tempo * 0.12;
      raios.children.forEach((m, i) => { m.material.uniforms.uA.value = atual.raios * (0.55 + 0.45 * Math.sin(tempo * 3 + i * 1.7)); m.scale.y = 0.4 + atual.raios * 0.8; });
    }

    renderer.render(cena, camera);
    if (avisa) { avisa(); avisa = null; }
  }
  // compila os shaders sem travar a página (KHR_parallel_shader_compile quando o navegador tem) e só então começa a desenhar
  const comeca = () => requestAnimationFrame(() => renderer.setAnimationLoop(quadro));
  if (renderer.compileAsync) renderer.compileAsync(cena, camera).then(comeca, comeca); else comeca();

  const projetar = (p) => {
    _v.set(p[0], p[1], p[2]).multiplyScalar(gema.scale.x).applyMatrix4(giro.matrixWorld).project(camera);
    return [(_v.x * 0.5 + 0.5) * canvas.clientWidth, (-_v.y * 0.5 + 0.5) * canvas.clientHeight];
  };

  return {
    pronto,
    alvo(a) { alvo = { ...alvo, ...a }; },
    pedra(i) { pedraIdx = i; corAlvo.tint.set(...PEDRAS[i].tint); corAlvo.ior.set(...PEDRAS[i].ior); corAlvo.veio.setRGB(...PEDRAS[i].veio); },
    cursor(x, y) { cursor.set(x, y); },
    girar(v) { velArrasto = v; },
    empurra(dx) { anguloY += dx; },
    projetar,
    pausa(p) { parado = p; if (!p) t0 = performance.now(); },
    info: () => ({ dpr: renderer.getPixelRatio(), cubo: cubo.width, faiscas: NF, triangulos: renderer.info.render.triangles, chamadas: renderer.info.render.calls }),
  };
}

window.Faceta3D = { criaCena };
