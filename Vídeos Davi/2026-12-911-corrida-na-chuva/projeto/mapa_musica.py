"""Som da corrida pra versão com música: só gravação real, cortes nas batidas. Gera mapa-musica.json. A música entra depois, em juntar_musica.py."""
import json
CORTES = [0, 3.375, 7.25, 10.417, 13.583, 15.75, 18.25]; A, B, C, D, E_, F = CORTES[1:]
G, E, W, N = 'porsche-911-gt3-rs-991.opus', 'archive-aporee-22621-26258.mp3', 'archive-aporee-70247-81850.mp3', 'archive-aporee-58983-67686.flac'
ev = []; a = lambda **k: ev.append(k); eq = dict(hp=60, lp=9500, sinos=[[130, 5, .8], [300, 2.5, .8], [2600, 2, .6]])
a(arq=E, camada='ambiente', em=0, de=30, dur=F, ganho=-10, fade=[.05, .4])
p = lambda em, de, dur, g: a(arq=W, camada='pneus', em=em, de=de, dur=dur, ganho=g, fade=[.2, .2], eq=dict(hp=140, lp=6500))
p(0, 249.8, 2.05, 0); p(1.8, 45.0, 1.75, 0); p(3.3, 99.0, 2.4, -1); p(5.5, 51.0, 1.9, -1); p(7.2, 104.2, 1.7, -6); p(8.7, 105.9, 1.8, -6); p(10.35, 47.6, 1.75, -1); p(11.9, 100.9, 1.8, -1); p(13.55, 52.7, 1.1, -5); p(15.7, 242.0, 2.5, -2)
def m(em, de, dur, g, nota, **k): a(arq=N, camada='motor', em=em, de=de, dur=dur, ganho=g, nota=nota, eq=eq, **{**dict(reverb=.15, fade=[.03, .06]), **k})
def gt3(em, de, dur, g, nota, **k): a(arq=G, camada='gt3rs', em=em, de=de, dur=dur, ganho=g, nota=nota, eq=dict(hp=45, lp=11500, sinos=[[160, 2.5, .8], [2800, -2, .8]]), **{**dict(reverb=.15, fade=[.03, .08]), **k})
# 911 GT3 RS (991) real na frente; o Nürburgring fica por baixo como o rival. Fora: 9-19 s (música), 82-98 s (voz), 139-141,8 s (tom)
gt3(0, 123.95, A+.04, 3, '1: GT3 RS pisa e puxa', auto=[[0, -2], [A, 2]], pan=[[0, -.3], [A, -.1]], fade=[.15, .06])
m(0, 177.3, A+.04, 7, '1: rival na frente', auto=[[0, -3], [A, 3]], pan=[[0, .3], [A, .2]], fade=[.4, .06])
gt3(A-.02, 128.22, B-A+.04, 3, '2: GT3 RS troca de marcha e sobe até o topo', auto=[[A, -1], [B, 2]], pan=[[A, .1], [B, .2]])
m(A-.02, 47.7, B-A+.04, 5, '2: rival ultrapassado', auto=[[A, 0], [B, 2]], pan=[[A, -.2], [B, -.4]])
gt3(B-.02, 142.0, C-B+.04, 1, '3: do alto, troca de marcha', auto=[[B, -2], [C, 1]], pan=[[B, .35], [C, -.3]], reverb=.3)
m(B-.02, 16.9, C-B+.04, 13, '3: rival', auto=[[B, -2], [C, 1]], pan=[[B, .1], [C, -.4]], reverb=.3)
gt3(C-.02, 78.3, D-C+.04, 4, '4: de frente, duas aceleradas', auto=[[C, 0], [D, 2]], pan=[[C, -.2], [D, -.1]])
m(C-.02, 167.6, D-C+.04, 9, '4: rival lado a lado', auto=[[C, -2], [D, 4]], pan=[[C, .3], [D, .4]])
PASSA = 13.583+1.58
m(D-.02, 8.85-(PASSA-D)-.02, F-D+.02, 4, '5 e 6: passagem real pela câmera e vai embora, tom caindo', reverb=.12, fade=[.12, .8], auto=[[D, 5], [PASSA-.3, 0], [PASSA+.5, 2], [F, 9]], marca=PASSA)
json.dump(dict(dur=F, lufs=-14, pasta='sons', fade_fim=.6, sintetico=[], camadas={'motor': dict(ganho=0, comp=[-16, 1.8]), 'gt3rs': dict(ganho=0, comp=[-14, 1.8]), 'pneus': dict(ganho=-12), 'ambiente': dict(ganho=-3)}, eventos=ev), open('mapa-musica.json', 'w'), ensure_ascii=False, indent=1)
