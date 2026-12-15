import re,base64,io,sys
from PIL import Image
src=open('index.html').read()
grande={'varal','entrada','salao','salao-verde','cozinha','na-mao'}
def img(m):
    n=m.group(1); im=Image.open(f'img/{n}.webp'); w=1100 if n in grande else 700
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    b=io.BytesIO(); im.save(b,'WEBP',quality=70); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
out=re.sub(r'img/([a-z\-]+)\.webp',img,src)
out=re.sub(r'fonts/([a-z]+)\.woff2',lambda m:'data:font/woff2;base64,'+base64.b64encode(open(f'fonts/{m.group(1)}.woff2','rb').read()).decode(),out)
assert 'img/' not in out and 'fonts/' not in out
open('quintal-burger-arquivo-unico.html','w').write(out); print(round(len(out)/1e6,2),'MB')
