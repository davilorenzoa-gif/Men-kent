"""Jason 6.0: MONTAGEM. Reusa so a cor e a velocidade de corte.py; decupagem, ordem, duracao e camera sao novas.
montagem.py folha saida.jpg [n] | montagem.py saida.mp4 f0 f1"""
import sys,subprocess;sys.path.insert(0,'k')
import corte as C,cv2,numpy as np
from base import SH,load
W,H,FPS=C.W,C.H,60;FIM=C.FIM
# camera = (cx,cy,zoom) no comeco e no fim: fracao da imagem que fica no centro da tela. None = plano parado (o movimento ja e da tomada)
def P(t,n,a,b,c0,c1=None,ac=(),ex=1.,sat=1.):return dict(t=t,n=n,a=a,b=b,c0=c0,c1=c1 or c0,ac=list(ac),ex=ex,sat=sat)
V8=40/106.                                   # A8 e uma tomada so partida ao meio: o fim do video emenda no comeco
m8=61.2*V8                                   # quadro da emenda
z8=lambda q:(.53,.40+.0*q,1.10+.10*q/40)
L=[
 # INTRODUCAO: escuro, voz sozinha
 P(0.00,'A8',m8,40,z8(m8),z8(40)),                                           # a luz chega no olho
 P(0.75,'B29',4,41,(.51,.40,1.16),(.49,.52,1.16),ex=1.38,sat=.74),           # a camera desce do olhar pra brasa
 # CONSTRUCAO: ele pega o fuzil em pedacos; entre um e outro, o rosto. Cortes encurtam
 P(2.18,'B6',0,15,(.50,.5,1.),ac=[(2.18,2.)]),
 P(2.90,'A3',98,128,(.50,.44,1.10),ex=1.35,sat=.9),                          # levanta o rosto
 P(3.61,'B6',19,31,(.46,.66,1.45),ac=[(3.61,2.)]),                           # detalhe: maos
 P(4.05,'A4',4,30,(.50,.36,1.22)),                                           # garrafa desce, olho fica
 P(4.51,'B6',33,43,(.58,.68,1.45),ac=[(4.51,1.)]),                           # detalhe: arma sobe
 P(4.74,'A5',2,20,(.44,.42,1.05)),                                           # chega pra frente
 P(5.02,'B25',7,30,(.53,.30,1.50),(.53,.31,1.58),ex=.90),                   # segura: baixa a cabeca e ri
 # IMPACTO
 P(5.75,'B6',43,59,(.56,.5,1.),ac=[(5.75,4.)]),                              # DROP: mira
 P(6.47,'B9',2,27,(.42,.5,1.),ac=[(6.47,2.)],sat=.95),                       # vira pra camera
 P(7.18,'A6',4,26,(.50,.42,1.12)),                                           # oculos com oculos
 P(7.54,'B28',16,38,(.55,.44,1.05),ex=1.15,sat=.85),                         # vira pro outro lado
 P(7.89,'B4',0,44,(.60,.5,1.),ac=[(7.89,5.)],sat=.9),                        # a parede passa e revela
 P(8.61,'A10',0,43,(.50,.5,1.)),                                             # RESPIRA: silhueta, uma batida e meia
 P(9.67,'B1',4,24,(.52,.5,1.),ac=[(9.67,2.)],sat=.85),                       # mao na boca
 P(10.40,'B14',34,54,(.50,.40,1.10),sat=.8),
 # SEGUNDA SUBIDA
 P(10.75,'B17',29,56,(.52,.5,1.),ac=[(10.95,3.)],ex=1.2,sat=.9),             # a bota cruza a tela
 P(11.47,'B23',0,30,(.46,.5,1.),ex=1.2,sat=.85),                             # anda: corpo inteiro
 P(12.18,'B11',6,26,(.52,.44,1.06),sat=.9),                                 # mais perto
 P(12.53,'B10',4,24,(.55,.42,1.14),ex=1.22),                                 # mais perto
 P(12.89,'B19',2,35,(.49,.40,1.12),(.51,.38,1.24),ex=1.1,sat=.85),           # para na frente
 P(13.61,'A7',0,44,(.56,.5,1.),ac=[(13.61,4.)]),                             # a arma volta
 P(14.32,'B7',34,59,(.50,.44,1.08),(.50,.40,1.16),sat=.68),                  # levanta o olho
 P(15.04,'B16',12,32,(.47,.5,1.),sat=.88),
 P(15.39,'B24',38,58,(.50,.40,1.14)),                                         # olha
 P(15.75,'B27',2,32,(.52,.5,1.),ac=[(15.75,4.)],ex=1.08),                    # e mira
 # ENCERRAMENTO
 P(16.47,'A2',44,86,(.42,.5,1.06),(.42,.44,1.12),ex=1.30),                   # contraplano: maos pra cima
 P(17.18,'A8',0,m8,z8(0),z8(m8))]                                            # deitado no escuro, a luz volta -> emenda no quadro 0
C.R[:]=[(p['t'],p['n'],p['a'],p['b'],0,0,0,0,p['ac'],p['ex'],p['sat']) for p in L];C.T0[:]=[p['t'] for p in L]+[FIM/FPS]
T0=C.T0
LIN={'A8'}
def camera(im,k,t):
    p=L[k];h,w=im.shape[:2];u=(t-T0[k])/(T0[k+1]-T0[k])
    if p['n'] not in LIN:u=.5*u+.5*(u*u*(3-2*u))
    cx,cy,z=[a+(b-a)*u for a,b in zip(p['c0'],p['c1'])];s=H/h*z
    x0=np.clip(cx*w-W/s/2,0,w-W/s);y0=np.clip(cy*h-H/s/2,0,h-H/s)
    return np.clip(cv2.warpAffine(im,np.float32([[s,0,-x0*s],[0,s,-y0*s]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=2),0,255).astype('f4')
def quadro(f):
    t=f/FPS+1e-5;k=C.seg(t);n=L[k]['n'];q=SH[n][2]-SH[n][1]
    p0=C.pos(t,k);p1=C.pos(min(t+.6/FPS,T0[k+1]-1e-5),k)
    x=camera(C.fonte(n,p0,p1 if p1-p0>1.25 else p0,q),k,t)
    x=x+(x-cv2.GaussianBlur(x,(0,0),1.5))*.45;x=C.cor(np.clip(x,0,255),k)*C.VIN
    g=np.random.default_rng(f).normal(0,1,(H,W,1)).astype('f4');x+=cv2.GaussianBlur(g,(0,0),.7)[...,None]*2.6*(1-x.mean(2,keepdims=True)/255*.6)
    return np.clip(x,0,255).astype('u1')
def _q(f):
    x=cv2.resize(quadro(f),(216,384),interpolation=3);cv2.putText(x,f'{f/60:.2f} {L[C.seg(f/60+1e-5)]["n"]}',(4,14),0,.42,(0,255,255),1);return x
if __name__=='__main__':
    if sys.argv[1]=='folha':
        from multiprocessing import Pool
        n=int(sys.argv[3]);F=[int(np.ceil((T0[k]+(T0[k+1]-T0[k])*q)*60)) for k in range(len(L)) for q in np.linspace(0,.96,n)]
        with Pool(4) as p:o=p.map(_q,F,chunksize=2)
        while len(o)%12:o.append(o[0]*0)
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(o[i:i+12]) for i in range(0,len(o),12)]),[1,90])
    else:
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','60','-i','-','-c:v','libx264','-preset','veryfast','-crf','11','-pix_fmt','yuv420p',sys.argv[1]],stdin=subprocess.PIPE)
        for f in range(int(sys.argv[2]),int(sys.argv[3])):p.stdin.write(quadro(f).tobytes())
        p.stdin.close();p.wait()
