# 911 GTS feito do zero ("Esse carro não foi filmado")

35 s, 9:16, 24 q/s, 1080x1920. Making-of no formato do vídeo de referência que o Davi mandou, com o 911 Carrera GTS (992) cinza dele.

- `911-gts-feito-do-zero.mp4`: completo, com o cartão da GuDev no fim.
- `911-gts-feito-do-zero-sem-cartao.mp4`: termina no "Só criação." (32,4 s).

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
