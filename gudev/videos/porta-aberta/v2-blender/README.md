# Porta Aberta 2.0 · teste no Blender (22/12/2026)
O Davi pediu pra refazer o filme da "Borderline". Antes do filme, um quadro de teste em qualidade final: a loja da Péçaí.
**Status: aguardando o Davi aprovar o visual.** Nada do filme foi feito ainda.

- `teste-pecai.jpg` (1080×1920) e `teste-pecai-acende.mp4` (5 s, sem som).
- **Ideia:** rua apagada, cada loja acorda quando o site liga; o site é a fachada de cima e o cubo do site sai da parede como objeto. Só 9:16, 25 a 30 s.
- **Real:** interior copiado da foto da loja (`sites/pecai/cardapio/img/fotos/loja.jpg`), site capturado de `sites/pecai`, pote com o rótulo real. **Inventado:** a fachada (não temos foto de fora) e os vizinhos.
- Modelos e texturas: Poly Haven (CC0), fora do repo (`baixar.py`).

## Por que a versão antiga (Three.js) envelheceu
1,3 s de preto no começo, escura demais, cara de jogo, sites só aos 33 s e pequenos, poste e toldo tapando letreiro.

## Refazer
```
python3 -I baixar.py PH ; node tela.js S       # S/tela/site.png
blender -b -P loja.py -- PH tela REPO SAIDA 1080 1920 90   # 1 EXR por grupo de luz (ambiente, loja, site)
blender -b -P juntar.py -- SAIDA final.png 1 1 1           # mistura + AgX
blender -b -P acende.py -- SAIDA quadros 0 72              # acender = só mudar o peso das luzes, sem renderizar de novo
```
Tempo medido (4 núcleos, sem GPU): 1080×1920/90 amostras = 4min17 por quadro; 540×960/40 = 37 s.

## Lições
- **Grupos de luz (Cycles):** 1 render vira qualquer animação de luz com câmera parada.
- Fonte variável recortada (InterTight) entope o "R" no texto 3D do Blender (contornos sobrepostos): usar fonte estática.
- Modelo do Poly Haven pode trazer variantes juntas (ferrugem, grafite, _a/_b): filtrar pelo nome.
- Escala de maquete se prova com ferramenta de verdade desfocada na frente.
- Falta: música "Borderline" original (não está no repo).
