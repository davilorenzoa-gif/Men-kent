import cv2,numpy as np,subprocess
im=lambda q:cv2.imread(f"ro/{q:04d}.jpg").astype(np.float64)
def caixa(a,b):
    d=np.abs(im(a)-im(b)).max(2)>14; r=d.mean(1); c=d.mean(0); ry=np.where(r>r.max()*.45)[0]; cx=np.where(d[ry[0]:ry[-1]+1].mean(0)>.35)[0]; return cx[0],cx[-1]+1,ry[0],ry[-1]+1
for a,b in [(196,197),(229,230),(359,360),(406,407),(583,584),(619,620),(712,713),(752,753),(874,875),(922,923),(1093,1094),(1139,1140)]: print(a,b,caixa(a,b))
M=np.load("tempo.npz")
# quadros do pacote em 1080 exatos
T={"A1":(0,-205),"A3":(117,-201),"A5":(230,-201),"A6":(275,-318),"B1":(324,-140),"B2":(407,-134),"B5":(542,-142),"C1":(675,-47),"C2":(753,-47),"C4":(846,-238),"C6":(965,-58),"D3":(1140,-72),"D4":(1184,-72),"D6":(1280,-355)}
P=[];Q=[]
sel={}
for n,(q0,tx) in T.items():
    for i in (12,24): sel[int(M[n][i])]=(q0+i,tx,n)
ks=sorted(sel); ex="+".join(f"eq(n\\,{k})" for k in ks)
subprocess.run(["ffmpeg","-v","error","-y","-i","pk/iuli.mp4","-vf",f"select='{ex}',crop=1080:1080:0:420","-fps_mode","passthrough","pc/%03d.png"],check=True)
for j,k in enumerate(ks):
    q,tx,n=sel[k]; p=cv2.imread(f"pc/{j+1:03d}.png").astype(np.float32); o=im(q).astype(np.float32)
    g=lambda a:cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),6).astype(np.float32)
    A=np.float32([[1.3722,0,tx],[0,1.0093,-5.5]]); W=np.linalg.inv(np.vstack([A,[0,0,1]]))[:2].astype(np.float32)
    try: cc,W=cv2.findTransformECC(g(o),g(p),W,cv2.MOTION_AFFINE,(3,60,1e-5),None,5)
    except cv2.error: cc=0
    A=np.linalg.inv(np.vstack([W,[0,0,1]]))[:2]; w=cv2.warpAffine(p,W,(1080,1080),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
    print(n,q,k,"ecc %.4f"%cc,np.round(A,4).tolist(), "med %.1f->%.1f"%(w.mean(),o.mean()))
    if cc>.97: P.append(cv2.GaussianBlur(w,(0,0),4)[::9,::9].reshape(-1,3));Q.append(cv2.GaussianBlur(o,(0,0),4)[::9,::9].reshape(-1,3))
P=np.vstack(P);Q=np.vstack(Q); np.savez("cc.npz",P=P,Q=Q)
for c,nm in enumerate("BGR"):
    print(nm,[(v,round(float(np.median(Q[(np.abs(P[:,c]-v)<3),c])),1),round(float(Q[(np.abs(P[:,c]-v)<3),c].std()),1)) for v in (4,10,20,30,45,60,80,100,130,160,190,215,235) if (np.abs(P[:,c]-v)<3).sum()>30])
