# Junta as fotos dos sites (780 px+ de altura, PNG, <pasta>/<id>.png) numa textura só e escreve js/dados.js.
# python3 montar-dados.py <pasta das fotos> <datas.json>
import json, sys
from pathlib import Path
from PIL import Image
A = Path(__file__).parent; F = Path(sys.argv[1]); D = json.load(open(sys.argv[2]))
NOME = {'porsche-911':'911','doze-v12':'Doze','andrade-ferro-e-aco':'Andrade Ferro e Aço','basalto-desafio':'Basalto','estetica-lustro':'Lustro','lustro-estetica':'Lustro 2','santo-mimo':'Santo Mimo','malibu-vieiralves':'Malibu','entrelinhas':'ENTRElinhas','nonna-lina':'Nonna Lina','orbita-seminovos':'Órbita','gudev':'GuDev','skyline-motors':'Skyline','apex':'Apex','pecai':'Péçaí','mestre-das-motos':'Mestre das Motos','eduburgers':"Eduburger's",'tv-gudev':'TV GuDev','reticula':'Retícula','vivian-modolo':'Vivian Modolo','academia-paulo-de-souza':'Paulo de Souza','fusca-itamar':'Fusca Itamar','jimmy-neutron':'Jimmy Neutron','anna':'Pra Ana','apex-gt':'Apex GT','homem-aranha':'Homem-Aranha','nevoa':'Névoa','ancora':'Âncora','silvani-vaz':'Silvani Vaz','king-lanches':'King Lanches','reis-e-reis':'Reis e Reis','renan-varginha':'Dr. Renan','katseye-daniela':'Daniela','drive-burguer':'Drive Burguer','atelier-nor':'Atelier NØR','orbit-audio':'Orbit','911-edicoes':'911 Edições','sabor-da-cor':'Sabor da Cor','orbit-animacoes':'Orbit em movimento','911-animacoes':'911 em movimento','gudev-experience':'GuDev Experience','quintal-burger':'Quintal Burger 375','mao-firme':'Mão Firme','escola-janela':'Escola Janela Aberta','circulo':'Círculo','gt3rs':'GT3 RS','varal-claude':'Varal','gas-nobre':'Gás Nobre','faixa-vermelha':'Faixa Vermelha'}
# fora do cartão que sai pra fora: leads sem autorização, presente pessoal, artista e marcas de verdade
SO_NOSSO = set('santo-mimo malibu-vieiralves entrelinhas nonna-lina mestre-das-motos eduburgers vivian-modolo academia-paulo-de-souza fusca-itamar silvani-vaz king-lanches reis-e-reis oliveira renan-varginha drive-burguer tribunal quintal-burger sabor-da-cor jimmy-neutron katseye-daniela homem-aranha anna gt3rs novanta'.split())
L = sorted(D, key=lambda k: (D[k], k)); CW, CH, COL = 320, 568, 12; LIN = -(-len(L) // COL)
tex = Image.new('RGB', (CW * COL, CH * LIN)); (A / 'z').mkdir(exist_ok=True); S = []
for k, i in enumerate(L):
    im = Image.open(F / f'{i}.png').convert('RGB'); a = im.resize((CW, CH), Image.LANCZOS); tex.paste(a, (k % COL * CW, k // COL * CH)); im.resize((585, 1038), Image.LANCZOS).save(A / 'z' / f'{i}.webp', quality=76, method=6)
    S.append({'id': i, 'n': NOME.get(i, i.capitalize()), 'd': D[i][:10], 'pub': int(i not in SO_NOSSO)})
tex.save(A / 'img' / 'sites.webp', quality=74, method=5)
from datetime import date
dias = (date.fromisoformat(S[-1]['d']) - date.fromisoformat(S[0]['d'])).days + 1
json_ = {'atlas': 'img/sites.webp', 'grande': 'z/*.webp', 'cel': {'w': CW, 'h': CH, 'col': COL, 'lin': LIN}, 'fala': {'oi': 'Davi, tem um presente aqui.', 'tit': 'Feliz Natal, Davi.', 'dias': dias}, 'sites': S}
(A / 'js' / 'dados.js').write_text('window.NATAL=' + json.dumps(json_, ensure_ascii=False) + ';\n')
print(len(S), 'sites,', sum(s['pub'] for s in S), 'no cartão,', dias, 'dias', tex.size, (A / 'img' / 'sites.webp').stat().st_size // 1024, 'KB')
