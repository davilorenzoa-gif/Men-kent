#!/usr/bin/env python3
"""Prepara as fotos do Comal (conceito GuDev, taqueria fictícia).

Fotos do Unsplash (licença Unsplash), baixadas pelo ID em 2400 px:
  curl "https://images.unsplash.com/photo-<ID>?w=2400&q=85&fm=jpg" -o <ORIG>/<ID>.jpg
Recortes (ISNet, gudev/ferramentas/recortar_fundo.py) em <CUT>/:
  prato.png (crop do 1551504734), 1583119022894...png, 1582169296194...png, 1624371414361...png
Uso: python3 preparar_fotos.py <ORIG> <CUT> sites/comal/img
"""
import sys, os
from PIL import Image, ImageFilter
import numpy as np
ORIG, CUT, OUT = sys.argv[1:4]

def abre(i): return Image.open(f'{ORIG}/{i}.jpg').convert('RGB')

def corta(im, prop, fx=.5, fy=.5):
    w, h = im.size
    if w / h > prop: nw, nh = int(h * prop), h
    else: nw, nh = w, int(w / prop)
    x = int((w - nw) * fx); y = int((h - nh) * fy)
    return im.crop((x, y, x + nw, y + nh))

def salva(im, nome, larg, q=78):
    im = im.copy(); im.thumbnail((larg, larg * 4), Image.LANCZOS)
    im.save(f'{OUT}/{nome}.webp', quality=q, method=6); print(nome, im.size)

def recorte(arq, corte=(90, 120), apaga=None):
    im = Image.open(f'{CUT}/{arq}.png').convert('RGBA')
    a = np.asarray(im.split()[3], np.float32)
    a = np.clip((a - corte[0]) / corte[1], 0, 1) * 255
    if apaga:
        h, w = a.shape
        for (x0, y0, x1, y1) in apaga: a[int(y0*h):int(y1*h), int(x0*w):int(x1*w)] = 0
    im.putalpha(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6)))
    return im.crop(im.split()[3].getbbox())

salva(recorte('prato', (110, 110)), 'tacos', 1000, 80)
salva(recorte('1583119022894-919a68a3d0e3'), 'pimenta', 640, 82)
salva(recorte('1582169296194-e4d644c48063', (120, 100), [(.80, 0, 1, .75), (.55, 0, .8, .14)]), 'nachos', 720, 76)
salva(recorte('1624371414361-e670edf4898d'), 'churros', 820, 76)

# O dia: 2 fotos em pé (3:4) por hora
dia = {
  '09h-a': ('1586511925558-a4c6376fe65f', .5), '09h-b': ('1512838243191-e81e8f66f1fd', .35),
  '12h-a': ('1565299585323-38d6b0865b47', .3), '12h-b': ('1599974579688-8dbdd335c77f', .5),
  '16h-a': ('1565123409695-7b5ef63a2efb', .48), '16h-b': ('1556679343-c7306c1976bc', .5),
  '23h-a': ('1615870216519-2f9fa575fa5c', .55), '23h-b': ('1624371414361-e670edf4898d', .6),
}
for n, (i, fx) in dia.items(): salva(corta(abre(i), 3 / 4, fx), f'dia/{n}', 520, 72)

# Cardápio: quadradas
menu = {
  'pastor': ('1613514785940-daed07799d9b', .45), 'carnitas': ('1599974579688-8dbdd335c77f', .5),
  'peixe': ('1611250188496-e966043a0629', .55), 'burrito': ('1566740933430-b5e70b06d2d5', .5),
  'quesadilla': ('1618040996337-56904b7850b9', .4), 'nachos': ('1582169296194-e4d644c48063', .5),
  'churros': ('1624371414361-e670edf4898d', .55), 'tamarindo': ('1556679343-c7306c1976bc', .5),
}
for n, (i, fx) in menu.items():
    q = corta(abre(i), 1, fx); salva(q, f'menu/{n}', 540, 72); salva(q, f'mini/{n}', 120, 66)

# Panorama 3:1
salva(corta(abre('1588252303782-cb80119abd6d'), 3, .5, .5), 'panorama', 2100, 64)
