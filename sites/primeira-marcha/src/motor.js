// A serra é foto de verdade. Este arquivo dá profundidade às fotos, liga os postes,
// põe o Fusca renderizado na pista e atravessa a nuvem de uma foto pra outra.
const FRAG = `#version 300 es
precision highp float; in vec2 s; out vec4 o;
uniform sampler2D A,Da,B,Db,T,N,C1,C2;
uniform vec4 jA,jB,pA,pB; uniform vec4 car; uniform vec3 carp; // carp: profundidade, qual cena (0 A, 1 B, -1 nenhuma), troca de cor
uniform float q,onda,tm,noA,noB,nvA,nvB,ar; uniform vec3 tin,cA,cB,c0,c1;
float h(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,v=0.;for(int i=0;i<5;i++){v+=a*r(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
vec2 mv(vec2 u,float d,vec4 p){return vec2(.5,.45)+(u+p.xy*(d-.3)-vec2(.5,.45))*(1.-p.z*d);}
vec2 alto(vec2 u){if(u.y<0.)u.y=-u.y*.22;return u;}
vec3 cena(sampler2D F,sampler2D D,vec4 j,vec4 p,float noite,float nev,vec3 cn,float meu,out float d){
  vec2 u=j.xy+s*j.zw,v=u;d=texture(D,alto(v)).r;for(int i=0;i<4;i++){v=mv(u,d,p);d=mix(d,texture(D,alto(v)).r,.75);}
  vec2 w=alto(v);vec3 c=texture(F,w).rgb;
  if(noite>.5){float t=texture(T,w).r*1.3;float k=smoothstep(t,t+.10,onda*1.42);vec3 ap=texture(N,w).rgb;float f=k*(1.-k)*1.6;c=mix(ap,c*(1.+f),k);}
  vec2 m=vec2(u.x*ar,u.y);float n=0.;
  if(nev>0.){n=fb(m*2.3+vec2(tm*.021,tm*.006));float n2=fb(m*4.1+n*1.4+vec2(tm*.035,-tm*.01));n=smoothstep(.34,.86,n*.55+n2*.5);c=mix(c,cn,nev*n*(1.-d)*(1.-d));}
  if(carp.y==meu){vec2 l=(mv(u,carp.x,p)-car.xy)/car.zw;if(l.x>0.&&l.y>0.&&l.x<1.&&l.y<1.){vec4 k=texture(C1,l);if(tin.r>=0.){float e=min(k.g,k.b),m=smoothstep(.04,.24,(k.r-max(k.g,k.b))/max(k.r,.02));k.rgb=mix(k.rgb,min(tin*(k.r-e*.55)/.76+e*.62,vec3(k.a)),m);}if(carp.z>0.){float b=l.x+(r(l*vec2(9,7))-.5)*.16;k=mix(k,texture(C2,l),smoothstep(0.,.10,carp.z*1.35-.1-b));}
    c=c*(1.-k.a)+k.rgb;if(nev>0.)c=mix(c,cn,nev*n*.13*k.a);}}
  return c;}
void main(){float dA,dB;vec3 a=cena(A,Da,jA,pA,noA,nvA,cA,0.,dA);
  if(q>0.){vec2 m=(s-.5)*vec2(ar,1.)*(1.25-q*.6)*2.1;float n=fb(m+vec2(tm*.03,q*.7));n=fb(m*1.3+n*1.7+vec2(q*1.1,0.));float e=clamp((n-.2)*1.9,0.,1.);
    vec3 nu=mix(c0,c1,smoothstep(.25,.75,q))*(.82+.30*fb(m*1.9+n*2.+4.)+.06*e);
    float k=clamp(q*2.,0.,1.);a=mix(a,nu,smoothstep(0.,.5,k*1.5-(dA*.55+e*.45)));
    if(q>.5){vec3 b=cena(B,Db,jB,pB,noB,nvB,cB,1.,dB);k=clamp(q*2.-1.,0.,1.);a=mix(a,b,smoothstep(0.,.5,k*1.5-((1.-dB)*.5+e*.5)));}}
  a+=(h(gl_FragCoord.xy+fract(tm))-.5)*.012;o=vec4(a,1);}`;
const VERT = `#version 300 es
out vec2 s;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);s=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`;

window.MOTOR = tela => {
  const g = tela.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) throw Error('sem WebGL2');
  const sh = (t, c) => { const x = g.createShader(t); g.shaderSource(x, c); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); return x; };
  const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VERT)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
  g.useProgram(p); g.bindVertexArray(g.createVertexArray());
  const U = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i); U[a.name] = [g.getUniformLocation(p, a.name), a.type]; }
  ['A', 'Da', 'B', 'Db', 'T', 'N', 'C1', 'C2'].forEach((n, i) => g.uniform1i(U[n][0], i));
  const poe = (n, ...v) => { if (U[n]) g['uniform' + v.length + 'f'](U[n][0], ...v); };
  const textura = (im, mip) => { const t = g.createTexture(); muda(t, im, mip); return t; };
  const muda = (t, im, mip) => { g.activeTexture(g.TEXTURE8); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
    if (mip) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); };
  const vazio = textura(new ImageData(1, 1)); const liga = (i, t) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t || vazio); };
  return { g, poe, textura, muda, liga, desenha() { g.viewport(0, 0, tela.width, tela.height); g.drawArrays(g.TRIANGLES, 0, 3); } };
};
