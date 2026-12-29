"""Mapa 3 (29/12): o mapa-musica.json (gravações reais) + os 5 áudios da ElevenLabs que o Davi mandou, um por plano, cada um onde a rotação dele casa com a imagem.
São som gerado por IA: entram por baixo ou ao lado do GT3 RS real, nunca no lugar dele. Medido em cada arquivo: rotação sobe em onboard 5,9-9,4 s, pista2 10,2-14 s, flat 5-9 s; carro passa em pista1 4,75 s."""
import json, sys
SO = sys.argv[1:] ; M = json.load(open('mapa-musica.json')); A, B, C, D, E_, F = 3.375, 7.25, 10.417, 13.583, 15.75, 18.25; P = 15.16
eq = dict(hp=55, lp=12000, sinos=[[3200, -2, .8]])
def a(n, em, de, dur, g, nota, **k): M['eventos'].append(dict(arq=f'elevenlabs-{n}.wav', camada='ia', em=em, de=de, dur=dur, ganho=g+3, nota=nota, eq=eq, **{**dict(fade=[.06, .08], reverb=.06), **k}))
a('onboard', 0, 5.95, A+.04, 18, '1: rotação subindo de 150 a 250 Hz', auto=[[0, 3], [A, -5]], pan=[[0, .15], [A, .1]], fade=[.12, .06])
a('pista2', A-.02, 10.15, B-A+.04, 10, '2: ultrapassagem, giro sobe até o topo', auto=[[A, -1], [B, 2]], pan=[[A, -.2], [B, .3]])
a('flat', B-.02, 6.0, C-B+.04, 15, '3: do alto, motor cheio e contínuo', pan=[[B, .3], [C, -.2]], reverb=.2)
a('piloto', C-.02, .4, D-C+.04, 14, '4: de frente, dentro do carro', auto=[[C, 1], [D, -2]], pan=[[C, .2], [D, .1]])
a('pista1', D-.02, 4.50-(P-D)-.02, F-D+.02, -1, '5 e 6: passa pela câmera e some', fade=[.15, .8], auto=[[D, 15], [P-.6, 9], [P-.2, 0], [P+.5, 1], [F, 14]], marca=P)
for e in M['eventos']:                                                    # o real do Nürburgring abre espaço
    if e['camada'] == 'motor': e['ganho'] -= 3
M['camadas']['ia'] = dict(ganho=0, comp=[-18, 1.8]); M['sintetico'] = ['ia']
json.dump(M, open('mapa-musica3.json', 'w'), ensure_ascii=False, indent=1)
