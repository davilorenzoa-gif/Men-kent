# fala_mov.py plano : mapas densos (saida 544 -> px da captura HD) para os planos falados, em npy float16 (fica deslocamento em relacao a afim)
import json,os,time
from reg import *
torch.set_num_threads(int(os.environ.get('T','4')))
plano=sys.argv[1]; passo=2
if plano in('brain','frente'): print('pulado',plano); raise SystemExit
def serie(nome,chave_min=40):
    d=json.load(open(S+f'cam/{nome}.json')); Q=sorted(int(q) for q,r in d.items() if r and r[0]>=chave_min and abs(r[2])<1.5); P=np.array([[d[str(q)][1]*np.cos(np.radians(d[str(q)][2])),d[str(q)][1]*np.sin(np.radians(d[str(q)][2])),d[str(q)][3],d[str(q)][4]] for q in Q]); return Q,P
def em(Q,P,q): return [np.interp(q,Q,P[:,j]) for j in range(4)]
if plano=='clark': pares=[(q,i) for q in range(106,574,passo) for i,(a,b) in {'27971058':(106,300),'27971059':(200,420),'27971060':(290,500),'27971061':(420,573)}.items() if a<=q<=b]
if plano=='brain': pares=[(q,i) for q in range(574,1292,passo) for i,(a,b) in {'27971062':(574,710),'27971063':(660,830),'27971064':(790,950),'27971065':(910,1070),'27971066':(1030,1210),'27971067':(1150,1292)}.items() if a<=q<=b]
if plano=='frente': pares=[(q,'27971068') for q in range(1341,1430,1)]
if plano=='ombro': pares=[(q,'27971057') for q in range(0,106,1)]
ser={'27971062':'brain62','27971063':'brain63','27971064':'brain64','27971065':'brain65','27971066':'brain66','27971067':'brain67','27971068':'frente68','27971057':'ombro'}
C={i:serie(n,12 if n in('brain67','frente68','brain66') else 40) for i,n in ser.items()}
os.makedirs(S+f'mov/{plano}',exist_ok=True); t=time.time(); n=0
for q,i in pares:
    o=S+f'mov/{plano}/{q:05d}_{i[-4:]}.npz'
    if os.path.exists(o): continue
    if plano=='clark': A=np.float64([[1,0,-42],[0,1,0]])
    else: a,b,tx,ty=em(*C[i],q); A=np.float64([[a,-b,tx],[b,a,ty]])
    Mp,F,w,r=registra(q,i,A)
    g1=cv2.GaussianBlur(cv2.cvtColor(r,6).astype(np.float32),(0,0),1); g2=cv2.GaussianBlur(cv2.cvtColor(warp(w,F),6).astype(np.float32),(0,0),1)
    nl=lambda g:(g-cv2.GaussianBlur(g,(0,0),12))/(np.sqrt(np.maximum(cv2.GaussianBlur(g*g,(0,0),12)-cv2.GaussianBlur(g,(0,0),12)**2,0))+3); e=np.abs(nl(g1)-nl(g2)); 
    np.savez(o,A=A,F=F.astype(np.float16),e=(np.clip(cv2.resize(cv2.GaussianBlur(e,(0,0),3),(136,136)),0,2)*120).astype(np.uint8)); n+=1
    if n%40==0: print(plano,q,i[-4:],n,len(pares),round(time.time()-t),'s',flush=True)
print('fim',plano,n,round(time.time()-t))
