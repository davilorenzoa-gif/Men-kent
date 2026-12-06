// Janelas da maquete: cada janela é um quadrado só, e o shader "abre" um cômodo atrás dele
// (interior mapping: o raio da câmera entra no vidro e acha parede, chão, teto e um plano de móveis/gente).
// Paralaxe de verdade quando a câmera anda. Tipos (aKind):
// 0 sala com sofá · 1 pessoa em pé na janela · 2 casal jantando · 3 planta + abajur · 4 TV (luz azul piscando)
// 5 estante/escritório · 6 cortina fechada · 7 loja · 8 oficina (Katraka) · 9 vitrine da Péçaí (gotas + borda digital)
// 10 o dono trabalhando na mesa (a primeira janela do filme)
import * as THREE from 'three';

const vert = /* glsl */`
attribute vec3 aC; attribute float aRot; attribute vec3 aSize; attribute float aSeed; attribute float aLit; attribute float aLit2;
attribute vec3 aTint; attribute float aKind; attribute float aCurt;
varying vec3 vP, vCam, vTint, vSize; varying float vSeed, vLit, vLit2, vKind, vCurt; varying vec2 vRot;
void main(){
  float c = cos(aRot), s = sin(aRot);
  vec3 lp = vec3(position.x * aSize.x, position.y * aSize.y, 0.);
  vec3 w = aC + vec3(c * lp.x + s * lp.z, lp.y, -s * lp.x + c * lp.z);
  vec3 rel = cameraPosition - aC;
  vCam = vec3(c * rel.x - s * rel.z, rel.y, s * rel.x + c * rel.z);
  vP = lp; vTint = aTint; vSize = aSize; vSeed = aSeed; vLit = aLit; vLit2 = aLit2; vKind = aKind; vCurt = aCurt; vRot = vec2(c, s);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}`;

const frag = /* glsl */`
precision highp float;
uniform float uTime, uEnvInt, uExt, uDrops, uBorder, uBorderOn, uGrid, uDay;
uniform sampler2D uEnv; uniform vec3 uExtCol;
varying vec3 vP, vCam, vTint, vSize; varying float vSeed, vLit, vLit2, vKind, vCurt; varying vec2 vRot;
#define PI 3.14159265
float h1(float n){ return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
float sdCap(vec2 p, vec2 a, vec2 b, float r){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - r; }
vec3 envAt(vec3 d){ vec2 uv = vec2(atan(d.z, d.x) / (2. * PI) + .5, asin(clamp(d.y, -1., 1.)) / PI + .5); return texture2D(uEnv, uv, 2.5).rgb; }

// paleta das paredes por janela
vec3 wallCol(float s){
  float k = floor(s * 6.);
  if (k < 1.) return vec3(.78, .72, .60); if (k < 2.) return vec3(.55, .63, .55); if (k < 3.) return vec3(.55, .60, .70);
  if (k < 4.) return vec3(.80, .62, .50); if (k < 5.) return vec3(.82, .80, .76); return vec3(.66, .50, .46);
}
// gotas no vidro: normal (xy) e máscara
vec3 drops(vec2 p, float t){
  vec2 n = vec2(0.); float m = 0.;
  // gotas paradas (duas profundidades/tamanhos)
  for (int L = 0; L < 2; L++){
    float sc = L == 0 ? .16 : .09;
    vec2 g = p / sc, id = floor(g), f = fract(g) - .5;
    float r = h2(id + float(L) * 7.1);
    if (r < .55 * uDrops){
      vec2 c = vec2(h2(id + 3.3), h2(id + 9.7)) - .5; c *= .5;
      float rad = (.12 + .26 * h2(id + 5.1)) * (L == 0 ? 1. : .8);
      vec2 d = (f - c) / rad; float q = dot(d, d);
      if (q < 1.){ n += d * .9; m = max(m, 1. - q); }
    }
  }
  // gotas que escorrem (para-e-anda) com rastro
  float cw = .42; float col = floor(p.x / cw), rc = h2(vec2(col, 2.));
  if (rc < .7 * uDrops){
    float sp = .55 + rc * .9, ph = uTime * sp + rc * 9.;
    float stepY = floor(ph) + pow(smoothstep(0., 1., fract(ph)), 5.);
    float y = 1.4 - mod(stepY * .45 + rc * 3., 3.4);
    vec2 c = vec2((col + .5) * cw + (h2(vec2(col, floor(ph))) - .5) * .05, y);
    vec2 d = (p - c) / vec2(.075, .095); float q = dot(d, d);
    if (q < 1.){ n += d * 1.1; m = max(m, 1. - q); }
    float tr = smoothstep(.02, 0., abs(p.x - c.x)) * step(c.y, p.y) * smoothstep(c.y + .7, c.y, p.y);
    m = max(m, tr * .35); n.x += (p.x - c.x) * tr * 12.;
  }
  return vec3(n, m);
}

void main(){
  float sQ = floor(vSeed * 8192. + .5) / 8192.;
  vec3 p = vP; vec3 rd = normalize(vP - vCam);
  rd.z = min(rd.z, -.02);
  float W = vSize.x, H = vSize.y, D = vSize.z;
  float kind = vKind;
  bool shop = kind > 6.5 && kind < 9.5;
  // vidro molhado (só a vitrine da Péçaí)
  vec3 dr = vec3(0.);
  if (kind > 8.5 && kind < 9.5 && uDrops > 0.){ dr = drops(p.xy, uTime); rd = normalize(rd + vec3(dr.xy * .22, 0.)); }

  // caixa do cômodo
  float RW = max(W * .5 + 1.6, W * .85);
  float floorY = shop ? -H * .5 - .05 : -H * .5 - 1.0;
  float ceilY = shop ? H * .5 + .35 : H * .5 + .55;
  float tx = ((rd.x > 0. ? RW : -RW) - p.x) / rd.x;
  float ty = ((rd.y > 0. ? ceilY : floorY) - p.y) / rd.y;
  float tz = (-D - p.z) / rd.z;
  float t = min(tz, min(tx, ty));
  vec3 hp = p + rd * t;
  vec3 nrm; vec3 alb;
  vec3 wc = wallCol(sQ);
  if (t == tz){ nrm = vec3(0, 0, 1); alb = wc * .92;
    // quadro / estante na parede do fundo
    if (kind > 4.5 && kind < 5.5){ float sh = step(.7, fract((hp.y - floorY) * 2.2)); float bk = h2(vec2(floor(hp.x * 7.), floor((hp.y - floorY) * 2.2))); alb = mix(vec3(.25, .17, .1), mix(vec3(.5, .2, .15), vec3(.2, .3, .45), bk) * (.6 + .4 * bk), 1. - sh); }
    else if (!shop && abs(hp.x - (h1(sQ * 9.) - .5) * W) < .5 && abs(hp.y - (floorY + 1.9)) < .32){
      vec2 pc = vec2(hp.x - (h1(sQ * 9.) - .5) * W, hp.y - (floorY + 1.9));
      alb = vec3(.07, .06, .05);
      if (abs(pc.x) < .45 && abs(pc.y) < .27){
        alb = vec3(.8, .76, .68);
        vec3 hue = .3 + .5 * vec3(h1(sQ * 3.), h1(sQ * 5.), h1(sQ * 7.));
        if (pc.y < -.06 + .1 * sin(pc.x * 7. + sQ * 20.)) alb = hue * .75;
        if (length(pc - vec2(.2, .1)) < .065) alb = vec3(.9, .5, .25);
      }
    }
  }
  else if (t == tx){ nrm = vec3(-sign(rd.x), 0, 0); alb = wc * .85; }
  else if (rd.y < 0.){ nrm = vec3(0, 1, 0); float pl = step(.94, fract(hp.x * 1.4 + h1(floor(hp.z * 3.)) * .3)); alb = shop ? vec3(.55, .53, .5) : mix(vec3(.36, .23, .14), vec3(.18, .11, .07), pl); }
  else { nrm = vec3(0, -1, 0); alb = vec3(.86, .84, .80); }

  // luz do cômodo: luminária principal (aLit) + segunda luz (aLit2)
  vec3 Lp = vec3((h1(sQ * 13.) - .5) * W * 1.2, ceilY - .25, -D * .55);
  if (kind > 9.5){ Lp = vec3(-W * .35, floorY + 1.15, -D * .45); }
  vec3 L = Lp - hp; float dl = length(L);
  float diff = max(dot(nrm, L / dl), 0.) * .7 + .3;
  vec3 lightCol = vTint * vLit * (5.5 / (1. + dl * dl * .55)) * diff;
  vec3 L2 = vec3(0., ceilY - .1, -D * .5) - hp; float d2 = length(L2);
  lightCol += vTint * vLit2 * (4. / (1. + d2 * d2 * .3)) * (max(dot(nrm, L2 / d2), 0.) * .6 + .4);
  // TV
  float tv = 0.;
  if (kind > 3.5 && kind < 4.5){ float fl = .55 + .45 * sin(uTime * 7. + sQ * 40.) * sin(uTime * 2.3 + sQ * 9.); vec3 Tp = vec3(-W * .3, floorY + 1.0, -D + .1); float dt = length(Tp - hp); tv = vLit * fl; lightCol += vec3(.35, .55, 1.) * tv * (3. / (1. + dt * dt * .8)); }
  lightCol *= .3;
  vec3 amb = uExtCol * uExt * .25 + vec3(.004, .006, .012);
  vec3 col = alb * (lightCol + amb);
  // AO nos cantos do cômodo
  float ao = smoothstep(0., .5, RW - abs(hp.x)) * smoothstep(0., .45, hp.y - floorY + .05) * .45 + .55;
  col *= ao;

  // plano de móveis / gente (silhuetas)
  float zp = -D * (kind > 9.5 ? .42 : .5);
  float tp = (zp - p.z) / rd.z;
  if (tp > 0. && tp < t){
    vec2 q = (p + rd * tp).xy; float fy = q.y - floorY; float sd = 1e3; vec3 sc = vec3(.08, .07, .065); float isScr = 0.;
    float ox = (h1(sQ * 17.) - .5) * W * .6;
    if (kind < .5){ sd = min(sdBox(q - vec2(ox, floorY + .38), vec2(1.1, .22)) - .08, sdBox(q - vec2(ox, floorY + .72), vec2(1.1, .16)) - .06); sc = vec3(.25, .18, .16) * (.6 + .8 * h1(sQ)); }
    else if (kind < 1.5){ sd = min(sdCap(q, vec2(ox, floorY + .25), vec2(ox, floorY + 1.45), .2), length(q - vec2(ox, floorY + 1.8)) - .16); sc = vec3(.03); }
    else if (kind < 2.5){ sd = sdBox(q - vec2(0., floorY + .75), vec2(.75, .05));
      sd = min(sd, sdBox(q - vec2(0., floorY + .38), vec2(.07, .36)));
      sd = min(sd, min(sdCap(q, vec2(-.95, floorY + .55), vec2(-.95, floorY + 1.15), .19), length(q - vec2(-.95, floorY + 1.42)) - .15));
      sd = min(sd, min(sdCap(q, vec2(.95, floorY + .55), vec2(.95, floorY + 1.15), .19), length(q - vec2(.95, floorY + 1.42)) - .15)); sc = vec3(.05, .04, .035); }
    else if (kind < 3.5){ sd = min(length((q - vec2(ox, floorY + 1.05)) * vec2(1., 1.25)) - .42, sdBox(q - vec2(ox, floorY + .3), vec2(.2, .3))); sc = vec3(.06, .09, .05); }
    else if (kind < 4.5){ sd = sdBox(q - vec2(ox * .5 + .3, floorY + .55), vec2(1.2, .32)) - .1; sc = vec3(.04); }
    else if (kind < 6.5){ sd = 1e3; }
    else if (kind < 7.5){ sd = sdBox(q - vec2(0., floorY + .45), vec2(W * .32, .45)); sc = vec3(.32, .28, .24); }
    else if (kind < 8.5){ // oficina: elevador + silhueta de Fusca
      vec2 c = q - vec2(-.6, floorY + .95);
      float body = length(c * vec2(.58, 1.)) - .72; body = max(body, -(c.y + .08));
      float w1 = length(q - vec2(-1.55, floorY + .9)) - .33, w2 = length(q - vec2(.35, floorY + .9)) - .33;
      sd = min(body, min(w1, w2)); sd = min(sd, sdBox(q - vec2(2.6, floorY + 1.6), vec2(.09, 1.6))); sd = min(sd, sdBox(q - vec2(-2.9, floorY + 1.6), vec2(.09, 1.6)));
      sd = min(sd, sdBox(q - vec2(-.6, floorY + .55), vec2(2.6, .06))); sc = vec3(.06, .05, .045); }
    else if (kind < 9.5){ // Péçaí: balcão roxo + freezers
      sd = sdBox(q - vec2(-W * .18, floorY + .55), vec2(W * .22, .55)); sc = vec3(.30, .08, .36);
      float fz = sdBox(q - vec2(W * .28, floorY + .6), vec2(W * .15, .6)); if (fz < sd){ sd = fz; sc = vec3(.85, .86, .88); } }
    else { // 10: o dono na mesa, abajur aceso
      float desk = sdBox(q - vec2(-.1, floorY + .78), vec2(1.15, .045)); desk = min(desk, sdBox(q - vec2(-1.1, floorY + .38), vec2(.05, .38))); desk = min(desk, sdBox(q - vec2(.95, floorY + .38), vec2(.05, .38)));
      float man = min(sdCap(q, vec2(.52, floorY + .6), vec2(.37, floorY + 1.18), .2), length(q - vec2(.29, floorY + 1.46)) - .15);
      man = min(man, sdCap(q, vec2(.32, floorY + 1.1), vec2(.03, floorY + .85), .06));
      man = min(man, sdCap(q, vec2(.52, floorY + .6), vec2(.2, floorY + .62), .1));
      man = min(man, sdCap(q, vec2(.2, floorY + .6), vec2(.18, floorY + .05), .06));
      float chair = min(sdBox(q - vec2(.6, floorY + .42), vec2(.24, .04)), sdBox(q - vec2(.82, floorY + .72), vec2(.035, .34)));
      chair = min(chair, sdBox(q - vec2(.6, floorY + .2), vec2(.03, .2)));
      float lamp = min(sdCap(q, vec2(-.75, floorY + .82), vec2(-.55, floorY + 1.3), .03), sdBox(q - vec2(-.5, floorY + 1.3), vec2(.14, .07)));
      float scr = sdBox(q - vec2(-.15, floorY + 1.04), vec2(.32, .21));
      float stand = min(sdBox(q - vec2(-.15, floorY + .8), vec2(.025, .06)), sdBox(q - vec2(-.15, floorY + .83), vec2(.12, .012)));
      sd = min(min(desk, man), min(chair, min(lamp, stand))); sc = vec3(.035, .03, .028);
      if (scr < 0. && scr < sd){ sd = scr; isScr = 1.;
        // a tela mostra um site (barra, título, botão laranja, foto)
        vec2 s = (q - vec2(-.15, floorY + 1.04)) / vec2(.32, .21);
        vec3 ui = vec3(.012, .014, .02);
        if (abs(s.x) < .9 && abs(s.y) < .84){
          ui = vec3(.05, .065, .1);
          if (s.y > .6) ui = vec3(.085, .1, .14);
          if (s.y > .66 && s.y < .78 && s.x > -.82 && s.x < -.5) ui = vec3(.95, .52, .18);
          for (int k = 0; k < 3; k++) if (s.y > .67 && s.y < .76 && abs(s.x - (.35 + .16 * float(k))) < .055) ui = vec3(.4, .43, .5);
          if (s.x > -.8 && s.x < .02 && abs(s.y - .3) < .075) ui = vec3(.86, .87, .9);
          if (s.x > -.8 && s.x < -.25 && abs(s.y - .1) < .04) ui = vec3(.42, .45, .52);
          if (s.x > -.8 && s.x < -.42 && abs(s.y + .2) < .09) ui = vec3(.95, .52, .18);
          if (s.x > .14 && s.x < .82 && s.y > -.62 && s.y < .48) ui = mix(vec3(.3, .16, .38), vec3(.92, .62, .3), clamp((s.y + .62) / 1.1, 0., 1.)) * (.85 + .15 * sin(s.x * 9.));
          // cursor
          vec2 cp = s - vec2(-.6, -.28); if (cp.x > 0. && cp.y < 0. && cp.x < .09 && -cp.y < .16 && -cp.y > cp.x * 1.2) ui = vec3(1.);
        }
        sc = ui; }
    }
    if (sd < 0.){
      vec3 Lq = Lp - vec3(q, zp); float dq = length(Lq);
      vec3 lit = vTint * vLit * (5.5 / (1. + dq * dq * .55)) + vTint * vLit2 * .8;
      vec3 sil = isScr > .5 ? sc * (1.25 * vLit + .03) : sc * (lit * .55 + amb);
      col = mix(col, sil, smoothstep(.0, -.03, sd));
    }
  }
  // luminária visível (bulbo) na mesa do dono
  if (kind > 9.5){ vec3 bp = vec3(-.5, floorY + 1.25, zp); float tb = (zp - p.z) / rd.z; vec2 qb = (p + rd * tb).xy - bp.xy; col += vTint * vLit * 7. * exp(-dot(qb, qb) * 90.); }

  // cortinas (translúcidas, acendem com a luz de dentro)
  if (!shop && vCurt > 0.){
    float tc = (-.18 - p.z) / rd.z; vec2 qc = (p + rd * tc).xy;
    float open = kind > 5.5 && kind < 6.5 ? 0. : .5 - vCurt * .22;
    float cov = step(W * open, abs(qc.x)) * step(abs(qc.x), W * .5 + .2) * step(abs(qc.y), H * .5 + .2);
    if (kind > 5.5 && kind < 6.5) cov = step(abs(qc.x), W * .5 + .2) * step(abs(qc.y), H * .5 + .2);
    if (cov > 0.){
      float fold = .72 + .28 * sin(qc.x * 38. + h1(sQ) * 6.);
      vec3 cc = mix(vec3(.85, .78, .62), vec3(.75, .45, .35), h1(sQ * 21.));
      vec3 glow = (vTint * (vLit + vLit2 * .7) * 1.9 + vec3(.35, .55, 1.) * tv * .8) * fold;
      col = mix(col, cc * (glow + amb * 1.5), .9);
    }
  }
  // moldura/caixilho pintado (cruz) no plano do vidro
  vec3 frameC = vec3(.80, .78, .72) * (uExtCol * uExt * .6 + .006) + vTint * (vLit + vLit2) * .05;
  if (!shop && kind < 9.5){ float fr = min(abs(p.x) - .04, abs(p.y - H * .12) - .035); if (fr < 0.) col = frameC; }
  if (shop){ float fr = abs(p.x) - .03; if (kind > 8.5 && kind < 9.5) fr = min(abs(p.x - W * .17) - .03, abs(p.y - H * .3) - .025); if (fr < 0. && kind > 7.5) col = frameC * .5; }
  // borda interna (sombra do vão)
  float edge = min(W * .5 - abs(p.x), H * .5 - abs(p.y));
  col *= .55 + .45 * smoothstep(0., .16, edge);

  // vidro: reflexo do ambiente (fresnel) + gotas
  float cosv = clamp(-rd.z, 0., 1.);
  float F = .045 + .955 * pow(1. - cosv, 5.);
  vec3 rl = reflect(normalize(vP - vCam), normalize(vec3(dr.xy * .5, 1.)));
  vec3 rw = vec3(vRot.x * rl.x + vRot.y * rl.z, rl.y, -vRot.y * rl.x + vRot.x * rl.z);
  vec3 refl = envAt(rw) * uEnvInt;
  col += refl * (F + (shop ? .05 : .025));
  if (dr.z > 0.){
    vec3 nn = normalize(vec3(dr.xy * 1.4, 1.)); float sp = pow(max(dot(nn, normalize(vec3(.35, .6, .7))), 0.), 30.);
    col += vec3(1., .85, .65) * sp * dr.z * (1.2 + 2. * (1. - uDay)) + refl * dr.z * .4;
    col *= 1. - dr.z * .15;
  }
  // borda digital (a "borderline") que varre o vidro e deixa a grade do desenho atrás dela
  if (uBorderOn > 0. && kind > 8.5 && kind < 9.5){
    float by = mix(-H * .5, H * .5, uBorder);
    float below = step(p.y, by);
    float g = (step(.965, fract(p.x / .25)) + step(.955, fract(p.y / .25))) * .5;
    col = mix(col, col * .35 + vec3(.9, .86, .78) * g * .05, below * uGrid * uBorderOn);
    col += vec3(1., .78, .55) * exp(-abs(p.y - by) / .012) * 3. * uBorderOn * (1. - uGrid * .7);
  }
  gl_FragColor = vec4(col, 1.);
}`;

export function makeWindows(list, env) {
  const N = list.length, g = new THREE.InstancedBufferGeometry();
  const base = new THREE.PlaneGeometry(1, 1);
  g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv;
  const A = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); g.setAttribute(n, a); return a; };
  const aC = A('aC', 3), aRot = A('aRot', 1), aSize = A('aSize', 3), aSeed = A('aSeed', 1), aLit = A('aLit', 1), aLit2 = A('aLit2', 1), aTint = A('aTint', 3), aKind = A('aKind', 1), aCurt = A('aCurt', 1);
  list.forEach((w, i) => {
    aC.setXYZ(i, w.c.x, w.c.y, w.c.z); aRot.setX(i, w.rot); aSize.setXYZ(i, w.w, w.h, w.d || 3.6); aSeed.setX(i, w.seed);
    aTint.setXYZ(i, w.tint[0], w.tint[1], w.tint[2]); aKind.setX(i, w.kind); aCurt.setX(i, w.curt || 0);
  });
  aLit.setUsage(THREE.DynamicDrawUsage); aLit2.setUsage(THREE.DynamicDrawUsage);
  g.instanceCount = N;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 10, 10), 400);
  const mat = new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag,
    uniforms: {
      uTime: { value: 0 }, uEnv: { value: env }, uEnvInt: { value: .2 }, uExt: { value: .2 }, uExtCol: { value: new THREE.Color(.5, .6, .8) },
      uDrops: { value: 0 }, uBorder: { value: 0 }, uBorderOn: { value: 0 }, uGrid: { value: 0 }, uDay: { value: 0 },
    },
  });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false;
  mesh.userData = { aLit, aLit2, list };
  return mesh;
}
