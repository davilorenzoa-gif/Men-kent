# Dioptria: ótica fictícia (conceito, nunca case)

Pedido do Davi (07/12/2026): "faz um site de sua escolha com referências realistas, efeitos legais e etc pra eu ver como está".

**Prévia pro celular:** `dioptria-arquivo-unico.html` (2.0, 1,6 MB, abre offline). A 1ª versão ficou em `dioptria-v1-arquivo-unico.html`. Gerar de novo depois de mexer: `python3 sites/dioptria/montar.py`.

## Ideia
Uma ótica de bairro onde **a rua é o site**: uma foto real de São Paulo fica fixa em tela cheia, desfocada como a visão de quem precisa de óculos, e cada seção muda o que a lente faz com ela. WebGL2 puro, sem biblioteca, 1 HTML.

## Os 3 WOWs (e de onde veio cada um)
1. **Lente de prova sobre a rua (abertura):** a rua em Santana desfocada com desfoque de lente de verdade (disco de confusão, luz forte vira bolinha de bokeh). Uma lente de prova com aro de metal e cabo gravado "−2,50" segue o mouse com mola; dentro dela a rua fica nítida, um pouco menor (lente negativa diminui a imagem) e com franja de cor na borda. Sem mouse (celular), a lente passeia sozinha e vai pro dedo. Referência: Blur Reveal e Droplet Lens do Originkit (`--busca "lens focus blur glass"`), recriados do zero.
2. **"1 ou 2?" (meio):** você é o optometrista. A rua da Liberdade aparece com a lente 1, depois com a 2, alternando igual ao exame de verdade; toca na mais nítida e o grau converge (passo de 1,00 → 0,50 → 0,25 por busca binária). Depois a **régua TABO** (0° a 180°, a escala da armação de prova): o borrão puxado pra um lado (astigmatismo, resto de cilindro = 2·C·sen Δ) some quando o eixo chega em 170°. No fim, "Agora sim." entra em foco letra por letra (Focus Reveal do Originkit) e a ficha mostra ESF/CIL/EIXO. O grau é **da rua**, nunca do usuário (aviso na ficha).
3. **Tratamentos na própria rua (interativo):**
   - Antirreflexo: sem, a lente vira espelho (janela com caixilho refletida no vidro curvo, céu, Fresnel na borda); com, sobra só o verdinho típico do tratamento.
   - Fotossensível: arrasta o sol, a rua estoura de luz e a lente escurece rápido e clareia devagar (acelerado, com aviso).
   - Polarizado: água real com brilho; girando a lente de 0° a 90°, o reflexo cai por cos² (lei de Malus) e aparece o fundo do lago.

Apoio: armações com uma foto real de óculos (marca apagada da haste) sobre a rua desfocada, e pelas lentes dos óculos a rua fica nítida (máscara das lentes tirada da própria foto).

## 2.0 (07/12/2026, "ficou incrível, faz uma 2.0 ainda melhor")
- **Abrir os olhos:** pálpebras em CSS piscam e a rua vai do borrão total até o foco; a lente de prova cai do alto com um quique e um clique.
- **Desfoque de foto de verdade:** 2 passes (meia resolução + composição), até 64 amostras, olho de gato na borda da tela, borda do disco mais acesa, franja de cor.
- **Rack focus:** toda troca de cena desfoca, troca a foto no pico e volta ao foco (a lente e os óculos também desfocam junto).
- **Refrator:** o 1 ou 2 acontece dentro do aparelho (SVG do tamanho da tela): disco gira 15° a cada 0,25 D, visor com o grau, indicador do eixo. Cliques sintetizados (WebAudio) ao alternar, escolher e girar a régua; botão de mudo no topo.
- **Capítulo novo "À noite, o grau aparece":** Marginal Pinheiros à noite. Sem óculos (bolas de luz e riscos de astigmatismo), óculos comum (fantasmas das luzes refletidos na lente + borda da armação no canto do olho), com antirreflexo (limpo). O antirreflexo saiu das Lentes e veio pra cá, onde ele faz sentido.
- **Multifocal** no lugar do AR nas Lentes: em cima longe, embaixo perto (+adição), corredor que estreita com a adição, distorção nos cantos de baixo, mapa da lente opcional, LONGE/MEIO/PERTO no aro.
- **Óculos que seguem o mouse** com mola e inclinação (no toque ficam parados).
- Tablet em pé ganhou o layout do celular (abertura em cima, ficha embaixo).

## Técnica (pra reaproveitar)
- Desfoque com espiral de ouro (2.0: 64 amostras no PC, 40 no celular, em meia resolução, cai sozinho se ficar pesado) + `textureLod` no mipmap do tamanho certo do passo: desfoque grande e barato. Peso extra pra pixel claro = bokeh.
- Astigmatismo = o mesmo disco esticado numa direção (gira, escala, desgira).
- Foto "cobre" a tela com sobra de 7% pra andar com o ponteiro.
- Aro de metal e cabo em SVG por cima (nítido em qualquer tela); o vidro é do shader. Os dois andam pela mesma mola.
- `?leve` na URL: menos amostras e menos pixels (só pra testar em máquina sem GPU).
- Sem WebGL2: a foto vira `<img>` com `filter: blur()` e o 1 ou 2 continua funcionando.

## Fotos (reais, Wikimedia Commons, crédito no rodapé)
| Arquivo | Origem | Licença |
|---|---|---|
| `img/rua-santana.webp` | Candy store in Santana, São Paulo (Wilfredor) | CC BY-SA 4.0 |
| `img/rua-liberdade.webp` | Liberdade of Sao Paulo | CC0 |
| `img/noite-marginal.webp` | Traffic jam Marginal Pinheiros 6122 SAO 07 2009 (Mario Roberto Duran Ortiz, Mariordo) | CC BY-SA 3.0 |
| `img/lago.webp` | Mallnitz Stappitzer See Wasseroberfläche 02 (Uoaei1) | CC BY-SA 4.0 |
| `img/oculos.webp`, `img/oculos-lentes.png` | Reading-Glasses (Evan-Amos), logo da marca apagado | Domínio público |

Como foram baixadas daqui: a busca do Unsplash é bloqueada, mas a miniatura do Wikimedia abre (`upload.wikimedia.org/wikipedia/commons/thumb/<md5[0]>/<md5[:2]>/<arquivo>/1280px-<arquivo>`, com User-Agent próprio e alguns segundos entre um pedido e outro, senão dá 429). Licença conferida na página do arquivo.

## Se virar cliente de verdade
Trocar no bloco `TROQUE AQUI`: `whatsapp`, `mensagem`. Trocar as fotos pela fachada e a rua da ótica (a lente funciona com qualquer foto). Faltaria: endereço, mapa, horário, Instagram, avaliações reais, schema LocalBusiness, 404, LGPD, analytics (checklist do `gudev/03`). Cuidado com promessa de saúde: o texto evita "filtro de luz azul protege" de propósito.
