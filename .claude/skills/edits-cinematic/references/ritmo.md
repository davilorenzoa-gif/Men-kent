# Duas maneiras de construir a virada

Os tempos são aproximações visuais de dois vídeos quadrados a 30 fps. Os efeitos abaixo são formas de alcançar movimentos semelhantes. Os plugins originais e os parâmetros de edição são desconhecidos. Os vídeos não acompanham este pacote.

## A · Impacto cedo, referência de 24 s

- Por volta de 3 s, o texto acompanha o personagem na altura do peito. Use uma frase curta em duas linhas, contraste alto e uma palavra colorida. Preserve os olhos e a expressão.
- De 5,4 a 5,8 s, um close quente ganha faixas horizontais e textura. Perto de 6 s, o rosto se desfaz em um arrasto vertical. Entre 6,2 e 6,6 s, a imagem clareia e o novo plano recupera a nitidez.
- Por volta de 12 s, uma passagem horizontal luminosa muda a direção do movimento. Perto de 15 s, o brilho se espalha a partir do centro. Aos 18 s já aparece a assinatura. Exclua telas finais da plataforma do cálculo de ritmo.

**Exercício de 5 segundos.** De 0 a 2,5 s, apresente o olhar e uma frase. Aproxime a câmera até 2,9 s. Faça a troca aos 3 s, escondida no arrasto. Mostre o segundo plano nítido até 3,3 s. Sustente a ação até o fim. Na versão B do teste, aumente somente a duração do arrasto de 4 para 8 quadros. Compare a legibilidade da expressão logo após a troca.

## B · Revelação depois da conversa, referência de 45 s

- Entre 4 e 16 s, os planos alternam os interlocutores. A cor e a posição do texto ajudam a identificar quem fala. Anime pequenos grupos de palavras e respeite a pausa entre respostas.
- De 20 a 21 s, a mão sobe e as letras luminosas se desfazem em pontos. Acompanhe o gesto com uma máscara. Um clarão cresce perto de 21,5 a 22 s. Aos 22,5 s a reação já está visível.
- Por volta de 23,5 s, a segunda imagem começa a subir pela parte inferior. O plano seguinte ocupa quase todo o quadro aos 24 s. A nova sequência ganha velocidade. A tela de encerramento da plataforma fica fora da montagem.

**Exercício de 5 segundos.** Comprima somente o momento da revelação. Deixe a reação começar, dissolva o texto no gesto, faça a luz crescer e espere o rosto voltar a ficar visível antes de subir a máscara. Não acelere o áudio da fala para encaixar o teste.

## Ponto de partida técnico para 30 fps

| Técnica | Primeira tentativa | O que conferir |
| --- | --- | --- |
| Kinetic typography | Entrada em 4 quadros, escala de 94% a 100%, leve arco nas palavras | Dá para ler a frase inteira antes do corte? |
| Pixel stretch | Estique uma faixa da imagem no sentido vertical, com pico no corte e retorno em 3 quadros | O rosto volta a ficar nítido? |
| Whip pan | Desloque ambos os planos no mesmo sentido com desfoque direcional durante 5 a 8 quadros | As bordas ficam cobertas? |
| Speed ramp | Suba de 1× a 2× antes da virada e desacelere suavemente depois. Use câmera lenta só quando a fonte permitir | A ação segue adiante sem engasgar? |
| Zoom e motion blur | Escala de 100% a 108% em 6 quadros, com desfoque ligado ao movimento | O centro do zoom acompanha o olhar? |
| Light leak ou brilho | Concentre a luz na região do gesto e reduza logo após a troca | A expressão ainda é reconhecível? |

Para outras taxas, multiplique as durações em quadros pelo fps de saída dividido por 30 e arredonde. Escolha uma transição dominante por corte.

## Para estudar

- [Práticas de edição programática do Remotion](https://github.com/remotion-dev/skills)
- [Guia da Adobe em português sobre remapeamento de tempo](https://helpx.adobe.com/br/after-effects/desktop/animate-in-after-effects/time-stretching-and-time-remapping/time-stretching-time-remapping.html)

## Examinar um trecho local

Na pasta da skill, execute o exemplo abaixo com o caminho do vídeo. Os argumentos são o arquivo, o início em segundos, a duração em segundos e a taxa de amostragem. A pasta de saída é nova a cada uso. Os tempos no nome dos arquivos indicam a grade de amostragem aproximada e podem diferir dos timestamps de origem.

```sh
python3 scripts/quadros.py meu-video.mp4 5.4 1.4 10
```
