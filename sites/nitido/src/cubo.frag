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
uniform sampler2D uT0, uT1, uE;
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
float txt(sampler2D t, vec4 k, vec2 p){
  if (k.z < 1.) return 0.;
  vec2 u = (p - k.xy) / k.zw;
  if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return 0.;
  return textureLod(t, u, 1.2).r;
}
vec3 behind(vec3 p, vec3 d){     // p e d no mundo
  vec3 c = env(d);
  if (d.z < -.04){
    vec3 q = p + d * ((-BACK - p.z) / d.z);
    vec2 s = uC + vec2(1., -1.) * q.xy * CAM / (CAM + BACK) * uS;
    float k = smoothstep(-.04, -.22, d.z);
    c = mix(c, c * .35 + uTint + uGlow * exp(-dot(q.xy, q.xy) * .16), k);
    c += .96 * k * max(txt(uT0, uK0, s), txt(uT1, uK1, s));
  }
  return c;
}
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
      float t = texture(uE, u).r, e = t - texture(uE, u + vec2(.006, .014)).r;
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
    for (int i = 0; i < 26; i++){ float h = -map(p + d * t); t += h; if (h < .0016 || t > 6.) break; }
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
void main(){
  vec2 px = vec2(gl_FragCoord.x, uH - gl_FragCoord.y) / uDpr;
  vec2 v = (px - uC) / uS * vec2(1., -1.);
  if (dot(v, v) > uBound * uBound) { O = vec4(0.); return; }
  vec3 wo = vec3(0., 0., CAM), wd = normalize(vec3(v, -CAM));
  vec3 ro = wo * uR, rd = wd * uR;                         // mundo → gelo (transposta)
  float t = CAM - uBound - .4, near = 1e3, pxw = 1. / (uS * uDpr); bool hit = false; float tn = t;
  for (int i = 0; i < 90; i++){
    float h = map(ro + rd * t);
    if (h < near) { near = h; tn = t; }
    if (h < .0016) { hit = true; break; }
    t += h; if (t > CAM + uBound + .5) break;
  }
  float a = hit ? 1. : 1. - smoothstep(0., pxw * 1.4, near);
  if (a <= 0.) { O = vec4(0.); return; }
  vec3 p = ro + rd * (hit ? t : tn), n = nrm(p);
  float cs = clamp(-dot(rd, n), 0., 1.), fr = .02 + .98 * pow(1. - cs, 5.);
  vec3 refl = env(uR * reflect(rd, n));
  mark = vec4(0.);
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  vec3 pr, dr, pb, db; float l1, l2;
  path(p, n, rd, 1.298, true, j, pr, dr, l1);
  path(p, n, rd, 1.342, false, j, pb, db, l2);
  pr = uR * pr; dr = uR * dr; pb = uR * pb; db = uR * db;
  vec3 c = vec3(0.), ws = vec3(0.);
  bool same = dot(dr, db) > .93 && distance(pr, pb) < .5;
  for (int i = 0; i < 7; i++){                              // espectro contínuo entre o vermelho e o azul
    float k = (float(i) + .25 + .5 * j) / 7.;
    vec3 w = max(1. - abs(vec3(k - .08, k - .5, k - .92)) * vec3(2.2, 2.6, 2.2), 0.);
    float m = same ? k : 0.;
    c += w * behind(mix(pr, pb, m), normalize(mix(dr, db, m))); ws += w;
  }
  c /= ws;
  c *= exp(-min(l1, 5.) * vec3(.075, .03, .018));
  c = mix(c, mark.rgb, mark.a);
  c = mix(c, refl, fr) + refl * .07;
  if (uSlab.z > 0. && p.y < uSlab.x + uSlab.y + .01) a *= uSlab.w;
  c = c / (1. + .12 * c);
  c += (j - .5) / 255.;
  O = vec4(c * a, a);
}
