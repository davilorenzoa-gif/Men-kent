// Paleta de câmera térmica (ironbow) e a mistura foto x calor, comum a todos os materiais.
export const COMUM = /* glsl */`
precision highp float;
uniform vec2 uRes; uniform vec2 uCen; uniform sampler2D uCal; uniform float uTermo, uTempo, uD;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
vec3 ferro(float t){t=clamp(t,0.,1.);
  vec3 a=vec3(.035,.012,.085),b=vec3(.17,.035,.37),c=vec3(.56,.06,.47),d=vec3(.91,.27,.20),e=vec3(1.,.66,.10),f=vec3(1.,.965,.84);
  return t<.2?mix(a,b,t*5.):t<.42?mix(b,c,(t-.2)/.22):t<.62?mix(c,d,(t-.42)/.2):t<.82?mix(d,e,(t-.62)/.2):mix(e,f,(t-.82)/.18);}
vec4 saida(vec3 foto,float T){
  vec2 q=gl_FragCoord.xy/uRes; float c=texture2D(uCal,q).r;
  float r=length((gl_FragCoord.xy-uCen)/uRes.y), R=uTermo*1.7;
  float v=uTermo>=1.?1.:uTermo<=0.?0.:smoothstep(R+.02,R-.10,r);
  float m=max(v,smoothstep(.10,.34,c));
  T+=c*.34*v+(h21(gl_FragCoord.xy+fract(uTempo)*61.)-.5)*.022;
  vec3 o=mix(foto,ferro(T),m);
  float borda=(1.-abs(m*2.-1.)); o+=borda*borda*vec3(.5,.22,.03);
  return vec4(o,1.);}
`;
export const VERT = /* glsl */`
varying vec3 vL,vN,vW,vNL; varying vec2 vUv;
void main(){vUv=uv;vL=position;vNL=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
