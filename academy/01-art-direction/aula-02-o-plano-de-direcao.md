# Aula 2 · O plano de direção (antes de codar)

**Em uma frase:** paleta, fontes, princípio e esboço escritos num plano curto, e só depois o código.

## O que entra no plano
Vem do filtro anti-"cara de IA" (`gudev/03`) e da fase 4 do master:

1. **Paleta:** 4 a 6 cores, cada uma com nome e hex. Uma domina, o acento vem da marca.
2. **Fontes:** 1 ou 2, bem diferentes entre si, cada uma com papel ("display do título", "leitura").
3. **Princípio único:** a regra que deixa o site único. Exemplo da CURVA: "o grão muda de cor com a temperatura".
4. **Esboço do layout:** pode ser em texto, seção por seção.
5. **Os 3 WOWs** (aula 3), cada um dizendo de qual referência veio.

Pro Davi, isso vira **3 linhas** (`CLAUDE.md`, "Quando pedirem um site"):
> Paleta e fontes · os 3 WOWs · de onde veio cada um.

## De onde sai a paleta
Da **fachada, do logo e das fotos**. Não da moda.
- Oliveira: as cores do logo viraram o ouro e o esmalte da medalha 3D.
- Drive Burguer: o vermelho do velocímetro do logo.
- Renan Varginha 4.0: o cliente não tinha marca forte, então a direção criou uma (marfim, carvão, verde floresta, bronze) a partir da sensação certa pro nicho (saúde premium).

Gradiente só se vier da marca. Gradiente roxo-azul é a assinatura do site de IA (`gudev/17` §10).

## Fontes com papel
- Uma fonte de título que **é parte do design** (o título é desenho, não só texto).
- Uma de leitura limpa.
- Pares que já funcionaram: Newsreader + Manrope (Renan 4.0, Pingado), Playfair Display + Inter Tight (pizzaria), Cormorant Garamond + Jost (salão), Fredoka + Pacifico (açaí).
- Proibido: **Anton + Inter genérico** (o Gu odiou).
- Teste o acento em tamanho gigante: no Cormorant o "ê" parece bug; no Bodoni Moda o "M" vira "VI" sem `opsz` (`gudev/05`).

## A pergunta que decide
Depois do plano, pergunte:
> **"Isso ficaria igual pra qualquer pizzaria ou salão?"**

Se ficaria, troca essa parte e escreve o que mudou. Essa pergunta é a ferramenta mais barata de direção de arte que a gente tem.

## Gastar a ousadia num lugar só
O WOW é a estrela. Em volta dele, tudo calmo e organizado. Site em que tudo brilha não tem protagonista.

## Modelo pra copiar

```
CONCEITO: <frase de até 8 palavras>
PALETA: <nome #hex> (domina) · <nome #hex> (acento da marca) · <nome #hex> · <nome #hex>
FONTES: <Display> (títulos, parte do desenho) + <Leitura> (texto)
PRINCÍPIO: <a regra que deixa único>
SEÇÕES: topo (WOW 1) → o que é → prova real → WOW 2 → como pedir (WOW 3) → contato
WOWs: 1) ... (de: referência) 2) ... (de: ...) 3) ... (de: ...)
FICARIA IGUAL PRA OUTRO? <não, porque...>
```
