/* Túnel de vento: asa traseira de dois elementos (pescoço-de-cisne) + linhas de fluxo.
   WebGL2 puro. O fluxo é um modelo de potencial simples (vórtices + fonte/sumidouro + imagem no capô):
   ilustra o que a asa faz, não é CFD. */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  /* ---------- matemática mínima ---------- */
  function persp(f, a, n, l) { var t = 1 / Math.tan(f / 2), nf = 1 / (n - l); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (l + n) * nf, -1, 0, 0, 2 * l * n * nf, 0]; }
  function olhar(e, c, u) {
    var z = norm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = norm(cruz(u, z)), y = cruz(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
  }
  function mul(a, b) { var o = new Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function modelo(tx, ty, ang, c) { var s = Math.sin(ang), k = Math.cos(ang); return [k * c, s * c, 0, 0, -s * c, k * c, 0, 0, 0, 0, 1, 0, tx, ty, 0, 1]; }

  /* ---------- perfil NACA 4 dígitos, invertido (gera downforce) ---------- */
  function naca(m, p, t, n) {
    var up = [], lo = [];
    for (var i = 0; i <= n; i++) {
      var b = i / n * Math.PI, x = (1 - Math.cos(b)) / 2;
      var yt = 5 * t * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x * x * x - .1036 * x * x * x * x);
      var yc, dy;
      if (x < p) { yc = m / (p * p) * (2 * p * x - x * x); dy = 2 * m / (p * p) * (p - x); }
      else { yc = m / ((1 - p) * (1 - p)) * ((1 - 2 * p) + 2 * p * x - x * x); dy = 2 * m / ((1 - p) * (1 - p)) * (p - x); }
      var th = Math.atan(dy);
      up.push([x - yt * Math.sin(th), -(yc + yt * Math.cos(th))]);
      lo.push([x + yt * Math.sin(th), -(yc - yt * Math.cos(th))]);
    }
    // volta fechada: borda de fuga → ataque por cima → fuga por baixo (y invertido)
    var loop = up.slice().reverse().concat(lo.slice(1, -1));
    return loop;
  }

  /* ---------- malhas ---------- */
  function Malha() { this.p = []; this.n = []; this.u = []; this.i = []; }
  Malha.prototype.v = function (p, n, u) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u[0], u[1]); return this.p.length / 3 - 1; };
  function extrusao(perf, S) {
    var M = new Malha(), N = perf.length;
    for (var i = 0; i <= N; i++) {
      var a = perf[(i - 1 + N) % N], b = perf[i % N], c = perf[(i + 1) % N];
      var tx = c[0] - a[0], ty = c[1] - a[1], l = Math.hypot(tx, ty) || 1;
      var n = [ty / l, -tx / l, 0];
      M.v([b[0], b[1], -S], n, [i / N, 0]); M.v([b[0], b[1], S], n, [i / N, 1]);
    }
    for (i = 0; i < N; i++) { var k = i * 2; M.i.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    return M;
  }
  function placa(pts, z, esp) { // placa lateral (endplate) com espessura
    var M = new Malha(), n = pts.length, cx = 0, cy = 0;
    pts.forEach(function (q) { cx += q[0] / n; cy += q[1] / n; });
    [[z - esp, -1], [z + esp, 1]].forEach(function (f) {
      var c0 = M.v([cx, cy, f[0]], [0, 0, f[1]], [cx, cy]);
      var base = M.p.length / 3;
      pts.forEach(function (q) { M.v([q[0], q[1], f[0]], [0, 0, f[1]], [q[0], q[1]]); });
      for (var i = 0; i < n; i++) { var a = base + i, b = base + (i + 1) % n; if (f[1] > 0) M.i.push(c0, a, b); else M.i.push(c0, b, a); }
    });
    for (var i = 0; i < n; i++) { // borda
      var a = pts[i], b = pts[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, nn = [ty / l, -tx / l, 0];
      var k = M.v([a[0], a[1], z - esp], nn, [0, 0]); M.v([a[0], a[1], z + esp], nn, [0, 1]); M.v([b[0], b[1], z - esp], nn, [1, 0]); M.v([b[0], b[1], z + esp], nn, [1, 1]);
      M.i.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
    return M;
  }
  function tubo(cam, z, rx, rz, seg) { // pescoço-de-cisne: lâmina elíptica ao longo de um caminho no plano x-y
    var M = new Malha(), pts = [];
    for (var s = 0; s <= seg; s++) pts.push(catmull(cam, s / seg));
    for (s = 0; s <= seg; s++) {
      var a = pts[Math.max(0, s - 1)], b = pts[Math.min(seg, s + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
      var nx = ty / l, ny = -tx / l;
      for (var j = 0; j <= 16; j++) {
        var an = j / 16 * TAU, ca = Math.cos(an), sa = Math.sin(an);
        var p = [pts[s][0] + nx * ca * rx, pts[s][1] + ny * ca * rx, z + sa * rz];
        M.v(p, norm([nx * ca / rx, ny * ca / rx, sa / rz]), [s / seg, j / 16]);
      }
    }
    for (s = 0; s < seg; s++) for (j = 0; j < 16; j++) { var k = s * 17 + j; M.i.push(k, k + 17, k + 1, k + 1, k + 17, k + 18); }
    return M;
  }
  function catmull(P, t) {
    var n = P.length - 1, f = t * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
    var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)];
    function c(k) { return .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u * u); }
    return [c(0), c(1)];
  }
  function capo(x0, x1, z, y) { // tampa do motor, levemente curva
    var M = new Malha(), NX = 30, NZ = 12;
    for (var i = 0; i <= NX; i++) for (var j = 0; j <= NZ; j++) {
      var x = x0 + (x1 - x0) * i / NX, zz = -z + 2 * z * j / NZ, yy = y - .08 * (zz / z) * (zz / z) - .05 * x;
      M.v([x, yy, zz], norm([.05, 1, .16 * zz / z]), [x, zz]);
    }
    for (i = 0; i < NX; i++) for (j = 0; j < NZ; j++) { var k = i * (NZ + 1) + j; M.i.push(k, k + 1, k + NZ + 1, k + 1, k + NZ + 2, k + NZ + 1); }
    return M;
  }

  /* ---------- shaders ---------- */
  var VS_M = '#version 300 es\nin vec3 aP;in vec3 aN;in vec2 aU;uniform mat4 uVP,uM;uniform vec2 uC;out vec3 vP;out vec3 vN;out vec2 vU;out vec3 vL;\nvoid main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vL=aP;vN=normalize(mat3(uM)*(aN/vec3(uC.x,uC.x,1.)));vU=aU;gl_Position=uVP*w;}';
  var FS_M = [
    '#version 300 es', 'precision highp float;',
    'in vec3 vP;in vec3 vN;in vec2 vU;in vec3 vL;out vec4 o;',
    'uniform vec3 uOlho;uniform float uTipo;',
    'float tram(vec2 q){vec2 c=floor(q);float s=mod(c.x+c.y,4.);return step(2.,s);}',
    'vec3 estudio(vec3 r){',
    '  float a=smoothstep(.55,.95,r.y)*(.6+.4*smoothstep(.2,.0,abs(r.z)));',   // softbox de teto
    '  float b=smoothstep(.985,1.,abs(dot(normalize(r.xz+1e-4),vec2(.6,.8))))*smoothstep(-.1,.3,r.y);', // tubo lateral
    '  return vec3(1.,.98,.95)*(a*1.4+b*.9)+vec3(.03,.032,.036);',
    '}',
    'void main(){',
    '  vec3 n=normalize(vN);vec3 v=normalize(uOlho-vP);if(dot(n,v)<0.)n=-n;',
    '  if(uTipo>2.5){float e=pow(1.-abs(dot(n,v)),4.);float a=.035+.35*e;o=vec4(vec3(.85,.86,.88)*a,a);return;}',
    '  vec3 l=normalize(vec3(-.4,1.,.55));',
    '  float t=uTipo<.5?tram(vec2(vL.x*46.,vL.z*46.)):tram(vec2(vU.x*60.,vU.y*12.));',
    '  vec3 base=uTipo>1.5?vec3(.045,.045,.05):mix(vec3(.028,.029,.032),vec3(.075,.076,.082),t);',
    '  float dif=max(dot(n,l),0.)*.6+.12;',
    '  vec3 h=normalize(l+v);float an=t>.5?.7:.3;',
    '  float esp=pow(max(dot(n,h),0.),mix(40.,180.,an))*(uTipo>1.5?.15:.6);',
    '  float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);',
    '  vec3 r=reflect(-v,n);',
    '  vec3 cor=base*dif+vec3(esp)+estudio(r)*fr*(uTipo>1.5?.25:.85);',
    '  cor+=vec3(1.,.12,.14)*.05*smoothstep(.0,-.8,n.y);',   // luz da lanterna vindo de baixo
    '  o=vec4(cor,1.);',
    '}'].join('\n');
  var VS_L = '#version 300 es\nin vec3 aP;in vec2 aD;uniform mat4 uVP;out vec2 vD;void main(){vD=aD;gl_Position=uVP*vec4(aP,1.);}';
  var FS_L = [
    '#version 300 es', 'precision highp float;', 'in vec2 vD;out vec4 o;uniform float uA;',
    'void main(){float idade=vD.x,s=vD.y;',
    ' vec3 c=mix(vec3(.42,.43,.47),vec3(1.,.97,.93),smoothstep(.95,1.35,s));',
    ' c=mix(c,vec3(1.,.24,.26),smoothstep(1.45,1.9,s));',
    ' float a=pow(1.-idade,1.4)*uA*(.25+.75*smoothstep(.9,1.4,s));',
    ' o=vec4(c*a,a);}'].join('\n');

  function prog(gl, v, f) {
    function s(t, c) { var x = gl.createShader(t); gl.shaderSource(x, c); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
    var p = gl.createProgram(); gl.attachShader(p, s(gl.VERTEX_SHADER, v)); gl.attachShader(p, s(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  window.Tunel = function (canvas) {
    var gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return null;
    var PM = prog(gl, VS_M, FS_M), PL = prog(gl, VS_L, FS_L);
    var uM = {}, uL = {};
    ['uVP', 'uM', 'uC', 'uOlho', 'uTipo'].forEach(function (n) { uM[n] = gl.getUniformLocation(PM, n); });
    ['uVP', 'uA'].forEach(function (n) { uL[n] = gl.getUniformLocation(PL, n); });

    function subir(M) {
      var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      [[M.p, 'aP', 3], [M.n, 'aN', 3], [M.u, 'aU', 2]].forEach(function (a) {
        var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a[0]), gl.STATIC_DRAW);
        var l = gl.getAttribLocation(PM, a[1]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[2], gl.FLOAT, false, 0, 0);
      });
      var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(M.i), gl.STATIC_DRAW);
      return { vao: vao, n: M.i.length };
    }

    var S = 1.5;                                   // meia envergadura
    var perfP = naca(.06, .4, .12, 40), perfF = naca(.07, .4, .1, 36);
    var asaP = subir(extrusao(perfP, S)), asaF = subir(extrusao(perfF, S));
    var CHAPA = (function () { // endplate arredondada (contorno suave, sem quinas que leiam como caixa)
      var c = [[-.6, -.18], [-.2, -.3], [.6, -.3], [.98, -.12], [1.02, .35], [.86, .7], [.3, .66], [-.3, .4]], o = [];
      for (var i = 0; i < 64; i++) { var t = i / 64 * c.length, k = Math.floor(t), f = t - k, p0 = c[(k + c.length - 1) % c.length], p1 = c[k % c.length], p2 = c[(k + 1) % c.length], p3 = c[(k + 2) % c.length];
        o.push([0, 1].map(function (j) { return .5 * (2 * p1[j] + (-p0[j] + p2[j]) * f + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * f * f + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * f * f * f); })); }
      return o;
    })();
    var placas = [subir(placa(CHAPA, -S - .012, .012)), subir(placa(CHAPA, S + .012, .012))];
    var PESCOCO = [[-.26, -1.2], [-.33, -.6], [-.34, -.05], [-.24, .3], [-.02, .42], [.16, .3], [.2, .14], [.2, .085]];
    var pesc = [subir(tubo(PESCOCO, -.55, .055, .016, 48)), subir(tubo(PESCOCO, .55, .055, .016, 48))];
    var capoM = subir(capo(-1.6, 1.5, 1.75, -1.18));

    /* geometria do fluxo */
    var mob = innerWidth < 900;
    var NP = mob ? 520 : 1000, TR = mob ? 20 : 26;
    var pos = new Float32Array(NP * TR * 3), dat = new Float32Array(NP * TR * 2), sp = new Float32Array(NP);
    var lv = gl.createVertexArray(); gl.bindVertexArray(lv);
    var bP = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.bufferData(gl.ARRAY_BUFFER, pos.byteLength, gl.DYNAMIC_DRAW);
    var lP = gl.getAttribLocation(PL, 'aP'); gl.enableVertexAttribArray(lP); gl.vertexAttribPointer(lP, 3, gl.FLOAT, false, 0, 0);
    var bD = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bD); gl.bufferData(gl.ARRAY_BUFFER, dat.byteLength, gl.DYNAMIC_DRAW);
    var lD = gl.getAttribLocation(PL, 'aD'); gl.enableVertexAttribArray(lD); gl.vertexAttribPointer(lD, 2, gl.FLOAT, false, 0, 0);
    var idx = new Uint32Array(NP * (TR - 1) * 2), q = 0;
    for (var p = 0; p < NP; p++) for (var k = 0; k < TR - 1; k++) { idx[q++] = p * TR + k; idx[q++] = p * TR + k + 1; }
    var bI = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    for (p = 0; p < NP; p++) for (k = 0; k < TR; k++) dat[(p * TR + k) * 2] = k / (TR - 1);

    function rnd() { return Math.random(); }
    function nascer(p, x) {
      var y = rnd() < .75 ? -.3 + rnd() * .85 : -.95 + rnd() * 2.1, z = (rnd() * 2 - 1) * (S - .25);
      for (var k = 0; k < TR; k++) { var o = (p * TR + k) * 3; pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; }
    }
    for (p = 0; p < NP; p++) nascer(p, -3.4 + rnd() * 6.6);

    /* estado: elementos da asa */
    var est = { prog: 0, vel: 0, modo: 'normal', aP: .1, aF: .5, vivo: false, mx: 0, my: 0, tmx: 0, tmy: 0 };
    var ALVO = { normal: [.1, .5], drs: [.1, .07], airbrake: [.24, .86] };
    var LE_P = [-.5, 0], LE_F = [.3, .19], CP = 1.0, CF = .5;

    function pontoEm(perf, ox, oy, ang, c, x, y) { // ponto dentro do perfil transformado?
      var s = Math.sin(-ang), k = Math.cos(-ang), dx = (x - ox) / c, dy = (y - oy) / c, lx = dx * k - dy * s, ly = dx * s + dy * k;
      if (lx < 0 || lx > 1) return false;
      var dentro = false, n = perf.length;
      for (var i = 0, j = n - 1; i < n; j = i++) { var a = perf[i], b = perf[j]; if (((a[1] > ly) !== (b[1] > ly)) && (lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0])) dentro = !dentro; }
      return dentro;
    }
    var YD = -1.18, T = 0;
    function campo(x, y, z, id, out) {
      var u = 1, v = 0, w = 0, m = est.modo;
      var els = [
        [LE_P[0] + .25 * Math.cos(est.aP), LE_P[1] + .25 * Math.sin(est.aP), (.32 + est.aP * 1.6), LE_P, CP, est.aP],
        [LE_F[0] + .5 * .25 * Math.cos(est.aF), LE_F[1] + .5 * .25 * Math.sin(est.aF), (.04 + est.aF * .42), LE_F, CF, est.aF]
      ];
      for (var e = 0; e < 2; e++) {
        var E = els[e], G = E[2];
        for (var im = 0; im < 2; im++) { // vórtice + imagem sob o capô
          var cx = E[0], cy = im ? 2 * YD - E[1] : E[1], g = im ? -G : G;
          var dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy + .015;
          u += -g * dy / (TAU * r2) * 1.0; v += g * dx / (TAU * r2);
        }
        // espessura: fonte no bordo de ataque, sumidouro no de fuga
        var ms = (e ? .06 : .14), ax = E[3][0] + .06 * E[4], ay = E[3][1], bx = E[3][0] + E[4] * Math.cos(E[5]) * .92, by = E[3][1] + E[4] * Math.sin(E[5]) * .92;
        var d1x = x - ax, d1y = y - ay, r1 = d1x * d1x + d1y * d1y + .01, d2x = x - bx, d2y = y - by, r2b = d2x * d2x + d2y * d2y + .01;
        u += ms / TAU * (d1x / r1 - d2x / r2b); v += ms / TAU * (d1y / r1 - d2y / r2b);
      }
      // perto da ponta da asa (z ~ ±S): vórtice de ponta, redemoinho em y-z atrás da asa
      if (x > .3) {
        var ez = Math.abs(z) - S, sg = z > 0 ? 1 : -1, ty = y - .35, rr = ez * ez + ty * ty + .02, f = .14 * Math.min(1, (x - .3) * 2) / (TAU * rr);
        w += -ty * f * sg; v += ez * f * sg;
      }
      // airbrake: esteira turbulenta
      if (m === 'airbrake' && x > .55) {
        var a = Math.min(1, (x - .55) * 1.2) * Math.exp(-(x - .55) * .35) * .55;
        v += a * Math.sin(T * 9 + id * 1.7 + x * 5); w += a * .6 * Math.cos(T * 7 + id * 2.3 + y * 4);
      }
      out[0] = u; out[1] = v; out[2] = w;
    }

    var tmp = [0, 0, 0];
    function passo(dt) {
      var U = est.vel;
      if (U < .002) return;
      var h = dt * (.55 + 2.6 * U);
      for (var p = 0; p < NP; p++) {
        // anda a trilha
        var b0 = p * TR * 3;
        pos.copyWithin(b0 + 3, b0, b0 + (TR - 1) * 3);
        var x = pos[b0], y = pos[b0 + 1], z = pos[b0 + 2];
        campo(x, y, z, p, tmp);
        var nx = x + tmp[0] * h, ny = y + tmp[1] * h, nz = z + tmp[2] * h;
        if (ny < YD + .03) ny = YD + .03;
        sp[p] = Math.hypot(tmp[0], tmp[1]);
        var bate = Math.abs(nz) < S && (pontoEm(perfP, LE_P[0], LE_P[1], est.aP, CP, nx, ny) || pontoEm(perfF, LE_F[0], LE_F[1], est.aF, CF, nx, ny));
        if (nx > 3.4 || ny > 1.9 || bate || Math.abs(nz) > 2.2) { nascer(p, -3.4 - rnd() * .4); continue; }
        pos[b0] = nx; pos[b0 + 1] = ny; pos[b0 + 2] = nz;
        for (var k = 0; k < TR; k++) dat[(p * TR + k) * 2 + 1] = sp[p];
      }
    }

    var dpr = 1;
    function medir() {
      dpr = Math.min(devicePixelRatio || 1, mob ? 1.5 : 1.5);
      canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
    }
    medir(); addEventListener('resize', function () { mob = innerWidth < 900; medir(); });

    var ult = 0;
    function quadro(t) {
      if (!est.vivo) { ult = 0; return; }
      var dt = ult ? Math.min(.05, (t - ult) / 1000) : .016; ult = t; T = t / 1000;
      var al = ALVO[est.modo]; est.aP += (al[0] - est.aP) * Math.min(1, dt * 5); est.aF += (al[1] - est.aF) * Math.min(1, dt * 5);
      est.mx += (est.tmx - est.mx) * .05; est.my += (est.tmy - est.my) * .05;
      var alvoVel = Math.min(1, est.prog / .92); est.vel += (alvoVel - est.vel) * .12;
      passo(dt);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      var asp = canvas.width / canvas.height, pr = est.prog;
      var az = (42 - 30 * smooth(pr)) * Math.PI / 180 + est.mx * .12, el = (20 - 12 * smooth(pr)) * Math.PI / 180 + est.my * .06;
      var dist = (asp < 1 ? 10.5 : 8.2) - (asp < 1 ? 1.0 : 1.2) * smooth(pr);
      var alvo = [asp < 1 ? .25 : -.95, asp < 1 ? -.55 : -.12, 0];
      var olho = [alvo[0] + Math.sin(az) * Math.cos(el) * dist, alvo[1] + Math.sin(el) * dist, alvo[2] + Math.cos(az) * Math.cos(el) * dist];
      var VP = mul(persp(30 * Math.PI / 180, asp, .1, 50), olhar(olho, alvo, [0, 1, 0]));

      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.disable(gl.CULL_FACE);
      gl.useProgram(PM); gl.uniformMatrix4fv(uM.uVP, false, VP); gl.uniform3fv(uM.uOlho, olho);
      function d(o, M, c, tipo) { gl.uniformMatrix4fv(uM.uM, false, M); gl.uniform2f(uM.uC, c, 0); gl.uniform1f(uM.uTipo, tipo); gl.bindVertexArray(o.vao); gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_INT, 0); }
      var I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
      d(capoM, I, 1, 2);
      d(asaP, modelo(LE_P[0], LE_P[1], est.aP, CP), CP, 0);
      d(asaF, modelo(LE_F[0], LE_F[1], est.aF, CF), CF, 0);
      pesc.forEach(function (o) { d(o, I, 1, 1); });

      var A = Math.min(1, est.vel * 7);
      if (A > .01) {
        gl.useProgram(PL); gl.uniformMatrix4fv(uL.uVP, false, VP); gl.uniform1f(uL.uA, A * .6);
        gl.bindVertexArray(lv);
        gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
        gl.bindBuffer(gl.ARRAY_BUFFER, bD); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dat);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
        gl.drawElements(gl.LINES, idx.length, gl.UNSIGNED_INT, 0);
        gl.depthMask(true);
      }
      gl.useProgram(PM); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      placas.forEach(function (o) { d(o, I, 1, 3); });
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
    function smooth(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    return { est: est, quadro: quadro, medir: medir };
  };
})();
