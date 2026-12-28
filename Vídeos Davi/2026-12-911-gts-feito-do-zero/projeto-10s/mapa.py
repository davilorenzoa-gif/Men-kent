"""Som do vídeo de 10 s: só gravação real, sem música. Cortes: 0 traseira (câmera dá a volta) · 3,08 frente · 5,42 roda · 7,25 frente."""
import json
G, E, W = 'porsche-991-2-carrera-gts-armytrix.opus', 'archive-aporee-22621-26258.mp3', 'archive-aporee-70247-81850.mp3'
A, B, C, F = 74/24, 130/24, 174/24, 242/24; ev = []; a = lambda **k: ev.append(k)
a(arq=E, camada='ambiente', em=0, de=30, dur=F, ganho=-10, fade=[.05, .4])
p = lambda em, de, dur, g, **k: a(arq=W, camada='pneus', em=em, de=de, dur=dur, ganho=g, **{**dict(fade=[.05, .08], eq=dict(hp=160)), **k})
p(0, 249.8, 2.05, -2, fade=[.05, .3]); p(1.8, 45.0, A-1.8+.02, 1, fade=[.3, .06], pan=[[1.8, 0], [A, .25]])
p(A-.03, 99.0, B-A+.05, -3)
p(B-.03, 104.2, C-B+.03, 5, eq=dict(hp=90, lp=6000, sinos=[[900, 3, .8]]), pan=[[B, -.1], [C, -.15]])
p(C-.03, 51.0, F-C+.03, -1, fade=[.05, .4])
mt = dict(hp=38, sinos=[[320, -3, 1], [2800, -3, .8]]); mt2 = dict(hp=38, sinos=[[320, -3, 1], [3600, -5, .7]])
g = lambda em, de, dur, ga, nota, **k: a(arq=G, camada='motor', em=em, de=de, dur=dur, ganho=ga, nota=nota, **{**dict(eq=mt, reverb=.17, fade=[.015, .05]), **k})
g(0, 4.27, A+.01, 1, 'traseira: escape na cara, some um pouco quando a câmera vai pro lado', reverb=.25, longe=[[0, 0], [1.6, 0], [A, .4]], pan=[[0, 0], [1.5, 0], [A, .35]], fade=[.02, .05])
g(A-.02, 10.34, B-A+.01, -10, 'frente: motor fica atrás', eq=dict(hp=38, lp=7500, sinos=[[320, -3, 1]]), reverb=.24, longe=[[A, .5], [B, .4]])
g(B-.02, 14.6, C-B+.01, -2, 'roda: mais perto', eq=mt2, reverb=.12, pan=[[B, .15], [C, .2]], marca=B)
g(C-.02, 19.06, F-C+.02, 0, 'frente de novo: acelera e vai embora', eq=mt2, reverb=.25, longe=[[C, .15], [9.0, .25], [F, .5]], fade=[.015, .45], marca=C)
json.dump(dict(dur=F, lufs=-14, pasta='sons', fade_fim=.35, sintetico=[], camadas=dict(motor=dict(ganho=-3, comp=[-18, 2.2]), pneus=dict(ganho=-5), ambiente=dict(ganho=4)), eventos=ev), open('mapa.json', 'w'), ensure_ascii=False, indent=1)
