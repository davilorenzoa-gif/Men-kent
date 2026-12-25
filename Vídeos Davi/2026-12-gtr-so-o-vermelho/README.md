# Nissan GT-R · só o vermelho (25/12/2026)

Edit pessoal do Davi: 9:16, 1080×1920, 30 qps, 17 s. **Só o código fica no repo.**

**Ideia:** o mundo é preto e branco e só o vermelho do carro existe. Enquanto a música falha, a imagem congela e apaga junto; quando ela toca, o vídeo anda e o vermelho acende. Na pancada (7,4 s) um anel sai do carro e devolve a cor pra tudo. No fim a cor volta pro carro e ele apaga por último, emendando com o começo.

- **Começo (quadros 0 a 220):** o volume da música (`g/env.npy`) controla o tempo do clipe, a luz e o vermelho. 6 planos, um por vez.
- **Depois (221 a 479):** um plano por batida (221, 258, 276, 295, 332, 350, 369, 406, 443, 461). Duas entradas com o carro recortado antes do cenário (295 e 406).

## Fontes (terceiros, fora do repo)
- Carro: clipes do @matthewnguyen5283 no TikTok (`/video/7681068640183029022`). Licença não conferida.
- Música: do edit do @psyho71 (`/video/7443587619499429138`).
- Uso pessoal, com crédito. Não serve pra anúncio pago nem trabalho de cliente.
- A placa do carro foi apagada nos dois planos de traseira.

## Refazer
Usa o motor de `../2026-12-m4-abre-os-olhos/edit.py`. Na pasta de trabalho: `g/all_*.jpg` (quadros 1280×720), `g/in` (quadros-chave por letra de clipe), `g/up` (os mesmos ampliados por `gudev/ferramentas/nitidez_ia.py`), `g/mt` (recortes) e `g/env.npy`. `SAIDA=gout python3 edit.py 0 510 1`; `SUB=4` pra prévia.

## Lições
- Medir onde o carro começa e termina no quadro **antes** de escolher o zoom, e contar o soco da batida: foi o soco que cortou aerofólio e para-choque na 1ª prévia.
- Vermelho com reflexo do céu vira rosa: a máscara de cor precisa aceitar rosa (azul ≥ verde) sem aceitar mato laranja (verde > azul).
- Fundo com menos saturação que o carro: verde e amarelo brigam com o vermelho.
- Porta que reflete asfalto claro perde o vermelho: conferir a lataria inteira ampliada, não só na folha de miniaturas (`porta=True` no plano da estrada).
