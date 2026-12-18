/* Herói: o carro nasce dos reflexos.
   Foto + mapa de profundidade (Depth Anything V2 Small) em WebGL2 puro.
   - revelação: limiar de luminância que desce + faixa de luz que varre
   - profundidade: paralaxe do mouse/giro e dolly da rolagem (perto anda mais que longe) */
(function () {
  'use strict';
  var VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var FS = [
    '#version 300 es',
    'precision highp float;',
    'in vec2 v;out vec4 o;',
    'uniform sampler2D uCor,uProf;',
    'uniform vec2 uRes,uImg,uFoco,uMouse;',
    'uniform float uRevela,uZoom,uDolly,uTempo,uSaida;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
    'vec2 capa(vec2 frag){',
    '  float s=max(uRes.x/uImg.x,uRes.y/uImg.y)*uZoom;',
    '  vec2 vis=uRes/(uImg*s);',               // fração da foto visível
    '  vec2 c=clamp(uFoco,vis*.5,1.-vis*.5);',
    '  return c+(frag/uRes-.5)*vis;',
    '}',
    'void main(){',
    '  vec2 frag=vec2(v.x,1.-v.y)*uRes;',
    '  vec2 uv=capa(frag);',
    '  vec2 foco=vec2(.36,.5);',               // o dolly mira a lanterna
    '  // paralaxe com refinamento em 2 passos',
    '  vec2 off=uMouse*vec2(.010,.007);',
    '  float d=texture(uProf,uv).r;',
    '  vec2 u1=uv-off*(d-.35); u1=foco+(u1-foco)/(1.+uDolly*d);',
    '  d=texture(uProf,u1).r;',
    '  vec2 u2=uv-off*(d-.35); u2=foco+(u2-foco)/(1.+uDolly*d);',
    '  vec3 c=texture(uCor,u2).rgb;',
    '  float L=dot(c,vec3(.2126,.7152,.0722));',
    '  float vermelho=smoothstep(.15,.45,c.r-max(c.g,c.b));',
    '  // revelação: primeiro a lanterna, depois os reflexos fortes, depois o resto',
    '  float varre=smoothstep(uRevela*1.5-.45,uRevela*1.5-.05,1.-u2.x);',
    '  float lim=mix(1.05,-.08,clamp(uRevela*1.12,0.,1.));',
    '  float m=smoothstep(lim,lim+.14,L+.10*varre)+vermelho*smoothstep(0.,.08,uRevela);',
    '  m=clamp(m,0.,1.);',
    '  vec3 cor=c*m;',
    '  // brilho na lanterna',
    '  cor+=vec3(1.,.12,.14)*vermelho*.35*(.75+.25*sin(uTempo*2.));',
    '  // borda de luz na frente da revelação',
    '  float borda=smoothstep(lim-.03,lim+.02,L)*(1.-smoothstep(lim+.02,lim+.12,L))*(1.-uRevela);',
    '  cor+=vec3(.92,.9,.86)*borda*.5;',
    '  // vinheta, grão e saída para o preto',
    '  vec2 q=v-.5; cor*=1.-dot(q,q)*.9;',
    '  cor+=(h(frag+fract(uTempo)*91.)-.5)*.035;',
    '  cor*=1.-uSaida;',
    '  o=vec4(cor,1.);',
    '}'
  ].join('\n');

  function sh(gl, t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }

  window.Heroi = function (canvas, srcCor, srcProf, aoPronto) {
    var gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uCor', 'uProf', 'uRes', 'uImg', 'uFoco', 'uMouse', 'uRevela', 'uZoom', 'uDolly', 'uTempo', 'uSaida'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    gl.uniform1i(U.uCor, 0); gl.uniform1i(U.uProf, 1);

    var est = { revela: 0, zoom: 1, dolly: 0, saida: 0, mx: 0, my: 0, tmx: 0, tmy: 0, img: [2560, 1440], foco: [.5, .5], pronto: false, vivo: true };
    var faltam = 2;
    function tex(unit, src, w) {
      var t = gl.createTexture(); var im = new Image(); im.decoding = 'async';
      im.onload = function () {
        gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (w) est.img = [im.naturalWidth, im.naturalHeight];
        if (--faltam === 0) { est.pronto = true; aoPronto && aoPronto(); }
      };
      im.onerror = function () { if (--faltam === 0) { est.pronto = true; aoPronto && aoPronto(); } };
      im.src = src;
    }
    tex(0, srcCor, true); tex(1, srcProf, false);

    var dpr = 1, W = 0, H = 0;
    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 900 ? 1.75 : 1.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      est.foco = innerWidth / innerHeight < 1 ? [.33, .52] : [.52, .5];
    }
    medir(); addEventListener('resize', medir);

    function quadro(t) {
      if (!est.vivo || !est.pronto) return;
      est.mx += (est.tmx - est.mx) * .06; est.my += (est.tmy - est.my) * .06;
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uImg, est.img[0], est.img[1]);
      gl.uniform2f(U.uFoco, est.foco[0], est.foco[1]);
      gl.uniform2f(U.uMouse, est.mx, est.my);
      gl.uniform1f(U.uRevela, est.revela); gl.uniform1f(U.uZoom, est.zoom);
      gl.uniform1f(U.uDolly, est.dolly); gl.uniform1f(U.uSaida, est.saida);
      gl.uniform1f(U.uTempo, t / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* posição da lanterna na tela (mesma conta do shader, sem paralaxe) */
    function lanterna() {
      var s = Math.max(W / est.img[0], H / est.img[1]) * est.zoom;
      var vx = W / (est.img[0] * s), vy = H / (est.img[1] * s);
      var cx = Math.min(Math.max(est.foco[0], vx / 2), 1 - vx / 2), cy = Math.min(Math.max(est.foco[1], vy / 2), 1 - vy / 2);
      function tela(u, w) { return [((u - cx) / vx + .5) * W, ((w - cy) / vy + .5) * H]; }
      var a = tela(.142, .482), z = tela(.362, .482);
      return { x: a[0], y: a[1], w: z[0] - a[0] };
    }
    return { est: est, quadro: quadro, lanterna: lanterna, medir: medir };
  };
})();
