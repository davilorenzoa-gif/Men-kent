import cv2,numpy as np,sys
S=sys.argv[1]; c=cv2.VideoCapture(S); N=[]
while True:
    ok,a=c.read()
    if not ok: break
    N.append(cv2.resize(a,(192,192),interpolation=3))
O=[cv2.resize(cv2.imread(f"ro/{i:04d}.jpg"),(192,192),interpolation=3) for i in range(len(N))]
print("quadros",len(N)); L=lambda A:np.array([a.mean() for a in A]); o,n=L(O),L(N)
d=lambda A:np.array([0]+[np.abs(A[i].astype(int)-A[i-1]).mean() for i in range(1,len(A))]); do,dn=d(O),d(N)
for q in(172,223,269,317,341,362,409,455,467,490,502,525,548,597,643,691,715,736,783,829,841,864,876,899,926): print(q,f"b {o[q-2]:.0f},{o[q]:.0f},{o[q+2]:.0f}/{n[q-2]:.0f},{n[q]:.0f},{n[q+2]:.0f}",end=" | ")
print("\nmedia por plano o/n",[(a,round(o[a:b].mean()),round(n[a:b].mean())) for a,b in zip((0,172,223,269,317,341,362,409,455,502,525,548,597,643,691,715,736,783,829,876,899,926),(172,223,269,317,341,362,409,455,502,525,548,597,643,691,715,736,783,829,876,899,926,1052))])
print("parados",sum(dn[1:920]<.03),"corr mov",round(np.corrcoef(do,dn)[0,1],2),"corr brilho",round(np.corrcoef(o,n)[0,1],2))
Q=[0,3,8,20,60,120,145,160,176,182,200,221,225,246,266,271,280,300,312,320,327,336,344,348,356,364,370,390,406,411,430,452,457,463,467,470,480,491,498,504,513,522,527,536,545]; Q+=[q+374 for q in Q[8:] if q+374<926]+[930,945,960,985,1000,1020,1040]
im=[np.vstack([cv2.putText(O[q].copy(),str(q),(3,186),0,.5,(0,255,0),1),N[q]]) for q in Q[:len(Q)]]
while len(im)%15: im.append(im[0]*0)
cv2.imwrite("lado.jpg",np.vstack([np.hstack(im[i:i+15]) for i in range(0,len(im),15)]))
