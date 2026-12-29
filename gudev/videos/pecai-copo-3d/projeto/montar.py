import cv2,numpy as np,subprocess,os
W,H=1080,1920; rng=np.random.default_rng(1); D=[];ant=None
p=subprocess.Popen(f'ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 24 -i - -c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p -movflags +faststart pecai-3d.mp4'.split(),stdin=subprocess.PIPE)
for f in range(1,241):
    a=cv2.imread(f'q/{f:04d}.png'); assert a is not None and a.shape==(960,540,3),f
    if ant is not None: D.append((round(float(cv2.absdiff(a,ant).mean()),2),f))
    ant=a; u=(f-1)/239; u=u*u*(3-2*u); z=2*(1+.045*u); cx,cy=270,500
    M=np.float32([[z,0,540-z*270],[0,z,2*cy-z*cy]]); b=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    b+= .55*(b-cv2.GaussianBlur(b,(0,0),1.6)); b+=cv2.GaussianBlur(rng.normal(0,1,(H,W,1)).astype(np.float32),(0,0),.7)[...,None]*3.2
    p.stdin.write(np.clip(b,0,255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait(); print('maiores saltos',sorted(D)[-8:]); print('mediana',np.median([d[0] for d in D]))
for n,F in (('ga',range(20,140,8)),('gb',[24,25,26,27,28,128,130,132,134,150,170,190,210,225,240])):
    I=[cv2.resize(cv2.imread(f'q/{f:04d}.png'),(240,427)) for f in F]; cv2.imwrite(n+'.png',np.vstack([np.hstack(I[i:i+5]) for i in (0,5,10)]))
