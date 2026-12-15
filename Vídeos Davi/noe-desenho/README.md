# Desenho da história de Noé (estilo 3D Pixar com IA), 15/12/2026

Pessoal do Davi, não é GuDev.

Estilo escolhido pela pesquisa no TikTok: o 3D tipo Pixar/Disney é o que mais aparece nas histórias bíblicas feitas com IA, e o vídeo mais visto (20 mi, @vlogbiblico) é "POV: Noé faz vlog do dilúvio" (Veo 3).

## História (5 cenas, 9:16)
1. Noé constrói a arca e o povo ri. Canva: https://www.canva.com/M/MAHdwv2DZFo
2. Os animais sobem na arca, a tempestade chega. Canva: https://www.canva.com/M/MAHdwogM2-k
3. A arca no dilúvio, Noé na janela. Canva: https://www.canva.com/M/MAHdwmKgU1s
4. A pomba volta com o ramo de oliveira. `4-pomba.jpg` (Figma)
5. O arco-íris da aliança. `5-arco-iris.jpg` (Figma)

## Versão vlog (trend do POV)
- `vlog-1-a-chuva-chegou.jpg`: selfie de Noé na frente da arca, chuva chegando, girafa invadindo o quadro.
- `vlog-2-dentro-da-arca.jpg`: selfie dentro da arca com elefante, leão bocejando, pandas e a pomba na cabeça.

Imagens do Figma (`gpt-image-2.5-flare`, créditos de IA do plano), 864×1536. As do Canva ficam na conta do Canva (aqui só chega miniatura).
Arquivo do Figma: https://www.figma.com/design/1qePbwuA3xm6w0g5y7lavZ

Prompts do Flow (7 clipes) e narração com tempos: `FLOW-E-NARRACAO.md`.

## Vídeo montado (15/12/2026): `noe-arca-tiktok.mp4`
Vertical 1080×1920, 59,5 s, 24 q/s, -13 LUFS. Os 7 clipes do Flow vieram em 16:9 (1024×576, Veo 3.1 Lite): ficam numa moldura branca no meio, com o próprio clipe desfocado de fundo. Título "A ARCA DE NOÉ" em letras arco-íris que pulam, selo "VLOG DO NOÉ" nos vlogs, legenda palavra por palavra (nas falas do Noé, sincronizada pela transcrição do faster-whisper; a palavra falada acende em amarelo), flash/mergulho no branco nos cortes e cartão "FIM! Segue pra próxima história!".
Música: original, sintetizada em código (`video/musica.py`, 120 bpm, ukulele + xilofone + baixo + chocalho; dilúvio em tom menor sem bateria), abaixa nas falas.
Refazer: `python3 video/montar.py <pasta_dos_clipes> LilitaOne-Regular.ttf Fredoka.ttf saida.mp4` (fontes OFL do Google Fonts; clipes achados pelo número do arquivo, lista `ORDEM`). `SO_QUADROS=100,700` gera só quadros de teste.
Os clipes originais não estão no repo.
