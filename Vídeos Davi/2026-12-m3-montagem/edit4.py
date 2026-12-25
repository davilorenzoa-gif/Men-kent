"""BMW M3 · a montagem 4.0 = 3.0 + montagem nas batidas de ar (a cada 0,315 s) + câmera que nunca congela + clipe sem pulso de nitidez.
SAIDA=out4 SUB=1 python3 edit4.py A B PASSO"""
import edit3 as y,edit2 as x,edit as e,cv2,numpy as np,os,sys
from edit import W,H,SUB,FPS,G,lisa,L,f32
N=e.N
# ---------- montagem: chassi assenta no 1º ar (0,155) e uma peça por batida
BAT=dict(frente=.465,teto=.580,lado=.780,rodas=1.095);FAROL=(1.425,1.655)      # 4.1: pronto em 1,1 s; os faróis acendem nos dois graves antes do corte
def entra(t,tb,dur):
    u=(t-(tb-dur))/dur;return max(0,u)**1.8 if u<1 else 1+.010*np.sin((t-tb)*30)*np.exp(-(t-tb)*16)
def S0(t):
    v=e.vista('S0',t);final=lisa((t-1.095)/.10);M,o=e.rua(v,t,'x',.10+.42*lisa(t/.55)+.46*final,.55+.45*lisa(t/.35))
    c=1-(1-min(t/.30,1))**3.2;i=int(round(39*c));dy=330*(1-min(t/.26,1))**3.0;op=lisa(t/.05);falta=1-final
    o=e.sombra(o,M,560,1262,400,34,.75*op*max(0,1-dy/200))
    if t<1.25:o=e.poe(o,e.chassi(i),M@e.T(0,dy),1080,op*min(1,falta*6))
    for k,(dx,yy,r,s) in dict(frente=(-760,-60,-8,1.12),teto=(40,-620,4,1.10),lado=(720,-30,6,1.12),rodas=(0,240,0,1.)).items():
        u=entra(t,BAT[k],.115)
        if u<=0:continue
        d=1-u;o=e.poe(o,e.corte('tres',k),M@e.T(dx*d,yy*d,1+(s-1)*d,r*d),1080,min(1,u*4),.80+.25*final)
    for k,tb in BAT.items():
        if 0<=t-tb<.18:a,b=dict(frente=(400,1130),teto=(660,985),lado=(790,1090),rodas=(600,1270))[k];o=e.brilho(o,e.pt(M,a,b),80,f=.85*np.exp(-(t-tb)/.055))
    if 1.11<t<1.42:o=e.varre(o,M,(t-1.11)/.28)
    if t>=FAROL[0]:
        g=lisa((t-FAROL[0])/.03);b=.42*g+.75*g*np.exp(-(t-FAROL[0])/.07)+(.85*np.exp(-(t-FAROL[1])/.08) if t>=FAROL[1] else 0)
        for q in((212,1090),(452,1140)):o=e.brilho(o,e.pt(M,*q),58,f=b)
    return o
# ---------- câmera: cada batida dá um empurrão curto pra dentro, e o fundo do movimento nunca é zero
P=y.P;P.update(S1=(G(0),G(1),(500,915,L(1.46),-2),(625,865,L(1.10),.5)),S2=(G(1),G(2),(535,1030,L(1.06),0),(585,1010,L(1.32),0)),S3=(G(2),G(3),(535,955,L(1.00),0),(552,995,L(1.28),0)),
  S6=(G(4),G(6),(600,965,L(1.06),0),(640,945,L(1.36),0)),S7=(G(6),G(7),(545,1030,L(1.30),0),(545,1030,L(1.46),0)),S9=(G(9),G(10),(500,1040,L(1.46),-2.5),(570,1040,L(1.16),0)))
_v=y.vista
def vista(k,t):
    if k=='S0':
        c=1-(1-min(t/.36,1))**3;z=L(1.36-.24*c)+.05*max(0,t-.3)+sum(.030*lisa((t-b+.03)/.16) for b in (*BAT.values(),*FAROL));return np.array([560,1050,z,0.])
    v=_v(k,t)
    if k=='S7':v=v-np.array([0,0,.36*np.exp(-(t-G(6))/.15) if t>=G(6) else .36,0])      # segue vindo depois de atravessar a lanterna
    return v
e.vista=vista
def p7(v,cc,s):
    u=.5-np.sin(np.arcsin(np.clip(1-2*s,-1,1))/3) if s<1 else 1.;q=u*u
    v=np.array([545,1040,L(.80),-20])*(1-q)+vista('S7',G(6))*q if s<1 else v;k=(1-s)**1.6;M=x.mat0('frente',v)
    if cc is not None:M=np.array([[1,0,np.clip(cc[0]+30/SUB-W/2,-W*.6,W*.6)*k],[0,1,np.clip(cc[1]-H/2,-H*.4,H*.4)*k],[0,0,1.]])@M
    return e.desenha(e.chapa('frenteL'),x.K[0]@M@np.array([[1,0,-420],[0,1,0],[0,0,1.]]),1500).astype(f32)
e.plano7=p7
def vai(t,b,a,c):return lisa((t-(b-a))/(a+c))
def dupla(t):
    """7,72 recua e aparece o da esquerda; 8,13 vai nele; 8,56 a traseira entra; 9,40 vai pra ela. Um movimento emenda no outro"""
    a=t-G(7);v=vista('S7',t if t<G(7)+.4 else G(7)+.4);u=vai(t,G(7)-.04,.27,.31);h=vai(t,8.13,.19,.29);r=vai(t,G(8),.23,.33);f=vai(t,G(9),.24,.26)
    v=v*(1-u)+np.array([330,1010,L(1.03),0])*u;v=v+np.array([-215,35,.27,-1.5])*h;v=v+np.array([470,5,.02,1.5])*r;v=v+np.array([590,0,.38,0])*f
    k=max(0,t-G(7)+.1);v=v+np.array([34*k*(1-2.0*h*(1-r)),0,.11*k,0])
    M=e.mat('frente',v);o=e.desenha(e.chapa('frenteL'),M@np.array([[1,0,-420],[0,1,0],[0,0,1.]]),1500).astype(f32);s=vai(t,G(7)-.02,.20,.28)
    if s>0:X=M@e.T(-560+(1-s)*-620-130*r-26*k,72,1.42,0,(560,1262));o=e.sombra(o,X,520,1258,390,26,.8);o=e.poe(o,e.corte('tres',None,True),X,1080)
    if r>0:
        q=vai(t,G(9),.24,.24);Z0=M@e.T(690-90*max(0,t-G(8))+900*(1-r),150,1.42,0,(560,1262));Z=Z0*(1-q)+e.mat('tras',vista('S9',max(t,G(9))))*q;o=e.sombra(o,Z,560,1262,400,30,.8*(1-q));o=e.poe(o,e.corte('tras'),Z,1080)
        if q>0:o=o*(1-q)+e.desenha(e.chapa('tras'),Z,1080).astype(f32)*q
    return o
def portal(t):
    a,b,c=G(10),G(11),G(11.5);z=max(0,t-(a-.24));u=1-np.exp(-(z/.23)**1.7);sai=max(0,(t-(c-.30))/.36);d=max(0,t-a)
    v=np.array([1062,612-49*u,L(5.4)*(1-u)+(L(1.80)+.30*max(0,t-G(10.5)))*u,4*(1-u)]);v[2]+=1.45*min(1,sai)**2.4;giro=-190*np.exp(-d/.30)+26*d
    if t<G(10.5):
        fecha=lisa((t-(a+.14))/.32);I=e.desenha(e.chapa('tras'),e.menor(e.mat('tras',vista('S9',t)),1-.36*lisa((t-(a-.24))/.6),v),1080).astype(f32) if fecha<1 else 0
        return e.roda(v,giro,1.02*(1-fecha),I)
    ab=lisa((t-(b-.14))/.32);k=lisa((t-(c-.30))/.36);I=e.desenha(e.chapa('emb'),e.menor(e.mat('emb',e.vemb(t)),.52+.10*max(0,t-b)/.42*(1-k)+.48*k,v),1920).astype(f32) if ab>0 else 0
    return e.roda(v,giro+80*ab,1.02*ab,I)
# ---------- quadro intermediário do clipe com mistura sempre igual (meio a meio, os dois alinhados): mistura que varia pulsa a nitidez
def alvo(d,s,M):
    i,u,sal=x.real(s);f=x.fluxo(d,i);R=np.linalg.inv(M);Y,X=x.e_grid();a=(R[0,0]*X+R[0,1]*Y+R[0,2]).astype(f32);b=(R[1,0]*X+R[1,1]*Y+R[1,2]).astype(f32);F=cv2.remap(f,a,b,1,borderMode=cv2.BORDER_REPLICATE);w=.5;o=0
    if w<1:o=o+(1-w)*cv2.remap(x.q(d,i),(a-F[...,0]*u).astype(f32),(b-F[...,1]*u).astype(f32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101).astype(f32)
    if w>0:o=o+w*cv2.remap(x.q(d,i+1),(a+F[...,0]*(1-u)).astype(f32),(b+F[...,1]*(1-u)).astype(f32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101).astype(f32)
    return np.clip(o,0,255)
x.alvo=alvo
x.q=__import__('functools').lru_cache(10)(lambda d,i:x.qual(d,i,cv2.imread(f'f/Wn/{i:04d}.png' if os.path.exists(f'f/Wn/{i:04d}.png') else f'f/{d}/{i:04d}.jpg')))      # quadros com nitidez nivelada (nivela.py)
Z,clipe=y.Z,y.clipe
for i,(t0,fn,s,en) in enumerate(y.C):
    if fn is e.S0 or t0==0:fn=S0
    elif fn is e.dupla:t0,fn=G(7)-.31,dupla
    elif fn is e.portal:fn=portal
    elif t0==G(9)+.20:t0=G(9)+.24
    elif t0==G(13):fn=lambda t:clipe(t,G(13),G(14),584,617,Z(1015,2.00,1.5),Z(1085,1.84,-.5))
    elif t0==G(14):fn=lambda t:clipe(t,G(14),G(15),455,488,Z(1130,2.02,2),Z(1080,1.84,-1),True)
    elif t0==G(15):fn=lambda t:clipe(t,G(15),G(16),666,697,Z(1070,1.98,-2),Z(1015,1.84,.5))
    y.C[i]=(t0,fn,s,en)
def desvio(k,t):
    """chegada em dois tempos: freia forte e continua assentando; saída começa antes, devagar"""
    p=np.zeros(4);C=y.C
    if C[k][3]:a=max(0,t-C[k][0]);p=p+np.array(C[k][3],float)*(.80*np.exp(-a/.085)+.30*np.exp(-a/.30))
    if k+1<len(C) and C[k+1][2]:u=np.clip((t-(C[k+1][0]-.22))/.22,0,1);p=p+np.array(C[k+1][2],float)*(.18*u**2+.90*u**5)
    if G(5)-.1<t<G(6)+.1:p=p+np.array([0,0,.20,-7.])*np.clip((t-G(5)+.1)/.75,0,1)*(1-lisa((t-G(6)+.28)/.36))      # lanterna: avança devagar em vez de segurar
    return p
y.desvio=desvio
y.RAP[:]=[(0,.32)]+[(b-.13,b+.03) for b in BAT.values()]+[(1.10,1.42)]+[(c[0]-.16,c[0]+.26) for c in y.C if c[2]]+[(G(5)-.2,G(5)+.28),(G(6)-.38,G(6)+.30),(G(7)-.31,G(7)+.27),(7.94,8.42),(G(8)-.23,G(8)+.33),(G(9)-.24,G(9)+.26),(G(10)-.24,G(10)+.5),(G(11)-.14,G(11.5)+.34)]
if __name__=='__main__':
    a,b,p=map(int,sys.argv[1:4]);O=os.environ.get('SAIDA','out4');os.makedirs(O,exist_ok=True)
    fs=[int(i) for i in os.environ['LISTA'].split()] if os.environ.get('LISTA') else range(a,min(b,N),p)
    for f in fs:cv2.imwrite(f'{O}/{f:05d}.png',e.tom(y.frame(f),f),[cv2.IMWRITE_PNG_COMPRESSION,1])
