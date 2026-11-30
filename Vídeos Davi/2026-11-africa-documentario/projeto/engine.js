// Motor do documentário: cada quadro é uma função do tempo (render(t)), capturado pelo Playwright.
// Camadas: globo/mapa de satélite (WebGL2) → fotos com profundidade (WebGL2) → vetores (d3-geo, canvas 2D)
// → textos (DOM) → acabamento (vinheta, grão, faixas de cinema, fade).
(function () {
  const W = 1920, H = 1080, D2R = Math.PI / 180;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const E_ = {
    lin: t => t,
    inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    sine: t => -(Math.cos(Math.PI * t) - 1) / 2,
    out: t => 1 - Math.pow(1 - t, 3),
    in: t => t * t * t,
    expoOut: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
    quintInOut: t => t < .5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2,
  };
  const prog = (t, a, b) => b <= a ? (t >= a ? 1 : 0) : clamp((t - a) / (b - a));
  // envelope: sobe em `din` a partir de a, desce em `dout` antes de b
  const env = (t, a, b, din = .6, dout = .6) => (t < a || t > b) ? 0 : Math.min(din > 0 ? E_.out(prog(t, a, a + din)) : 1, dout > 0 ? 1 - E_.in(prog(t, b - dout, b)) : 1);
  // trilha de valores [[t, v, ease?], ...] com interpolação
  function track(keys, t, def = 0) {
    if (!keys || !keys.length) return def;
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i];
      if (t <= t1) {
        const [t0, v0] = keys[i - 1];
        const k = (E_[e || 'inOut'])(prog(t, t0, t1));
        return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], k)) : lerp(v0, v1, k);
      }
    }
    return keys[keys.length - 1][1];
  }
  // números grandes: gerador pseudo-aleatório determinístico
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // ---------------- WebGL ----------------
  function mkGL(canvas, alpha = false) {
    const gl = canvas.getContext('webgl2', { alpha, antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('sem WebGL2');
    return gl;
  }
  function prog_(gl, fs) {
    const vs = `#version 300 es
    in vec2 p; out vec2 vUv; void main(){ vUv = p*.5+.5; vUv.y = 1.-vUv.y; gl_Position = vec4(p,0.,1.); }`;
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.slice(0, 400)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(pr, i); U[u.name] = gl.getUniformLocation(pr, u.name); }
    return { pr, vao, U };
  }
  function tex(gl, img, { mip = true, wrap = 'clamp' } = {}) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    const wr = wrap === 'repeat' ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap === 'repeatS' ? gl.REPEAT : wr);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap === 'repeat' ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  }
  const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('imagem: ' + src)); i.src = src; });

  // Globo em projeção ortográfica idêntica à do d3.geoOrthographic().rotate([-lon,-lat]).
  const GLOBE_FS = `#version 300 es
  precision highp float;
  in vec2 vUv; out vec4 o;
  uniform vec2 uRes, uCenter, uOff, uSun, uStarOff;
  uniform float uR, uLight, uNight, uCloud, uGrade, uStars, uAtmo, uDesat, uExpo;
  uniform vec4 uHiB;
  uniform sampler2D uDay, uHi, uNightT, uClouds, uStarsT;
  const float PI = 3.14159265;
  vec3 sampleDay(float lon, float lat){
    vec2 uv = vec2(fract((lon+PI)/(2.*PI)), (PI*.5-lat)/PI);
    vec3 c = texture(uDay, uv).rgb;
    vec2 hv = vec2((lon-uHiB.x)/(uHiB.y-uHiB.x), (uHiB.z-lat)/(uHiB.z-uHiB.w));
    if (hv.x>0. && hv.x<1. && hv.y>0. && hv.y<1.){
      float w = smoothstep(0.,.03,hv.x)*smoothstep(1.,.97,hv.x)*smoothstep(0.,.03,hv.y)*smoothstep(1.,.97,hv.y);
      c = mix(c, texture(uHi, hv).rgb, w);
    }
    return c;
  }
  void main(){
    vec2 px = vec2(vUv.x*uRes.x, vUv.y*uRes.y);           // pixel (y para baixo)
    vec2 c = uRes*.5 + uOff;
    float x = (px.x-c.x)/uR, y = (c.y-px.y)/uR;
    float rr = x*x+y*y;
    vec3 sunV = vec3(cos(uSun.y)*cos(uSun.x), cos(uSun.y)*sin(uSun.x), sin(uSun.y));
    vec3 col;
    vec2 suv = vec2(vUv.x, vUv.y*uRes.y/uRes.x)*.62 + uStarOff;
    vec3 st = texture(uStarsT, suv).rgb; st = pow(st, vec3(1.6))*1.6*uStars;
    if (rr > 1.){
      float d = (sqrt(rr)-1.)*uR;
      // brilho da atmosfera, mais forte no lado iluminado
      float side = 1.;
      if (uLight > .01){
        // direção na borda (aprox.) em coordenadas do mundo
        float lam = atan(x, 0.), ph = asin(clamp(y/sqrt(rr),-1.,1.));
      }
      float g = exp(-d/(uR*.028+5.))*uAtmo;
      col = st*(1.-clamp(g*2.,0.,1.)) + vec3(.30,.55,1.)*g*.85;
    } else {
      float z = sqrt(1.-rr);
      float lam = atan(x, z), phi = asin(clamp(y,-1.,1.));
      float cp = cos(phi);
      vec3 v = vec3(cos(lam)*cp, sin(lam)*cp, sin(phi));
      float dphi = -uCenter.y, cd = cos(dphi), sd = sin(dphi);
      float lam0 = atan(v.y, v.x*cd + v.z*sd);
      float phi0 = asin(clamp(v.z*cd - v.x*sd, -1., 1.));
      float lon = lam0 + uCenter.x;
      lon = mod(lon+PI, 2.*PI) - PI;
      vec3 day = sampleDay(lon, phi0);
      // grade documental: oceano escurecido, terra menos saturada e mais quente
      float ocean = smoothstep(.02,.12, day.b - max(day.r, day.g*.92));
      float lum = dot(day, vec3(.299,.587,.114));
      vec3 graded = mix(day, vec3(lum), .30*uDesat);
      graded *= vec3(1.06,1.0,.92);
      graded = mix(graded, graded*vec3(.20,.30,.42), ocean*uGrade);
      graded = mix(day, graded, max(uGrade, uDesat));
      graded *= uExpo;
      // nuvens
      vec2 cuv = vec2(fract((lon+PI)/(2.*PI)), (PI*.5-phi0)/PI);
      float cl = texture(uClouds, cuv).r * uCloud;
      // luz do sol
      vec3 n = vec3(cos(phi0)*cos(lon), cos(phi0)*sin(lon), sin(phi0));
      float lamb = dot(n, sunV);
      float dayF = smoothstep(-.10, .22, lamb);
      vec3 lit = graded*(.30+.85*max(lamb,0.)) ;
      lit = mix(lit, vec3(1.), cl*.85*(.25+.75*max(lamb,0.)));
      vec3 nt = texture(uNightT, cuv).rgb;
      float city = smoothstep(.10, .55, nt.r) * (1. - smoothstep(.0, .25, nt.b - nt.r));
      vec3 nl = vec3(1.0,.74,.38) * city * 1.5 * uNight + vec3(.006,.010,.022);
      vec3 phys = mix(nl + graded*.025, lit, dayF);
      // borda: escurecimento e atmosfera
      phys *= mix(.45, 1., pow(z, .35));
      phys += vec3(.25,.48,1.)*pow(1.-z, 3.)*.55*dayF*uAtmo;
      vec3 flat_ = mix(graded, vec3(1.), cl*.5);
      col = mix(flat_, phys, uLight);
      // antisserrilhado na borda do disco
      float aa = clamp((1.-sqrt(rr))*uR, 0., 1.);
      vec3 outside = st + vec3(.30,.55,1.)*uAtmo*.85;
      col = mix(outside, col, aa);
    }
    o = vec4(col, 1.);
  }`;

  // Foto com mapa de profundidade: paralaxe 2,5D, zoom, desfoque de movimento e máscara circular.
  const PHOTO_FS = `#version 300 es
  precision highp float;
  in vec2 vUv; out vec4 o;
  uniform sampler2D uTex, uDepth;
  uniform vec2 uRes, uFocus, uShift, uBlur;
  uniform float uImgAR, uZoom, uAlpha, uSat, uCon, uWarm, uExpo, uDepthOn, uRot;
  uniform vec3 uMask; // cx, cy (px), raio (px); raio<0 = sem máscara
  vec2 baseUv(vec2 s){
    float scrAR = uRes.x/uRes.y;
    vec2 q = s-.5;
    float cr = cos(uRot), sr = sin(uRot);
    q = vec2(q.x*cr - q.y*sr/scrAR*1., q.x*sr*scrAR + q.y*cr);
    if (uImgAR > scrAR) q *= vec2(scrAR/uImgAR, 1.); else q *= vec2(1., uImgAR/scrAR);
    return q/uZoom + uFocus;
  }
  vec3 grab(vec2 uvb){
    vec2 uv = uvb;
    if (uDepthOn > .5){
      for (int i=0;i<4;i++){ float d = texture(uDepth, clamp(uv,0.,1.)).r; uv = uvb - uShift*(d-.5); }
    }
    return texture(uTex, clamp(uv, .0005, .9995)).rgb;
  }
  void main(){
    vec2 uvb = baseUv(vUv);
    vec3 c;
    if (length(uBlur) > 0.0001){
      c = vec3(0.); for (int i=0;i<14;i++){ float k = float(i)/13.-.5; c += grab(uvb + uBlur*k); } c /= 14.;
    } else c = grab(uvb);
    float l = dot(c, vec3(.299,.587,.114));
    c = mix(vec3(l), c, uSat);
    c = (c-.5)*uCon+.5;
    c *= vec3(1.+.06*uWarm, 1.+.01*uWarm, 1.-.07*uWarm);
    c *= uExpo;
    float a = uAlpha;
    if (uMask.z >= 0.){
      vec2 px = vUv*uRes; float d = length(px-uMask.xy);
      a *= 1.-smoothstep(uMask.z-30., uMask.z, d);
    }
    o = vec4(clamp(c,0.,1.), a);
  }`;

  const Engine = {};
  window.Engine = Engine;
  let TL, G, P, gGL, pGL, V, ui, post, sub;
  const IMG = {}, PT = {}, FLAGS = {};
  let world, countries, byName = {}, africaUnion, africaNames;

  Engine.init = async function (timeline) {
    TL = timeline;
    if (/nofotos/.test(location.search)) { TL.photos = []; TL.vectors.forEach(v => { if (v.type === 'mosaic') v.keys = []; }); }
    await document.fonts.ready;
    await Promise.all(['400 20px Serif', '600 20px Serif', 'italic 400 20px Serif', '500 20px Sans', '600 20px Sans', '700 20px Sans', '500 20px Mono'].map(f => document.fonts.load(f, 'ÁáÃãçéêõ')));
    // texturas do globo
    const [day, hi, night, clouds, stars] = await Promise.all(['assets/earth_day.jpg', 'assets/africa_hi.jpg', 'assets/earth_night.jpg', 'assets/clouds.jpg', 'assets/stars.jpg'].map(loadImg));
    gGL = mkGL(document.getElementById('globe'));
    G = prog_(gGL, GLOBE_FS);
    const gl = gGL; gl.useProgram(G.pr);
    const T = [tex(gl, day, { wrap: 'repeatS' }), tex(gl, hi), tex(gl, night, { wrap: 'repeatS' }), tex(gl, clouds, { wrap: 'repeatS' }), tex(gl, stars, { wrap: 'repeat' })];
    ['uDay', 'uHi', 'uNightT', 'uClouds', 'uStarsT'].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[i]); gl.uniform1i(G.U[n], i); });
    gl.uniform4f(G.U.uHiB, -26 * D2R, 66 * D2R, 40 * D2R, -40 * D2R);
    gl.uniform2f(G.U.uRes, W, H);
    // fotos
    pGL = mkGL(document.getElementById('photo'), true);
    P = prog_(pGL, PHOTO_FS);
    pGL.useProgram(P.pr); pGL.uniform2f(P.U.uRes, W, H);
    pGL.enable(pGL.BLEND); pGL.blendFuncSeparate(pGL.SRC_ALPHA, pGL.ONE_MINUS_SRC_ALPHA, pGL.ONE, pGL.ONE_MINUS_SRC_ALPHA);
    const keys = [...new Set((TL.photos || []).map(p => p.key))];
    await Promise.all(keys.map(async k => {
      const im = await loadImg(`assets/fotos/${k}.jpg`);
      let dm = null; try { dm = await loadImg(`assets/fotos/${k}.depth.png`); } catch (e) { }
      IMG[k] = im;
      PT[k] = { t: tex(pGL, im), d: dm ? tex(pGL, dm) : null, ar: im.width / im.height };
    }));
    // mapa
    world = await (await fetch('assets/countries-50m.json')).json();
    countries = topojson.feature(world, world.objects.countries).features;
    countries.forEach(f => { byName[f.properties.name] = f; });
    africaNames = TL.africa || [];
    africaUnion = topojson.merge(world, world.objects.countries.geometries.filter(g => africaNames.includes(g.properties.name)));
    const flagCodes = [...new Set((TL.vectors || []).filter(v => v.flag).map(v => v.flag))];
    await Promise.all(flagCodes.map(async c => { FLAGS[c] = await loadImg(`assets/bandeiras/${c}.png`); }));
    V = document.getElementById('vec').getContext('2d');
    post = document.getElementById('post').getContext('2d');
    ui = document.getElementById('ui');
    sub = document.createElement('div'); sub.id = 'sub'; document.getElementById('stage').appendChild(sub);
    buildUI();
    hatch = mkHatch();
    for (const k of Object.keys(IMG)) { } // pronto
    const miss = (TL.vectors || []).flatMap(v => (v.names || (v.name ? [v.name] : []))).filter(n => !byName[n]);
    if (miss.length) console.error('países não achados: ' + miss.join(', '));
  };

  // ---------------- câmera do globo ----------------
  // keys: {t, lon, lat, R, ox, oy, e}
  function camAt(t) {
    const K = TL.cam;
    if (t <= K[0].t) return { ...K[0] };
    for (let i = 1; i < K.length; i++) {
      const b = K[i];
      if (t <= b.t) {
        const a = K[i - 1];
        const k = (E_[b.e || 'inOut'])(prog(t, a.t, b.t));
        const ip = d3.geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
        const [lon, lat] = ip(k);
        // zoom em escala log, com "salto" para viagens longas
        const dist = d3.geoDistance([a.lon, a.lat], [b.lon, b.lat]);
        const lr = lerp(Math.log(a.R), Math.log(b.R), k) - (b.hop ? b.hop : 0) * Math.sin(Math.PI * k) * dist;
        return { lon, lat, R: Math.exp(lr), ox: lerp(a.ox || 0, b.ox || 0, k), oy: lerp(a.oy || 0, b.oy || 0, k) };
      }
    }
    return { ...K[K.length - 1] };
  }
  function projFor(cam) {
    return d3.geoOrthographic().rotate([-cam.lon, -cam.lat]).scale(cam.R).translate([W / 2 + (cam.ox || 0), H / 2 + (cam.oy || 0)]).clipAngle(90).precision(.3);
  }

  function drawGlobe(t, cam) {
    const gl = gGL, U = G.U, g = TL.globe;
    const v = k => track(g[k], t, 0);
    gl.viewport(0, 0, W, H);
    gl.useProgram(G.pr); gl.bindVertexArray(G.vao);
    gl.uniform2f(U.uCenter, cam.lon * D2R, cam.lat * D2R);
    gl.uniform2f(U.uOff, cam.ox || 0, cam.oy || 0);
    gl.uniform1f(U.uR, cam.R);
    const sun = track(g.sun, t, [20, 5]);
    gl.uniform2f(U.uSun, sun[0] * D2R, sun[1] * D2R);
    gl.uniform1f(U.uLight, v('light')); gl.uniform1f(U.uNight, v('night')); gl.uniform1f(U.uCloud, v('cloud'));
    gl.uniform1f(U.uGrade, v('grade')); gl.uniform1f(U.uDesat, v('desat')); gl.uniform1f(U.uStars, v('stars'));
    gl.uniform1f(U.uAtmo, v('atmo')); gl.uniform1f(U.uExpo, track(g.expo, t, 1));
    gl.uniform2f(U.uStarOff, t * .0009 + cam.lon * .0006, cam.lat * .0004);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // ---------------- fotos ----------------
  function drawPhotos(t, cam) {
    const gl = pGL, U = P.U;
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(P.pr); gl.bindVertexArray(P.vao);
    let any = 0;
    for (const ph of TL.photos) {
      const cov0 = any;
      if (t < ph.t0 || t > ph.t1) continue;
      const p = prog(t, ph.t0, ph.t1);
      const pe = (ph.ease ? E_[ph.ease] : E_.lin)(p);
      let a = env(t, ph.t0, ph.t1, ph.fin ?? .8, ph.fout ?? .8);
      if (ph.fin === 0 && t >= ph.t0) a = Math.min(1, ph.fout ? 1 - E_.in(prog(t, ph.t1 - ph.fout, ph.t1)) : 1);
      a *= (ph.alpha ?? 1);
      if (a <= 0.002) continue;
      const T = PT[ph.key];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.t); gl.uniform1i(U.uTex, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.d || T.t); gl.uniform1i(U.uDepth, 1);
      gl.uniform1f(U.uDepthOn, T.d && ph.depth !== false ? 1 : 0);
      gl.uniform1f(U.uImgAR, T.ar);
      const z = ph.zoom || [1.08, 1.18];
      gl.uniform1f(U.uZoom, lerp(z[0], z[1], pe));
      const f0 = ph.focus ? ph.focus[0] : [.5, .5], f1 = ph.focus ? (ph.focus[1] || ph.focus[0]) : [.5, .5];
      gl.uniform2f(U.uFocus, lerp(f0[0], f1[0], pe), lerp(f0[1], f1[1], pe));
      const s0 = ph.shift ? ph.shift[0] : [-.018, 0], s1 = ph.shift ? (ph.shift[1] || [0, 0]) : [.018, 0];
      gl.uniform2f(U.uShift, lerp(s0[0], s1[0], pe), lerp(s0[1], s1[1], pe));
      // desfoque de movimento nas entradas/saídas tipo chicote
      let bx = 0, by = 0;
      if (ph.whipIn) { const k = 1 - E_.out(prog(t, ph.t0, ph.t0 + ph.whipIn)); bx += ph.whipDir ? ph.whipDir[0] * k * .25 : k * .25; by += ph.whipDir ? ph.whipDir[1] * k * .25 : 0; }
      if (ph.whipOut) { const k = E_.in(prog(t, ph.t1 - ph.whipOut, ph.t1)); bx += k * .25; }
      gl.uniform2f(U.uBlur, bx, by);
      gl.uniform1f(U.uRot, ph.rot ? lerp(ph.rot[0], ph.rot[1], pe) * D2R : 0);
      const gr = ph.grade || {};
      gl.uniform1f(U.uSat, gr.sat ?? .86); gl.uniform1f(U.uCon, gr.con ?? 1.06); gl.uniform1f(U.uWarm, gr.warm ?? .6); gl.uniform1f(U.uExpo, (gr.expo ?? .96) * (ph.dim ? lerp(1, ph.dim, env(t, ph.dimAt || ph.t0, ph.t1, .8, 0)) : 1));
      if (ph.mask) {
        const m = ph.mask; let mx = m.x, my = m.y;
        if (m.at) { const c = projFor(cam)(m.at); if (c) { mx = c[0]; my = c[1]; } }
        const r = lerp(m.r0 ?? 16, m.r1 ?? 2400, E_.inOut(prog(t, m.t0 ?? ph.t0, m.t1 ?? ph.t0 + 1.2))); gl.uniform3f(U.uMask, mx, my, r);
      }
      else gl.uniform3f(U.uMask, 0, 0, -1);
      gl.uniform1f(U.uAlpha, a);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const mk = ph.mask ? E_.inOut(prog(t, ph.mask.t0 ?? ph.t0, ph.mask.t1 ?? ph.t0 + 1.2)) : 1;
      any = Math.max(cov0, a * mk);
    }
    return any;
  }

  // ---------------- vetores ----------------
  let hatch;
  function mkHatch() {
    const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
    x.strokeStyle = 'rgba(226,80,60,.75)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(-4, 20); x.lineTo(20, -4); x.moveTo(-4, 4); x.lineTo(4, -4); x.moveTo(12, 20); x.lineTo(20, 12); x.stroke();
    return V.createPattern(c, 'repeat');
  }
  function measure(path, obj) {
    let L = 0, x0 = 0, y0 = 0, sx = 0, sy = 0, best = 0, cur = 0;
    const ctx = {
      moveTo(x, y) { best = Math.max(best, cur); cur = 0; x0 = sx = x; y0 = sy = y; },
      lineTo(x, y) { const d = Math.hypot(x - x0, y - y0); L += d; cur += d; x0 = x; y0 = y; },
      closePath() { const d = Math.hypot(sx - x0, sy - y0); L += d; cur += d; x0 = sx; y0 = sy; },
      arc() { }, rect() { },
    };
    path.context(ctx)(obj); best = Math.max(best, cur);
    return { L, best };
  }
  function label(x, y, txt, o = {}) {
    V.save();
    V.font = o.font || '600 17px Sans';
    V.letterSpacing = o.ls || '4px';
    V.textAlign = o.align || 'left'; V.textBaseline = 'middle';
    V.shadowColor = 'rgba(0,0,0,.85)'; V.shadowBlur = 8;
    V.fillStyle = o.color || 'rgba(255,255,255,.92)';
    V.fillText(txt, x, y);
    if (o.sub) { V.font = '500 14px Mono'; V.letterSpacing = '1.5px'; V.fillStyle = 'rgba(255,255,255,.6)'; V.fillText(o.sub, x, y + 22); }
    V.restore();
  }
  function fmtCoord(lon, lat) {
    const a = Math.abs(lat).toFixed(2).replace('.', ',') + '°' + (lat >= 0 ? 'N' : 'S');
    const b = Math.abs(lon).toFixed(2).replace('.', ',') + '°' + (lon >= 0 ? 'L' : 'O');
    return a + '  ' + b;
  }
  function drawVectors(t, cam) {
    V.clearRect(0, 0, W, H);
    const proj = projFor(cam), path = d3.geoPath(proj, V);
    const vis = track(TL.globe.vec, t, 0);
    for (const it of TL.vectors) {
      if (t < it.t0 || t > it.t1) continue;
      const a = env(t, it.t0, it.t1, it.fin ?? .8, it.fout ?? .8) * (it.alpha ?? 1);
      if (a <= .003) continue;
      V.save(); V.globalAlpha = a;
      const p = prog(t, it.t0 + (it.delay || 0), it.t0 + (it.delay || 0) + (it.draw || 1.6));
      switch (it.type) {
        case 'grat': {
          V.beginPath(); path(d3.geoGraticule10()); V.strokeStyle = 'rgba(255,255,255,.07)'; V.lineWidth = 1; V.stroke();
          break;
        }
        case 'borders': {
          const fs = it.africaOnly ? countries.filter(f => africaNames.includes(f.properties.name)) : countries;
          V.beginPath(); fs.forEach(f => path(f)); V.strokeStyle = it.color || 'rgba(255,255,255,.28)'; V.lineWidth = it.w || 1; V.stroke();
          break;
        }
        case 'africa': { // contorno do continente desenhado aos poucos
          V.beginPath(); path(africaUnion);
          if (it.fill) { V.fillStyle = it.fill; V.fill(); }
          const m = measure(d3.geoPath(proj), africaUnion);
          V.setLineDash([m.best * E_.inOut(p) + .01, 1e6]);
          V.strokeStyle = it.color || '#c9a45c'; V.lineWidth = it.w || 2.2; V.shadowColor = 'rgba(201,164,92,.6)'; V.shadowBlur = 12;
          V.beginPath(); path(africaUnion); V.stroke();
          break;
        }
        case 'country': {
          const names = it.names || [it.name];
          const pulse = it.pulse ? .65 + .35 * Math.sin((t - it.t0) * 3.2) : 1;
          for (const n of names) {
            const f = byName[n]; if (!f) continue;
            V.beginPath(); path(f);
            if (it.hatch) { V.fillStyle = hatch; V.globalAlpha = a * .9 * pulse; V.fill(); V.globalAlpha = a; }
            if (it.fill !== false) { V.fillStyle = it.fill || 'rgba(201,164,92,.22)'; V.globalAlpha = a * pulse * E_.out(p); V.fill(); V.globalAlpha = a; }
            V.strokeStyle = it.stroke || '#d9b56a'; V.lineWidth = it.w || 2; V.shadowColor = it.glow || 'rgba(201,164,92,.7)'; V.shadowBlur = 10;
            V.stroke(); V.shadowBlur = 0;
          }
          if (it.label) {
            const c = it.at ? proj(it.at) : path.centroid(byName[names[0]]);
            if (c) label(c[0] + (it.dx || 0), c[1] + (it.dy || 0), it.label, { align: it.align || 'center', sub: it.sub, color: it.lcolor, font: it.font });
          }
          break;
        }
        case 'zone': { // círculo de conflito pulsando
          const c = proj(it.at); if (!c) break;
          const r = (it.r || 40) * (cam.R / 900) ** (it.scaleWithZoom === false ? 0 : 1);
          const ph = ((t - it.t0) * .7) % 1;
          V.fillStyle = 'rgba(194,65,47,.22)'; V.beginPath(); V.arc(c[0], c[1], r, 0, 7); V.fill();
          V.strokeStyle = `rgba(226,90,70,${.8 * (1 - ph)})`; V.lineWidth = 2; V.beginPath(); V.arc(c[0], c[1], r * (1 + ph * .8), 0, 7); V.stroke();
          V.fillStyle = '#e25a46'; V.beginPath(); V.arc(c[0], c[1], 4.5, 0, 7); V.fill();
          if (it.label) label(c[0] + (it.dx ?? r + 14), c[1] + (it.dy || 0), it.label, { align: it.align || 'left', sub: it.sub });
          break;
        }
        case 'pin': {
          const c = proj(it.at); if (!c) break;
          const ph = ((t - it.t0) * .8) % 1, k = E_.out(p);
          V.strokeStyle = `rgba(226,200,143,${.9 * (1 - ph)})`; V.lineWidth = 1.5; V.beginPath(); V.arc(c[0], c[1], 6 + ph * 26, 0, 7); V.stroke();
          V.fillStyle = it.color || '#e2c88f'; V.beginPath(); V.arc(c[0], c[1], 5 * k + .01, 0, 7); V.fill();
          if (it.line !== false && it.label) { V.strokeStyle = 'rgba(226,200,143,.8)'; V.lineWidth = 1.2; V.beginPath(); V.moveTo(c[0], c[1]); V.lineTo(c[0] + (it.dx ?? 40) * k, c[1] + (it.dy ?? -40) * k); V.stroke(); }
          if (it.label) label(c[0] + (it.dx ?? 40) + (it.align === 'right' ? -8 : 8), c[1] + (it.dy ?? -40), it.label, { align: it.align || 'left', sub: it.sub, color: it.lcolor });
          if (it.flag && FLAGS[it.flag]) {   // bandeira acima do rótulo
            const fi = FLAGS[it.flag], fh = 26, fw = fh * fi.width / fi.height;
            const lx = c[0] + (it.dx ?? 40) + (it.align === 'right' ? -8 : 8), ly = c[1] + (it.dy ?? -40);
            const fx = it.align === 'right' ? lx - fw : lx, fy = ly - 16 - fh, kk = E_.out(p);
            V.save(); V.globalAlpha *= kk; V.shadowColor = 'rgba(0,0,0,.6)'; V.shadowBlur = 8;
            V.drawImage(fi, fx, fy + (1 - kk) * 8, fw, fh); V.shadowBlur = 0; V.strokeStyle = 'rgba(255,255,255,.55)'; V.lineWidth = 1; V.strokeRect(fx + .5, fy + (1 - kk) * 8 + .5, fw - 1, fh - 1); V.restore();
          }
          break;
        }
        case 'route': { // linha geodésica/rota com brilho, desenhada aos poucos
          const pts = it.pts;
          const line = { type: 'LineString', coordinates: pts };
          const gp = d3.geoPath(proj);
          const m = measure(gp, line);
          const ks = E_.inOut(p);
          V.setLineDash(it.dash ? [] : []);
          V.lineCap = 'round';
          V.strokeStyle = it.color || 'rgba(226,200,143,.95)'; V.lineWidth = it.w || 2.4;
          V.shadowColor = it.glow || 'rgba(226,200,143,.8)'; V.shadowBlur = 14;
          if (it.dash) { V.setLineDash(it.dash); V.lineDashOffset = -(t - it.t0) * 40; }
          // revelação: recorta o comprimento desenhado
          V.beginPath(); path(line);
          if (!it.dash) { V.setLineDash([m.L * ks + .01, 1e6]); }
          V.stroke();
          if (it.dash && ks < 1) { /* para tracejado, revelamos com máscara de alfa ao longo do tempo */ }
          // ponto viajando
          if (it.dot !== false && ks > 0 && ks < 1) {
            const ip = interpLine(pts, ks); const c = proj(ip);
            if (c) { V.shadowBlur = 20; V.fillStyle = '#fff'; V.beginPath(); V.arc(c[0], c[1], 4, 0, 7); V.fill(); }
          }
          if (it.blocked && t > it.blocked) { // "X" de bloqueio
            const c = proj(it.blockAt); if (c) { const k = E_.out(prog(t, it.blocked, it.blocked + .5)); V.setLineDash([]); V.strokeStyle = '#e25a46'; V.lineWidth = 4; V.shadowColor = 'rgba(226,90,70,.8)'; const s = 14 * k; V.beginPath(); V.moveTo(c[0] - s, c[1] - s); V.lineTo(c[0] + s, c[1] + s); V.moveTo(c[0] + s, c[1] - s); V.lineTo(c[0] - s, c[1] + s); V.stroke(); }
          }
          break;
        }
        case 'label': {
          const c = it.at ? proj(it.at) : [it.x, it.y]; if (!c) break;
          label(c[0] + (it.dx || 0), c[1] + (it.dy || 0), it.text, { align: it.align || 'center', font: it.font, ls: it.ls, color: it.color, sub: it.sub });
          break;
        }
        case 'arcs': { // conexões da África com o mundo
          const from = it.from;
          it.to.forEach((dst, i) => {
            const k = E_.inOut(prog(t, it.t0 + (it.delay || 0) + i * (it.stagger || .25), it.t0 + (it.delay || 0) + i * (it.stagger || .25) + (it.draw || 1.4)));
            if (k <= 0) return;
            const ip = d3.geoInterpolate(from, dst);
            const N = 40, pts = []; for (let j = 0; j <= N * k; j++) pts.push(ip(j / N));
            V.beginPath(); path({ type: 'LineString', coordinates: pts });
            V.strokeStyle = it.color || 'rgba(226,200,143,.8)'; V.lineWidth = 1.6; V.shadowColor = 'rgba(226,200,143,.7)'; V.shadowBlur = 10; V.stroke();
            const c = proj(pts[pts.length - 1]); if (c && k < 1) { V.fillStyle = '#fff'; V.beginPath(); V.arc(c[0], c[1], 3, 0, 7); V.fill(); }
            if (k >= 1) { const c2 = proj(dst); if (c2) { V.fillStyle = '#e2c88f'; V.beginPath(); V.arc(c2[0], c2[1], 3.5, 0, 7); V.fill(); } }
          });
          break;
        }
        case 'mosaic': drawMosaic(t, it, proj, path, a); break;
      }
      V.restore();
    }
  }
  function interpLine(pts, k) {
    // posição ao longo de uma linha de vários pontos (por distância angular)
    const segs = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const d = d3.geoDistance(pts[i - 1], pts[i]); segs.push(d); tot += d; }
    let goal = k * tot;
    for (let i = 0; i < segs.length; i++) { if (goal <= segs[i]) return d3.geoInterpolate(pts[i], pts[i + 1])(goal / segs[i]); goal -= segs[i]; }
    return pts[pts.length - 1];
  }
  // mosaico de fotos recortado no formato da África
  function drawMosaic(t, it, proj, path, a) {
    const keys = it.keys; const cell = it.cell || 64;
    V.save();
    V.beginPath(); path(africaUnion); V.clip();
    const b = d3.geoPath(proj).bounds(africaUnion);
    const r = rng(7);
    let i = 0;
    for (let y = b[0][1] - cell; y < b[1][1] + cell; y += cell) {
      for (let x = b[0][0] - cell; x < b[1][0] + cell; x += cell) {
        const k = keys[(i * 7 + Math.floor(r() * 5)) % keys.length]; i++;
        const d = r() * (it.spread || 1.4);
        const ap = E_.out(prog(t, it.t0 + d, it.t0 + d + .5));
        if (ap <= 0) continue;
        const im = IMG[k]; if (!im) continue;
        const s = Math.max(cell / im.width, cell / im.height);
        const sw = cell / s, sh = cell / s;
        V.globalAlpha = a * ap;
        V.filter = 'saturate(.8) contrast(1.05)';
        V.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x + 1, y + 1, cell - 2, cell - 2);
      }
    }
    V.filter = 'none';
    V.restore();
    V.save(); V.globalAlpha = a; V.beginPath(); path(africaUnion); V.strokeStyle = '#c9a45c'; V.lineWidth = 2; V.stroke(); V.restore();
  }

  // ---------------- textos (DOM) ----------------
  let UIEL = [];
  function h(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function buildUI() {
    ui.innerHTML = '';
    UIEL = (TL.overlays || []).map(o => {
      let el;
      switch (o.type) {
        case 'news': el = h(`<div class="news"><div class="src"><span>${o.src}</span><span>${o.date}</span></div><div class="hl">${o.hl}</div>${o.tr ? `<div class="tr">${o.tr}</div>` : ''}</div>`); break;
        case 'data': el = h(`<div class="data ${o.cls || ''}"><div class="rule"></div><div class="num"><span class="v">${o.num}</span>${o.unit ? `<small>${o.unit}</small>` : ''}</div><div class="lab">${o.lab}</div>${o.fonte ? `<div class="fonte">${o.fonte}</div>` : ''}</div>`); break;
        case 'lt': el = h(`<div class="lt"><div class="rule"></div><div class="k">${o.k}</div><div class="n">${o.n}</div>${o.r ? `<div class="r">${o.r}</div>` : ''}</div>`); break;
        case 'cap': el = h(`<div class="cap"><div class="num">${o.num}</div><div class="t">${o.title}</div><div class="s">${o.sub}</div><div class="rule"></div></div>`); break;
        case 'title': el = h(`<div class="title"><div class="a">${o.a}</div><div class="rule"></div><div class="b">${o.b}</div></div>`); break;
        case 'kw': el = h(`<div class="kw ${o.cls || ''}">${o.text}</div>`); break;
        case 'cred': el = h(`<div class="cred">${o.text}</div>`); break;
        case 'place': el = h(`<div class="place"><div class="p">${o.p}</div><div class="c">${o.c || ''}</div></div>`); break;
        case 'fim': el = h(`<div class="fim"><div class="l1">${o.l1}</div><div class="l2">${o.l2}</div></div>`); break;
        case 'creds': el = h(`<div class="creds">${o.html}</div>`); break;
        case 'html': el = h(o.html); break;
      }
      if (o.x != null) el.style.left = o.x + 'px'; if (o.y != null) el.style.top = o.y + 'px';
      if (o.r != null && o.type !== 'lt') { el.style.right = o.r + 'px'; el.style.left = 'auto'; }
      if (o.b != null && o.type !== 'title') { el.style.bottom = o.b + 'px'; el.style.top = 'auto'; }
      if (o.w) el.style.width = o.w + 'px';
      el.style.display = 'none';
      // letras separadas para revelação
      if (o.type === 'title' || o.type === 'fim' || o.type === 'cap') {
        el.querySelectorAll('.a,.l1,.l2,.t').forEach(n => { n.innerHTML = [...n.textContent].map(ch => `<span style="display:inline-block;white-space:pre">${ch}</span>`).join(''); });
      }
      ui.appendChild(el);
      return el;
    });
  }
  const fmtNum = n => Math.round(n).toLocaleString('pt-BR');
  function drawUI(t) {
    (TL.overlays || []).forEach((o, i) => {
      const el = UIEL[i];
      if (t < o.t0 || t > o.t1) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
      el.style.display = '';
      const a = env(t, o.t0, o.t1, o.fin ?? .7, o.fout ?? .6);
      const pin = E_.expoOut(prog(t, o.t0, o.t0 + (o.fin ?? .7) * 1.6));
      const pout = E_.in(prog(t, o.t1 - (o.fout ?? .6), o.t1));
      el.style.opacity = a;
      switch (o.type) {
        case 'news': {
          el.style.transform = `translate3d(${(1 - pin) * (o.fromRight ? 60 : -60)}px,0,0)`;
          el.style.filter = `blur(${(1 - pin) * 8 + pout * 6}px)`;
          const hl = el.querySelector('.hl'); hl.style.clipPath = `inset(0 ${100 - 100 * E_.out(prog(t, o.t0 + .2, o.t0 + 1.3))}% 0 0)`;
          break;
        }
        case 'data': {
          el.style.transform = `translate3d(0,${(1 - pin) * 30}px,0)`;
          if (o.count) { const v = el.querySelector('.v'); v.textContent = fmtNum(o.count * E_.out(prog(t, o.t0 + .2, o.t0 + (o.countDur || 2.2)))); }
          el.querySelector('.rule').style.width = 64 * E_.out(prog(t, o.t0, o.t0 + 1)) + 'px';
          break;
        }
        case 'lt': {
          el.querySelector('.rule').style.width = 340 * E_.expoOut(prog(t, o.t0, o.t0 + 1.2)) + 'px';
          [...el.children].slice(1).forEach((c, j) => { const k = E_.out(prog(t, o.t0 + .25 + j * .15, o.t0 + 1.1 + j * .15)); c.style.opacity = k; c.style.transform = `translate3d(0,${(1 - k) * 16}px,0)`; });
          el.style.transform = `translate3d(${-pout * 30}px,0,0)`;
          break;
        }
        case 'cap': {
          const num = el.querySelector('.num'); const k0 = E_.out(prog(t, o.t0, o.t0 + 1)); num.style.opacity = k0; num.style.transform = `translate3d(0,${(1 - k0) * 20}px,0)`;
          const sp = el.querySelectorAll('.t span'); sp.forEach((s, j) => { const k = E_.out(prog(t, o.t0 + .3 + j * .022, o.t0 + .9 + j * .022)); s.style.opacity = k; s.style.transform = `translate3d(0,${(1 - k) * 26}px,0)`; s.style.filter = `blur(${(1 - k) * 6}px)`; });
          const s2 = el.querySelector('.s'); const k2 = E_.out(prog(t, o.t0 + 1, o.t0 + 1.8)); s2.style.opacity = k2;
          el.querySelector('.rule').style.width = 220 * E_.expoOut(prog(t, o.t0 + .8, o.t0 + 2)) + 'px';
          el.style.filter = `blur(${pout * 10}px)`;
          break;
        }
        case 'title': {
          const sp = el.querySelectorAll('.a span'); const n = sp.length;
          sp.forEach((s, j) => { const d = Math.abs(j - (n - 1) / 2) / n; const k = E_.out(prog(t, o.t0 + .2 + d * .9, o.t0 + 1.6 + d * .9)); s.style.opacity = k; s.style.filter = `blur(${(1 - k) * 14}px)`; s.style.transform = `scale(${1 + (1 - k) * .25})`; });
          el.querySelector('.rule').style.transform = `scaleX(${E_.expoOut(prog(t, o.t0 + 1.2, o.t0 + 2.6))})`;
          const b = el.querySelector('.b'); const kb = E_.out(prog(t, o.t0 + 1.8, o.t0 + 3)); b.style.opacity = kb; b.style.letterSpacing = (0.62 + (1 - kb) * .3) + 'em';
          el.style.transform = `scale(${1 + prog(t, o.t0, o.t1) * .04})`;
          el.style.filter = `blur(${pout * 12}px)`;
          break;
        }
        case 'kw': {
          const k = E_.out(prog(t, o.t0, o.t0 + .8));
          el.style.transform = `translate3d(0,${(1 - k) * 18}px,0)`; el.style.filter = `blur(${(1 - k) * 8}px)`;
          el.style.letterSpacing = o.cls && o.cls.includes('serif') ? '' : (0.3 + (1 - k) * .25) + 'em';
          break;
        }
        case 'fim': {
          ['.l1', '.l2'].forEach((sel, L) => { const sp = el.querySelectorAll(sel + ' span'); sp.forEach((s, j) => { const st = o.t0 + L * (o.gap || 2.2) + j * .035; const k = E_.out(prog(t, st, st + .9)); s.style.opacity = k; s.style.filter = `blur(${(1 - k) * 10}px)`; s.style.transform = `translate3d(0,${(1 - k) * 12}px,0)`; }); });
          break;
        }
        case 'creds': {
          const dur = o.t1 - o.t0; const k = prog(t, o.t0, o.t1);
          el.style.transform = `translate3d(0,${lerp(o.y0 || 0, o.y1 != null ? o.y1 : -(el.offsetHeight - 200), k)}px,0)`;
          break;
        }
        case 'place': {
          const k = E_.out(prog(t, o.t0, o.t0 + .9)); el.style.transform = `translate3d(${(1 - k) * -20}px,0,0)`;
          break;
        }
      }
    });
  }
  // HUD (coordenadas + capítulo)
  let hudEl, chapEl;
  function drawHUD(t, cam) {
    if (!hudEl) { hudEl = h('<div id="hud"></div>'); chapEl = h('<div id="chap"></div>'); ui.appendChild(hudEl); ui.appendChild(chapEl); }
    const a = track(TL.hud, t, 0);
    hudEl.style.opacity = a; chapEl.style.opacity = a;
    if (a > 0) {
      const lab = (TL.hudLabels || []).filter(l => t >= l[0]).pop();
      hudEl.innerHTML = `<span class="bar"></span><span class="l">${lab ? lab[1] : ''}</span><br><span class="bar" style="background:transparent"></span>${fmtCoord(cam.lon, cam.lat)}`;
      const ch = (TL.chapters || []).filter(c => t >= c[0]).pop();
      chapEl.innerHTML = ch ? `<i>${ch[1]}</i> &nbsp;·&nbsp; ${ch[2]}` : '';
    }
  }
  // legendas
  function drawSub(t) {
    const c = (TL.subs || []).find(s => t >= s[0] && t < s[1]);
    const lb = track(TL.letterbox, t, 0);
    sub.style.bottom = (64 + lb * 100) + 'px';
    if (!c) { sub.style.opacity = 0; return; }
    const a = Math.min(1, (t - c[0]) / .12, (c[1] - t) / .12);
    sub.style.opacity = a;
    const html = c[2].replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/\|/g, '<br>');
    if (sub._h !== html) { sub.innerHTML = html; sub._h = html; }
  }
  // acabamento: vinheta, grão, faixas, fade
  let noise;
  function drawPost(t) {
    const x = post; x.clearRect(0, 0, W, H);
    // vinheta
    const vg = x.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${track(TL.vignette, t, .55)})`);
    x.fillStyle = vg; x.fillRect(0, 0, W, H);
    // grão (determinístico por quadro)
    if (!noise) { noise = []; for (let k = 0; k < 6; k++) { const c = document.createElement('canvas'); c.width = 480; c.height = 270; const cx = c.getContext('2d'); const d = cx.createImageData(480, 270); const r = rng(99 + k); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } cx.putImageData(d, 0, 0); noise.push(c); } }
    x.save(); x.globalAlpha = .045; x.globalCompositeOperation = 'overlay'; x.imageSmoothingEnabled = true;
    x.drawImage(noise[Math.floor(t * 25) % noise.length], 0, 0, W, H); x.restore();
    // faixas de cinema
    const lb = track(TL.letterbox, t, 0);
    if (lb > 0) { x.fillStyle = '#000'; const hh = 138 * lb; x.fillRect(0, 0, W, hh); x.fillRect(0, H - hh, W, hh); }
    // fade
    const f = track(TL.fade, t, 0);
    if (f > 0) { x.fillStyle = `rgba(0,0,0,${f})`; x.fillRect(0, 0, W, H); }
  }

  Engine.render = function (t) {
    const cam = camAt(t); window._cam = cam;
    const ga = track(TL.globe.alpha, t, 1);
    document.getElementById('globe').style.opacity = ga;
    if (ga > 0) drawGlobe(t, cam);
    const cov = drawPhotos(t, cam);
    document.getElementById('vec').style.opacity = 1 - cov;
    drawVectors(t, cam);
    drawUI(t);
    drawHUD(t, cam);
    drawSub(t);
    drawPost(t);
  };
  window.render = t => { Engine.render(t); return new Promise(r => requestAnimationFrame(() => r(1))); };
  Engine.util = { track, env, prog, E_ };
})();
