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
('voo',   k(0),  1611,1663,(2.2,.6,2.0),[(0,925,560,1.0),(.25,880,560,1.02),(1,905,590,1.12)],'mergulho','aco'),
('olho',  k(1.5),3233,3244,(1.5,.7,1.5),[(0,1237,300,1.55),(1,1237,300,1.9)],            'giro','gelo'),
('redemoinho',k(2),1109,1152,(2.0,.7,2.0),[(0,1190,540,1.04),(1,1060,540,1.10)],         'varreD','roxo'),
('celeiro',k(3), 1174,1210,(1.7,.7,1.8),[(0,620,540,1.04),(1,560,560,1.14)],            'luz','verm'),
('raio',  k(4),  1229,1240,(1.3,.8,1.2),[(0,820,600,1.1),(1,860,600,1.15)],             'varreC','roxo'),
('decola',k(4.5),1242,1261,(1.9,.7,1.8),[(0,830,560,1.05),(1,880,500,1.12)],            'varreC2','poeira'),
('mae',   k(5),  1358,1382.5,(1.8,.6,1.6),[(0,760,540,1.0),(1,760,500,1.1)],             'recorte','silh'),
('nuvem', k(6),  2213,2240,(1.3,.7,2.0),[(0,1140,500,1.45),(1,1040,570,1.66)],           'anel','nuvem'),
('espaco',k(7),  1681,1717,(1.6,.55,2.4),[(0,825,600,1.06),(.75,790,540,1.08),(1,790,540,1.12)],'corpo','noite'),
('terra', k(8),  1721,1744,(2.2,.8,1.4),[(0,640,540,1.0),(1,760,560,1.1)],               'giro-','terra'),
('radar', k(8.5),1966,1994,(1.8,.8,1.8),[(0,960,540,1.2),(1,960,540,1.2)],               'giro-2','verde'),
('queda', k(9),  2290,2322,(2.0,.6,1.8),[(0,1290,520,1.0),(.25,1000,540,1.04),(1,905,620,1.22)],'cilindro','azul'),
('jato',  k(10), 1779,1800,(1.5,.8,1.6),[(0,745,540,1.0),(1,735,530,1.14)],              'partida','roxo'),
('agarra',k(11), 2420,2464,(2.2,.6,1.8),[(0,880,500,1.05),(1,860,500,1.14)],             'mergulho2','aco'),
('porta', k(12), 2562,2580,(1.7,.8,2.0),[(0,720,540,1.02),(1,690,600,1.14)],             'varreE2','verm'),
('rosto', k(12.5),2581.5,2608,(1.8,.6,1.4),[(0,1120,520,1.0),(1,1190,490,1.12)],         'blocos','azul'),
('mao',   k(14), 2779,2806.5,(1.7,.6,1.5),[(0,900,540,1.02),(1,900,540,1.12)],           'palma','brasa'),
('cristal',k(15),3037,3064,(1.5,.9,.35),[(0,860,520,1.03),(.5,900,520,1.05),(1,900,500,1.16)],'apaga','brasa'),
('nome',  k(16), 3064,3064.9,(1,1,1),[(0,900,500,1.1),(1,900,500,1.1)],                  '','brasa'),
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
    f=fonte(s,t); v=abs(fonte(s,t+1/FPS)-fonte(s,t-1/FPS))/2; q=2 if v>.9 else 4 if v>.6 else 8
    return round(f*q)/q
def qual(t):
    for s in reversed(S):
        if t>=s['t0']-1e-6: return s
def faixa(s):                               # recorte horizontal da fonte que a camera usa
    c=[x[1] for x in s['cam']]; a=max(0,min(c)-660); b=min(1920,max(c)+660); return int(a)//32*32,min(1920,int(b+31)//32*32)
