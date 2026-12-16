/* MÃO FIRME · herói
   Método do "Abyssal Ink Reveal" (MotionSites, números copiados, código nosso):
   quadro de desenho 1440x900 escalado; tinta em metaballs no WebGL2 (manchas dos cantos + rastro do cursor
   somados ANTES do limiar 0,5, então o traço se funde nas manchas); dentro da tinta aparece outra camada de texto;
   cada ponto do rastro cresce 0,35 s, segura até 4 s e encolhe 0,6 s (some na ordem em que foi pintado). */
(function () {
  const FW = 1440, FH = 900;
  const heroi = document.getElementById('heroi');
  const cv = document.getElementById('tinta');
  const copia = document.getElementById('copia');
  const cena = document.getElementById('cena');
  const anel = document.querySelector('.anel');
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toque = matchMedia('(hover: none)').matches;
  let vw = 0, vh = 0, dpr = 1, S = 1, OX = 0, OY = 0, U = 1, retrato = false;
  let gl, progB, progF, vaoQ, bufP, fbo, texF, texTxt, txtCv, fw = 0, fh = 0, floatOK = false;
  const pts = []; // {x,y,t,w}
  let ultimo = null, ativo = false, raf = 0, introT0 = -1, visivel = true, ultimoDesenho = 0;
  const R_FRAME = 64; // raio do pincel em px do quadro

  function layout() {
    vw = heroi.clientWidth; vh = heroi.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    retrato = vw < 820 || vh > vw * 1.05;
    if (!retrato) {
      S = Math.max(vw / FW * 0.9, vh / FH);
      OX = (vw - FW * S) / 2; OY = Math.min(0, vh - FH * S) * 0.3;
      // o texto nunca sai pela lateral (1024×768 cortava o título); a cena pode sangrar
      const Sc = Math.min(S, vw / FW), OXc = (vw - FW * Sc) / 2, OYc = Sc < S ? Math.max(0, (vh - FH * Sc) / 2) : OY;
      copia.style.cssText = `--s:${Sc};--ox:${OXc}px;--oy:${OYc}px`;
      cena.style.cssText = `--s:${S};--ox:${OX}px;--oy:${OY}px`;
      U = S;
    } else {
      copia.style.cssText = '';
      // tablet em pé: a cena não sobe no texto
      const s2 = Math.min(vw / 900, vh * 0.6 / FH); const ox = vw - FW * s2; const oy = vh - FH * s2 + 40 * s2;
      cena.style.cssText = `--s:${s2};--ox:${ox}px;--oy:${oy}px`;
      U = Math.max(0.5, Math.min(vw, vh) / 900);
    }
    if (gl) {
      cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
      fw = Math.max(2, Math.round(cv.width / 4)); fh = Math.max(2, Math.round(cv.height / 4));
      gl.bindTexture(gl.TEXTURE_2D, texF);
      gl.texImage2D(gl.TEXTURE_2D, 0, floatOK ? gl.RGBA16F : gl.RGBA8, fw, fh, 0, gl.RGBA, floatOK ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      desenhaTexto();
      pedir();
    }
  }

  // ---------- camada escondida (texto que só aparece dentro da tinta) ----------
  function desenhaTexto() {
    txtCv = txtCv || document.createElement('canvas');
    txtCv.width = cv.width; txtCv.height = cv.height;
    const c = txtCv.getContext('2d');
    c.clearRect(0, 0, txtCv.width, txtCv.height);
    c.fillStyle = '#fff';
    const hr = heroi.getBoundingClientRect();
    const t1 = copia.querySelector('.l1').getBoundingClientRect();
    const t2 = copia.querySelector('.l2').getBoundingClientRect();
    const tg = copia.querySelector('.tag').getBoundingClientRect();
    const k = dpr;
    const alt = t1.height;
    c.textBaseline = 'top';
    try { c.fontStretch = 'extra-condensed'; } catch (e) {}
    let tam = alt * 0.92;
    c.font = `900 ${tam * k}px Archivo, Impact, sans-serif`;
    const linhas = ['DÓI? UM POUCO.', 'SAI? NUNCA.'];
    const maxW = Math.max(t1.width, t2.width) * 1.02;
    const larg = Math.max(...linhas.map(l => c.measureText(l).width)) / k;
    if (larg > maxW) { tam *= maxW / larg; c.font = `900 ${tam * k}px Archivo, Impact, sans-serif`; }
    const y0 = (t1.top - hr.top) + (alt - tam) * 0.5;
    linhas.forEach((l, i) => c.fillText(l, (t1.left - hr.left) * k, (y0 + i * (t2.bottom - t1.top) * 0.52) * k));
    // corpo, no lugar da frase de baixo
    const fs = parseFloat(getComputedStyle(copia.querySelector('.tag')).fontSize) * 1.05;
    c.font = `500 ${fs * k}px "JetBrains Mono", monospace`;
    try { c.fontStretch = 'normal'; } catch (e) {}
    const corpo = 'Embaixo da pele, a tinta fica na derme, entre 1 e 2 mm de fundo. Por isso traço bem feito dura a vida inteira.';
    const larguraMax = Math.max(tg.width, retrato ? vw - 44 : 540);
    let linha = '', y = tg.top - hr.top, lh = fs * 1.55;
    corpo.split(' ').forEach(p => {
      const teste = linha ? linha + ' ' + p : p;
      if (c.measureText(teste).width / k > larguraMax && linha) { c.fillText(linha, (tg.left - hr.left) * k, y * k); linha = p; y += lh; }
      else linha = teste;
    });
    c.fillText(linha, (tg.left - hr.left) * k, y * k);
    if (texTxt) { gl.bindTexture(gl.TEXTURE_2D, texTxt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, txtCv); }
  }

  // ---------- WebGL ----------
  function sh(tipo, src) { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; }
  function prog(v, f) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p); return p; }

  const VS_B = `#version 300 es
  in vec3 a; uniform vec2 uTela; uniform float uR; out float vW;
  void main(){ vec2 p=a.xy/uTela*2.-1.; p.y=-p.y; gl_Position=vec4(p,0,1); gl_PointSize=uR*2.4*2.; vW=a.z; }`;
  const FS_B = `#version 300 es
  precision highp float; in float vW; uniform float uEsc; out vec4 o;
  void main(){ vec2 d=(gl_PointCoord-.5)*2.*2.4; float v=vW*exp(-dot(d,d)); o=vec4(v*uEsc,0,0,1); }`;
  const VS_F = `#version 300 es
  in vec2 a; out vec2 vUv; void main(){ vUv=a*.5+.5; gl_Position=vec4(a,0,1); }`;
  const FS_F = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o;
  uniform sampler2D uTrilha, uTxt; uniform vec2 uTela; uniform float uU, uDpr, uTempo, uIntro, uLeitura;
  uniform vec4 uManchas[10];
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  void main(){
    vec2 px=vec2(vUv.x, 1.-vUv.y)*uTela; // px de tela, y pra baixo
    float f=0.;
    for(int i=0;i<10;i++){
      vec4 m=uManchas[i];
      vec2 c=m.xy + vec2(sin(uTempo*.31+float(i)*1.7), cos(uTempo*.27+float(i)*2.3))*6.*uU;
      float r=m.z*uU*uIntro;
      vec2 d=(px-c)/max(r,1.);
      f+=exp(-dot(d,d)*1.4);
    }
    f+=texture(uTrilha, vUv).r*uLeitura;
    float aa=max(fwidth(f)*.75,.001);
    float a=smoothstep(.5-aa,.5+aa,f);
    vec3 cor=vec3(.078,.067,.063);
    // pontilhado (dotwork) dentro da tinta
    float cel=16.*uU; vec2 g=floor(px/cel); float h=hash(g);
    if(h>.78){ vec2 ctr=(g+.2+.6*vec2(hash(g+3.1),hash(g+7.7)))*cel; float rr=mix(.6,1.6,hash(g+1.3))*uU+.35;
      float dd=length(px-ctr); cor=mix(cor, vec3(.93,.90,.84)*mix(.5,1.,h), (1.-smoothstep(rr-.6,rr+.6,dd))*.85); }
    float t=texture(uTxt, vUv).a;
    cor=mix(cor, vec3(.93,.90,.84), t);
    // borda vermelha fina por dentro da tinta (a linha da agulha)
    float borda=smoothstep(.5,.56,f)-smoothstep(.56,.66,f);
    cor=mix(cor, vec3(.75,.16,.11), borda*.9);
    o=vec4(cor*a,a);
  }`;

  function manchas() {
    // cantos em px de tela; raio em px do quadro (multiplicado por uU no shader)
    const W = vw, H = vh;
    const l = retrato ? [
      [0, 0, 170], [100, -30, 120], [-20, 110, 100],
      [W, H, 230], [W - 140, H + 30, 170], [W + 20, H - 150, 140],
      [0, H, 140], [W, 0, 0], [0, 0, 0], [0, 0, 0]
    ] : [
      [0, 0, 290], [190, -40, 210], [-40, 190, 190], [330, 20, 110],
      [-20, H + 20, 180], [130, H + 50, 130],
      [W, H, 280], [W - 210, H + 40, 200], [W + 30, H - 210, 180],
      [W, 0, 120]
    ];
    const arr = new Float32Array(40);
    l.forEach((m, i) => { arr[i * 4] = m[0] * dpr; arr[i * 4 + 1] = m[1] * dpr; arr[i * 4 + 2] = m[2]; });
    return arr;
  }

  function init() {
    if (reduz) { layout(); return; }
    gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) { cv.style.display = 'none'; layout(); return; }
    floatOK = !!gl.getExtension('EXT_color_buffer_float');
    progB = prog(VS_B, FS_B); progF = prog(VS_F, FS_F);
    vaoQ = gl.createVertexArray(); gl.bindVertexArray(vaoQ);
    const bq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bq);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    bufP = gl.createBuffer();
    texF = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texF);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    texTxt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texTxt);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    fbo = gl.createFramebuffer();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    layout();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texF, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && floatOK) { floatOK = false; layout(); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    ligarPonteiro();
    new IntersectionObserver(e => { visivel = e[0].isIntersecting; if (visivel) pedir(); }, { threshold: 0 }).observe(heroi);
  }

  // ---------- rastro ----------
  function addPonto(x, y, w) { pts.push({ x, y, t: performance.now(), w }); if (pts.length > 1400) pts.shift(); }
  function pintar(x, y) {
    const passo = R_FRAME * U * 0.25;
    if (!ultimo) { addPonto(x, y, 1); ultimo = { x, y }; }
    else {
      let dx = x - ultimo.x, dy = y - ultimo.y, d = Math.hypot(dx, dy);
      while (d >= passo) { ultimo.x += dx / d * passo; ultimo.y += dy / d * passo; addPonto(ultimo.x, ultimo.y, 0.31); dx = x - ultimo.x; dy = y - ultimo.y; d = Math.hypot(dx, dy); }
    }
    pedir();
  }
  function ligarPonteiro() {
    heroi.addEventListener('pointermove', e => {
      const r = heroi.getBoundingClientRect();
      anel.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      if (e.pointerType === 'mouse') { anel.classList.add('on'); pintar(e.clientX - r.left, e.clientY - r.top); }
    });
    heroi.addEventListener('pointerleave', () => { ultimo = null; anel.classList.remove('on'); });
    heroi.addEventListener('pointerdown', e => {
      ultimo = null; const r = heroi.getBoundingClientRect();
      if (e.pointerType !== 'mouse') { gota(e.clientX - r.left, e.clientY - r.top); }
    });
  }
  // toque: uma gota que escorre um pouquinho
  function gota(x, y) {
    ultimo = null; const n = 14;
    for (let i = 0; i < n; i++) setTimeout(() => pintar(x + Math.sin(i * .7) * 4 * U, y + i * 7 * U), i * 22);
    setTimeout(() => { ultimo = null; }, n * 22 + 10);
  }
  // celular: a agulha assina sozinha uma vez quando o herói aparece
  function assinaturaAuto() {
    const W = vw, H = vh; const cx = W * 0.5, cy = H * 0.78;
    let i = 0; const total = 70; ultimo = null;
    const passo = () => {
      const t = i / total; const x = cx - W * 0.36 + t * W * 0.72; const y = cy + Math.sin(t * Math.PI * 3) * 26 * U - t * 20 * U;
      pintar(x, y); i++; if (i <= total) setTimeout(passo, 16); else ultimo = null;
    };
    passo();
  }

  const sm = k => 1 - k * k * (3 - 2 * k);
  function peso(p, agora) {
    const age = (agora - p.t) / 1000;
    if (age < 0.35) { const k = age / 0.35; return p.w * (1 - Math.pow(1 - k, 3)); }
    if (age < 4.0) return p.w;
    if (age < 4.6) return p.w * sm((age - 4.0) / 0.6);
    return 0;
  }
  function pedir() { if (!raf && gl) raf = requestAnimationFrame(desenhar); }
  function desenhar(agora) {
    raf = 0; if (!visivel && introT0 < 0) return;
    while (pts.length && (agora - pts[0].t) > 4600) pts.shift();
    // intro das manchas
    let intro = 1;
    if (introT0 >= 0) { const k = Math.min(1, (agora - introT0) / 1600); intro = 1 - Math.pow(1 - k, 3); if (k >= 1) introT0 = -2; }
    else if (introT0 === -1) intro = 0;
    // trilha (1/4 da resolução)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, fw, fh);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (pts.length) {
      const d = new Float32Array(pts.length * 3);
      pts.forEach((p, i) => { d[i * 3] = p.x; d[i * 3 + 1] = p.y; d[i * 3 + 2] = peso(p, agora); });
      gl.useProgram(progB);
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufP); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.uniform2f(gl.getUniformLocation(progB, 'uTela'), vw, vh);
      gl.uniform1f(gl.getUniformLocation(progB, 'uR'), R_FRAME * U * fw / vw);
      gl.uniform1f(gl.getUniformLocation(progB, 'uEsc'), floatOK ? 1 : 0.25);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.drawArrays(gl.POINTS, 0, pts.length);
      gl.disable(gl.BLEND); gl.deleteVertexArray(vao);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(progF); gl.bindVertexArray(vaoQ);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texF);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texTxt);
    const L = n => gl.getUniformLocation(progF, n);
    gl.uniform1i(L('uTrilha'), 0); gl.uniform1i(L('uTxt'), 1);
    gl.uniform2f(L('uTela'), cv.width, cv.height);
    gl.uniform1f(L('uU'), U * dpr); gl.uniform1f(L('uDpr'), dpr);
    gl.uniform1f(L('uTempo'), agora / 1000); gl.uniform1f(L('uIntro'), intro);
    gl.uniform1f(L('uLeitura'), floatOK ? 1 : 4);
    gl.uniform4fv(L('uManchas'), manchas());
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (pts.length || introT0 >= 0 || visivel) {
      // manchas respiram devagar: 30 fps quando parado basta
      if (pts.length || introT0 >= 0) raf = requestAnimationFrame(desenhar);
      else { clearTimeout(ultimoDesenho); ultimoDesenho = setTimeout(pedir, 50); }
    }
  }

  // ---------- entrada dos objetos (curvas exponenciais do Abyssal) ----------
  const expo = (tau, D) => t => (1 - Math.exp(-t / tau)) / (1 - Math.exp(-D / tau));
  function quadros(fn, n = 49) { const k = []; for (let i = 0; i < n; i++) k.push({ transform: fn(i / (n - 1)) }); return k; }
  function intro() {
    if (reduz) { introT0 = -2; pedir(); return; }
    introT0 = performance.now(); pedir();
    const T = (x, y, s) => `translate(${x}px,${y}px) scale(${s})`;
    const ani = (sel, x0, y0, s0, tau, D) => {
      const el = cena.querySelector(sel); if (!el) return; const e = expo(tau, D);
      el.animate(quadros(k => { const v = e(k * D); return T(x0 * (1 - v), y0 * (1 - v), s0 + (1 - s0) * v); }), { duration: D * 1000, delay: 150, easing: 'linear', fill: 'backwards' });
    };
    ani('.o-dama', 33, -173, 1.2, 1.27, 3.65);
    ani('.o-rosa', 29, -105, 1.1, 1.15, 3.3);
    ani('.o-adaga', 27, -86, 1.06, 1.3, 3.6);
    ani('.o-coracao', 20, -70, 1.05, 1.2, 3.4);
    ani('.o-cartas', 0, -19, 1, 0.4, 1.3);
    const and = cena.querySelector('.o-andorinha');
    if (and) {
      const jx = expo(0.38, 2.8), jy = expo(0.6, 2.8);
      and.animate(quadros(k => { const t = k * 2.8, a = jx(t), b = jy(t); return `translate(${-619 * (1 - a)}px,${151 * (1 - b)}px) scale(${0.5 + 0.5 * b})`; }), { duration: 2800, delay: 150, easing: 'linear', fill: 'backwards' });
    }
    copia.querySelector('.titulo').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 300, easing: 'cubic-bezier(.3,0,.4,1)', fill: 'backwards' });
    if (toque) { setTimeout(assinaturaAuto, 1500); const d = document.getElementById('dica-txt'); if (d) d.textContent = 'Toque no papel: a tinta escorre'; }
  }

  addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(layout, 120); });
  window.Tinta = { init, intro, layout };
})();
