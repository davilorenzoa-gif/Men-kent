/* RÉSTIA · motor (WebGL2 puro, sem biblioteca). Quatro cenas num canvas só:
   sala (luz do vitral em tempo real), bancada (o vitral sendo montado), vidros (5 texturas na frente de uma foto), letras (rodapé).
   A luz da sala é física: cada ponto olha pro sol, vê em que pedaço do vitral bateu e pega a cor de lá. */
(() => {
let SAL = window.SALA; const DES = window.DESENHOS, W = 170, H = 230;
const JW = .85, Z0 = .5, Z1 = 2.8, YG = .2, X = 2.6, Y = 4.6, ALT = 3.3;  // medidas da sala (m), iguais às do Blender
const PAL = {                      // papéis: céu claro, céu, flor, miolo/vermelho, folha, moldura, galho, flor 2
  ipe:    { n: 'Ipê',     c: ['#dbe9ea', '#7fb9d8', '#f2a900', '#c42a14', '#1f8a43', '#12409f', '#8a4a1c', '#ffd02e'] },
  mar:    { n: 'Mar',     c: ['#d5ecec', '#63bfc6', '#1566b8', '#0a2f86', '#1c9a86', '#0d4f8c', '#2b6f87', '#9fdce0'] },
  brasa:  { n: 'Brasa',   c: ['#f6e3c4', '#f4b56a', '#e2481a', '#9c1220', '#c98a10', '#7d1a30', '#6a2b1a', '#ff9a2b'] },
  claro:  { n: 'Quase nada', c: ['#eef2ef', '#dfe9e6', '#f6e6ae', '#e8b9a4', '#c9dfc6', '#b9cfdb', '#d8cbb8', '#f8f0cf'] }
};
const cs = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255), lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const linC = h => cs(h).map(lin), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const es = t => t * t * (3 - 2 * t), rnd = s => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- sol de verdade (latitude de São Paulo) ---------- */
function sol(hora, frente, estacao) {
  const r = Math.PI / 180, fi = -23.55 * r, de = (estacao === 'verao' ? -23.44 : 23.44) * r, h = (hora - 12) * 15 * r;
  const sa = Math.sin(fi) * Math.sin(de) + Math.cos(fi) * Math.cos(de) * Math.cos(h), al = Math.asin(sa);
  const leste = -Math.cos(de) * Math.sin(h), norte = Math.cos(fi) * Math.sin(de) - Math.sin(fi) * Math.cos(de) * Math.cos(h);
  const f = { N: 0, L: 90, S: 180, O: 270 }[frente] * r;            // pra onde a janela olha (azimute)
  return { d: [leste * Math.cos(f) - norte * Math.sin(f), leste * Math.sin(f) + norte * Math.cos(f), sa], alt: al / r };
}

/* ---------- pintura do vitral (canvas 2D vira textura) ---------- */
function caminho(c, p) { c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i], H - p[i + 1]); c.closePath(); }
function pinta(o, larg, mascara) {
  const k = larg / W, cv = document.createElement('canvas'); cv.width = larg; cv.height = Math.round(H * k); const c = cv.getContext('2d'); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
  const D = DES[o.desenho], P = PAL[o.paleta].c;
  D.p.forEach(([r, p], i) => { caminho(c, p); const g = Math.round(rnd(i + 3) * 255); c.fillStyle = c.strokeStyle = mascara ? `rgb(0,${g},0)` : P[r]; c.lineWidth = .5; c.fill(); c.stroke(); });
  const passo = mascara ? [[1.5, 60], [1.2, 130], [.8, 200], [.4, 250]] : [[1.25, 0]];
  const chumbo = f => passo.forEach(([w, v]) => { c.strokeStyle = mascara ? `rgb(${v},0,0)` : '#020202'; c.lineWidth = w; f(w); });
  chumbo(w => D.p.forEach(([, p]) => { caminho(c, p); c.stroke(); }));
  chumbo(w => { c.lineWidth = w * 3.2; c.strokeRect(0, 0, W, H); });
  if (mascara) { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < D.j.length; i += 2) { const g = c.createRadialGradient(D.j[i], H - D.j[i + 1], 0, D.j[i], H - D.j[i + 1], 1.3); g.addColorStop(0, 'rgb(0,0,255)'); g.addColorStop(1, 'rgb(0,0,0)'); c.fillStyle = g; c.fillRect(D.j[i] - 2, H - D.j[i + 1] - 2, 4, 4); } c.globalCompositeOperation = 'source-over'; }
  if (o.med) {                     // medalhão pintado: número da casa ou iniciais
    const cx = W / 2, cy = H / 2, el = (a, b) => { c.beginPath(); c.ellipse(cx, cy, a, b, 0, 0, 7); };
    el(41, 48); c.fillStyle = mascara ? 'rgb(0,90,0)' : P[5]; c.fill(); chumbo(() => c.stroke());
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; chumbo(() => { c.beginPath(); c.moveTo(cx + 33 * Math.cos(a), cy + 40 * Math.sin(a)); c.lineTo(cx + 41 * Math.cos(a), cy + 48 * Math.sin(a)); c.stroke(); }); }
    el(33, 40); c.fillStyle = mascara ? 'rgb(0,40,0)' : P[7]; c.fill(); chumbo(() => c.stroke());
    let t = 62; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; do { c.font = `700 ${t}px "Grenze Gotisch"`; t -= 2; } while (c.measureText(o.med).width > 52 && t > 12);
    c.fillStyle = mascara ? 'rgb(0,40,0)' : '#0a0503'; c.fillText(o.med, cx, cy + t * .31);
  }
  return cv;
}

/* ---------- GLSL ---------- */
const COM = `#version 300 es
precision highp float; precision highp sampler2DShadow;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.03+7.1)*.28+ns(p*4.1+3.7)*.17;}`;
const VID = `
uniform sampler2D tA,tB; uniform float uMix;
float vira(vec2 u){return smoothstep(0.,.1,uMix*1.2-.05-u.y-.03*sin(u.x*17.)+.0);}
vec3 vid(vec2 u,float l){vec3 b=textureLod(tB,u,l).rgb;if(uMix>=1.)return b;return mix(textureLod(tA,u,l).rgb,b,vira(u));}
vec3 foco(vec2 u,float r){float l=max(0.,log2(r*1024./2.2));vec3 s=vec3(0);for(int i=0;i<12;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/12.)*r;s+=vid(u+vec2(cos(a),sin(a)*.74)*q,l);}return s/12.;}
float caus(vec2 u){vec2 p=u*vec2(11,15);p+=1.3*vec2(ns(p*.7),ns(p*.7+9.));float n=1.-abs(2.*ns(p)-1.),m=1.-abs(2.*ns(p*2.1+4.)-1.);return .62+.75*pow(n,5.)+.4*pow(m,6.);}`;
const SOLG = `
uniform vec3 uSol,cSol; const vec4 JR=vec4(-${JW},${Z0},${JW},${Z1.toFixed(1)});
vec2 juv(vec3 q){return (q.xz-JR.xy)/(JR.zw-JR.xy);}
float dentro(vec2 u,float e){vec2 a=smoothstep(vec2(-e),vec2(e),u)*smoothstep(vec2(-e),vec2(e),1.-u);return a.x*a.y;}
vec3 raio(vec3 p){ if(uSol.y<.02||uSol.z<0.)return vec3(0); float t=(${YG}-p.y)/uSol.y; if(t<=0.)return vec3(0); vec2 u=juv(p+uSol*t); if(u.x<-.1||u.x>1.1||u.y<-.1||u.y>1.1)return vec3(0);
 float r=max(.0012,t*.0047/1.7); float d=dentro(u,r); if(p.y<0.){vec2 v=juv(p+uSol*(-p.y/uSol.y));d*=dentro(v,max(.001,r*.8));} if(d<=0.)return vec3(0);
 vec3 T=foco(u,r); T=T*T/(dot(T,vec3(.3,.5,.2))*.75+.25+1e-4); return T*mix(1.,caus(u),clamp(t*.6,0.,1.))*d; }`;
const S = {};
S.salaV = `${COM}
layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform mat4 uVP,uBase; uniform float uEsc; out vec3 P,N; out vec4 B;
void main(){P=p*uEsc;N=n;B=uBase*vec4(P,1);gl_Position=uVP*vec4(P,1);}`;
S.salaF = `${COM}${VID}${SOLG}
in vec3 P,N; in vec4 B; out vec4 o; uniform sampler2D tCor,tLuz; uniform float esc[18]; uniform vec3 cL[18]; uniform vec3 uOlho,cCeu; uniform vec2 uLuzR; uniform int movel; uniform mat4 uSom; uniform sampler2DShadow tSom; uniform float uExp;
void main(){ vec2 b=B.xy/B.w*.5+.5; b.y=1.-b.y; vec4 cor=texture(tCor,b); if(movel==1&&cor.a<.02)discard;
 vec3 E=vec3(0); vec2 l=clamp(b,3./uLuzR,1.-3./uLuzR);
 for(int q=0;q<6;q++){vec3 m=textureLod(tLuz,(l+vec2(float(q%2),float(q/2)))/vec2(2,3),0.).rgb;m*=m;for(int k=0;k<3;k++){float w=m[k]*esc[q*3+k];if(q+k==0)w=min(w,.13+w*.05);E+=w*cL[q*3+k];}}
 vec3 N1=normalize(N); float nl=dot(N1,uSol); if(movel==1)nl=abs(nl)*.35+max(nl,0.)*.65; nl=max(nl,0.);
 if(nl>0.&&uSol.y>0.){ vec3 d=raio(P); if(dot(d,d)>0.){ vec4 s=uSom*vec4(P+N1*.012,1); vec3 c=s.xyz*.5+.5; c.z-=.002; float v=0.; for(int i=0;i<9;i++)v+=texture(tSom,c+vec3(float(i%3)-1.,float(i/3)-1.,0)*vec3(.0011,.0011,0)); v/=9.; E+=d*cSol*nl*v; } }
 if(movel==0&&N.z<.5)cor.rgb=mix(cor.rgb,vec3(dot(cor.rgb,vec3(.3,.6,.1)))*vec3(1.,1.01,1.02),.75); vec3 c=cor.rgb*E;
 vec3 V=normalize(P-uOlho);
 if(movel==0&&P.z<.004&&P.y<0.){ vec3 R=reflect(V,vec3(0,0,1)); R.xy+=(fb(P.xy*vec2(30,9))-.5)*.05; float t=(${YG}-P.y)/R.y; if(t>0.){vec2 u=juv(P+R*t); float F=.03+.6*pow(1.-max(-V.z,0.),5.); c+=foco(u,.02+.012*t)*dentro(u,.05+.02*t)*cCeu*F*(.65+.7*cor.g);} }
 if(movel==1){ float f=pow(1.-abs(dot(V,N1)),4.); c+=E*.05*f; }
 o=vec4(c*uExp,movel==1?cor.a:1.); }`;
S.somV = `${COM}
layout(location=0) in vec3 p; uniform mat4 uVP; uniform float uEsc; void main(){gl_Position=uVP*vec4(p*uEsc,1);}`;
S.somF = `${COM}
void main(){}`;
/* o vidro visto de frente: usado na janela da sala e no fim da bancada (é o mesmo, por isso a passagem não tem emenda) */
S.janV = `${COM}
uniform vec4 uQ[4]; out vec2 u; void main(){int i=gl_VertexID;u=vec2(i&1,i>>1);gl_Position=uQ[i];}`;
S.janF = `${COM}${VID}
in vec2 u; out vec4 o; uniform sampler2D tMa,tMb,tExt; uniform vec3 cCeu,cSol; uniform vec2 uPar,uSolU; uniform float uA,uGanho,uRas;
vec4 msk(vec2 q){vec4 b=texture(tMb,q);return uMix>=1.?b:mix(texture(tMa,q),b,vira(q));}
void main(){ vec4 m=msk(u); float id=floor(m.g*40.); vec2 q=u*vec2(1.7,2.3); float a=id*1.7; mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a)); vec2 w=R*q;
 float e=.004; float h0=fb(w*vec2(7,16)+id),hx=fb((w+vec2(e,0))*vec2(7,16)+id),hy=fb((w+vec2(0,e))*vec2(7,16)+id); vec2 g=vec2(hx-h0,hy-h0)/e;
 vec3 T=vid(u,0.); vec3 ext=textureLod(tExt,clamp(vec2(u.x,1.-u.y)*.8+.1+uPar+g*.006,.01,.99),1.4).rgb; ext=mix(ext*1.15,vec3(dot(ext,vec3(.33)))*1.2+.12,.45);
 float est=.84+.3*fb(w*vec2(2.,26.)+id*3.); float bolha=smoothstep(.93,.97,ns(w*60.+id))*.35;
 T=pow(T,vec3(1.3)); vec3 c=T*ext*cCeu*uGanho*est*(1.+g.x*.02)*(1.+bolha);
 float d=length((u-uSolU)*vec2(1.7,2.3)); c+=T*cSol*(exp(-d*d*5.)*.55+exp(-d*1.6)*.13)*est;
 float L=texture(tMb,u).r; L=m.r; float k=smoothstep(.1,.25,L);
 vec2 px=vec2(1./1024.,1./1385.)*1.5; vec2 gn=vec2(msk(u+vec2(px.x,0)).r-msk(u-vec2(px.x,0)).r,msk(u+vec2(0,px.y)).r-msk(u-vec2(0,px.y)).r);
 vec3 ch=vec3(.018,.019,.021)*cCeu*uGanho*.25+vec3(.5,.52,.55)*max(0.,dot(-gn,vec2(-.5,.8)))*.22*uRas+m.b*vec3(.03)*uRas; c=mix(c,ch,k); o=vec4(c,uA); }`;
S.telaV = `${COM}
out vec2 v; void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(v*2.-1.,0,1);}`;
S.feixeF = `${COM}${VID}${SOLG}
in vec2 v; out vec4 o; uniform sampler2D tCena; uniform vec3 uOlho; uniform mat4 uInv; uniform float uFeixe,uSalaOn;
void main(){ vec3 c=vec3(0); for(int i=0;i<4;i++)c+=min(texture(tCena,v+(vec2(i&1,i>>1)-.5)*.004).rgb,vec3(12)); c*=.25; float f=0.;
 vec3 s=vec3(0); if(uSalaOn>.5&&uSol.y>.02&&uFeixe>0.){ vec4 a=uInv*vec4(v*2.-1.,1,1); vec3 d=normalize(a.xyz/a.w-uOlho); vec3 i1=1./d; vec3 t1=(vec3(${X},0,${ALT})-uOlho)*i1,t2=(vec3(-${X},-9,0)-uOlho)*i1; vec3 m=max(t1,t2); float T=min(m.x,min(m.y,m.z)); float j=hs(gl_FragCoord.xy);
  for(int i=0;i<26;i++){ float t=T*(.25+.75*(float(i)+j)/26.); vec3 p=uOlho+d*t; float q=(${YG}-p.y)/uSol.y; vec2 u=juv(p+uSol*q); float w=dentro(u,.02)*dentro(juv(p+uSol*(-p.y/uSol.y)),.02); if(w>0.)s+=vid(u,4.)*w*exp(-q*.25);} float g=max(dot(d,uSol),0.); s*=T/26.*cSol*uFeixe*(.35+1.3*pow(g,4.)); }
 o=vec4(c*.055+s,1); }`;
S.borraF = `${COM}
in vec2 v; out vec4 o; uniform sampler2D tCena; uniform vec2 uDir; void main(){vec3 s=texture(tCena,v).rgb*.2;for(int i=1;i<6;i++){float w=.2*exp(-float(i*i)/12.);s+=(texture(tCena,v+uDir*float(i)).rgb+texture(tCena,v-uDir*float(i)).rgb)*w;}o=vec4(s/1.72,1);}`;
S.fimF = `${COM}
in vec2 v; out vec4 o; uniform sampler2D tCena,tB1,tB2; uniform float uEx,uT,uBrilho;
vec3 tom(vec3 x){x*=.72;mat3 a=mat3(.86,.07,.07,.09,.84,.07,.05,.09,.86);x=a*x;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return clamp(x,0.,1.);}
void main(){vec3 c=texture(tCena,v).rgb; c+=(texture(tB1,v).rgb+texture(tB2,v).rgb*1.2)*uBrilho; c=tom(c*uEx); c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); c+=(hs(gl_FragCoord.xy+uT)-.5)*.018; o=vec4(c,1);}`;
/* bancada, em centímetros */
S.banV = `${COM}
uniform vec4 uC; uniform float uAsp; out vec2 q; void main(){vec2 n=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;q=(n-uC.zw)/uC.xy;gl_Position=vec4(n,0,1);}`;
S.banF = `${COM}
in vec2 q; out vec4 o; uniform sampler2D tMesa; uniform float uLuz,uPapel; uniform vec4 uC;
float cx(vec2 p,vec2 a,vec2 b,float s){vec2 d=max(a-p,p-b);return smoothstep(s,-s,max(d.x,d.y));}
void main(){ vec3 m=texture(tMesa,q/vec2(230,230)).rgb; float s=cx(q-vec2(2.5,-3.),vec2(-16,-18),vec2(${W + 16},${H + 18}),6.); m*=1.-.5*s*uPapel; 
 vec2 w=q+vec2(fb(q*.2),fb(q*.2+4.))*.35; float p=cx(w,vec2(-16,-18),vec2(${W + 16},${H + 18}),.12)*uPapel; vec3 pa=vec3(.80,.785,.74)*(.93+.1*fb(q*vec2(.9,.9)))*(.97+.05*fb(q*6.)); float dob=exp(-pow((q.x-${W / 2}.)*1.2,2.))*.05+exp(-pow((q.y-${H / 2}.)*1.2,2.))*.05; pa*=1.-dob;
 m=mix(m,pa,p); vec2 n=q*uC.xy+uC.zw; float l=1.25*exp(-dot(n-vec2(-.5,.75),n-vec2(-.5,.75))*.32)+.16; o=vec4(m*l*(1.-uLuz),1); }`;
S.pecV = `${COM}
layout(location=0) in vec2 p; layout(location=1) in vec2 c; layout(location=2) in vec4 r; layout(location=3) in vec3 e; // r: ordem, acaso, papel, lado(0 miolo/1 borda) · e: normal + (0 dentro,1 fora)
uniform vec4 uC; uniform float uCai,uSombra,uInst; out vec4 R; out vec2 q; out vec3 E; out float al; out vec2 n2;
void main(){ float t=clamp((uCai-r.x*.82)/.18,0.,1.); t=1.-pow(1.-t,3.); float a=(1.-t)*(r.y-.5)*3.; mat2 M=mat2(cos(a),sin(a),-sin(a),cos(a)); vec2 w=p+(r.w>.5?e.xy*(e.z-1.)*.9:vec2(0));
 vec2 v=c-vec2(${W / 2},${H / 2}); vec2 s=c+M*(w-c); float h=(1.-t)*70.+sin(t*3.1416)*8.; s+=(normalize(v+vec2(-1.,.3))*150.+vec2(r.y-.5,fract(r.y*7.)-.5)*90.)*(1.-t);
 if(uSombra>.5){float k=float(gl_InstanceID);float g=k*2.39996,ra=sqrt((k+.5)/10.)*(h*.14+.35);s+=vec2(.62,-.7)*(h*.55+.7)+vec2(cos(g),sin(g))*ra;h=0.;}
 R=r;q=w;E=e;al=smoothstep(0.,.018,uCai-r.x*.82);n2=M*e.xy; vec2 n=(s*uC.xy+uC.zw)*(1./(1.-h/260.)); gl_Position=vec4(n,0,1); }`;
S.pecF = `${COM}
in vec4 R; in vec2 q; in vec3 E; in float al; in vec2 n2; out vec4 o; uniform vec3 uPal[8]; uniform float uSombra,uModo,uLuz;
void main(){ vec3 T=uPal[int(R.z+.5)]; if(al<.01)discard; float id=floor(R.y*40.); float est=.88+.22*fb(mat2(cos(id),sin(id),-sin(id),cos(id))*q*vec2(.03,.3)+id);
 if(uSombra>.5){o=vec4(mix(vec3(1),pow(T*.86+.05,vec3(.1)),al),1);return;}
 if(uModo<.5){ vec3 c=mix(pow(T,vec3(.68)),vec3(1),.03)*est*1.02; if(R.w>.5)c*=mix(1.,.45,E.z); o=vec4(mix(vec3(1),c,al),1); return; }
 vec3 c=vec3(0); if(R.w>.5){float l=dot(normalize(n2+1e-5),normalize(vec2(-.6,.8)));c=(vec3(1.3)*pow(max(l,0.),3.)+T*.25*max(-l,0.))*smoothstep(0.,.9,E.z);} else {vec2 w=gl_FragCoord.xy*.0016+vec2(R.y-.5,fract(R.y*9.)-.5)*.5+.035*vec2(fb(q*.09),fb(q*.09+5.)); float f=smoothstep(.35,.0,abs(fract(w.x*.8+w.y*.55)-.5)); c=vec3(.050,.056,.062)*f;}
 o=vec4(c*al*(1.-uLuz),1); }`;
S.linV = `${COM}
layout(location=0) in vec2 p; layout(location=1) in vec2 n; layout(location=2) in vec3 k; // lado, ordem do começo, ordem do fim
uniform vec4 uC; uniform float uLarg; out vec3 K; out vec2 q; out vec2 N; void main(){K=k;N=n;q=p+n*k.x*uLarg;gl_Position=vec4(q*uC.xy+uC.zw,0,1);}`;
S.linF = `${COM}
in vec3 K; in vec2 q; in vec2 N; out vec4 o; uniform float uP,uModo,uLuz;
void main(){ float ord=q.x/${W}.*.42+q.y/${H}.*.58+(ns(q*.08)-.5)*.1; float v=uP*1.25-.1-ord; if(v<0.)discard; 
 if(uModo<.5){float a=smoothstep(1.,.3,abs(K.x))*(.55+.45*ns(q*3.))*smoothstep(0.,.03,v);o=vec4(vec3(.10,.10,.12),a*.55);return;}
 float s=K.x; if(abs(s)>1.)discard; vec3 n=vec3(N*s*.95,sqrt(1.-s*s*.9)); float l=dot(n,normalize(vec3(-.5,.65,.55))); float g=.13+.5*pow(max(l,0.),5.)+.1*max(l,0.); g*=.75+.5*fb(q*vec2(1.3,1.3)); vec3 c=vec3(.93,.96,1.)*g; c+=vec3(1.,.35,.06)*smoothstep(.06,0.,v)*1.6; o=vec4(c*(1.-uLuz),1); }`;
S.solV = `${COM}
layout(location=0) in vec2 c; uniform vec4 uC; uniform float uP; out vec2 v; out float t; void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; float ord=c.x/${W}.*.42+c.y/${H}.*.58; t=clamp((uP*1.25-.1-ord)/.09,0.,1.); float s=1.75*(t<=0.?0.:1.+.5*sin(t*3.1416)); gl_Position=vec4((c+v*s)*uC.xy+uC.zw,0,1);}`;
S.solF = `${COM}
in vec2 v; in float t; out vec4 o; uniform float uLuz; void main(){ float r=length(v); if(r>1.||t<=0.)discard; vec3 n=vec3(v*.95,sqrt(1.-r*r*.9)); float l=max(dot(n,normalize(vec3(-.45,.6,.66))),0.); vec3 c=vec3(.95,.97,1.)*(.16+.35*l+1.6*pow(l,26.)); c+=vec3(1.,.45,.12)*pow(1.-t,2.)*2.5; o=vec4(c*(1.-uLuz),smoothstep(1.,.86,r)); }`;
/* vidros: 5 texturas na frente da mesma foto */
S.viF = `${COM}
in vec2 v; out vec4 o; uniform sampler2D tFoto; uniform float uB[6]; uniform vec3 uCor[5]; uniform float uAsp,uVert,uFa; uniform vec2 uM,uRes;
vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);float d=length(g+vec2(hs(i+g),hs(i+g+19.))-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
float alt(int k,vec2 p){ if(k==0)return fb(p*vec2(2.2,3.4))*.055; if(k==1)return (sin(p.x*84.+2.*ns(p*9.))*sin(p.y*84.+2.*ns(p*9.+5.)))*.0015+ns(p*6.)*.010; if(k==2)return sin(p.x*95.+ns(p*3.)*5.)*.0016+fb(vec2(p.x*9.,p.y*1.1))*.03; if(k==3)return fb(p*2.+2.*fb(p*1.3))*.12; vec2 c=vor(p*7.+fb(p*3.));return smoothstep(0.,.12,c.y)*.005+fb(p*5.)*.012; }
vec3 foto(vec2 u,float l){float ia=1.6;vec2 s=uAsp>ia?vec2(1,ia/uAsp):vec2(uAsp/ia,1);return textureLod(tFoto,vec2(.5)+(vec2(u.x,1.-u.y)-.5)*s*.94+uM*.015,l).rgb;}
void main(){ float x=uVert>.5?1.-v.y:v.x; int k=0; for(int i=1;i<5;i++)if(x>uB[i])k=i; float a=uB[k],b=uB[k+1]; float px=1./(uVert>.5?uRes.y:uRes.x); float d=min(x-a,b-x)/px;
 vec2 p=vec2(v.x*uAsp,v.y)*1.5; float e=.003; float h=alt(k,p); vec2 g=vec2(alt(k,p+vec2(e,0))-h,alt(k,p+vec2(0,e))-h)/e; 
 vec2 u=v+g*vec2(.11/uAsp,.11); float l=k==3?5.2:k==4?1.:0.; vec3 c=vec3(0); if(k==3){for(int i=0;i<8;i++){float q=float(i)*2.4;c+=foto(u+vec2(cos(q)/uAsp,sin(q))*.035*sqrt(float(i)/8.),4.5);}c/=8.;} else c=vec3(foto(u+g*.006,l).r,foto(u,l).g,foto(u-g*.006,l).b);
 vec3 T=uCor[k]; if(k==3){float w=fb(p*2.+2.*fb(p*1.3));c=mix(c,vec3(dot(c,vec3(.33)))*.6+.16,.55+.4*w);T=mix(T,vec3(.95),smoothstep(.45,.75,w)*.7);}
 c*=mix(T,vec3(1),.10)*2.6*(.9+.2*fb(p*1.1+float(k)*7.)); if(k==4){float cr=vor(p*7.+fb(p*3.)).y;c*=.62+.38*smoothstep(0.,.045,cr);c+=smoothstep(.07,.035,cr)*smoothstep(.0,.035,cr)*.10;} if(k==2)c*=1.+.5*smoothstep(.94,.97,ns(p*vec2(60,34)));
 vec3 n=normalize(vec3(-g*5.,1)); c+=vec3(1.,.98,.94)*pow(max(dot(n,normalize(vec3(-.4+uM.x*.6,.6-uM.y*.5,.75))),0.),40.)*.35;
 float W=7.*uFa; float s=clamp(d/W,0.,1.); if(d<W&&!((k==0&&x-a<b-x)||(k==4&&b-x<x-a))){float t=(x-a<b-x?1.:-1.)*(1.-s); vec3 m=vec3(.05)+.30*pow(max(0.,dot(normalize(vec2(t,1.)),normalize(vec2(-.5,1.)))),8.); c=mix(m,c,smoothstep(.9,1.,s)); } else if(d<W*3.5)c*=.72+.28*d/(W*3.5);
 o=vec4(c*1.15,1); }`;
/* letras do rodapé: o nome é a janela, a luz cai no chão */
S.leF = `${COM}
in vec2 v; out vec4 o; uniform sampler2D tLe,tMesa; uniform vec2 uM; uniform float uAsp,uLx,uOn;
void main(){ vec2 n=v*2.-1.; vec3 O=vec3(0,-3.05,1.0); float fx=uAsp*.5; vec3 d=normalize(vec3(n.x*fx,1.,n.y*.5-.20)); float lh=uLx*.68; vec3 s=normalize(vec3(uM.x*.75,1.,.50+uM.y*.16));
 float t=-O.y/d.y; vec3 p=O+d*t; vec3 c; if(p.z>0.){ vec2 u=vec2(p.x/uLx+.5,p.z/lh); vec4 a=(u.x>0.&&u.x<1.&&u.y<1.)?texture(tLe,u):vec4(0); float h=.75+.45*fb(vec2(p.x*4.,p.z*24.)+floor(a.r*9.)); vec3 pa=vec3(.022,.024,.028)*(.7+.6*fb(p.xz*5.)); vec2 w=u-.5; c=pa+a.rgb*a.a*h*1.5*uOn; }
 else { float q=-O.z/d.z; p=O+d*q; float k=-p.y/s.y; vec3 w=p+s*k; vec2 u=vec2(w.x/uLx+.5,w.z/lh); float r=.0016+.0042*k; vec3 L=vec3(0); float l=max(0.,log2(r*2048./2.)); for(int i=0;i<14;i++){float g=float(i)*2.39996,z=sqrt((float(i)+.5)/14.)*r; vec2 uu=u+vec2(cos(g),sin(g)/.68)*z; if(uu.x>0.&&uu.x<1.&&uu.y>0.&&uu.y<1.){vec4 a=textureLod(tLe,uu,l);L+=a.rgb*a.a;}} L/=14.; float ca=.7+.6*pow(1.-abs(2.*ns(u*vec2(40,16)+ns(u*9.)*3.)-1.),4.); vec3 m=texture(tMesa,p.xy*.55+.3).rgb; c=pow(m,vec3(.7))*(L*ca*6.5*uOn*exp(-k*.16)+.05); vec2 R=vec2(p.x+d.x*(-p.y/d.y),-d.z*(-p.y/d.y)); vec2 ru=vec2(R.x/uLx+.5,R.y/lh); if(ru.x>0.&&ru.x<1.&&ru.y<1.){vec4 a=textureLod(tLe,ru,4.5);c+=a.rgb*a.a*.05*uOn;} }
 o=vec4(c,1); }`;

/* ---------- contexto ---------- */
let gl, cv, pr = {}, tx = {}, bf = {}, al = {}, pronto = false, LW = 0, LH = 0, half;
function prog(v, f) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); p['s' + t] = h; }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) + [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map(t => gl.getShaderInfoLog(p['s' + t])).join('\n'));
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace('[0]', ''); u[nm] = { l: gl.getUniformLocation(p, a.name), t: a.type }; }
  return { p, u };
}
function usa(P, o) {
  gl.useProgram(P.p); let un = 0;
  for (const k in P.u) { const { l, t } = P.u[k], v = o[k]; if (v === undefined) throw Error('falta ' + k);
    if (t === gl.SAMPLER_2D || t === gl.SAMPLER_2D_SHADOW) { gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, un++); }
    else if (t === gl.FLOAT) v.length ? gl.uniform1fv(l, v) : gl.uniform1f(l, v); else if (t === gl.INT) gl.uniform1i(l, v);
    else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v.flat()); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v.flat()); else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v); }
}
function tex(src, o = {}) {
  const t = o.t || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!o.flip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, o.srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  const w = o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
  if (o.mip) { gl.generateMipmap(gl.TEXTURE_2D); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t;
}
function alvo(w, h) { const t = gl.createTexture(), f = gl.createFramebuffer(), z = gl.createRenderbuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, half ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); return { t, f, z, w, h }; }
const solta = a => a && (gl.deleteTexture(a.t), gl.deleteFramebuffer(a.f), gl.deleteRenderbuffer(a.z));
function vao(ats, idx) { const v = gl.createVertexArray(); gl.bindVertexArray(v); ats.forEach(([l, d, n, t, st, of, norm, div]) => { const b = d instanceof WebGLBuffer ? d : gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (b !== d) gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t || gl.FLOAT, !!norm, st || 0, of || 0); if (div) gl.vertexAttribDivisor(l, div); });
  if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); } gl.bindVertexArray(null); return v; }
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const tr4 = (m, p) => [0, 1, 2, 3].map(r => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]);
function inv(m) { const a = [...m].map(Number), n = 4, M = []; for (let r = 0; r < n; r++) { M.push([]); for (let c = 0; c < n; c++) M[r].push(a[c * 4 + r]); for (let c = 0; c < n; c++) M[r].push(+(r === c)); } for (let i = 0; i < n; i++) { let p = i; for (let r = i; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i]; M[i] = M[i].map(x => x / d); for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i]; M[r] = M[r].map((x, c) => x - f * M[i][c]); } } const o = new Float32Array(16); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) o[c * 4 + r] = M[r][n + c]; return o; }

/* geometria da sala: paredes, vão da janela e móveis */
function geoSala() {
  const q = [], Q = (a, b, c, d, n) => { for (const p of [a, b, c, a, c, d]) q.push(...p, ...n); }, B = -7.2, E = .3;
  Q([-X, B, 0], [X, B, 0], [X, 0, 0], [-X, 0, 0], [0, 0, 1]); Q([-X, 0, ALT], [X, 0, ALT], [X, B, ALT], [-X, B, ALT], [0, 0, -1]); Q([-X, B, 0], [-X, 0, 0], [-X, 0, ALT], [-X, B, ALT], [1, 0, 0]); Q([X, 0, 0], [X, B, 0], [X, B, ALT], [X, 0, ALT], [-1, 0, 0]);
  const f = (x0, x1, z0, z1) => Q([x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], [0, -1, 0]); f(-X, -JW, 0, ALT); f(JW, X, 0, ALT); f(-JW, JW, 0, Z0); f(-JW, JW, Z1, ALT);
  Q([-JW, 0, Z0], [JW, 0, Z0], [JW, E, Z0], [-JW, E, Z0], [0, 0, 1]); Q([-JW, E, Z1], [JW, E, Z1], [JW, 0, Z1], [-JW, 0, Z1], [0, 0, -1]); Q([-JW, 0, Z0], [-JW, E, Z0], [-JW, E, Z1], [-JW, 0, Z1], [1, 0, 0]); Q([JW, E, Z0], [JW, 0, Z0], [JW, 0, Z1], [JW, E, Z1], [-1, 0, 0]);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q), gl.STATIC_DRAW); bf.sala = vao([[0, b, 3, gl.FLOAT, 24, 0], [1, b, 3, gl.FLOAT, 24, 12]]); bf.nSala = q.length / 6;
  const m = SAL.malha, i = b64(m.i); bf.mov = vao([[0, new Int16Array(b64(m.v)), 4, gl.SHORT, 8, 0], [1, new Int8Array(b64(m.n)), 4, gl.BYTE, 4, 0, true]], m.nv < 65536 ? new Uint16Array(i) : new Uint32Array(i)); bf.nMov = m.ni; bf.tMov = m.nv < 65536 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT;
}
function orelha(p) { // triangula uma peça (corte de orelhas)
  const n = p.length / 2, v = [...Array(n).keys()], o = []; let ar = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; ar += p[i * 2] * p[j * 2 + 1] - p[j * 2] * p[i * 2 + 1]; } if (ar < 0) v.reverse();
  const c = (a, b, d) => (p[b * 2] - p[a * 2]) * (p[d * 2 + 1] - p[a * 2 + 1]) - (p[b * 2 + 1] - p[a * 2 + 1]) * (p[d * 2] - p[a * 2]); let g = 0;
  while (v.length > 3 && g++ < 3000) { let ok = false; for (let i = 0; i < v.length; i++) { const a = v[(i + v.length - 1) % v.length], b = v[i], d = v[(i + 1) % v.length]; if (c(a, b, d) <= 1e-6) continue; if (v.some(k => k !== a && k !== b && k !== d && c(a, b, k) >= 0 && c(b, d, k) >= 0 && c(d, a, k) >= 0)) continue; o.push(a, b, d); v.splice(i, 1); ok = true; break; } if (!ok) v.splice(0, 1); }
  if (v.length === 3) o.push(...v); return { t: o, s: ar < 0 ? -1 : 1 };
}
function geoBancada(nome) {
  const D = DES[nome], P = [], L = [], n = D.p.length;
  D.p.forEach(([papel, p], i) => { const m = p.length / 2; let cx = 0, cy = 0; for (let k = 0; k < m; k++) { cx += p[k * 2] / m; cy += p[k * 2 + 1] / m; } const r = [i / n, rnd(i + 3), papel], { t, s } = orelha(p);
    for (const k of t) P.push(p[k * 2], p[k * 2 + 1], cx, cy, ...r, 0, 0, 0, 0);
    for (let k = 0; k < m; k++) { const j = (k + 1) % m, ax = p[k * 2], ay = p[k * 2 + 1], bx = p[j * 2], by = p[j * 2 + 1], l = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / l * s, ny = -(bx - ax) / l * s, ex = (bx - ax) / l * .5, ey = (by - ay) / l * .5;
      for (const [x, y, z] of [[ax, ay, 0], [bx, by, 0], [bx, by, 1], [ax, ay, 0], [bx, by, 1], [ax, ay, 1]]) P.push(x, y, cx, cy, ...r, 1, nx, ny, z);
      for (const [x, y, z] of [[ax - ex, ay - ey, -1], [bx + ex, by + ey, -1], [bx + ex, by + ey, 1], [ax - ex, ay - ey, -1], [bx + ex, by + ey, 1], [ax - ex, ay - ey, 1]]) L.push(x, y, nx, ny, z, 0, 0); } });
  const mk = (d, a) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return vao(a.map(([l, n, o, s]) => [l, b, n, gl.FLOAT, s * 4, o * 4])); };
  bf.pec = mk(P, [[0, 2, 0, 11], [1, 2, 2, 11], [2, 4, 4, 11], [3, 3, 8, 11]]); bf.nPec = P.length / 11; bf.lin = mk(L, [[0, 2, 0, 7], [1, 2, 2, 7], [2, 3, 4, 7]]); bf.nLin = L.length / 7;
  bf.sol = vao([[0, new Float32Array(D.j), 2, gl.FLOAT, 0, 0, false, 1]]); bf.nSol = D.j.length / 2;
}

/* ---------- vitral atual e troca ---------- */
const mini = { A: null, B: null }; let atual = null;
function leMini(o) { const c = pinta(o, 34), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, r = new Float32Array(c.width * c.height * 3); for (let i = 0; i < c.width * c.height; i++) for (let k = 0; k < 3; k++) r[i * 3 + k] = lin(d[i * 4 + k] / 255); return { r, w: c.width, h: c.height }; }
function vitral(o, seco) {
  if (atual && !seco) { [tx.A, tx.B] = [tx.B, tx.A]; [tx.Ma, tx.Mb] = [tx.Mb, tx.Ma]; mini.A = mini.B; }
  const q = { flip: true, mip: true }; tx.B = tex(pinta(o, 1024), { ...q, srgb: true, t: tx.B }); tx.Mb = tex(pinta(o, 1024, true), { ...q, t: tx.Mb }); mini.B = leMini(o);
  if (!atual || seco) { tx.A = tex(pinta(o, 1024), { ...q, srgb: true, t: tx.A }); tx.Ma = tex(pinta(o, 1024, true), { ...q, t: tx.Ma }); mini.A = mini.B; } atual = o;
}
const le = (m, u, v, o) => { const x = clamp(u * m.w | 0, 0, m.w - 1), y = clamp((1 - v) * m.h | 0, 0, m.h - 1), i = (y * m.w + x) * 3; o[0] += m.r[i]; o[1] += m.r[i + 1]; o[2] += m.r[i + 2]; };
/* quanto de cada cor cai em cada uma das 16 manchas (e a média do vitral, que é a luz do céu) */
function manchas(s, mixv) {
  const o = [], N = 7, med = [0, 0, 0]; for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) le((b + .5) / 12 < mixv ? mini.B : mini.A, (a + .5) / 12, (b + .5) / 12, med); o.med = med.map(v => v / 144);
  const pt = (p, nl, alb) => { const c = [0, 0, 0]; if (nl > 0 && s[1] > .02 && s[2] > 0) for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const P = p((a + .5) / N, (b + .5) / N), t = (YG - P[1]) / s[1], u = (P[0] + s[0] * t + JW) / (2 * JW), v = (P[2] + s[2] * t - Z0) / (Z1 - Z0), t0 = -P[1] / s[1], v0 = (P[2] + s[2] * t0 - Z0) / (Z1 - Z0), u0 = (P[0] + s[0] * t0 + JW) / (2 * JW); if (u > 0 && u < 1 && v > 0 && v < 1 && v0 < 1 && v0 > 0 && u0 > 0 && u0 < 1) le(v < mixv ? mini.B : mini.A, u, v, c); } o.push(c.map((x, k) => x / N / N * Math.max(nl, 0) * alb[k])); };
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) pt((a, b) => [-X + 2 * X * (i + a) / 4, -Y * (j + b) / 3, 0], s[2], [.34, .22, .14]);
  for (const l of [-1, 1]) for (let j = 0; j < 2; j++) pt((a, b) => [l * X, -Y * (j + a) / 2, ALT * .8 * b], -l * s[0], [.72, .70, .66]); return o;
}

/* ---------- cenas ---------- */
const T3 = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
function camera(e, asp) {
  const C = asp >= 1 ? SAL.L : SAL.P, r = e.regiao || [0, 0, 1, 1], ra = asp * r[2] / r[3], ba = C.res[0] / C.res[1], K = C === SAL.L ? 'L' : 'P';
  const c = ra < ba ? [ba / ra, 1] : [1, ra / ba], foco = ra < ba ? 0 : e.focoY || 0;        // cobre a região sem deformar
  const ox = r[0] * 2 + r[2] - 1, oy = r[1] * 2 + r[3] - 1, M = new Float32Array([c[0] * r[2], 0, 0, 0, 0, c[1] * r[3], 0, 0, 0, 0, 1, 0, ox, oy + foco, 0, 1]);
  const p = e.par || [0, 0, 0], V = new Float32Array(C.view), vi = mul(new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -p[0], -p[1], p[2], 1]), V), base = mul(C.proj, C.view), VP = mul(M, mul(C.proj, vi)), iv = inv(vi);
  return { K, C, base, VP, olho: [iv[12], iv[13], iv[14]], inv: inv(VP) };
}
function luzes(e) {
  const s = sol(e.hora, e.frente || 'N', e.estacao), q = clamp(s.alt / 30), dia = clamp((s.alt + 7) / 16), forca = clamp((s.alt + .5) / 7);
  const cSol = [1, mix(.52, .93, q), mix(.2, .82, q)].map(v => v * 13 * forca * (e.forca ?? 1)), cCeu = [mix(.9, 1.0, q), mix(.84, 1.02, q), mix(.95, 1.06, q)].map(v => v * mix(.10, 3.1, dia));
  return { s, cSol, cCeu, dia };
}
function cantos(c) { return [[-JW, Z0], [JW, Z0], [-JW, Z1], [JW, Z1]].map(([x, z]) => tr4(c.VP, [x, YG, z])); }
function sala(e, c, L, exp = 1) {
  const s = L.s.d, m = manchas(s, e.mix), cL = [m.med.map((v, k) => v * L.cCeu[k] * 2.7), L.cCeu.map(v => v * .012 + .004), ...m.map(a => a.map((v, k) => v * L.cSol[k]))];
  // sombra dos móveis vistos do sol
  const z = s, up = Math.abs(z[2]) > .95 ? [0, 1, 0] : [0, 0, 1], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nn = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, x = nn(cr(up, z)), y = cr(z, x), o = [0, -1.1, .6], R = 2.75, d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const SM = new Float32Array([x[0] / R, y[0] / R, -z[0] / 5, 0, x[1] / R, y[1] / R, -z[1] / 5, 0, x[2] / R, y[2] / R, -z[2] / 5, 0, -d(x, o) / R, -d(y, o) / R, d(z, o) / 5, 1]);
  const at = gl.getParameter(gl.FRAMEBUFFER_BINDING), vp = gl.getParameter(gl.VIEWPORT);
  gl.enable(gl.DEPTH_TEST); if (s[1] > 0 && s[2] > 0) { gl.bindFramebuffer(gl.FRAMEBUFFER, al.som.f); gl.viewport(0, 0, 1024, 1024); gl.clear(gl.DEPTH_BUFFER_BIT); usa(pr.som, { uVP: SM, uEsc: 1 / 4000 * 1 }); gl.bindVertexArray(bf.mov); gl.drawElements(gl.TRIANGLES, bf.nMov, bf.tMov, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, at); gl.viewport(...vp); }
  const U = { uVP: c.VP, uBase: c.base, tA: tx.A, tB: tx.B, uMix: e.mix, uSol: s, cSol: L.cSol, cCeu: L.cCeu.map((v, k) => v * .8), cL, uOlho: c.olho, uLuzR: c.C.luz, uSom: SM, tSom: al.som.t, uExp: exp };
  usa(pr.sala, { ...U, tCor: tx[c.K + '-sala'], tLuz: tx[c.K + '-luz-sala'], esc: c.C.esc.slice(0, 18), movel: 0, uEsc: 1 }); gl.bindVertexArray(bf.sala); gl.drawArrays(gl.TRIANGLES, 0, bf.nSala);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  usa(pr.sala, { ...U, tCor: tx[c.K + '-moveis'], tLuz: tx[c.K + '-luz-moveis'], esc: c.C.esc.slice(18), movel: 1, uEsc: 1 / 4000 }); gl.bindVertexArray(bf.mov); gl.drawElements(gl.TRIANGLES, bf.nMov, bf.tMov, 0);
}
function janela(e, c, L, Q, a = 1, ras = .25, ganho = 1) {
  const s = L.s.d, t = YG - c.olho[1], su = s[1] > .05 ? [(c.olho[0] + s[0] / s[1] * t + JW) / 1.7, (c.olho[2] + s[2] / s[1] * t - Z0) / 2.3] : [9, 9];
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  usa(pr.jan, { uQ: Q, tA: tx.A, tB: tx.B, uMix: e.mix, tMa: tx.Ma, tMb: tx.Mb, tExt: tx.fora, cCeu: L.cCeu, cSol: L.cSol, uPar: [(e.par?.[0] || 0) * .15, 0], uSolU: su, uA: a, uGanho: .95 * ganho, uRas: ras }); gl.bindVertexArray(al.vazio); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
function bancada(e, asp) {
  const es = t => t * t * (3 - 2 * t), p = e.prog, seg = (a, b) => clamp((p - a) / (b - a)), deitado = asp >= 1;
  const k0 = deitado ? 2 * .80 / H : Math.min(2 * .80 / W * asp, 2 * .56 / H), z = 1 + .9 * es(seg(0, .10)) * (1 - es(seg(.10, .26))) * .5 + .36 * es(seg(.52, .60)) * (1 - es(seg(.72, .80))), k = k0 * z;
  const alvoX = deitado ? .40 : 0, alvoY = deitado ? 0 : .20, fx = mix(W / 2, W * .58, es(seg(.52, .60)) * (1 - es(seg(.72, .80)))), fy = mix(H / 2, H * .62, es(seg(.52, .60)) * (1 - es(seg(.72, .80))));
  const C = [k / asp, k, alvoX - fx * k / asp, alvoY - fy * k], luz = es(seg(.80, .87)), P = PAL.ipe.c.map(linC), cai = seg(.12, .52);
  if (p < .995) {
    usa(pr.ban, { uC: C, uAsp: asp, tMesa: tx.mesa, uLuz: luz, uPapel: 1 }); gl.bindVertexArray(al.vazio); T3(); gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(bf.lin); usa(pr.lin, { uC: C, uLarg: .22, uP: es(seg(-.02, .12)) * 1.0, uModo: 0, uLuz: luz }); gl.drawArrays(gl.TRIANGLES, 0, bf.nLin);
    gl.bindVertexArray(bf.pec); const B = { uC: C, uCai: cai, uPal: P, uLuz: luz };
    gl.blendFunc(gl.DST_COLOR, gl.ZERO); usa(pr.pec, { ...B, uSombra: 1, uModo: 0, uInst: 0 }); gl.drawArraysInstanced(gl.TRIANGLES, 0, bf.nPec, 10); usa(pr.pec, { ...B, uSombra: 0, uModo: 0, uInst: 0 }); gl.drawArrays(gl.TRIANGLES, 0, bf.nPec);
    gl.blendFunc(gl.ONE, gl.ONE); usa(pr.pec, { ...B, uSombra: 0, uModo: 1, uInst: 0 }); gl.drawArrays(gl.TRIANGLES, 0, bf.nPec);
    gl.disable(gl.BLEND); gl.bindVertexArray(bf.lin); usa(pr.lin, { uC: C, uLarg: .68, uP: seg(.52, .66), uModo: 1, uLuz: luz }); if (p > .52) gl.drawArrays(gl.TRIANGLES, 0, bf.nLin);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(bf.sol); usa(pr.sol, { uC: C, uP: seg(.64, .79), uLuz: luz }); if (p > .64) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, bf.nSol);
  }
  return { C, luz, sobe: es(seg(.88, 1)) };
}
function desenha(e) {
  if (!pronto) return; const asp = cv.width / cv.height, w = cv.width, h = cv.height;
  if (!al.c || al.c.w !== w || al.c.h !== h) { ['c', 'b1', 'b2', 'b3', 'b4'].forEach(k => solta(al[k])); al.c = alvo(w, h); const q = [Math.ceil(w / 4), Math.ceil(h / 4)], r = [Math.ceil(w / 14), Math.ceil(h / 14)]; al.b1 = alvo(...q); al.b2 = alvo(...q); al.b3 = alvo(...r); al.b4 = alvo(...r); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, al.c.f); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  let c, L, feixe = 0, ex = 1, br = 1, on = 0;
  if (e.cena === 'sala' || e.cena === 'bancada') { c = camera(e, asp); L = luzes(e); }
  if (e.cena === 'sala') { sala(e, c, L); gl.disable(gl.DEPTH_TEST); gl.enable(gl.DEPTH_TEST); janela(e, c, L, cantos(c)); gl.disable(gl.DEPTH_TEST); feixe = .020; on = 1; ex = (e.exp ?? 1) * 1.15; }
  else if (e.cena === 'bancada') {
    const b = bancada(e, asp), C = b.C, ps = [[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => [x * C[0] + C[2], y * C[1] + C[3], 0, 1]);
    if (b.sobe > 0) { gl.clear(gl.DEPTH_BUFFER_BIT); sala(e, c, L, es(clamp((b.sobe - .55) / .45))); }
    gl.disable(gl.DEPTH_TEST); const f = cantos(c), m = (f[0][3] + f[3][3]) / 2, Q = ps.map((v, i) => v.map((a, k) => mix(a, f[i][k] / m, b.sobe)));
    if (b.luz > 0) janela(e, c, L, Q, b.luz, .25, mix(.75, 1, b.sobe)); feixe = .020 * clamp((b.sobe - .55) / .45) ** 2; on = b.sobe > 0 ? 1 : 0; ex = mix(1.25, 1.15, b.sobe); br = mix(.35, 1, b.luz);
  } else if (e.cena === 'vidros') { usa(pr.vi, { tFoto: tx.foto, uB: e.barras, uCor: [PAL.ipe.c[1], '#f2b21c', '#2c9a58', '#e9d9c8', '#d9482a'].map(linC), uAsp: asp, uVert: asp < 1 ? 1 : 0, uM: e.m, uRes: [w, h], uFa: e.dpr }); gl.bindVertexArray(al.vazio); T3(); br = .5; ex = 1.5; }
  else if (e.cena === 'letras') { usa(pr.le, { tLe: tx.letras, tMesa: tx.mesa, uM: e.m, uAsp: asp, uLx: asp > 1 ? Math.min(3.05, asp * 2.6) : asp * 3.05, uOn: e.on ?? 1 }); gl.bindVertexArray(al.vazio); T3(); ex = 1.3; }
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(al.vazio); const s0 = { uSol: [0, 0, 0], cSol: [0, 0, 0], uOlho: [0, 0, 0], uInv: new Float32Array(16) };
  const pas = (d, P, u) => { gl.bindFramebuffer(gl.FRAMEBUFFER, d ? d.f : null); gl.viewport(0, 0, d ? d.w : w, d ? d.h : h); usa(P, u); T3(); };
  pas(al.b1, pr.feixe, { tCena: al.c.t, tA: tx.A, tB: tx.B, uMix: e.mix ?? 1, uFeixe: feixe, uSalaOn: on, ...(on ? { uSol: L.s.d, cSol: L.cSol, uOlho: c.olho, uInv: c.inv } : s0) });
  pas(al.b2, pr.borra, { tCena: al.b1.t, uDir: [1.2 / al.b1.w, 0] }); pas(al.b1, pr.borra, { tCena: al.b2.t, uDir: [0, 1.2 / al.b1.h] }); pas(al.b3, pr.borra, { tCena: al.b1.t, uDir: [1.5 / al.b3.w, 0] }); pas(al.b4, pr.borra, { tCena: al.b3.t, uDir: [0, 1.5 / al.b3.h] });
  pas(null, pr.fim, { tCena: al.c.t, tB1: al.b1.t, tB2: al.b4.t, uEx: ex, uT: 0, uBrilho: br });
}
/* nome do rodapé em cacos de vidro */
function letras(txt) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1393; const x = c.getContext('2d'); let t = 1100; x.textAlign = 'center'; do { x.font = `700 ${t}px "Grenze Gotisch"`; t -= 10; } while (x.measureText(txt).width > 1960);
  const by = 1393 - t * .03; x.fillStyle = '#fff'; x.fillText(txt, 1024, by); x.globalCompositeOperation = 'source-atop'; const P = PAL.ipe.c, cor = [2, 5, 7, 4, 1, 3, 2, 5, 1, 7];
  for (let i = 0; i < 46; i++) for (let j = 0; j < 9; j++) { const a = (i, j) => [i * 48 + (rnd(i * 7 + j * 13) - .5) * 60 - 40 + j * 14, j * 180 + (rnd(i * 3 + j * 29) - .5) * 120 - 60]; x.beginPath(); [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].forEach((p, k) => x[k ? 'lineTo' : 'moveTo'](...a(...p))); x.closePath(); x.fillStyle = P[cor[(rnd(i * 5 + j * 17) * 10) | 0]]; x.strokeStyle = '#050505'; x.lineWidth = 7; x.fill(); if ((i + j) % 2) x.stroke(); }
  x.globalCompositeOperation = 'source-over'; x.lineJoin = 'round'; x.strokeStyle = '#050505'; x.lineWidth = 9; x.strokeText(txt, 1024, by); return c;
}
const img = async f => { const u = (window.ARQ && window.ARQ[f]) || 'img/' + f + '.webp', i = new Image(); i.decoding = 'async'; i.src = u; await i.decode(); return i; };
async function inicia(canvas, opcao, aoCarregar) {
  SAL = window.SALA;
  cv = canvas; gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.GUARDA }); if (!gl) throw Error('sem webgl2');
  half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); gl.getExtension('OES_texture_float_linear'); al.vazio = gl.createVertexArray();
  for (const [k, v, f] of [['sala', 'salaV', 'salaF'], ['som', 'somV', 'somF'], ['jan', 'janV', 'janF'], ['feixe', 'telaV', 'feixeF'], ['borra', 'telaV', 'borraF'], ['fim', 'telaV', 'fimF'], ['ban', 'banV', 'banF'], ['pec', 'pecV', 'pecF'], ['lin', 'linV', 'linF'], ['sol', 'solV', 'solF'], ['vi', 'telaV', 'viF'], ['le', 'telaV', 'leF']]) { try { pr[k] = prog(S[v], S[f]); } catch (x) { throw Error(k + ': ' + x.message); } }
  const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 1024, 1024, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.clearDepth(1); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.clear(gl.DEPTH_BUFFER_BIT); al.som = { t, f };
  geoSala(); geoBancada('ipe'); await document.fonts.load('700 60px "Grenze Gotisch"'); vitral(opcao);
  let n = 0; const K = innerWidth >= innerHeight ? 'L' : 'P'; await Promise.all([...camN(K), 'fora'].map(async f => { await carrega(f); aoCarregar && aoCarregar(++n / 5); })); pronto = true;
  tx.letras = tex(letras('Réstia'), { srgb: true, flip: true, mip: true }); Promise.all(['mesa', 'foto'].map(carrega)).then(() => motor.sujo && motor.sujo());
}
const camN = K => ['sala', 'moveis', 'luz-sala', 'luz-moveis'].map(x => K + '-' + x);
async function carrega(f) { if (tx[f]) return; const i = await img(f); tx[f] = tex(i, { srgb: !f.includes('luz'), mip: f === 'foto' || f === 'fora' || f === 'mesa', rep: f === 'mesa' }); }
const motor = window.MOTOR = { inicia, desenha, vitral, sol, pinta, PAL, W, H, camera: async K => { await Promise.all(camN(K).map(carrega)); }, temCamera: K => !!tx[K + '-luz-moveis'] && !!tx[K + '-moveis'] && !!tx[K + '-sala'] && !!tx[K + '-luz-sala'], get pronto() { return pronto; } };
})();
