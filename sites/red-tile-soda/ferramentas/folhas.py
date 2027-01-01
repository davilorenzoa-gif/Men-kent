import json,io
from PIL import Image
idx=json.load(open('q/index.json'));F={}
for k,g in enumerate(idx):
    d=open(f'q/{k}.bin','rb').read();at=0
    for i,n in g: F[i]=d[at:at+n];at+=n
import os
from concurrent.futures import ProcessPoolExecutor
def faz(a):
    u,w,h,q,d=a
    sh=Image.new('RGB',(2*w,2*h),(8,164,67))
    for k in range(4):
        if u*4+k in F: sh.paste(Image.open(io.BytesIO(F[u*4+k])).resize((w,h),Image.LANCZOS),(k%2*w,(k>>1)*h))
    sh.save(f'previa/f/{d}{u:02d}.jpg',quality=q,subsampling=2,optimize=True)
with ProcessPoolExecutor() as ex: list(ex.map(faz,[(u,*c) for c in [(544,960,70,'p'),(720,1280,74,'g')] for u in range(89)]))
