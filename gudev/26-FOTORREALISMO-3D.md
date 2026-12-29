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
