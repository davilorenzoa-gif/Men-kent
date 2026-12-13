# Zoom infinito na rolagem (13/12/2026)

Efeito nº 2 do `gudev/18-MAPA-130-EFEITOS.md` (era ❌, agora ✅). Página de estudo "Do pé à xícara" (Curva, marca fictícia): a rolagem mergulha do cafezal no torrador, do torrador na mesa de prova e da prova de volta ao cafezal, **sem corte e sem fade**.

- Abrir: `index.html` (precisa de servidor local por causa das fotos) ou `zoom-infinito-arquivo-unico.html` (1,94 MB, abre offline). Celular: https://claude.ai/artifact/U7U6yF4BcVhJG3ud4RGem4
- Refazer o arquivo único: `python3 gudev/efeitos/zoom-infinito/montar.py` (não reduz as fotos; o `arquivo_unico.py` padrão reduz pra 560 px e estraga o zoom).

## Como funciona (canvas 2D, zero biblioteca)
- Cada foto mora **dentro da anterior**, num círculo em cima do ponto de interesse (`fx`, `fy` no bloco TROQUE AQUI), com tamanho 1/`ESCALA` (3,2).
- A câmera dá zoom em volta de um **ponto fixo** `q = (c·S − 0,5)/(S − 1)`: quando o zoom chega a ×S, o quadro do filho é exatamente a tela. Aí o filho vira o nível de fora. Diferença medida na troca de nível: < 1/255 por pixel.
- O círculo do portal cresce do inscrito ao que cobre a tela inteira (`suave(0,25 → 1)`), com aro de luz quente e sombra em volta; a foto de fora escurece enquanto o portal cresce (esconde a ampliação dela).
- Cada foto é recortada em "cover" pra proporção da tela, puxada pro ponto de interesse; desenha só o pedaço visível (rápido no celular).
- Tudo depende só da posição da rolagem (com inércia leve): rolar pra cima desfaz. Capítulos letra por letra e régua "Zoom ×1.074" também em scrub.

## Trocar pra outro cliente
Fotos grandes (≥ 1920 px; a da prova foi ampliada 4x com `nitidez_ia.py`, receita no `05`) que contem uma história de fora pra dentro: fachada → balcão → produto → detalhe. Marcar o ponto de cada foto onde a próxima nasce. Bom pra oficina (rua → box → motor), açaí (loja → balcão → pote), ótica, arquitetura.

## Fotos (Commons, crédito no rodapé)
Cafezal: Josue Marinho, CC BY 3.0 (cortada a data) · Torrador: Robert-brook, CC0 · Prova: Visitor7, CC BY-SA 3.0 (ampliada 4x com Real-ESRGAN).

Testado no Playwright em 390/768/1024/1440: sem erro de console, sem estouro lateral, fonte carregada. Falta o Davi ver no celular (FPS não medido aqui).
