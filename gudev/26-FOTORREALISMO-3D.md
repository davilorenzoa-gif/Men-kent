# 26 · Fotorrealismo em 3D (regra do Davi, 29/12/2026)

**Princípio: parecer foto ou filmagem de publicidade cara, não demonstração de efeito 3D. REALISMO ACIMA DE ESPETÁCULO.** Vale pra todo 3D: vídeo, render e site.

## As 8 regras
1. Material PBR com valor físico coerente.
2. Luz natural ou de estúdio profissional.
3. Reflexo, sombra, exposição e profundidade realistas.
4. Nada perfeitamente limpo nem com cara de plástico.
5. Proporção e característica do objeto real preservadas.
6. Câmera discreta, suave, de cinema.
7. Sem partícula, giro gratuito, zoom exagerado ou enfeite sem motivo.
8. Animação nunca só pra preencher espaço.

## O ciclo, antes de entregar
Renderizar 1 quadro por cena → comparar com foto real → listar o que denuncia o CGI → corrigir os **3 piores** → repetir. Só depois renderizar a sequência inteira.

## Skills (instaladas em 29/12, código lido, MIT, sem acesso à rede)
- **`3d-product`** (nicceasy): a principal. Pipeline de filme de produto. Ler `references/realism-finishing.md` (por que o render parece CGI, com números), `lighting.md`, `alive-environments.md` e `wear-materials.md`. É voltada pra Octane/Resolve/placa de vídeo: aqui usar o caminho Cycles e o método.
- **`blender-lighting-lookdev`** e **`blender-pbr-materials`** (el4cteo), com o `blender-core` que elas usam: estúdio, HDRI, tabela de valores PBR reais. Feitas pro Blender 5.2; ajustadas aqui pro 4.5 (`use_nodes`). Testados: `turntable` e `build_pbr_material` ok; **`smart_material` não funciona no 4.5**.
- Não entraram: `realistic-style` (arjun988, focada em jogo, rasa) e a `roble3` (só a `blender-modeling`, que já estava aqui).

## Números de filmagem real (da `3d-product`)
Claro mediano ~31, tons médios ~36% da imagem, preto esmagado ~1%, cor máxima (C99) ~26. CGI típico: 4 / 11% / 38% / 52. O erro comum é **cor demais e sombra morta**. O maior ganho está na cena, não no filtro.

## O que mais denunciou CGI na corrida do 911 (e o conserto)
| Dedo-duro | Conserto |
|---|---|
| Árvore de cone | Pinheiro escaneado `fir_tree_01` LOD1 da Poly Haven (CC0), em instâncias + fileira baixa e morro atrás fechando o vão |
| Pista lisa de plástico | `asphalt_track` em escala real + película de água no Coat (IOR 1,33, aspereza variando de poça a úmido) + marca de pneu |
| Lanterna = barra reta colada, com luz de área fazendo retângulo no chão | Usar a emissão do próprio modelo; o reflexo sai sozinho |
| Fundo com o mesmo contraste da frente | Neblina de distância dentro do material (só raio de câmera), barata e sem volume |
| Carro limpo demais | Gotas no normal do verniz |
| Farol estourando a pista | Baixar o facho; a pista molhada já reflete a lâmpada |
| Grão nas folhas | Denoise com albedo só (sem normal), prefiltro ACCURATE |
| Pista piscando de um quadro pro outro (poça × úmido em alta velocidade) | `estabiliza.py`: suaviza no tempo o brilho por linha, sem renderizar de novo |
| Câmera de cima girando | Inclinação quase fixa (−9° a +3°) |

Código: `Vídeos Davi/2026-12-911-corrida-na-chuva/projeto/corrida_real.py`. Custo: ~20 s por quadro em 540x960 (4 núcleos). Render de fundo aqui morre em 2 h: script tem que retomar de onde parou.

## Pesquisa de 29/12 (vídeo do @osantosslucas + YouTube + GitHub)
- **Motion Skill** (@osantosslucas, `osantosslucas.site/motion-skill`): **paga, R$ 97** (Pro R$ 127, sob medida R$ 347). É edição de Reels: texto animado, corte na batida, B-roll. **Não é 3D realista. Não comprar pra isso;** o que ela faz já temos (HyperFrames, GSAP, `edits-cinematic`). As ideias dele que valem: destacar a palavra que muda o sentido; animar o caminho, não a palavra solta; som só em mudança importante; pausa antes do resultado; cada objeto se move com o peso dele.
- **`mromidev/claude-blender-skills`** (MIT, `567116b`, lida): `blender-forest` (Porsche numa floresta), `blender-car-film` e `blender-film`. Feitas pra Blender 5.2 + placa NVIDIA, por isso **não instaladas**. O método serve: **seguir um tutorial longo de alguém bom em vez de "fazer a cena"**; modelo e árvore sempre baixados, nunca modelados; 128 amostras com denoise = 256 e 45% mais rápido; prévia em argila antes; som gravado de verdade.
- **Lume Media** ("Ultra-Realistic 3D Films"): um segundo revisor que **só diz não** pega erro que a gente não vê mais. **CTLT** (Aidan Stanik/Dan Kieft): decidir Câmera, Tom, Luz e Textura antes de construir. (Li título, descrição e capítulos; o vídeo não abre daqui.)
- **O maior limite aqui é a placa de vídeo**: eles renderizam 1440p com 128 amostras; nós, 540p com 10. GPU alugada só com ok do Davi e custo dito antes.

## Mais consertos que funcionaram
| Dedo-duro | Conserto |
|---|---|
| Água de pneu em nuvenzinhas | Malha contínua por pneu, com ruído esticado no sentido do movimento e sumindo pra trás (3 camadas) |
| Torcida de bloquinho | 21 pessoas simples (corpo + cabeça, capa escura, guarda-chuva em algumas); cor viva é exceção |
| 540p ampliado, mole | `nitidez_ia.py` misturada a 65% só na faixa dos carros; em árvore ela vira pintura |

## Varredura no GitHub (29/12, pedido do Davi) — lidos, nada instalado
| Repositório | O que tem | Veredito |
|---|---|---|
| **`matthewthedude/rallybench-film`** (MIT, `54c4b27`) | 45 s de carro de rali em **estrada molhada na floresta**, tudo por script no Blender. É a referência mais próxima da nossa corrida | **Estudar antes de qualquer carro na chuva.** Usado: névoa pela distância e halo quente do filme. Ainda não usado: gotas com física atrás da roda, chuva caindo, remendo e poça na pista. Render dele: placa de 12 GB, ~5 s por quadro em 1080p |
| `Pankaj3112/morning-near-fuji` (MIT, `c256772`) | Vídeo em 1ª pessoa que parece filmado | Usado: média de quadros vizinhos seguindo o movimento, contra o chiado. Lição: foto parada nota 8 antes de animar; tirar o que não convence. Nuvem custou ~US$ 50 no total |
| `Bartindigital/blender-hyperrealism-skill` (MIT, `6e68c82`) | 57 tutoriais resumidos, com números | Boa consulta. "Não simule a realidade, simule uma FOTO dela"; obturador 0,5; todo efeito um passo abaixo do que parece legal |
| `ClaudeWorkflows/claude-photoreal-shots` (MIT, `c21cfed`) | Lista do que denuncia o falso | Boa consulta: "borrifo parece fumaça = nuvem grande e macia; usar muitas gotas pequenas esticadas pela velocidade" |
| `joffewilliam/colab-blender` (MIT, `e41cfa1`) | Render do Blender na placa de vídeo do Google Colab | **Caminho pro nosso maior limite.** T4 ~US$ 0,11 a 0,17/h, L4 ~US$ 0,30 a 0,48/h (números do autor); grátis tem T4 limitada. Precisa da conta Google do Davi; não testado, conferir os termos do Colab |
| `cbevss/claude-photorealistic-materials` (MIT) | Valores PBR | Já temos equivalente |

| Dedo-duro | Conserto |
|---|---|
| Árvore ao longe tão nítida quanto a de perto | `render_nevoa.sh` (mapa de distância em 270 px, 4 amostras, ~4 s por quadro) + névoa no `cor3d.py`. **A cor da névoa é a do céu daquele pedaço**; com cor fixa aparece contorno claro nas árvores |
| Chiado nas folhas e no reflexo | `firma.py`: média com os 2 quadros vizinhos seguindo o movimento, só onde batem (chiado −7% a −15%, detalhe −5%) |

## Render em placa de vídeo pelo Google Colab (pacote pronto em 29/12, ainda não rodado numa placa)
- `Vídeos Davi/2026-12-911-corrida-na-chuva/projeto/colab/`: `pacote.py` gera `911-teste-colab.ipynb` + `911-colab.zip` (11 MB, **fora do git**: leva o carro). O Davi abre o caderno com a conta dele, aperta play, manda o zip e devolve `911-fotos.zip`. Sem senha nossa no meio. 6 fotos, 1080x1920, 256 amostras.
- Carro de 190 MB virou 7 MB em Draco (`prepara.py` / `monta_carro.py`), com o mesmo número de faces. Cenário (270 MB) baixa da Poly Haven e é conferido por md5.
- **Água de verdade (`agua.py`):** ~340 mil gotas saindo dos 8 pneus + ~250 mil de chuva, por fórmula (qualquer quadro sai sozinho). O que fez aparecer: raio 3x maior (cada ponto vale pelas vizinhas) e um pouco de luz própria, porque a água espalha a luz pra frente. Pra depurar, pintar as gotas de vermelho aceso.
- Ensaiado aqui do upload ao zip final, sem placa. Bug achado no ensaio: o Blender usa a variável `PWD`, que o `os.chdir` do Python não muda; usar caminho completo.
- Regra do Colab grátis (FAQ oficial, 29/12): placa "muito restrita", até 12 h, sem garantia; render em caderno não está na lista de proibidos, controle remoto (SSH) está.
- **Rodou em 29/12 na conta grátis do Davi (Tesla T4, OptiX), pelo celular:** 6 fotos 1080x1920 com 256 amostras, 89 a 146 s cada (média 121 s). Salto grande: água, letreiro traseiro e folhas nítidos. A corrigir antes do vídeo inteiro: riscos de chuva em leque demais nas cenas 1 e 6 e estrela de gotas em cima do carro na 6. 438 quadros nessa qualidade = ~15 h: baixar amostras e salvar em partes no Drive. Caderno abre por link do GitHub (o upload deu erro de cópia no celular); trocar de app derruba o botão de envio do zip.
- Caderno do vídeo inteiro (29/12): água corrigida em `agua.py` (tirar gotas coladas na lente e em volta do ponto pra onde a câmera corre, senão viram estrela), 128 amostras, cada quadro gravado no Drive e retomada testada aqui sem placa. Celular aberto a noite toda no Colab grátis: sem garantia, pode cair.

## Roda de carro em 3D (29/12, erro que o Davi viu antes de mim)
- **Antes de animar roda, olhar de lado com um círculo desenhado em volta do cubo.** Modelo de IA recortado "no olho" sai com eixo fora do lugar. O centro é o do parafuso, não o da caixa da peça.
- Pneu e disco sempre torneados (redondos por construção); aro = um gomo bom repetido.
- Em velocidade a roda dá mais de uma volta por quadro: ângulo corrido (nunca `% 2π`, nunca quaternion) e `motion_steps` alto. O certo é virar disco prateado, com pinça e carroceria paradas. Aro escuro some; usar prata.
- Conserto localizado: renderizar só a caixa em volta da peça e colar com borda macia (1 h em vez de 3 h). Conferir que a caixa cobre a peça toda e que **todos** os quadros da montagem receberam.
- Modelo do Tripo pode ter mancha "acesa" embaixo do carro: pintar o assoalho de preto.

## Produto e comida em estúdio (30/12)
Receita testada de luz, abertura e acabamento de câmera: `gudev/aprendizados/tutoriais-realismo-2026-12-30.md`. Código: `realismo.py` e `camera_pos.py` em `gudev/videos/pecai-copo-3d/projeto/`.

## Cenário é foto, 3D é só o produto (01/01/2027, `sites/primeira-marcha`)
O Davi reprovou a serra inteira em 3D: "tudo parece que saiu de um jogo barato, tem uma base mas não foi acabado". Paisagem modelada por mim não convence. O que resolveu, sem pagar nada, foi o jeito da propaganda de carro: **foto real do lugar + só o carro renderizado com a luz da foto.**
1. **Foto:** Wikimedia, miniatura de 1920 px, licença livre (BY-SA: a montagem herda a licença; pra cliente, foto do cliente). Escolher com horizonte visível, chão livre e sombra que dá pra medir.
2. **Limpar:** LaMa (`Carve/LaMa-ONNX`, roda no processador em ~4 s por recorte). Ele borra área grande: colocar por cima a textura fina copiada de um pedaço vizinho da mesma foto (asfalto da mesma linha, capim do lado).
3. **Medir a câmera:** linha do horizonte em px, altura ~1,6 m, lente em px. Posição no chão = (x, z): `X = cx + x*f/z`, `Y = horizonte + 1,6*f/z`. Se os pneus caem na faixa certa e a sombra aponta igual à das outras coisas da foto, está certo.
4. **Render:** só a caixa do carro (`use_crop_to_border`), piso que só recebe sombra, HDRI **sem o sol** + sol próprio, 26 amostras + denoiser. ~1 min por quadro grande, ~1 s no fundo.
5. **Colar:** sombra azulada (nunca preta), desfoque leve igual ao da foto, grão.
6. **No site:** quadros com transparência (sem a foto assada); entre um quadro e outro desliza e escala pela perspectiva, sem borrar. 52 quadros = ~1,4 MB.

**O que denunciava o carro:** ondinha na lataria (normal map do modelo: zerar na pintura e recalcular as normais), vidro preto (deixar ver dentro), **carro andando sem motorista** (silhueta basta), pneu cinza, tom roxo da foto.
Código: `sites/primeira-marcha/ferramentas/`.
