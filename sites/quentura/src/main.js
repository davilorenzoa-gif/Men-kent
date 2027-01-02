import * as T from 'three';
import { COMUM, VERT } from './glsl.js';
import { rota, cidade, moto, mistura } from './cidade.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), faixa = (x, a, b) => lim((x - a) / (b - a)), suave = t => t * t * t * (t * (t * 6 - 15) + 10), passo = (x, a, b) => suave(faixa(x, a, b));
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const trilho = $('#viagem'), tela = $('#cena'), raiz = document.documentElement;
const ASSET = n => (window.ARQ && window.ARQ[n]) || `img/${n}.webp`;
const carrega = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = ASSET(n); });

/* ---------- calor do dedo: grade pequena que espalha e esfria ---------- */
function Calor(nx) {
  let ny = 1, a = new Float32Array(1), b = a, px = null;
  return {
    get nx() { return nx; }, get ny() { return ny; }, get v() { return a; },
    mede(asp) { ny = Math.max(8, Math.round(nx / asp)); a = new Float32Array(nx * ny); b = new Float32Array(nx * ny); },
    toca(x, y, f = .5, raio = 5) { // x,y em 0..1, y de cima
      const X = x * nx, Y = y * ny, p = px || [X, Y], n = Math.min(24, Math.ceil(Math.hypot(X - p[0], Y - p[1]) / 2) + 1);
      for (let k = 1; k <= n; k++) { const cx = mistura(p[0], X, k / n), cy = mistura(p[1], Y, k / n), r = raio; for (let j = Math.max(1, cy - r | 0); j < Math.min(ny - 1, cy + r + 1); j++) for (let i = Math.max(1, cx - r | 0); i < Math.min(nx - 1, cx + r + 1); i++) { const d = ((i - cx) ** 2 + (j - cy) ** 2) / (r * r); if (d < 1) a[j * nx + i] = Math.min(1, a[j * nx + i] + f * (1 - d) ** 2 / Math.sqrt(n)); } }
      px = [X, Y];
    },
    solta() { px = null; },
    passa(esfria) { let m = 0; for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i, q = (a[k] * 4 + a[k - 1] + a[k + 1] + a[k - nx] + a[k + nx]) / 8 * esfria; b[k] = q < .004 ? 0 : q; if (q > m) m = q; } [a, b] = [b, a]; return m; },
  };
}

/* ---------- cena ---------- */
const TAN = Math.tan(16 * Math.PI / 180);
async function cena() {
  const gl = new T.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.setClearColor(new T.Color().setRGB(.035, .012, .1, T.LinearSRGBColorSpace), 1);
  const [imP, imK] = await Promise.all([carrega('heroi'), carrega('papelao'), document.fonts.load('900 100px Anybody')]);
  const tex = (i, rep) => { const t = new T.Texture(i); t.colorSpace = T.NoColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t; };
  const cal = Calor(96), calT = new T.DataTexture(new Uint8Array(4), 1, 1, T.RedFormat);
  const U = { uRes: { value: new T.Vector2() }, uCen: { value: new T.Vector2() }, uCal: { value: calT }, uTermo: { value: 0 }, uTempo: { value: 0 }, uD: { value: 1 }, uS: { value: 0 }, uPz: { value: tex(imP) }, uKr: { value: tex(imK, true) }, uAb: { value: 1 }, uTam: { value: null }, uRot: { value: 0 }, uGiro: { value: 0 } };
  const S = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .05, 4000); cam.rotation.order = 'YXZ';
  const mat = (frag, x = {}) => new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, side: T.DoubleSide, fragmentShader: COMUM + 'uniform sampler2D uPz,uKr,uTam;uniform float uAb,uRot,uGiro;varying vec3 vL,vN,vW,vNL;varying vec2 vUv;' + frag, ...x });
  const leva = new T.Group(); S.add(leva);          // tudo que anda com a moto; a origem é o centro da pizza

  // ---- caixa de papelão
  const LUZ = `float luz(vec3 n){return .50+.56*max(0.,dot(n,normalize(vec3(-.35,.9,.25))));}`;
  const mBase = mat(LUZ + `void main(){ vec3 n=normalize(gl_FrontFacing?vN:-vN); vec2 q=abs(vNL.y)>.5?vL.xz:vec2(vL.x+vL.z,vL.y);
      vec3 k=texture2D(uKr,q*3.2).rgb*luz(n); float r=length(vL.xz-vec2(-.006,.008)); float b=max(abs(vL.x),abs(vL.z));
      if(vNL.y>.5&&vL.y<0.){ k*=mix(.30,1.,smoothstep(.168,.212,r)); k*=mix(.62,1.,smoothstep(.2,.165,b)); k=mix(k,k*vec3(.80,.66,.45),.55*smoothstep(.45,.75,fbm(vL.xz*26.))*smoothstep(.215,.185,r)); }
      k*=mix(.10,1.,uAb); float t=.80-.9*max(0.,r-.18)+(fbm(vL.xz*40.)-.5)*.05; gl_FragColor=saida(k,t); }`);
  const caixa = new T.Group(); leva.add(caixa);
  const bloco = (w, h, d, x, y, z, m, pai) => { const e = new T.Mesh(new T.BoxGeometry(w, h, d).translate(x, y, z), m); e.frustumCulled = false; pai.add(e); return e; };
  bloco(.4, .003, .4, 0, -.014, 0, mBase, caixa);
  for (const [w, d, x, z] of [[.4, .003, 0, .2], [.4, .003, 0, -.2], [.003, .4, .2, 0], [.003, .4, -.2, 0]]) bloco(w, .042, d, x, .007, z, mBase, caixa);
  // ---- tampa: o nome está impresso dentro dela
  const cv = document.createElement('canvas'); cv.width = cv.height = 1400; const cx = cv.getContext('2d');
  { cx.clearRect(0, 0, 1400, 1400); cx.fillStyle = '#000'; cx.textBaseline = 'alphabetic';
    const linha = (t, y, larg, alt) => { cx.font = '900 400px Anybody'; try { cx.fontStretch = 'extra-expanded'; } catch { } const m = cx.measureText(t), a = m.actualBoundingBoxAscent; cx.save(); cx.translate(88, y); cx.scale(larg / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft), alt / a); cx.fillText(t, m.actualBoundingBoxLeft, 0); cx.restore(); };
    linha('QUEN', 470, 1224, 372); linha('TURA', 890, 1224, 372); }
  U.uTam.value = tex(cv); U.uTam.value.generateMipmaps = true; U.uTam.value.minFilter = T.LinearMipmapLinearFilter;
  const mTampa = mat(LUZ + `void main(){ vec3 n=normalize(gl_FrontFacing?vN:-vN); bool dentro=vNL.y<-.5; vec2 q=abs(vNL.y)>.5?vL.xz:vec2(vL.x+vL.z,vL.y);
      vec3 k=texture2D(uKr,q*3.2+.37).rgb*luz(n); float dx=vL.x/.4, dz=(-vL.z-.2)/.4;
      vec2 uv=uRot>.5?vec2(.5-dz,.5-dx):vec2(.5-dx,.5+dz); float r=length(vec2(vL.x,vL.z+.2));
      if(dentro){ k*=1.05; k=mix(k,k*vec3(.86,.76,.60),.5*smoothstep(.19,.15,r)*smoothstep(.40,.72,fbm(vL.xz*15.+3.)));
        float a=texture2D(uTam,uv).a*(.90+.10*vn(vL.xz*900.)); k=mix(k,vec3(.155,.045,.235)*luz(n),a*.96); k*=mix(.25,1.,smoothstep(0.,.5,uAb)); }
      float miolo=smoothstep(.205,.09,r); float t=dentro?.50+.16*miolo+(fbm(vL.xz*30.)-.5)*.08-.10*texture2D(uTam,uv).a : .40+.50*miolo*(1.-uAb)+(fbm(vL.xz*24.)-.5)*.10;
      gl_FragColor=saida(k,t); }`);
  const tampa = new T.Group(); tampa.position.set(0, .0285, .2); caixa.add(tampa);
  bloco(.404, .003, .4, 0, 0, -.2, mTampa, tampa); bloco(.404, .034, .003, 0, -.017, -.4, mTampa, tampa); for (const l of [-1, 1]) bloco(.003, .034, .4, .202 * l, -.017, -.2, mTampa, tampa);
  // ---- pizza: foto real sobre um disco com borda alta
  const gz = new T.RingGeometry(.0001, .183, 110, 30).rotateX(-Math.PI / 2); { const p = gz.attributes.position; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)) / .183; p.setY(i, .003 + .012 * Math.exp(-(((r - .93) / .07) ** 2)) - .010 * faixa(r, .96, 1)); } gz.computeVertexNormals(); }
  const pizza = new T.Mesh(gz, mat(`void main(){ vec2 uv=.5+vec2(vL.x,-vL.z)/.366; vec4 f=texture2D(uPz,uv); if(f.a<.5)discard; float l=dot(f.rgb,vec3(.3,.6,.1)),r=length(vL.xz)/.183;
      vec3 n=normalize(vN); vec3 k=f.rgb*(.93+.55*max(0.,dot(n,normalize(vec3(-.5,.75,.35)))-.55))*mix(.08,1.,uAb); float t=.99-.16*smoothstep(.80,1.,r)-.12*l+(fbm(vL.xz*60.)-.5)*.14; gl_FragColor=saida(k,t); }`)); pizza.frustumCulled = false; caixa.add(pizza);
  // ---- vapor
  const vapor = new T.Mesh(new T.PlaneGeometry(.62, .62).rotateX(-Math.PI / 2).translate(0, .09, 0), mat(`uniform float uVap;void main(){ vec2 p=vL.xz*9.; float t=uTempo*.16; vec2 w=vec2(fbm(p+vec2(t,-t*1.3)),fbm(p.yx+vec2(-t,t*.8)+4.)); float a=fbm(p*1.1+w*2.6+vec2(0.,t*1.6)); a=smoothstep(.50,.86,a)*smoothstep(.215,.05,length(vL.xz)); gl_FragColor=vec4(1.,.97,.93,a*.72*uVap*(1.-uTermo)); }`, { transparent: true, depthWrite: false })); U.uVap = { value: 1 }; vapor.material.uniforms = U; vapor.renderOrder = 4; leva.add(vapor);
  // ---- bolsa térmica: isola por fora, vaza nas costuras
  const mBolsa = mat(`void main(){ vec3 a=abs(vL-vec3(0.,-.165,0.)); float e1=.23-a.x,e2=.23-a.z,e3=.215-a.y; float m1=min(e1,e2),cost=max(exp(-pow(abs(e3-.045)*95.,2.)),0.); float quina=exp(-min(max(e1,e2),max(min(e1,e2),e3))*70.);
      float f=abs(dot(normalize(cameraPosition-vW),normalize(vN))); float t=.34+.10*f+(fbm(vL.xy*26.+vL.z*19.)-.5)*.10+.62*cost*(.75+.25*vn(vL.xz*70.))+.16*quina; if(vNL.y>.5)t+=.22*smoothstep(.215,.05,length(vL.xz)); gl_FragColor=saida(vec3(.035,.012,.1),t); }`);
  const bolsa = new T.Group(); leva.add(bolsa); for (const [w, d, x, z] of [[.46, .02, 0, .222], [.46, .02, 0, -.222], [.02, .46, .222, 0], [.02, .46, -.222, 0]]) bloco(w, .40, d, x, -.18, z, mBolsa, bolsa); bloco(.46, .02, .46, 0, -.37, 0, mBolsa, bolsa);
  const aba = new T.Group(); aba.position.set(0, .047, -.232); leva.add(aba); bloco(.47, .03, .47, 0, 0, .232, mat(`void main(){ float b=max(abs(vL.x),abs(vL.z-.232)); float f=abs(dot(normalize(cameraPosition-vW),normalize(vN))); float t=.37+.08*f+.20*smoothstep(.21,.03,length(vec2(vL.x,vL.z-.232)))+(fbm(vL.xz*30.)-.5)*.09; if(vNL.y<.5)t+=.42; t+=.14*smoothstep(.215,.235,b); gl_FragColor=saida(vec3(.035,.012,.1),t); }`), aba);
  // ---- brilho do ponto quente visto de longe
  const brilho = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;varying vec2 u;void main(){float r=length(u);float a=exp(-r*r*9.)*.55+exp(-r*r*130.)*1.3;gl_FragColor=vec4(vec3(1.,.62,.22)*a*k*smoothstep(1.,.6,r),1.);}' })); brilho.renderOrder = 9; S.add(brilho);

  // ---- mundo
  const C = window.CIDADE, R = rota(C.rota), mundo = new T.Group(); mundo.position.y = -1.27; S.add(mundo);
  let cid = null, mt = null; const pronto = Promise.all([cidade(C, U, R), moto(C, U)]).then(([c, m]) => { cid = c; mundo.add(c.g); mt = m; m.scale.setScalar(2); m.position.set(0, .82 - 1.27, -.70); m.frustumCulled = false; leva.add(m); cid.anda(0); raiz.dataset.cidade = '1'; sujo = 3; });

  // ---- câmera: um plano só, da pizza até a cidade e de volta
  let W = 1, H = 1, asp = 1, emPe = false, sujo = 3;
  const centro = [0, 0]; { const a = R.em(0), b = R.em(R.total); centro[0] = (a[0] + b[0]) / 2; centro[1] = (a[1] + b[1]) / 2; }
  let K = [];
  const quadro = () => {
    const a = R.em(0), b = R.em(R.total), dx = b[0] - a[0], dz = b[1] - a[1], rot = emPe ? Math.PI : Math.PI / 2, D = h => h / (2 * TAN), rf = emPe ? Math.PI : -Math.PI / 2, zf = emPe ? -.11 : .24 - .235 * asp;
    const alvoZ = emPe ? .2 : Math.max(.2, .622 - Math.max(.47, .84 / asp) * asp / 2), h0 = emPe ? Math.max(.425 / asp, .86) : Math.max(.47, .84 / asp), h1 = emPe ? .43 / asp : .47;
    const alto = emPe ? Math.hypot(dx, dz) * 1.62 : Math.max(Math.hypot(dx, dz) * 1.22 / asp, 900), yawA = emPe ? Math.atan2(-dx, -dz) : Math.atan2(-dz, dx);
    // p, distância, inclinação(graus), giro em relação ao rumo, altura do alvo, alvo z na caixa, giro absoluto?, mira no centro da rota
    K = [[0, D(h0), 89, rot, 0, alvoZ], [.055, D(h0), 86, rot, 0, alvoZ], [.15, D(h1) * 1.15, 72, rot, 0, 0], [.205, emPe ? 2.5 : 1.8, 62, rot * .8, 0, 0], [.27, 7, 48, rot * .42, -.2, 0], [.375, D(alto), 90, yawA, 0, 0, 1, 1], [.43, D(alto), 88, yawA, 0, 0, 1, 1],
      [.52, 9, 24, .28, -.1, -.4], [.60, emPe ? 6.6 : 5.2, 11, -.42, -.05, -.5], [.68, 26, 38, .15, 0, emPe ? 0 : -6], [.755, emPe ? 6.4 : 5, 9, 2.72, 0, -.5], [.83, 60, 62, Math.PI * .8, 0, 0], [.90, D(h1) * 1.3, 84, rf, 0, zf * .5], [.955, D(h1), 87, rf, 0, zf], [1, D(h1) * .97, 89, rf, 0, zf]];
  };
  const V = new T.Vector3(), volta = a => Math.atan2(Math.sin(a), Math.cos(a));
  function camera(p, s, mx, my) {
    let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const A = K[i], B = K[i + 1], t = faixa(p, A[0], B[0]), e = (1 - Math.cos(t * Math.PI)) / 2, ru = R.rumo(s, 6), [bx, bz] = R.em(s);
    const pose = k => { const y = k[6] ? k[3] : ru + k[3], c = Math.cos(ru), n = Math.sin(ru); return { y, x: k[7] ? centro[0] - bx : n * k[5], z: k[7] ? centro[1] - bz : c * k[5] }; };
    const a = pose(A), b = pose(B), d = Math.exp(mistura(Math.log(A[1]), Math.log(B[1]), e)), w = (A[7] || B[7]) ? (A[7] && B[7] ? 1 : faixa(d, 20, (A[7] ? A : B)[1])) : 0;
    let X, Z; if (A[7] || B[7]) { X = (centro[0] - bx) * w; Z = (centro[1] - bz) * w; } else { X = mistura(a.x, b.x, e); Z = mistura(a.z, b.z, e); }
    const inc = mistura(A[2], B[2], e) * Math.PI / 180, yaw = a.y + volta(b.y - a.y) * e, per = 1 - passo(p, .1, .2) + passo(p, .92, .97);
    cam.rotation.set(-inc - my * .05 * per, yaw - mx * .05 * per, 0); cam.near = d * .05; cam.far = d + 2600; cam.updateProjectionMatrix();
    V.set(0, 0, d).applyEuler(cam.rotation); cam.position.set(X, mistura(A[4], B[4], e), Z).add(V); if (cam.position.y < -.95) cam.position.y = -.95; cam.updateMatrixWorld(); return d;
  }
  const naTela = (x, y, z, o = new T.Vector3()) => { o.set(x, y, z).project(cam); return [(o.x * .5 + .5) * W, (.5 - o.y * .5) * H]; };

  function mede() {
    W = tela.clientWidth; H = tela.clientHeight; asp = W / H; emPe = asp < 1; gl.setPixelRatio(Math.min(devicePixelRatio || 1, W < 800 ? 1.75 : 1.6)); gl.setSize(W, H, false); gl.getDrawingBufferSize(U.uRes.value);
    cam.aspect = asp; U.uRot.value = emPe ? 0 : 1; cal.mede(asp); calT.dispose(); calT.image = { data: new Uint8Array(cal.nx * cal.ny), width: cal.nx, height: cal.ny }; calT.minFilter = calT.magFilter = T.LinearFilter; calT.unpackAlignment = 1; calT.needsUpdate = true; quadro();
    // onde fica a tampa na tela: o texto do topo mora em cima dela
    const r = R.rumo(0, 6); camera(0, 0, 0, 0); leva.rotation.y = r; leva.updateMatrixWorld(true);
    const q = (x, z) => { const v = new T.Vector3(x, .03, z).applyMatrix4(leva.matrixWorld); return naTela(v.x, v.y, v.z); }, a = q(.2, .6), b = q(-.2, .2), e = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])];
    raiz.style.setProperty('--tx', e[0].toFixed(1) + 'px'); raiz.style.setProperty('--ty', e[1].toFixed(1) + 'px'); raiz.style.setProperty('--tl', e[2].toFixed(1) + 'px'); sujo = 3;
  }

  const legs = $$('[data-de]').map(e => ({ e, a: +e.dataset.de, b: +e.dataset.ate, v: -1 })), marcas = { casa: $('#m-casa'), forno: $('#m-forno'), bolsa: $('#m-bolsa') };
  const graus = $('#graus'), falta = $('#falta'), barra = $('#visor');
  let p = 0, alvo = 0, mx = 0, my = 0, tmx = 0, tmy = 0, antes = 0, tempo = 0, visivel = true, quente = 0, ult = -1, soma = 0, conta = 0;
  const le = () => { const r = trilho.getBoundingClientRect(); alvo = lim(-r.top / (r.height - innerHeight)); };
  function desenha(dt) {
    tempo += dt; const s = passo(p, .235, .875) * .25 * R.total + faixa(p, .30, .865) * .75 * R.total; const fim = passo(p, .895, .955), ab = lim(1 - passo(p, .05, .15) + fim);
    U.uTempo.value = tempo % 100; U.uS.value = s; U.uAb.value = ab; U.uTermo.value = p < .5 ? faixa(p, .135, .205) : 1 - faixa(p, .905, .955); U.uVap.value = ab * (p > .5 ? 1.15 : 1);
    const ru = R.rumo(s, 6), [bx, bz] = R.em(s); leva.rotation.set(0, ru, 0); const inclina = lim(volta(R.rumo(s + 6, 5) - R.rumo(s - 2, 5)) * .5, -.3, .3) * faixa(p, .45, .5) * (1 - faixa(p, .84, .88)); if (mt) mt.rotation.z = inclina; caixa.rotation.z = bolsa.rotation.z = aba.rotation.z = inclina;
    mundo.position.set(-bx, -1.27, -bz); tampa.rotation.x = ab * Math.PI * .995; pizza.rotation.y = .35 + p * 2.2 + (calmo ? 0 : tempo * .02);
    const fecha = passo(p, .18, .235) * (1 - passo(p, .875, .915)); aba.rotation.x = (1 - fecha) * -1.9; aba.visible = p > .165 && p < .93; if (mt) mt.visible = p > .14 && p < .965; if (cid) cid.g.visible = p > .14 && p < .96; bolsa.visible = true; vapor.visible = ab > .02;
    const d = camera(p, s, mx, my); U.uD.value = d;
    const c = naTela(0, 0, 0), pr = gl.getPixelRatio(); U.uCen.value.set(c[0] * pr, (H - c[1]) * pr);
    brilho.quaternion.copy(cam.quaternion); brilho.scale.setScalar(Math.max(.01, d * .16)); brilho.material.uniforms.k.value = U.uTermo.value * passo(d, 14, 60) * (calmo ? 1 : .9 + .1 * Math.sin(tempo * 5));
    if (cid && cid.g.visible) cid.anda(calmo ? 0 : Math.min(dt, .05));
    gl.render(S, cam);
    raiz.classList.toggle('noite', p > .165 && p < .905);
    for (const l of legs) { const v = +(l.a <= 0 ? 1 - faixa(p, l.b - .02, l.b) : faixa(p, l.a, l.a + .018) * (l.b >= 1 ? 1 : 1 - faixa(p, l.b - .018, l.b))).toFixed(3); if (v !== l.v) { l.v = v; l.e.style.opacity = v; l.e.style.visibility = v ? 'visible' : 'hidden'; l.e.style.transform = l.e.dataset.fixo == null ? `translate3d(0,${((p < (l.a + l.b) / 2 ? 1 : -1) * (1 - v) * 26).toFixed(1)}px,0)` : ''; } }
    const alto = passo(p, .335, .365) * (1 - passo(p, .435, .46)); const poe = (m, x, z, o) => { const q = naTela(x, 0, z); m.style.opacity = o; m.style.transform = `translate3d(${lim(q[0], 20, W - 20).toFixed(1)}px,${q[1].toFixed(1)}px,0)`; };
    const a = R.em(0), b = R.em(R.total); poe(marcas.forno, a[0] - bx, a[1] - bz, alto); poe(marcas.casa, b[0] - bx, b[1] - bz, alto); poe(marcas.bolsa, 0, 0, alto);
    // 1,77 km, 12 min; esfria como na conta do simulador
    const k = s / R.total, g = Math.round(22 + 68 * Math.exp(-k * 12 / 42)); if (g !== ult) { ult = g; graus.textContent = g; } falta.textContent = k >= .999 ? 'chegou' : 'faltam ' + ((1 - k) * C.km).toFixed(1).replace('.', ',') + ' km'; barra.style.setProperty('--k', k.toFixed(3));
  }
  function laco(t) {
    requestAnimationFrame(laco); const dt = Math.min(.1, (t - antes) / 1000 || 0); antes = t; if (!visivel) return;
    le(); const q = p; p = calmo || Math.abs(alvo - p) < .00004 ? alvo : p + (alvo - p) * (1 - Math.exp(-dt * 8)); mx += (tmx - mx) * .06; my += (tmy - my) * .06;
    if (quente > .004) { quente = cal.passa(p > .2 && p < .9 ? .978 : .968); const v = cal.v, o = calT.image.data, n = cal.nx, m = cal.ny; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) o[(m - 1 - j) * n + i] = v[j * n + i] * 255; calT.needsUpdate = true; sujo = 2; }
    // freio: aparelho muito lento (abaixo de 25 q/s; 30 é economia de bateria, não mexe) perde um pouco de nitidez, não de fluidez
    if (raiz.dataset.cidade && p > .2 && p < .9 && p !== q) { soma += dt; if (++conta === 45) { if (soma / 45 > .040 && gl.getPixelRatio() > 1.05) { gl.setPixelRatio(Math.max(1, gl.getPixelRatio() * .8)); gl.setSize(W, H, false); gl.getDrawingBufferSize(U.uRes.value); } soma = conta = 0; } }
    if (calmo && p === q && !sujo) return; if (sujo) sujo--; desenha(dt);
  }
  const toca = e => { const r = tela.getBoundingClientRect(); if (r.bottom < 0) return; const x = (e.clientX - r.left) / W, y = (e.clientY - r.top) / H; cal.toca(x, y, e.pointerType === 'mouse' ? .30 : .5, emPe ? 11 : 6); quente = 1; if (e.pointerType === 'mouse') { tmx = x * 2 - 1; tmy = y * 2 - 1; } };
  addEventListener('pointermove', toca, { passive: true }); addEventListener('pointerdown', e => { cal.solta(); toca(e); }, { passive: true }); addEventListener('pointerup', () => cal.solta());
  addEventListener('touchmove', e => { const t = e.touches[0]; toca({ clientX: t.clientX, clientY: t.clientY, pointerType: 'touch' }); }, { passive: true }); addEventListener('touchend', () => cal.solta(), { passive: true });
  new IntersectionObserver(e => { visivel = e[0].isIntersecting; }).observe(trilho); let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => { if (tela.clientWidth !== W || Math.abs(tela.clientHeight - H) > 1) mede(); }, 120); });
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); visivel = false; raiz.classList.remove('viva'); });
  mede(); le(); p = alvo; desenha(0); raiz.classList.add('viva'); requestAnimationFrame(laco);
  // ao abrir, um sopro de calor atravessa a pizza: mostra que da pra passar o dedo
  if (!calmo && alvo < .02) { let k = 0; const f = () => { k += .016; if (k < 1 && p < .03) { const x = emPe ? .15 + k * .7 : .52 + k * .44, y = (emPe ? .70 : .5) + Math.sin(k * 7) * (emPe ? .09 : .2); cal.toca(x, y, .4, emPe ? 12 : 7); quente = 1; requestAnimationFrame(f); } else cal.solta(); }; setTimeout(f, 700); }
  window.__q = { vai(x) { const r = trilho.getBoundingClientRect(); scrollTo(0, scrollY + r.top + x * (r.height - innerHeight)); p = alvo = x; desenha(.016); }, pronto, toca: cal.toca };
  return pronto;
}
const liga = () => cena().catch(e => { console.warn('sem 3D:', e.message); raiz.classList.add('sem3d'); });
if (!window.WebGL2RenderingContext || !window.DecompressionStream) raiz.classList.add('sem3d'); else { // a foto aparece primeiro; o 3D entra no primeiro gesto ou logo depois que a página assenta
  let foi = false; const EV = ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown'], ja = () => { if (foi) return; foi = true; EV.forEach(e => removeEventListener(e, ja)); liga(); };
  EV.forEach(e => addEventListener(e, ja, { passive: true })); const depois = () => setTimeout(ja, 60); document.readyState === 'complete' ? depois() : addEventListener('load', depois);
}
window.Calor = Calor;
