export const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
export const COMUM = `precision highp float;varying vec2 v;uniform vec2 uRes;uniform float uT;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=0.,b=.5;for(int i=0;i<4;i++){a+=b*no(p);p=mat2(1.6,1.2,-1.2,1.6)*p;b*=.5;}return a;}`;
// Quando cada ponto do plano velho se desfaz (0 a ~0,6 do caminho). A máscara e as partículas usam a mesma conta, senão abre buraco.
const SOME = `float some(vec2 q){return clamp((q.x/W0+.5)*.42+(.5-q.y/uRes.y)*.16+.42*fb(q/W0*6.+3.),0.,1.)*.62;}`;
// Um passe = um instante dentro do obturador. O borrão de movimento é a soma de vários instantes.
export const CENA = `${COMUM}
uniform sampler2D uA,uB,uX;uniform vec4 uVA,uVB;uniform vec2 uTA,uTB,uOlho,uOlhoB,uPan,uEst;uniform float uZoom,uRot,uTurb,uLiq,uRisco,uLinha,uLinhaEixo,uFatia,uLente,uRGB,uFan,uMis,uTipo,uHq,uSem,uTemB,uTexto;
vec2 esp(vec2 u){return 1.-abs(mod(u,2.)-1.);}
vec2 base(vec2 q,vec4 V,vec2 T){return (V.xy+q/V.z)/T;}      // tela (px, centro) -> foto (0-1); borda espelhada
float W0=1080.;
${SOME}
vec3 gibi(vec2 q,vec4 V,vec2 T,sampler2D t){
  vec2 d=vec2(W0*.002,0.);vec3 c=texture2D(t,esp(base(q,V,T))).rgb;float l=dot(c,vec3(.25,.65,.1));
  float gx=dot(texture2D(t,esp(base(q+d.xy,V,T))).rgb-texture2D(t,esp(base(q-d.xy,V,T))).rgb,vec3(.4)),gy=dot(texture2D(t,esp(base(q+d.yx,V,T))).rgb-texture2D(t,esp(base(q-d.yx,V,T))).rgb,vec3(.4));
  float tr=1.-smoothstep(.10,.20,length(vec2(gx,gy)));vec3 k=c/max(l,.04);k=mix(vec3(1.),k,1.5);
  float n=l<.10?.03:l<.22?.24:l<.42?.50:l<.66?.74:.95;vec2 r=mat2(.8,-.6,.6,.8)*q/(W0*.0085);float pt=length(fract(r)-.5);
  float me=smoothstep(.07,.0,abs(l-.20));n=mix(n,n*(.45+.55*smoothstep(.22,.34,pt)),l>.10&&l<.42?1.:0.);
  vec3 o=clamp(k*n,0.,1.);o=mix(o,vec3(1.,.95,.84)*n,.18);return o*mix(1.,tr,.9);}
void main(){
  vec2 q=(vec2(v.x,1.-v.y)-.5)*uRes,q0=q;float W=uRes.x;W0=W;
  if(abs(uLinha)>.001){float E=uLinhaEixo>.5?uRes.y:W,c=uLinhaEixo>.5?q.y:q.x,k=abs(uLinha),L=uLinha>0.?(.5-k)*E:(k-.5)*E;
    if(uLinha>0.?c>L:c<L)c=L+(c-L)*.025;if(uLinhaEixo>.5)q.y=c;else q.x=c;}
  q*=1.+uLente*dot(q,q)/(W*W);
  if(uFatia>0.001){float a=floor(q.y/(W*.035)+h1(uSem)*9.),b=floor(q.y/(W*.13)+h1(uSem+3.)*7.);
    q.x+=(h1(a+uSem*7.)-.5)*step(.62,h1(a*1.7+uSem))*uFatia*W*.35+(h1(b+uSem*5.)-.5)*step(.5,h1(b+uSem*2.))*uFatia*W*.30;}
  if(uRisco>0.001){float c=no(vec2(q.x*.055,3.))*.6+no(vec2(q.x*.3,9.))*.4;q.y=q.y*(1.-.72*min(uRisco,1.1))+(c-.5)*uRisco*W*.62;}
  if(uTurb>0.001){vec2 z=q/W*4.2;q+=(vec2(fb(z+vec2(0.,uT*.6)),fb(z+vec2(7.3,uT*.5)))-.47)*uTurb*W*.55;}
  if(uLiq>0.001){vec2 z=q/W*2.6;vec2 a=vec2(no(z+uT*.8),no(z+5.2-uT*.7));vec2 b=vec2(no(z*1.3+a*2.4),no(z*1.3+a*2.4+4.1));q+=(b-.5)*uLiq*W*.42;}
  float C=cos(uRot),S=sin(uRot);vec2 g=q-uOlho-uPan;g=mat2(C,-S,S,C)*g;g/=uZoom*uEst;q=uOlho+g;
  vec2 dir=q0/W;vec2 ca=dir*uRGB*2.;vec3 c;
  if(uRGB>.05){c.r=texture2D(uA,esp(base(q+ca+vec2(uRGB,0.),uVA,uTA))).r;c.g=texture2D(uA,esp(base(q,uVA,uTA))).g;c.b=texture2D(uA,esp(base(q-ca-vec2(uRGB,0.),uVA,uTA))).b;}
  else c=texture2D(uA,esp(base(q,uVA,uTA))).rgb;
  if(uFan>.5){vec3 e=texture2D(uA,esp(base(uOlho+(q-uOlho)*(1.-uFan/W)+vec2(uFan,0.),uVA,uTA))).rgb,f=texture2D(uA,esp(base(uOlho+(q-uOlho)*(1.-2.*uFan/W)-vec2(uFan,0.),uVA,uTA))).rgb;float k=min(1.,uFan/22.);c=mix(c,max(c,max(e,f)*.72),.75*k);}
  if(uHq>.001)c=mix(c,gibi(q,uVA,uTA,uA),uHq);
  if(uMis>.001&&uTemB>.5){vec2 qb=q0;vec3 o=texture2D(uB,esp(base(qb,uVB,uTB))).rgb;float m=0.;float l=dot(o,vec3(.3,.6,.1));
    if(uTipo<1.5){m=smoothstep(-.12,.12,l*.75+.12-(1.-uMis)*1.1);}                              // o escuro some primeiro, a luz fica por ultimo
    else if(uTipo<2.5){float d=length((q0-uOlhoB)/W)+.22*(fb(q0/W*5.)-.5);float R=(1.-uMis)*1.35;m=smoothstep(R-.02,R+.02,d);c+=vec3(1.,.5,.15)*1.6*smoothstep(.05,.0,abs(d-R))*uMis;}
    else if(uTipo<3.5){float d=(q0.x*.94+q0.y*.34)/W;float i=floor((d+.8)*3.1);float f=fract((d+.8)*3.1);float a=clamp((1.-uMis)*2.2-h1(i+4.)*1.1,0.,1.);float y=mod(i,2.)<.5?v.y:1.-v.y;m=step(a*1.02,y);
      if(uHq>.001)o=mix(o,gibi(qb,uVB,uTB,uB),uHq);float b=step(f,.018)*step(.02,uMis);c=mix(c,vec3(.97,.94,.86),b);o=mix(o,vec3(.97,.94,.86),b);}
    else if(uTipo<4.5)m=uMis;
    else if(uTipo<5.5){float a=1.-uMis,d=length(q0-uOlhoB),R=a*a*1.25*length(uRes);qb=uOlhoB+(q0-uOlhoB)/(1.+2.2*a*a);o=texture2D(uB,esp(base(qb,uVB,uTB))).rgb;m=smoothstep(R-W*.0015,R+W*.0015,d);c*=mix(.35,1.,smoothstep(0.,W*.07,R-d));}
    else if(uTipo<6.5){float a=1.-uMis,x=q0.x+q0.y*.22,L=mix(.5*W+.11*uRes.y,-.5*W-.11*uRes.y,a);o=texture2D(uB,esp(base(q0+vec2(.45*a*W,0.),uVB,uTB))).rgb;m=step(x,L);c*=mix(.45,1.,smoothstep(0.,W*.06,x-L));}
    else m=smoothstep(-.004,.004,some(q0)-(1.-uMis));
    c=mix(c,o,m);}
  if(uTexto>.5){vec2 u=q/uRes+.5;vec4 x=texture2D(uX,u);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)c=c*(1.-x.a)+x.rgb;}
  gl_FragColor=vec4(c,1.);}`;
// Partículas: cada ponto nasce no lugar dele no plano velho, com a cor dele, e sai voando quando a frente passa.
export const PONTO_V = `precision highp float;attribute vec2 p;uniform vec2 uRes,uTB;uniform vec4 uVB;uniform sampler2D uB;uniform float uMis,uCel;varying vec4 vC;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=0.,b=.5;for(int i=0;i<4;i++){a+=b*no(p);p=mat2(1.6,1.2,-1.2,1.6)*p;b*=.5;}return a;}
float W0;
${SOME}
void main(){W0=uRes.x;vec2 q=(p-.5)*uRes;float r=h2(p*917.),s=h2(p*331.+7.),a=(1.-uMis)-some(q),v=clamp(a/(.20+.22*r),0.,1.);
  vec2 u=(uVB.xy+q/uVB.z)/uTB;u=1.-abs(mod(u,2.)-1.);vec3 c=texture2D(uB,u).rgb;
  float e=v*v*(1.6-.6*v);vec2 g=vec2(no(q/W0*5.+vec2(v*1.6,0.)),no(q/W0*5.+vec2(4.,v*1.6)))-.5;
  q+=vec2(.30+.34*r,-.16-.24*s)*e*W0+g*e*W0*.55;
  vC=vec4(c*(1.+1.1*v*(1.-v)*4.*step(.75,s)),(1.-v*v)*step(0.,a));gl_PointSize=uCel*(1.45-.95*v)*(1.+1.2*step(.96,r)*v);
  gl_Position=a<0.||v>=1.?vec4(9.):vec4(q.x/uRes.x*2.,-q.y/uRes.y*2.,0.,1.);}`;
export const PONTO_F = `precision highp float;varying vec4 vC;void main(){float d=length(gl_PointCoord-.5);float a=vC.a*(1.-smoothstep(.38,.5,d));gl_FragColor=vec4(vC.rgb*a,a);}`;
export const BORRAO = `precision highp float;varying vec2 v;uniform sampler2D uA;uniform vec2 uD;uniform float uCorte;
void main(){vec3 s=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float f=float(i);float k=exp(-f*f/14.);vec3 c=texture2D(uA,v+uD*f).rgb;if(uCorte>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uCorte,uCorte+.32,l);c*=c;}s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`;
export const FINAL = `${COMUM}
uniform sampler2D uA,uG1,uG2;uniform vec2 uOlho;uniform vec3 uCor;uniform float uExp,uFlash,uRaio,uLeak,uPb,uSel,uScan,uSir,uPain,uCon,uSat,uVin,uGrao,uAb,uBri,uNit,uEstrela,uHq,uSem;
vec3 pega(vec2 u){vec2 d=(u-.5);float r=dot(d,d);vec2 o=d*r*uAb*4./uRes.x*2.;return vec3(texture2D(uA,u+o).r,texture2D(uA,u).g,texture2D(uA,u-o).b);}
void main(){
  vec2 t=1./uRes;vec3 c=pega(v);
  vec3 vi=(texture2D(uA,v+vec2(t.x,0.)*1.4).rgb+texture2D(uA,v-vec2(t.x,0.)*1.4).rgb+texture2D(uA,v+vec2(0.,t.y)*1.4).rgb+texture2D(uA,v-vec2(0.,t.y)*1.4).rgb)*.25;
  c+=clamp(c-vi,-.09,.09)*uNit*2.2;c=max(c,0.);
  float l=dot(c,vec3(.27,.63,.10));
  // cor seletiva: a pele perde a cor, o resto fica
  float ma=max(c.r,max(c.g,c.b)),mi=min(c.r,min(c.g,c.b));float pele=smoothstep(.02,.12,c.r-c.b)*smoothstep(-.02,.05,c.r-c.g)*(1.-smoothstep(.55,.85,(ma-mi)/max(ma,.02)))*smoothstep(.10,.25,l);
  c=mix(c,vec3(l)*vec3(.96,1.,1.05)*1.08,clamp(max(uPb,uSel*pele),0.,1.));
  l=dot(c,vec3(.27,.63,.10));c=max(mix(vec3(l),c,uSat),0.);
  c*=uExp;
  vec3 g1=texture2D(uG1,v).rgb,g2=texture2D(uG2,v).rgb;
  c+=(g1*.55+g2*.85)*uBri*(1.+.7*(uExp-1.))*(1.-.85*uHq);
  vec2 q=vec2(v.x,1.-v.y);vec2 px=(q-.5)*uRes;
  if(uRaio>.002){vec3 s=vec3(0.);vec2 o=vec2(uOlho.x/uRes.x+.5,.5-uOlho.y/uRes.y);for(int i=0;i<20;i++){float f=(float(i)+h2(gl_FragCoord.xy))/20.;s+=texture2D(uG1,mix(v,o,f*.75)).rgb*(1.-f*.6);}c+=s/20.*uRaio*3.2*vec3(1.,.86,.66);}
  if(uLeak>.002){float a=fb(q*vec2(1.3,.9)+vec2(uT*.55,3.));float b=smoothstep(.95,.0,abs(q.x+.35*q.y-.65+.5*(a-.5)-(.5-uLeak)*.5));vec3 k=mix(vec3(1.,.20,.04),vec3(1.,.72,.30),b);c=1.-(1.-min(c,1.))*(1.-min(k*b*uLeak*1.15,1.));}
  if(uSir>.002){float w=.5+.5*sin(uT*8.8);float a=smoothstep(1.,.0,q.x+.1*q.y),b=smoothstep(.0,1.,q.x+.1*q.y);c+=(vec3(1.,.05,.03)*a*a*w+vec3(.05,.18,1.)*b*b*(1.-w))*uSir*(.10+.9*dot(c,vec3(.33)));}
  if(uEstrela>.002){vec2 d=(px-uOlho)/uRes.x;float rr=length(d);float s=.0009/(abs(d.x)+.0011)*exp(-abs(d.y)*0.)*0.;s=exp(-abs(d.y)*230.)*exp(-abs(d.x)*11.)+exp(-abs(d.x)*300.)*exp(-abs(d.y)*22.);vec2 e=mat2(.707,-.707,.707,.707)*d;s+=.45*(exp(-abs(e.y)*330.)*exp(-abs(e.x)*38.)+exp(-abs(e.x)*330.)*exp(-abs(e.y)*38.));c+=(s*1.3+exp(-rr*70.)*.9)*uEstrela*mix(uCor,vec3(1.),.35+.5*exp(-rr*160.));}
  // curva: preto fundo, realce que dobra em vez de estourar
  vec3 x=clamp(c,0.,4.);vec3 k=min(x,1.);k=mix(k,k*k*(3.-2.*k),uCon);x=mix(k,vec3(1.),smoothstep(1.,2.4,x)*.9);
  x=mix(x,c,uHq*.8);x=mix(x,x*vec3(.93,.99,1.07),(1.-smoothstep(0.,.45,l))*.8);
  float vg=length((q-.5)*vec2(1.,min(1.,uRes.y/uRes.x*.8)))*1.25;x*=1.-uVin*smoothstep(.35,1.05,vg)*(1.-uHq);
  if(uPain>.001){float lado=uPain<.5?step(q.x,uPain*1.9):step(uPain-.5,q.x*.6);x=mix(x,vec3(1.),clamp(lado,0.,1.));}
  if(uScan>.002)x*=1.-uScan*.22*step(.5,fract(q.y*uRes.y/4.));
  x=mix(x,vec3(1.,.985,.96),clamp(uFlash,0.,1.));
  float lu=dot(x,vec3(.33));x+=(no(gl_FragCoord.xy*.85+uSem*vec2(17.,31.))-.5+(h2(gl_FragCoord.xy+uSem*13.)-.5)*.6)*uGrao*(1.15-lu);
  gl_FragColor=vec4(clamp(x,0.,1.),1.);}`;
