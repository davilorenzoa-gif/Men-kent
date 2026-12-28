"""Som do vídeo de 10 s: só gravação real, sem música. Cortes: 0 frente · 4,17 roda · 6,25 traseira."""
import json
G, E, W = 'porsche-991-2-carrera-gts-armytrix.opus', 'archive-aporee-22621-26258.mp3', 'archive-aporee-70247-81850.mp3'
B, C, F = 4.1667, 6.25, 10.0833; ev = []; a = lambda **k: ev.append(k)
a(arq=E, camada='ambiente', em=0, de=30, dur=F, ganho=-11, fade=[.05, .4])
p = lambda em, de, dur, g, **k: a(arq=W, camada='pneus', em=em, de=de, dur=dur, ganho=g, **{**dict(fade=[.05, .08], eq=dict(hp=160)), **k})
p(0, 45.0, 2.55, -4, fade=[.05, .3]); p(2.3, 104.2, 1.88, -4, fade=[.3, .06], pan=[[2.3, 0], [4.1, .1]])
p(B-.03, 51.0, 2.15, 4, eq=dict(hp=90, sinos=[[900, 3, .8]]), pan=[[B, -.15], [C, -.2]])
p(C-.03, 249.8, 2.1, 0); p(C+1.8, 105.9, 2.05, 1, fade=[.25, .4])
mt = dict(hp=38, sinos=[[320, -3, 1], [2800, -3, .8]]); mt2 = dict(hp=38, sinos=[[320, -3, 1], [3600, -5, .7]])
g = lambda em, de, dur, ga, nota, **k: a(arq=G, camada='motor', em=em, de=de, dur=dur, ganho=ga, nota=nota, **{**dict(eq=mt, reverb=.17, fade=[.05, .06]), **k})
g(0, 10.34, B+.01, -9, 'frente: motor fica atrás, mais longe', eq=dict(hp=38, lp=7000, sinos=[[320, -3, 1]]), reverb=.24, longe=[[0, .7], [B, .45]], fade=[.2, .05])
g(B-.02, 14.6, C-B+.01, -4, 'roda: mais perto, pneu na frente', eq=mt2, reverb=.12, pan=[[B, .15], [C, .2]], fade=[.015, .06], marca=B)
g(C-.02, 4.27, F-C+.02, 2, 'traseira: escape na cara', reverb=.25, longe=[[C, 0], [9.0, .12], [F, .4]], fade=[.015, .45], marca=C)
json.dump(dict(dur=F, lufs=-14, pasta='sons', fade_fim=.35, sintetico=[], camadas=dict(motor=dict(ganho=-3, comp=[-18, 2.2]), pneus=dict(ganho=-5), ambiente=dict(ganho=4)), eventos=ev), open('mapa.json', 'w'), ensure_ascii=False, indent=1)
