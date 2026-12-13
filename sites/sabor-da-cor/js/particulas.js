/* Sabor da Cor · "Da fruta à paleta": os pixels da foto da fruta viajam até formar o sorvete.
 * Cada partícula tem um lugar em cada foto (ordenadas pelo brilho: claro vai pro claro, escuro pro escuro),
 * então a cor da fruta literalmente vira o sorvete. No meio do caminho giram em espiral, como o selo da casa.
 * WebGL2 puro (texelFetch + gl_VertexID). A rolagem manda (scrub): ida e volta.
 * Feito do zero pela GuDev.
 */
(function () {
  'use strict';
  const cv = document.getElementById('particulas');
  if (!cv) return;
  const gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true });
  const API = { pronto: false, set() {}, fotos: [] };
  window.PARTICULAS = API;
  if (!gl) return;

  const celular = matchMedia('(max-width: 820px)').matches;
  const N = celular ? 16384 : 30720;      // partículas
  const TW = 256, LIN = N / TW;            // textura de dados: 256 colunas
  const AMOSTRA = celular ? 260 : 340;     // resolução da amostragem de cada foto

  const VS = `#version 300 es
  precision highp float;precision highp sampler2D;
  uniform sampler2D pos;uniform sampler2D cor;uniform float p;uniform vec2 centro;uniform float lado;uniform vec2 tela;uniform float ponto;uniform int nimg;
  out vec4 vcor;out float vmeio;
  float ease(float t){return t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;}
  void main(){
    int id=gl_VertexID;int x=id%${TW};int y=id/${TW};
    float pm=clamp(p,0.,float(nimg-1)-.0001);int k=int(floor(pm));float f=pm-float(k);
    vec4 A=texelFetch(pos,ivec2(x,y+k*${LIN}),0);vec4 B=texelFetch(pos,ivec2(x,y+(k+1)*${LIN}),0);
    vec4 ca=texelFetch(cor,ivec2(x,y+k*${LIN}),0);vec4 cb=texelFetch(cor,ivec2(x,y+(k+1)*${LIN}),0);
    float r=A.z;
    float t=clamp((f-.14-r*.22)/.5,0.,1.);float e=ease(t);
    float bump=sin(3.14159*t);
    vec2 q=mix(A.xy,B.xy,e);
    float ang=bump*(1.5+r*1.6)*(mod(float(k),2.)<.5?1.:-1.);
    float cs=cos(ang),sn=sin(ang);
    q=mat2(cs,-sn,sn,cs)*q*(1.+bump*(.1+r*.2));
    q+=bump*.035*vec2(sin(float(id)*.37+f*9.),cos(float(id)*.71+f*7.));
    vec2 px=centro+q*lado;
    gl_Position=vec4(px/tela*2.-1.,0.,1.);gl_Position.y*=-1.;
    gl_PointSize=ponto*(1.+bump*.9*(.4+r));
    vcor=mix(ca,cb,smoothstep(.25,.75,t));vmeio=bump;
  }`;
  const FS = `#version 300 es
  precision highp float;in vec4 vcor;in float vmeio;uniform float alfa;out vec4 o;
  void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d);
    float a=smoothstep(.25,.12,r)*vcor.a*alfa;
    vec3 c=vcor.rgb*(1.+vmeio*.18);
    o=vec4(c*a,a);}`;

  function sh(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  let prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); }
  catch (e) { console.warn('particulas', e); return; }
  const U = n => gl.getUniformLocation(prog, n);
  const u = { pos: U('pos'), cor: U('cor'), p: U('p'), centro: U('centro'), lado: U('lado'), tela: U('tela'), ponto: U('ponto'), nimg: U('nimg'), alfa: U('alfa') };
  const vao = gl.createVertexArray();

  // amostra uma foto (com transparência) num quadrado: N pontos dentro do recorte, ordenados pelo brilho
  function amostrar(img) {
    const S = AMOSTRA, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d', { willReadFrequently: true });
    const k = Math.min(S / img.naturalWidth, S / img.naturalHeight);
    const w = img.naturalWidth * k, h = img.naturalHeight * k;
    x.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
    const d = x.getImageData(0, 0, S, S).data;
    const cand = [];
    for (let i = 0; i < S * S; i++) if (d[i * 4 + 3] > 150) cand.push(i);
    const pts = new Array(N);
    for (let j = 0; j < N; j++) {
      const i = cand[(Math.random() * cand.length) | 0];
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      pts[j] = { x: ((i % S) + Math.random()) / S - .5, y: (((i / S) | 0) + Math.random()) / S - .5, r, g, b, l: r * .3 + g * .59 + b * .11 };
    }
    pts.sort((a, b) => a.l - b.l);
    return pts;
  }

  let posTex, corTex, nimg = 0, W = 0, H = 0, dpr = 1;
  function montar(fotos) {
    nimg = fotos.length;
    const pos = new Float32Array(TW * LIN * nimg * 4), cor = new Uint8Array(TW * LIN * nimg * 4);
    const rand = new Float32Array(N); for (let j = 0; j < N; j++) rand[j] = Math.random();
    fotos.forEach((img, k) => {
      const pts = amostrar(img);
      for (let j = 0; j < N; j++) {
        const o = (k * N + j) * 4, q = pts[j];
        pos[o] = q.x; pos[o + 1] = q.y; pos[o + 2] = rand[j];
        cor[o] = q.r; cor[o + 1] = q.g; cor[o + 2] = q.b; cor[o + 3] = 255;
      }
    });
    posTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, posTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, TW, LIN * nimg, 0, gl.RGBA, gl.FLOAT, pos);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(f => gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST));
    corTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, corTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, TW, LIN * nimg, 0, gl.RGBA, gl.UNSIGNED_BYTE, cor);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(f => gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST));
  }

  // onde fica o quadrado da foto (o mesmo pros <img> reais por cima)
  let caixa = { cx: 0, cy: 0, lado: 0 };
  function medir() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (celular || W < 821) caixa = { cx: W / 2, cy: H * .56, lado: Math.min(W * .9, H * .5) };
    else caixa = { cx: W * .56, cy: H * .52, lado: Math.min(W * .44, H * .74) };
    API.fotos.forEach(el => Object.assign(el.style, { width: caixa.lado + 'px', height: caixa.lado + 'px', marginLeft: (caixa.cx - W / 2 - caixa.lado / 2) + 'px', marginTop: (caixa.cy - H / 2 - caixa.lado / 2) + 'px' }));
  }

  let pAtual = 0, sujo = false, visivel = false;
  function desenhar() {
    sujo = false;
    if (!API.pronto) return;
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const f = pAtual - Math.floor(pAtual);
    // nas pausas a foto real fica por cima, nítida; as partículas somem por baixo dela
    const k = Math.min(Math.floor(pAtual), nimg - 1);
    const naFoto = pAtual >= nimg - 1 ? 1 : Math.max(1 - smooth(.02, .13, f), smooth(.9, .99, f));
    const alvo = pAtual >= nimg - 1 ? nimg - 1 : (f > .5 ? k + 1 : k);
    API.fotos.forEach((el, i) => { el.style.opacity = i === alvo ? naFoto.toFixed(3) : '0'; });
    const alfa = 1 - naFoto * .999;
    if (alfa < .002) return;
    gl.useProgram(prog); gl.bindVertexArray(vao);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, posTex); gl.uniform1i(u.pos, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, corTex); gl.uniform1i(u.cor, 1);
    gl.uniform1f(u.p, pAtual); gl.uniform1i(u.nimg, nimg); gl.uniform1f(u.alfa, Math.min(1, alfa * 1.6));
    gl.uniform2f(u.centro, caixa.cx * dpr, caixa.cy * dpr); gl.uniform1f(u.lado, caixa.lado * dpr);
    gl.uniform2f(u.tela, cv.width, cv.height);
    gl.uniform1f(u.ponto, Math.max(2, caixa.lado * dpr * (celular ? .0085 : .0064)));
    gl.drawArrays(gl.POINTS, 0, N);
  }
  function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function pedir() { if (!sujo) { sujo = true; requestAnimationFrame(desenhar); } }

  API.set = function (p) { pAtual = p; if (visivel) pedir(); };
  API.iniciar = function (imgs) {
    API.fotos = imgs;
    Promise.all(imgs.map(i => i.decode ? i.decode().catch(() => {}) : Promise.resolve())).then(() => {
      try { montar(imgs); } catch (e) { console.warn('particulas', e); return; }
      API.pronto = true; medir(); pedir();
    });
  };
  new IntersectionObserver(es => { visivel = es[0].isIntersecting; if (visivel) pedir(); }, { rootMargin: '20% 0px' }).observe(cv);
  addEventListener('resize', () => { medir(); pedir(); });
  medir();
})();
