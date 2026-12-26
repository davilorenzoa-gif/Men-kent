# 5 carros

## 3.0, acabamento (26/12/2026, versão principal)

Pedido do Davi depois da 2.0: "tá muito bom, mas arruma o que você achou que não ficou ideal". O que estava ruim e o que mudou:

| Defeito da 2.0 | Conserto |
|---|---|
| carro crescendo deixava cópias separadas ("pente"), parecia travado | 40 amostras por quadro nos movimentos rápidos (`FINO`), 26 nos médios |
| câmera quase parada em 5 trechos | `deriva()`: a câmera segue chegando entre as batidas e volta escondida no movimento seguinte |
| chassi em cima do Supra branco, sem sentido, e peças boiando | mergulho na roda do Supra branco → túnel sem o carro (`sem_carro`) → chassi na pista → SVJ montada com a própria filmagem, uma peça por batida |
| só roda e farol ampliados | todos os clipes no Real-ESRGAN (75% IA + 25% original), fonte em 1620 px |
| janela do farol com canto quebrado | contorno arredondado (`macio`) e sombra interna na janela |

**Lições**
- **Volta perfeita:** terminar com os quadros do mesmo clipe que vêm logo antes da abertura. A câmera lenta da montagem acelera até a velocidade real na batida da volta.
- **Montar o carro com a filmagem dele** (recorte em partes) no lugar de peças soltas: quando a última encosta, já é o vídeo de verdade.
- Procurar corte escondido do autor no clipe (aqui, quadro 462): o rastro dá um salto enorme.
- Peça que entra tem de encostar **na** batida, vinda de fora da tela; peça parada esperando não marca batida.

---

## 2.0, tudo em vídeo (26/12/2026, 2ª versão)

O Davi viu a 1.0 e pediu: **"usa vídeo, fica melhor nessas edições; foto não combina"**. Mesma música, grade e efeitos, mas nenhuma cena é foto: carro andando, luz do túnel passando, asfalto correndo.

| Papel | Clipe (TikTok) |
|---|---|
| abertura, peças e roda do final | SVJ preta no túnel, `7593097010643881246` |
| roxo | McLaren 765LT, @zourek1 `7513006078695640351` |
| branco e letreiro | Supra branco na estrada, `7505169729003343146` |
| azul andando / azul de perto | SVJ azul, `7709131152828763423` / `7713337627264421151` |
| laranja / roda | Supra laranja, `7627470795215785237` / `7570448096308612372` |
| farol | Mercedes C63 preta, @ecombynico `7709544084616056095` |

**Refazer:** quadros em `s/<clipe>/` → recorte quadro a quadro em `m/` (ISNet) → ampliação da roda e do farol em `u/` (Real-ESRGAN) → `clipes.py rastro` → `clipes.py quadros` → `EDIT=edit_video.py blocos.sh hi 1 0 760` → ffmpeg.

**Lições**
- **Rastro no carro:** cada clipe fica travado na roda, no farol ou na lataria. O buraco e o recorte acompanham a filmagem, e o que se mexe é o mundo em volta.
- **Roda girando:** rastrear a lataria em volta, nunca a roda.
- Conferir pulo interno do clipe e quadro repetido (30 dentro de 60) antes de usar; os dois engasgam.
- Clipe quase parado parece foto: medir a diferença entre quadros antes de escolher.
- Medir salto de um quadro só: achou uma troca de cena 5% menor que a olho nu passava.

Clipes e música são de terceiros: não usar em anúncio pago; creditar.

---

# 1.0, com fotos (26/12/2026)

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

## Fotos (Flickr; recortadas e recoloridas)
- Front view, por sanjoy, CC BY 2.0: https://www.flickr.com/photos/sanjoy/540125451/
- PD_porsche_911_997_front-bumper_Ctop-view_1920x1200_300dpi, por priordesignna, CC BY 2.0: https://www.flickr.com/photos/priordesignna/5553598721/
- Mercedes-AMG GT R, por alexprevot, CC BY-SA 2.0: https://www.flickr.com/photos/alexprevot/54097700016/
- Mercedes-AMG GT R PRO, por alexprevot, CC BY-SA 2.0: https://www.flickr.com/photos/alexprevot/50362759051/
- BMW G82 (M4), por thomas_vogt, CC BY 2.0: https://www.flickr.com/photos/thomas_vogt/52591194280/
- BMW M4 Coupé (G82, 2022), por charles79, CC BY 2.0: https://www.flickr.com/photos/charles79/52569510768/
- BMW 3.0 CSL, por alexprevot, CC BY-SA 2.0: https://www.flickr.com/photos/alexprevot/54319329133/
- BMW 3.0 CSL, por alexprevot, CC BY-SA 2.0: https://www.flickr.com/photos/alexprevot/54383004230/
- Lamborghini Huracan, Berlin, Germany, por andrey_filippov, CC BY 2.0: https://www.flickr.com/photos/andrey_filippov/37783291406/
- Front Japanese, por falcon_33, CC BY-SA 2.0: https://www.flickr.com/photos/falcon_33/50776075051/

Música e ideia do edit: do vídeo de @quentin.fx1 (terceiro; não usar em anúncio pago). O MP4, a música e as fotos ficam fora do repo.

**Conferido:** 761 quadros, nenhum parado, -12,1 LUFS, pico -1,6 dBFS, cortes principais a até 30 ms da batida. Não visto nem ouvido no celular.
