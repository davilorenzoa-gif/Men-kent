/* 911 · Edições 3.0 — Configurador 3D em WebGL2 puro (sem biblioteca 3D).
 * Motor reaproveitado do estudo AUREON (GuDev, 09/12/2026): modelo em blocos meshopt + gzip,
 * pintura com verniz refletindo um HDRI de estúdio (Poly Haven, CC0), chão com reflexo e sombra.
 * Modelo: "(FREE) Porsche 911 Carrera 4S" (geração 991) por Karol Miklas, CC BY-SA 4.0 (sketchfab.com/karolmiklas),
 * convertido por ferramentas/converter_911.mjs (v2: malha cheia na pintura, AO assada no vértice, UV + texturas
 * do próprio modelo na lanterna, no brasão e no pneu). Decodificador meshoptimizer (MIT).
 * Dois estúdios: 'claro' (ciclorama de configurador desenhado em código, ferramentas/estudio_sintetico.py) e 'noite' (HDRI do Poly Haven, CC0).
 * Uso: Estudio911(canvas, { carro, hdri, sombra, aoFalhar }) → { cor, pinca, angulo, giro, pronto } */
(() => {
'use strict';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const REDUZ = matchMedia('(prefers-reduced-motion: reduce)').matches;

const M4 = {
  persp(f, a, n, fa, sx, sy) { const t = 1 / Math.tan(f / 2), nf = 1 / (n - fa); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, sx || 0, sy || 0, (fa + n) * nf, -1, 0, 0, 2 * fa * n * nf, 0]); },
  look(e, c) {
    let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; let l = Math.hypot(...z); z = z.map(v => v / l);
    let x = [z[2], 0, -z[0]]; l = Math.hypot(...x) || 1; x = x.map(v => v / l);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    return { m: new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]), x, y, z };
  },
  mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
};

const VS = `#version 300 es
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN; layout(location=2) in vec2 aU;
uniform mat4 uVP; uniform vec3 uMin, uExt; uniform float uEsp; uniform vec2 uUvMin, uUvExt;
out vec3 vW; out vec3 vN; out vec2 vU; out float vAO;
vec3 oct(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.){v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);}return normalize(v);}
void main(){vec3 p=uMin+aP.xyz*uExt;vec3 n=oct(aN.xy);p.y*=uEsp;n.y*=uEsp;vW=p;vN=n;vU=uUvMin+aU*uUvExt;vAO=aN.z;gl_Position=uVP*vec4(p,1.);}`;
/* pintura: a cor nova "escorre" pelo carro de uma ponta à outra (uFrente), com um fio de luz na divisa */
const FS = `#version 300 es
precision highp float;
in vec3 vW; in vec3 vN; in vec2 vU; in float vAO;
uniform vec3 uCam, uCor, uCorB, uLuz; uniform int uMat; uniform sampler2D uEnv, uTexA, uTexB;
uniform float uRot, uEsp, uExpo, uMetal, uMetalB, uFrente, uClaro;
out vec4 o;
vec3 env(vec3 d,float lod){float u=atan(d.x,-d.z)/6.2831853+.5+uRot,v=acos(clamp(d.y,-1.,1.))/3.14159265;
  vec3 L=textureLod(uEnv,vec2(u,v),lod).rgb;return L/max(1.-L,.02);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
/* normal map sem tangente: quadro cotangente pelas derivadas de tela */
vec3 mapaNormal(vec3 n,vec3 t){vec3 dp1=dFdx(vW),dp2=dFdy(vW);vec2 du1=dFdx(vU),du2=dFdy(vU);
  vec3 a=cross(dp2,n),b=cross(n,dp1);vec3 T=a*du1.x+b*du2.x,B=a*du1.y+b*du2.y;
  float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));return normalize(mat3(T*iv,B*iv,n)*(t*2.-1.));}
void main(){
  vec3 V=normalize(uCam-vW); vec3 n=normalize(vN); if(dot(n,V)<0.) n=-n;
  vec4 tA=vec4(1.),tB=vec4(0.);
  if(uMat==4||uMat==8||uMat==11){tA=texture(uTexA,vU);tB=texture(uTexB,vU);}
  if(uMat==4) n=mapaNormal(n,tA.xyz);
  vec3 R=reflect(-V,n); float NV=clamp(dot(n,V),0.,1.); float F=.04+.96*pow(1.-NV,5.);
  /* AO assada no vértice + escurecimento de contato perto do chão */
  float ao=mix(.12,1.,pow(vAO,1.3))*mix(.55,1.,smoothstep(.0,.16,abs(vW.y)));
  vec3 irr=env(n,6.)*.9+.012;
  float key=max(dot(n,uLuz),0.); float sp=pow(max(dot(R,uLuz),0.),260.);
  vec3 c; float al=1.;
  if(uMat==0){
    float d=vW.z-uFrente; float m=smoothstep(-.03,.03,d);
    vec3 base=mix(uCorB,uCor,m); float met=mix(uMetalB,uMetal,m);
    /* camada de base (metálica com flocos) + verniz por cima */
    vec3 dif=base*(irr*.95+key*.25)*(1.-met*.7);
    vec3 mt=base*env(R,3.)*met*1.15;
    c=(dif+mt)*ao+env(R,0.)*F*mix(.7,1.,ao)+vec3(sp)*2.2*ao;
    c+=vec3(1.,.93,.82)*exp(-d*d*900.)*1.6*step(-2.6,uFrente)*step(uFrente,2.6);
  } else if(uMat==1){ /* rodas e frisos: metal acetinado */
    c=(env(R,2.4)*.62+env(R,.6)*.2)*vec3(.78,.8,.83)*ao+irr*.03+vec3(sp)*1.2*ao; }
  else if(uMat==2){ c=env(R,3.)*vec3(.32)*ao+irr*.04; }
  else if(uMat==3){ c=mix(vec3(.004,.005,.006),env(R,0.)*1.05,F)+vec3(sp)*2.; al=.55+.42*F; }
  else if(uMat==4){ /* pneu: borracha com relevo do flanco e da banda */
    c=vec3(.028)*(irr+key*.3)*ao+env(R,4.)*.07*(F+.15)*ao+vec3(pow(max(dot(R,uLuz),0.),18.))*.035*ao; }
  else if(uMat==8){ /* lanterna, frisos e letreiro do próprio modelo: cor + luz acesa da textura */
    if(tA.a<.03) discard;
    c=tA.rgb*tA.rgb*(irr*.6+key*.2)*ao+env(R,.3)*F*.9+tB.rgb*tB.rgb*1.1+vec3(sp)*1.5; al=clamp(tA.a+F*.5+dot(tB.rgb,vec3(.5)),0.,1.); }
  else if(uMat==9){ c=env(R,.3)*(.2+.8*F)+vec3(.012)+vec3(sp)*2.; al=.6+.35*F; }
  else if(uMat==11){ if(tA.a<.03) discard; vec3 b=tA.rgb*tA.rgb; c=b*env(R,1.4)*.9+b*irr*.25+vec3(sp); al=tA.a; }
  else if(uMat==12){ c=uCor*(irr*.9+key*.4)*ao+env(R,.5)*F*1.2*ao+vec3(sp)*2.*ao; }
  else { c=uCor*(irr+key*.2)*ao+env(R,3.)*F*.35*ao; }
  if(uEsp<0.){ c*=mix(.28,.2,uClaro)*exp(vW.y*2.); }
  c=aces(c*uExpo);
  o=vec4(pow(c,vec3(1./2.2)),al);
}`;
const VS_CHAO = `#version 300 es
layout(location=0) in vec2 p; uniform mat4 uVP; out vec3 vW;
void main(){vW=vec3(p.x*40.,0.,p.y*40.);gl_Position=uVP*vec4(vW,1.);}`;
const FS_CHAO = `#version 300 es
precision highp float;
in vec3 vW; uniform sampler2D uSombra; uniform vec3 uFundo; uniform float uClaro; out vec4 o;
void main(){
  float r=length(vW.xz*vec2(1.,.62));
  vec2 st=vec2(vW.x/2.62+.5,vW.z/5.2+.5);
  float sh=1.;
  if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.) sh=texture(uSombra,st).r;
  /* noite: piso escuro com reflexo; claro: ciclorama cinza (piso um tom abaixo da parede) com sombra macia e larga */
  vec3 escuro=mix(vec3(.075,.07,.068),uFundo,smoothstep(1.2,6.5,r))+vec3(.055,.05,.045)*exp(-r*r*.22);
  float rc=length(vW.xz*vec2(.92,.5));
  vec3 claro=mix(uFundo*vec3(.83,.84,.85),uFundo,smoothstep(2.,22.,r))*(1.-.32*exp(-rc*rc*1.1));
  vec3 c=mix(escuro,claro,uClaro);
  c*=mix(mix(.16,.22,uClaro),1.,sh);
  float al=mix(mix(.74,1.,smoothstep(1.,5.,r)),mix(.94,1.,smoothstep(1.,4.,r)),uClaro);
  o=vec4(c,al);
}`;
const COR_GRUPO = { plastico: [.03, .03, .032], interior: [.012, .012, .013], lanterna: [.55, .01, .015], emblema: [.75, .6, .3], metal: [.3, .3, .3] };
const TEMAS = { noite: { fundo: [.039, .035, .031], expo: 1.05, rot: .32, claro: 0 }, claro: { fundo: [.86, .865, .87], expo: .84, rot: .07, claro: 1 } };
const MAT = { pintura: 0, cromo: 1, metal: 2, vidro: 3, pneu: 4, plastico: 5, interior: 6, couro: 7, lanterna: 8, farol: 9, carbono: 10, emblema: 11, pinca: 12 };

function bytesDe(url) {
  if (url.startsWith('data:')) { // o app bloqueia fetch de data: (lição do Fio): decodifica na mão
    const b = atob(url.slice(url.indexOf(',') + 1)), u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return Promise.resolve(u);
  }
  return fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); }).then(b => new Uint8Array(b));
}
async function gunzip(u8) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
const imagem = url => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url; });
function programa(gl, vs, fs) {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  });
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(c => Math.pow(c, 2.2)); };

/* ângulos [giro, altura] em graus */
const ANG = { frente: [206, 9], perfil: [90, 4], traseira: [332, 11], cima: [215, 50] };

window.Estudio911 = function (cv, opt) {
  const api = { pronto: false };
  const temDS = typeof DecompressionStream !== 'undefined';
  const gl = temDS && window.MeshoptDecoder ? cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }) : null;
  if (!gl) { opt.aoFalhar && opt.aoFalhar('sem WebGL2'); return api; }
  const cam = { g: 240, a: 18, vg: 0, alvoG: null, alvoA: ANG.frente[1], giroX: 0, giroY: 0, luzX: .15, luzY: .3 };
  const tinta = { a: hex('#c8c2b6'), b: hex('#c8c2b6'), ma: .35, mb: .35, frente: 9 };
  let pinca = hex('#c9a227'), pincaAlvo = pinca.slice();
  let tema = TEMAS[opt.tema] ? opt.tema : 'claro';
  let rolG = 0, est = null, vis = false, sujo = true, rodando = false, ocioso = 0, arr = null, ultimo = 0;

  (async () => {
    try {
      const tx = opt.texturas || {};
      const [env, envC, som, bin, lc, ll, pn, em] = await Promise.all([imagem(opt.hdri), imagem(opt.hdriClaro || opt.hdri), imagem(opt.sombra), bytesDe(opt.carro).then(gunzip),
        ...[tx.lanternaCor, tx.lanternaLuz, tx.pneuNormal, tx.emblema].map(u => u ? imagem(u).catch(() => null) : null)]);
      const pc = programa(gl, VS, FS), pf = programa(gl, VS_CHAO, FS_CHAO);
      const textura = (img, envolve) => {
        if (!img) return null;
        gl.activeTexture(gl.TEXTURE0); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, envolve ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, envolve ? gl.CLAMP_TO_EDGE : gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && !envolve) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        return t;
      };
      const tEnv = { noite: textura(env, true), claro: textura(envC, true) };
      const tGr = { lanterna: [textura(lc), textura(ll)], pneu: [textura(pn), null], emblema: [textura(em), null] };
      gl.activeTexture(gl.TEXTURE1); const tSom = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tSom);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, som);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength), jl = dv.getUint32(0, true);
      const cab = JSON.parse(new TextDecoder().decode(bin.subarray(4, 4 + jl))); let off = 4 + jl;
      const grupos = cab.grupos.map(g => {
        const sP = bin.subarray(off, off += g.bP), sN = bin.subarray(off, off += g.bN), sI = bin.subarray(off, off += g.bI);
        const P = new Uint8Array(g.v * 8), Nn = new Uint8Array(g.v * 4), I = new Uint8Array(g.i * g.ui);
        MeshoptDecoder.decodeVertexBuffer(P, g.v, 8, sP); MeshoptDecoder.decodeVertexBuffer(Nn, g.v, 4, sN); MeshoptDecoder.decodeIndexBuffer(I, g.i, g.ui, sI);
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        const b1 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b1); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, true, 8, 0);
        const b2 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b2); gl.bufferData(gl.ARRAY_BUFFER, Nn, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 4, 0);
        const b3 = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b3); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
        if (g.bU) {
          const U = new Uint8Array(g.v * 4); MeshoptDecoder.decodeVertexBuffer(U, g.v, 4, bin.subarray(off, off += g.bU));
          const b4 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b4); gl.bufferData(gl.ARRAY_BUFFER, U, gl.STATIC_DRAW);
          gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.UNSIGNED_SHORT, true, 4, 0);
        } else off += g.bU || 0;
        gl.bindVertexArray(null);
        const tex = tGr[g.nome] || [null, null];
        /* sem a textura (falhou), o grupo volta ao material liso */
        const mat = (g.nome === 'lanterna' || g.nome === 'emblema' || g.nome === 'pneu') && !tex[0] ? (g.nome === 'pneu' ? 5 : 5) : (MAT[g.nome] ?? 5);
        return { nome: g.nome, vao, n: g.i, tipo: g.ui === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, mat, tex, uv: g.bU ? [g.uvMin, g.uvExt] : null,
          transp: ['vidro', 'farol', 'lanterna', 'emblema'].includes(g.nome) };
      });
      const chao = gl.createVertexArray(); gl.bindVertexArray(chao);
      const bc = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bc); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
      est = { pc, pf, tEnv, tSom, grupos, chao, cab };
      api.pronto = true; sujo = true; opt.aoCarregar && opt.aoCarregar(); laco();
    } catch (e) { opt.aoFalhar && opt.aoFalhar(e.message); }
  })();

  /* arrastar gira 360 com inércia; no mouse, o vertical muda a altura */
  cv.addEventListener('pointerdown', e => { arr = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, h: null }; cam.vg = 0; cam.alvoG = null; ocioso = 0; });
  cv.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(); cam.luzX = (e.clientX - r.left) / r.width - .5; cam.luzY = .5 - (e.clientY - r.top) / r.height; sujo = true;
    if (!arr) return;
    const dx = e.clientX - arr.x, dy = e.clientY - arr.y, now = performance.now();
    if (arr.h === null && Math.hypot(dx, dy) > 5) { arr.h = Math.abs(dx) > Math.abs(dy) * .8; if (arr.h) try { cv.setPointerCapture(arr.id); } catch (_) {} }
    if (!arr.h) return;
    const d = dx * .42; cam.g -= d; cam.vg = -d / Math.max(now - arr.t, 8) * 16;
    if (e.pointerType === 'mouse') cam.alvoA = clamp(cam.alvoA + dy * .18, 2, 60);
    arr.x = e.clientX; arr.y = e.clientY; arr.t = now;
  });
  const solta = () => { if (arr && performance.now() - arr.t > 90) cam.vg = 0; arr = null; };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  cv.style.touchAction = 'pan-y';

  function laco() {
    if (rodando || !vis || !est) return; rodando = true; ultimo = performance.now();
    const f = now => {
      if (!vis) { rodando = false; return; }
      const dt = Math.min((now - ultimo) / 1000, .05); ultimo = now;
      passo(dt); requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  function passo(dt) {
    let mexeu = sujo; sujo = false;
    ocioso += dt;
    if (!arr) {
      if (Math.abs(cam.vg) > .01) { cam.g += cam.vg; cam.vg *= Math.pow(.05, dt); mexeu = true; }
      else if (cam.alvoG !== null) {
        const d = circ(cam.alvoG - cam.g); cam.g += d * (1 - Math.exp(-dt * 5)); mexeu = true;
        if (Math.abs(d) < .05) { cam.g = cam.alvoG; cam.alvoG = null; }
      } else if (ocioso > 3.5 && !REDUZ) { cam.g += dt * 7; mexeu = true; }
    }
    const ka = 1 - Math.exp(-dt * 5);
    if (Math.abs(cam.alvoA - cam.a) > .01) { cam.a += (cam.alvoA - cam.a) * ka; mexeu = true; }
    if (opt.giro && opt.giro.ativo) {
      const gx = opt.giro.x * 30, gy = opt.giro.y * 12;
      if (Math.abs(gx - cam.giroX) + Math.abs(gy - cam.giroY) > .02) { cam.giroX += (gx - cam.giroX) * ka; cam.giroY += (gy - cam.giroY) * ka; mexeu = true; }
    }
    if (tinta.frente < 3) { tinta.frente += dt * (REDUZ ? 99 : 3.4); mexeu = true; if (tinta.frente >= 3) { tinta.a = tinta.b.slice(); tinta.ma = tinta.mb; tinta.frente = 9; } }
    for (let i = 0; i < 3; i++) { const d = pincaAlvo[i] - pinca[i]; if (Math.abs(d) > .0005) { pinca[i] += d * ka; mexeu = true; } }
    if (mexeu) desenha();
  }
  const circ = d => ((d % 360) + 540) % 360 - 180;
  function desenha() {
    const { pc, pf, grupos, chao, cab } = est;
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    let dpr = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.6 : 1.75);
    if (r.width * r.height * dpr * dpr > 3.2e6) dpr = Math.sqrt(3.2e6 / (r.width * r.height));
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const g0 = cam.g + cam.giroX + rolG, a0 = clamp(cam.a + cam.giroY, 2, 62);
    const asp = W / H, fov = 24 * Math.PI / 180, meiaH = Math.atan(Math.tan(fov / 2) * asp);
    const sg = Math.sin(g0 * Math.PI / 180), cg = Math.cos(g0 * Math.PI / 180), sa = Math.sin(a0 * Math.PI / 180);
    /* o carro ocupa mais largura de perfil: afasta a câmera nesses ângulos */
    const largura = Math.abs(sg) * 2.25 + Math.abs(cg) * 1.05 + sa * .5;
    const dist = clamp(largura / Math.tan(Math.min(meiaH, fov / 2 * 1.7)) * (typeof opt.folga === 'function' ? opt.folga(asp) : opt.folga || 1.25), 4.5, 40);
    const g = g0 * Math.PI / 180, a = a0 * Math.PI / 180, alvo = [0, .5, 0];
    const eye = [Math.sin(g) * Math.cos(a) * dist, .5 + Math.sin(a) * dist, -Math.cos(g) * Math.cos(a) * dist];
    const dx = typeof opt.desloca === 'function' ? opt.desloca(asp) : 0, dy = typeof opt.deslocaY === 'function' ? opt.deslocaY(asp) : 0;
    const proj = M4.persp(fov, asp, .1, 60, -dx, -dy), V = M4.look(eye, alvo), VP = M4.mul(proj, V.m);
    const lx = cam.luzX * 1.6, ly = .9 + cam.luzY * .8;
    let L = [V.x[0] * lx + V.z[0] * .7, ly + V.z[1] * .7, V.x[2] * lx + V.z[2] * .7]; const ll = Math.hypot(...L); L = L.map(v => v / ll);
    gl.viewport(0, 0, W, H);
    const T = TEMAS[tema], fundo = T.fundo;
    gl.clearColor(...fundo, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.useProgram(pc.p); const u = pc.u;
    gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uMin, cab.min); gl.uniform3fv(u.uExt, cab.ext);
    gl.uniform3fv(u.uCam, eye); gl.uniform3fv(u.uLuz, L); gl.uniform1i(u.uEnv, 0); gl.uniform1f(u.uRot, T.rot);
    gl.uniform1f(u.uExpo, T.expo); gl.uniform1f(u.uClaro, T.claro); gl.uniform1i(u.uTexA, 2); gl.uniform1i(u.uTexB, 3);
    gl.uniform3fv(u.uCorB, tinta.a); gl.uniform1f(u.uMetalB, tinta.ma); gl.uniform1f(u.uMetal, tinta.mb);
    gl.uniform1f(u.uFrente, -tinta.frente); /* a frente do modelo fica no z positivo: a tinta nova entra pelo nariz */
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, est.tEnv[tema]);
    const passe = (esp, transp) => {
      gl.uniform1f(u.uEsp, esp);
      for (const gp of grupos) {
        if (gp.transp !== transp) continue;
        gl.uniform1i(u.uMat, gp.mat);
        if (gp.uv) { gl.uniform2fv(u.uUvMin, gp.uv[0]); gl.uniform2fv(u.uUvExt, gp.uv[1]); }
        if (gp.tex[0]) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gp.tex[0]); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, gp.tex[1] || gp.tex[0]); gl.activeTexture(gl.TEXTURE0); }
        gl.uniform3fv(u.uCor, gp.mat === 0 ? tinta.b : gp.mat === 12 ? pinca : (COR_GRUPO[gp.nome] || [.05, .05, .05]));
        gl.bindVertexArray(gp.vao); gl.drawElements(gl.TRIANGLES, gp.n, gp.tipo, 0);
      }
    };
    passe(-1, false);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(pf.p); gl.uniformMatrix4fv(pf.u.uVP, false, VP); gl.uniform3fv(pf.u.uFundo, fundo); gl.uniform1f(pf.u.uClaro, T.claro);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, est.tSom); gl.uniform1i(pf.u.uSombra, 1);
    gl.bindVertexArray(chao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
    gl.useProgram(pc.p); gl.activeTexture(gl.TEXTURE0);
    passe(1, false);
    gl.enable(gl.BLEND); gl.depthMask(false); passe(1, true); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    if (opt.aoGirar) opt.aoGirar(((g0 % 360) + 360) % 360);
  }

  api.visivel = v => { vis = v; if (v) { sujo = true; laco(); } };
  /* troca de cor: a cor nova corre de uma ponta à outra do carro, com um fio de luz na divisa */
  api.cor = (h, metal) => {
    if (tinta.frente < 3) { tinta.a = tinta.b.slice(); tinta.ma = tinta.mb; }
    tinta.b = hex(h); tinta.mb = metal; tinta.frente = -2.6;
    ocioso = 0; sujo = true;
  };
  api.corImediata = (h, metal) => { tinta.a = tinta.b = hex(h); tinta.ma = tinta.mb = metal; sujo = true; };
  api.pinca = h => { pincaAlvo = hex(h); ocioso = 0; sujo = true; };
  api.angulo = nome => { const [g, a] = ANG[nome]; cam.vg = 0; cam.alvoG = cam.g + circ(g - cam.g); cam.alvoA = a; ocioso = 0; sujo = true; };
  api.girar = graus => { cam.vg = 0; cam.alvoG = cam.g + graus; ocioso = 0; sujo = true; };
  api.redesenha = () => { sujo = true; };
  api.rolagem = d => { if (Math.abs(d - rolG) > .01) { rolG = d; sujo = true; } };
  api.tema = nome => { if (TEMAS[nome]) { tema = nome; sujo = true; } };
  api.estado = () => ({ g: cam.g, a: cam.a });
  return api;
};
})();
