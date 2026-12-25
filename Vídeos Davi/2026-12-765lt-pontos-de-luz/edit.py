"""McLaren 765LT · pontos de luz, v2. Uso: SAIDA=out2 SUB=1 python3 edit.py A B PASSO
Música contínua, carro sempre na tela, cada passagem com um movimento diferente, cortes secos no meio."""
import cv2,numpy as np,os,sys
import edit_v1 as v1
from edit_v1 import W,H,SUB,F,NPT,OUT,sm,splat,rotM,ruido,RA,RD,PO,PB,CH,LE,gra,VIN,PL
B=[round((4.803+.5769*k)*60) for k in range(16)];N=858;T0=B[0]
PL['frente']=(220,1900,1040,.485,440,293,0)
# plano, começo, câmera (giro, inclinação, aproximação) no começo e no fim do trecho, entrada, duração da entrada
SEG=[('frente',B[0],(9,1,1.05),(-7,0,1.0),None,0),
     ('lado',B[4],(8,0,1.0),(-4,0,1.045),'varre',46),
     ('roda',B[6],(5,0,1.0),(1,0,1.07),'corte',0),
     ('escape',B[7],(-7,0,1.07),(-2,0,1.0),'corte',0),
     ('asa',B[8],(6,1,1.0),(-3,0,1.06),'corte',0),
     ('cabine',B[10],(-7,0,1.0),(3,0,1.05),'areia',46),
     ('tras',B[12],(8,0,1.05),(0,0,1.0),'gira',46),
     ('farol',B[13],(-5,0,1.0),(3,0,1.09),'corte',0),
     ('frente',B[15],(-8,1,1.03),(-1,0,1.0),'olho',50)]
FE=B[15]+16   # começa a se desfazer
def fim(i):return SEG[i+1][1] if i+1<len(SEG) else N
def camera(i,t):
    n,a,c0,c1,_,_=SEG[i];u=(t-a)/(fim(i)-a)
    if u>0:u=1-(1-min(u,1))**1.6 if SEG[i][4]=='corte' else u
    return tuple(p+(q-p)*u for p,q in zip(c0,c1))
def qual(t):
    k=-1
    for i,s in enumerate(SEG):
        if t>=s[1]:k=i
    return k
_f={}
def campo(tp,P,lado):
    """ordem em que cada lugar sai (0) ou chega (1): devolve rank por ponto, permutação e mapa por pixel"""
    ch=(tp,id(P),lado)
    if ch in _f:return _f[ch]
    y,x=np.mgrid[0:P.th:4,0:P.tw:4].astype(np.float32);x-=P.tw/2;y-=P.th/2;px,py=P.p[:,0]/(1+P.p[:,2]/F),P.p[:,1]/(1+P.p[:,2]/F)
    def g(x,y):
        if tp=='varre':return x+.18*y
        if tp=='areia':return (y+.12*x)*(1 if lado=='sai' else -1)
        if tp=='gira':return (np.arctan2(y-40,x)+np.pi*.75+np.hypot(x,y-40)/230)%(2*np.pi)
        cx,cy=((250,0) if lado=='sai' else (-40,60));return np.hypot(x-cx,(y-cy)*1.1)
    v=g(px,py)+0.;s=np.ptp(v);v=v+np.random.default_rng(2).normal(0,.012,NPT)*s
    o=np.argsort(v);q=np.linspace(0,1,257);tab=np.quantile(v,q);m=np.interp(g(x,y),tab,q).astype(np.float32)
    m=cv2.resize(m,(P.tw,P.th));m+=np.random.default_rng(4).normal(0,.012,m.shape).astype(np.float32)
    _f[ch]=(o,m);return _f[ch]
R0=np.arange(NPT,dtype=np.float32)/NPT;AT=.60;VO=1-AT   # atraso entre o 1º e o último ponto; tempo de voo
def solido(i,t,masc=None,ganho=1.,luz=None):
    P=v1.plano(SEG[i][0] if i>=0 else 'frente');y,p,z=camera(i,t) if i>=0 else cam_ini(t);R=rotM(y,p)
    v,u=np.mgrid[0:1920:4,0:1080:4].astype(np.float32);u=u-540;v=v-960;x,yv=u/z,v/z
    for _ in range(8):
        Z=cv2.remap(P.Z,(x+P.tw/2).astype(np.float32),(yv+P.th/2).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);X=x*(1+Z/F);Y=yv*(1+Z/F)
        a=(R[0,0]*X+R[0,1]*Y+R[0,2]*Z)*z;b=(R[1,0]*X+R[1,1]*Y+R[1,2]*Z)*z;c=(R[2,0]*X+R[2,1]*Y+R[2,2]*Z)*z;q=F/(F+c);x=x-(a*q-u)*.85/z;yv=yv-(b*q-v)*.85/z
    M=np.float32([[4/SUB,0,0],[0,4/SUB,0]]);mx,my=(cv2.warpAffine(k.astype(np.float32),M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE) for k in(x+P.tw/2,yv+P.th/2))
    col=cv2.remap(P.col,mx,my,cv2.INTER_CUBIC);A=cv2.remap(P.sol,mx,my,cv2.INTER_LINEAR);br=0
    if masc is not None:
        m,lim,sai=masc;r=cv2.remap(m,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);d=(r-lim) if sai else (lim-r)
        A=A*np.clip(d/.018+.5,0,1);br=np.exp(-np.clip(d,0,None)/.03)*1.1     # brasa na beirada
    xx,yy=v1.xx,v1.yy;lum=col.max(2)
    if luz is not None:br=br+.6*np.exp(-(((xx/W*.8+yy/H*.45)-luz)/.085)**2)*np.clip(lum*2.2-.12,0,1)
    return np.clip(col*(ganho+br)[...,None] if np.ndim(br) else col*ganho,0,3),A
def cam_ini(t):
    u=np.clip(t/T0,0,1);e=1-(1-u)**2
    y=66*(1-e)**1.1+9*e-20*np.sin(np.pi*sm((t-150)/138))*.55
    return y,-12*(1-e)+e,1+.6*(1-sm(t/130))**1.5+.10*sm((t-190)/98)
def chao(img,t,w,yc,cam,va):
    if va<.02:return
    y,p,z=cam;c=CH.copy();r=np.hypot(c[:,0],c[:,2]*.8-100);h=np.zeros(len(c),np.float32);b=h.copy()
    for j,k in enumerate(B):
        d=t-k
        if 0<=d<80 and j in(0,4,5,10,11,12,15):q=np.exp(-((r-120-d*34)/110)**2)*np.exp(-d/34);h+=q*58;b+=q*2.2
    c[:,1]=yc-h;q=c@rotM(y,p).T*z;far=np.exp(-np.clip(c[:,2],0,None)/1700)*np.exp(-(c[:,0]/1500)**2);near=np.exp(-((c[:,0]/620)**2+(c[:,2]/520)**2))
    k=np.clip(near+b,0,1)[:,None];co=np.float32([.62,.72,.86])*(1-k)+np.float32([.18,.42,1.])*k
    splat(img,q.astype(np.float32),co.astype(np.float32),((.75*far+.4*near+b*far*1.9)*va*w*1.5).astype(np.float32),W,H,SUB,F)
def letras(img,t,w,cam,va,esc=None,sobe=0.):
    if va<.03:return
    d=min([t-k for k in B if t>=k] or [99]);ac=.42+.75*np.exp(-d/10.)
    if esc is not None:ac=ac*sm((esc-LE[:,0])/70)
    L=LE*1.23;L=L+RD[:len(LE)]*(1-va)*160;L[:,1]-=265+sobe;L[:,2]+=600
    q=L@rotM(cam[0]*.45,cam[1]).T;splat(img,q.astype(np.float32),np.float32([[.62,.78,1.]]).repeat(len(LE),0),(ac*va*w*4.6*(.7+.4*RA[:len(LE)])).astype(np.float32),W,H,SUB,F)
def poeira(img,t,w,cam):
    d=PO.copy();d[:,1]-=t*.7;d[:,2]=(d[:,2]-t*3.2+2200)%4800-2200;d[:,1]=(d[:,1]+1900)%3400-1900;q=d@rotM(cam[0],cam[1]).T
    splat(img,q.astype(np.float32),np.float32([[.35,.55,1.]]).repeat(len(d),0),(PB*.9*w*float(sm(min(1,(N-t)/20)))*sm((d[:,2]+2200)/400)).astype(np.float32),W,H,SUB,F)
def trans(img,t,w,i):
    """voo do plano i-1 pro plano i"""
    tp,D=SEG[i][4:6];p=(t-(SEG[i][1]-D))/D;A,C=v1.plano(SEG[i-1][0]),v1.plano(SEG[i][0]);oa,_=campo(tp,A,'sai');oc,_=campo(tp,C,'entra')
    g=(p-AT*R0)/VO;viv=(g>-.05)&(g<1.12);g=np.clip(g[viv],0,1);oa,oc=oa[viv],oc[viv]
    ca,cc=camera(i-1,t),camera(i,t);Pa=(A.p[oa]@rotM(*ca[:2]).T)*ca[2];Pc=(C.p[oc]@rotM(*cc[:2]).T)*cc[2]
    e=(g*g*(3-2*g))[:,None];s=np.sin(np.pi*g)[:,None];ra=RA[viv][:,None];rd=RD[viv];P=Pa*(1-e)+Pc*e
    if tp=='varre':P=P+s*(np.float32([90,0,-420])*(.4+ra)+rd*34+ruido(Pa,t*.03)*70)
    elif tp=='areia':P=P+s*(np.float32([0,520,-60])*(.35+.65*ra)+rd*np.float32([70,18,70]))
    elif tp=='gira':
        an=(1-e[:,0])*0+s[:,0]*1.15;c_,s_=np.cos(an),np.sin(an);x,y=P[:,0].copy(),P[:,1].copy();k=1+.25*s[:,0];P=P.copy();P[:,0]=(x*c_-y*s_)*k;P[:,1]=(x*s_+y*c_)*k;P=P+s*(np.float32([0,0,-300])*ra+rd*30)
    else:
        P=P+s*(np.float32([0,0,-1500])*ra**1.6+rd*60);P[:,:2]*=1+.25*s
    co=A.c[oa]*(1-e)+C.c[oc]*e;f=sm((g+0.0)/.08)*(1-.0*g)
    splat(img,P.astype(np.float32),co.astype(np.float32),((1.15+.5*s[:,0])*f*w*1.25).astype(np.float32),W,H,SUB,F)
def camada(img,t,w):
    k=qual(t)
    if k<0:
        cam=cam_ini(t);y,p,z=cam;R=rotM(y,p);A=v1.plano('frente');poeira(img,t,w,cam);chao(img,t,w,A.ch,cam,float(sm((t-120)/60))*(1-.5*float(sm((t-190)/40))))
        v=np.clip((t+60-RA*72)/178,0,1);v=(1-(1-v)**3)[:,None];ini=A.p*2.1+ruido(A.p,t*.03)*620+RD*420;an=(1-v[:,0])*2.6;c,s=np.cos(an),np.sin(an);x=ini[:,0]*c-ini[:,2]*s;zz=ini[:,0]*s+ini[:,2]*c;ini=np.stack([x,ini[:,1],zz],1)
        P=ini*(1-v)+A.p*v;X=A.p[:,0];s1=np.exp(-((X-(-900+t*12))/95)**2)+np.exp(-((X-(2100-t*13))/85)**2)
        q=sm((t-184)/26)                 # trecho baixo da música: só o contorno, e a luz passa devagar
        s2=np.exp(-((X-(-620+(t-196)*14.5))/75)**2)*(t>196)
        peso=(.42+1.7*s1*(t>20))*(.8+2.6*(1-sm(t/80)))*(1-q)+q*(.30+3.2*s2+.9*sm((t-262)/26))
        splat(img,(P@R.T*z).astype(np.float32),A.c,(peso*w*1.25).astype(np.float32),W,H,SUB,F);return
    n=k+1 if k+1<len(SEG) and SEG[k+1][5] and t>=SEG[k+1][1]-SEG[k+1][5] else None
    A=v1.plano(SEG[k][0]);cam=camera(k,t);poeira(img,t,w,cam)
    if n is None:e=0.;C=A;cn=cam
    else:e=float(sm((t-(SEG[n][1]-SEG[n][5]))/SEG[n][5]));C=v1.plano(SEG[n][0]);cn=camera(n,t)
    va=(A.ch is not None)*(1-e)+(C.ch is not None)*e;mc=tuple(a*(1-e)+b*e for a,b in zip(cam,cn));yc=C.ch if A.ch is None else A.ch if C.ch is None else A.ch*(1-e)+C.ch*e
    vs=1-sm((t-FE)/22) if k==len(SEG)-1 else 1.
    if yc is not None:chao(img,t,w,yc,mc,va*vs);nl=lambda i:SEG[i][0] in('frente','lado');vl=nl(k)*(1-e)+(nl(n)*e if n is not None else 0);letras(img,t,w,mc,vl*vs,esc=-640+(t-B[0]-2)*52 if k==0 else None)
    if n is not None:trans(img,t,w,n)
    elif k==len(SEG)-1 and t>=FE:
        g=(t-FE)/(N-FE);q=np.clip(g*1.6-(A.p[:,0]+500)/1000*.45+.0-RA*.12,0,1)[:,None];P=A.p+(ruido(A.p,t*.03)*300+np.float32([300,-460,-260])+RD*130)*q**1.5;y,p,z=cam
        splat(img,(P@rotM(y,p).T*z).astype(np.float32),A.c,(1.1*(q[:,0]>0)*(1-q[:,0])**1.1*w*1.25).astype(np.float32),W,H,SUB,F)
    else:   # beirada do quadro original fica em pontos
        a=np.clip(1-A.a*1.4,0,1);y,p,z=cam;splat(img,(A.p@rotM(y,p).T*z).astype(np.float32),A.c,(.42*a*w*1.25).astype(np.float32),W,H,SUB,F)
def poe(img,S):
    c,A=S;A=A[...,None];return img*(1-A*.95)+c*A
def quadro(t):
    img=np.zeros((H,W,3),np.float32);k=qual(t);n=k+1 if 0<=k<len(SEG)-1 and SEG[k+1][5] and t>=SEG[k+1][1]-SEG[k+1][5] else None
    m=4 if (k<0 or n or t>=FE) else 1
    for j in range(m):camada(img,min(t+j/m*.7,t+.99),1/m)
    # ponto empilhado não estoura em branco: segura o brilho e guarda a cor
    mx=img.max(2,keepdims=True)+1e-6;img=img*np.where(mx>.45,(.45+.47*(1-np.exp(-(mx-.45)/1.1)))/mx,1.)
    if k>=0:
        i=SEG[k];f=t-i[1];g=1+.38*np.exp(-f/4.)*(1. if i[4]!='corte' else .55)
        # luz correndo pela lataria: uma vez por batida longa, alternando a duração
        lz=None
        for b in(B[1],B[2]+8,B[5],B[8]+12,B[11],B[14]):
            if 0<=t-b<34:lz=-.35+(t-b)/34*1.8
        if n:
            D=SEG[n][5];p=(t-(SEG[n][1]-D))/D;tp=SEG[n][4]
            img=poe(img,solido(k,t,(campo(tp,v1.plano(i[0]),'sai')[1],p/AT,True),1.,lz))
            if p>VO:img=poe(img,solido(n,t,(campo(tp,v1.plano(SEG[n][0]),'entra')[1],(p-VO)/AT,False)))
        elif k==len(SEG)-1 and t>=FE:
            P=v1.plano(i[0]);x=(np.arange(P.tw,dtype=np.float32)-P.tw/2+500)/1000*.45+.05;mp=np.broadcast_to(x,(P.th,P.tw)).copy()+np.random.default_rng(4).random((P.th,P.tw)).astype(np.float32)*.10
            img=poe(img,solido(k,t,(mp,(t-FE)/(N-FE)*1.6,True)))
        else:img=poe(img,solido(k,t,None,g,lz))
    b=cv2.resize(img,(W//4,H//4),interpolation=cv2.INTER_AREA);b1=cv2.GaussianBlur(np.clip(b-.25,0,2),(0,0),5/SUB+.6);b2=cv2.GaussianBlur(np.clip(b-.15,0,2),(0,0),22/SUB+1)
    img=img+cv2.resize(b1,(W,H))*.28+cv2.resize(b2,(W,H))*.24;img=img*VIN;img=np.where(img>.72,.72+(1-np.exp(-(img-.72)/.28))*.28,img)
    img=img+gra[t%8][...,None]*(.4+img.mean(2,keepdims=True))
    if t>N-8:img=img*(N-1-t)/7
    return (np.clip(img,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    a,b,p=map(int,sys.argv[1:4]);os.makedirs(OUT,exist_ok=True)
    for t in range(a,min(b,N),p):cv2.imwrite(f'{OUT}/{t:05d}.png',quadro(t),[cv2.IMWRITE_PNG_COMPRESSION,1])
