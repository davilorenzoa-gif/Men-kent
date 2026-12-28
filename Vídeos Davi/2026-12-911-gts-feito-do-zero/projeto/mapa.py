"""Gera mapa.json (som x imagem). Tempos em segundos do vídeo."""
import json
G, E, M, W = 'porsche-991-2-carrera-gts-armytrix.opus', 'archive-aporee-22621-26258.mp3', 'archive-aporee-42168-48069.wav', 'archive-aporee-70247-81850.mp3'
ev = []; a = lambda **k: ev.append(k)
# AMBIENTE: o túnel existe do começo ao fim; nas etapas de computador fica longe
a(arq=E, camada='ambiente', em=0, de=30, dur=4.25, ganho=-9, fade=[.03, .35])
a(arq=E, camada='ambiente', em=3.95, de=108, dur=9.4, ganho=-19, fade=[.3, .5], eq=dict(lp=900))
a(arq=E, camada='ambiente', em=13.0, de=122, dur=10.8, ganho=-13, fade=[.5, .4], longe=[[13, .7], [20.5, .55], [22.5, .05]])
a(arq=E, camada='ambiente', em=23.4, de=140, dur=8.7, ganho=-8, fade=[.15, .3])
a(arq=E, camada='ambiente', em=31.9, de=88, dur=3.1, ganho=-15, fade=[.25, 1.2], longe=[[32, .3], [34.5, 1]])
# PNEUS no molhado: só os trechos sem passarinho nem voz (o segundo ouvido apontou)
p = lambda em, de, dur, g, **k: a(arq=W, camada='pneus', em=em, de=de, dur=dur, ganho=g, **{**dict(fade=[.04, .08], eq=dict(hp=160)), **k})
p(0, 45.0, 2.55, 0, pan=[[0, 0], [2.4, .15]]); p(2.48, 104.2, 1.7, 0, fade=[.04, .5])
p(20.7, 51.0, 2.85, 0, fade=[.7, .08], auto=[[20.7, -12], [22.8, 0]])
p(23.48, 99.0, 2.05, -1, pan=[[23.5, 0], [25.5, .12]])
p(25.48, 101.0, 1.55, 4, eq=dict(hp=90, sinos=[[900, 3, .8]]), pan=[[25.5, .35], [27, .5]])
p(27.0, 249.8, 2.05, 0, pan=[[27, -.1], [29, 0]]); p(29.0, 105.9, 2.9, 3, fade=[.04, .9])
# MOTOR: 911 GTS de verdade. Cada aceleração da gravação entra uma vez só
mt = dict(hp=38, sinos=[[320, -3, 1], [2800, -3, .8]]); mt2 = dict(hp=38, sinos=[[320, -3, 1], [3600, -5, .7]])
g = lambda em, de, dur, ga, nota, **k: a(arq=G, camada='motor', em=em, de=de, dur=dur, ganho=ga, nota=nota, **{**dict(eq=mt, reverb=.17, fade=[.04, .1]), **k})
g(0, 4.27, 1.84, -1, 'o carro vem de frente', fade=[.02, .5], longe=[[0, .25], [.8, 0], [1.8, .2]], pan=[[0, 0], [2.5, .15]])
g(2.40, 6.03, 1.8, 0, 'traseira: escape na cara', reverb=.25, fade=[.06, .4], longe=[[2.5, 0], [4, .5]], marca=2.5)
g(21.02, 14.4, 2.5, -1, 'o giro sobe em luz e movimento e chega no corte', fade=[.6, .06], reverb=.2, longe=[[21, .7], [22.6, .1]], eq=mt2)
g(23.40, 10.34, 2.1, 0, 'sem câmera', pan=[[23.5, 0], [25.5, .15]], marca=23.5)
g(25.46, 12.44, 1.55, -2, 'sem pista', eq=dict(hp=38, lp=5200, sinos=[[320, -3, 1]]), reverb=.12, pan=[[25.5, .3], [27, .45]])
g(26.95, 7.9, 2.1, 1, 'sem filmagem: traseira', reverb=.25, pan=[[27, -.12], [29, 0]])
g(28.90, 19.06, 2.1, 0, 'só criação', eq=mt2, fade=[.05, .25], marca=29.0)
g(30.85, 26.2, 1.75, -3, 'vai embora pelo túnel', eq=mt2, fade=[.2, .8], reverb=.4, longe=[[30.8, .15], [32.4, .95]])
# PASSAGENS: a coluna cruza a lente da esquerda pra direita
for em, de, d in ((15.5, 1.4, 2.6), (18.0, 122.6, 2.3), (20.5, 125.0, 2.3)):
    pico = {15.5: 1.25, 18.0: 1.2, 20.5: 1.0}[em]; a(arq=M, camada='passagem', em=em-pico, de=de, dur=d, ganho=-4, fade=[.7, .9], eq=dict(hp=45), pan=[[em-.9, -.4], [em+.9, .4]], nota='coluna')
# LÁPIS real, três gravações diferentes
q = dict(hp=350, lp=9000)
a(arq='mixkit-3194.mp3', camada='lapis', em=4.12, de=0, dur=1.85, ganho=-6, fade=[.02, .1], eq=q, pan=[[4.1, -.35], [5.9, .25]], reverb=.05, sala='quarto')
a(arq='mixkit-2376.mp3', camada='lapis', em=5.75, de=0, dur=.85, ganho=-7, fade=[.02, .08], eq=q, pan=[[5.7, .3], [6.6, -.1]], reverb=.05, sala='quarto')
a(arq='musica.wav', camada='musica', em=0, de=0, dur=35, ganho=-1, fade=[.02, .4])
json.dump(dict(dur=35.0, lufs=-14, pasta='sons', fade_fim=.5, sintetico=['musica'], camadas=dict(
    motor=dict(ganho=-4, comp=[-18, 2.2], abaixa=['musica', 5]), pneus=dict(ganho=-6), ambiente=dict(ganho=4), passagem=dict(ganho=2), lapis=dict(ganho=6), musica=dict(ganho=0)), eventos=ev), open('mapa.json', 'w'), ensure_ascii=False, indent=1)
