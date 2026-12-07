# Avaliar um clipe e corrigir

## 1. Medição automática

```bash
python3 scripts/wan_qa.py clipes/c01.mp4 --sheet --last-frame --expect-fps 16 --expect-size 1280*720
```

Dá: resolução/fps/quadros/duração, trechos congelados, saltos de cena dentro do clipe, cintilação de brilho, folha de contato (`c01_folha.png`, 12 quadros numerados) e o último quadro (`c01_ultimo_quadro.png`) pra encadear.

## 2. Olhar (o Claude abre a folha de contato com o Read)

Notas de 1 a 5 em cada item. Abaixo de 4 em qualquer um → corrigir antes de usar.

| Critério | O que procurar nos quadros |
|---|---|
| Fidelidade | o que o prompt pediu aparece? sujeito, ação, câmera |
| Anatomia/forma | mãos, rostos, rodas, colunas, vidro: deformam entre quadros? |
| Física | gravidade, sentido da roda, líquido, fumaça, sombra coerente com a luz |
| Estabilidade da luz | brilho e cor iguais do 1º ao último quadro |
| Movimento | suave, sem tranco, sem "deslizar" (pés/rodas patinando) |
| Continuidade | bate com o clipe anterior/seguinte (cor, lado da luz, objeto) |
| Texto/marca | letras inventadas, logo derretido, placa com caracteres falsos |
| Uso | onde estão os 2–3 s bons pra edição? anotar os quadros |

Não dizer "ficou ótimo" sem ter olhado os quadros. Se não houve vídeo gerado, dizer que não houve.

## 3. Defeito → correção

| Defeito | Correção (na ordem de tentar) |
|---|---|
| Vídeo quase parado | descrever a ação do começo ao fim com verbos; acrescentar movimento secundário (nuvem, poeira, reflexo); subir 1 nível de movimento de câmera |
| Movimento exagerado / borrado | `slowly`, `steadily`; tirar o 2º movimento de câmera; menos ação; usar I2V |
| Mãos/dedos deformados | tirar close de mão; plano médio; negativo `extra fingers, fused fingers`; mudar a seed |
| Rodas/lataria deformando | I2V da foto real; câmera mais lenta; ângulo 3/4 em vez de perfil cruzando rápido; negativo `warped wheels, bent car body` |
| Prédio torto, linhas curvas | `level camera, straight vertical lines`; câmera travada ou dolly lento; FLF2V com início e fim reais |
| Luz pisca / muda de cor | uma fonte de luz só, descrita com direção (`steady soft daylight from the left`); tirar `flashing`, `neon flicker` |
| Objeto teleporta / troca de forma (salto de cena) | menos elementos; câmera travada; dividir em 2 clipes; I2V |
| Texto embaralhado | tirar do prompt; `text, logo, watermark` no negativo; cobrir/repor na edição |
| Cor estourada / céu branco | `clear blue sky`; tirar `bright`; o negativo padrão já tem `overexposed` |
| Gente aparecendo sem pedir | dizer "empty …", "no people"; o negativo padrão tem `many people in the background` |
| Andando de costas / ação ao contrário | descrever a direção ("walks toward the camera"); o negativo padrão tem `walking backwards` |
| Não parece o produto do cliente | parar de descrever: usar I2V com a foto; prompt só do movimento |
| Clipe não emenda no anterior | gerar com o último quadro do anterior (I2V) ou FLF2V; repetir o bloco de continuidade e a seed |
| Resolução diferente da pedida (I2V) | normal: `--size` é área e a proporção segue a imagem; recortar a imagem de entrada na proporção final antes |

## 4. Ordem de iteração

1. Mesma seed, ajustar só o prompt (isola o efeito da mudança).
2. Se o prompt está certo e o resultado não: 2 a 4 seeds novas e escolher.
3. Ainda ruim: trocar o workflow (T2V → I2V com imagem boa; I2V → FLF2V).
4. Só então mexer em passos/CFG/shift (valores oficiais são o ponto de partida).

Registrar cada tentativa no `plano.md` (seed, mudança, nota), pra não repetir erro.
