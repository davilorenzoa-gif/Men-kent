import cv2,numpy as np,subprocess
S="sentry-it-shines-v2.mp4"; r=lambda f:np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",f,"-fps_mode","passthrough","-vf","scale=108:108:flags=area","-pix_fmt","bgr24","-f","rawvideo","-"]),np.uint8).reshape(-1,108,108,3).astype(np.float32)
A,B=r("o.mp4"),r(S); print("quadros",len(A),len(B))
j=lambda X:np.abs(X[1:]-X[:-1]).mean((1,2,3)); a,b=j(A),j(B)
C=[62,155,230,275,320,407,450,542,584,675,753,800,840,923,965,1055,1140,1184,1229,1280,1442,197,360,620,713,875,1094]
print("cortes (orig/nosso, salto no quadro vs vizinhos)"); 
for c in C:
    l=lambda d:float(d[c-1]/(np.median(np.r_[d[c-6:c-1],d[c:c+5]])+.3)); print(c,"%.0f/%.0f"%(l(a),l(b)),end="  ")
print("\nclaroes brilho orig/nosso",[(q,int(A[q].min()),int(B[q].min())) for q in (59,60,62,63,318,320,839,840,842,1226,1227,1229,1230)])
print("repetidos (<.05) orig",int((a[:1441]<.05).sum()),"nosso",int((b[:1441]<.05).sum())); z=b[:1441]<.05; m=k=0
for x in z: k=k+1 if x else 0; m=max(m,k)
print("maior sequencia parada",m)
for f in ("o.mp4",S): print(subprocess.check_output(f"ffmpeg -v error -i {f} -map 0:a -c copy -f md5 -",shell=True).decode().strip())
import glob
cap=cv2.VideoCapture(S); O={}
Q=[20,60,62,90,108,130,175,210,250,300,318,340,380,430,470,496,520,560,600,650,695,730,780,820,839,841,860,900,940,985,1008,1030,1075,1115,1160,1205,1227,1230,1260,1300,1435,1450]
q=0
while True:
    ok,f=cap.read()
    if not ok: break
    if q in Q: O[q]=f
    q+=1
im=[]
for q in Q:
    x=cv2.resize(cv2.imread(f"ro/{q:04d}.jpg"),(210,210),interpolation=3); y=cv2.resize(O[q],(210,210),interpolation=3); cv2.putText(x,str(q),(4,18),0,.55,(0,255,0),2); im.append(np.vstack([x,y,x[:8]*0]))
cv2.imwrite("lado.jpg",np.vstack([np.hstack(im[i:i+11]) if i+11<=len(im) else np.hstack(im[i:]+[im[0]*0]*(11-len(im)+i)) for i in range(0,len(im),11)]))
n=lambda f:cv2.Laplacian(cv2.cvtColor(f,6),cv2.CV_64F).std(); print("nitidez orig/nosso",[(q,round(n(cv2.imread(f'ro/{q:04d}.jpg')),1),round(n(O[q]),1)) for q in Q[::4]])
