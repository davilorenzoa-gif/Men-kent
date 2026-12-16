/* MÃO FIRME · pele
   Um motor WebGL2 só pra duas cenas:
   - Processo (preso à rolagem): câmera entra no punho, o flash de papel vira decalque roxo, a agulha passa a linha
     na ordem do traço (mapa de distância feito em Python a partir do desenho real), a cor entra e a pele cicatriza.
   - Prova (interativo): qualquer desenho do flash no antebraço, arrastar, tamanho em cm, ângulo e Dia 1/7/30.
   A tinta entra por multiplicação sobre a foto (fica "dentro" da pele), recortada pela máscara da pele. */
(function () {
  const A = p => (window.__IMG && window.__IMG[p]) || p;
  const FOTO_W = 1400, FOTO_H = 2105, ASP_FOTO = FOTO_W / FOTO_H;
  const carregar = src => new Promise((ok, erro) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = erro; i.src = A(src); });

  const VS = `#version 300 es
  in vec2 a; out vec2 vUv; void main(){ vUv=vec2(a.x*.5+.5, .5-a.y*.5); gl_Position=vec4(a,0,1); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o;
  uniform sampler2D uPele, uMasc, uDes, uMapa;
  uniform vec4 uCam;        // xy = canto da janela na foto (uv), zw = tamanho da janela (uv)
  uniform vec2 uCentro;     // centro da tatuagem (uv da foto)
  uniform vec2 uTam;        // tamanho (uv da foto)
  uniform float uAng, uTemMapa, uStencil, uLinha, uCor, uIrrit, uCic, uDescasca, uBrilho, uTem;
  float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5); }
  float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y); }
  void main(){
    vec2 puv=uCam.xy+vUv*uCam.zw;
    vec3 pele=texture(uPele,puv).rgb;
    float m=texture(uMasc,puv).r;
    // uv do desenho (giro em px pra não deformar)
    vec2 d=puv-uCentro; d.x*=${ASP_FOTO.toFixed(5)};
    float c=cos(uAng), s=sin(uAng); d=mat2(c,-s,s,c)*d; d.x/=${ASP_FOTO.toFixed(5)};
    vec2 duv=d/uTam+.5;
    float dentro=step(0.,duv.x)*step(duv.x,1.)*step(0.,duv.y)*step(duv.y,1.)*uTem;
    float lod=mix(0.,1.2,uCic);
    vec4 des=textureLod(uDes,duv,lod);
    float tinta=des.a; vec3 cor=des.rgb;
    float sten=0.;
    if(uTemMapa>.5){
      vec4 mp=texture(uMapa,duv);
      float linha=mp.r*(1.-smoothstep(uLinha-.006,uLinha,mp.b));
      cor=mix(cor, vec3(.07,.06,.06), mp.r*.85);
      float n=ruido(duv*9.)*.55+ruido(duv*31.)*.25;
      float pre=mp.g*smoothstep(n-.08,n,uCor*1.1-.05);
      tinta=max(linha, pre*des.a);
      sten=mp.r*uStencil*(1.-linha);
    }
    tinta*=dentro*m;
    sten*=dentro*m;
    // halo de pele irritada em volta (alfa borrado)
    float halo=max(textureLod(uDes,duv,3.5).a*.6,textureLod(uDes,duv,5.).a*1.6)*dentro*m;
    vec3 base=pele;
    base=mix(base, base*vec3(1.1,.78,.76)+vec3(.06,0,0), clamp(halo*uIrrit*1.6,0.,.85));
    // decalque roxo
    base*=mix(vec3(1.), vec3(.55,.42,.82), sten*.85);
    // tinta por multiplicação, um pouco mais calma depois de cicatrizar
    vec3 ink=cor; float gg=dot(ink,vec3(.3,.59,.11)); ink=clamp(mix(vec3(gg),ink,1.3),0.,1.);
    float g=dot(ink,vec3(.3,.59,.11)); ink=mix(ink, vec3(g), .12*uCic);
    ink=ink*.94+.015;
    vec3 outc=base*mix(vec3(1.), ink, clamp(tinta*.96,0.,1.));
    // descascando (dia 7): manchas mais claras por cima
    float pel=smoothstep(.58,.72,ruido(duv*38.)+ruido(duv*7.)*.3);
    float casca=smoothstep(.66,.72,ruido(duv*70.)+ruido(duv*11.)*.35);
    outc=mix(outc, pele*1.06+vec3(.03), clamp(tinta*1.4,0.,1.)*casca*.38*uDescasca);
    outc*=1.-.18*uDescasca*clamp(tinta*1.4,0.,1.)*(smoothstep(.6,.66,ruido(duv*70.)+ruido(duv*11.)*.35)-casca);
    // brilho de pomada (dia 1)
    float luz=pow(max(0.,1.-length((duv-vec2(.38,.32))*vec2(1.5,2.2))),3.);
    float risco=pow(max(0.,1.-abs((duv.x-duv.y*.35)-.3)*7.),6.)*m;
    outc+=vec3(.22)*luz*tinta*uBrilho + vec3(.07)*halo*uBrilho*m + vec3(.16)*risco*(tinta+halo*.5)*uBrilho;
    o=vec4(outc,1);
  }`;

  function criarCena(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: false });
    if (!gl) return null;
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    gl.useProgram(p);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uPele', 'uMasc', 'uDes', 'uMapa', 'uCam', 'uCentro', 'uTam', 'uAng', 'uTemMapa', 'uStencil', 'uLinha', 'uCor', 'uIrrit', 'uCic', 'uDescasca', 'uBrilho', 'uTem'].forEach(n => U[n] = gl.getUniformLocation(p, n));
    gl.uniform1i(U.uPele, 0); gl.uniform1i(U.uMasc, 1); gl.uniform1i(U.uDes, 2); gl.uniform1i(U.uMapa, 3);
    const tex = (img, mip) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };
    const vazio = tex(new ImageData(1, 1), false);
    const cena = {
      gl, U, tex, vazio, texPele: null, texMasc: null, texDes: vazio, texMapa: vazio,
      tamanho() {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        return canvas.clientWidth / Math.max(1, canvas.clientHeight);
      },
      desenhar(par) {
        if (!this.texPele) return;
        gl.viewport(0, 0, canvas.width, canvas.height);
        const bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
        bind(0, this.texPele); bind(1, this.texMasc); bind(2, this.texDes); bind(3, this.texMapa);
        gl.uniform4f(U.uCam, ...par.cam);
        gl.uniform2f(U.uCentro, ...par.centro); gl.uniform2f(U.uTam, ...par.tam);
        gl.uniform1f(U.uAng, par.ang || 0); gl.uniform1f(U.uTemMapa, par.mapa ? 1 : 0); gl.uniform1f(U.uTem, par.tem == null ? 1 : par.tem);
        ['uStencil', 'uLinha', 'uCor', 'uIrrit', 'uCic', 'uDescasca', 'uBrilho'].forEach(n => gl.uniform1f(U[n], par[n.slice(1).toLowerCase()] || 0));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
    return cena;
  }

  // janela da câmera: altura wy (uv), centro (cx, cy), cobrindo o palco
  function janela(aspPalco, wy, cx, cy) {
    let wx = wy * aspPalco / ASP_FOTO;
    if (wx > 1) { wx = 1; wy = wx * ASP_FOTO / aspPalco; }
    if (wy > 1) { wy = 1; wx = wy * aspPalco / ASP_FOTO; }
    const x = Math.min(1 - wx, Math.max(0, cx - wx / 2)), y = Math.min(1 - wy, Math.max(0, cy - wy / 2));
    return [x, y, wx, wy];
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // ================= PROCESSO =================
  const ROSA = { cx: 0.49, cy: 0.872, h: 0.19 }; // posição da rosa no punho (uv da foto)
  async function processo() {
    const cv = document.getElementById('cv-pele'); if (!cv) return;
    const cena = criarCena(cv);
    const palco = document.getElementById('palco-pele');
    const cartao = document.getElementById('cartao'), agulha = document.getElementById('agulha');
    const barra = document.getElementById('barra-pele'), rot = document.getElementById('pele-rot');
    const passos = [...document.querySelectorAll('.passos li')];
    const nomes = ['01 · O desenho', '02 · O decalque', '03 · A linha', '04 · Sombra e cor', '05 · Cicatrizada · 30 dias'];
    if (!cena) { palco.style.background = `center/cover url(${A('img/pele.webp')})`; return; }
    const [pele, masc, rosa, mapa, ag] = await Promise.all([
      carregar('img/pele.webp'), carregar('img/pele-mascara.png'), carregar('img/rosa.webp'), carregar('img/rosa-mapa.png'),
      fetch(A('img/rosa-agulha.json')).then(r => r.json()).catch(() => ({ pts: [[.5, .5]], w: 574, h: 900 }))
    ]);
    const gl = cena.gl;
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    cena.texPele = cena.tex(pele, false); cena.texMasc = cena.tex(masc, false);
    cena.texDes = cena.tex(rosa, true); cena.texMapa = cena.tex(mapa, false);
    const aspR = ag.w / ag.h;
    let prog = 0, alvo = 0, raf = 0, ativoIdx = -1;
    const tamRosa = () => [ROSA.h * aspR / ASP_FOTO, ROSA.h];
    function frame(t) {
      raf = 0;
      prog += (alvo - prog) * 0.16; if (Math.abs(alvo - prog) < 0.0005) prog = alvo;
      const p = prog;
      const asp = cena.tamanho();
      const z = sstep(0.02, 0.2, p);
      const cobre = janela(asp, 1, 0.5, 0.5);
      const perto = janela(asp, 0.37, ROSA.cx, ROSA.cy - 0.01);
      const cam = cobre.map((v, i) => lerp(v, perto[i], z));
      const linha = sstep(0.34, 0.66, p) * 1.02;
      const par = {
        cam, centro: [ROSA.cx, ROSA.cy], tam: tamRosa(), mapa: true,
        stencil: sstep(0.25, 0.31, p) * (1 - sstep(0.66, 0.74, p)),
        linha, cor: sstep(0.66, 0.86, p), irrit: sstep(0.36, 0.6, p) * (1 - sstep(0.88, 0.99, p)),
        cic: sstep(0.88, 0.99, p), brilho: sstep(0.5, 0.7, p) * (1 - sstep(0.86, 0.95, p)) * 0.6
      };
      cena.desenhar(par);
      // tela <-> foto
      const W = palco.clientWidth, H = palco.clientHeight;
      const naTela = (u, v) => [(u - cam[0]) / cam[2] * W, (v - cam[1]) / cam[3] * H];
      // cartão de papel: entra no palco e pousa no punho, depois descola
      const [tw, th] = tamRosa();
      const a = naTela(ROSA.cx - tw / 2, ROSA.cy - th / 2), b = naTela(ROSA.cx + tw / 2, ROSA.cy + th / 2);
      const largC = Math.min(W * 0.42, 220), altC = largC / aspR;
      const ini = { x: W - largC - W * 0.08, y: H * 0.1, w: largC, r: -7 };
      const fim = { x: a[0], y: a[1], w: b[0] - a[0], r: 0 };
      const k = sstep(0.1, 0.24, p);
      const cw = lerp(ini.w, fim.w, k) + 20 * (1 - k);
      const descola = sstep(0.25, 0.33, p);
      cartao.style.width = cw + 'px';
      cartao.style.padding = (10 * (1 - k)) + 'px';
      cartao.style.background = k > 0.98 ? 'transparent' : '';
      cartao.style.boxShadow = k > 0.98 ? 'none' : '';
      cartao.style.transform = `translate(${lerp(ini.x, fim.x - 0, k)}px,${lerp(ini.y, fim.y, k) - descola * H * 0.5}px) rotate(${lerp(ini.r, fim.r, k) - descola * 14}deg)`;
      cartao.style.opacity = String((1 - descola) * (p < 0.005 && !visto ? 0 : 1));
      // agulha
      let ap = 0, ax = 0, ay = 0;
      if (p > 0.34 && p < 0.86) {
        ap = 1;
        let q = p < 0.66 ? Math.min(1, linha) : ((t / 2600) % 1);
        const pt = ag.pts[Math.min(ag.pts.length - 1, Math.floor(q * (ag.pts.length - 1)))];
        const tela = naTela(ROSA.cx - tw / 2 + pt[0] * tw, ROSA.cy - th / 2 + pt[1] * th);
        ax = tela[0] + (Math.random() - .5) * 1.4; ay = tela[1] + (Math.random() - .5) * 1.4;
      }
      agulha.style.opacity = ap; agulha.style.transform = `translate(${ax}px,${ay}px)`;
      barra.style.transform = `scaleX(${p})`;
      const idx = p < 0.24 ? 0 : p < 0.34 ? 1 : p < 0.66 ? 2 : p < 0.86 ? 3 : 4;
      if (idx !== ativoIdx) { ativoIdx = idx; passos.forEach((li, i) => li.classList.toggle('ativo', i === idx)); rot.textContent = nomes[idx]; }
      if (prog !== alvo || ap) raf = requestAnimationFrame(frame);
    }
    let visto = false;
    const pedir = () => { if (!raf) raf = requestAnimationFrame(frame); };
    window.PeleProcesso = { progresso(v) { alvo = v; visto = true; pedir(); }, redesenhar: pedir };
    addEventListener('resize', pedir);
    pedir();
  }

  // ================= PROVA =================
  const PECAS = ['rosa', 'andorinha', 'adaga', 'coracao', 'cartas', 'borboleta', 'caveira-bone', 'ancora', 'navio', 'lua'];
  const NOMES = { rosa: 'Rosa', andorinha: 'Andorinha', adaga: 'Adaga', coracao: 'Coração', cartas: 'Lucky', borboleta: 'Borboleta', 'caveira-bone': 'Caveira', ancora: 'Âncora', navio: 'Navio', lua: 'Lua e adaga' };
  async function prova() {
    const cv = document.getElementById('cv-prova'); if (!cv) return;
    const palco = document.getElementById('palco-prova');
    const bandeja = document.getElementById('bandeja');
    const rTam = document.getElementById('r-tam'), rGira = document.getElementById('r-gira');
    const tamTxt = document.getElementById('tam-txt'), giraTxt = document.getElementById('gira-txt'), medida = document.getElementById('medida');
    const diaTxt = document.getElementById('dia-txt'), dica = document.getElementById('prova-dica');
    const est = { peca: 'rosa', cx: 0.47, cy: 0.83, cm: 8, ang: 0, dia: 2, dAnim: 2 };
    const DIAS = ['Dia 1: pele vermelha em volta e brilho da pomada. Normal.', 'Dia 7: descascando de leve. Não arranque, não coce.', 'Cicatrizada: o traço assenta e a cor fica um tom mais calma.'];
    PECAS.forEach(k => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'peca'; b.dataset.k = k;
      b.setAttribute('aria-pressed', k === est.peca ? 'true' : 'false'); b.setAttribute('aria-label', NOMES[k]);
      const im = new Image(); im.alt = ''; im.loading = 'lazy'; im.src = A('img/flash/' + k + '.webp'); b.appendChild(im);
      bandeja.appendChild(b);
    });
    const cena = criarCena(cv);
    if (!cena) { palco.style.background = `center/cover url(${A('img/pele.webp')})`; return; }
    const gl = cena.gl;
    const [pele, masc] = await Promise.all([carregar('img/pele.webp'), carregar('img/pele-mascara.png')]);
    cena.texPele = cena.tex(pele, false); cena.texMasc = cena.tex(masc, false);
    // largura do antebraço (px da foto) na altura y, medida na máscara → px por cm (antebraço ~ 7,5 cm)
    const mc = document.createElement('canvas'); mc.width = masc.width; mc.height = masc.height;
    const mx = mc.getContext('2d', { willReadFrequently: true }); mx.drawImage(masc, 0, 0);
    const largura = y => { const row = mx.getImageData(0, Math.round(y * (mc.height - 1)), mc.width, 1).data; let n = 0; for (let i = 0; i < row.length; i += 4) if (row[i] > 128) n++; return n / mc.width * FOTO_W; };
    const pxPorCm = Math.max(120, largura(0.9)) / 7.5;
    const cache = {}; let aspD = 1;
    async function usar(k) {
      est.peca = k;
      bandeja.querySelectorAll('.peca').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'));
      if (!cache[k]) { const im = await carregar('img/flash/' + k + '.webp'); cache[k] = { t: cena.tex(im, true), asp: im.width / im.height }; }
      cena.texDes = cache[k].t; aspD = cache[k].asp; pedir();
    }
    const tam = () => { const h = est.cm * pxPorCm / FOTO_H; return [h * aspD * FOTO_H / FOTO_W, h]; };
    let raf = 0, cam = [0, 0, 1, 1];
    function frame() {
      raf = 0;
      const asp = cena.tamanho();
      cam = janela(asp, 0.6, 0.48, 0.72);
      est.dAnim += (est.dia - est.dAnim) * 0.18; if (Math.abs(est.dia - est.dAnim) < 0.01) est.dAnim = est.dia;
      const d = est.dAnim;
      cena.desenhar({
        cam, centro: [est.cx, est.cy], tam: tam(), ang: est.ang * Math.PI / 180,
        irrit: Math.max(0, 1 - d), brilho: Math.max(0, 1 - d) * 0.8, descasca: 1 - Math.abs(d - 1) > 0 ? Math.max(0, 1 - Math.abs(d - 1)) : 0, cic: Math.max(0, d - 1)
      });
      if (est.dAnim !== est.dia) raf = requestAnimationFrame(frame);
    }
    const pedir = () => { if (!raf) raf = requestAnimationFrame(frame); };
    function atualizarTxt() {
      tamTxt.textContent = String(est.cm).replace('.', ',') + ' cm'; giraTxt.textContent = est.ang + '°';
      medida.textContent = '≈ ' + String(est.cm).replace('.', ',') + ' cm · ' + NOMES[est.peca];
    }
    bandeja.addEventListener('click', e => { const b = e.target.closest('.peca'); if (b) { usar(b.dataset.k).then(atualizarTxt); } });
    rTam.addEventListener('input', () => { est.cm = +rTam.value; atualizarTxt(); pedir(); });
    rGira.addEventListener('input', () => { est.ang = +rGira.value; atualizarTxt(); pedir(); });
    document.querySelectorAll('.dias button').forEach(b => b.addEventListener('click', () => {
      est.dia = +b.dataset.dia; document.querySelectorAll('.dias button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      diaTxt.textContent = DIAS[est.dia]; pedir();
    }));
    // arrastar no palco (1 dedo move; 2 dedos escala e gira; roda do mouse escala)
    const toques = new Map(); let base = null;
    const paraFoto = (x, y) => { const r = palco.getBoundingClientRect(); return [cam[0] + (x - r.left) / r.width * cam[2], cam[1] + (y - r.top) / r.height * cam[3]]; };
    palco.addEventListener('pointerdown', e => {
      palco.setPointerCapture(e.pointerId); toques.set(e.pointerId, [e.clientX, e.clientY]);
      dica.style.opacity = 0;
      if (toques.size === 1) { const [u, v] = paraFoto(e.clientX, e.clientY); base = { u, v, cx: est.cx, cy: est.cy }; }
      if (toques.size === 2) { const [a, b] = [...toques.values()]; base = { dist: Math.hypot(a[0] - b[0], a[1] - b[1]), ang: Math.atan2(b[1] - a[1], b[0] - a[0]), cm: est.cm, g: est.ang }; }
    });
    palco.addEventListener('pointermove', e => {
      if (!toques.has(e.pointerId)) return; toques.set(e.pointerId, [e.clientX, e.clientY]);
      if (toques.size === 1 && base && base.u != null) {
        const [u, v] = paraFoto(e.clientX, e.clientY);
        est.cx = Math.min(0.9, Math.max(0.1, base.cx + u - base.u)); est.cy = Math.min(0.99, Math.max(0.35, base.cy + v - base.v)); pedir();
      } else if (toques.size === 2 && base && base.dist) {
        const [a, b] = [...toques.values()];
        est.cm = Math.min(18, Math.max(3, Math.round(base.cm * Math.hypot(a[0] - b[0], a[1] - b[1]) / base.dist * 2) / 2));
        est.ang = Math.max(-45, Math.min(45, Math.round(base.g + (Math.atan2(b[1] - a[1], b[0] - a[0]) - base.ang) * 180 / Math.PI)));
        rTam.value = est.cm; rGira.value = est.ang; atualizarTxt(); pedir();
      }
    });
    const solta = e => { toques.delete(e.pointerId); if (toques.size === 1) { const [p] = [...toques.values()]; const [u, v] = paraFoto(p[0], p[1]); base = { u, v, cx: est.cx, cy: est.cy }; } else if (!toques.size) base = null; };
    palco.addEventListener('pointerup', solta); palco.addEventListener('pointercancel', solta);
    palco.addEventListener('wheel', e => { if (!e.ctrlKey && Math.abs(e.deltaY) < 4) return; e.preventDefault(); est.cm = Math.min(18, Math.max(3, est.cm - Math.sign(e.deltaY) * 0.5)); rTam.value = est.cm; atualizarTxt(); pedir(); }, { passive: false });
    document.getElementById('prova-orc').addEventListener('click', () => {
      window.abrirOrcamento && window.abrirOrcamento({ ideia: 'Um desenho do flash: ' + NOMES[est.peca], local: 'Antebraço', tam: Math.round(est.cm) });
    });
    addEventListener('resize', pedir);
    await usar('rosa'); atualizarTxt();
    new IntersectionObserver(e => { if (e[0].isIntersecting) pedir(); }).observe(palco);
  }

  window.Pele = { iniciar() { processo().catch(e => console.warn('[pele]', e)); prova().catch(e => console.warn('[prova]', e)); } };
})();
