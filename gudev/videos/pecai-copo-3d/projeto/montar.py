# junta q/%04d.png (720x1280) em 1080x1920: zoom lento, nitidez e o acabamento de câmera (brilho, vinheta, franja, grão novo a cada quadro)
import cv2,numpy as np,subprocess
from camera_pos import camera
W,H=1080,1920; D=[];ant=None
p=subprocess.Popen(f'ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 24 -i - -c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p -movflags +faststart pecai-3d.mp4'.split(),stdin=subprocess.PIPE)
for f in range(1,241):
    a=cv2.imread(f'q/{f:04d}.png'); assert a is not None and a.shape==(1280,720,3),f
    if ant is not None: D.append((round(float(cv2.absdiff(a,ant).mean()),2),f))
    ant=a; u=(f-1)/239; u=u*u*(3-2*u); z=1.5*(1+.045*u); cy=667
    M=np.float32([[z,0,540-z*360],[0,z,1.5*cy-z*cy]]); b=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    b+=.45*(b-cv2.GaussianBlur(b,(0,0),1.3)); p.stdin.write(camera(np.clip(b,0,255).astype(np.uint8),f).tobytes())
p.stdin.close(); assert p.wait()==0; print('maiores saltos',sorted(D)[-8:]); print('mediana',np.median([d[0] for d in D]))
