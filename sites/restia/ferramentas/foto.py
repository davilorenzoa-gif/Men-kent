#!/usr/bin/env python3
"""Recorte em perspectiva do HDRI studio_garden (Poly Haven, CC0) + tampo da bancada. Uso: foto.py <garden.jpg> <pasta ph>"""
import sys, numpy as np, pathlib
from PIL import Image
from scipy.ndimage import map_coordinates
D = pathlib.Path(__file__).parent.parent; Image.MAX_IMAGE_PIXELS = None
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')); h, w = a.shape[:2]
def persp(lon, lat, fov, W, H):
    f = W/2/np.tan(np.radians(fov/2)); x, y = np.meshgrid(np.arange(W)-W/2, H/2-np.arange(H)); d = np.stack([x, y, np.full_like(x, f, 'f8')], -1); d /= np.linalg.norm(d, axis=-1, keepdims=True)
    t = np.radians(lat); dy, dz = d[..., 1]*np.cos(t)+d[..., 2]*np.sin(t), -d[..., 1]*np.sin(t)+d[..., 2]*np.cos(t)
    u = ((np.arctan2(d[..., 0], dz)/(2*np.pi)+lon) % 1)*w; v = (.5-np.arcsin(np.clip(dy, -1, 1))/np.pi)*h
    return np.stack([map_coordinates(a[..., k], [v, u], order=1, mode='wrap') for k in range(3)], -1)
Image.fromarray(persp(.735, 4, 88, 1760, 1100)).save(D/'img/foto.webp', quality=74, method=6)
Image.fromarray(persp(.47, 14, 80, 512, 692)).save(D/'img/fora.webp', quality=70, method=6)  # o que se vê pela janela
Image.open(sys.argv[2]+'/oak_wood_planks/Diffuse.jpg').resize((1280, 1280), 3).save(D/'img/mesa.webp', quality=74, method=6)
