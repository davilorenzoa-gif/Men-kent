"""lado.py saida.jpg f f f ... (30/s): em cima a referência, embaixo o nosso"""
import sys,os,subprocess,cv2,numpy as np
S,F=sys.argv[1],[int(float(x)*2) for x in sys.argv[2:]];n=2
P=[subprocess.Popen([sys.executable,'ed/edit.py'],env={**os.environ,'LISTA':' '.join(map(str,F[i::n])),'SAIDA':'pv','SUB':'2'}) for i in range(n)];[p.wait() for p in P]
g=lambda p,t:(lambda x:(cv2.putText(x,t,(4,20),0,.6,(0,255,255),2),x)[1])(cv2.resize(cv2.imread(p) if os.path.exists(p) else np.zeros((1920,1080,3),np.uint8),(270,480),interpolation=3))
a=[g(f'r/{c+1:04d}.jpg',f'{c/2:g}') for c in F];b=[g(f'pv/{c:05d}.png','') for c in F];m=min(8,len(F))
while len(a)%m:a.append(a[0]*0);b.append(a[0]*0)
cv2.imwrite(S,np.vstack([np.vstack([np.hstack(a[i:i+m]),np.hstack(b[i:i+m])]) for i in range(0,len(a),m)]),[1,86])
