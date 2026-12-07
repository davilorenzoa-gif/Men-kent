import sys, subprocess, json, os
from PIL import Image, ImageDraw, ImageFont
src, out, step = sys.argv[1], sys.argv[2], float(sys.argv[3])
info = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration:stream=width,height','-select_streams','v:0','-of','json',src]))
dur = float(info['format']['duration']); w=info['streams'][0]['width']; h=info['streams'][0]['height']
tw = 320; th = int(h*tw/w)
ts=[]; t=0.0
while t < dur-0.05: ts.append(t); t+=step
cols = 6 if w>h else 8
rows = (len(ts)+cols-1)//cols
sheet = Image.new('RGB',(cols*tw, rows*th),(0,0,0))
d = ImageDraw.Draw(sheet)
for i,t in enumerate(ts):
    raw = subprocess.check_output(['ffmpeg','-v','error','-ss',f'{t:.3f}','-i',src,'-frames:v','1','-vf',f'scale={tw}:{th}','-f','rawvideo','-pix_fmt','rgb24','-'])
    if len(raw) < tw*th*3: continue
    im = Image.frombytes('RGB',(tw,th),raw[:tw*th*3])
    x=(i%cols)*tw; y=(i//cols)*th
    sheet.paste(im,(x,y))
    d.rectangle([x,y,x+58,y+18],fill=(0,0,0)); d.text((x+3,y+3),f'{t:.1f}s',fill=(255,255,0))
sheet.save(out, quality=80)
print(out, len(ts), sheet.size)
