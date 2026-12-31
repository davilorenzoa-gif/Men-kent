import subprocess,cv2,numpy as np,os,glob
from plano import C
os.makedirs("fp",exist_ok=True)
a=cv2.imread("bq.png").mean((1,2)); y=np.where(a>12)[0]; print("filme linhas",y[0],y[-1])
P=[(s,s+b-a0) for a0,b,f,s,_,_ in C.values() if f=="P"]; P.sort()
ex="+".join(f"between(n\\,{s}\\,{e})" for s,e in P); idx=[k for s,e in P for k in range(s,e+1)]
subprocess.run(["ffmpeg","-v","error","-y","-i","pk/iuli.mp4","-vf",f"select='{ex}',crop=1080:1080:0:420","-fps_mode","passthrough","-q:v","1","-qmin","1","fp/t%05d.jpg"],check=True)
for j,k in enumerate(idx): os.replace(f"fp/t{j+1:05d}.jpg",f"fp/P{k:05d}.jpg")
F=[(s,s+int((b-a0)*.52)+14) for a0,b,f,s,_,_ in C.values() if f=="F"]; F.sort(); idx=[k for s,e in F for k in range(s,e+1)]
ex="+".join(f"between(n\\,{s}\\,{e})" for s,e in F)
subprocess.run(["ffmpeg","-v","error","-y","-i","pk/big4.mp4","-vf",f"select='{ex}'","-fps_mode","passthrough","-t","60","-q:v","1","-qmin","1","fp/u%05d.jpg"],check=True)
for j,k in enumerate(idx): os.replace(f"fp/u{j+1:05d}.jpg",f"fp/F{k:05d}.jpg")
print(len(os.listdir("fp")))
