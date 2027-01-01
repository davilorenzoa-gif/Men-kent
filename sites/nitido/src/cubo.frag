#version 300 es
precision highp float;
// Gelo por traçado de raio: entra, refrata, reflete por dentro e sai. O que está atrás (o título) chega torto e com arco-íris na borda.
out vec4 O;
uniform float uDpr, uH, uS, uRad, uSplit, uOff, uWave, uFront, uCloud, uEng, uBound, uVert;
uniform vec2 uC;
uniform mat3 uR;
uniform vec3 uB, uTint, uGlow;
uniform vec4 uSlab;              // y, meia altura, ligado, opacidade
uniform vec4 uK0, uK1;           // x, y, largura, altura (px da página) de cada título
uniform sampler2D uT0, uT1, uE, uP;
uniform int uAA;                 // 0 = 1ª passada; 2 a 4 = refaz com mais raios só onde há borda
const float CAM = 7., BACK = 1.9;

float rbox(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float map(vec3 p){
  float d = rbox(p, uB, uRad);
  if (uSplit > 0.) d = mix(d, rbox(abs(p) - uOff, uB * .5, uRad * .62), uSplit);
  if (uSlab.z > 0.) d = min(d, rbox(p - vec3(0., uSlab.x, 0.), vec3(uB.x, uSlab.y, uB.z), min(uRad, uSlab.y * .8)));
  return d;
}
vec3 nrm(vec3 p){
  vec2 e = vec2(.0025, -.0025);
  vec3 n = normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
  vec3 w = sin(p.yzx * 3.1 + 1.3) * cos(p.zxy * 2.3 + .7) + .45 * sin(p.zxy * 7.3 + p.yzx * 2.);   // superfície de gelo molhado nunca é plana
  return normalize(n + w * uWave);
}
float win(vec3 d, vec3 c, vec3 u, vec2 s, float f){
  vec3 r = normalize(cross(u, c)); u = cross(c, r);
  float z = dot(d, c); if (z < .05) return 0.;
  vec2 q = abs(vec2(dot(d, r), dot(d, u)) / z) - s;
  return (1. - smoothstep(-f, f, q.x)) * (1. - smoothstep(-f, f, q.y));
}
vec3 env(vec3 d){                // estúdio: caixas de luz em volta, resto escuro
  vec3 c = uTint * .32 + vec3(.012, .014, .018);
  c += vec3(1., .985, .96) * 1.5 * win(d, normalize(vec3(-.86, .32, .36)), vec3(0, 1, 0), vec2(.3, .95), .16);
  c += vec3(.86, .93, 1.) * 1.05 * win(d, normalize(vec3(.95, .1, -.12)), vec3(0, 1, 0), vec2(.2, 1.1), .12);
  c += vec3(1.) * .95 * win(d, normalize(vec3(.1, 1., .12)), vec3(0, 0, 1), vec2(.75, .28), .14);
  c += vec3(.75, .85, 1.) * .3 * win(d, normalize(vec3(.35, -.95, .2)), vec3(0, 0, 1), vec2(.8, .4), .3);
  c += vec3(.55, .68, .8) * (.17 * d.x * d.x + .1 * max(d.y, 0.) + .05 * max(-d.z, 0.));
  c += vec3(.9, .95, 1.) * .34 * win(d, normalize(vec3(.3, .25, 1.)), vec3(0, 1, 0), vec2(.5, .35), .2);
  return c;
}
float txt(sampler2D t, vec4 k, vec2 p, float w){
  if (k.z < 1.) return 0.;
  vec2 u = (p - k.xy) / k.zw;
  if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return 0.;
  return textureLod(t, u, max(.35, log2(max(w, .01) * float(textureSize(t, 0).x) / k.z))).r;
}
vec2 plane(vec3 p, vec3 d){ vec3 q = p + d * ((-BACK - p.z) / min(d.z, -.04)); return q.xy; }
vec3 back(vec3 d, vec2 q){ vec3 c = env(d); return mix(c, c * .35 + uTint + uGlow * exp(-dot(q, q) * .16), smoothstep(-.04, -.22, d.z)); }
float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float milk(vec3 p){              // ar preso: fica só abaixo da frente de gelo
  float y = 1. - smoothstep(uFront - .3, uFront + .12, p.y);
  if (y <= 0.) return 0.;
  float n = noise(p * 3.) * .6 + noise(p * vec3(13., 5., 13.)) * .4;
  vec3 e = max(abs(p) / vec3(uB.x, 1.3, uB.z) - .55, 0.);
  return y * smoothstep(.25, .8, n + .2) * (1. - smoothstep(.1, .5, length(e.xz)));
}
vec4 mark;                       // o que há dentro do gelo (nome, ar): cor e quanto cobre
void inside(vec3 a, vec3 b, float j, bool eng){
  float len = length(b - a);
  if (uCloud > 0.){
    float s = 0.;
    for (int i = 0; i < 7; i++) s += milk(mix(a, b, (float(i) + j) / 7.));
    float k = 1. - exp(-s * len / 7. * 3.4 * uCloud);
    mark = vec4(mix(mark.rgb, vec3(.8, .85, .9) * (.62 + .3 * clamp(a.y * .4 + .5, 0., 1.)), k * (1. - mark.a)), mark.a + k * (1. - mark.a));
  }
  if (eng && uEng > 0. && a.z * b.z < 0.){
    vec2 q = mix(a, b, a.z / (a.z - b.z)).xy;
    if (uVert > .5) q = vec2(q.y, -q.x) * .74;
    vec2 u = vec2(q.x, -q.y * 2.) / 1.9 + .5;
    if (u.x > 0. && u.y > 0. && u.x < 1. && u.y < 1.){
      float l = max(0., log2(539. / (uS * uDpr))), t = textureLod(uE, u, l).r, e = t - textureLod(uE, u + vec2(.006, .014), l).r;
      float k = t * uEng * .93 * (1. - mark.a);
      mark = vec4(mark.rgb + vec3(.86, .93, 1.) * (1.16 + .4 * e) * k, mark.a + k);
    }
  }
}
// segue um raio dentro do gelo até sair; devolve ponto, direção e quanto andou
void path(vec3 p, vec3 n, vec3 rd, float ior, bool rec, float j, out vec3 op, out vec3 od, out float len){
  vec3 d = refract(rd, n, 1. / ior); p -= n * .006; len = 0.;
  for (int b = 0; b < 4; b++){
    float t = 0.;
    for (int i = 0; i < 40; i++){ float h = -map(p + d * t); t += h; if (h < .0008 || t > 6.) break; }
    vec3 q = p + d * t;
    if (rec && b < 2) inside(p, q, j, b == 0);
    len += t;
    n = -nrm(q);
    vec3 o = refract(d, n, ior);
    if (dot(o, o) > .5){ op = q; od = o; return; }
    d = reflect(d, n); p = q + n * .006;
  }
  op = p; od = d; len += 3.;
}
vec4 gelo(vec2 fc){
  vec2 px = vec2(fc.x, uH - fc.y) / uDpr;
  vec2 v = (px - uC) / uS * vec2(1., -1.);
  if (dot(v, v) > uBound * uBound) return vec4(0.);
  vec3 wo = vec3(0., 0., CAM), wd = normalize(vec3(v, -CAM));
  vec3 ro = wo * uR, rd = wd * uR;                         // mundo → gelo (transposta)
  float t = CAM - uBound - .4, near = 1e3, pxw = 1. / (uS * uDpr); bool hit = false; float tn = t;
  for (int i = 0; i < 90; i++){
    float h = map(ro + rd * t);
    if (h < near) { near = h; tn = t; }
    if (h < .0012) { hit = true; break; }
    t += h; if (t > CAM + uBound + .5) break;
  }
  float a = hit ? 1. : 1. - smoothstep(0., pxw * 1.2, near);
  if (a <= 0.) return vec4(0.);
  vec3 p = ro + rd * (hit ? t : tn), n = nrm(p);
  float cs = clamp(-dot(rd, n), 0., 1.), fr = .02 + .98 * pow(1. - cs, 5.);
  vec3 refl = env(uR * reflect(rd, n));
  mark = vec4(0.);
  float j = fract(52.9829189 * fract(dot(fc, vec2(.06711056, .00583715))));
  vec3 pr, dr, pb, db; float l1, l2;
  path(p, n, rd, 1.298, true, j, pr, dr, l1);
  path(p, n, rd, 1.342, false, j, pb, db, l2);
  pr = uR * pr; dr = uR * dr; pb = uR * pb; db = uR * db;
  if (dot(dr, db) < .93 || distance(pr, pb) > .5) { pb = pr; db = dr; }     // saíram por faces diferentes: uma cor só
  vec3 dg = normalize(dr + db);
  vec2 qr = plane(pr, dr), qb = plane(pb, db), qg = (qr + qb) * .5;
  vec3 c = vec3(back(dr, qr).r, back(dg, qg).g, back(db, qb).b);
  float k = smoothstep(-.04, -.22, max(dr.z, db.z));
  if (k > 0.){                                              // espectro contínuo: cada amostra cobre a distância até a próxima, sem degrau
    vec2 m = vec2(1., -1.) * CAM / (CAM + BACK) * uS, sr = uC + m * qr, sb = uC + m * qb;
    float sep = length(sb - sr), N = clamp(ceil(sep / 3.), 4., 26.);   // quanto mais aberto o arco-íris, mais amostras
    float w = max(sep / N * .95, .9 / uDpr);
    vec3 T = vec3(0.), W = vec3(0.);
    for (int i = 0; i < 26; i++){
      if (float(i) >= N) break;
      float f = (float(i) + .5) / N;
      vec3 g = vec3(f - .06, f - .5, f - .94); g = exp(-g * g * vec3(9., 11., 9.));
      vec2 q = mix(sr, sb, f);
      T += g * max(txt(uT0, uK0, q, w), txt(uT1, uK1, q, w)); W += g;
    }
    c += .96 * k * T / W;
  }
  c *= exp(-min(l1, 5.) * vec3(.075, .03, .018));
  c = mix(c, mark.rgb, mark.a);
  c = mix(c, refl, fr) + refl * .07;
  if (uSlab.z > 0. && p.y < uSlab.x + uSlab.y + .01) a *= uSlab.w;
  c = min(c / (1. + .12 * c), 1.);
  return vec4(c * a, a);
}
void main(){
  if (uAA == 0) { O = gelo(gl_FragCoord.xy); return; }
  ivec2 i = ivec2(gl_FragCoord.xy), lim = textureSize(uP, 0) - 1;
  vec4 m = texelFetch(uP, i, 0), lo = m, hi = m;
  for (int k = 0; k < 8; k++){
    ivec2 o = k < 4 ? ivec2(k < 2 ? k * 2 - 1 : 0, k < 2 ? 0 : k * 2 - 5) : ivec2((k & 1) * 2 - 1, (k & 2) - 1);
    vec4 q = texelFetch(uP, clamp(i + o, ivec2(0), lim), 0); lo = min(lo, q); hi = max(hi, q);
  }
  vec4 e = hi - lo;
  if (max(max(e.r, e.g), max(e.b, e.a)) > .07){            // borda: mais raios dentro do mesmo pixel
    vec2 f = gl_FragCoord.xy; float n = float(uAA);
    m = gelo(f + vec2(-.125, -.375)) + gelo(f + vec2(.375, -.125));
    if (uAA > 2) m += gelo(f + vec2(-.375, .125)) + gelo(f + vec2(.125, .375));
    m /= uAA > 2 ? 4. : 2.;
  }
  m.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255. * m.a;
  O = m;
}
