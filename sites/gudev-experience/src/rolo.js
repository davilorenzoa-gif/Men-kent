// Rolo curvo dos trabalhos: as telas dos sites numa parede côncava, como dentro de um cinema curvo.
// Números lidos do design grátis "Norro" do MotionSites (recriado do zero, sem o código deles):
// ângulo máx. 0,95 rad, faixa central com 49% da altura a 45,5% do topo, borda que cresce 1/cos,
// desfoque de 9 amostras ∝ |x|^2,4, escurece até 55% nas pontas, suavização 1−e^(−5,5·dt),
// assenta depois de 380 ms parado, títulos rolam em 1 s (.7,0,.2,1), "próximo" troca aos 350 ms.
const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D uAtlas; uniform vec2 uRes; uniform float uPos,uTheta,uH,uCy,uK,uTW,uN,uHover,uAtivo;
uniform vec3 uBg; out vec4 o;
const float GAP = 0.03;
vec3 tile(float s, float v, out float m){
  float i = floor(s), f = fract(s);
  float id = mod(i, uN);
  float u = (f - GAP) / (1. - 2.*GAP);
  m = step(0., u) * step(u, 1.);
  u = clamp(u, 0., 1.);
  vec2 cell = vec2(mod(id, 4.), floor(id / 4.));
  vec2 uv = (cell + vec2(u, v)) / vec2(4., 2.);
  vec3 c = texture(uAtlas, uv).rgb;
  // o trabalho do centro acende um pouco quando o mouse está em cima
  float centro = 1. - step(.5, abs(id - uAtivo));
  return c * (1. + .06 * uHover * centro);
}
void main(){
  vec2 fc = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float x = (fc.x - uRes.x*.5) / (uRes.x*.5); float ax = abs(x);
  float tT = tan(max(uTheta, .001));
  float th = atan(x * tT);
  float s = uPos + (th / tT) * (uRes.x*.5) / uTW;
  float hh = uH * mix(1., 1./cos(th), uK);
  float v = (fc.y - uCy) / (2.*hh) + .5;
  float fe = .006 + ax*ax*.16;
  float mv = smoothstep(0., fe, v) * smoothstep(0., fe, 1. - v);
  float r = pow(ax, 2.4) * .06 * uK;
  vec3 col = vec3(0.); float mh = 0.;
  for (int k = -4; k <= 4; k++) {
    float of = float(k) / 4.; float mk;
    col += tile(s + of*r, clamp(v + of*r*.6, 0., 1.), mk); mh += mk;
  }
  col /= 9.; mh /= 9.;
  col *= mix(1., .55, ax*ax*uK);
  o = vec4(mix(uBg, col, mv * mh), 1.);
}`;

export function iniciarRolo({ gsap, ScrollTrigger, asset, TRABALHOS, wa }) {
  const N = TRABALHOS.length;
  const sec = document.querySelector('[data-trabalhos]');
  const fixo = sec.querySelector('.trab-fixo');
  const cv = sec.querySelector('[data-rolo]');
  const gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: false });
  if (!gl) return;

  // ---- GL ----
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uAtlas', 'uRes', 'uPos', 'uTheta', 'uH', 'uCy', 'uK', 'uTW', 'uN', 'uBg', 'uHover', 'uAtivo'].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 10, 11, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform1i(U.uAtlas, 0); gl.uniform1f(U.uN, N); gl.uniform3f(U.uBg, 10 / 255, 10 / 255, 11 / 255);

  // atlas 4×2 com as telas (só baixa quando a seção chega perto)
  let atlasPronto = false;
  function montaAtlas() {
    const TW = 960, TH = 600, at = document.createElement('canvas'); at.width = TW * 4; at.height = TH * 2;
    const ctx = at.getContext('2d'); ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, at.width, at.height);
    return Promise.all(TRABALHOS.map((t, i) => new Promise((ok) => {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { ctx.drawImage(im, (i % 4) * TW, Math.floor(i / 4) * TH, TW, TH); ok(); };
      im.onerror = ok; im.src = asset(t.img);
    }))).then(() => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, at);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const ext = gl.getExtension('EXT_texture_filter_anisotropic'); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      atlasPronto = true;
    });
  }

  let W = 0, H = 0;
  function tamanho() {
    const d = Math.min(devicePixelRatio || 1, 1.5); W = fixo.clientWidth; H = fixo.clientHeight;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d); gl.viewport(0, 0, cv.width, cv.height);
  }
  tamanho(); addEventListener('resize', tamanho);

  // ---- UI: nome que rola (3 cópias, sempre no sentido do gesto) ----
  const lista = sec.querySelector('[data-rolo-lista]');
  lista.innerHTML = [0, 1, 2].map(() => TRABALHOS.map((t) => `<span class="${t.cliente ? 'cli' : ''}">${t.nome}</span>`).join('')).join('');
  const linhas = [...lista.children];
  const elTipo = sec.querySelector('[data-rolo-tipo]'), elDesc = sec.querySelector('[data-rolo-desc]');
  const elProx = sec.querySelector('[data-rolo-prox]'), elN = sec.querySelector('[data-rolo-n]');
  sec.querySelector('[data-rolo-t]').textContent = String(N).padStart(2, '0');
  let rollI = N, voltaT = 0;
  const lh = () => linhas[0].getBoundingClientRect().height;
  const poe = () => { lista.style.transform = `translateY(${-rollI * lh()}px)`; };
  function rola(i, dir) {
    let alvo = N + i;
    if (dir > 0 && alvo < rollI) alvo += N; else if (dir < 0 && alvo > rollI) alvo -= N;
    rollI = alvo; lista.style.transition = ''; poe();
    clearTimeout(voltaT);
    voltaT = setTimeout(() => { if (rollI !== N + i) { lista.style.transition = 'none'; rollI = N + i; poe(); void lista.offsetWidth; lista.style.transition = ''; } }, 1050);
  }
  let proxT = 0;
  function proximo(i) {
    elProx.style.transform = 'translateY(-110%)';
    clearTimeout(proxT);
    proxT = setTimeout(() => {
      elProx.textContent = TRABALHOS[(i + 1) % N].nome; elProx.style.transition = 'none'; elProx.style.transform = 'translateY(110%)';
      void elProx.offsetWidth; elProx.style.transition = ''; elProx.style.transform = 'none';
    }, 350);
  }
  function info(i) {
    const t = TRABALHOS[i];
    elTipo.textContent = t.cliente ? 'Cliente' : 'Conceito'; elDesc.textContent = t.ramo; elN.textContent = String(i + 1).padStart(2, '0');
  }
  info(0); elProx.textContent = TRABALHOS[1].nome; poe();
  addEventListener('resize', poe);

  // ---- rolagem da página manda no rolo ----
  let pos = 0.5, tgt = 0.5, cur = 0;
  const st = ScrollTrigger.create({
    trigger: fixo, start: 'top top', end: () => '+=' + (N - 1) * innerHeight * 0.55, pin: true, anticipatePin: 1,
    onUpdate: (s) => { tgt = s.progress * (N - 1) + 0.5; },
    snap: { snapTo: 1 / (N - 1), delay: 0.38, duration: { min: 0.3, max: 0.8 }, ease: 'power2.inOut' },
  });

  // ---- arrastar (vira rolagem, então o snap continua valendo) ----
  const cursor = document.createElement('div'); cursor.className = 'rolo-cursor'; cursor.setAttribute('aria-hidden', 'true'); document.body.appendChild(cursor);
  let arr = null, hover = 0, hoverT = 0;
  const tilePx = () => H * 0.49 * 1.6;
  const pxPorTile = () => (st.end - st.start) / (N - 1);
  const noCentro = (x, y) => Math.abs(x - W / 2) < W * 0.22 && y > H * 0.2 && y < H * 0.72;
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId); arr = { x: e.clientX, y0: scrollY, mov: 0 }; cv.style.cursor = 'grabbing';
  });
  cv.addEventListener('pointermove', (e) => {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const c = noCentro(x, y);
    hoverT = c ? 1 : 0;
    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    cursor.textContent = arr && arr.mov > 6 ? 'Arrastando' : c ? 'Quero um assim' : 'Arraste';
    cursor.classList.add('on');
    if (!arr) return;
    const dx = e.clientX - arr.x; arr.mov = Math.max(arr.mov, Math.abs(dx));
    scrollTo({ top: arr.y0 - (dx / tilePx()) * pxPorTile(), behavior: 'instant' });
  });
  const solta = (e) => {
    if (!arr) return; cv.style.cursor = '';
    const r = cv.getBoundingClientRect();
    if (arr.mov < 6 && noCentro(e.clientX - r.left, e.clientY - r.top)) window.open(wa(TRABALHOS[cur].nome), '_blank', 'noopener');
    arr = null;
  };
  cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
  cv.addEventListener('pointerleave', () => { cursor.classList.remove('on'); hoverT = 0; });

  // ---- laço: só desenha com a seção na tela ----
  let visivel = false, last = performance.now();
  new IntersectionObserver(([en]) => {
    visivel = en.isIntersecting;
    if (visivel && !atlasPronto) montaAtlas();
  }, { rootMargin: '60% 0px' }).observe(sec);
  function quadro(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (visivel) {
      pos += (tgt - pos) * (1 - Math.exp(-5.5 * dt));
      hover += (hoverT - hover) * (1 - Math.exp(-8 * dt));
      const a = Math.max(0, Math.min(N - 1, Math.floor(pos)));
      if (a !== cur) { const dir = a > cur ? 1 : -1; cur = a; rola(a, dir); proximo(a); info(a); }
      const k = cv.width / W, hh = 0.245 * H;
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uPos, pos); gl.uniform1f(U.uTheta, 0.95); gl.uniform1f(U.uK, 1);
      gl.uniform1f(U.uH, hh * k); gl.uniform1f(U.uCy, 0.455 * H * k); gl.uniform1f(U.uTW, 2 * hh * 1.6 * k);
      gl.uniform1f(U.uHover, hover); gl.uniform1f(U.uAtivo, cur);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}
