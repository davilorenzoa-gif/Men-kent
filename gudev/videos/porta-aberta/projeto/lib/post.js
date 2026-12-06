// Pós: profundidade de campo física (lente fina, bokeh hexagonal, plano de foco inclinado = tilt-shift),
// mistura noite/amanhecer por máscara líquida no espaço do mundo, bloom discreto, cor, grão e o texto de feixes de luz.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const common = /* glsl */`
uniform sampler2D tDepth; uniform float uNear, uFar; uniform mat4 uProjInv, uViewInv;
float linZ(vec2 uv){ float d = texture2D(tDepth, uv).x; float z = d * 2. - 1.; return (2. * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
vec3 worldPos(vec2 uv){ float d = texture2D(tDepth, uv).x; vec4 c = vec4(uv * 2. - 1., d * 2. - 1., 1.); vec4 v = uProjInv * c; v /= v.w; return (uViewInv * v).xyz; }
`;

export function makePost(renderer, W, H) {
  const hf = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const mkRT = (w, h, depth) => { const rt = new THREE.WebGLRenderTarget(w, h, { ...hf, samples: +(new URLSearchParams(location.search).get("ms") ?? 4) }); if (depth) { rt.depthTexture = new THREE.DepthTexture(w, h); rt.depthTexture.type = THREE.UnsignedIntType; } return rt; };
  const A = mkRT(W, H, true), B = mkRT(W, H, true);
  const mix = new THREE.WebGLRenderTarget(W, H, hf), comp = new THREE.WebGLRenderTarget(W, H, hf);
  const hw = W >> 1, hh = H >> 1;
  const pre = new THREE.WebGLRenderTarget(hw, hh, hf), blur = new THREE.WebGLRenderTarget(hw, hh, hf), blur2 = new THREE.WebGLRenderTarget(hw, hh, hf);
  const acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const graded = new THREE.WebGLRenderTarget(W, H, hf);

  const lens = { uFocus: { value: 30 }, uK: { value: 1 }, uTilt: { value: 0 }, uMaxR: { value: 22 * H / 1080 } };
  const camU = { tDepth: { value: A.depthTexture }, uNear: { value: .1 }, uFar: { value: 2000 }, uProjInv: { value: new THREE.Matrix4() }, uViewInv: { value: new THREE.Matrix4() } };

  // 1) mistura noite/amanhecer: frente líquida que anda no espaço do mundo (desce dos telhados pra rua)
  const qMix = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { ...camU, tA: { value: A.texture }, tB: { value: B.texture }, uFront: { value: 0 }, uDir: { value: new THREE.Vector3(-1, 0, 0) }, uMix: { value: 0 }, uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: common + /* glsl */`
      uniform sampler2D tA, tB; uniform float uFront, uMix, uTime; uniform vec3 uDir; varying vec2 vUv;
      float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hsh(i), hsh(i + vec2(1, 0)), f.x), mix(hsh(i + vec2(0, 1)), hsh(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++){ s += a * vn(p); p *= 2.07; a *= .5; } return s; }
      // pixel inválido (NaN/Inf) vira preto aqui; se passar, o bloom espalha ele num retângulo preto enorme
      vec3 san(vec3 v){ if (any(isnan(v)) || any(isinf(v))) return vec3(0.); return clamp(v, 0., 500.); }
      void main(){
        vec3 a = san(texture2D(tA, vUv).rgb), b = san(texture2D(tB, vUv).rgb);
        vec3 wp = worldPos(vUv);
        float far = step(.9999, texture2D(tDepth, vUv).x);
        // posição ao longo da frente + altura (luz pega o alto primeiro) + bordas líquidas
        float s = dot(wp, uDir) + wp.y * 2.2 + (fbm(wp.xz * .06 + uTime * .15) - .5) * 26. + (fbm(wp.xy * .2 - uTime * .1) - .5) * 5.;
        s = mix(s, dot(vec3(0.), uDir) + 40., far);
        float m = smoothstep(uFront - 7., uFront + 7., s);
        m = clamp(m + uMix, 0., 1.);
        // franja quente na borda da frente
        float fr = exp(-pow((s - uFront) / 4., 2.)) * (1. - abs(uMix * 2. - 1.)) * .35;
        gl_FragColor = vec4(san(mix(a, b, m) + b * fr * vec3(1., .7, .45)), 1.);
      }`,
  }));
  // 2) prefiltro em meia resolução: cor + CoC com sinal (perto < 0 < longe)
  const cocGLSL = /* glsl */`
    uniform float uFocus, uK, uTilt, uMaxR;
    float coc(vec2 uv){ float z = linZ(uv); float f = uFocus * (1. + uTilt * (uv.y - .5)); return clamp((z - f) / z * uK, -uMaxR, uMaxR); }`;
  const qPre = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { ...camU, ...lens, tC: { value: mix.texture }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: common + cocGLSL + /* glsl */`
      uniform sampler2D tC; uniform vec2 uPx; varying vec2 vUv;
      void main(){
        vec2 o = uPx * .5; vec3 c = vec3(0.); float cc = 0.;
        vec2 t[4]; t[0] = vec2(-o.x, -o.y); t[1] = vec2(o.x, -o.y); t[2] = vec2(-o.x, o.y); t[3] = vec2(o.x, o.y);
        float best = 1e9;
        for (int i = 0; i < 4; i++){ vec3 s = texture2D(tC, vUv + t[i]).rgb; c += s; float k = coc(vUv + t[i]); if (k < best) best = k; cc += k; }
        gl_FragColor = vec4(min(c * .25, vec3(60.)), mix(cc * .25, best, .5));
      }`,
  }));
  // 3) bokeh: 72 amostras em espiral dourada dentro de um hexágono
  const qBlur = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { tP: { value: pre.texture }, uPx: { value: new THREE.Vector2(1 / hw, 1 / hh) }, uMaxR: lens.uMaxR, uRot: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */`
      uniform sampler2D tP; uniform vec2 uPx; uniform float uMaxR, uRot; varying vec2 vUv;
      void main(){
        vec4 c0 = texture2D(tP, vUv); float r0 = abs(c0.a) * .5;
        float R = uMaxR * .5;
        vec3 acc = c0.rgb; float wsum = 1.; float nearCov = 0.;
        for (int i = 1; i < 72; i++){
          float fi = float(i), r = sqrt(fi / 72.) * R, th = fi * 2.39996 + uRot;
          float hx = cos(.5236) / cos(mod(th, 1.0472) - .5236);
          vec2 off = vec2(cos(th), sin(th)) * r * hx;
          vec4 s = texture2D(tP, vUv + off * uPx);
          float cs = abs(s.a) * .5;
          float cov = s.a > c0.a ? min(cs, max(r0, 0.)) : cs;
          float w = smoothstep(r * hx - 1., r * hx + .5, cov);
          float lum = dot(s.rgb, vec3(.3, .59, .11));
          float bw = 1. + 3. * smoothstep(1.2, 6., lum);
          acc += s.rgb * w * bw; wsum += w * bw;
          if (s.a < c0.a) nearCov = max(nearCov, w * cs);
        }
        gl_FragColor = vec4(acc / wsum, max(r0, nearCov));
      }`,
  }));
  const qTent = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { tP: { value: blur.texture }, uPx: { value: new THREE.Vector2(1 / hw, 1 / hh) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D tP; uniform vec2 uPx; varying vec2 vUv;
      void main(){ vec4 s = texture2D(tP, vUv) * 4.; s += texture2D(tP, vUv + vec2(uPx.x, 0)) * 2.; s += texture2D(tP, vUv - vec2(uPx.x, 0)) * 2.; s += texture2D(tP, vUv + vec2(0, uPx.y)) * 2.; s += texture2D(tP, vUv - vec2(0, uPx.y)) * 2.;
        s += texture2D(tP, vUv + uPx) + texture2D(tP, vUv - uPx) + texture2D(tP, vUv + vec2(uPx.x, -uPx.y)) + texture2D(tP, vUv + vec2(-uPx.x, uPx.y)); gl_FragColor = s / 16.; }`,
  }));
  // 4) composição: nítido x desfocado pelo CoC de cada pixel
  const qComp = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { ...camU, ...lens, tC: { value: mix.texture }, tB: { value: blur2.texture }, uDbg: { value: +(new URLSearchParams(location.search).get('dbgcoc') || 0) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: common + cocGLSL + /* glsl */`
      uniform sampler2D tC, tB; uniform float uDbg; varying vec2 vUv;
      void main(){ if (uDbg > 0.){ gl_FragColor = vec4(coc(vUv), linZ(vUv), texture2D(tDepth, vUv).x, uFocus); return; } vec3 s = texture2D(tC, vUv).rgb; vec4 b = texture2D(tB, vUv); float k = max(abs(coc(vUv)), b.a * 2.);
        gl_FragColor = vec4(mix(s, b.rgb, smoothstep(.7, 2.2, k)), 1.); }`,
  }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .35, .55, 1.6);
  // 5) acumulação (subquadros = desfoque de movimento do obturador 180°)
  const qAcc = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { tC: { value: comp.texture }, uW: { value: 1 } }, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'uniform sampler2D tC; uniform float uW; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tC, vUv).rgb, uW); }' }));
  // 6) final: exposição, ACES, grade, vinheta, grão, feixes de luz do letreiro
  const qOut = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: {
      tC: { value: acc.texture }, uExp: { value: 1 }, uSat: { value: 1 }, uLift: { value: new THREE.Vector3() }, uGain: { value: new THREE.Vector3(1, 1, 1) }, uGamma: { value: new THREE.Vector3(1, 1, 1) },
      uVig: { value: .35 }, uGrain: { value: .035 }, uSeed: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) },
      tText: { value: null }, tGlow: { value: null }, uShaft: { value: 0 }, uSolid: { value: 0 }, uTextOn: { value: 0 }, uTime: { value: 0 }, uBlack: { value: 0 }, uTextBox: { value: new THREE.Vector4(0, 0, 1, 1) },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */`
      uniform sampler2D tC, tText, tGlow; uniform float uExp, uSat, uVig, uGrain, uSeed, uShaft, uSolid, uTextOn, uTime, uBlack; uniform vec3 uLift, uGain, uGamma; uniform vec2 uRes; uniform vec4 uTextBox;
      varying vec2 vUv;
      vec3 aces(vec3 x){ const float a = 2.51, b = .03, c = 2.43, d = .59, e = .14; return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0., 1.); }
      float hsh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float hs1(float n){ return fract(sin(n * 91.7) * 43758.5453); }
      void main(){
        vec3 c = texture2D(tC, vUv).rgb * uExp;
        c = aces(c);
        float l = dot(c, vec3(.2126, .7152, .0722));
        c = mix(vec3(l), c, uSat);
        c = pow(max(c * uGain + uLift * (1. - c), 0.), 1. / uGamma);
        vec2 q = vUv - .5; q.x *= uRes.x / uRes.y;
        c *= 1. - uVig * smoothstep(.25, 1.05, length(q));
        // letreiro de feixes: pente de traços verticais que convergem e viram letra
        if (uTextOn > 0.){
          vec2 tuv = (vUv - uTextBox.xy) / uTextBox.zw;
          float sp = 3.0 / uRes.x * (1080. / min(uRes.x, uRes.y)) * min(uRes.x, uRes.y) / 1080.;
          float colI = floor(vUv.x / (3.2 / uRes.x * (min(uRes.x, uRes.y) / 1080.)));
          float cx = (colI + .5) * (3.2 / uRes.x * (min(uRes.x, uRes.y) / 1080.));
          float local = abs(vUv.x - cx) * uRes.x / (min(uRes.x, uRes.y) / 1080.);
          float stroke = smoothstep(1.05, .35, local);
          vec2 tcol = vec2((cx - uTextBox.x) / uTextBox.z, tuv.y);
          float inBox = step(0., tcol.x) * step(tcol.x, 1.);
          float mk = texture2D(tText, tcol).r * inBox;
          float r = hs1(colI), r2 = hs1(colI + 17.3);
          // cabeça do feixe desce do alto até o letreiro, cada coluna com seu atraso
          // raios volumétricos: a luz desce de um ponto acima do quadro e converge nas letras
          float top = uTextBox.y + uTextBox.w;
          vec2 S = vec2(.5, top + .8), dv = vUv - S;
          float ray = 0., wsum = 0.;
          for (int k = 0; k < 28; k++){
            float f = (float(k) + .5) / 28.;
            vec2 tp = (vUv + dv * f * .75 - uTextBox.xy) / uTextBox.zw;
            float m = texture2D(tGlow, tp).r * step(0., tp.x) * step(tp.x, 1.) * step(0., tp.y) * step(tp.y, 1.);
            float w = exp(-f * 2.2); ray += m * w; wsum += w;
          }
          ray /= wsum;
          float ang = atan(dv.x, -dv.y) * 160.;
          float stri = .35 + .9 * mix(hs1(floor(ang)), hs1(floor(ang) + 1.), smoothstep(0., 1., fract(ang)));
          float head = mix(1.12, top - .02, 1. - pow(1. - clamp(uShaft / .5, 0., 1.), 2.));
          float vis = smoothstep(head - .03, head + .08, vUv.y) * step(uTextBox.y - .01, vUv.y);
          float amp = smoothstep(0., .12, uShaft) * (1. - .7 * smoothstep(.5, 1., uShaft));
          float st = clamp((uShaft - .38 - tcol.x * .22 - r * .05) / .25, 0., 1.); st = 1. - pow(1. - st, 3.);
          float letters = mk * st;
          float glow = texture2D(tGlow, tuv).r * step(0., tuv.x) * step(tuv.x, 1.) * step(0., tuv.y) * step(tuv.y, 1.);
          float tw = .8 + .2 * sin(uTime * (2. + r * 5.) + r * 30.);
          vec3 lc = vec3(1., .95, .88);
          float v = (stroke * letters * tw * 1.25 + glow * .28 * st + ray * vis * amp * stri * 2.4) * uTextOn;
          float solid = mk * uSolid;
          c = c * (1. - .5 * glow * uTextOn * st) + lc * v;
          c = mix(c, lc, solid * .92 * uTextOn);
        }
        c += (hsh(vUv * uRes + uSeed) - .5) * uGrain;
        c = mix(c, vec3(0.), uBlack);
        gl_FragColor = vec4(c, 1.);
      }`,
  }));

  return {
    A, B, mix, comp, acc, lens, camU, bloom, qOut, qMix,
    setCamera(cam) { camU.uNear.value = cam.near; camU.uFar.value = cam.far; camU.uProjInv.value.copy(cam.projectionMatrixInverse); camU.uViewInv.value.copy(cam.matrixWorld); },
    // renderiza um subquadro: cena(s) → mistura → DOF → bloom → soma no acumulador
    sub(scene, cam, setStateA, setStateB, mixInfo, wgt, first, frameSeed) {
      setStateA(); renderer.setRenderTarget(A); renderer.clear(); renderer.render(scene, cam);
      const useB = mixInfo && (mixInfo.mix > 0 || mixInfo.front > -999);
      if (useB) { setStateB(); renderer.setRenderTarget(B); renderer.clear(); renderer.render(scene, cam); }
      const mu = qMix.material.uniforms;
      camU.tDepth.value = A.depthTexture;
      if (useB) { mu.uFront.value = mixInfo.front; mu.uMix.value = mixInfo.mix; mu.uTime.value = mixInfo.time; mu.uDir.value.copy(mixInfo.dir); }
      else { mu.uFront.value = 1e6; mu.uMix.value = 0; }
      renderer.setRenderTarget(mix); qMix.render(renderer);
      renderer.setRenderTarget(pre); qPre.render(renderer);
      qBlur.material.uniforms.uRot.value = frameSeed * 2.4;
      renderer.setRenderTarget(blur); qBlur.render(renderer);
      renderer.setRenderTarget(blur2); qTent.render(renderer);
      renderer.setRenderTarget(comp); qComp.render(renderer);
      if (!qComp.material.uniforms.uDbg.value) this.bloom.render(renderer, null, comp, 0, false);
      renderer.setRenderTarget(acc); if (first) { renderer.setClearColor(0x000000, 0); renderer.clear(); }
      qAcc.material.uniforms.uW.value = wgt; renderer.autoClear = false; qAcc.render(renderer); renderer.autoClear = true;
    },
    out() { renderer.setRenderTarget(null); qOut.render(renderer); },
  };
}
