/* Sabor da Cor · topo: sorvete de frutas em faixas que o dedo mexe.
 * WebGL1 puro (roda em qualquer celular). Simulação simples em textura:
 *  - vel: campo de velocidade (RG codificado 0..1), o dedo injeta movimento, decai com o tempo
 *  - tinta: cor (RGB) + relevo do creme (A), transportados pela velocidade
 *  - tela: luz de cima-esquerda no relevo (normal por diferença), brilho de creme, sombra nas dobras
 * Feito do zero pela GuDev (técnica: advecção semi-lagrangiana, como em qualquer simulação de fluido).
 */
(function () {
  'use strict';
  const cv = document.getElementById('sorvete');
  if (!cv) return;
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!gl) { cv.style.background = 'linear-gradient(120deg,#ffb21c,#e8304a 40%,#f1e6d4 60%,#6a2370)'; return; }

  // TROQUE AQUI: as faixas de cor do sorvete (manga, morango, coco, amora, limão, melancia)
  const CORES = [[1.0, .74, .22], [.92, .32, .38], [.62, .30, .58], [1.0, .62, .70], [.70, .82, .36], [.98, .55, .25]];

  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const COMUM = `precision highp float;varying vec2 v;
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ruido(p);p=p*2.03+17.1;a*=.5;}return s;}
  uniform vec3 c0,c1,c2,c3,c4,c5;uniform float asp,tempo;
  vec3 paleta(float x){x=fract(x)*6.;float i=floor(x),fr=fract(x);
    vec3 a=c0;a=mix(a,c1,step(1.,i));a=mix(a,c2,step(2.,i));a=mix(a,c3,step(3.,i));a=mix(a,c4,step(4.,i));a=mix(a,c5,step(5.,i));
    /* faixa de creme entre as frutas (variegato): fruta, creme, fruta... */
    vec3 creme=vec3(.98,.94,.86);
    float k=smoothstep(.58,.62,fr)*(1.-smoothstep(.93,.97,fr));
    a=mix(a,creme,k*.92);
    float b=smoothstep(.0,.025,fr)*smoothstep(1.,.975,fr);
    return mix(mix(a,creme,.35),a,b);}
  vec4 base(vec2 uv){vec2 q=vec2(uv.x*asp,uv.y);
    vec2 w=vec2(fbm(q*.8+tempo*.006),fbm(q*.8+5.2-tempo*.006));
    float f=fbm(q*.55+w*.95)*1.5+q.y*.32+q.x*.08;
    vec3 c=paleta(f*1.25);
    c=mix(c,vec3(dot(c,vec3(.33))),.08);
    float rel=.5+.32*sin(f*30.+fbm(q*2.2)*2.5)+.18*sin(f*71.+fbm(q*4.)*3.)*fbm(q*3.+2.);
    return vec4(c,clamp(rel,0.,1.));}`;

  const FS_INIT = COMUM + 'void main(){gl_FragColor=base(v);}';
  const FS_VEL = `precision highp float;varying vec2 v;uniform sampler2D vel;uniform vec2 px;uniform vec3 toque;uniform vec2 dir;uniform float dt,raio;
    vec2 dec(vec4 t){return t.xy*2.-1.;}
    void main(){vec2 u=dec(texture2D(vel,v));
      vec2 de=v-u*dt*.35;vec2 a=dec(texture2D(vel,de))*.985;
      vec2 d=v-toque.xy;d.x*=px.y/px.x;float g=exp(-dot(d,d)/raio)*toque.z;
      a+=dir*g;a=clamp(a,-1.,1.);gl_FragColor=vec4(a*.5+.5,0.,1.);}`;
  const FS_TINTA = COMUM + `uniform sampler2D tinta,vel;uniform float dt,volta;
    vec2 dec(vec4 t){return t.xy*2.-1.;}
    void main(){vec2 u=dec(texture2D(vel,v));
      vec2 q=vec2(v.x*asp,v.y);
      vec2 amb=vec2(ruido(q*1.6+tempo*.05)-.5,ruido(q*1.6+9.-tempo*.05)-.5)*.05;
      vec4 t=texture2D(tinta,v-(u*.35+amb*.04)*dt);
      t=mix(t,base(v),volta);
      gl_FragColor=t;}`;
  const FS_TELA = `precision highp float;varying vec2 v;uniform sampler2D tinta;uniform vec2 px;uniform float tempo;
    float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec4 t=texture2D(tinta,v);
      float hx=texture2D(tinta,v+vec2(px.x,0.)).a-texture2D(tinta,v-vec2(px.x,0.)).a;
      float hy=texture2D(tinta,v+vec2(0.,px.y)).a-texture2D(tinta,v-vec2(0.,px.y)).a;
      vec3 n=normalize(vec3(-hx*2.2,-hy*2.2,1.));
      vec3 L=normalize(vec3(-.45,.6,.75));
      float dif=clamp(dot(n,L)*.55+.55,0.,1.);
      vec3 H=normalize(L+vec3(0,0,1));float esp=pow(max(dot(n,H),0.),34.)*.22;
      float dobra=smoothstep(.0,.55,t.a);
      vec3 c=t.rgb*(.72+.36*dif)*(.86+.14*dobra)+esp;
      /* cristais de gelo bem finos e grão de creme */
      float gr=h21(floor(v/px*1.5)+floor(tempo*.0))-.5;c+=gr*.025;
      /* vinheta suave */
      vec2 d=v-.5;c*=1.-dot(d,d)*.35;
      gl_FragColor=vec4(c,1.);}`;

  function shader(tipo, src) { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function prog(fs) {
    const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  let P;
  try { P = { init: prog(FS_INIT), vel: prog(FS_VEL), tinta: prog(FS_TINTA), tela: prog(FS_TELA) }; }
  catch (e) { console.warn('sorvete-gl', e); cv.style.background = 'linear-gradient(120deg,#ffb21c,#e8304a 40%,#f1e6d4 60%,#6a2370)'; return; }

  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function alvo(w, h) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f };
  }
  let SW, SH, vel, tinta, W = 0, H = 0, asp = 1;
  const celular = matchMedia('(max-width: 820px)').matches;
  function usarCores(pr) { CORES.forEach((c, i) => gl.uniform3fv(pr.u['c' + i], c)); }
  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, celular ? 1.5 : 1.75);
    W = Math.round(cv.clientWidth * dpr); H = Math.round(cv.clientHeight * dpr);
    if (!W || !H) return;
    cv.width = W; cv.height = H; asp = W / H;
    const base = celular ? 260 : 360;
    SH = base; SW = Math.round(base * asp);
    vel = [alvo(SW, SH), alvo(SW, SH)]; tinta = [alvo(SW, SH), alvo(SW, SH)];
    // velocidade zero (0.5,0.5) e tinta inicial
    vel.forEach(a => { gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); gl.viewport(0, 0, SW, SH); gl.clearColor(.5, .5, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); });
    gl.useProgram(P.init.p); usarCores(P.init); gl.uniform1f(P.init.u.asp, asp); gl.uniform1f(P.init.u.tempo, 0);
    tinta.forEach(a => { gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); gl.viewport(0, 0, SW, SH); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
  }

  // toque / mouse
  const ponto = { x: .5, y: .5, px: .5, py: .5, forca: 0, mexeu: false };
  function mover(e) {
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    ponto.x = x; ponto.y = y; ponto.forca = 1;
    if (!ponto.mexeu) { ponto.mexeu = true; ponto.px = x; ponto.py = y; document.getElementById('dica')?.classList.add('foi'); window.dispatchEvent(new Event('sorvete:mexeu')); }
  }
  cv.addEventListener('pointermove', mover, { passive: true });
  cv.addEventListener('pointerdown', mover, { passive: true });

  // colher fantasma: faz um 8 devagar nos primeiros segundos (mostra que o sorvete mexe)
  let fantasma = reduz ? 0 : 4.2;

  let visivel = true, t = 0, ultimo = performance.now(), rodando = false;
  function quadro(agora) {
    rodando = false;
    if (!visivel || !W) return;
    const dt = Math.min((agora - ultimo) / 1000, 1 / 30); ultimo = agora; t += dt;
    let tx = ponto.x, ty = ponto.y, f = ponto.forca;
    if (fantasma > 0 && !ponto.mexeu) {
      fantasma -= dt; const k = (4.2 - fantasma) * 1.5;
      tx = .5 + Math.sin(k) * .28; ty = .45 + Math.sin(k * 2) * .14; f = Math.min(1, (4.2 - fantasma) * 2) * Math.min(1, fantasma);
      if (ponto.px === .5 && ponto.py === .5) { ponto.px = tx; ponto.py = ty; }
    }
    let dx = (tx - ponto.px) * asp, dy = ty - ponto.py;
    const len = Math.hypot(dx, dy);
    const dir = len > 1e-4 ? [dx / len * Math.min(len * 22, 1.6), dy / len * Math.min(len * 22, 1.6)] : [0, 0];
    ponto.px = tx; ponto.py = ty; ponto.forca *= .9;

    gl.viewport(0, 0, SW, SH);
    // 1. velocidade
    gl.useProgram(P.vel.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, vel[0].t); gl.uniform1i(P.vel.u.vel, 0);
    gl.uniform2f(P.vel.u.px, 1 / SW, 1 / SH); gl.uniform3f(P.vel.u.toque, tx, ty, f * (len > 1e-4 ? 1 : 0));
    gl.uniform2f(P.vel.u.dir, dir[0], dir[1]); gl.uniform1f(P.vel.u.dt, dt * 60 * (1 / SW) * 9); gl.uniform1f(P.vel.u.raio, celular ? .006 : .0045);
    gl.bindFramebuffer(gl.FRAMEBUFFER, vel[1].f); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); vel.reverse();
    // 2. tinta
    gl.useProgram(P.tinta.p); usarCores(P.tinta);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tinta[0].t); gl.uniform1i(P.tinta.u.tinta, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, vel[0].t); gl.uniform1i(P.tinta.u.vel, 1);
    gl.uniform1f(P.tinta.u.asp, asp); gl.uniform1f(P.tinta.u.tempo, t); gl.uniform1f(P.tinta.u.dt, dt * 60 / SH * 6);
    gl.uniform1f(P.tinta.u.volta, .0018);
    gl.bindFramebuffer(gl.FRAMEBUFFER, tinta[1].f); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); tinta.reverse();
    // 3. tela
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    gl.useProgram(P.tela.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tinta[0].t); gl.uniform1i(P.tela.u.tinta, 0);
    gl.uniform2f(P.tela.u.px, 1 / SW, 1 / SH); gl.uniform1f(P.tela.u.tempo, t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    pedir();
  }
  function pedir() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }
  new IntersectionObserver(es => { visivel = es[0].isIntersecting; if (visivel) { ultimo = performance.now(); pedir(); } }).observe(cv);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const w = cv.clientWidth, h = cv.clientHeight; if (Math.abs(w * (devicePixelRatio || 1) - W) > 40 || Math.abs(h - H / (devicePixelRatio || 1)) > 160) { medir(); pedir(); } }, 200); });
  medir(); pedir();
  window.SORVETE = { reiniciar() { fantasma = reduz ? 0 : 4.2; ponto.mexeu = false; } };
})();
