from PIL import Image, ImageDraw, ImageFont
import glob,random,sys
W,H=2048,520
fonts=glob.glob('/usr/share/fonts/**/*.ttf',recursive=True)
def f(names,s):
    for n in names:
        for p in fonts:
            if n.lower() in p.lower(): return ImageFont.truetype(p,s)
    return ImageFont.load_default()
for nome,cor,ing in [("VERDE","#2f4a1c","kiwi · limão · maçã · gengibre · pera"),("RUBI","#5a1424","romã · lichia · maçã"),("SOL","#6a4a06","limão-siciliano · pera · gengibre"),("SEU","#2b2a24","as frutas que você escolheu")]:
    im=Image.new("RGB",(W,H),"#e9dcc3"); d=ImageDraw.Draw(im)
    random.seed(1)
    for i in range(9000):
        x,y=random.randrange(W),random.randrange(H); c=random.randint(205,235); d.point((x,y),(c,c-12,c-35))
    big=f(["LiberationSerif-Bold"],150); sm=f(["LiberationSans-Bold."],34); xs=f(["LiberationSans-Regular"],30)
    # front centered around u=0.75 (blender cylinder front faces -Y depends); draw twice to be safe
    for cx in (W*0.25, W*0.75):
        d.text((cx,150),"PRENSA",font=big,fill="#1b1a17",anchor="mm")
        d.line((cx-260,250,cx+260,250),fill=cor,width=4)
        d.text((cx,300),(nome+" SUCO" if nome=="SEU" else nome+"  Nº1"),font=sm,fill=cor,anchor="mm")
        d.text((cx,360),ing,font=xs,fill="#3a362e",anchor="mm")
        d.text((cx,430),"PRENSADO A FRIO · 300 ml",font=xs,fill="#3a362e",anchor="mm")
    im.save(f"label_{nome.lower()}.png")
# rótulo com faixa vazia pro nome (e a máscara da faixa em magenta)
for arq,cor_faixa in (("label_nome.png",None),("label_mascara.png","#ff00ff")):
    im=Image.new("RGB",(W,H),"#e9dcc3"); d=ImageDraw.Draw(im)
    random.seed(1)
    for i in range(9000):
        x,y=random.randrange(W),random.randrange(H); c=random.randint(205,235); d.point((x,y),(c,c-12,c-35))
    big=f(["LiberationSerif-Bold"],120); xs=f(["LiberationSans-Regular"],30)
    for cx in (W*0.25, W*0.75):
        d.text((cx,105),"PRENSA",font=big,fill="#1b1a17",anchor="mm")
        d.line((cx-230,185,cx+230,185),fill="#2b2a24",width=3)
        if cor_faixa: d.rectangle((cx-250,205,cx+250,405),fill=cor_faixa)
        d.text((cx,450),"PRENSADO A FRIO · 300 ml",font=xs,fill="#3a362e",anchor="mm")
    im.save(arq)
print(fonts[:5])
