# roteiro.py : a linha do tempo do edit. Tempo em s do edit; fonte em quadros (base 0) do clipe limpo (23,98 q/s).
import numpy as np
FPS=60; FS=18728/781; DUR=30.70; N=int(round(DUR*FPS))
A=.022                                     # imagem um tico antes do som
K={0:14.42,1:15.335,2:16.25,3:17.17,4:18.09,5:19.01,6:19.925,7:20.845,8:21.76,9:22.675,10:23.59,11:24.51,12:25.425,13:26.34,14:27.255,15:28.18,16:29.08}
def k(x):
    i=int(np.floor(x)); return K[i]+(K.get(i+1,K[i]+.916)-K[i])*(x-i)-A
I0,I1=4.345,10.772                         # cortes da parte calma (batidas da base)
# nome, t0, a, b, (vin,vmeio,vout), camera [(u,cx,cy,z)], saida, cor
P=[
('dor',   0.0,   207,252.6,(.4,1,1.6),  [(0,800,540,1.02),(1,815,520,1.20)],            'derrete','brasa'),
('grua',  I0,    444,556.5,(1.35,.8,.75),[(0,870,560,1.06),(.33,900,540,1.06),(.5,940,520,1.0),(1,940,520,1.14)],'varreE','ouro'),
('fala',  I1,    None,None,None,        [(0,860,540,1.0),(.3,840,540,1.0),(1,850,520,1.12)],'vermelho','fala'),
# ---- refrao: copia troca por troca do video 7720005 do Marcin (ciclo de 8 batidas que roda 2 vezes; na 2a com franja de arco-iris)
('voo',    k(0),   1608.5,1638,(1.8,.8,1.0),[(0,930,575,1.0),(1,905,585,1.0)],  'desce','aco'),
('portal', k(.5),  2755,2766,(1.2,.9,1.2),[(0,820,540,1.0),(1,1040,540,1.0)], 'gira','laranja'),
('retrato',k(1),   3055,3068.5,(1.2,.9,1.1),[(0,1030,500,1.0),(1,965,500,1.06)],'chic','gelo2'),
('redem',  k(2),   1112,1138,(1.3,.9,1.1),[(0,1150,540,1.0),(1,1080,540,1.0)],'neg','fogo'),
('espaco', k(3),   1672,1698,(1.3,.9,1.2),[(0,860,560,1.0),(.45,830,600,1.18),(1,800,590,1.62)],'funde','noite'),
('escudo', k(4),   3029,3038,(1.2,.9,1.0),[(0,1035,660,1.9),(.5,1010,630,2.0),(1,915,570,2.1)],'clarao','rubro'),
('nuvem',  k(4.5), 2216,2226,(1.5,.9,1.3),[(0,1140,500,1.5),(1,1100,530,1.55)],'radial','prata'),
('pes',    k(5),   1154,1158.5,(1.0,1.0,1.0),[(0,905,540,1.0),(1,905,540,1.0)],'estouro','dourado2'),
('agarra', k(6),   2440,2458,(1.6,.7,1.3),[(0,830,500,1.05),(.5,900,500,1.05),(1,930,500,1.12)],'escuro','aco'),
('terra',  k(7),   1732,1746,(1.5,.8,1.0),[(0,640,540,1.0),(1,740,550,1.0)],  'blocos','breu'),
('desce',  k(8),   2259,2275,(1.4,.8,1.3),[(0,1010,540,1.25),(1,1120,560,1.2)],'desce','prata2'),
('celeiro',k(8.5), 1174,1188,(1.4,.8,1.4),[(0,640,540,1.0),(1,600,550,1.0)],  'gira','laranja2'),
('vira',   k(9),   3118,3130,(1.1,.9,1.2),[(0,960,480,1.0),(1,960,480,1.06)], 'chic','gelo2'),
('rosto',  k(10),  2590.5,2606,(1.5,.7,1.3),[(0,1120,520,1.0),(1,1180,495,1.0)],'neg','fogo2'),
('olho',   k(11),  3232,3244,(1.3,.9,1.2),[(0,1160,480,1.0),(.45,1190,400,1.15),(.75,1110,350,1.4),(1,1085,335,1.6)],'funde','gelo'),
('punho',  k(12),  3042,3052,(1.2,.9,1.0),[(0,905,400,1.3),(1,930,440,1.4)],  'clarao','rubro'),
('queda',  k(12.5),2293,2302,(1.4,.9,1.3),[(0,1180,520,1.0),(1,960,560,1.0)], 'radial','prata'),
('mao',    k(13),  2786,2804,(1.5,.7,1.3),[(0,900,540,1.0),(1,900,540,1.0)],  'estouro','brasa2'),
('mae',    k(14),  1359,1382,(1.6,.7,1.3),[(0,760,540,1.0),(1,760,500,1.06)], 'escuro','silh'),
('fim',    k(15),  1699,1709.5,(1.4,.9,.6),[(0,800,540,1.0),(1,850,500,1.05)],  'sinal','breu2'),
('nome',  k(16), 3064,3064.9,(1,1,1),[(0,900,500,1.1),(1,900,500,1.1)],      '','brasa'),
]
S=[dict(n=p[0],t0=p[1],a=p[2],b=p[3],v=p[4],cam=p[5],sai=p[6],cor=p[7]) for p in P]
for i,s in enumerate(S): s['i']=i; s['t1']=S[i+1]['t0'] if i+1<len(S) else DUR; s['d']=s['t1']-s['t0']
def _lut(v):
    u=np.linspace(0,1,801); a,m,b=v
    w=m+(a-m)*np.exp(-(u/.17)**2)+(b-m)*np.exp(-((1-u)/.15)**2)
    c=np.concatenate([[0],np.cumsum((w[1:]+w[:-1])/2)]); return u,c/c[-1]
for s in S: s['lut']=_lut(s['v']) if s['v'] else None
def fonte(s,t):
    if s['lut'] is None: return float(np.clip((t+13.363)*FS,579,752))        # fala: boca casada com o som
    u=np.clip((t-s['t0'])/s['d'],0,1); return s['a']+(s['b']-s['a'])*float(np.interp(u,*s['lut']))
def qf(s,t):                                # quadro da fonte quantizado: 1/8 no lento, 1/2 no rapido
    f=fonte(s,t)
    if s['i']>=3 and s['n']!='nome': return round(f*(256 if s['n']=='pes' else 64))/(256 if s['n']=='pes' else 64)      # refrao: passo liso, um quadro novo por quadro
    v=abs(fonte(s,t+1/FPS)-fonte(s,t-1/FPS))/2; q=2 if v>.9 else 4 if v>.6 else 8
    return round(f*q)/q
def qual(t):
    for s in reversed(S):
        if t>=s['t0']-1e-6: return s
def faixa(s):                               # recorte horizontal da fonte que a camera usa
    c=[x[1] for x in s['cam']]; a=max(0,min(c)-660); b=min(1920,max(c)+660); return int(a)//32*32,min(1920,int(b+31)//32*32)
