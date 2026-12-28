# 911 GTS feito do zero ("Esse carro não foi filmado")

32,2 s, 9:16, 24 q/s, 1080x1920. Making-of no formato do vídeo de referência que o Davi mandou, com o 911 Carrera GTS (992) cinza dele.

Vídeo: `911-gts-feito-do-zero.mp4`. Termina em "Só criação." e emenda no começo. Sem marca da GuDev (edição pessoal do Davi).

## Como foi feito (o vídeo mostra o processo de verdade)
1. **O traço:** contorno a lápis calculado da imagem dianteira.
2. **Duas vistas:** as 2 imagens do Davi.
3. **Os pontos:** Tripo (v3.5, multivista): 1 modelo 3D + 2 gerações de vistas (1 não usada). Tarefa `01a2baee-8b6d-744e-a9bb-7cf441ba1cf2`.
4. a 6. **3D, malha, peças:** Blender, 1.945.288 triângulos; as colunas do túnel trocam a etapa ao passar na lente.
7. **Luz e movimento:** Cycles, túnel em curva de 170 m de raio feito em código (`tunel.py`), rodas girando, asfalto molhado.

Diferença da referência: ela mostra o ComfyUI. Aqui não foi usado ComfyUI, então não aparece.

## Som (skill real-world-sound-design)
- **Motor: Porsche 991.2 Carrera GTS real, com escape Armytrix, parado e acelerando. Não é o 992 da imagem.** A do 992 GTS (`YouTube RUVZVTWJZQE`, no Wikimedia) existe, mas o site limitou o download; dá pra trocar no `mapa.py`.
- Túnel de estrada real (Essen, A40), carros em túnel (Madri), asfalto molhado (Bruxelas), lápis (Mixkit). Música original sintetizada (`musica.py`).
- Ficha: `AVALIACAO-AUDITIVA.md`. Falta a parte do ouvido humano.

**Crédito obrigatório na legenda:**
Som: "Porsche Carrera GTS with Armytrix exhaust - engine and exhaust sound (YouTube x6mT05Eoleg)", ARMYTRIX OFFICIAL SECOND CHANNEL (YouTube), CC BY 3.0, https://commons.wikimedia.org/wiki/File:Porsche_Carrera_GTS_with_Armytrix_exhaust_-_engine_and_exhaust_sound_(YouTube_x6mT05Eoleg).opus (editado)

A licença desse som é CC BY 3.0 declarada no Wikimedia, mas a revisão de lá ainda está pendente e não deu pra abrir o vídeo original daqui. Antes de anúncio pago, conferir na página do YouTube. Porsche é marca de terceiro: estudo, sem dizer que é oficial.

## Refazer
`carro.py` → `cena.py` (tomadas) → `pontos.py` → `montar.py` → `musica.py` → `mapa.py` → `mixar.py` → `avaliar.py`. Os sons e o modelo não estão no repo: origem de cada um em `projeto/sons/sons.json`, modelo pelo id do Tripo.

## Versão de 10 s (`911-gts-10s.mp4`, 28/12/2026)

Só o carro andando, sem texto e sem música (pedido do Davi: a de 32 s ficou "pipocada" e com a roda saindo do eixo).
- **Base:** clipe de IA que o Davi gerou e mandou (720p, ampliado pra 1080p com 65% Real-ESRGAN + 35% original). A fusão com dois carros (quadros 75 a 87) virou corte seco.
- **Close da roda (5,4 a 7,2 s):** feito aqui em `projeto-10s/`. A foto real do Davi projetada na câmera casada com o 3D; roda gira em volta do eixo medido na foto, pinça parada; túnel com luz calculada uma vez só; água e farol na neblina.
- **Som:** só gravações reais (`mapa.py`). Mesmo motor 991.2 e mesmo crédito da versão de 32 s.
- **Limite:** o emblema "911 Carrera GTS" da traseira sai meio embolado no clipe de IA.
- O clipe original e as fotos não estão no repo.

## Versão de 15 s (`911-gts-15s.mp4`, 28/12/2026, principal)

Pedido do Davi sobre a de 10 s: mais tempo de motor acelerando, tirar o close com água ("ficou muito estranho") e 15 s.
- **Imagem:** só o clipe de IA dele, uns 1,6x mais lento com RIFE (`projeto-10s/montar15.py`): traseira, frente, frente fechada (recorte do próprio clipe) e frente.
- **Som (`mapa15.py`):** pisada do 911 991.2 GTS (0 a 1 s) e depois duas puxadas longas de carros de corrida em Nürburgring, com troca de marcha no corte (`archive:aporee_58983_67686`, domínio público). **O modelo desses carros não é identificado: não dizer que é um Porsche.**
- Se o Davi mandar um áudio de referência, trocar só o som.
