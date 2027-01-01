import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
import glob
p='tex-Beetle_Fusca_Version_1_base_color_2.png.png';a=Image.open(p).convert('RGBA')
# placa cinza antiga, fictícia: região do texto (está de cabeça pra baixo na textura)
x0,y0,x1,y1=262,328,470,394
pl=Image.new('RGBA',((x1-x0)*6,(y1-y0)*6),(158,158,152,255));d=ImageDraw.Draw(pl)
f=[g for g in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in g and ('Narrow' in g or 'Condensed' in g)] or [g for g in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in g]
print(f[0]);W,H=pl.size
d.text((W/2,H*.16),'SERRA DO RIO DO RASTRO',font=ImageFont.truetype(f[0],46),fill=(25,25,25),anchor='mm');d.text((W/2,H*.62),'1ª MARCHA',font=ImageFont.truetype(f[0],225),fill=(22,22,22),anchor='mm')
d.rectangle((6,6,W-7,H-7),outline=(70,70,68),width=8)
pl=pl.rotate(180).resize((x1-x0,y1-y0),Image.LANCZOS);a.paste(pl,(x0,y0));a.resize((1024,1024)).save('cor2.png')
