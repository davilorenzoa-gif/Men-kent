# ---------- S1 farol do branco: "I'ma kick back" no chão e "When you fake like that" em volta da lente
PF=FAROL[0]
def cam1(f):
    X,Y,s,r=segue(f,[(-2,563,986,1.02,2),(12,608,1085,1.08,0,'l'),(24,580,1010,1.17,-2,'l'),(32,525,905,1.24,-4),(50,540,893,1.30,-1,'l'),(64,555,895,1.33,3,'l'),(71,560,900,1.62,5)],(8,42),fim=(59,68))
    return preso('far',PF,X,Y,s if s>1.07 else 1.01+.06*np.exp((s-1.07)/.06),r)
def t_ima(o,f):
    if f<2.5 or f>44:return o
    A=cam1(f)@np.linalg.inv(cam1(12));u=S(f,20,32,1.6);B=A@M(0,0,158-40*u,655-190*u,.90,-16.5-4*u);a=1-cl((f-31)/11);b=14*cl((f-29)/12)
    m,e=linha('impact',"I'ma",218,.93);w1=m.shape[1]-120;o=luz(o,pos(digita(m,e,f,2.6,1.),B@M(60,60,0,-150,1),b),BR,.75,(8,30),op=a)
    g,ch=contorno('impact','kick',225,335,8);k=[int(60+335*x) for x in(.27,.42,.70,1.)];X=B@M(60,60,w1+38,-150,1)
    c=pos(digita(ch,k,f,7.2,1.05),X,b);l=pos(digita(g,k,f,7.2,1.05),X,b);o=o*(1-c[...,None]*.55*a)+f32([4,2,70])*c[...,None]*.55*a;o=luz(o,l,VM,1.25,(10,60),op=a)
    m,e=linha('impact','back',205,.93);return luz(o,pos(digita(m,e,f,13.6,1.),B@M(60,60,150,92,1),b),BR,.75,(8,30),op=a)
@lru_cache(None)
def letra_anel(c,h):f=fonte('arch',400);z=f.getbbox('H');q=h/(z[3]-z[1]);im=Image.new('L',(700,700));ImageDraw.Draw(im).text((100,100-z[1]),c,255,font=f);n=int(700*q);return np.asarray(im.resize((n,n),Image.LANCZOS)),f.getlength(c)*q,100*q,(z[3]-z[1])*q
ANEL='When you fake like that ';PAL=[(4,27),(8,28.6),(13,33.4),(18,43),(24,51.4)]
def anel(o,f):
    if f<27:return o
    A=cam1(f)@T('far');c,rx,ry,an=FAROL;ax,ay=rx*1.13,ry*1.12;th=np.linspace(0,2*np.pi,721);P=np.c_[ax*np.cos(th),ay*np.sin(th)];L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];tot=L[-1];h=80
    ad=[letra_anel(x,h)[1] for x in ANEL];q=tot/sum(ad);ad=[a*q for a in ad];ac=np.r_[0,np.cumsum(ad)];fim=ac[4]
    for (n0,_),(n,q0) in zip(PAL,PAL[1:]):fim=mix(fim,ac[n],S(f,q0-1.2,q0+2.8,2))
    gi=(f-28)*2.2+tot*S(f,49.8,54.8,2);m=np.zeros((H,W),f32)
    for i,x in enumerate(ANEL):
        if x==' ':continue
        w=[q0 for n,q0 in PAL if i<n][0];j=i-([0]+[n for n,_ in PAL if n<=i])[-1];k=cl((f-w-j*.40)/1.1)
        if k<=0:continue
        s=(ac[i]+ad[i]/2-fim+gi+tot*.035)%tot;a=np.interp(s,L,th);p=np.array([ax*np.cos(a),ay*np.sin(a)]);t=np.array([-ax*np.sin(a),ay*np.cos(a)]);g=np.degrees(np.arctan2(t[1],t[0]))+an;r=np.radians(an);p=(c[0]+p[0]*np.cos(r)-p[1]*np.sin(r),c[1]+p[0]*np.sin(r)+p[1]*np.cos(r));im,av,x0,_=letra_anel(x,h);m=np.maximum(m,pos(im,A@M(x0+av/2,x0+h,p[0],p[1],1,g))*k)
    return luz(o,m,BR,.7,(7,26),op=1)
@lru_cache(3)
def lataria(c):
    """a lente some e fica só a pintura"""
    x=cv2.resize(_im('far',c),(270,480),interpolation=3);z=np.zeros((480,270),np.uint8);p=T('far',c)@[*PF,1];cv2.ellipse(z,((p[0]/4,p[1]/4),(FAROL[1]*2.24/4,FAROL[2]*2.24/4),FAROL[3]),255,-1);x=cv2.inpaint(x,z,4,cv2.INPAINT_TELEA);return cv2.GaussianBlur(x,(0,0),4)
def apaga_lente(o,f,A):
    if f<50.2 or f>60:return o
    m=elipse('far',*FAROL,A,1.06);ab=mix(1.02,0,S(f,50.2,51.8,2)) if f<51.8 else mix(0,.05,cl((f-51.8)/1.6)) if f<53.4 else mix(.05,1.05,S(f,53.4,58,2))
    p=(A@T('far')@[*PF,1])[:2];s=np.hypot(A[0,0],A[1,0]);Y,X=GR();fx=np.clip((FAROL[2]*s*ab-abs(Y-p[1]))/(16*s),0,1)[...,None];B=cv2.warpAffine(lataria(nq('far')),(A@np.diag([4,4,1.]))[:2],(W,H),flags=1).astype(f32);return o*(1-m*(1-fx))+B*m*(1-fx)
def claro(o):x=np.clip(o,0,255)/255;return 255*(1-(1-x)**(1+.12*x))
def s1(f):
    A=cam1(f);o=placa('far',A);o=apaga_lente(o,f,A)*mix(.92,.70,S(f,25,32,1.5));o=t_ima(o,f);o=anel(o,f)
    if f>62.6:
        k=ent(f,62.6,70.6);a=cam2(f);s=max(mix(.02,1,k),mix(.02,.25,sai(f,62.6,66))+.62*cl((f-66)/3.6)**1.25);B=M(546,1040,*[mix(u,v,k) for u,v in zip((A@T('far')@[*PF,1])[:2],(a@T('tras')@[546,1040,1])[:2])],np.hypot(a[0,0],a[1,0])*s/np.hypot(*T('tras')[:2,0]))
        m=elipse('far',*FAROL,A,.93)*cl((f-63)/4)*.55;o=o*(1-m)
        if f>68:q=abre(f,68,71.2,540,980);o=o*(1-q)+s2(f)*q
        o,_=cola(o,'tras',B);o=somb(o,B)
    return o
# ---------- S2 traseira do branco, letra no céu e na lataria
def cam2(f):return preso('tras',(546,1040),*segue(f,[(60,533,1090,1.0,0),(70,533,1090,1.0,0,'l'),(86,536,1150,1.07,0,'l'),(90.6,640,985,1.26,5.5),(112,618,985,1.33,2.5,'l'),(118.6,300,960,1.80,-4),(127,306,965,1.86,-4,'l'),(133,480,985,1.42,-2),(140,533,985,.93,0),(170,533,985,.90,0,'l')],(84,100,121)[0:3],ini=(66,78),fim=(128,138)))
def ceu(o,f):
    A=cam2(f)@T('tras');ref=M(546,1040,536,1150,1.07);I=np.linalg.inv(ref);k=.80*(1+.10*S(f,86,91))+(.10*S(f,112,119));B=A@M(262,640,275,625,k)@I;m,e=linha('times','Head out',142,1.0);b=mix(0,5,cl((f-100)/14))*(1-S(f,130,139))+1.5*S(f,132,140);op=1 if f<144 else 1-.35*cl((f-144)/8)
    x=pos(digita(m,e,f,68.6,1.0),B@M(60,60,258,462,1),b);m,e=linha('times','the game',190,1.0);t=[x_+0 for x_ in e];z=m.copy();k1=digita(m[:,:int(e[3])],e[:3]+[e[3]],f,80.8,.7);k2=digita(m,e,f,79.6,1.0);k2[:,:int(e[3])]=k1;x=np.maximum(x,pos(k2,B@M(60,60,262,640,1),b))
    m,e=linha('neon','of',215,1.);x=np.maximum(x,pos(digita(m,e,f,77.4,1.2),B@M(60,60,472,560,1),b)*.85);return luz(o,x,BR,1.05,(9,36),op=op)
def pintura(o,f):
    if f<93:return o
    A=cam2(f)@T('tras');op=1-.75*cl((f-141)/8)
    m,e=linha('b612i',"I DON'T PLAY THAT",52,.62);w=m.shape[1]-120;q=430/w;o=luz(o,pos(digita(m,e,f,93,.86),A@M(60,60+26,250,1098,q,-.5)),BR,1.0,(6,24),op=op)
    if f>115:
        L=mao('FACT',.56);n=len(L);x=L[0]*0.
        for i,l in enumerate(L):
            k=cl((f-115.1-i*.30)/.9)
            if k>0:x=np.maximum(x,l.astype(f32)*k)
        z=pos(x.astype(np.uint8),A@M(70,x.shape[0]/2,700,1092,1.,0));o=luz(o,z,VM,1.5,(9,75),(.6,1.1),op=op)
    return o
@lru_cache(None)
def _som():Y,X=GR();g=np.clip((Y-930)/130,0,1);return (g*g*(3-2*g)*np.clip((1330-Y)/40,0,1)).astype(f32)
def somb(o,A):
    """a traseira fica na sombra, como na referência, e a letra branca acende"""
    im=_pm('tras',nq('tras'));q=im.shape[1]/W;a=cv2.warpAffine(im[...,3],(A@np.diag([1/q,1/q,1]))[:2],(W,H),flags=1).astype(f32)/255;return o*(1-.56*a*cv2.warpAffine(_som(),(A@T('tras'))[:2],(W,H),flags=1))[...,None]
def s2(f):o=somb(placa('tras',cam2(f)),cam2(f));o=ceu(o,f);return pintura(o,f)
# ---------- S3 dentro da roda
def cam3(f):return preso('rod',RODA[0],*segue(f,[(133.5,545,960,5.2,-8),(140.4,528,1000,2.62,0),(156,530,985,2.58,0,'l'),(164,560,930,2.36,3),(170,556,925,2.10,0),(173,560,925,2.02,0,'l'),(177,555,925,1.86,-2),(182,470,925,1.80,0),(188,528,940,1.66,0),(207,524,945,1.60,0,'l')],(148,204),ini=(138,146)))
def dentro3(f):
    o=s2(f)
    k=cl((f-147)/8)
    if k>0:o=cv2.GaussianBlur(cv2.resize(o,(270,480),interpolation=3),(0,0),.3+3.2*k);o=cv2.resize(o,(W,H),interpolation=1)*(1-.12*k)
    return o
def palavra(o,f,txt,fnt,h,sx,cx,cy,a,op=1.,b=0.,skew=0):m,_=linha(fnt,txt,h,sx,skew);return luz(o,pos(m,M(m.shape[1]/2,m.shape[0]/2,cx,cy,1),b),BR,.72,(10,38),op=op)
def cartelas(o,f):
    if 139<f<166:
        m,e=linha('b612','Once you let me',132,.50);w=m.shape[1]-120;q=632/w;op=1-.72*cl((f-155)/3);op*=1-cl((f-162)/2);o=luz(o,pos(digita(m,e,f,139.6,.62),M(m.shape[1]/2,m.shape[0]/2,532,948,q)),BR,.6,(8,28),op=op)
    if 153<f<169:
        L=mao('GO',.92);x=L[0]*0.
        for i,l in enumerate(L):
            k=cl((f-153.6-i*.75)/1.1)
            if k>0:x=np.maximum(x,l.astype(f32)*k)
        op=1-cl((f-162.6)/3)
        if op>0:o=luz(o,pos(x.astype(np.uint8),M(x.shape[1]/2,x.shape[0]/2,545,950,1),14*(1-op)),VM,1.5,(12,90),(.6,1.0),op=op)
    d=lambda a:1-cl((f-a)/2.6)
    if 162.6<f<176:o=palavra(o,f,'NO','eczar',215,.50,548-170*S(f,166,171),948,0,cl((f-162.6)/1.2)*(1 if f<167 else mix(.42,0,cl((f-171)/3))),3.2*cl((f-166.4)/2))
    if 166.6<f<181:o=palavra(o,f,'YOU','arch',222,.60,mix(760,664,sai(f,166.6,171))+330*S(f,172.6,176),948,0,cl((f-166.6)/.9)*(1 if f<173 else mix(.45,0,cl((f-177)/3))),4*cl((f-172.6)/2))
    if 172.8<f<188:o=palavra(o,f,'NEVER','arch',222,.52,mix(560,497,sai(f,172.8,177))-430*S(f,179.4,183),948,0,cl((f-172.8)/.9)*(1 if f<179.6 else mix(.5,0,cl((f-184.6)/3))),4*cl((f-179.4)/2))
    if 179.4<f<206:o=palavra(o,f,'COME','arch',222*(1-.10*S(f,183,188)),.52,mix(590,555,sai(f,179.6,184))+50*S(f,183,188),948,0,cl((f-179.6)/.9)*(1 if f<188.4 else mix(.45,.25,cl((f-190)/8))),5.5*cl((f-188.2)/2))
    return o
def s3(f):
    A=cam3(f)
    if f>=167.2:o=placa('rod',A)
    else:
        o=placa('rod',A);m=elipse('rod',*RODA,A);D=dentro3(f)
        if f>159.5:m2=m*(1-cl((f-164.6)/2.6))
        o=o*(1-m)+funda(D,m)*m
        if f>158.5:
            k=S(f,158.5,166.6,2.2);o=peca(o,'rod',RODA,A,mix(.25,1,k),-120*(1-k),cl((f-158.5)/5))
    o=cartelas(o,f)
    if f>187:
        v=np.exp(-max(0,f-189.6)/5.2)*S(f,187.8,189.6,2);o=o*(1-.86*v)+f32([44,14,212])*.86*v
        L=mao('BACK',1.0);x=L[0]*0.
        for i,l in enumerate(L):
            k=cl((f-187.6-i*.16)/.9)
            if k>0:x=np.maximum(x,l.astype(f32)*k)
        if f<209 and not np.isscalar(x):o=luz(o,pos(x.astype(np.uint8),M(x.shape[1]/2,x.shape[0]/2,540,985,1.05+.012*(f-190),1.5)),VM,1.6,(16,95),(.65,.85),op=1-.0*f)
        z=(mix(.03,.08,cl((f-186.8)/3.6)) if f<190.4 else mix(.08,.36,S(f,190.4,197.5,2)))*(1+.012*max(0,f-197));a=cam4(f)
        k=ent(f,203.2,209);B=preso('orb',(545,1065),mix(530,545,k),mix(975,1050,k),mix(z,.95,k))
        if f>203.6:
            q=abre(f,203.6,208.8,530,1010,7,1150);_B=preso('orb',(545,1065),545,1050,mix(1.5,.95,S(f,203.6,209)));N=sem(placa('orb',_B),_B,'orb');o=o*(1-q)+N*q
        x0,_=cola(np.zeros((H,W,3),f32),'orb',B);o,a_=cola(o,'orb',B,cl((f-186.8)/2))
    return o
# ---------- S4 as palavras em neon atrás do carro
LET=[("I’MA",208.6,214.6,30,1030,875,114),('BE',214.8,219.4,330,706,520,282),('THE',219.6,223.6,330,706,823,121),('BEST',225.6,233,397,650,973,30),('THAT',233.2,236.8,380,690,914,59),('HAD',256.6,270,430,1065,808,132)]
def cam4(f):
    """uma volta só, contínua, da frente até o 3/4; depois a tomada de cima e a volta final"""
    if f<258.8:return 'orb',preso('orb',(545,1065),*pose(f,[(200,545,1050,.95,0),(209,545,1050,.96,0,'l'),(219,535,1045,1.00,-1,'l'),(225.4,560,1020,1.10,3),(229,528,1015,1.03,0),(239,520,1010,1.05,-.5,'l'),(243,560,1010,.98,1),(247.6,555,1008,1.0,1,'l'),(251,530,1012,1.08,0),(256,524,1015,1.09,-.5,'l'),(260,300,1035,1.2,-3)]))
    if f<281.5:return 'tqb',preso('tqb',(520,990),*pose(f,[(257.6,800,1010,1.06,4),(262,556,1010,1.0,0),(269,550,1010,1.03,0,'l'),(272.5,585,1000,1.01,0),(279,580,1000,1.04,0,'l'),(283,840,990,1.15,3)]))
    return 'orc',preso('orc',(560,990),*pose(f,[(280,250,1010,1.2,-5),(285.5,545,1010,1.0,0),(288.5,560,1008,1.03,0,'l'),(292.5,525,1008,1.12,1),(306,518,1006,1.17,0,'l'),(330,518,1006,1.2,0,'l')]))
def neon(f):
    m=np.zeros((H,W),f32)
    for t,a,b,y,h,w,x in LET:
        if not a<=f<b+3:continue
        if t=="I’MA":y=330;h=706
        g,_=contorno('arch',t,h,w,10.5);n=len(t);i=(np.arange(g.shape[1])-60)/w;k=np.zeros(g.shape[1],f32);c=[fonte('arch',400).getlength(t[:j+1])/fonte('arch',400).getlength(t) for j in range(n)];c0=0
        for j,c1 in enumerate(c):k[(i>=(c0 if j else -9))&(i<(c1 if j<n-1 else 9))]=cl((f-a+.8-j*(.45 if t!='HAD' else 1.0))/1.5);c0=c1
        d=cl((f-b)/2.2) if t!='HAD' else cl((f-264.6)/5);gz=1+.010*(f-a);m=np.maximum(m,pos((g*k[None]).astype(np.uint8),M(g.shape[1]/2,g.shape[0]/2,x+w/2,y+h/2,gz))*(1-d))
    return m
def nev(o,f):
    for a,b,y,h,w,x in((239.0,246.4,257,340,820,92),(247.8,255.4,1345,340,808,92)):
        if not a<=f<b+2.4:continue
        g,ch=never(h,w,7.5);K=[60+w*v for v in(.24,.42,.60,.80,1.)];A=M(g.shape[1]/2,g.shape[0]/2,x+w/2,y+h/2,1+.008*(f-a));op=1-cl((f-b)/2.2);c=pos(digita(ch,K,f,a-.3,.3,.9),A);l=pos(digita(g,K,f,a-.3,.3,.9),A);fl=1 if f>a+4 else .75+.25*np.sin(f*5)
        o=o*(1-.45*c[...,None]*op)+f32([6,0,110])*.45*c[...,None]*op;h_=bor(c,60);o=o+(255-o).clip(0)*(h_*.75*op)[...,None]*f32([.05,.02,.95]);o=luz(o,l,VM,1.3*fl,(7,34),(.8,.7),op=op)
    return o
def s4(f):
    k,A=cam4(f);o=placa(k,A);m=neon(f)
    if m.max()>0:o=luz(o,m,BR,.95,(8,28));
    o=nev(o,f)
    if m.max()>0 or 239.8<f<259.4:o,_=cola(o,k,A)
    if f<215:v=.62*(1-cl((f-208.4)/6.4))**1.6;o=o*(1-v)+232*v
    if f>288.6:o=vira(o,f)
    return o
# ---------- S5 o branco vira GT3 RS a partir do capô
def cam5(f):return preso('jz',PJ,*pose(f,[(288,512,985,1.05,0),(300,512,985,1.07,0,'l'),(312,518,985,1.09,0,'l'),(315,520,985,1.10,0,'l'),(320.5,640,975,1.16,2),(325,300,960,1.4,5)]),fixo=0.)
PJ=(490,925)
@lru_cache(4)
def _sem(k,c):
    m=cv2.dilate((cv2.resize(cv2.imread(f'c/{k}/{c}_m.png',0),(270,480),interpolation=3)>20).astype(np.uint8),np.ones((9,9)));x=cv2.inpaint(cv2.resize(_im(k,c),(270,480),interpolation=3),m,5,cv2.INPAINT_TELEA);x=cv2.GaussianBlur(x,(0,0),2.);return np.dstack([x,cv2.GaussianBlur(m.astype(f32)*255,(0,0),1.5).astype(np.uint8)])
def sem(o,A,k='orc'):
    """tira o branco da pista, pra não sobrar borda dele atrás do prata"""
    x=cv2.warpAffine(_sem(k,nq(k)),(A@np.diag([4,4,1.]))[:2],(W,H),flags=1).astype(f32);return o*(1-x[...,3:]/255)+x[...,:3]*x[...,3:]/255
def vira(o,f):
    A=cam5(f);q=abre(f,289,297.4,430,1000,5,900);x,al=cola(sem(o,cam4(f)[1]),'jz',A);p=placa('jz',A);o=o*(1-q)+x*q;b=q*(1-q)*4*al[...,None];o=o+(255-o)*(b*.35)
    if f>293.2:q=abre(f,293.2,302.5,540,1040,9,1350);o2=o*(1-q)+p*q;o,_=cola(o2,'jz',A)
    return o
def s5(f):
    if f<315:return s4(f)
    o=placa('jz',cam5(f));v=S(f,321.5,324.2,2);return o*(1-v)+242*v
# ---------- S6 e S7 de lado, frente entrando por baixo, traseira descendo de cima
def cam6(f):return preso('lado',PL,*pose(f,[(322,575,935,1.16,0),(331,566,940,1.18,0,'l'),(346,480,775,1.08,0),(354,476,770,1.09,0,'l'),(362,440,600,1.0,0)]))
def camF(f):return preso('frj',PFJ,*pose(f,[(334,-260,2100,.9,10),(346,72,1455,.97,0),(355,68,1448,1.0,0,'l'),(362,235,1430,1.72,0),(371.5,232,1424,1.77,0,'l'),(378,60,2500,1.9,-16)]),fixo=.5)
def camT(f):return preso('tl',PT,*pose(f,[(355,1350,-420,1.0,14),(362,735,575,1.10,0),(371.5,728,570,1.13,0,'l'),(377.4,520,900,1.42,0),(389.6,530,905,1.36,0,'l'),(395,555,945,1.16,0),(407,560,950,1.10,0,'l'),(413,560,950,.95,0),(434,560,950,.90,0,'l')]))
PL,PFJ,PT=(485,1040),(150,850),(430,900)
def lanterna(o,f,A,g):
    if g<=.01:return o
    B=A@T('tl');Y,X=GR();z=np.zeros((H,W),np.uint8);P=np.array(LANT,float);cv2.polylines(z,[np.int32((B@np.c_[P,np.ones(len(P))].T)[:2].T*16)],False,255,max(2,int(15*np.hypot(A[0,0],A[1,0]))),cv2.LINE_AA,4);m=z.astype(f32)/255;h=bor(m,14)*.9+bor(m,70)*1.5;o=o*(1-.45*np.clip(h,0,1)*g)[...,None]+(np.clip(h,0,1.2)*g)[...,None]*f32([26,14,190]);return o+(255-o).clip(0)*(bor(m,4)*g)[...,None]*f32([.35,.28,1.])
LANT=[(352,882),(430,900),(540,908),(700,906),(900,900),(1080,892)]
def s6(f):
    if f<372:o=placa('lado',cam6(f))
    v=.92*(1-cl((f-324)/11))**1.7
    if v>0:o=o*(1-v)+236*v
    if f>=355.5:
        P=placa('frj',camF(min(f,373.4))) if f<377.6 else None
        if P is not None:
            P=cv2.resize(cv2.GaussianBlur(cv2.resize(P,(270,480),interpolation=3),(0,0),1.6),(W,H),interpolation=1)*.9
            q=abre(f,356.4,361.6,300,1300,11,1200);o=P if f>=372 else o*(1-q)+P*q
    if f>=371.6:
        N=placa('tl',camT(f));q=abre(f,372,377.4,620,900,13,1250);o=N if f>=377.6 else o*(1-q)+N*q
    if f>355:
        a=camT(f)
        if f<377.6:
            o,s=cola(o,'tl',a)
        g=(cl((f-371)/3)*(1-S(f,384.5,390,2)))*(1 if f>375 else .8);o=lanterna(o,f,a,g)
    if 332<f<378:o,_=cola(o,'frj',camF(f))
    return o
# ---------- S9 a S11 dentro do farol, e o carro montado em cima dele
def cam9(f):return preso('fq',FQ[0],*pose(f,[(390.8,640,980,5.6,-34),(397,560,985,2.35,-20),(407,565,960,2.02,-14,'l'),(413.5,568,985,1.52,0),(425,572,985,1.48,1,'l'),(430,560,985,1.04,-5),(444,545,990,1.06,-4,'l'),(449,560,930,1.18,0),(458,565,935,1.21,0,'l'),(464,575,940,1.30,2)]))
def cam10(f):return preso('ct',(276,628),*pose(f,[(426,560,985,1.35,8),(431.5,410,975,1.22,0),(442,405,975,1.26,0,'l'),(447,560,935,1.4,-6)]))
def s9(f):
    if 431.4<f<443.6:return placa('ct',cam10(f))
    A=cam9(f);o=placa('fq',A)
    if f<431.5:
        m=elipse('fq',*FQ,A,1.02);I=s6(f);I=funda(I,m);o=o*(1-m)+I*m;aro=np.clip(elipse('fq',*FQ,A,1.05)-m,0,1);o=o+(245-o).clip(0)*aro*.75
        if f>405.6:
            k=mix(mix(.10,.44,sai(f,405.6,410.6)),mix(.66,1,S(f,424.5,430.6)),S(f,410,414.5));o=peca(o,'fq',FQ,A,k,-50*(1-k),cl((f-405.6)/1.5))
    if 427<f<431.5:q=abre(f,427.4,431.3,560,985,15,1200);o=o*(1-q)+placa('ct',cam10(f))*q
    if 443<f<448:q=1-abre(f,443.4,447.4,560,935,17,1200);o=o*(1-q)+placa('ct',cam10(f))*q
    if f>443.4:o=monta(o,f)
    return o
def cam12(f):return preso('fr',PFR,*pose(f,[(440,538,1085,1.06,0),(463,538,1085,1.10,0,'l'),(481,540,1080,1.03,0,'l'),(500,540,1075,1.0,0,'l'),(512,540,1040,.80,0),(540,540,1040,.78,0,'l')]))
PFR=(530,1036)
CAPO=np.array([(352,975),(700,975),(676,1000),(640,1062),(420,1062),(384,1000)],float)
@lru_cache(2)
def partes(c):
    t=T('fr',c);p=(t@np.c_[CAPO,np.ones(len(CAPO))].T)[:2].T;z=np.zeros((H,W),np.uint8);cv2.fillPoly(z,[np.int32(p)],255);capo=cv2.GaussianBlur(z,(0,0),1.6).astype(f32)/255;y=(t@[530,975,1])[1];Y,_=GR();baixo=np.clip((Y-y)/3+.5,0,1)*(1-capo);return capo,baixo,1-np.clip(capo+baixo,0,1)
def monta(o,f):
    A=cam12(f);cp,bx,tt=partes(nq('fr'));Z=lambda im,a:cola(o,'fr',A,1,1,im,a)
    def poe(o,mk,a,dy=0):
        if f<a:return o
        g=np.exp(-max(0,f-a-.8)/3.6);B=M(540,1000,540,1000+dy*(1-sai(f,a,a+3)),(1+.10*(1-sai(f,a,a+3)))*(mix(1.6,1,S(f,449.6,452.6)) if a<446 else 1))@A;x,al=cola(o,'fr',B,cl((f-a)/1.2),1.05+.75*(a<446)*(1-cl((f-457)/6)),mk,.92*g)
        if 1:h=bor(al,26);x=x+(255-x).clip(0)*(h*(1-al)*(1.2*g+(.6 if a<446 else .22)*(1-cl((f-459)/4))))[...,None]
        return x
    o=poe(o,cp,444.2,-60);o=poe(o,bx,451.8,50)
    if f>459.6:
        q=abre(f,459.6,463.2,540,900,19,1200);N=placa('fr',A);y=poe(o*(1-q)+N*q,tt,459.4,0);o=y if q.min()<1 else (y if f<472 else N);
        if q.min()<1:o=poe(poe(o,cp,444.2),bx,451.8)
    return o
def onda(o,f):
    k=np.exp(-max(0,f-463)/6.5)*cl((f-462)/1.5)
    if k<.02:return o
    Y,X=GR();u=(X-540)/300;dx=9*k*np.sin(Y/47+f*.9);dy=26*k*np.sin(u*2.2+f*.55)*np.exp(-((Y-1080)/420)**2);o=cv2.remap(o.astype(f32),(X+dx).astype(f32),(Y+dy).astype(f32),1,borderMode=4);b=np.exp(-((np.hypot(X-540,(Y-1150)*1.3)-(f-462)*95)/60)**2)*k*.22;return o+(255-o).clip(0)*b[...,None]
def s12(f):
    if f<472:o=monta(placa('fr',cam12(f)),f)
    else:o=placa('fr',cam12(f))
    if f<490:o=onda(o,f)
    if f>479.5:o=roda_p(o,f)
    return o
# ---------- S13 pneu, roda que encaixa, S14 letreiro
def cam13(f):return preso('dh',RODP[0],*pose(f,[(479.5,545,1000,3.5,10),(486.5,540,1010,1.56,3),(494,538,1010,1.42,2,'l'),(499,532,1010,1.24,0),(511,528,1005,1.18,0,'l'),(518,512,985,1.0,0),(527,510,985,.98,0,'l'),(531,525,985,1.12,0),(537.4,540,1080,4.6,8)]))
def roda_p(o,f):
    A=cam13(f);m=elipse('dh',*RODP,A);x=placa('dh',A)
    if f<527:I=o
    else:I=s14(f)
    if 517.9<f<527:return x
    r=x*(1-m)+funda(I,m)*m
    if 491<f<518:k=mix(mix(.02,.40,sai(f,491,498)),1,S(f,510.5,517.9));r=peca(r,'dh',RODP,A,k,-75*(1-k)+(f-491)*1.2*(k<1)*(1-S(f,510,517.9)),cl((f-491)/1.5))
    if f>=527:
        k=1-cl((f-527)/3)
        if k>0:r=peca(r,'dh',RODP,A,mix(.80,1,k),40*(1-k),k)
    return r
def cam14(f):return preso('tb',PTB,*pose(f,[(526,560,960,.96,0),(530,560,960,1.0,0,'l'),(538,560,965,1.14,0),(553,545,968,1.20,0,'l'),(560,470,900,1.55,-7)]))
PTB=(540,900)
def s14(f):
    A=cam14(f);o=placa('tb',A);b=bloco(NOME);w=b.shape[1]-240;q=790/w;B=A@T('tb')@M(b.shape[1]/2,120+230,525,1530,q,-1.5);a=pos(b[...,3],B);Y,X=GR();sh=np.roll(bor(a,14),16,0);p=(B@[b.shape[1]/2,350,1])[:2];s=np.hypot(A[0,0],A[1,0]);ch=np.exp(-((Y-p[1]-6)/(26*s))**2)*np.exp(-((X-p[0])/(470*s))**6);o=o*(1-.55*np.clip(sh+ch,0,1))[...,None]
    c=cv2.warpAffine(b,B[:2],(W,H),flags=1 if q>.6 else 3).astype(f32);return o*(1-a[...,None])+c[...,:3]*a[...,None]
def s13(f):return roda_p(placa('fr',cam12(f)) if f<519 else None,f) if f<537 else s14(f)
# ---------- S15 a S19 cortes rápidos, cada um chega com um golpe de câmera
def corte(k,p,X,Y,s,r,a,b,dx,dy,z=1.35):
    def g(f):
        u=1-sai(f,a,a+3.2);v=ent(f,b-2.2,b);A=preso(k,p,X+dx*u-dx*.8*v,Y+dy*u-dy*.8*v,s*(1+(z-1)*u)*(1+.05*(f-a)/(b-a))*(1+.18*v),r+5*u*(1 if dx>=0 else -1),fixo=1);return placa(k,A)
    return g
s15=corte('frb',(530,1050),540,1040,1.18,0,558,566,0,-160,1.7)
s16=corte('pn',(556,1006),540,960,1.25,0,566,577,260,120)
s17=corte('rv',(330,700),560,900,1.35,0,577,585,-240,100)
s18=corte('ae',(540,960),540,960,1.06,0,585,593,0,-240)
_19=corte('vl',(540,960),540,960,1.06,0,593,602,-220,0)
def s19(f):
    o=_19(f)
    if f>594:
        X,Y,s,r=pose(f,[(593.8,1750,1400,.78,12),(597.6,770,1150,.94,5),(600.6,563,986,1.02,2)]);c=0;p=T('far',0)@[*PF,1];im=_pm('far',0);q=im.shape[1]/W;x=cv2.warpAffine(im,(M(p[0],p[1],X,Y,s,r)@np.diag([1/q,1/q,1]))[:2],(W,H),flags=1).astype(f32);a=x[...,3:]/255;o=o*(1-a)+x[...,:3]*mix(.80,.92,cl((f-596)/4))
    return o
CENAS=[(-1,s1),(71.2,s2),(133.5,lambda f:s3(f)),(209,s4),(300,s5),(324.2,s6),(390.8,s9),(463.2,s12),(490,s13),(558,s15),(566,s16),(577,s17),(585,s18),(593,s19)]
CORTES=[258.8,281.5,324.2,558,566,577,585,593]
RAP=[(60,74),(82,93),(98,119),(122,141),(157,191),(186.5,192),(203,209.5),(222.5,228.5),(239,243.5),(247.5,251.5),(255.8,262.4),(268.5,273),(280,303),(313,324.2),(337,344),(355,363),(371,378),(389,398),(405,415),(424.5,432),(442,450),(451,454),(459,466),(479,500),(510,518.5),(526.5,539),(552,562),(563.5,570),(574.5,581),(582.5,589),(590.5,600.6),(0,1)]
