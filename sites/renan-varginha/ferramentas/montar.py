# python3 ferramentas/montar.py -> renan-varginha-arquivo-unico.html (tudo dentro, abre offline)
import re,base64,io,subprocess
from PIL import Image
b=lambda m,d:f'data:{m};base64,'+base64.b64encode(d).decode()
h=open('index.html').read();V={};C={}
LARG={'jaleco':(760,76),'sorriso':(640,64),'titulo-cbcd':(960,54)}
def foto(m):
    f=m.group(0)
    if f.endswith('og.jpg') : return f
    n=f.split('/')[1].split('.')[0];w,q=LARG.get(n,(520,54));i=Image.open(f)
    if i.width>w:i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    o=io.BytesIO();i.save(o,'WEBP',quality=q,method=6);return b('image/webp',o.getvalue())
for n in('rj1-2022','rj1-jun','rj1-ago'): subprocess.run(['ffmpeg','-v','error','-y','-i',f'video/{n}.mp4','-vf','scale=480:-2','-an','-c:v','libx264','-crf','31','-preset','veryslow','-pix_fmt','yuv420p','/tmp/m.mp4'],check=True);V[n]=b('video/mp4',open('/tmp/m.mp4','rb').read());C[n]=b('image/jpeg',open(f'img/{n}.jpg','rb').read())
h=re.sub(r'<link rel="preload"[^>]*>','',h);h=h.replace('poster="img/rj1-jun.jpg"','')
h=re.sub(r' srcset="[^"]*" sizes="[^"]*"','',h)
cab,resto=h.split('<style>',1);resto=re.sub(r'(?<![\w/.])img/[\w-]+\.webp',foto,resto)
# foto repetida: a pequena do "WhatsApp" usa a mesma
h=cab+'<style>'+resto
h=h.replace('fonts/mona-sans.woff2',b('font/woff2',open('fonts/mona-sans.woff2','rb').read()))
h=h.replace('href="favicon.svg"','href="'+b('image/svg+xml',open('favicon.svg','rb').read())+'"');h=re.sub(r'<link rel="(icon" type="image/png|apple)[^>]*>','',h)
import json
cena=open('js/cena.js').read().replace('</script','<\\/script')
i=h.rindex('<script>');h=h[:i]+f'<script>window.VIDEOS={json.dumps(V)};window.CAPAS={json.dumps(C)}</script><script>{cena}</script>'+h[i:]
open('renan-varginha-arquivo-unico.html','w').write(h);print(round(len(h)/1048576,2),'MB')
print('sobrou:',set(re.findall(r'(?:src|href)="((?!data:|http|#|tel|https)[^"]+)"',h)))
