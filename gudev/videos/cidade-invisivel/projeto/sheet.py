import sys,glob
from PIL import Image,ImageDraw
fs=sorted(glob.glob(sys.argv[1]+'/s*.jpg'),key=lambda f:float(f.split('/s')[-1][:-4]))
if len(sys.argv)>3: fs=[f for f in fs if float(f.split('/s')[-1][:-4]) in [float(x) for x in sys.argv[3].split(',')]]
w=270;cols=8
ims=[Image.open(f) for f in fs];h=int(w*ims[0].height/ims[0].width)
c=Image.new('RGB',(cols*w,((len(ims)+cols-1)//cols)*(h+20)),'white');d=ImageDraw.Draw(c)
for k,(f,i) in enumerate(zip(fs,ims)):
  x,y=(k%cols)*w,(k//cols)*(h+20);c.paste(i.resize((w,h)),(x,y+20));d.text((x+4,y+4),f.split('/s')[-1][:-4],fill='black')
c.save(sys.argv[2])
