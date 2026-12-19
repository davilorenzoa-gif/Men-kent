import numpy as np
from PIL import Image, ImageFilter
c = Image.open('tex/Color_01a28b65-8f63-74e8-931e-39d21fc4f28f-jpg').convert('RGB').resize((1024,1024), Image.LANCZOS)
a = np.asarray(c).astype(np.float32)/255.
r,g,b = a[...,0],a[...,1],a[...,2]
mx = np.maximum(g,b)
mn=np.minimum(np.minimum(r,g),b); sat=(np.maximum(r,mx)-mn)/(np.maximum(r,mx)+1e-3)
paint = (r > g*1.3) & (r > b*1.3) & (sat > 0.28) & (r > 0.12)
lum = 0.2126*r+0.7152*g+0.0722*b
claro = (~paint) & (lum > 0.35)
def limpa(m, k):
    im = Image.fromarray((m*255).astype(np.uint8))
    im = im.filter(ImageFilter.MedianFilter(k)).filter(ImageFilter.MedianFilter(k))
    return im.filter(ImageFilter.GaussianBlur(1.6))
P = limpa(paint, 9); C = limpa(claro, 3)
z = Image.new('L', P.size, 0)
Image.merge('RGB', (z, P, C)).save('mask.png')
P.save('mask-tinta.png')
print('ok', paint.mean(), claro.mean())
