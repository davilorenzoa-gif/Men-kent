// "Liga" - rua molhada, cursor de neon digita GUDEV e a porta de aco sobe.
// Tecnica adaptada de petergpt/cpp-3d-styles, estudo 503 (MIT). Metros, z entra na rua.
#include "blocks.hpp"
constexpr V LAR{1,.20f,.035f}, TUBO{1,.052f,.002f}, CREME{1,.80f,.56f}, QUENTE{1,.46f,.14f};
constexpr float LX=-1.55f, LZ=13.f, LW=5.6f, VAO=4.3f, TOPO=2.86f, PISO=.15f;
constexpr float KL=lens/.796f;
// ---------- relogio unico da cena ----------
struct Hora{
 float t,porta,luz,cursor,cx;float letra[5];V olho;
 Hora(float t):t(t){
  const float on[5]={1.55f,1.80f,2.05f,2.30f,2.62f};
  int n=0;
  for(int i=0;i<5;i++){float d=t-on[i];letra[i]=d<0?0:d<.045f?1.25f:d<.09f?.35f:1+.5f*expf(-9*(d-.09f));n+=d>=0;}
  cx=n;
  float b=t<.5f?1:t<.95f?0:t<3.f?1:fr((t-3.f)/1.0f)<.55f?1:0;
  cursor=b;
  luz=t<3.12f?0:t<3.17f?.8f:t<3.25f?.15f:t<3.30f?.9f:t<3.36f?.4f:1;
  float u=sat((t-3.55f)/1.95f);
  // tranco do comeco, subida e parada
  porta=.035f*S(0,.05f,u)+.965f*S(.07f,1.f,u);
  float k=S(-.6f,8.6f,t);
  olho={.32f-.32f*k,eyeY,1.45f*k};
 }
 float vao()const{return mix(PISO+.012f,TOPO-.06f,porta);}   // borda de baixo da porta
};
// Luz da loja no chao: a lampada do fundo passa por baixo da porta e a sombra anda pra rua.
float derrama(const Hora &h,float x,float z){
 float d=LZ-z; if(d<-.4f||h.luz<=0)return 0;
 d=max(d,0.f);float a=h.vao()-PISO,L=2.75f;
 float alc=1.75f*a/max(.12f,L-a)+.05f;               // ate onde chega
 float borda=1-S(alc*.72f,alc*1.22f+.06f,d);
 float lado=fabsf(x-LX)-VAO*.5f-.20f*d; float sv=.05f+.17f*d;
 float l=1-S(-sv,sv,lado);
 return h.luz*borda*l*(.25f+.75f*S(0,.5f,a))/(1+.16f*d+.060f*d*d);
}
struct Rua:Set{
 Hora h; Rua(Frame &r,Hora h):Set(r),h(h){
  configure();
  lamps={{{5.2f,4.6f,18},aqua*5,1.7f},{{8.3f,3.5f,24},fire*8,1.7f},{{-6.8f,3.0f,11.6f},amber*2.2f,1.2f},{{2.5f,5.3f,20},amber*8,1.3f}};
  for(int i=0;i<5;i++)if(h.letra[i]>0)lamps.push_back({pos(i)-Z*.55f,(i<2?CREME*.8f:LAR*1.5f)*(1.25f*h.letra[i]),.55f});
  if(h.cursor>0)lamps.push_back({pos(h.cx)-Z*.45f-Y*.36f,LAR*1.7f,.5f});
  if(h.luz>0)lamps.push_back({{LX,1.1f,LZ-.7f},QUENTE*(5.f*h.luz*h.porta),1.2f});
 }
 static constexpr float LH=.70f;
 V pos(float i)const{return {LX+(i-2.5f)*LH*.98f,3.72f,LZ-.36f};}
 V chao(float x,float z,V c)const{return c*(1.f+0)+QUENTE*(derrama(h,x,z)*.55f)*(c*6+V(.02f));}
 void parede(){
  auto tij=[&](float x,float y){                      // tijolo pintado, gasto
   float ly=y/.085f;int row=floorf(ly);float lx=x/.27f+.5f*(row&1);
   float j=min(S(0,.10f,fr(lx))*S(1,.90f,fr(lx)),S(0,.2f,fr(ly))*S(1,.8f,fr(ly)));
   float m=fb(x*1.3f+9,y*.8f,4),k=h2(int(floorf(lx)),row);
   return mix(V(.20f,.19f,.18f),V(.36f,.31f,.27f),.55f*k+.5f*m)*(.55f+.45f*j)*(.62f+.75f*m);
  };
  auto pano=[&](float x0,float x1,float y0,float y1,int nx,int ny){
   r.mesh(nx,ny,[&](float u,float v){V p={mix(x0,x1,u),mix(y0,y1,v),LZ};return r.pt(p,light(p,-Z,tij(p.x,p.y),.05f));});};
  float e=LX-LW*.5f,d=LX+LW*.5f,ve=LX-VAO*.5f,vd=LX+VAO*.5f;
  pano(e,ve,.1f,3.1f,30,150);pano(vd,d,.1f,3.1f,30,150);pano(e,d,3.1f,13.6f,230,480);
  // lateral do predio e topo
  box({d-.02f,6.8f,LZ+2.2f},{.04f,13.6f,4.36f},V(.012f,.02f,.03f));
  // testeira escura do letreiro
  r.mesh(60,14,[&](float u,float v){V p={mix(e+.12f,d-.12f,u),mix(3.16f,4.30f,v),LZ-.22f};
    return r.pt(p,light(p,-Z,V(.055f,.052f,.05f)*(.8f+.4f*n2(p.x*9,p.y*9)),.35f));});
  block({LX,4.33f,LZ-.12f},{LW-.2f,.07f,.30f},V(.045f));block({LX,3.13f,LZ-.12f},{LW-.2f,.07f,.30f},V(.045f));
  block({LX,3.0f,LZ-.02f},{VAO+.3f,.34f,.24f},V(.05f,.048f,.046f),.2f);
  // janelas de cima
  for(int f=0;f<3;f++)for(int k=0;k<3;k++){
   float x=LX+(k-1)*1.72f,y=6.0f+f*3.05f;bool acesa=(f==1&&k==2);
   V g=acesa?amber*.55f:V(.006f,.014f,.021f);
   block({x,y,LZ-.02f},{1.18f,1.72f,.10f},V(.10f,.09f,.08f));
   box({x,y,LZ-.085f},{1.02f,1.56f,.03f},g);
   if(!acesa)for(int q=0;q<2;q++)box({x-.27f+q*.5f,y+.2f,LZ-.104f},{.05f,.9f,.004f},aqua*.035f);
   else{for(float o=0;o<.7f;o+=.075f)wire({x-.5f,y+.77f-o,LZ-.12f},{x+.5f,y+.77f-o,LZ-.12f},.011f,amber*.12f);}
   block({x,y,LZ-.12f},{.05f,1.6f,.05f},V(.12f));block({x,y+.25f,LZ-.12f},{1.06f,.05f,.05f},V(.12f));
   block({x,y-.92f,LZ-.14f},{1.36f,.10f,.30f},V(.12f,.11f,.10f));
   if(f==0&&k==0){block({x,y-1.42f,LZ-.28f},{.86f,.58f,.46f},V(.24f));for(int q=0;q<7;q++)box({x-.06f,y-1.62f+.062f*q,LZ-.52f},{.62f,.025f,.02f},ink*2);}
  }
  rod({d-.22f,.2f,LZ-.10f},{d-.22f,13.4f,LZ-.10f},.05f,V(.035f,.04f,.045f));
  // caixa de luz do relogio
  block({e+.33f,1.55f,LZ-.10f},{.36f,.50f,.20f},V(.17f));
 }
 void dentro(){
  float L=h.luz; V b=QUENTE*(L*1.05f);
  float zf=LZ+3.0f;
  auto face=[&](V o,V x,V y,V base,V n){r.mesh(150,26,[&](float u,float v){V p=o+x*(2*u-1)+y*(2*v-1);
    float s=0;for(int i=-1;i<=1;i++){V l=V(LX+i*1.35f,2.35f,LZ+1.55f)-p;float D=dot(l,l);s+=max(.12f,dot(n,l)/sqrtf(D))/(D+.5f);}
    float tab=.80f+.28f*h2(int(floorf((p.x+p.z)/.19f)+90),5)+.16f*n2(p.x*46+p.z*46,p.y*3);if(fr((p.x+p.z)/.19f)<.07f)tab*=.6f;return r.pt(p,base*b*(s*1.05f*tab)+ink*.4f);});};
  V m={LX,1.5f,LZ+1.6f};
  face({LX,1.5f,zf},X*(VAO*.5f+.3f),Y*1.42f,V(.62f,.50f,.40f),-Z);
  face({LX,PISO+.01f,LZ+1.5f},X*(VAO*.5f+.3f),Z*1.5f,V(.42f,.34f,.28f),Y);
  face({LX,2.9f,LZ+1.5f},X*(VAO*.5f+.3f),Z*1.5f,V(.5f,.44f,.38f),-Y);
  for(int s:{-1,1})face({LX+s*(VAO*.5f+.3f),1.5f,LZ+1.5f},Z*1.5f,Y*1.42f,V(.52f,.40f,.31f),-X*s);
  RNG rn{771};
  for(int q=0;q<4;q++){float y=.62f+.50f*q;
   box({LX,y,zf-.22f},{VAO*.94f,.045f,.40f},V(.34f,.19f,.10f)*b*.9f);
   for(int i=0;i<30;i++){float x=LX+(i-14.5f)*.133f,H=rn(.15f,.38f),w=rn(.07f,.115f);float k=rn();
    V c=k<.34f?LAR*1.2f:k<.6f?V(.9f,.78f,.6f):k<.8f?V(.12f,.34f,.38f):V(.42f,.13f,.07f);
    if(rn()<.10f)continue;
    r.tube(V(x,y+.02f,zf-.25f),V(x,y+.02f+H,zf-.25f),w*.5f,w*.42f,[&](V,V n,float v){return c*b*((.34f+.45f*max(0.f,n.y)+.55f*max(0.f,-n.z)+.12f*n.x));},8);}}
  // balcao
  box({LX+.35f,.68f,LZ+1.35f},{2.5f,1.05f,.55f},V(.30f,.15f,.075f)*b*.75f);
  for(int i=0;i<12;i++)box({LX-.82f+i*.213f,.66f,LZ+1.065f},{.012f,.98f,.01f},ink);
  box({LX+.35f,1.23f,LZ+1.33f},{2.64f,.06f,.66f},V(.75f,.62f,.48f)*b*.95f);
  // pendentes
  for(int i=-1;i<=1;i++){V p={LX+i*1.35f,2.17f,LZ+1.15f};
   rod(p+Y*.12f,p+Y*.74f,.010f,ink*2);
   r.tube(p+Y*.17f,p-Y*.02f,.05f,.21f,[&](V,V n,float v){return LAR*(.10f+.25f*L*v);},16);
   orb(p-Y*.045f,{.095f,.085f,.095f},(QUENTE*.75f+V(.25f))*(7.5f*L)+ink,12);}
 }
 void porta(){
  float y0=h.vao(),w=VAO*.5f;
  // lamina ondulada: normal de verdade, reflete o neon
  float P=.105f;int N=int((TOPO+.1f-y0)/P*6)+1;
  if(TOPO+.05f>y0)r.mesh(44,max(4,N),[&](float u,float v){
   float y=mix(y0+.07f,TOPO+.1f,v),x=LX+(2*u-1)*w,f=TAU*(y-y0)/P;
   V n=norm(V(0,.75f*cosf(f),-1));V p={x,y,LZ+.13f-.014f*sinf(f)};
   float suj=fb(x*1.8f,(y-y0)*1.1f,4),risco=n2(x*40,(y-y0)*2.4f);
   V c=V(.27f,.285f,.30f)*(.50f+.62f*suj+.20f*risco)*(.72f+.28f*sinf(f+1.2f));
   c=mix(c,V(.20f,.09f,.045f),.6f*S(.62f,.80f,suj)*S(.9f,.1f,y-y0));
   return r.pt(p,light(p,n,c,.55f));});
  if(y0<TOPO){block({LX,y0+.035f,LZ+.10f},{VAO,.07f,.07f},V(.22f),.5f);
   for(int s:{-1,1})block({LX+s*.42f,y0+.10f,LZ+.07f},{.16f,.03f,.05f},V(.3f),.6f);}
  for(int s:{-1,1})block({LX+s*(w+.03f),1.5f,LZ+.02f},{.09f,2.75f,.16f},V(.15f),.4f);
  // fresta: a luz acende antes de a porta subir
  if(h.luz>0)box({LX,PISO+.006f,LZ+.12f},{VAO,.012f,.02f},QUENTE*(6*h.luz));
 }
 // tubo de vidro: borda na cor, miolo quente, cantos fechados
 void neon(const char *g,V p,float hh,V c,V nucleo){
  V l;bool ini=true;
  for(;*g;){if(*g==' '){g++;ini=true;continue;}
   V q=p+V((g[0]-'0'-2.5f)*.13f,(3-(g[1]-'0'))/6.f,0)*hh;
   orb(q,V(hh*.052f,hh*.052f,.012f),c,14);orb(q-Z*.03f,V(hh*.022f,hh*.022f,.006f),nucleo,10);
   if(!ini){wire(l,q,hh*.052f,c);wire(l-Z*.03f,q-Z*.03f,hh*.022f,nucleo);}
   ini=false;l=q;g+=2;}
 }
 void letreiro(){
  bool esp=r.eye.y<0;V T=esp?LAR*2.2f:TUBO*2.6f,N=esp?LAR*2.2f:V(3.2f,.62f,.10f);
  const char *cam[5]={"51401001051646555333","000516465550","","50000656 0343","002650"};
  cam[2]="06003051553606";
  for(int i=0;i<5;i++){V p=pos(i);V on=i<2?CREME*1.5f:T,nu=i<2?V(3.4f,3.0f,2.5f):N;
   neon(cam[i],p+Z*.10f,LH,ink*1.5f,ink);
   neon(cam[i],p,LH,on*h.letra[i]+V(.030f,.032f,.034f),nu*h.letra[i]+V(.05f));
   for(int s:{-1,1})rod(p+V(s*.12f,-s*.18f,.0f),p+V(s*.12f,-s*.18f,.14f),.010f,ink*3);}
  if(h.cx<6){V p=pos(h.cx);float y=-.50f*LH;
   for(int i=0;i<6;i++){V q=pos(i);wire(q+V(-.31f*LH,y-.10f,.02f),q+V(.31f*LH,y-.10f,.02f),.018f,V(.022f));}
   wire(p+V(-.32f*LH,y-.10f,-.01f),p+V(.32f*LH,y-.10f,-.01f),.036f,T*(1.05f*h.cursor)+V(.03f));wire(p+V(-.30f*LH,y-.10f,-.04f),p+V(.30f*LH,y-.10f,-.04f),.015f,N*h.cursor+V(.04f));}
 }
 void calcada(){
  RNG d{88};
  for(float x=-9;x<2.9f;x+=.46f)for(float z=10.95f;z<LZ+.02f;z+=.46f){
   V c=V(.026f,.036f,.046f)*d(.55f,1.35f);V p={x+.23f,PISO,z+.23f};
   r.mesh(3,3,[&](float u,float v){V q={x+.012f+.436f*u,PISO,z+.012f+.436f*v};return r.pt(q,chao(q.x,q.z,c)+LAR*0.f+light(q,Y,c*.55f,.10f));});}
  for(float x=-9;x<2.9f;x+=.9f)r.mesh(6,2,[&](float u,float v){V q={x+.89f*u,.15f*v,10.93f};V c=V(.05f,.06f,.07f)*(.7f+.5f*h2(int(x*9+90),3));
    return r.pt(q,chao(q.x,q.z,c)+light(q,-Z,c*.5f,.05f));});
  r.mesh(2,20,[&](float u,float v){V q={2.9f,.15f*u,mix(10.93f,70.f,v)};return r.pt(q,V(.03f,.05f,.06f));});
  for(float z=LZ;z<66;z+=.8f)for(int s=0;s<2;s++)
   box({s?8.9f:2.1f,.075f,z+.4f},{1.7f,.15f,.79f},mix(s?fire:aqua,amber,d())*d(.02f,.08f)+ink);
  // vasos e banco: dao escala
  for(int s:{-1,1}){V o={LX+s*(VAO*.5f+.34f),PISO,LZ-.42f};
   r.tube(o,o+Y*.42f,.15f,.20f,[&](V p,V n,float){return light(p,n,V(.30f,.17f,.11f),.05f);},14);
   RNG q{(uint32_t)(40+s)};
   for(int i=0;i<34;i++){float a=q()*TAU,l=q(.25f,.62f);V b=o+Y*.40f,e=b+V(cosf(a)*l*.52f,l*q(.5f,1.25f),sinf(a)*l*.42f);
    V sd=norm(cross(e-b,Z))*q(.022f,.045f),m=mix(b,e,.55f)+Y*.05f;V n=norm(V(cosf(a)*.5f,.55f,-.7f));
    V c=light(m,n,V(.07f,.20f,.075f)*q(.7f,1.5f),.10f);
    r.quad(b,m-sd,e,m+sd,c);}}
 }
 void cidade(){
  RNG dice{418};
  for(int i=0;i<26;i++){float z=dice(74,152),x=dice(-26,48),hh=dice(16,81),w=dice(8,18);V base=V(.008,.022,.034)*dice(.25,1.26);
   box({x,hh/2,z},{w,hh,6},base);
   for(float j=1.3f;j<hh;j+=3.46f)for(float m=x-w*.5f+.75f;m<x+w*.5f;m+=1.46f){V win=dice()<.29?mix(amber,snow,dice())*dice(.14f,.89f):base*dice(.14f,2.84f);
     box({m,j+1.65f,z-3.152f},{1.1f,1.61f,.2f},win*.76f);}}
  for(int side:{-1,1}){float z=side==1?14.5f:LZ+4.4f;
   int R[]={2,4,0,6,3,1,2,5,4,7},E[]={6,2,1,0,5,3,4,7,1,2};
   for(int i=0;i<8;i++){float w=dice(5.55f,7.4f);a={{side>0?9.75f:1.25f,0,z+w*.5f},-Z*side,Y,-X*side};shop(w,side>0?R[i]:E[i],3711+i*887+side);z+=w;}}
  a={{LX-LW*.5f-3.02f,0,LZ+.02f},X,Y,-Z};shop(6.f,1,2373);a={};
  for(int i=0;i<30;i++){float x=dice(3.6f,7.4f),z=dice(38,72),y=dice(.5f,.9f);bool v=x>5.4f;orb({x,y,z},V(dice(.05f,.13f)),(v?cherry:snow)*dice(1.4f,6.f),8);}
  // postes e a fiacao de rua brasileira
  for(int i=0;i<6;i++){float z=15.2f+9.7f*i+(i==1?2.3f:0),x=i%2?7.95f:2.75f;int sd=i%2?1:-1;V c=V(.03f,.036f,.04f);
   rod({x,.12f,z},{x,8.8f,z},.10f,c,11);box({x,7.7f,z},{1.6f,.10f,.10f},c);box({x,8.4f,z},{1.6f,.10f,.10f},c);
   V t={x-sd*1.7f,6.4f,z};rod({x,6.1f,z},t,.04f,c);box(t,{.62f,.12f,.30f},ink*2);orb(t-Y*.08f,{.25f,.06f,.13f},(i%3==1?snow:amber)*9);}
  for(int l=0;l<7;l++){float y=l<3?8.55f:7.2f-.17f*(l-3),off=(l%3-1)*.7f;V last;
   for(int i=0;i<4;i++)for(int k=0;k<=14;k++){float t=k/14.f;V p={2.75f+off,y-.5f*4*t*(1-t)*(1+.2f*(l%4)),5.5f+(i)*9.7f+9.7f*t};
    if(k)wire(last,p,l<3?.010f:.017f,ink);last=p;}}
  for(int l=0;l<4;l++){V last;for(int k=0;k<=24;k++){float t=k/24.f;V p={mix(-9.f,2.75f,t),7.5f-.2f*l-(.35f+.12f*l)*4*t*(1-t),mix(12.1f,15.2f,t)};if(k)wire(last,p,.013f,ink);last=p;}}
 }
 void tudo(){cidade();calcada();dentro();parede();porta();letreiro();}
};
struct Asfalto{float x,z,d,dx,dy,rough,fres,base,paint,pool;};
void gota(float x,float z,float t,float &dx,float &dy){
 for(int k=0;k<2;k++){float sc=k?3.33f:2.12f,fx=x*sc+2.37f*k,fz=z*sc+.74f*k;int cx=floorf(fx),cz=floorf(fz);
  float ph0=.917f*t+h2(cx-712,cz+381);int ciclo=floorf(ph0);
  float u=fr(fx)-.5f+.311f*(h2(cx+ciclo*7,cz+118)-.5f),v=fr(fz)-.5f+.311f*(h2(cx+162,cz+ciclo*5)-.5f),ph=fr(ph0);
  if(ph>.82f)continue;float l=sqrtf(u*u+v*v+1e-7f),f=l-.47f*ph;if(f>.086f||f<-.132f)continue;
  float q=.015f*(1-S(.13f,.82f,ph))*S(0,.04f,ph)*bump((f+.021f)*16)*sinf(f*97)/l;dx+=q*u;dy+=q*v;}
}
struct Filme{
 int w,h,W,H;Frame r,m;vector<Asfalto> surf;
 Filme(int w,int h):w(w),h(h),W(2*w),H(2*h),r(W,H),m(W,H),surf(size_t(W)*H){}
 void limpa(Frame &b,V olho,bool inv){
  fill(b.c.begin(),b.c.end(),V());fill(b.depth.begin(),b.depth.end(),1e9f);
  b.eye={olho.x,inv?-eyeY:eyeY,olho.z};b.dir=Z;b.up=Y;b.rt=X;b.cx=W*.5f;b.cy=H*horiz;b.focal=lens*W;b.opacity=1;
 }
 void contato(Frame &b){
  float sc=W/1024.f;
  for(int y=0;y<int(H*.75f);y++)for(int x=0;x<W;x++){int k=y*W+x;float z=b.depth[k];if(z>74)continue;float cav=0;
   for(int i=0;i<12;i++){float f=i*.61803399f*TAU,rad=sc*(1.3f+i*1.3f)*clamp(18/z,.46f,1.53f);int a=int(cosf(f)*rad),d=int(sinf(f)*rad);
    if(x+a<0||x+a>=W||y+d<0||y+d>=H||x-a<0||x-a>=W||y-d<0||y-d>=H)continue;
    float l=z-b.depth[k+a+d*W],q=z-b.depth[k-a-d*W],u=max(l,q),hh=rad*z/(W*lens);
    cav+=S(.31f*hh,2.25f*hh,u)*(1-S(.33f,1.3f,u))*(.25f+.75f*S(.059f,1.54f,(l+q)/hh));}
   b.c[k]*=expf(-.178f*cav);}
 }
 void asfalto(V o){
  for(int i=0;i<H;i++)for(int j=0;j<W;j++){auto &s=surf[size_t(i)*W+j];
   float v=(i+.5f-H*horiz)/(lens*W),u=(j+.5f-.5f*W)/(lens*W);if(v<.002f){s.d=-1;continue;}
   float d=eyeY/v,x=o.x+d*u,z=o.z+d;
   float grit=h2(int(floorf(x*145)),int(floorf(z*131))),grain=n2(x*70,z*58);
   // longe, o grao fica menor que o pixel: vira media (senao cintila com a camera andando)
   float px=d*d/(eyeY*lens*W),far=S(.006f,.03f,px);grit=mix(grit,.5f,far);grain=mix(grain,.5f,S(.012f,.05f,px));
   float broad=fb(x*1.02f+3,z*.76f,5);
   float pool=S(.355f,.565f,broad+.067f*(grain-.5f)+.05f*(grit-.5f));
   float base=.32f+.55f*grain+.63f*grit,rough=(.0065f+.033f*(1-pool))*base;
   float dx=(n2(x*7.4f,z*5.2f)-.5f)*.015f+(grain-.5f)*rough*.84f+(grit-.5f)*rough*.46f;
   float dy=(n2(x*5,z*18.1f)-.5f)*.017f+(n2(x*18,z*32)-.5f)*.014f+(grit-.5f)*rough*2.2f;
   dx+=.005f*(n2(x*16.83f,z*9.8f)-.5f);dy+=.002f;
   float paint=0;if(z>6.3f&&z<8.7f){float wear=grit*.48f+grain*.64f+broad*.29f;
    paint=(1-S(.208f,.248f,fabsf(fr(x/.95f+.42f)-.5f)))*S(.36f,.62f,wear)*S(6.3f,6.34f,z)*S(8.7f,8.66f,z);}
   float fres=(.02f+.98f*f5(1-v/sqrtf(1+sq(u)+sq(v))))*(.104f+.74f*pool+.211f*grit);
   s={x,z,d,dx,dy,rough,fres,base,paint,pool};}
 }
 void nevoa(Frame &b,const Hora &hr){
  for(int j=0;j<int(H*.76f);j++)for(int i=0;i<W;i++){int k=i+j*W;float d=b.depth[k];V c=b.c[k];float u=float(i)/W-.5f,v=float(j)/H;
   float fog=1-expf(-.0150f*max(0.f,d-9));
   if(d>4&&d<61){float x=b.eye.x+u*d/lens,z=d+b.eye.z,y=(horiz-v)*d*h/w/lens+b.eye.y;
    c*=(.889f+.2f*(fb(x*1.93f+z*1.93f,y*.63f,3)-.5f))*(.62f+.38f*S(0,.71f,y));}
   V ar=V(.014f,.046f,.073f)*(.8f+.5f*bump((u-.22f)*4)+.24f*v)+V(.019f,.101f,.123f)*(bump((u-.24f)*5.f)*bump((v-.52f)*3.4f)*1.1f);
   c=mix(c,ar,min(fog,.93f));b.c[k]=c;}
 }
 V rua(int i,int j,const Hora &hr){
  int k=i+j*W;auto s=surf[k];
  V luz=V(.006f,.012f,.018f)+blue*(.017f*bump((s.x-4.2f)*.6f))+amber*(.012f*bump((s.x+6.f)*.5f));
  luz+=snow*(.020f*bump((s.x-3.f)*.5f)*bump((s.z-14.f)*.25f));
  float sg=0;for(int q=0;q<5;q++)sg+=hr.letra[q];
  luz+=LAR*((.012f*sg+.010f*hr.cursor)*bump((s.x-LX)*.24f)*bump((s.z-10.5f)*.20f));
  luz+=QUENTE*(.17f*derrama(hr,s.x,s.z)*(1-.45f*s.pool))*(1-.45f*s.paint);
  V dif=luz*s.base*(.52f+3.61f*s.paint);
  if(s.d<12&&s.pool>.12f){float dx=0,dy=0;gota(s.x,s.z,hr.t,dx,dy);s.dx+=dx*s.pool;s.dy+=dy*s.pool;}
  float mX=i+s.dx*W*1.72f*KL,mY=2*H*horiz-j-1+s.dy*W*1.48f*KL,dx=s.rough*W*.228f*KL,dy=s.rough*W*1.27f*KL;
  V sp=m.sample(mX,mY)*.45f;for(int n=0;n<5;n++)sp+=m.sample(mX+(n%2?dx:-dx),mY+(n-2.17f)*dy*.46f)*.11f;
  V sc{};for(int l=0;l<6;l++)sc+=m.sample(mX+dx*(l%2?.76f:-.76f),mY+(l-2.8f)*W*KL*(.014f+.013f*s.rough*20))*(1/6.f);
  sp=mix(sp,sc,.13f+.31f*(1-s.pool));
  return dif+sp*(s.fres*(1-.55f*s.paint));
 }
 void chuva(Buffer &out,const Rua &c){
  RNG rd{6149};float t=c.h.t;
  for(int k=0;k<11000;k++){
   float d=rd(1.9f,34.f),x=rd(-.52f,.52f)*d,f0=rd(),v=rd(4.2f,10.41f),wind=rd(-1.3f,-.25f),tam=rd(.18f,.87f)*out.w/1024.f;
   float y=fr(f0-t*v/13)*13;V p={x+wind*(.24f-y/v),y,d};
   V hue=blue*.075f;
   for(auto &l:c.lamps){V q=l.p-p;float D=dot(q,q);if(D<22)hue+=l.c*(.12f/(D+.6f));}
   hue+=QUENTE*(1.1f*derrama(c.h,p.x,p.z)*S(2.9f,1.2f,p.y+.12f*max(0.f,LZ-p.z))*(p.z<LZ));
   V e=p+V(wind,-v,.31f)*min(.019f,y/v);
   V q=r.project(p)*.5f,u=r.project(e)*.5f;if(p.z-r.eye.z<1.2f||q.x<-30||q.x>out.w+30||q.y>out.h)continue;
   int n=int(max(fabsf(q.x-u.x),fabsf(q.y-u.y)))+1;if(n>400)continue;
   for(int i=0;i<n;i++){float f=(i+.5f)/n;V a=mix(q,u,f);int X0=floorf(a.x),Y0=floorf(a.y);if(X0<0||X0>=out.w-1||Y0<0||Y0>=out.h-1)continue;
    if(r.depth[size_t(2*Y0)*W+2*X0]<p.z-r.eye.z-.018f)continue;float g=.29f+.71f*(1-sq(2*f-1)),fx=fr(a.x),fy=fr(a.y);V l=hue*(g*tam);
    out(X0,Y0)+=l*((1-fx)*(1-fy));out(X0+1,Y0)+=l*(fx*(1-fy));out(X0,Y0+1)+=l*((1-fx)*fy);out(X0+1,Y0+1)+=l*(fx*fy);}
  }
 }
 void imprime(Buffer &b,int f){
  Buffer bl=b;bl.blur(max(1,w/760));
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){int k=x+y*w;size_t q=size_t(2*y)*W+2*x;float z=r.depth[q],g=surf[q].d;if(g>0)z=min(z,g);
   b.c[k]=mix(b.c[k],bl.c[k],clamp(.05f+.6f*S(17,50,z)+.6f*S(4.2f,1.4f,z),.05f,.85f));}
  b.glow(.15f,max(4,w/92),.29f);b.glow(.20f,max(6,w/22),.24f);b.glow(.12f,max(8,w/8),.19f);
  vector<unsigned char> o(size_t(w)*h*3);
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){float vig=1-.60f*sq(float(x)/w-.5f)-.62f*sq(float(y)/h-.55f);int k=x+w*y;V l=hi(b.c[k]*vig-V(.0027f),V(0));
   float gr=(hash1(k+67307u*f)+hash1(k*13u+9731u*f)-1)*.012f;
   for(int n=0;n<3;n++){float z=l[n]*1.32f,q=powf(sat(z*(2.47f*z+.085f)/(z*(2.39f*z+.761f)+.201f)),.493f);o[size_t(k)*3+n]=int(255*sat(q+.011f+gr)+.5f);}}
  fwrite(o.data(),1,o.size(),stdout);
 }
 void quadro(int f){
  Hora hr(f/24.f);limpa(r,hr.olho,false);limpa(m,hr.olho,true);
  Rua a(r,hr);a.tudo();contato(r);Rua c(m,hr);c.tudo();
  asfalto(hr.olho);nevoa(r,hr);nevoa(m,hr);
  Buffer b(w,h);
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){size_t k=size_t(j)*W+i;V x=r.c[k];
   if(surf[k].d>0&&surf[k].d<r.depth[k]){x=rua(i,j,hr);float fog=1-expf(-.0150f*max(0.f,surf[k].d-9));x=mix(x,V(.02f,.07f,.10f),fog);}
   b(i/2,j/2)+=hi(V(0),x)*.25f;}
  chuva(b,a);imprime(b,f);
 }
};
int main(int c,char **v){if(c<4)return 2;int w=atoi(v[1]),h=atoi(v[2]);Filme f(w,h);for(int i=3;i<c;i++)f.quadro(atoi(v[i]));}
