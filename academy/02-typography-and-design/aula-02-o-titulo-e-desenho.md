# Aula 2 · O título é desenho

**Em uma frase:** o título não é só texto em cima da página, é a peça gráfica mais forte depois do WOW.

## Escala que respira
- Tamanho com `clamp()`: cresce com a tela sem estourar no celular.
  `font-size: clamp(2.6rem, 8vw, 7.5rem);`
- `text-wrap: balance` nos títulos: nada de palavra sozinha na última linha.
- Texto corrido: linhas com **menos de 80 caracteres** (`max-width: 62ch` resolve).
- Hierarquia por **tamanho e peso**, não por cor. Cor diferente em todo título é ruído.

## O título carrega o conceito
Os nossos melhores títulos são parte do WOW:
- Tribunal: "TRIBUNAL" em contorno que enche sob o foco de luz
- Drive Burguer v2: "BURGUER" esmaga o "DRIVE" na chapa
- Comal: nome de cartaz com tacos recortados
- Vistal (NØR 3.0): o nome atrás do prédio, cortado pela linha do telhado

## Os vícios que denunciam IA (`gudev/03`, filtro)
- **Uma palavra em itálico ou cor diferente em todo título.** No máximo uma vez, como assinatura (o Renan 4.0 usa itálico em 1 palavra por título, e é uma escolha do sistema inteiro, não tique).
- **Rótulo em CAIXA ALTA espaçada** em cima de cada seção.
- Textos ligados com " · ".
- Seta "→" no fim de botão.
- **Travessão "—"** no texto (marca nº 1 de texto de IA). Vírgula, ponto ou dois-pontos.
- **Numeração 01/02/03** quando não é sequência de verdade. Renan 4.0 numera 01 a 06 porque é a narrativa (médico → áreas → abordagem → dúvidas → atendimento → como chegar).

## Título que se mexe
- Entrada **por linha, em máscara** (`overflow:hidden` + `translateY(108%)`), não letra voando solta (`gudev/reactbits-knowledge/DESIGN-SYSTEM.md`).
- Escalonado: 25–30 ms por letra, 50–60 ms por palavra.
- O texto fica legível em até 1 s. O conteúdo nunca espera o efeito.
- Texto que "digita" em todo título é modismo (`gudev/17` §10).

## Texto
Do ponto de vista do cliente, sem enrolação, cada texto com um trabalho só. Português como o cliente fala. "Muita fala e pouca interação" foi reprovação (Renan 2.0): corte primeiro, enfeite depois.
