// Cena 3D: o logo da GuDev modelado no Blender (blender/logo3d.py), ao vivo em Three.js.
// Mesmo enquadramento do pôster renderizado no Cycles, pra troca pôster → 3D não pular.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Group, Mesh, PlaneGeometry, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, PMREMGenerator, BoxGeometry, BackSide, CanvasTexture, ACESFilmicToneMapping, SRGBColorSpace,
  Vector3, Box3, MathUtils, AdditiveBlending, Euler, DoubleSide,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const ACAB = {
  cromo: { color: 0xe6e4e0, metalness: 1, roughness: 0.07 },
  ouro: { color: 0xe0a95a, metalness: 1, roughness: 0.16 },
  grafite: { color: 0x2c2d31, metalness: 0.85, roughness: 0.32 },
  osso: { color: 0xf2f0ec, metalness: 0.0, roughness: 0.38 },
};

// estúdio de luz feito em código (sem baixar HDRI): faixas de luz como no Blender
function estudio(renderer) {
  const s = new Scene();
  const sala = new Mesh(new BoxGeometry(30, 30, 30), new MeshBasicMaterial({ color: 0x050506, side: BackSide }));
  s.add(sala);
  const faixa = (w, h, cor, int, pos, olha) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(int), side: DoubleSide }));
    m.position.set(...pos); m.lookAt(...olha); s.add(m);
  };
  faixa(9, 0.9, 0xffd2a0, 6, [-5, 5, 4], [0, 0.6, 0]);     // chave quente, alta (a luminária)
  faixa(7, 0.7, 0x9fb6ff, 4.5, [6, 3, -5], [0, 0.6, 0]);    // recorte frio atrás
  faixa(5, 1.4, 0xffffff, 2.2, [0, 8, 0.5], [0, 0, 0]);     // topo suave
  faixa(10, 0.35, 0xff5b0a, 5, [0, 0.3, 6], [0, 0.6, 0]);   // brasa laranja rente ao chão
  faixa(3, 3, 0xffffff, 0.8, [-7, 1, -2], [0, 0.6, 0]);     // preenchimento
  const pm = new PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.035);
  pm.dispose();
  return rt.texture;
}

function gradiente(fn, w = 256, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

async function init({ canvas, buffer, celular, reduz, aoMedir, aoTri }) {
  const renderer = new WebGLRenderer({ canvas, antialias: !celular, powerPreference: 'high-performance', alpha: false });
  let dprMax = celular ? 1.25 : 1.5;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprMax));
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x0a0a0b, 1);

  const scene = new Scene();
  scene.environment = estudio(renderer);
  scene.environmentIntensity = 1.5;
  scene.background = new Color(0x0a0a0b);

  const camera = new PerspectiveCamera(30, 1, 0.1, 100);

  // ---- modelo ----
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await new Promise((ok, erro) => loader.parse(buffer, '', ok, erro));
  const logo = new Group();
  const pecas = {};
  let tri = 0;
  gltf.scene.traverse((o) => { if (o.isMesh) { tri += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } });
  aoTri && aoTri(Math.round(tri));
  const mGu = new MeshPhysicalMaterial({ ...ACAB.cromo });
  const mDev = new MeshPhysicalMaterial({ color: 0xff6a1a, metalness: 1, roughness: 0.2, clearcoat: 0.35, clearcoatRoughness: 0.2 });
  const mCur = new MeshStandardMaterial({ color: 0xff3a00, emissive: 0xff3a00, emissiveIntensity: 1.6, roughness: 0.4 });
  const mats = { gu: mGu, dev: mDev, cursor: mCur };
  ['gu', 'dev', 'cursor'].forEach((n) => {
    const o = gltf.scene.getObjectByName(n);
    if (!o) return;
    o.traverse((m) => { if (m.isMesh) m.material = mats[n]; });
    const piv = new Group(); piv.add(o); logo.add(piv); pecas[n] = piv;
  });
  // o SVG veio deitado no Blender: põe em pé, de frente pra câmera
  logo.rotation.x = Math.PI / 2;
  const base = new Group(); base.add(logo); scene.add(base);
  const bb = new Box3().setFromObject(base);
  logo.position.y -= bb.min.y; // encosta no chão
  // centros das peças (pra rótulos e pra desmontar)
  const cPeca = {};
  for (const n in pecas) cPeca[n] = new Box3().setFromObject(pecas[n]).getCenter(new Vector3());

  // ---- reflexo no piso: cópia espelhada sob um piso semitransparente ----
  const espelho = base.clone(true); espelho.scale.y = -1; scene.add(espelho);
  const piso = new Mesh(new PlaneGeometry(40, 40), new MeshBasicMaterial({
    transparent: true, depthWrite: true, toneMapped: false,
    map: gradiente((g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(10,10,11,0.6)'); gr.addColorStop(0.18, 'rgba(10,10,11,0.8)'); gr.addColorStop(0.5, 'rgba(10,10,11,0.97)'); gr.addColorStop(1, 'rgba(10,10,11,1)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }),
  }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = 0.001; scene.add(piso);
  // brilho laranja do cursor no chão
  const brilho = new Mesh(new PlaneGeometry(2.2, 1.2), new MeshBasicMaterial({
    transparent: true, blending: AdditiveBlending, depthWrite: false,
    map: gradiente((g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,90,20,.55)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
  }));
  brilho.rotation.x = -Math.PI / 2; brilho.position.y = 0.01; scene.add(brilho);

  // ---- câmeras (convertidas do Blender: Z pra cima → Y pra cima) ----
  // retrato (celular, tablet em pé) e paisagem têm enquadramentos próprios; troca no resize
  const CAMS = {
    retrato: { pos: new Vector3(0.3, 1.0, 7.4), alvo: new Vector3(0.05, -1.6, 0), fovH: 38 },
    paisagem: { pos: new Vector3(0.4, 1.6, 8.6), alvo: new Vector3(-1.1, 0.05, 0), fovH: 46.4 },
  };
  const LABS = {
    retrato: { pos: new Vector3(0, 1.05, 8.8), alvo: new Vector3(0, 0.25, 0) },
    paisagem: { pos: new Vector3(0, 1.15, 8.6), alvo: new Vector3(-0.2, 0.5, 0) },
  };
  if (window.__CAM) { const c = window.__CAM[1]; if (c) { CAMS.retrato.pos.set(...c[0]); CAMS.retrato.alvo.set(...c[1]); CAMS.retrato.fovH = c[2]; } }
  let CAM = CAMS.paisagem, LAB = LABS.paisagem, retrato = false;
  const giroBase = MathUtils.degToRad(-14);

  // ---- estado ----
  let W = 1, H = 1, modo = 'heroi', pH = 0, pL = 0, labMix = 0, labAlvo = 0;
  let mx = 0, my = 0, sx = 0, sy = 0, arrastoY = 0, arrastoV = 0, auto = false, explode = 0;
  const envRot = new Euler();
  let intro = reduz ? 0 : 1; // varredura de luz na entrada

  function tamanho() {
    W = innerWidth; H = innerHeight;
    retrato = W / H < 0.9;
    CAM = retrato ? CAMS.retrato : CAMS.paisagem; LAB = retrato ? LABS.retrato : LABS.paisagem;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const hf = MathUtils.degToRad(CAM.fovH);
    camera.fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(hf / 2) / camera.aspect));
    camera.updateProjectionMatrix();
  }
  tamanho(); addEventListener('resize', tamanho);
  addEventListener('pointermove', (e) => { mx = (e.clientX / W) * 2 - 1; my = (e.clientY / H) * 2 - 1; }, { passive: true });

  // arrastar no laboratório gira a peça (vertical continua rolando a página)
  let arr = null;
  canvas.addEventListener('pointerdown', (e) => { if (modo !== 'lab') return; arr = { x: e.clientX, t: performance.now() }; });
  addEventListener('pointermove', (e) => {
    if (!arr) return; const dx = e.clientX - arr.x; arr.x = e.clientX;
    const dt = Math.max(1, performance.now() - arr.t); arr.t = performance.now();
    arrastoY += dx * 0.008; arrastoV = (dx * 0.008) / dt * 16;
  });
  addEventListener('pointerup', () => { arr = null; });

  const piscar = () => { mCur.emissiveIntensity = (Math.floor(performance.now() / 530) % 2 === 0) ? 1.6 : 0.25; };

  // ---- rótulos (posição na tela das peças) ----
  const tmp = new Vector3(), caixa = new Box3();
  function rotulos() {
    if (modo !== 'lab' || labMix < 0.5) return null;
    const out = {};
    for (const n in pecas) {
      caixa.setFromObject(pecas[n]).getCenter(tmp);
      tmp.y += n === 'cursor' ? 0.35 : 0.95;
      tmp.project(camera);
      out[n] = { x: (tmp.x * 0.5 + 0.5) * W, y: (-tmp.y * 0.5 + 0.5) * H, a: Math.min(1, (explode - 0.25) * 3) };
    }
    return out;
  }

  // ---- medidor de quadros ----
  let fr = 0, t0 = performance.now(), baixo = 0;
  function mede(now) {
    fr++;
    if (now - t0 >= 1000) {
      const fps = Math.round((fr * 1000) / (now - t0)); fr = 0; t0 = now;
      aoMedir && aoMedir(fps);
      // abaixo de 40 por 2 s seguidos: baixa a resolução
      baixo = fps < 40 ? baixo + 1 : 0;
      if (baixo >= 2 && dprMax > 1) { dprMax = 1; renderer.setPixelRatio(1); tamanho(); }
    }
  }

  const v = new Vector3(), a = new Vector3();
  let last = performance.now(), visivel = !document.hidden;
  document.addEventListener('visibilitychange', () => { visivel = !document.hidden; });

  function quadro(now) {
    requestAnimationFrame(quadro);
    if (modo === 'parado' || !visivel) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const k = 1 - Math.exp(-5.5 * dt);
    sx += (mx - sx) * k; sy += (my - sy) * k;
    labMix += (labAlvo - labMix) * (1 - Math.exp(-4 * dt));
    explode += ((modo === 'lab' ? MathUtils.smoothstep(pL, 0.15, 0.75) : 0) - explode) * k;
    if (intro > 0) intro = Math.max(0, intro - dt / 2.6);

    // luz: o ambiente gira com o mouse (os reflexos escorregam no cromo) + varredura de entrada
    const ease = intro * intro * (3 - 2 * intro);
    envRot.y = sx * 0.55 + ease * -2.2 + pH * 0.9 + (modo === 'lab' ? pL * 0.8 : 0);
    envRot.x = sy * 0.12;
    scene.environmentRotation.copy(envRot);

    // câmera: herói (dolly na rolagem) ↔ laboratório
    v.copy(CAM.pos).lerp(new Vector3(CAM.pos.x * 0.3, CAM.pos.y - 0.25, CAM.pos.z - 1.4), pH);
    a.copy(CAM.alvo);
    v.lerp(LAB.pos, labMix); a.lerp(LAB.alvo, labMix);
    camera.position.copy(v); camera.position.x += sx * 0.18 * (1 - labMix); camera.position.y += -sy * 0.1 * (1 - labMix);
    camera.lookAt(a);

    // peça: inclina com o mouse; no laboratório gira por arrasto/auto/rolagem
    if (!arr) { arrastoY += arrastoV; arrastoV *= Math.pow(0.9, dt * 60); }
    if (auto && modo === 'lab') arrastoY += dt * 0.5;
    base.rotation.y = giroBase + pH * 0.42 + labMix * (-giroBase + arrastoY + pL * (retrato ? 0.35 : 0.6)) + sx * 0.12 * (1 - labMix);
    base.rotation.x = sy * 0.04 * (1 - labMix);
    base.position.x = labMix * 0.9 * (retrato ? 0 : 1);
    // desmontar: Gu recua, Dev avança, cursor sobe
    // (o logo está girado 90° em X: no espaço dele, y = profundidade na cena e −z = altura)
    if (pecas.gu) pecas.gu.position.set(-0.35 * explode, -0.9 * explode, 0);
    if (pecas.dev) pecas.dev.position.set(0.15 * explode, 0.7 * explode, 0);
    if (pecas.cursor) pecas.cursor.position.set(0.55 * explode, 0.45 * explode, -0.35 * explode);
    // espelho acompanha
    espelho.rotation.copy(base.rotation); espelho.position.copy(base.position);
    espelho.children[0].children.forEach((p, i) => { const o = base.children[0].children[i]; p.position.copy(o.position); });
    brilho.position.x = 1.55 + base.position.x; brilho.position.z = 0.4;

    piscar();
    renderer.render(scene, camera);
    mede(now);
  }
  requestAnimationFrame(quadro);

  return {
    heroi: (p) => { pH = p; },
    lab: (p) => { pL = p; },
    modo: (m) => { modo = m; labAlvo = m === 'lab' ? 1 : 0; if (m === 'lab' && labMix < 0.01 && pH >= 0.99) labMix = 0.6; },
    acabamento: (n) => { const c = ACAB[n]; if (!c) return; mGu.color.set(c.color); mGu.metalness = c.metalness; mGu.roughness = c.roughness; },
    malha: (on) => { [mGu, mDev, mCur].forEach((m) => { m.wireframe = on; }); },
    auto: (on) => { auto = on; },
    girar: (d) => { arrastoV += d * 0.1; },
    rotulos,
  };
}

window.GuDev3D = { init };
