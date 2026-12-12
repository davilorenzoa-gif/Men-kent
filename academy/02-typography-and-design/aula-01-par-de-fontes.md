# Aula 1 · O par de fontes

**Em uma frase:** 1 ou 2 famílias bem diferentes, cada uma com um papel, escolhidas pelo caráter do negócio.

## Duas fontes, dois papéis
- **Display (títulos):** é parte do desenho do site. É ela que dá o caráter.
- **Leitura (texto e interface):** limpa, legível em 15–17 px no celular.
- Diferentes entre si: serifada + grotesca, display de cartaz + grotesca. Duas grotescas parecidas = nenhuma personalidade.

## Pares que já funcionaram
| Negócio | Display | Leitura | Por quê |
|---|---|---|---|
| Médico premium (Renan 4.0) | Newsreader 300 (tamanho óptico) | Manrope | Sóbrio, editorial, confiável |
| Cafeteria (Pingado) | Newsreader | | Calor e ofício |
| Pizzaria italiana | Playfair Display | Inter Tight | Clássico com leitura moderna |
| Salão | Cormorant Garamond | Jost | Elegante e leve |
| Açaí | Fredoka | Pacifico | Redondo, divertido |

**Proibido:** Anton + Inter genérico (o Gu odiou: `gudev/03`, "Tipografia e cor").

## Como escolher
1. Comece pela **sensação** do nicho (módulo 01, aula 4): potência pede condensada; luxo, serifada fina; confiança, grotesca forte.
2. Procure a fonte que tenha um detalhe que **conversa com a marca** (a curva do "a", o corte do "R").
3. Teste com **o nome real do cliente** em tamanho gigante, nunca com "Lorem".

## Os 3 testes que evitam vexame
1. **Acento em tamanho gigante.** No Cormorant, o "ê" de "você" parece bug. Se acontecer, troque a palavra ou a fonte.
2. **Traço fino em tamanho grande.** No Bodoni Moda, o "M" vira "VI" sem tamanho óptico. Use `font-variation-settings:'opsz' 22` nos títulos (`gudev/05`).
3. **Acento que escapa da máscara.** Título que entra palavra por palavra num `overflow:hidden`: o Ê, Ç, Ã passa da caixa e aparece em cima da frase visível (Mestre das Motos, `gudev/05`). Esconder a frase inteira com `opacity:0` quando não está ativa.

## Engenharia da fonte
- Só os pesos que usa. Cada peso a mais é download a mais.
- `font-display:swap` e `preconnect` (ou fontes **locais**, como no Renan: zero pedido externo).
- No arquivo único, embutir: `gudev/ferramentas/embute_google_fonts.py`.
- Corte de caracteres: se cortar a fonte, garanta todos os do português (Renan cortou o itálico só com eles).
- Números que mudam (contador, preço, odômetro): `font-variant-numeric: tabular-nums`, senão a linha "dança".

## Checagem
- [ ] 2 famílias no máximo, papéis escritos
- [ ] Testada com o nome real, gigante, com acento
- [ ] Só os pesos usados, com `swap`
