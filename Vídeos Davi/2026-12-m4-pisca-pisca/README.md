# BMW M4 · o carro toca Jingle Bell (Natal, 25/12/2026)

Edit pessoal do Davi: 9:16, 1080×1920, 30 qps, 18 s. **Só o código fica no repo.**

**Ideia:** M4 coberta de pisca-pisca de verdade. As cores das lâmpadas são separadas e viram instrumento: na melodia cada nota acende uma cor (o amarelo é a árvore de Natal), depois os faróis abrem, silêncio com uma luzinha vermelha sozinha (o nariz do Rudolph), pancada com tudo aceso piscando no ritmo, e "Feliz Natal" escrito em lâmpadas no céu. A neve congela nos silêncios.

## Fontes (terceiros, fora do repo)
- Carro: @704.exotics no TikTok (`/video/7583115214229359885`). Licença não conferida.
- Música: "Jingle Bell Rock (Hoodtrap)", tirada do vídeo do @s_u_b_t_l_e (`/video/7721747074085031169`).
- Fonte do letreiro: Pacifico (OFL). Uso pessoal, com crédito; não serve pra anúncio pago nem trabalho de cliente.

## Refazer
Pasta de trabalho com `a/%05d.jpg` (quadros do vídeo) e `font/Pacifico.ttf`. `SAIDA=out python3 edit.py 0 540 1`; `SUB=2` pra prévia. Melodia em `NOTA`, tiques em `TIQUE`, pancadas em `K`, planos em `PL`.

## Lições
- Separar cor de lâmpada: usar a cor da imagem levemente borrada, porque o miolo da lâmpada estoura em branco. Farol e poste são "branco grande" (erode + dilata).
- Letreiro de lâmpadas: pontos na **linha central** da letra (afinamento), uma cor por palavra. No contorno e com 4 cores fica ilegível.
- Neve: rastro curto, senão parece chuva; desenhar depois da separação de cor.
- Fonte já em vertical 1080p dispensa ampliação por IA: render inteiro em 2 min.
