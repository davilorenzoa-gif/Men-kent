# 5 carros (26/12/2026)

Edit de 12,7 s (1080×1920, 60 q/s), pedido como **"exatamente igual"** ao vídeo que o Davi mandou (de **@quentin.fx1**). Mesma ordem, mesmos efeitos e mesma música, com outras fotos: as dele têm marca d'água e baixa resolução.

A grade é de 0,396 s por batida (~151 bpm), medida no bumbo. Na referência os cortes caem ~70 ms depois da batida; aqui caem em cima.

| Batida | Tempo | O que acontece |
|---|---|---|
| 0 | 0 | clarão, Porsche preta, reflexo varrendo a lataria |
| 2–4 | 0,81 · 1,01 · 1,20 · 1,39 | carro branco, vermelho, azul e verde pulam de dentro da Porsche |
| 4 · 6 · 7 · 8 | 1,59 · 2,38 · 2,78 · 3,18 | o recorte cresce e vira a cena: verde, branco, vermelho, azul |
| 10 · 12 | 3,97 · 4,76 | a roda vem de fora, com o carro azul dentro; o aro cresce e fecha |
| 14 · 15 · 16 | 5,55 · 5,95 · 6,35 | o aro encolhe e vira o farol da M4 vermelha; a câmera atravessa |
| 17 | 6,70–6,93 | o farol pisca |
| 18 · 20 | 7,14 · 7,93 | farol do AMG verde com a M4 dentro; o farol fecha a janela |
| 22 · 23 · 24 | 8,72 · 9,12 · 9,52 | mergulho no farol até o carro branco com o letreiro 3D |
| 26–28 | 10,31–11,10 | o branco de lado entra e o chassi se monta em 3 peças |
| 30–32 | 11,90–12,69 | farol da Porsche; frente, teto e capô vestem o chassi e viram o primeiro quadro (loop) |

## Refazer
`busca_flickr.py` (licença livre) → `amplia.py` (Real-ESRGAN) → `recorta.py` → `chassi.py` (Blender, 3 peças com fundo transparente) → `placas.py` (cor, fundo em cinza, foto deitada virando vertical) → `blocos.sh hi 1 0 760` → ffmpeg. O letreiro troca por `NOME="OUTRO" `.

**Trocar os carros:** nova foto em `placas.py` (`G`, `FORA`, `DENTRO`, `PLACA`) e centro/escala em `C` no `edit.py`.

## Lições
- **Cena dentro de cena:** a foto de fora tem um buraco (roda ou farol) e a de dentro tem movimento próprio. O efeito vem de a de fora sair de uma escala enorme enquanto a de dentro quase não mexe.
- **Velocidade máxima na batida:** a curva acelera até a batida e freia depois. É isso que dá o "soco", sem tremer.
- **Fundo cinza e carro colorido** junta fotos de lugares diferentes como se fosse o mesmo salão.
- **Foto deitada em vertical:** teto = reflexo borrado do fundo **sem o carro** (senão aparece carro fantasma); chão = média das últimas linhas da foto.
- **Deriva de câmera** com número inteiro de voltas: nenhuma foto congela e o loop emenda.
- Foto livre daqui: a busca do Flickr com `license=4,5,9,10` abre; Openverse dá 10 buscas por dia; página de foto do Flickr limita rápido.
