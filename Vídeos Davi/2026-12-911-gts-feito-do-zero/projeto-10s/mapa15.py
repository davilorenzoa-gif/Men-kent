"""Som do vídeo de 15 s: aceleração longa é o centro. Só gravação real, sem música.
Cortes: 0 traseira · 4,83 frente · 8,67 frente fechada · 11,67 frente aberta · 15 fim."""
import json
G, E, W, N = 'porsche-991-2-carrera-gts-armytrix.opus', 'archive-aporee-22621-26258.mp3', 'archive-aporee-70247-81850.mp3', 'archive-aporee-58983-67686.flac'
A, B, C, F = 116/24, 208/24, 280/24, 15.; ev = []; a = lambda **k: ev.append(k)
a(arq=E, camada='ambiente', em=0, de=30, dur=F, ganho=-10, fade=[.05, .4])
p = lambda em, de, dur, g: a(arq=W, camada='pneus', em=em, de=de, dur=dur, ganho=g, fade=[.25, .25], eq=dict(hp=140, lp=6500))
p(0, 249.8, 2.05, -3); p(1.8, 45.0, 2.5, -3); p(4.05, 99.0, 2.4, -4); p(6.25, 51.0, 2.8, -4); p(8.8, 104.2, 1.9, -2); p(10.45, 105.9, 3.05, -4); p(13.25, 47.6, 1.75, -4)
a(arq=G, camada='motor', em=0, de=10.45, dur=.9, ganho=-6, nota='911 GTS: reduzida e pisa', eq=dict(hp=38, sinos=[[2800, -3, .8]]), reverb=.2, fade=[.015, .35])
corpo = [[130, 5, .8], [300, 2, .8], [2600, 3, .6]]
a(arq=N, camada='motor', em=.5, de=46.5, dur=B-.5+.04, ganho=9, nota='puxada longa, troca de marcha no corte', eq=dict(hp=60, lp=9000, sinos=corpo), reverb=.2,
  auto=[[.5, -5], [2, -3], [3.5, 0], [5, 3], [7, 5], [8.1, 5], [8.45, -5], [8.7, -8]], pan=[[0, 0], [3, 0], [A, .25], [A+.05, 0], [B, .1]], fade=[.3, .05])
a(arq=N, camada='motor', em=B-.02, de=29.6, dur=F-B+.02, ganho=11, nota='marcha seguinte: puxa até o fim', eq=dict(hp=60, lp=9000, sinos=corpo), reverb=.18,
  auto=[[B, 1], [B+.3, -3], [10, -1], [12, 4], [13.5, 7], [15, 9]], pan=[[B, .15], [C, .15], [C+.05, 0], [F, -.1]], fade=[.004, .5], marca=B)
json.dump(dict(dur=F, lufs=-13, pasta='sons', fade_fim=.45, sintetico=[], camadas=dict(motor=dict(ganho=0, comp=[-16, 1.8]), pneus=dict(ganho=-12), ambiente=dict(ganho=-3)), eventos=ev), open('mapa15.json', 'w'), ensure_ascii=False, indent=1)
