# Poente · conceito (garagem fictícia de clássicos esportivos)

Feito em 03/12/2026 pro pedido "quero um site de carros", escolhendo os efeitos sozinho
(`python3 gudev/ferramentas/originkit_sugerir.py automotivo`). Tudo recriado do zero, sem código do Originkit.

| WOW | Veio de | O que faz |
|---|---|---|
| A estrada é o site | Sunset Velocity | rolagem = relógio 17:40 → 21:10, 3 carros reais (fotos recortadas, rodas giram) trocam dirigindo, velocímetro |
| Poça de chuva | Rain Puddle | à noite chove, o chão espelha carro e postes, o dedo faz onda |
| Cromo na cor do carro | Liquid Chrome + Metal Text | no test-drive o metal líquido toma a tela na cor escolhida; nome cromado com luz no dedo |

- Carros: bloco `CARROS` (foto em `img/`, centro e raio das rodas em pixels, farol/lanterna em fração, `escala` = comprimento real). Fotos: 911 GT3 RS (`porsche-911/img/gt3rs-prata.jpg`), Fusca (`katraka/img/raiox-lateral.jpg`), F8 (`scuro/img/d-f8-side.webp`, clareada), recortadas com `gudev/ferramentas/recortar_fundo.py`. São fotos de terceiros: trocar antes de postar.
- Prévia offline: as fotos entram em base64 no `poente-arquivo-unico.html` (o `arquivo_unico.py` não pega imagem do JS e tiraria a transparência).
- Fichas = dados do modelo (motor, tração); ano e km ficam pro carro real da garagem. Formulário só monta a mensagem (conceito).
- Prévia offline: `poente-arquivo-unico.html` (fontes vêm do Google quando tem internet).
- Conceito, nunca case.
