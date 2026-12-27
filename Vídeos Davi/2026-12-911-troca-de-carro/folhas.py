"""folhas.py saida quadros i... : baixa (yt-dlp) e mostra cada vídeo de cap3/v.json numa linha"""
import json,sys,os,subprocess,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor as TP
V=list(json.load(open(os.environ.get('J','cap3/v.json'))).values());o,n=sys.argv[1],int(sys.argv[2])
def g(i):
    v=V[int(i)];p=f"v4/{v['id']}.mp4"
    if not os.path.exists(p):subprocess.run(['timeout','50','yt-dlp','-q','--no-warnings','-S','res:1080','-o',p,v['url']],capture_output=True)
    c=cv2.VideoCapture(p);N=c.get(7);R=[]
    for t in np.linspace(.02,.96,n):
        c.set(1,int(N*t));k,x=c.read()
        x=cv2.resize(x,(118,210)) if k else np.zeros((210,118,3),np.uint8);cv2.putText(x,f"{i} {N*t/(c.get(5) or 30):.1f}",(2,12),0,.4,(0,255,255),1);R.append(x)
    return np.hstack(R)
with TP(6) as t:cv2.imwrite(o,np.vstack(list(t.map(g,sys.argv[3:]))))
