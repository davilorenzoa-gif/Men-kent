"""Som da corrida: só gravação real (Nürburgring, 911 GTS, pneu no molhado), sem música. Cortes iguais aos do montar.py."""
import json
CORTES = [0, 3.3, 6.9, 10.1, 13.7, 16.0]; A, B, C, D, F = CORTES[1:]
G, E, W, N = 'porsche-991-2-carrera-gts-armytrix.opus', 'archive-aporee-22621-26258.mp3', 'archive-aporee-70247-81850.mp3', 'archive-aporee-58983-67686.flac'
ev = []; a = lambda **k: ev.append(k); corpo = [[130, 5, .8], [300, 2, .8], [2600, 3, .6]]; eq = dict(hp=60, lp=9500, sinos=corpo)
a(arq=E, camada='ambiente', em=0, de=30, dur=F, ganho=-10, fade=[.05, .4])
p = lambda em, de, dur, g: a(arq=W, camada='pneus', em=em, de=de, dur=dur, ganho=g, fade=[.2, .2], eq=dict(hp=140, lp=6500))
p(0, 249.8, 2.05, 0); p(1.8, 45.0, 1.7, 0); p(3.25, 99.0, 2.4, -1); p(5.4, 51.0, 1.7, -1); p(6.85, 104.2, 1.9, -6); p(8.6, 105.9, 1.7, -6); p(10.05, 47.6, 1.75, -1); p(11.6, 100.9, 2.3, -1); p(13.7, 52.7, 1.1, -5)
m = lambda em, de, dur, g, nota, **k: a(arq=N, camada='motor', em=em, de=de, dur=dur, ganho=g, nota=nota, eq=eq, **{**dict(reverb=.18, fade=[.02, .05]), **k})
m(0, 29.7, A+.04, 13, '1: colado na traseira, puxada longa', auto=[[0, -2], [2, 1], [A, 4]], pan=[[0, -.3], [A, -.2]], fade=[.12, .05])
m(A-.02, 46.4, B-A+.04, 9, '2: sai do vácuo e ultrapassa', auto=[[A, -4], [A+1.2, 1], [B-.6, 5], [B, 6]], pan=[[A, 0], [B, .1]])
a(arq=G, camada='motor', em=A+.35, de=10.45, dur=.9, ganho=-5, nota='911 GTS: reduz e pisa na hora de sair', eq=dict(hp=38, sinos=[[2800, -3, .8]]), reverb=.2, fade=[.015, .35])
m(B-.02, 167.2, C-B+.04, 11, '3: visto de cima, mais longe', auto=[[B, -2], [C, 1]], pan=[[B, .35], [C, -.3]], reverb=.3)
m(C-.02, 87.7, D-C+.04, 10, '4: lado a lado, de frente', auto=[[C, -2], [C+1, 1], [D, 6]], pan=[[C, 0], [D, 0]])
PASSA = D+(124.5/58-.75)
m(PASSA-1.7, 8.85-1.7, F-PASSA+1.7, 4, '5: passagem real pela câmera, com o tom caindo', reverb=.12, fade=[.3, .5], auto=[[D, 5], [PASSA-.3, 0], [F, 2]], marca=PASSA)
m(PASSA+.10, 175.0, F-PASSA-.1, 2, '5: o rival passa logo atrás', reverb=.12, fade=[.05, .5])
json.dump(dict(dur=F, lufs=-13, pasta='sons', fade_fim=.45, sintetico=[], camadas=dict(motor=dict(ganho=0, comp=[-16, 1.8]), pneus=dict(ganho=-12), ambiente=dict(ganho=-3)), eventos=ev), open('mapa.json', 'w'), ensure_ascii=False, indent=1)
