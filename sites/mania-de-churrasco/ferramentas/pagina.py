"""Gera o index.html a partir dos dados do cardápio (tudo do site oficial, 26/12/2026). TROQUE AQUI: listas abaixo. Uso: python3 ferramentas/pagina.py"""
from pathlib import Path
A = Path(__file__).parent.parent
IFOOD = 'https://ifoodbr.onelink.me/F4X4/maniadechurrasco'; LOJAS = 'https://maniadechurrasco.com.br/nossos-restaurantes'; CARD = 'https://maniadechurrasco.com.br/prime/nosso-cardapio'
# id, nome, letras (pra calcular o tamanho), o que aparece na foto oficial
PRATOS = [('picanha', 'Picanha Nobre', 'vinagrete, arroz branco e farofa'), ('chorizo', 'Bife de Chorizo', 'salada'), ('ancho', 'Ancho Black', 'meio a meio de batata rústica e onion rings'), ('short', 'Short-rib', 'arroz biro-biro'),
          ('ribeye', 'Ribeye', 'batata rústica'), ('vazio', 'Bife do Vazio', 'saladinha, arroz 7 cereais e milho na manteiga'), ('new200', 'New 200', 'ovo frito, arroz 7 cereais e feijão roxinho'), ('flat', 'Flat 130', 'batata frita, arroz branco e saladinha')]
ALT = {n: f'{n} servido no prato com {a}' for _, n, a in PRATOS}
BURG = [('b-crispy', 'Angus Crispy'), ('b-bacon', 'Cheese Bacon'), ('b-onion', 'Smoked Onion'), ('b-classico', 'Clássico'), ('b-egg', 'Cheese Egg'), ('b-bbq', 'Barbecue'), ('b-salad', 'Cheese Salad'), ('b-cheese', 'Cheese Burger')]
LISTA = [('Cortes', 'com 1 acompanhamento especial ou 3 tradicionais', ['Picanha Nobre', 'Bife de Chorizo', 'Ancho Black', 'Short-rib', 'Ribeye', 'Bife do Vazio', 'New 200', 'Flat 130', 'Flat 130 & Ovo', 'Mignon Red Pork', 'Sobrecoxa desossada', 'Filé de Frango Jr.', 'Chicken & Barbecue', 'Linguiça de Pernil', 'Linguiça e Filé de Frango Jr.', 'Linguiça e Sobrecoxa', 'Hambúrguer 100% Angus', 'Hambúrguer 100% Angus com Ovo', 'Hambúrguer Vegetariano']),
         ('Churrasco Burger', '150 g, 100% Angus; dá pra trocar pelo vegetariano', ['Angus Crispy', 'Cheese Bacon', 'Cheese Salad', 'Cheese Egg', 'Green Burger', 'Barbecue', 'Clássico', 'Cheese Burger', 'Smoked Onion']),
         ('Especiais', '1 por prato', ['Arroz biro-biro', 'Batata Rústica', 'Meio a Meio (Rústica e Onion)', 'Mix de Legumes', 'Onion Rings', 'Salada Caesar', 'Salada Prime']),
         ('Tradicionais', '3 por prato', ['Arroz branco', 'Feijão Roxinho', 'Arroz 7 cereais', 'Batata frita P', 'Batata Palha', 'Farofa', 'Milho na manteiga', 'Ovo frito no azeite', 'Salada Supreme', 'Saladinha', 'Saladinha Roxa', 'Vinagrete']),
         ('No pão', 'a partir das 16h, com american cheese e vinagrete', ['Linguiça', 'Frango', 'Pork Mignon']), ('Tábuas e porções', '', ['Batata Frita', 'Linguiça', 'Tábua Mista', 'Tábua Picanha & Chicken']),
         ('Pra acompanhar', '', ['Batata Frita', 'Batata Frita com Cheddar e Bacon', 'Batata Rústica', 'Rústica com Cheddar e Bacon', 'Meio a meio', 'Onion Rings', 'Pão de alho', 'Polenta']),
         ('Bebidas', '', ['Limonada Natural', 'Passion lemonade', 'Berry lemonade', 'Mate Gelado', 'Mate & Limão', 'Suco natural one', 'Refrigerante', 'H2OH', 'Água', 'Budweiser', 'Stella Artois', 'Corona', 'Spaten'])]
ESPETO = [('2001', 'O primeiro restaurante abre no Shopping Ibirapuera.'), ('2012', 'Nascem as primeiras Prime Steak & Burger.'), ('2013', 'Londrina, no Paraná, ganha a primeira franquia.'), ('2016', 'Sai da brasa o Churrasco Burger Angus Crispy.'), ('2019', 'O fogo chega na rua, no Itaim, em São Paulo.'), ('Hoje', 'Mais de 100 restaurantes e 200 toneladas de carne por ano.')]
ROT = [('tampa', 'e', 'Pão'), ('cebola', 'd', 'Cebola crispy'), ('tomate', 'e', 'Tomate'), ('alface', 'd', 'Alface'), ('queijo', 'e', 'Queijo'), ('carne', 'd', '150 g de Angus'), ('molho', 'e', 'Molho')]
li = lambda t: '<span class="l"><span>' + t + '</span></span>'
seta = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'
im = lambda s, a, w, h, e='loading="lazy"': f'<img src="img/{s}.webp" alt="{a}" width="{w}" height="{h}" decoding="async" {e}>'
from PIL import Image
def foto(s, a, e='loading="lazy"'): w, h = Image.open(A / f'img/{s}.webp').size; return im(s, a, w, h, e)
esp, trad = LISTA[2][2], LISTA[3][2]
html = (A / 'ferramentas/modelo.html').read_text()
T = dict(IFOOD=IFOOD, LOJAS=LOJAS, CARD=CARD, SETA=seta, LOGO=foto('logo', 'Mania de Churrasco!', 'fetchpriority="low"'),
  PRATOS=''.join(f'<article class="prato" id="p-{i}" style="--f:{min(27, 200 / (len(n) + .6)):.1f}"><h3>{n}</h3><div class="louca">{foto(i, ALT[n])}</div><p>Na foto, com {a}.</p></article>' for i, n, a in PRATOS),
  INDICE=''.join(f'<li><button type="button">{n}</button></li>' for _, n, _ in PRATOS),
  BURG=''.join(f'<li>{foto(i, "Churrasco Burger " + n)}<h3>{n}</h3></li>' for i, n in BURG),
  LISTA=''.join(f'<section><h3>{t}</h3>' + (f'<p>{s}</p>' if s else '') + '<ul>' + ''.join(f'<li>{x}</li>' for x in l) + '</ul></section>' for t, s, l in LISTA),
  CORTES=''.join(f'<label><input type="radio" name="corte" value="{n}" data-f="{i}"{" checked" if k == 0 else ""}><span>{n}</span></label>' for k, (i, n, _) in enumerate(PRATOS)),
  ESP=''.join(f'<label><input type="checkbox" name="esp" value="{x}"><span>{x}</span></label>' for x in esp), TRAD=''.join(f'<label><input type="checkbox" name="trad" value="{x}"><span>{x}</span></label>' for x in trad),
  ESPETO=''.join(f'<li style="--i:{i}"><b>{a}</b><p>{t}</p></li>' for i, (a, t) in enumerate(ESPETO)), ROT=''.join(f'<li data-k="{k}" data-l="{l}">{t}</li>' for k, l, t in ROT))
for k, v in T.items(): html = html.replace('{{' + k + '}}', v)
# marcação de linha que sobe: [[texto]]
import re
html = re.sub(r'\[\[(.+?)\]\]', lambda m: li(m[1]), html); assert '{{' not in html
(A / 'index.html').write_text(html); print('index.html', len(html) // 1024, 'KB')
