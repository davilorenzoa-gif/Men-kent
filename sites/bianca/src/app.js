import * as T from 'three';
import { BONECOS, LETRAS } from './textos.js';
import { fx, banda, abre as abreSom, silencia } from './som.js';
import { estudio, letra, plastico, boneco, aceso, olha, capsula, maquina, etiqueta, vidro, AMARELO, COBALTO, CREME, TINTA } from './pecas.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const $ = s => document.querySelector(s), D = document.documentElement, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, faixa = (x, a, b) => lim((x - a) / (b - a)), suave = t => t * t * (3 - 2 * t), sai = t => 1 - (1 - t) ** 3, entra = t => t * t * t;
const mola = t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; }, quica = t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; };

// ---------- guardado ----------
const CH = 'maquina-da-bianca'; let tem = []; try { tem = JSON.parse(localStorage.getItem(CH) || '[]').filter(i => BONECOS.some(b => b.id === i)); } catch (e) {}
const guarda = () => { try { localStorage.setItem(CH, JSON.stringify(tem)); } catch (e) {} };

function comeca() {
  const cv = $('#cena'); let R;
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { D.classList.remove('js'); return; }
  let dpr = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.75 : 2);
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.07; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.setClearColor(0, 0);
  const C = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .04, 60); C.environment = estudio(R); C.environmentIntensity = .62; C.add(cam);
  const sol = new T.DirectionalLight('#fff4dc', 2.3); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; C.add(sol, sol.target);

  // ---------- máquina e chão ----------
  const M = maquina(LETRAS); C.add(M.G); const { GY, GR } = M;
  const chao = new T.Mesh(new T.PlaneGeometry(30, 16), new T.ShadowMaterial({ color: '#7a4a00', opacity: .3 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; C.add(chao);
  // ---------- cápsulas: bolinhas com física simples dentro do globo ----------
  const r = .325, cores = ['#ff9340', '#12b3a6', '#4cbcff', '#ffb3cf', '#a5e0bd', '#fff6df', '#7f63f5'], B = [];
  const novaB = (cor, x, y, z, extra) => { const g = capsula(cor, !extra.letra); g.scale.setScalar(r); M.G.add(g); const b = { g, cor, p: new T.Vector3(x, y, z), a: new T.Vector3(x, y, z), viva: true, ...extra }; g.quaternion.setFromEuler(new T.Euler(Math.random() * 6, Math.random() * 6, 0)); B.push(b); return b; };
  let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  BONECOS.forEach((b, i) => { const o = novaB(b.cor, (rnd() - .5) * 1.2, GY - .5 + rnd() * .8, (rnd() - .5) * 1.2, { boneco: b.id }); if (tem.includes(b.id)) { o.viva = false; o.g.visible = false; } });
  for (let i = 0; i < 9; i++) novaB(cores[i % 7], (rnd() - .5) * 1.2, GY - .6 + rnd() * .9, (rnd() - .5) * 1.2, {});
  const tv = new T.Vector3(), tv2 = new T.Vector3(), tq = new T.Quaternion(), camLocal = new T.Vector3(0, 99, 0);
  function passo(dt) { // Verlet: gravidade, colisão entre cápsulas, parede do globo e a câmera empurrando
    for (const b of B) { if (!b.viva || b.puxa) continue; tv.subVectors(b.p, b.a).multiplyScalar(.988); const v = tv.length(); if (v > .12) tv.multiplyScalar(.12 / v); b.a.copy(b.p); b.p.add(tv); b.p.y -= 9.8 * dt * dt; }
    for (let k = 0; k < 5; k++) {
      for (let i = 0; i < B.length; i++) { const a = B[i]; if (!a.viva || a.puxa) continue;
        for (let j = i + 1; j < B.length; j++) { const c = B[j]; if (!c.viva || c.puxa) continue; tv.subVectors(a.p, c.p); const d = tv.length() || .001; if (d < 2 * r) { tv.multiplyScalar((2 * r - d) / d * .48); a.p.add(tv); c.p.sub(tv); } }
        tv.subVectors(a.p, camLocal); const dc = tv.length(); if (dc < r + .5) a.p.add(tv.multiplyScalar((r + .5 - dc) / dc));
        tv.set(a.p.x, a.p.y - GY, a.p.z); const d = tv.length(), m = GR - r - .02; if (d > m) { tv.multiplyScalar(m / d); a.p.set(tv.x, tv.y + GY, tv.z); }
      }
    }
    for (const b of B) if (b.viva && !b.puxa) { tv.subVectors(b.p, b.a); const v = tv.length(); if (v > .0006) { tv2.set(tv.z, 0, -tv.x); const w = tv2.length(); if (w > 1e-6) b.g.quaternion.premultiply(tq.setFromAxisAngle(tv2.divideScalar(w), w / r)); } b.g.position.copy(b.p); }
  }
  const chacoalha = f => B.forEach(b => { if (b.viva) b.a.add(tv.set((Math.random() - .5) * f, -Math.random() * f * .8, (Math.random() - .5) * f)); });

  // ---------- letras: nascem no alto, viram cápsula e caem na máquina ----------
  const azul = plastico(COBALTO, { roughness: .24, clearcoat: 1 }), HY = 13.2;
  const letras = [...LETRAS].map((ch, i) => { const m = letra(ch, 1.5, azul), G = new T.Group(); m.castShadow = true; G.add(m); C.add(G); const b = novaB([COBALTO, CREME][i % 2], 0, GY + 1, 0, { letra: 1, viva: false }); b.g.visible = false; b.g.quaternion.identity(); const mini = new T.Mesh(m.geometry, azul); mini.scale.setScalar(.58); b.g.add(mini); mini.visible = false; b.mini = mini;
    return { G, m, b, w: m.userData.w, casa: new T.Vector3(), o: new T.Vector3(), v: new T.Vector3(), rz: 0, vr: 0, ry: 0, i }; });

  // ---------- túnel por dentro do corpo ----------
  const tunel = new T.Group(); C.add(tunel); { const s = document.createElement('canvas'); s.width = 8; s.height = 512; const x = s.getContext('2d'); x.fillStyle = COBALTO; x.fillRect(0, 0, 8, 512); x.fillStyle = '#ffc61a'; x.fillRect(0, 60, 8, 34); x.fillStyle = '#fff6df'; x.fillRect(0, 300, 8, 12); const t = new T.CanvasTexture(s); t.colorSpace = T.SRGBColorSpace; t.wrapT = T.RepeatWrapping; t.repeat.set(1, 7); t.anisotropy = 8;
    const tb = new T.Mesh(new T.CylinderGeometry(.79, 1.7, 15, 48, 1, true), new T.MeshBasicMaterial({ map: t, side: T.BackSide, toneMapped: false })); tb.position.y = 2.86 - 7.5; tunel.add(tb); const tp = new T.Mesh(new T.CircleGeometry(1.75, 40), new T.MeshBasicMaterial({ color: COBALTO, toneMapped: false })); tp.rotation.x = -Math.PI / 2; tp.position.y = -12.1; tunel.add(tp);
    for (let i = 0; i < 20; i++) { const c = capsula(cores[i % 7]), a = i * 2.4, f = i > 12 ? 1 : 0; c.scale.setScalar(.2 + .02 * Math.min(i, 11)); f ? c.position.set((i % 2 ? 1 : -1) * (.45 + (i % 3) * .5), -13 - (i - 13) * .5, -2.4 - (i - 13) * .85) : c.position.set(Math.cos(a) * (.5 + i * .06), .6 - i * 1.02, Math.sin(a) * (.5 + i * .06)); c.userData.g = 1 + i % 3; tunel.add(c); } }

  // ---------- estante ----------
  const EY = -17, EZ = -15, est = new T.Group(); est.position.set(0, EY, EZ); C.add(est); const crm = plastico(CREME, { roughness: .5 }), vagas = [];
  const pratGeo = new RoundedBoxGeometry(1, .34, 1.7, 5, .07), prats = [];
  for (let i = 0; i < 4; i++) { const p = new T.Mesh(pratGeo, crm); p.castShadow = p.receiveShadow = true; est.add(p); prats.push(p); }
  const fundo = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ color: '#081763', opacity: .38 })); fundo.position.z = -1.05; fundo.receiveShadow = true; est.add(fundo);
  BONECOS.forEach((b, i) => { const g = boneco(b.id), pe = new T.Group(); pe.add(g); const pl = new T.Mesh(new T.PlaneGeometry(1.7, .27), new T.MeshBasicMaterial({ map: etiqueta(b.som, 1.7, .27, AMARELO, TINTA), toneMapped: false })); pl.position.set(0, -.17, .862); pe.add(pl); est.add(pe); vagas.push({ b, g, pe, pl, pulo: 0, giro: 0, tem: false, e: b.id === 'disco' ? .84 : b.id === 'cafe' || b.id === 'trofeu' ? .92 : 1 }); });
  function arruma() { const c = retrato ? 2 : 4, dx = retrato ? 2.35 : 2.45, dy = 2.55; prats.forEach((p, i) => { p.visible = i < 8 / c; p.scale.x = c * dx + .1; p.position.set(0, -i * dy - .17, 0); }); vagas.forEach((v, i) => v.pe.position.set((i % c - (c - 1) / 2) * dx, -(i / c | 0) * dy, 0)); est.userData = { h: (8 / c) * dy, w: c * dx, c, dy }; }
  function pintaEstante() { vagas.forEach(v => { const s = tem.includes(v.b.id); if (s !== v.tem || v.ini === undefined) { v.tem = s; v.ini = 1; aceso(v.g, s); } }); tem.forEach(i => banda.ligados.has(i) || calados.has(i) || banda.ligados.add(i)); botoes(); }
  const calados = new Set();

  // ---------- tela e câmera ----------
  let W = 1, H = 1, retrato = false, VH = 1, fim = 6; const tan = Math.tan(Math.PI / 12);
  function mede() {
    W = D.clientWidth; H = $('#regua').offsetHeight; VH = H; retrato = W / H < .82; cam.aspect = W / H; cam.updateProjectionMatrix(); R.setPixelRatio(dpr); R.setSize(W, H, false); arruma();
    const lin = retrato ? [[0, 1, 2], [3, 4, 5]] : [[0, 1, 2, 3, 4, 5]], alt = 1.62;
    letrasW = 0; lin.forEach((l, k) => { const g = .1, tot = l.reduce((s, i) => s + letras[i].w + g, -g); let x = -tot / 2; letrasW = Math.max(letrasW, tot); l.forEach(i => { const L = letras[i]; L.casa.set(x + L.w / 2, HY + (lin.length - 1) * alt / 2 - k * alt, 0); x += L.w + g; }); });
    palavra();
  }
  let letrasW = 6;
  const dist = (w, h) => Math.max(h / tan, w / (tan * cam.aspect));
  // cada quadro: [progresso, y, z, inclinação, deslocamento do alvo em fração da tela]
  function quadros() {
    const dh = dist(letrasW / 2 * 1.12 + .12, 2.4) + .3, dm = retrato ? dist(1.75, 5.1) : dist(3.4, 3.75), my = retrato ? 3.75 : 3.0, eh = est.userData.h, ew = est.userData.w;
    const de = retrato ? dist(ew / 2 + .15, eh / 2 * 1.62) : dist(ew / 2 + 1.9, eh / 2 * 1.36), ey = EY - eh / 2 + est.userData.dy - .25 - (retrato ? -.75 : .42);
    return [[0, HY - (retrato ? .4 : .25), dh, 0], [.35, HY - (retrato ? .4 : .25), dh, 0], [1.75, my, dm, 0], [2.7, my, dm, 0], [3.3, GY + .55, 3.1, -.14], [3.62, GY + .5, .55, -.75], [3.85, GY - .2, .02, -1.5], [4.5, -8.4, 0, -1.5], [4.82, -13, EZ + 8, -.8], [5.3, ey, EZ + de, 0], [9, ey, EZ + de, 0]];
  }
  let Q = []; const pos = { y: 0, z: 0, a: 0 };
  function camera(p) { let i = 0; while (i < Q.length - 2 && p > Q[i + 1][0]) i++; const a = Q[i], b = Q[i + 1], t = lim((p - a[0]) / (b[0] - a[0]));
    const q0 = Q[i - 1] || a, q3 = Q[i + 2] || b, h = k => { const d = b[0] - a[0], par = a[k] === b[k]; if (par) return a[k]; const tan1 = q0[k] === a[k] || q0 === a ? 0 : (b[k] - q0[k]) / (b[0] - q0[0]) * d, tan2 = q3[k] === b[k] || q3 === b ? 0 : (q3[k] - a[k]) / (q3[0] - a[0]) * d; const lm = 2.6 * Math.abs(b[k] - a[k]), m1 = Math.sign(tan1) === Math.sign(b[k] - a[k]) ? lim(tan1, -lm, lm) : 0, m2 = Math.sign(tan2) === Math.sign(b[k] - a[k]) ? lim(tan2, -lm, lm) : 0, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * b[k] + (t3 - t2) * m2; };
    pos.y = h(1); pos.z = h(2); pos.a = h(3); }

  // ---------- palco: a cápsula que saiu fica na frente da câmera ----------
  const palco = new T.Group(), giraP = new T.Group(); cam.add(palco); palco.add(giraP); palco.visible = false; const palcoLuz = new T.DirectionalLight('#fff', 0); palcoLuz.position.set(-3, 5, 4); palco.add(palcoLuz, palcoLuz.target);
  let estado = 'livre', atual = null, cap = null, bon = null, ryA = 0, ryV = 0, rxA = 0, some = 0;
  const anims = new Set(), anima = (ms, f, e = t => t) => new Promise(ok => { const t0 = performance.now(); anims.add({ t0, ms: RM ? Math.min(ms, 60) : ms, f, e, ok }); });
  const espera = ms => new Promise(ok => setTimeout(ok, RM ? 30 : ms));

  const misterio = plastico('#10163a', { roughness: .5 });
  // ---------- manivela ----------
  const mv = $('#manivela'); let ang = 0, angA = 0, volta = 0, dente = 0, pega = null, autom = false; const faltam = () => BONECOS.filter(b => !tem.includes(b.id));
  const aMouse = e => { const q = mv.getBoundingClientRect(); return Math.atan2(e.clientY - q.top - q.height / 2, e.clientX - q.left - q.width / 2); };
  function roda(d) { if (estado !== 'livre') return; d = Math.max(0, d); ang -= d; volta += d; const n = Math.floor(volta / (Math.PI / 6)); if (n !== dente) { dente = n; fx.cleque(); chacoalha(.035); navigator.vibrate && navigator.vibrate(6); } mv.style.setProperty('--v', lim(volta / 6.283)); if (volta >= 6.283) { volta = 0; dente = 0; pega = null; solta(); } }
  mv.addEventListener('pointerdown', e => { if (estado !== 'livre' || autom) return; abreSom(); pega = { a: aMouse(e), s: 0, id: e.pointerId }; mv.setPointerCapture(e.pointerId); mv.classList.add('pega'); });
  mv.addEventListener('pointermove', e => { if (!pega || pega.id !== e.pointerId) return; const a = aMouse(e); let d = a - pega.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; pega.a = a; pega.s += Math.abs(d); roda(Math.min(d, .9)); });
  const largou = () => { mv.classList.remove('pega'); if (pega && pega.s < .12) giraSo(); pega = null; }; mv.addEventListener('pointerup', largou); mv.addEventListener('pointercancel', () => { pega = null; mv.classList.remove('pega'); });
  mv.addEventListener('click', e => { if (e.detail === 0) giraSo(); });
  function giraSo() { if (autom || estado !== 'livre') return; autom = true; abreSom(); let u = 0; anima(950, t => { roda((t - u) * (6.2835 - 0)); u = t; }, suave).then(() => autom = false); }
  $('#gira').onclick = () => { if (!faltam().length) return vai(5.6); giraSo(); };

  const trava = v => { D.classList.toggle('travado', v); $('main').inert = v; };
  async function solta() {
    const f = faltam(); if (!f.length) { volta = 0; return vai(5.6); }
    estado = 'caindo'; trava(true); const resto = f.filter(b => b.id !== 'trofeu'), b = resto.length ? resto[Math.random() * resto.length | 0] : f[0]; atual = b;
    const q = B.find(x => x.boneco === b.id); q.puxa = 1; const de = q.g.position.clone(); chacoalha(.05);
    await anima(420, t => { q.g.position.set(mix(de.x, 0, t), mix(de.y, 2.2, t), mix(de.z, 0, t)); }, entra); q.viva = false; q.puxa = 0; q.g.visible = false;
    cap && giraP.remove(cap); cap = capsula(b.cor); cap.userData.rolo.visible = false; bon = boneco(b.id); aceso(bon, true); giraP.add(cap); const mis = boneco(b.id); aceso(mis, false); mis.userData.malha.material = misterio; mis.scale.setScalar(.72); mis.position.y = -.62; cap.add(mis); cap.userData.mis = mis; bon.visible = false; giraP.add(bon); palco.visible = true; giraP.rotation.set(0, 0, 0); ryA = rxA = ryV = 0;
    cam.updateMatrixWorld(); const ini = palco.worldToLocal(M.boca.clone()), chaoP = palco.worldToLocal(new T.Vector3(.25, .34, 3.0)); fx.cai();
    const s0 = .33; cap.scale.setScalar(s0); cap.position.copy(ini);
    await anima(620, t => { cap.position.lerpVectors(ini, chaoP, t); const y = mix(ini.y, chaoP.y, quica(t)); cap.position.y = y; cap.rotation.set(t * 5, 0, -t * 2); });
    const P = posP(); estado = 'fechada'; const r0 = cap.rotation.x;
    anima(700, t => { some = t; }, suave);
    await anima(760, t => { cap.position.lerpVectors(chaoP, P.c, t); cap.position.z += Math.sin(t * Math.PI) * .6; cap.scale.setScalar(mix(s0, P.r, t)); cap.rotation.set(mix(r0, .38, t), t * 6.283, mix(-2, -.22, t)); }, suave);
    estado = 'pronta'; $('#abre').hidden = false; $('#abre').focus({ preventScroll: true });
  }
  const posP = () => { const h = 8 * tan, w = h * cam.aspect; return { c: new T.Vector3(0, retrato ? h * .24 : .12, -8), r: Math.min(.98, w * .56), e: Math.min(retrato ? .93 : 1.28, w * .84), x: retrato ? 0 : -w * (cam.aspect < 1.7 ? .27 : .18), y: retrato ? h * .27 : .1 }; };
  $('#abre').onclick = async () => {
    if (estado !== 'pronta') return; estado = 'abrindo'; $('#abre').hidden = true; fx.abre(); navigator.vibrate && navigator.vibrate([12, 40, 24]);
    cap.userData.mis.visible = false; const u = cap.userData, P = posP(), b = atual, c0 = P.c.clone(); D.style.setProperty('--flt', b.tinta); D.style.setProperty('--plv', b.palavra || b.tinta); inunda(b.cor); palavra(b.nome); bon.visible = true; bon.scale.setScalar(.01); bon.position.set(0, 0, -8); palcoLuz.intensity = .5;
    const alt = (b.id === 'trofeu' ? 1.62 : 1.6) / 2; giraP.position.set(0, 0, 0);
    anima(800, t => { const k = sai(t); u.cima.position.set(k * 1.6, k * 4.6, k * .8); u.cima.rotation.set(-k * 2.4, 0, -k * 1.8); u.baixo.position.set(-k * 1.4, -k * 4.8 * t, k * .8); u.baixo.rotation.set(k * 1.5, 0, k * 1.6); cap.scale.setScalar(P.r * mix(1, .8, t)); });
    ryA = RM ? 0 : -5.4; anima(1250, t => { ryA = mix(-5.4, -.28, sai(t)); }); await espera(70);
    anima(760, t => { const s = P.e * mola(t); bon.scale.setScalar(Math.max(.01, s)); bon.userData.base = [mix(c0.x, P.x, suave(lim(t * 1.2))), mix(c0.y, P.y, t) - alt * P.e]; bon.position.set(bon.userData.base[0], bon.userData.base[1], -8); });
    bilhete(b); await espera(780); cap.visible = false; estado = 'aberta'; $('#guarda').focus({ preventScroll: true });
  };
  function bilhete(b) { const n = BONECOS.indexOf(b) + 1; $('#b-n').textContent = `nº ${n} de ${BONECOS.length}`; $('#b-t').textContent = b.titulo; $('#b-x').textContent = b.texto; $('#b-s').textContent = b.som; $('#guarda').textContent = faltam().length === 1 && !tem.includes(b.id) ? 'Guardar e ver a banda' : 'Guardar na estante'; $('#bilhete').classList.add('desce'); $('#bilhete').inert = false; setTimeout(fx.papel, 320); }
  $('#guarda').onclick = async () => {
    if (estado !== 'aberta') return; estado = 'guardando'; $('#bilhete').classList.remove('desce'); $('#bilhete').inert = true; if (!tem.includes(atual.id)) tem.push(atual.id); guarda(); conta(); palavra(''); fx.toc();
    const s = bon.scale.x, y = bon.position.y, x = bon.position.x; seca();
    await anima(520, t => { const k = entra(t); bon.position.set(mix(x, 0, k), mix(y, -5.5, k), mix(-8, -9, k)); ryV = 0; ryA += .12; bon.scale.setScalar(s * mix(1, .7, k)); });
    palco.visible = false; giraP.remove(cap, bon); cap = bon = null; palcoLuz.intensity = 0; pintaEstante(); anima(600, t => { some = 1 - t; }, suave); await espera(380); estado = 'livre'; trava(false); setTimeout(() => $('#gira').focus({ preventScroll: true }), 160);
    if (!faltam().length) setTimeout(() => vai(5.6, 3200), 350);
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && estado === 'aberta') $('#guarda').click(); });
  // círculo de cor que nasce na cápsula
  const pocas = $('#cor'); function inunda(c) { const P = posP(), i = document.createElement('i'), y = H / 2 - P.c.y / (8 * tan) * H / 2, k = (Math.hypot(W, H) * 2 + 60) / 200; i.style.cssText = `background:${c};left:${W / 2}px;top:${y}px`; pocas.append(i); i.animate([{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: `translate(-50%,-50%) scale(${k})` }], { duration: RM ? 1 : 750, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }); i.dataset.k = k; }
  function seca() { [...pocas.children].forEach(i => i.animate([{ transform: `translate(-50%,-50%) scale(${i.dataset.k})` }, { transform: 'translate(-50%,-50%) scale(0)' }], { duration: RM ? 1 : 620, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).finished.then(() => i.remove())); }
  let pal = ''; function palavra(t) {
    const cx = $('#palavra'); if (t === undefined) t = pal; else { const v = cx.lastElementChild; if (v) { [...v.children].forEach((l, i) => l.style.cssText = `transition-delay:${i * .02}s;transform:translateY(-115%)`); setTimeout(() => v.remove(), 800); } }
    if (!t) { pal = ''; return; } if (t === pal && cx.lastElementChild) cx.lastElementChild.remove(); const d = document.createElement('div'); d.innerHTML = [...t].map(l => `<span>${l}</span>`).join(''); d.style.fontSize = '100px'; cx.append(d); const larg = d.scrollWidth || 1; d.style.fontSize = Math.min(100 * W * .93 / larg, H * (retrato ? .26 : .5)) + 'px'; const ja = t === pal; pal = t;
    [...d.children].forEach((l, i) => { l.style.transform = ja ? 'none' : 'translateY(115%)'; l.style.transitionDelay = `${.12 + i * .035}s`; }); if (!ja) { d.offsetWidth; requestAnimationFrame(() => [...d.children].forEach(l => l.style.transform = 'none')); } }
  // girar o boneco com o dedo
  let arr = null; $('#arrasta').addEventListener('pointerdown', e => { if (estado === 'pronta') return $('#abre').click(); if (estado !== 'aberta') return; arr = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }); $('#arrasta').addEventListener('pointermove', e => { if (!arr) return; ryV = (e.clientX - arr.x) * .011; ryA += ryV; rxA = lim(rxA + (e.clientY - arr.y) * .005, -.4, .5); arr = { x: e.clientX, y: e.clientY }; }); ['pointerup', 'pointercancel'].forEach(k => $('#arrasta').addEventListener(k, () => arr = null));

  // ---------- atalho: soltar tudo ----------
  $('#tudo').onclick = () => { abreSom(); fx.cai(); faltam().forEach(b => { tem.push(b.id); const q = B.find(x => x.boneco === b.id); q.viva = false; q.g.visible = false; }); guarda(); conta(); pintaEstante(); vai(5.6, 3000); };
  $('#zera').onclick = () => { tem = []; guarda(); banda.para(); banda.ligados.clear(); calados.clear(); B.forEach(b => { if (b.boneco) { b.viva = true; b.g.visible = true; b.p.set((Math.random() - .5), GY + .4, (Math.random() - .5)); b.a.copy(b.p); } }); conta(); pintaEstante(); toque(); vai(2.2, 2400); };
  function conta() { const n = tem.length, t = BONECOS.length; $('#conta').textContent = n; $('#gira').textContent = n >= t ? 'Ver a banda' : 'Girar'; $('#tudo').hidden = n >= t; $('#t-maq').textContent = n >= t ? 'Acabou. Era tudo seu.' : n ? 'Mais uma volta.' : 'Gira a manivela.'; $('#t-est').textContent = n >= t ? 'Valeu por ser uma amiga tão boa.' : n ? 'A banda da Bianca' : 'A estante tá vazia'; $('#p-est').textContent = n >= t ? 'A banda toca pra você. Toca neles também.' : n ? `${t - n === 1 ? 'Falta 1 músico' : `Faltam ${t - n} músicos`} na máquina.` : 'Cada cápsula guarda um músico.'; $('#toca').hidden = !n; $('#volta').hidden = n >= t; $('#zera').hidden = n < t; }

  // ---------- botões por cima dos bonecos da estante ----------
  const cxB = $('#vagas'); vagas.forEach((v, i) => { const b = document.createElement('button'); b.type = 'button'; cxB.append(b); v.bt = b; b.onclick = () => { if (!v.tem) { avisa('Esse ainda tá na máquina.'); v.pulo = performance.now(); fx.toc(); return; } v.pulo = performance.now(); const L = banda.ligados; if (banda.on) { L.has(v.b.id) ? (L.delete(v.b.id), calados.add(v.b.id)) : (L.add(v.b.id), calados.delete(v.b.id)); } else { banda.prova(v.b.id); avisa(`${v.b.titulo}. ${v.b.texto}`); } botoes(); }; });
  function botoes() { vagas.forEach(v => { v.bt.setAttribute('aria-label', v.tem ? `${v.b.nome.toLowerCase()}, ${v.b.som}` : 'ainda na máquina'); v.tem ? v.bt.setAttribute('aria-pressed', banda.ligados.has(v.b.id)) : v.bt.removeAttribute('aria-pressed'); }); }
  let avT; function avisa(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('v'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('v'), 4200); }
  function toque() { D.classList.toggle('tocando', banda.on); $('#toca').textContent = banda.on ? 'Parar a banda' : 'Tocar a banda'; $('#toca').setAttribute('aria-pressed', banda.on); }
  $('#toca').onclick = () => { banda.on ? banda.para() : (tem.forEach(i => calados.has(i) || banda.ligados.add(i)), banda.liga()); toque(); botoes(); };
  $('#volta').onclick = () => vai(2.2, 2400); $('#desce').onclick = () => vai(2.2, 2600);
  let mudo = false; $('#som').onclick = e => { mudo = !mudo; silencia(mudo); e.currentTarget.setAttribute('aria-pressed', !mudo); e.currentTarget.textContent = mudo ? 'Som desligado' : 'Som ligado'; };
  document.addEventListener('visibilitychange', () => { if (document.hidden && banda.on) { banda.para(); toque(); } });

  // rolagem conduzida (qualquer gesto cancela)
  let ida = 0; function vai(p, ms = 1800) { const a = scrollY, b = p * VH, t0 = performance.now(), id = ++ida; if (RM) return scrollTo(0, b); (function k(n) { if (id !== ida) return; const t = lim((n - t0) / ms); scrollTo(0, mix(a, b, suave(t))); if (t < 1) requestAnimationFrame(k); })(t0); } ['wheel', 'touchstart'].forEach(k => addEventListener(k, () => ida++, { passive: true }));

  // ---------- dedo e mouse ----------
  let mx = 0, my = 0, sx = 0, sy = 0, segura = null; const raio = new T.Raycaster(), nd = new T.Vector2();
  const mira = e => { nd.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); raio.setFromCamera(nd, cam); };
  addEventListener('pointermove', e => { mx = e.clientX / W * 2 - 1; my = 1 - e.clientY / H * 2; if (segura) { mira(e); const k = (segura.z - raio.ray.origin.z) / raio.ray.direction.z, x = raio.ray.origin.x + raio.ray.direction.x * k, y = raio.ray.origin.y + raio.ray.direction.y * k, L = segura.L; const nx = x - segura.dx - L.casa.x, ny = y - segura.dy - L.casa.y; L.v.set((nx - L.o.x) * 26, (ny - L.o.y) * 26, 0); L.o.x = nx; L.o.y = ny; } }, { passive: true });
  cv.addEventListener('pointerdown', e => { mira(e); if (prog < .6) { const h = raio.intersectObjects(letras.map(l => l.m))[0]; if (h) { const L = letras.find(l => l.m === h.object); segura = { L, z: 0, dx: h.point.x - L.casa.x - L.o.x, dy: h.point.y - L.casa.y - L.o.y }; L.vr += (h.point.x - L.casa.x) * -5; L.v.z = 0; abreSom(); fx.boing(L.i); cv.style.cursor = 'grabbing'; } } else if (prog > 1.5 && prog < 3 && estado === 'livre' && raio.intersectObject(M.frente)[0]) { abreSom(); chacoalha(.13); fx.toc(); setTimeout(() => fx.toc(.6), 90); } });
  ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { if (segura) { const v = segura.L.v; v.clampLength(0, 16); v.y += 2.4; segura = null; cv.style.cursor = ''; } }));

  // ---------- laço ----------
  let prog = 0, ant = performance.now(), acum = 0, t0 = ant, lento = 0, quad = 0; const paineis = [...document.querySelectorAll('[data-de]')].map(e => ({ e, a: +e.dataset.de, b: +e.dataset.ate, on: null })), cBg = new T.Color(), cA = new T.Color(AMARELO), cB = new T.Color(COBALTO), pj = new T.Vector3();
  function por(el, v, lx, ly, yy = 0) { pj.copy(v).project(cam); el.style.transform = `translate(${((pj.x + 1) / 2 * W).toFixed(1)}px,${((1 - pj.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%)`; if (lx) { el.style.width = lx + 'px'; el.style.height = ly + 'px'; } }
  function laco(n) {
    requestAnimationFrame(laco); if (document.hidden) { ant = n; return; } const real = (n - ant) / 1000, dt = Math.min(.05, real); ant = n; const t = (n - t0) / 1000;
    if (++quad > 40 && quad < 400) { lento = lento * .95 + real * .05; if (lento > .034 && dpr > 1) { dpr = Math.max(1, dpr - .35); R.setPixelRatio(dpr); R.setSize(W, H, false); lento = .02; quad = 41; } }
    for (const a of anims) { const k = lim((n - a.t0) / a.ms); a.f(a.e(k)); if (k >= 1) { anims.delete(a); a.ok(); } }
    let alvo = Math.min(5.6, scrollY / VH); if (RM) { alvo = alvo < 1 ? 0 : alvo < 3.6 ? 2.2 : 5.5; prog = alvo; } else prog += (alvo - prog) * (1 - Math.exp(-dt * 9));
    if (Math.abs(alvo - prog) < .0004) prog = alvo; const p = prog; sx += (mx - sx) * (1 - Math.exp(-dt * 7)); sy += (my - sy) * (1 - Math.exp(-dt * 7));
    Q = quadros(); camera(p); const paralaxe = p < 3 ? 1 - faixa(p, 2.7, 3.3) : faixa(p, 5.1, 5.4), escala = pos.z > 0 && p < 3.4 ? pos.z : 8; cam.position.set(sx * .035 * escala * paralaxe, pos.y + sy * .02 * escala * paralaxe, pos.z); cam.rotation.set(pos.a - sy * .02 * paralaxe, sx * .035 * paralaxe, 0);
    const dentro = p > 3.3, tun = p > 3.35 && p < 5.2; cam.updateMatrixWorld(); camLocal.set(cam.position.x, cam.position.y, cam.position.z); if (p < 3.3 || p > 4.1) camLocal.y = 99;
    // fundo: amarelo → cobalto, trocado enquanto o túnel cobre a tela
    cBg.copy(cA).lerp(cB, faixa(p, 3.86, 3.95)); document.body.style.backgroundColor = cBg.getStyle(); D.classList.toggle('noite', p > 3.9);
    // máquina
    const vm = p < 4.4; M.G.visible = vm; chao.visible = vm && p < 3.8; M.G.position.y = -9.5 * some; M.G.position.x = !retrato ? 0 : 0; chao.position.y = 0; chao.material.opacity = .3 * (1 - some);
    if (vm) { angA += (ang - angA) * (1 - Math.exp(-dt * 24)); M.gira.rotation.z = angA; const ab = faixa(p, .75, 1.0) * (1 - faixa(p, 1.72, 1.9)) + faixa(p, 2.75, 3.0); M.tampa.position.y = GY + 1.33 + ab * 1.5; M.tampa.position.x = ab * 1.7; M.tampa.rotation.z = -ab * .9; M.frente.material.uniforms.op.value = 1 - faixa(p, 3.42, 3.6);
      acum = Math.min(acum + dt, .05); while (acum >= 1 / 90) { passo(1 / 90); acum -= 1 / 90; } }
    // letras
    for (const L of letras) {
      const i = L.i, ini = RM ? 1 : quica(lim((t - .25 - i * .09) / 1.05)), k = faixa(p, .3 + i * .1, 1.15 + i * .1), b = L.b;
      if (!(segura && segura.L === L)) { const K = 95, A = 7.5; L.v.x += (-K * L.o.x - A * L.v.x) * dt; L.v.y += (-K * L.o.y - A * L.v.y) * dt; L.o.x += L.v.x * dt; L.o.y += L.v.y * dt; } L.vr += (-70 * L.rz - 5.5 * L.vr - L.v.x * 1.6) * dt; L.rz += L.vr * dt;
      const fe = faixa(k, 0, .42), cai = faixa(k, .42, 1); L.G.visible = p < 3 && fe < 1; b.mini.visible = fe >= 1; b.g.visible = k > .02 && p < 4.2;
      if (L.G.visible) { const e = mix(1, .2, suave(fe)); L.G.position.set(L.casa.x + L.o.x * (1 - fe), L.casa.y + L.o.y * (1 - fe) + (1 - ini) * 7, L.casa.z); L.G.scale.setScalar(e); L.G.rotation.set(-sy * .16 + (1 - ini) * .6, sx * .28 + fe * 6.283, L.rz + Math.sin(t * 1.3 + i) * .012); const est2 = 1 + lim(Math.abs(L.v.y) * .012, 0, .12); L.G.scale.y *= est2; }
      if (k <= 0) { b.viva = false; continue; }
      if (k >= 1) { if (!b.viva) { b.viva = true; b.p.set((i % 3 - 1) * .3, GY + .95, (i % 2 - .5) * .4); b.a.copy(b.p); b.a.y += .05; b.fim = null; fx.toc(.5); } }
      else { if (b.viva) { b.viva = false; b.fim = b.g.position.clone(); } const dest = b.fim || tv2.set((i % 3 - 1) * .3, GY + .95, (i % 2 - .5) * .4), c = b.g; const ex = 1 - fe; c.scale.setScalar(mix(1.15, r, suave(fe))); c.userData.cima.position.set(0, ex * 3.2, 0); c.userData.baixo.position.set(0, -ex * 3.2, 0); c.userData.cima.rotation.x = ex * 1.2; c.userData.baixo.rotation.x = -ex * 1.2;
        const q = cai; tv.set(mix(L.casa.x, dest.x, sai(Math.min(1, q * 1.15))), mix(L.casa.y, dest.y, q * q * .75 + q * .25), dest.z * q); c.position.copy(tv); if (q > 0) c.quaternion.setFromEuler(new T.Euler(q * 4, 0, q * 3 * (i % 2 ? 1 : -1))); else c.quaternion.identity(); }
    }
    if (B[0] && p < 3 && tunel.visible) tunel.visible = false; tunel.visible = tun; if (tun) tunel.children.forEach((c, i) => { if (i > 1) { if (i > 14) c.scale.setScalar(.42 * (1 - faixa(p, 4.85, 5.1)) || .001); c.rotation.x = t * c.userData.g; c.rotation.z = t * .7; } });
    // estante
    est.visible = p > 4.15; const ba = banda.batida(); if (est.visible) vagas.forEach((v, i) => { const u = v.g.userData, lig = v.tem && banda.on && banda.ligados.has(v.b.id); let y = 0, e = 1, rz = 0, ry = 0; if (lig && ba) { const x = lim(ba.x), par = (ba.n + i) % 2 ? 1 : -1; y = Math.sin(x * Math.PI) * (i % 3 === 0 ? .2 : .1); e = 1 + (x < .16 ? -.12 * Math.sin(x / .16 * Math.PI) : .05 * Math.sin((x - .16) / .84 * Math.PI)); rz = par * .1 * Math.sin(x * Math.PI); ry = par * .22 * Math.sin(x * Math.PI); }
      if (v.pulo) { const x = (n - v.pulo) / 520; if (x < 1) { y += Math.sin(x * Math.PI) * .34; ry += v.tem ? suave(x) * 6.283 : Math.sin(x * 25) * .12; } else v.pulo = 0; }
      const nasce = lim((p - 4.75 - i * .03) / .3), s = v.e * (RM ? 1 : mola(nasce)) || .001; v.g.scale.set(s * (2 - e), s * e, s * (2 - e)); v.g.position.y = y; const pers = cam.position.x; v.g.rotation.set(-sy * .1, sx * .45 - (v.pe.position.x - sx * 4) * .035 + ry + (v.b.id === 'capivara' ? -.42 : 0), rz); v.pl.visible = v.tem; if (v.tem) olha(v.g, sx, sy, t); });
    if (p > 5) { const px = H / (2 * tan * (pos.z - EZ)); est.updateMatrixWorld(); const wv = new T.Vector3(); vagas.forEach(v => { v.pe.getWorldPosition(wv); wv.y += .8; const visto = estado === 'livre' && p > 5.15; v.bt.style.visibility = visto ? 'visible' : 'hidden'; por(v.bt, wv, 1.9 * px | 0, 1.95 * px | 0); }); }
    // palco
    if (palco.visible && bon) { ryV *= Math.pow(.93, dt * 60); if (!arr && estado === 'aberta') { ryA += ryV; rxA *= .96; } if (estado !== 'guardando' && bon.visible) { bon.rotation.set(rxA + .08 - sy * .08, ryA + sx * .2, 0); if (estado === 'aberta') { bon.position.y = bon.userData.base[1] + Math.sin(t * 2.1) * .035; } } else if (bon.visible) bon.rotation.y = ryA; if (estado === 'pronta' && cap) { cap.rotation.z = -.22 + Math.sin(t * 13) * .07 * Math.max(0, Math.sin(t * 2.6)); cap.position.y = posP().c.y + Math.sin(t * 2) * .03; } olha(bon, sx, sy, t); }
    // luz segue o cenário
    const ly = p < 4 ? mix(HY, 3, faixa(p, .4, 1.6)) : EY - 2, lz = p < 4 ? 0 : EZ; sol.position.set(-5, ly + 9, lz + 8.5); sol.target.position.set(0, ly - .5, lz); const sc = sol.shadow.camera, ta = p < 4 ? 5.4 : retrato ? 7 : 6.6; if (sc.right !== ta) { sc.left = sc.bottom = -ta; sc.right = sc.top = ta; sc.near = .5; sc.far = 32; sc.updateProjectionMatrix(); } sol.color.set(p < 4 ? '#fff4dc' : '#ffffff');
    // manivela em HTML por cima da de verdade
    const am = p > 1.65 && p < 2.85 && estado === 'livre'; mv.style.visibility = am ? 'visible' : 'hidden'; if (am) { M.knob.getWorldPosition(pj); const w = pj.clone(), q = Math.max(112, 1.36 * H / (2 * tan * (cam.position.z - w.z))) | 0; por(mv, w, q, q); }
    for (const q of paineis) { const on = p >= q.a && p <= q.b && estado === 'livre'; if (on !== q.on) { q.on = on; q.e.classList.toggle('on', on); q.e.inert = !on; } }
    R.render(C, cam);
  }
  addEventListener('resize', mede); mede(); conta(); pintaEstante(); for (let i = 0; i < 160; i++) passo(1 / 90);
  window.__b = { vai, letras, get p() { return prog; }, get estado() { return estado; }, solta, get tem() { return tem; }, R };
  Q = quadros(); camera(0); cam.position.set(0, pos.y, pos.z); R.compile(C, cam); t0 = ant = performance.now(); D.classList.add('pronto'); requestAnimationFrame(n => { t0 = ant = n; laco(n); });
}
// as etiquetas da máquina são desenhadas com a fonte, então ela vem antes
Promise.race([document.fonts.load('40px Bagel', 'BIANCA'), new Promise(ok => setTimeout(ok, 2500))]).then(comeca, comeca);
