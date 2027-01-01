# letra_mod.py : modelo das letras. camada = soma_i alfa_i*(K_i + Kx_i*u + Ky_i*v) ; quadro = B*(1-soma alfa_i*o_i) + camada(deslocada por canal) + soma_s g_s*borrao_s(camada)
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/letras'); sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import base as LB
import numpy as np,cv2,json
S='/tmp/claude-0/s/511899159780/scratchpad/'
POS=json.load(open(S+'letras/pos5.json')); G=LB.G; GL=(2.2,5.5,13.)
def cont(g): return G[g].get('cont',0)
def faixa(g,i):
    u=np.array(POS[g]['uso'][i]); w=np.where(u)[0]; return (POS[g]['q0']+w[0],POS[g]['q0']+w[-1]) if len(w) else (10**6,-1)
FAIXA={g:[faixa(g,i) for i in range(len(POS[g]['P']))] for g in POS}
FAIXA['heroi'][9]=(716,834); FAIXA['nao'][9]=(884,1001); FAIXA['nao'][11]=(886,998)
def ativas(q,folga=7):
    o=[]
    for g in POS:
        v=POS[g]
        if not v['q0']<=q<=v['q1']: continue
        for i in range(len(v['P'])):
            a,b=FAIXA[g][i]
            if a-folga<=q<=b+folga: o.append((g,i))
    return o
def pose(g,i,q):
    """pose em q real (interpola)"""
    v=POS[g]; t=np.clip(q-v['q0'],0,v['q1']-v['q0']); a=int(t); u=t-a; P=v['P'][i]; p=np.array(P[a]); 
    if u>1e-6: p=p*(1-u)+np.array(P[min(a+1,len(P)-1)])*u
    return p.reshape(2,3)
def quad(g,i,P,f=.25):
    w=LB.glifo(G[g]['fonte'],G[g]['txt'][i],cont(g))[2]; h=.5+f; c=np.array([[-w/2-.12,-h-.28],[w/2+.12,-h-.28],[w/2+.12,h],[-w/2-.12,h]]); return c@P[:,:2].T+P[:,2]
def mapa(g,i,P,x0,y0,w,h,k=1.,borra=0.):
    """alfa da letra na janela; k = px de saida por px de 1080"""
    A=np.array([[k,0,(k-1)/2],[0,k,(k-1)/2]])@np.vstack([P,[0,0,1]]); return LB.pinta(G[g]['fonte'],G[g]['txt'][i],A,x0,y0,w,h,cont(g),borra)
