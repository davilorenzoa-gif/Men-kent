"""Som da corrida pra versão com música: só gravação real, cortes nas batidas. Gera mapa-musica.json. A música entra depois, em juntar_musica.py."""
import json
CORTES = [0, 3.375, 7.25, 10.417, 13.583, 15.75, 18.25]; A, B, C, D, E_, F = CORTES[1:]
G, E, W, N = 'porsche-991-2-carrera-gts-armytrix.opus', 'archive-aporee-22621-26258.mp3', 'archive-aporee-70247-81850.mp3', 'archive-aporee-58983-67686.flac'
ev = []; a = lambda **k: ev.append(k); eq = dict(hp=60, lp=9500, sinos=[[130, 5, .8], [300, 2.5, .8], [2600, 2, .6]])
a(arq=E, camada='ambiente', em=0, de=30, dur=F, ganho=-10, fade=[.05, .4])
p = lambda em, de, dur, g: a(arq=W, camada='pneus', em=em, de=de, dur=dur, ganho=g, fade=[.2, .2], eq=dict(hp=140, lp=6500))
p(0, 249.8, 2.05, 0); p(1.8, 45.0, 1.75, 0); p(3.3, 99.0, 2.4, -1); p(5.5, 51.0, 1.9, -1); p(7.2, 104.2, 1.7, -6); p(8.7, 105.9, 1.8, -6); p(10.35, 47.6, 1.75, -1); p(11.9, 100.9, 1.8, -1); p(13.55, 52.7, 1.1, -5); p(15.7, 242.0, 2.5, -2)
def m(em, de, dur, g, nota, **k): a(arq=N, camada='motor', em=em, de=de, dur=dur, ganho=g, nota=nota, eq=eq, **{**dict(reverb=.15, fade=[.03, .06]), **k})
def gts(em, de, g, nota, pan=0, dur=1.25): a(arq=G, camada='911gts', em=em, de=de, dur=dur, ganho=g, nota=nota, eq=dict(hp=38, lp=11000, sinos=[[150, 3, .8], [2800, -3, .8]]), reverb=.18, fade=[.03, .4], pan=[[em, pan], [em+dur, pan*.3]])
m(0, 177.3, A+.04, 14, '1: puxada longa subindo de giro', auto=[[0, -3], [A, 3]], pan=[[0, -.3], [A, -.1]], fade=[.4, .06])
gts(.02, 6.10, 2, '1: 911 GTS pisa', dur=1.9); gts(2.12, 8.18, 1, '1: 911 GTS reduz antes do corte', -.2)
m(A-.02, 47.7, B-A+.04, 11, '2: ultrapassa', auto=[[A, -2], [B, 4]], pan=[[A, 0], [B, .15]]); gts(A+.02, 19.18, 2, '2: 911 GTS pisa pra sair do vácuo'); gts(5.68, 10.38, 0, '2: 911 GTS emparelha', -.3)
m(B-.02, 16.9, C-B+.04, 20, '3: do alto, troca de marcha', auto=[[B, -2], [C, 1]], pan=[[B, .35], [C, -.3]], reverb=.3)
m(C-.02, 167.6, D-C+.04, 12, '4: lado a lado, de frente', auto=[[C, -2], [D, 4]]); gts(C+.02, 26.32, 2, '4: 911 GTS de frente'); gts(12.72, 12.50, 1, '4: 911 GTS rival', .4, .95)
PASSA = 13.583+1.58
m(D-.02, 8.85-(PASSA-D)-.02, F-D+.02, 4, '5 e 6: passagem real pela câmera e vai embora, tom caindo', reverb=.12, fade=[.12, .8], auto=[[D, 5], [PASSA-.3, 0], [PASSA+.5, 2], [F, 9]], marca=PASSA)
gts(E_+.02, 4.42, -2, '6: 911 GTS indo embora', .1, 1.1)
json.dump(dict(dur=F, lufs=-14, pasta='sons', fade_fim=.6, sintetico=[], camadas={'motor': dict(ganho=0, comp=[-16, 1.8]), '911gts': dict(ganho=0, comp=[-14, 1.8]), 'pneus': dict(ganho=-12), 'ambiente': dict(ganho=-3)}, eventos=ev), open('mapa-musica.json', 'w'), ensure_ascii=False, indent=1)
