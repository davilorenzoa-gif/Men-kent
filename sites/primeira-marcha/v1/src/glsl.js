// Biblioteca de luz e ar usada por TODOS os materiais (terreno, mata, pista, carro, céu).
// Um lugar só pra neblina, poste, farol e sol: nada destoa do resto.
export const LIB = /* glsl */`
uniform vec3 uCam,uSun,uSunC,uZen,uHor,uGlow,uLampC,uFar,uFarD,uCarro;
uniform float uAmb,uStar,uHaze,uT,uOnda,uFarI,uSunT,uBrumaLuz;
uniform vec4 uNuv; // topo, maciez, densidade, ondulação
uniform sampler2D tRuido;
vec3 ceu(vec3 d){
  float y=max(d.y,0.);
  vec3 c=mix(uHor,uZen,1.-exp(-y*4.6));
  float az=dot(normalize(d.xz+1e-5),normalize(uSun.xz))*.5+.5;
  c+=uGlow*pow(az,4.)*exp(-y*6.5);
  float ms=max(dot(d,uSun),0.);c+=uSunC*(pow(ms,60.)*.10+pow(ms,900.)*.35)*smoothstep(-.03,.03,uSun.y);
  return c;
}
float sp(float x){return x>18.?x:log(1.+exp(x));}
float onda(vec2 e){
  vec2 t=vec2(uT*.00045,uT*.0002);
  return (texture2D(tRuido,e*.00042+t).r-.5)*1.5+(texture2D(tRuido,e*.0016-t*1.7).r-.5)*.5+(texture2D(tRuido,e*.0062+t*3.).g-.5)*.16;
}
float coluna(vec3 wp,float yt){ // quanta nuvem existe entre a câmera e o ponto
  float L=length(wp-uCam),w=uNuv.y,dy=wp.y-uCam.y;
  float a=sp((yt-uCam.y)/w)*w,b=sp((yt-wp.y)/w)*w;
  return (abs(dy)<.5?L/(1.+exp(-(yt-uCam.y)/w)):L*(a-b)/dy)*uNuv.z;
}
vec3 ar(vec3 c,vec3 wp){
  vec3 v=wp-uCam;float L=length(v);vec3 d=v/L;
  c=mix(c,ceu(vec3(d.x,max(d.y,.015),d.z)),1.-exp(-L*uHaze));
  if(uNuv.z>0.){
    float yt=uNuv.x,fora=smoothstep(10.,90.,uCam.y-yt);
    vec2 e=uCam.y>yt?(uCam+d*min(L,(uCam.y-yt)/max(-d.y,1e-4))).xz:wp.xz;
    float q=exp(-length(e-uCam.xz)*.00012);
    float bate=uCam.y>yt&&d.y<-.0008?1.:exp(-L*.0022);float h=onda(e)*bate,h2=onda(e+normalize(uSun.xz)*90.)*bate;
    float od=coluna(wp,yt+h*uNuv.w*mix(.25,1.,fora));
    float f=1.-exp(-od);
    float rel=clamp(.5+(h-h2)*4.2*q,0.,1.);
    float sol=smoothstep(-.06,.10,uSun.y);
    vec3 som=(uZen*.85+uHor*.30)*uAmb*.72;
    vec3 nc=mix(som*(.72+.5*(h+.5)),som*(.85+.5*(h+.5))+uSunC*(.10+.26*rel)*(.8+.5*(h+.5)),sol*mix(.5,1.,fora));
    nc+=uGlow*.35*pow(dot(normalize(d.xz+1e-5),normalize(uSun.xz))*.5+.5,3.);
    nc+=uLampC*uBrumaLuz;
    nc=mix(ceu(vec3(d.x,.015,d.z)),nc,mix(1.,q,fora));
    c=mix(c,nc,f);
  }
  return c;
}
vec3 lampada(float s,float d){ // postes a cada 34 m; acendem em onda, do pé ao alto
  float x=mod(s+17.,34.)-17.,on=smoothstep(uOnda+16.,uOnda-16.,s);
  return uLampC*on*(exp(-(x*x*.011+d*d*.02))+.10*exp(-d*.055));
}
// luz de sódio quase não tem verde nem azul: a cor da coisa some e vira âmbar
vec3 sodio(vec3 a){return mix(a,vec3(dot(a,vec3(.45,.5,.05)))*vec3(1.15,1.,.8),.72);}
vec3 farol(vec3 wp,vec3 N){
  vec3 v=wp-uFar;float L=length(v);vec3 d=v/L;
  float k=dot(d,uFarD);
  return vec3(1.,.84,.58)*uFarI*(smoothstep(.80,.985,k)*.55+smoothstep(.975,.998,k))*exp(-L*.022)/(1.+L*L*.006)*(.35+.65*max(dot(N,-d),0.));
}
vec3 luz(vec3 alb,vec3 N,vec3 wp,float s,float d,float sv,float ao){
  vec3 h=mix(uHor*.30,mix(uZen,uHor,.45),N.y*.5+.5)*uAmb*ao;
  return alb*(h+uSunC*max(dot(N,uSun),0.)*sv+farol(wp,N))+sodio(alb)*lampada(s,d)*(.4+.6*max(N.y,0.));
}
float solv(float a){float h=tan(a*1.2-.2);return smoothstep(h-.02,h+.05,uSunT)*smoothstep(-.01,.03,uSun.y);}
`;
export const FIM = `
gl_FragColor.rgb=max(mix(vec3(dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722))),gl_FragColor.rgb,1.24),0.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
