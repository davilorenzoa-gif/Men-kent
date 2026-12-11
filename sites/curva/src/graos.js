// Cena 3D dos grãos: InstancedMesh com geometria de grão feita em código
// (lado chato com o sulco em S, lado de baixo abaulado), cor por instância
// que segue a torra, mouse que empurra, tambor girando e descarga.
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import hdrEstudio from '../../../gudev/efeitos/hdri/studio.exr';

// cor do grão por temperatura (°C), do verde cru ao marrom médio
const PARADAS = [
  [90, '#6f7f45'], [130, '#93995a'], [150, '#c7b46c'], [165, '#c39a5a'],
  [180, '#a06a3a'], [196, '#6e4126'], [205, '#52301c'], [211, '#432716'],
];
const cTmp = new THREE.Color(), cA = new THREE.Color(), cB = new THREE.Color();
export function corDoGrao(temp, alvo) {
  if (temp <= PARADAS[0][0]) return alvo.set(PARADAS[0][1]);
  for (let i = 1; i < PARADAS.length; i++) {
    if (temp <= PARADAS[i][0]) {
      const [t0, c0] = PARADAS[i - 1], [t1, c1] = PARADAS[i];
      return alvo.copy(cA.set(c0)).lerp(cB.set(c1), (temp - t0) / (t1 - t0));
    }
  }
  return alvo.set(PARADAS[PARADAS.length - 1][1]);
}

function geometriaGrao() {
  const g = new THREE.SphereGeometry(1, 48, 32);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // y > 0 é o lado chato; z é o comprimento
    let { x, y, z } = v;
    if (y > 0) {
      y *= 0.34;
      const x0 = 0.1 * Math.sin(z * 2.6);                       // sulco em S
      const larg = 0.13 + 0.05 * (1 - Math.abs(z));
      const sulco = Math.exp(-((x - x0) * (x - x0)) / (larg * larg)) * (1 - z * z * 0.9);
      y -= sulco * 0.26;
    } else {
      y *= 0.62;
    }
    x *= 0.74; z *= 1.0;
    // leve assimetria pra não parecer ovo perfeito
    x += 0.04 * Math.sin(z * 3.0 + 1.0);
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  g.scale(0.38, 0.38, 0.38);
  return g;
}

export function criaGraos(canvas, { celular, reduzido, aoCrack }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !celular, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    document.documentElement.classList.add('sem-webgl');
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, celular ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  cam.position.set(0, 0, 16);

  // luz: HDRI de estúdio do Poly Haven (CC0), decodificado do base64 sem fetch
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  try {
    const bin = atob(hdrEstudio.slice(hdrEstudio.indexOf(',') + 1));
    const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    const d = new EXRLoader().parse(buf.buffer);
    const t = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type);
    t.colorSpace = d.colorSpace; t.flipY = false; t.minFilter = t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = false; t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true;
    cena.environment = pmrem.fromEquirectangular(t).texture; t.dispose();
  } catch (e) { console.warn('HDRI', e); }
  const sol = new THREE.DirectionalLight('#fff4e0', 1.6);
  sol.position.set(4, 6, 8); cena.add(sol);

  const N = celular ? 90 : 200;
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.78, metalness: 0, clearcoat: 0, clearcoatRoughness: 0.35, sheen: 0.25, sheenRoughness: 0.8, sheenColor: new THREE.Color('#cfd2a8') });
  const malha = new THREE.InstancedMesh(geometriaGrao(), mat, N);
  malha.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cena.add(malha);

  // casca (película prateada) que solta no primeiro crack
  const MC = celular ? 70 : 160;
  const cascaGeo = new THREE.BufferGeometry();
  const cascaPos = new Float32Array(MC * 3), cascaVel = new Float32Array(MC * 3), cascaVida = new Float32Array(MC);
  cascaGeo.setAttribute('position', new THREE.BufferAttribute(cascaPos, 3));
  const casca = new THREE.Points(cascaGeo, new THREE.PointsMaterial({ color: '#d8c7a4', size: 0.07, transparent: true, opacity: 0.85, depthWrite: false }));
  cena.add(casca);
  let cascaIdx = 0;

  // estado de cada grão
  const G = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  // casa no topo: evita a área do texto (embaixo à esquerda) e deixa o nome respirar
  const retratoIni = innerHeight > innerWidth * 1.05;
  function casaTopo() {
    for (let k = 0; k < 40; k++) {
      const x = rnd(-1, 1), y = rnd(-1, 1);
      if (retratoIni) { if (y < 0.12 && !(x > 0.8 && y > -0.2)) continue; return [x, y]; } // celular: texto ocupa a metade de baixo
      if (y < -0.45 && x < 0.15) continue;                       // texto e botões
      if (y < 0.05 && y > -0.45 && x < 0.3 && Math.random() < 0.7) continue; // o nome
      return [x, y];
    }
    return [rnd(0.4, 1), rnd(0.2, 1)];
  }
  for (let i = 0; i < N; i++) {
    const [hx, hy] = casaTopo();
    G.push({
      hx, hy, hz: rnd(-6, 2.5),            // casa no topo (normalizada na largura da tela)
      ang: rnd(0, Math.PI * 2), raio: Math.sqrt(Math.random()), dz: rnd(-1.2, 1.2), // lugar no tambor
      rx: rnd(0, 6.28), ry: rnd(0, 6.28), rz: rnd(0, 6.28),
      vx: rnd(-0.4, 0.4), vy: rnd(-0.4, 0.4), vz: rnd(-0.4, 0.4),
      ox: 0, oy: 0, oz: 0, sx: 0, sy: 0, sz: 0,                   // desvio do mouse (mola)
      pulo: 0, var: rnd(-1, 1), esc: rnd(0.85, 1.15),
    });
  }
  // grãos perto do centro no topo ficam menores e mais pra trás, pra não tapar o nome
  const cor = new THREE.Color();

  const st = {
    torra: 0,       // temperatura atual (°C) vinda da rolagem
    tambor: 0,      // 0 = espalhados no topo, 1 = dentro do tambor
    descarga: 0,    // 0..1 grãos caindo pra fora
    visivel: true,
    mouse: new THREE.Vector2(9, 9), mouseAtivo: false,
    crackAte: 0,
  };
  let W = 1, H = 1, vw = 1, vh = 1, centroTambor = new THREE.Vector2(), raioTambor = 3;
  function medir() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    vh = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z;
    vw = vh * cam.aspect;
    const retrato = H > W * 1.05;
    if (retrato) { centroTambor.set(0, vh * 0.14); raioTambor = Math.min(vw * 0.34, vh * 0.15); }
    else { centroTambor.set(vw * 0.25, vh * 0.12); raioTambor = Math.min(vw * 0.17, vh * 0.25); }
  }
  medir();

  const ray = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), ponto = new THREE.Vector3();
  const mDummy = new THREE.Object3D();
  let t = 0, ultimo = performance.now(), rodando = false, raf = 0;

  function crack(forca) {
    // alguns grãos pulam e soltam casca
    const n = Math.round(forca * (celular ? 3 : 6));
    for (let k = 0; k < n; k++) {
      const g = G[(Math.random() * N) | 0];
      g.pulo = 1; g.vx += rnd(-3, 3); g.vy += rnd(-3, 3); g.vz += rnd(-3, 3);
      for (let j = 0; j < 4; j++) {
        const c = cascaIdx++ % MC;
        cascaPos[c * 3] = g.px; cascaPos[c * 3 + 1] = g.py; cascaPos[c * 3 + 2] = g.pz;
        cascaVel[c * 3] = rnd(-0.8, 0.8); cascaVel[c * 3 + 1] = rnd(0.3, 1.4); cascaVel[c * 3 + 2] = rnd(-0.5, 0.5);
        cascaVida[c] = 1;
      }
    }
    if (aoCrack) aoCrack(forca);
  }

  function quadro(agora) {
    const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    if (!st.visivel) { rodando = false; return; }
    raf = requestAnimationFrame(quadro);
    t += dt;
    const vel = reduzido ? 0 : 1;

    // mouse no plano z=0
    if (st.mouseAtivo) {
      ray.setFromCamera(st.mouse, cam);
      ray.ray.intersectPlane(plano, ponto);
    }
    const temp = st.torra;
    const inchar = 1 + 0.16 * THREE.MathUtils.smoothstep(temp, 175, 211);
    mat.roughness = THREE.MathUtils.lerp(0.8, 0.42, THREE.MathUtils.smoothstep(temp, 170, 211));
    mat.clearcoat = THREE.MathUtils.lerp(0, 0.5, THREE.MathUtils.smoothstep(temp, 196, 211));
    mat.sheen = THREE.MathUtils.lerp(0.25, 0, THREE.MathUtils.smoothstep(temp, 120, 170));

    const tb = st.tambor, ds = st.descarga;
    const giro = t * 0.55 * vel;
    for (let i = 0; i < N; i++) {
      const g = G[i];
      // topo: espalhados, centro vazio pra não cobrir o nome por inteiro
      const hx = g.hx * vw * 0.56, hy = g.hy * vh * 0.56 + Math.sin(t * 0.4 + i) * 0.12 * vel, hz = g.hz;
      // tambor: anel girando, mais cheio embaixo (o tambor levanta e o grão cai)
      const a = g.ang + giro * (0.6 + 0.4 * g.raio);
      const rr = raioTambor * (0.25 + 0.75 * g.raio);
      let tx = centroTambor.x + Math.cos(a) * rr;
      let ty = centroTambor.y + Math.sin(a) * rr * 0.92 - raioTambor * 0.18 * (1 - g.raio);
      let tz = g.dz;
      // descarga: caem pra baixo e pra fora, com gravidade
      if (ds > 0) {
        const q = Math.max(0, ds * 1.3 - (i / N) * 0.3);
        ty -= q * q * vh * 1.4; tx += q * g.var * vw * 0.15;
      }
      const ease = tb * tb * (3 - 2 * tb);
      let x = hx + (tx - hx) * ease, y = hy + (ty - hy) * ease, z = hz + (tz - hz) * ease;

      // mouse empurra (só no topo)
      if (st.mouseAtivo && tb < 0.6) {
        const dx = x + g.ox - ponto.x, dy = y + g.oy - ponto.y, d2 = dx * dx + dy * dy;
        const R = 2.2;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 0.001, f = (1 - d / R) * 9 * dt;
          g.sx += (dx / d) * f * 6; g.sy += (dy / d) * f * 6; g.sz += f * 3;
          g.vx += dy * f * 2; g.vy -= dx * f * 2;
        }
      }
      // mola de volta pra casa
      g.sx += (-g.ox * 18 - g.sx * 5.5) * dt; g.sy += (-g.oy * 18 - g.sy * 5.5) * dt; g.sz += (-g.oz * 18 - g.sz * 5.5) * dt;
      g.ox += g.sx * dt; g.oy += g.sy * dt; g.oz += g.sz * dt;

      // pulo do crack
      if (g.pulo > 0) { g.pulo = Math.max(0, g.pulo - dt * 2.2); }
      const salto = Math.sin(g.pulo * Math.PI) * 0.6;

      // giro próprio, amortecido até a velocidade base
      g.vx += (Math.sign(g.vx || 1) * 0.35 - g.vx) * dt * 0.8;
      g.vy += (Math.sign(g.vy || 1) * 0.3 - g.vy) * dt * 0.8;
      g.rx += g.vx * dt * vel; g.ry += g.vy * dt * vel; g.rz += g.vz * dt * vel * 0.5;

      g.px = x + g.ox; g.py = y + g.oy + salto; g.pz = z + g.oz;
      mDummy.position.set(g.px, g.py, g.pz);
      mDummy.rotation.set(g.rx, g.ry, g.rz);
      const s = g.esc * inchar * (1 + tb * 0.12);
      mDummy.scale.set(s, s, s);
      mDummy.updateMatrix();
      malha.setMatrixAt(i, mDummy.matrix);
      // cor: torra com variação por grão (lote nunca é 100% igual)
      corDoGrao(temp + g.var * 4, cor);
      malha.setColorAt(i, cor);
    }
    malha.instanceMatrix.needsUpdate = true;
    malha.instanceColor.needsUpdate = true;

    // casca
    let algumaCasca = false;
    for (let c = 0; c < MC; c++) {
      if (cascaVida[c] <= 0) { cascaPos[c * 3 + 1] = -999; continue; }
      algumaCasca = true;
      cascaVida[c] -= dt * 0.35;
      cascaVel[c * 3 + 1] -= dt * 0.25;
      cascaPos[c * 3] += cascaVel[c * 3] * dt + Math.sin(t * 3 + c) * 0.004;
      cascaPos[c * 3 + 1] += cascaVel[c * 3 + 1] * dt;
      cascaPos[c * 3 + 2] += cascaVel[c * 3 + 2] * dt;
    }
    cascaGeo.attributes.position.needsUpdate = true;
    casca.visible = algumaCasca;
    renderer.render(cena, cam);
  }
  function acorda() {
    if (rodando || !st.visivel) return;
    rodando = true; ultimo = performance.now(); raf = requestAnimationFrame(quadro);
  }

  let larg = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - larg) < 2 && Math.abs(innerHeight - H) < 140) return; larg = innerWidth; medir(); });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    st.mouse.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1); st.mouseAtivo = true;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { st.mouseAtivo = false; });

  return {
    st, crack, acorda,
    setVisivel(v) { st.visivel = v; canvas.style.visibility = v ? 'visible' : 'hidden'; if (v) acorda(); },
    // um quadro na hora (pro modo prévia e pra prints)
    desenhaUmaVez() { const v = st.visivel; st.visivel = true; quadro(performance.now()); cancelAnimationFrame(raf); rodando = false; st.visivel = v; },
  };
}
