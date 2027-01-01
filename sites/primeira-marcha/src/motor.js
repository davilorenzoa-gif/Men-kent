import { WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Vector3, Vector4, Matrix4, Color, TextureLoader, Texture, RepeatWrapping, ClampToEdgeWrapping, SRGBColorSpace, NoColorSpace, LinearMipmapLinearFilter, PMREMGenerator, AgXToneMapping, WebGLRenderTarget, DirectionalLight, PointLight, MathUtils } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as Mu from './mundo.js'; import { carro } from './carro.js'; import { cenas, HORAS } from './roteiro.js';
import BIN from '../assets/terreno.bin'; import META from '../assets/terreno.json'; import GLB from '../assets/fusca.glb';
import iA from '../assets/atlas.webp'; import iN from '../assets/atlas-n.webp'; import iR from '../assets/rocha.webp'; import iC from '../assets/chao.webp'; import iP from '../assets/pista.webp'; import iX from '../assets/ruido.webp'; import iK from '../assets/copas.webp'; import iL from '../assets/copas-n.webp';

const { lerp, clamp, smoothstep } = MathUtils, V = (x, y, z) => new Vector3(x, y, z);
const tex = async (b, rep, r) => { const im = await createImageBitmap(new Blob([b], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); const t = new Texture(im); t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = NoColorSpace; t.wrapS = t.wrapT = rep ? RepeatWrapping : ClampToEdgeWrapping; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; };
const respira = () => new Promise(r => setTimeout(r));

export async function liga({ canvas, celular, passo = () => {} }) {
  const r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = AgXToneMapping; r.outputColorSpace = SRGBColorSpace; r.autoClear = false;
  const u = v => ({ value: v }), RT = new WebGLRenderTarget(512, 512);
  const U = { uCam: u(V()), uSun: u(V(0, -1, 0)), uSunC: u(new Color()), uZen: u(new Color()), uHor: u(new Color()), uGlow: u(new Color()), uLampC: u(new Color()), uFar: u(V()), uFarD: u(V(0, 0, 1)), uCarro: u(V()), uAmb: u(1), uStar: u(1), uHaze: u(.00006), uT: u(0), uOnda: u(-50), uFarI: u(1), uSunT: u(-1), uBrumaLuz: u(0), uNuv: u(new Vector4(1200, 16, 0, 160)), uPx: u(800), uSombM: u(new Matrix4()), uBase: u(new Vector4(0, 0, 0, 1)), tSomb: u(RT.texture), tRuido: u(null), tRocha: u(null), tChao: u(null), tPista: u(null), tAtlas: u(null), tAtlasN: u(null), tCopas: u(null), tCopasN: u(null) };
  const nomes = ['tRuido', 'tRocha', 'tChao', 'tPista', 'tAtlas', 'tAtlasN', 'tCopas', 'tCopasN']; (await Promise.all([[iX, 1], [iR, 1], [iC, 1], [iP, 1], [iA, 0], [iN, 0], [iK, 1], [iL, 1]].map(a => tex(a[0], a[1], r)))).forEach((t, i) => U[nomes[i]].value = t);
  passo(.25); await respira();
  const t = Mu.abreTerreno(BIN, META); await respira();
  t.luzes = Mu.luzes(t); const cena = new Scene(), chao = Mu.terreno(t, U); passo(.4); await respira();
  // grade de altura e de horizonte do sol, pra câmera não entrar no morro
  const CE = 5, x0 = -1700, z0 = -820, gw = 600, gh = 340, GH = new Float32Array(gw * gh).fill(-1), GS = new Uint8Array(gw * gh);
  for (let q = 0; q < t.idx.length; q += 3) { const a = t.idx[q], b = t.idx[q + 1], c = t.idx[q + 2], X = [t.x[a], t.x[b], t.x[c]], Z = [t.z[a], t.z[b], t.z[c]]; const ia = Math.max(0, Math.ceil((Math.min(...X) - x0) / CE)), ib = Math.min(gw - 1, Math.floor((Math.max(...X) - x0) / CE)), ja = Math.max(0, Math.ceil((Math.min(...Z) - z0) / CE)), jb = Math.min(gh - 1, Math.floor((Math.max(...Z) - z0) / CE)); if (ia > ib || ja > jb) continue; const D = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]); for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib; i++) { const px = x0 + i * CE, pz = z0 + j * CE, w = ((Z[1] - Z[2]) * (px - X[2]) + (X[2] - X[1]) * (pz - Z[2])) / D, v = ((Z[2] - Z[0]) * (px - X[2]) + (X[0] - X[2]) * (pz - Z[2])) / D; if (w < -.001 || v < -.001 || w + v > 1.001) continue; GH[j * gw + i] = w * t.y[a] + v * t.y[b] + (1 - w - v) * t.y[c]; GS[j * gw + i] = w * t.hor[a] + v * t.hor[b] + (1 - w - v) * t.hor[c]; } }
  const am = (G, x, z) => { const a = clamp((x - x0) / CE, 0, gw - 1.01), b = clamp((z - z0) / CE, 0, gh - 1.01), i = a | 0, j = b | 0, f = a - i, g = b - j, k = j * gw + i; return lerp(lerp(G[k], G[k + 1], f), lerp(G[k + gw], G[k + gw + 1], f), g); };
  const altura = (x, z) => am(GH, x, z); t.hp = (x, z) => am(GS, x, z) / 255;
  await respira(); const pi = Mu.pista(t, U); await respira(); const po = Mu.postes(t, U), ma = Mu.mata(t, U, celular ? .62 : 1); passo(.6); await respira();
  const ceu = Mu.ceuMalha(U); cena.add(chao, pi, po, ma, ceu);
  const glb = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(GLB.buffer.slice(GLB.byteOffset, GLB.byteOffset + GLB.byteLength), ''); const fu = carro(glb, U); cena.add(fu); passo(.8); await respira();
  const sol = new DirectionalLight(0xffffff, 0), p1 = new PointLight(0xffa040, 0, 40, 1.7), p2 = p1.clone(), p3 = p1.clone(); cena.add(sol, sol.target, p1, p2, p3);
  const cam = new PerspectiveCamera(40, 1, .25, 26000), so = new OrthographicCamera(-4, 4, 4, -4, 1, 60);
  // reflexo: céu + chão escuro, refeito quando a luz muda
  const pm = new PMREMGenerator(r), cEnv = new Scene(); cEnv.add(Mu.ceuMalha(U)); let env = null, envK = '';
  const P = t.pista, tam = (P.n - 1) * 2;
  const naPista = (s, o = 0) => { s = clamp(s, 0, tam - .01) / 2; const i = s | 0, f = s - i, k = a => lerp(a[i], a[i + 1], f), nx = lerp(P.N[i][0], P.N[i + 1][0], f), nz = lerp(P.N[i][1], P.N[i + 1][1], f); return V(k(P.x) + nx * o, k(P.y) + .02, k(P.z) + nz * o); };
  const dirSuave = (s, e) => { const a = naPista(s - e), b = naPista(s + e); return b.sub(a).normalize(); };

  let W = 1, H = 1; const mede = () => { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; const q = Math.min(devicePixelRatio || 1, celular ? 1.5 : 1.75) * esc; r.setPixelRatio(q); r.setSize(W, H, false); cam.aspect = W / H; U.uPx.value = H * q; }; let esc = 1;
  const K = k => { const a = HORAS; let i = 0; while (i < a.length - 2 && k > a[i + 1].h) i++; const A = a[i], B = a[i + 1], f = clamp((k - A.h) / (B.h - A.h), 0, 1); return { A, B, f, n: x => lerp(A[x], B[x], f), c: (x, o) => o.copy(A[x]).lerp(B[x], f) }; };
  const E = { tinta: new Color('#9c0c07'), tAlvo: new Color('#9c0c07'), onda: -60, s: 0, sAnt: 0, giro: 0, vel: 0, freio: .25 };
  const api = { roteiro: cenas, U, E, cam, naPista, altura, tam, postes: po.L, P, r, cena, mata: ma, info: {},
    cor(h) { E.tAlvo.set(h); }, mede, escala(x) { esc = x; mede(); },
    quadro(p, tempo, dt, hx = null, giroCam = [0, 0]) {
      const C = (api.cenas || cenas)(p, api, W / H, tempo), s = C.s; U.uT.value = tempo; E.onda = C.onda; U.uOnda.value = C.onda;
      const ds = s - E.sAnt; E.sAnt = s; const vv = dt > 0 ? clamp(ds / dt, -40, 40) : 0; E.vel += (vv - E.vel) * (1 - Math.exp(-dt * 6)); E.giro -= clamp(ds, -3, 3) / .315; fu.U.uGiro.value = E.giro; fu.U.uVel.value = Math.abs(E.vel);
      E.freio += ((Math.abs(E.vel) < .4 ? 1 : .3) - E.freio) * (1 - Math.exp(-dt * 5)); fu.U.uFreio.value = E.freio; E.tinta.lerp(E.tAlvo, 1 - Math.exp(-dt * 7)); fu.U.uTinta.value.copy(E.tinta);
      // hora do dia
      const h = hx ?? C.h, k = K(h), el = MathUtils.degToRad(k.n('el')), az = MathUtils.degToRad(80); U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); U.uSunT.value = Math.tan(el);
      k.c('zen', U.uZen.value); k.c('hor', U.uHor.value); k.c('glow', U.uGlow.value); k.c('sol', U.uSunC.value); U.uAmb.value = k.n('amb'); U.uStar.value = k.n('est'); U.uHaze.value = k.n('haze'); r.toneMappingExposure = k.n('exp'); const lp = k.n('lamp'); U.uLampC.value.setRGB(1, .53, .17).multiplyScalar(lp);
      U.uNuv.value.set(C.nuv[0], C.nuv[1], C.nuv[2], C.nuv[3]); U.uBrumaLuz.value = C.bruma || 0;
      // carro
      const a = naPista(s + 1.2, 1.75), b = naPista(s - 1.2, 1.75), d = a.clone().sub(b).normalize(), pos = a.clone().add(b).multiplyScalar(.5);
      fu.position.copy(pos); fu.rotation.set(0, 0, 0); fu.rotation.order = 'YXZ'; fu.rotation.y = Math.atan2(d.x, d.z); fu.rotation.x = -Math.asin(d.y); const d2 = dirSuave(s + 3, 2), cv = d.x * d2.z - d.z * d2.x; const inc = clamp(-cv * Math.abs(E.vel) * .012, -.05, .05); fu.corpo.rotation.z = inc + Math.sin(tempo * 47) * .0006; fu.corpo.position.y = Math.sin(tempo * 9 + s) * .004 * Math.min(1, Math.abs(E.vel) / 4); fu.updateMatrixWorld(true); fu.U.uInv.value.copy(fu.matrixWorld).invert();
      U.uCarro.value.copy(pos).y += .8; U.uBase.value.set(pos.x, pos.z, d.x, d.z); U.uFar.value.copy(pos).addScaledVector(d, 1.75).y += .72; U.uFarD.value.copy(d).y -= .075; U.uFarD.value.normalize(); const fl = C.farol * k.n('farol'); U.uFarI.value = 4.5 * fl; fu.U.uLuzes.value = fl; fu.extras[1].visible = fu.extras[2].visible = fl > .02;
      // câmera
      cam.fov = C.fov; cam.position.copy(C.pos); const g = altura(C.pos.x, C.pos.z) + (C.folga ?? 1.1); if (cam.position.y < g) cam.position.y = g; cam.near = C.perto || .25; cam.lookAt(C.olha); if (C.rola) cam.rotateZ(C.rola); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); U.uCam.value.copy(cam.position);
      // luzes do carro
      const svis = h => { const H = Math.tan(h * 1.2 - .2); return smoothstep(U.uSunT.value, H - .02, H + .05) * smoothstep(U.uSun.value.y, -.01, .03); }; const sv = svis(t.hp(pos.x, pos.z));
      sol.color.copy(U.uSunC.value); sol.intensity = 2.6 * sv; sol.position.copy(pos).addScaledVector(U.uSun.value, 30); sol.target.position.copy(pos); sol.target.updateMatrixWorld();
      const q0 = Math.round(s / Mu.ENTRE); [p1, p2, p3].forEach((l, i) => { const q = po.L[clamp(q0 + i - 1, 0, po.L.length - 1)]; l.position.set(q.lx, q.ly, q.lz); l.intensity = 95 * lp * smoothstep(C.onda - q.s, -12, 12); });
      const perto = cam.position.distanceTo(pos) < 400;
      const ek = [h.toFixed(1), Math.round(C.nuv[2] * 300), Math.round((C.nuv[0] - pos.y) / 40)].join(); if (ek !== envK && perto) { envK = ek; const cc = U.uCam.value.clone(); U.uCam.value.copy(pos).y += 1; const n = pm.fromScene(cEnv, 0, .1, 200); env && env.dispose(); env = n; cena.environment = n.texture; U.uCam.value.copy(cc); }
      cena.environmentIntensity = lerp(.9, .5, lp);
      // sombra do carro
      so.position.copy(pos).addScaledVector(U.uSun.value, 25); so.lookAt(pos); so.updateMatrixWorld(true); U.uSombM.value.multiplyMatrices(so.projectionMatrix, so.matrixWorldInverse);
      if (sv > .01 && perto) { const vis = cena.children.map(o => o.visible); cena.children.forEach(o => o.visible = o === fu); fu.extras.forEach(o => { o.userData.v = o.visible; o.visible = false; }); cena.overrideMaterial = fu.preto; r.setRenderTarget(RT); r.setClearColor(0, 1); r.clear(); r.render(cena, so); r.setRenderTarget(null); cena.overrideMaterial = null; cena.children.forEach((o, i) => o.visible = vis[i]); fu.extras.forEach(o => o.visible = o.userData.v); } else { r.setRenderTarget(RT); r.setClearColor(0, 1); r.clear(); r.setRenderTarget(null); }
      fu.visible = perto; api.info = { mata: ma.escolhe(cam, celular ? 420 : 620), s, h, sv, alt: pos.y, vel: Math.abs(E.vel) };
      r.clear(); r.render(cena, cam); return api.info;
    } };
  mede(); passo(1); return api;
}
