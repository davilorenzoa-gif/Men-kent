# Recorta pedaços de interface dos quadros gravados (viram camadas que saltam da tela no 3D).
# Saída: assets/ui/<nome>.png (RGBA) + assets/ui/recortes.json com a posição de cada um na tela (0..1)
import json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
import os
os.makedirs('assets/ui', exist_ok=True)
def pill(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle([0,0,im.size[0]-1,im.size[1]-1], r, fill=255)
    im = im.convert('RGBA'); im.putalpha(m); return im
def key(im, bg, tol=38, soft=30):
    a = np.asarray(im.convert('RGB')).astype(float)
    d = np.sqrt(((a - np.array(bg))**2).sum(-1))
    al = np.clip((d - tol) / soft, 0, 1)
    al = np.asarray(Image.fromarray((al*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255
    out = np.dstack([a, al*255]).astype(np.uint8); return Image.fromarray(out, 'RGBA')
J = {}
def save(nome, src, box, im, W, H):
    im.save(f'assets/ui/{nome}.png')
    x0,y0,x1,y1 = box
    J[nome] = {'src': src, 'x0': x0/W, 'y0': y0/H, 'x1': x1/W, 'y1': y1/H}
K = Image.open('seq/katraka/000.jpg'); W,H = K.size
b=(100,180,690,532); save('k_logo','katraka',b, key(K.crop(b), K.getpixel((40,300)), 34, 26), W,H)
b=(30,1082,750,1194); save('k_botao','katraka',b, pill(K.crop(b), 56), W,H)
b=(24,612,580,858); save('k_titulo','katraka',b, key(K.crop(b), K.getpixel((640,700)), 40, 30), W,H)
P = Image.open('seq/pecai/100.jpg'); W,H = P.size
bg = P.getpixel((40,1250))
b=(52,748,316,1182); save('p_10','pecai',b, key(P.crop(b), bg, 26, 24), W,H)
b=(312,782,540,1182); save('p_2','pecai',b, key(P.crop(b), bg, 26, 24), W,H)
b=(536,800,732,1182); save('p_1','pecai',b, key(P.crop(b), bg, 26, 24), W,H)
b=(36,1560,746,1660); save('p_botao','pecai',b, pill(P.crop(b), 50), W,H)
A = Image.open('seq/andrade/000.jpg'); W,H = A.size
b=(500,262,1300,640); 
crop = A.crop(b); a = np.asarray(crop.convert('RGB')).astype(float); L = a.mean(-1)
al = np.clip((L - 95) / 40, 0, 1); al = np.maximum(al, np.clip((a[...,0]-a[...,2]-30)/30,0,1))
Image.fromarray(np.dstack([a, al*255]).astype(np.uint8), 'RGBA').save('assets/ui/a_logo.png'); J['a_logo']={'src':'andrade','x0':b[0]/W,'y0':b[1]/H,'x1':b[2]/W,'y1':b[3]/H}
b=(534,936,958,1012); save('a_botao','andrade',b, pill(A.crop(b), 8), W,H)
json.dump(J, open('assets/ui/recortes.json','w'), indent=1)
print(json.dumps(J)[:400])
