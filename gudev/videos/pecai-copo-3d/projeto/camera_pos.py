# acabamento de câmera: brilho em volta do que estoura, vinheta, franja de cor mínima e grão mais forte na sombra
# uso: python3 camera_pos.py entrada.png saida.png
import cv2, numpy as np, sys
def camera(a, semente=1):
    h, w = a.shape[:2]; k = h/1920; f = a.astype(np.float32)/255
    br = np.clip(f-.82, 0, 1); f = f + .22*cv2.GaussianBlur(br, (0, 0), 9*k) + .30*cv2.GaussianBlur(br, (0, 0), 38*k)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); u = (x-w/2)/(h/2); v = (y-h/2)/(h/2); r2 = u*u+v*v
    for c, e in ((0, .0009), (2, -.0009)):  # azul e vermelho deslocados ~1 px na borda
        f[..., c] = cv2.remap(f[..., c], x+(x-w/2)*e*r2, y+(y-h/2)*e*r2, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    f *= (1-.15*np.clip(r2-.15, 0, 1.3))[..., None]
    g = cv2.GaussianBlur(np.random.default_rng(semente).normal(0, 1, (h, w)).astype(np.float32), (0, 0), max(.5, .8*k)); g /= g.std()
    lum = f.mean(2); f += (g*(.003+.006*np.clip(1-lum, 0, 1)))[..., None]
    return (np.clip(f, 0, 1)*255+.5).astype(np.uint8)
if __name__ == '__main__': cv2.imwrite(sys.argv[2], camera(cv2.imread(sys.argv[1])))
