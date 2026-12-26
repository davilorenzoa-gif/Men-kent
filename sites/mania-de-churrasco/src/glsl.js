// Ruídos e rampas usados por todos os materiais.
export const RUIDO = /* glsl */`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
vec2 cel(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
 vec3 g=vec3(x,y,z),o=vec3(h31(i+g),h31(i+g+31.7),h31(i+g+67.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
`;
export const FOGO = /* glsl */`
vec3 rampaFogo(float l){vec3 c=mix(vec3(0.),vec3(.40,.014,.001),smoothstep(.02,.24,l));c=mix(c,vec3(1.02,.085,.004),smoothstep(.18,.46,l));c=mix(c,vec3(1.65,.27,.012),smoothstep(.42,.72,l));c=mix(c,vec3(2.1,.72,.075),smoothstep(.68,.92,l));return mix(c,vec3(2.7,1.5,.36),smoothstep(.90,1.05,l));}
float quadro(sampler2D t,vec2 uv,float f,vec2 g){f=mod(f,g.x*g.y);vec2 c=vec2(mod(f,g.x),floor(f/g.x));uv=clamp(uv,.006,.994);return texture2D(t,vec2((c.x+uv.x)/g.x,1.-(c.y+1.-uv.y)/g.y)).r;}
float filme(sampler2D t,vec2 uv,float f,vec2 g){float i=floor(f);return mix(quadro(t,uv,i,g),quadro(t,uv,i+1.,g),f-i);}
`;
// relevo por altura (derivada de tela), igual ao bumpMap do three
export const RELEVO = /* glsl */`
vec3 relevo(vec3 N,float h){vec3 a=dFdx(vViewPosition),b=dFdy(vViewPosition);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);
 vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N+g);}
`;
