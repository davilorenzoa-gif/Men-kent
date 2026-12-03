import sys,glob
from PIL import Image,ImageDraw
fs=sys.argv[2:]; out=sys.argv[1]; n=len(fs); cols=min(n,7); rows=(n+cols-1)//cols
S=Image.new('RGB',(cols*270,rows*480),'#333')
for i,f in enumerate(fs):
  im=Image.open(f).resize((270,480)); S.paste(im,((i%cols)*270,(i//cols)*480)); ImageDraw.Draw(S).text(((i%cols)*270+4,(i//cols)*480+4),f.split('/')[-1],fill='lime')
S.save(out)
