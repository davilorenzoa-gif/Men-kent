# rótulos dos produtos fictícios (copo do Pingado, garrafa da Faceira e da PRENSA) -> img/
from PIL import Image,ImageDraw,ImageFont
import random
def F(t,w=820,x=125):
    f=ImageFont.truetype('img/Archivo.ttf',t)
    try:f.set_variation_by_axes([x,w] if f.get_variation_axes()[0]['name'] in(b'Width','Width') else [w,x])
    except Exception:pass
    return f
def papel(W,H,c,g):
    im=Image.new('RGB',(W,H),c);d=ImageDraw.Draw(im);r=random.Random(1);b=im.getpixel((0,0))
    for _ in range(W*H//90):
        k=r.randint(-g,g);d.point((r.randrange(W),r.randrange(H)),tuple(max(0,min(255,v+k)) for v in b))
    return im,d
def tx(d,xy,s,f,c):d.text(xy,s,font=f,fill=c,anchor='mm')
S='/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'
im,d=papel(2400,700,'#b98a5a',16)
for x in(600,1800):
    d.ellipse((x-38,90,x+38,180),fill='#2b170c');d.line((x+20,98,x-20,172),fill='#b98a5a',width=9);tx(d,(x,350),'Pingado',ImageFont.truetype(S,215),'#2b170c');tx(d,(x,560),'CAFÉ DE BAIRRO',F(52,700),'#2b170c')
im.save('img/r_pingado.png')
im,d=papel(2400,620,'#f3e6cf',8)
d.rectangle((0,0,2400,46),fill='#d3200f');d.rectangle((0,574,2400,620),fill='#d3200f')
for x in(600,1800):tx(d,(x,255),'FACEIRA',F(215,900,75),'#d3200f');tx(d,(x,440),'GASOSA DE GUARANÁ',F(60,800),'#1d120c');tx(d,(x,515),'600 ml',F(38,600),'#1d120c')
im.save('img/r_faceira.png')
im,d=papel(2048,520,'#ece0c8',10)
for x in(512,1536):tx(d,(x,185),'PRENSA',ImageFont.truetype(S.replace('Italic',''),175),'#1b1a17');d.line((x-270,300,x+270,300),fill='#2f6a1c',width=5);tx(d,(x,360),'VERDE Nº1',F(46,800),'#2f6a1c');tx(d,(x,430),'prensado a frio',F(34,500),'#3a362e')
im.save('img/r_prensa.png')
