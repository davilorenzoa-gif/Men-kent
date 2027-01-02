import sys,os,cv2,numpy as np,onnxruntime as ort
from multiprocessing import Pool
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from roteiro import *
B='/tmp/claude-0/s/218957107609/scratchpad'; R=float(os.environ.get('R','1')); OUT=f'{B}/it{int(R*100)}'
def nome(s,f): return f"{OUT}/{s['n']}_{f:.3f}.jpg"
def lista():
    d={}
    for n in range(N):
        t=n/FPS
        for s in S:
            if s['n']=='nome': continue
            if s['t0']-.2<=t<=s['t1']+.2: d[nome(s,qf(s,min(max(t,s['t0']),s['t1'])))]=(s['i'],qf(s,min(max(t,s['t0']),s['t1'])))
    return d
_s=None
def faz(j):
    global _s
    p,(i,f)=j
    if os.path.exists(p): return
    if _s is None:
        o=ort.SessionOptions(); o.intra_op_num_threads=1; _s=ort.InferenceSession(f'{B}/rife/rife49_ensemble_True_scale_1_sim.onnx',o,providers=['CPUExecutionProvider'])
    x0,x1=faixa(S[i]); k=int(np.floor(f)); u=f-k
    def L(q):
        im=cv2.imread(f'{B}/fr/{q+1:04d}.jpg')[:,x0:x1]
        if S[i]['n']=='pes':                    # os dois pes nao cabem no quadrado: estreita 13% em volta do centro
            h,w=im.shape[:2]; c=905-x0; im=cv2.warpAffine(im,np.float32([[.87,0,c*.13],[0,1,0]]),(w,h),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REFLECT_101)
        return im if R==1 else cv2.resize(im,None,fx=R,fy=R,interpolation=cv2.INTER_AREA)
    a=L(k)
    if u>0:
        b=L(k+1); h,w=a.shape[:2]; H,W=-(-h//32)*32,-(-w//32)*32
        g=lambda m: np.pad(m,((0,H-h),(0,W-w),(0,0)),mode='edge')[...,::-1].astype('f4').transpose(2,0,1)[None]/255
        r=_s.run(None,{'img0':g(a),'img1':g(b),'timestep':np.array([u],'f4')})[0][0]
        a=(r.transpose(1,2,0)[:h,:w,::-1]*255).clip(0,255).round().astype(np.uint8)
    cv2.imwrite(p+'.tmp.jpg',a,[1,96]); os.replace(p+'.tmp.jpg',p)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); cv2.setNumThreads(1); d=lista(); j=[x for x in d.items() if not os.path.exists(x[0])]
    print(len(d),'total',len(j),'a fazer',sum(f%1>0 for _,(i,f) in j),'interpolados',flush=True)
    with Pool(4) as p:
        for c,_ in enumerate(p.imap_unordered(faz,j,chunksize=2)):
            if c%200==0: print(c,flush=True)
    print('fim')
