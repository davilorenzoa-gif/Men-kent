# ref5.py : o refrao, copiado troca por troca do 7720005. x = segundos a partir do corte, na velocidade real dele
import motor as m, cv2, numpy as np
from motor import *
from motor import _c,_faixa
L_=lambda xs,ys:(lambda p,a,b:(lambda x:float(p(np.clip(x,a,b)))))(PC(xs,ys),xs[0],xs[-1])
VO=lambda y,d:float(np.clip(1-y/d,0,1)**2.6); VI=lambda x,d:float(np.clip(1-x/d,0,1)**3.2)
# costura do chicote lateral e borda da cortina vertical, lidas dos quadros dele (fracao da tela)
CHI=L_([-.14,-.10,-.07,-.03,0,.03,.07,.10,.16,.26,.40],[0,.03,.16,.33,.50,.66,.82,.93,.975,.992,1.0]); COR_=L_([-.07,-.03,0,.03,.07,.10,.13],[-.10,.20,.42,.60,.80,.95,1.14])
ACO=dict(laranja=(.00,.62,.62,.30,.45,(-.01,.0,.03),(.34,.80,1.30)),laranja2=(.05,.85,.95,.45,.75,(-.01,0,.03),(.36,.72,1.25)),
fogo=(.08,.88,.92,.55,.34,(-.01,.01,.03),(.34,.92,1.18)),fogo2=(.05,1.0,1.10,.45,.50,(-.01,.01,.03),(.50,.95,1.18)),gelo2=(.02,.80,1.08,.55,.38,(.016,.006,-.004),(1.16,1.05,.90)),
rubro=(.05,1.12,1.15,.55,1.05,(.016,-.004,.004),(.85,.95,1.10)),prata=(.10,.92,1.10,.70,.25,(.014,.004,-.004),(1.10,1.02,.94)),prata2=(.10,1.0,1.15,.65,.40,(.012,.004,-.006),(1.06,1.0,.95)),
dourado=(.06,.95,1.05,.55,.55,(-.01,0,.01),(.45,.90,1.14)),breu=(.06,1.25,1.15,.50,.45,(.014,.004,0),(1.12,1.0,.95)),breu2=(.02,.95,1.10,.50,.35,(.014,.004,0),(1.12,1.0,.95)),brasa2=(.03,.60,.85,.50,.95,(0,-.002,.006),(.70,.95,1.12)))
m.COR.update(ACO)
SEG2=[k(n)+.20 for n in(2,4,6,8,10,12)]
def gesto(s,t):
    x=t-s['t0']; y=s['t1']-t; E=S[s['i']-1]['sai']; Q=s['sai']; dx=dy=ro=0.; u=np.clip(x/s['d'],0,1); z=.10*u
    if E=='vermelho': z+=.40*VI(x,.34)
    elif E=='desce': dy-=.30*VI(x+.02,.26); z+=.16*VI(x,.30)
    elif E=='gira': e=VI(x,.30); z+=.62*e; ro-=17*e; dx+=.10*e; dy+=.10*e
    elif E=='chic': dx+=CHI(x)-1; z+=.30*VI(x+.06,.50)
    elif E=='neg': ro-=7*VI(x,.5)
    elif E=='funde': z+=.22*VI(x+.10,.40); ro-=7*VI(x+.10,.36)
    elif E=='clarao': z+=.10*VI(x,.3)
    elif E=='radial': z+=.34*VI(x+.06,.30)
    elif E=='estouro': e=VI(x,.30); dx+=.62*e; z+=.50*e; ro+=9*e
    elif E=='escuro': e=VI(x,.26); z+=.55*e; ro-=6*e; dx-=.08*e
    elif E=='blocos': z+=.22*VI(x,.30)
    if Q=='desce': dy+=.16*VO(y+.02,.22); z+=.05*VO(y,.24)
    elif Q=='gira': e=VO(y,.24); ro-=11*e; z+=.26*e; dx-=.10*e
    elif Q=='chic': dx+=CHI(-y)+.03*VO(y,.4); z+=.20*VO(y,.36)
    elif Q=='neg': dy+=.10*VO(y,.2); z+=.18*VO(y,.25)
    elif Q=='funde': e=VO(y-.03,.34); z+=.40*e; ro-=9*e; dx+=.04*e
    elif Q=='clarao': z+=.10*VO(y,.2)
    elif Q=='radial': z+=.20*VO(y-.03,.24)
    elif Q=='estouro': e=VO(y,.34); z+=1.05*e; dx+=.42*e; ro+=12*e
    elif Q=='escuro': z+=.42*VO(y,.24)
    for q in SEG2:                              # o segundo bumbo da NOSSA musica: tranco curto
        a=t-q
        if -.04<a<.5 and s['t0']+.05<q<s['t1']-.10: v=float(sm((a+.03)/.045))*np.exp(-max(0,a)/.12); z+=.11*v; ro+=2.5*v*(1 if s['i']%2 else -1)
    a=t-k(15.25)
    if s['n']=='fim' and a>-.03: z+=.20*float(sm((a+.03)/.045))*np.exp(-max(0,a)/.16)
    return dx,dy,ro,z+.45*abs(dx)*(Q!='chic' and E!='chic')
def radial(o,f,cx=.5,cy=.5,n=10,vert=1.):       # borrao de zoom
    if f<.01: return o
    for j in range(2):                          # dois passes = borrao liso
        r=0; g=f if j==0 else f/n
        for q in range(n): e=1/(1+g*q/(n-1)); r=r+cv2.remap(f32(o),f32((xx-cx*W)*(1-(1-e)*vert)+cx*W),f32((yy-cy*W)*e+cy*W),1,borderMode=cv2.BORDER_REFLECT_101)
        o=r/n
    return o
def borra(o,sg):
    if sg*R<.5: return o
    q=cv2.resize(f32(o),None,fx=.5,fy=.5,interpolation=3); return cv2.resize(cv2.GaussianBlur(q,(0,0),max(.3,sg*R/2)),(W,W))
def esticah(o,f):                               # imagem corre de lado: borrao horizontal
    n=int(f*W)|1; return o if n<3 else cv2.blur(cv2.blur(f32(o),(n,1)),(max(1,n//2)|1,1))
def letra(o,s,t,at=0):                          # nome aceso em arco, atras dele (MARCIN no video dele)
    a=float(sm((t-s['t0']-.13)/.10)); 
    if a<=0: return o
    x=t-s['t0']; _,_,ro,zl=gesto(s,t); mk=arcotexto('KAL-EL',540,1440 if s['n']=='desce' else 1395,1180,-90,176,16); e=float(np.exp(.9*zl))*1.02
    mk=cv2.warpAffine(mk,cv2.getRotationMatrix2D((_c,_c),-ro-3+5*x,e),(W,W)); d=cv2.warpAffine(mk,f32([[1,0,0],[0,1,9*R]]),(W,W))
    occ=np.clip((f32(plano(s,t,True))/255-.25)/.5,0,1); q=(1-occ)*a
    o=o*(1-.55*(np.clip(cv2.GaussianBlur(d,(0,0),12*R)*1.3,0,1)*q)[...,None]); o=o*(1-(d*q)[...,None])+f32([92,78,70])*(d*q)[...,None]   # espessura
    h=cv2.GaussianBlur(mk,(0,0),10*R)*.5+cv2.GaussianBlur(mk,(0,0),40*R)*.6; o=o+(h*q)[...,None]*f32([255,225,205])*.45
    return o*(1-(mk*q)[...,None])+f32([255,252,248])*(mk*q)[...,None]
_mem={}
def cena(s,t):
    c=(s['n'],round(t,4))
    if c in _mem: return _mem[c]
    x=t-s['t0']; y=s['t1']-t; o=cor(plano(s,t),s['cor']); E=S[s['i']-1]['sai']
    if s['n'] in('voo','desce'): o=letra(o,s,t)
    if s['sai']=='escuro':                      # reflexo: a copia espelhada entra, fica o par, e a original sai; a cor vai junto
        b=t-k(round((s['t0']+A-14.42)/.9165)+.5); p=float(sm((b+.20)/.34)); g=float(sm((b+.02)/.22))
        if p>0: o=o*(1-p)+o[:,::-1]*p if p<1 else o[:,::-1]
        l=(o@LUM)[...,None]; l=np.clip((l/255-.10)*1.45,0,1.25)**1.05*255; o=o*(1-g)+l*g
    if s['cor'] in('fogo','fogo2'):             # a luz estoura depois do chicote e assenta
        e=L_([-.2,.05,.22,.40,.46,.55,.68,.95],[0,.05,.40,1.0,1.0,.55,.20,.05])(x); o=o*(1+.30*e)+f32([4,40,60])*e*.8*(.25+(o@LUM)[...,None]/255); o=brilho(o,.22+.45*e,160)
    if s['n'] in('espaco','olho'): o=o*(.62+.50*float(sm(x/.8)))
    _mem.clear() if len(_mem)>3 else None; _mem[c]=o; return o
def barril(o,h,cur,c=(0,0,0)):                  # tarjas de cima e baixo, curvas
    d=np.minimum(yy,W-1-yy)-(h+cur*(rx/_c)**2)*W; a=np.clip(d/(5*R)+.5,0,1)[...,None]; return o*a+f32(c)*(1-a)
def lados(o,h,cur):                             # tarjas laterais: a imagem afina no meio
    d=np.minimum(xx,W-1-xx)-(h-cur*(ry/_c)**2)*W; return o*np.clip(d/(6*R)+.5,0,1)[...,None]
def linhas(o,x,n,y):                            # linhas de falha que crescem ate o corte (y = quanto falta)
    if y>.42: return o
    o=o.copy(); g=np.random.default_rng(n//3); p=1-y/.42; cy=(.50+.18*np.sin(p*9))*W; h=max(1,int((1.5+46*max(0,p-.45)**1.5)*R*1.5)); a=int(np.clip(cy,0,W-h-2))
    tr=np.full((h,W,1),235*min(1,.35+p),f32)
    if p>.45: nz=cv2.resize(g.random((max(1,h//4+1),W//8,3)).astype(f32),(W,h),interpolation=0); tr=tr*(.55+.6*nz)
    o[a:a+h]=tr
    if p>.72:
        for _ in range(int(20*(p-.7)/.3)+2): b=int(g.integers(0,W-30*R)); q=int(g.integers(4,40)*R)+1; o[b:b+q]=np.roll(o[b:b+q],int(g.normal(0,120)*R),1)*1.5
    return o
def falha(o,x,n):                               # a cena nova chega quebrada em blocos e se arruma
    e=float(np.clip(1-x/.26,0,1))
    if e<=0: return o
    g=np.random.default_rng(n//2); s0=o; o=o.copy(); bl=esticah(s0,.10*e)
    for _ in range(int(46*e**1.3)+2):
        h=int(g.integers(10,90)*R); w=int(g.integers(140,900)*R); a=int(g.integers(0,W-h)); X=int(g.integers(-60*R,W-120*R)); X0,X1=max(0,X),min(W,X+w)
        q=np.clip(np.arange(X0,X1)+int(g.normal(0,210)*R*e),0,W-1); v=(bl if g.random()<.5 else s0)[a:a+h][:,q]; z=g.random()
        if z<.16: v=v*.15+225
        elif z<.24: v=v*.35
        o[a:a+h,X0:X1]=v
    j=int(16*R*e)+1; o[...,0]=np.roll(o[...,0],j,1); o[...,2]=np.roll(o[...,2],-j,1); return o
def quadro(n,t,s):
    i=s['i']; x=t-s['t0']; y=s['t1']-t; Q=s['sai']; E=S[i-1]['sai']; seg=i>=next(q['i'] for q in S if q['n']=='desce')
    if s['n']=='nome':
        o=m.L_nome(max(t,s['t0']),s); return fecho(o,n,0)
    ant=S[i-1]; prox=S[i+1]; o=None
    # ---- o miolo de cada troca
    if Q=='desce' and y<.07 or E=='desce' and x<.13:
        a,b,z=(s,prox,-y) if Q=='desce' and y<.07 else (ant,s,x); tc=b['t0']; yb=COR_(z); A_=cena(a,min(t,tc)); B_=cena(b,max(t,tc)); A_=radial(A_,.10,.5,.2,8,.15); w=.13
        c=np.clip((yb*W-yy)/(w*W)+.5,0,1)[...,None]; c=c*c*(3-2*c); o=A_*(1-c)+B_*c
    elif Q=='chic' and y<.14 or E=='chic' and x<.16:
        a,b,z=(s,prox,-y) if Q=='chic' and y<.14 else (ant,s,x); tc=b['t0']; f=.20*np.exp(-(z/.11)**2); c=np.clip((CHI(z)*W-xx)/(.10*W)+.5,0,1)[...,None]
        o=esticah(cena(a,min(t,tc)) if z<0 else cena(a,tc),f*.5)*(1-c); nova=esticah(cena(b,max(t,tc)),f+.03); o=o+nova*c
        if z>0: o=esticah(o,.02)
    elif E=='neg' and x<.083:                   # 2 quadros: metade de cima em negativo azul; 3 quadros: cena nova em cima, negativo branco embaixo
        ln=yy-(_c*1.0-(xx-_c)*.02); B_=cena(s,t)
        if x<.032: A_=cena(ant,ant['t1']-1e-3); neg=255-np.clip(A_,0,255); o=np.where((ln<0)[...,None],(neg@LUM)[...,None]*f32([1.0,.55,.50])+f32([95,10,10]),A_)
        else: neg=255-np.clip(B_*.9,0,255); o=np.where((ln<0)[...,None],B_,neg*f32([1,.99,.97]))
        o=o+np.exp(-(ln/(2.2*R))**2)[...,None]*120
    elif Q=='funde' and y<.09 or E=='funde' and x<.09:
        a,b,z=(s,prox,-y) if Q=='funde' and y<.09 else (ant,s,x); tc=b['t0']; c=float(sm((z+.09)/.17)); A_=radial(cena(a,min(t,tc-1e-3)),.16+.9*(z+.09)); B_=radial(cena(b,max(t,tc)),.45*(1-c)+.10); o=borra(A_*(1-c)+B_*c,15*(1-abs(z)/.14))
        o=o+18*(1-abs(z)/.09)
    elif Q=='radial' and y<.08 or E=='radial' and x<.07:
        a,b,z=(s,prox,-y) if Q=='radial' and y<.08 else (ant,s,x); tc=b['t0']; c=float(sm((z+.08)/.14)); o=radial(cena(a,min(t,tc-1e-3))*(1-c)+cena(b,max(t,tc))*c,.95*(1-abs(z)/.17),.5,.42,12,.55)
        o=o*(1+.15*(1-abs(z)/.09))+20*(1-abs(z)/.09)
    if o is None: o=cena(s,t)
    # ---- borroes e luz que sobram dos dois lados
    if Q=='funde' and .09<=y<.17: o=radial(o,.16*(1-(y-.09)/.08))
    if E=='funde' and .09<=x<.18: o=radial(o,.10*(1-(x-.09)/.09)); o=borra(o,5*(1-(x-.09)/.09))
    if E=='radial' and .07<=x<.17: o=radial(o,.55*(1-(x-.07)/.10),.5,.42,10,.35)
    if Q=='radial' and y>=.08:                  # o clarao: a cena abre do centro, estoura com riscos verticais e prisma
        e=float(np.exp(-max(0,x-.05)/.13)); l=np.clip((o@LUM-150)/90,0,1)[...,None]*o; v=cv2.blur(cv2.blur(f32(l),(1,int(260*R)|1)),(1,int(160*R)|1))
        o=o*(.90+.85*e)+v*(.9*e+.12)+f32([26,20,16])*e; j=int(22*R*(.25+e)); o=np.dstack([np.roll(o[...,0],j,1),o[...,1],np.roll(o[...,2],-j,1)])
        ra=.12+1.9*float(sm((x+.01)/.075)); o=o*np.clip((ra-np.hypot(rx,(ry+.12*_c)*1.25)/_c)/.45+.5,0,1)[...,None]
        o=radial(o,.35*float(np.clip(1-(y-.08)/.08,0,1)),.5,.42,10,.55)
    if Q=='clarao' and y<.18:                   # apaga em lente ate sumir
        p=1-y/.18; ra=1.5*(1-p)**1.2+.22; o=o*np.clip((ra-np.hypot(rx,(ry+.12*_c)*1.35)/_c)/(.30)+.5,0,1)[...,None]*(1-.9*float(sm((p-.55)/.45)))
    if Q=='estouro' and y<.24:
        p=1-y/.24; o=radial(o,.35*p**2,.30,.45); w=p**3.2; o=o*(1+1.9*p**2)+f32([120,205,245])*w*.9
    if E=='estouro' and x<.22:
        p=1-x/.22; o=esticah(radial(o,.75*p**1.5,.25,.30),.16*p**2); o=o*(.80+.2*(1-p))+f32([30,95,120])*p**2*.55
    if Q=='escuro' and y<.11: p=1-y/.11; o=radial(o,.85*p**1.3,.5,.45,14)*(1+.25*p)
    if E=='escuro': o=borra(o,11*VI(x,.20)); o=o*(.55+.45*float(sm(x/.12)))
    if E=='gira' and x<.14: o=radial(o,.30*(1-x/.14)**1.5,.45,.3)
    if Q=='gira' and y<.10: o=radial(o,.16*(1-y/.10)**1.5)
    if Q in('blocos','sinal'): o=linhas(o,x,n,y)
    if E=='blocos': o=falha(o,x,n); o=radial(o,.25*(1-x/.3) if x<.3 else 0); o=o*(1+.45*np.exp(-x/.14))+70*np.exp(-x/.07)
    if seg: o=arco(o,.55+.5*np.exp(-min(x,y)/.10))    # segunda volta: franja de arco-iris
    if E=='vermelho':                           # branco puro, silhueta surge, cinza ate a cor voltar
        l=(o@LUM)[...,None]; g=float(sm((x-.17)/.12)); o=l*(1-g)+o*g; w=1-float(sm((x+.02)/.15)); o=radial(o,.30*(1-x/.3) if x<.3 else 0); o=o*(1+1.1*w)+(255-o*.35)*w**1.5
        h=L_([0,.05,.13,.20,.30,.36],[.145,.135,.10,.07,.03,-.03])(x); c0=70*(1-float(sm(x/.18)))
        if x<.36: o=barril(o,h,.045,(c0,)*3)
    # segundo bumbo e golpe dentro do plano: pulso de luz
    for q in SEG2:
        if 0<=t-q<.4 and y>.10: e=np.exp(-(t-q)/.08); o=o*(1+.38*e); o=arco(o,.30*e)
    if s['n']=='fim':
        a=t-k(15.25)
        if 0<=a<.5: o=o*(1+1.1*np.exp(-a/.10)); o=arco(o,np.exp(-a/.12))
        if abs(a-.008)<.018: o=(255-np.clip(o*1.1,0,255)@LUM)[...,None]*f32([1.0,.97,.95])
    o=brilho(o,.22)
    if Q=='desce' and y<.13 or E=='desce' and x<.19: z=-y if Q=='desce' and y<.13 else x; h=L_([-.13,-.07,-.02,.05,.10,.15,.19],[-.02,.05,.135,.165,.12,.05,-.03])(z); o=lados(o,h,.035)
    for tc,inc in((k(2),1.5),(k(10),1.5)):
        if abs(t-tc)<.45: v=float(TAP(t-tc)); q=np.tan(np.deg2rad(inc)); h=(.16*v-.02*(1-v))*W; d=np.minimum(yy-h-q*rx,W-h+q*.6*rx-yy); o=o*np.clip(d/(7*R)+.5,0,1)[...,None]
    return fecho(o*VIN,n,1)
def fecho(o,n,g):
    l=(np.clip(o,0,255)@LUM)[...,None]/255; o=o+np.random.default_rng(n).normal(0,2.2,(W,W,1)).astype(f32)*(.4+l*(1-l)*2)*g
    o=np.where(o>225,225+30*(1-np.exp(-(o-225)/30)),o); return np.clip(o+.5,0,255).astype(np.uint8)
