# Toyota Supra MK4 · "o reflexo" (26/12/2026)

Edit vertical de 14,2 s (1080×1920, 60 q/s). O pátio está vazio, mas o reflexo do carro está na poça. As peças saem da água na batida, o mundo vira de ponta-cabeça e, no fim, o carro volta pra água: o último quadro emenda no primeiro (loop).

| Tempo | O que acontece | Como passa pra próxima |
|---|---|---|
| 0–1,70 | rodas (0,60), para-choque e lateral (0,89), capô (1,15), teto e aerofólio (1,43) saem do reflexo; farol acende no drop (1,70) | a câmera entra no reflexo e o mundo vira 180° (2,53) |
| 2,53–3,63 | giro na traseira, pulso em 3,08 | entra na lanterna redonda |
| 3,63–5,29 | "Supra turbo" → volante (4,33) → roda (4,74) | círculo vira círculo, mesmo tamanho e mesmo giro |
| 5,29–8,74 | roda parada vira roda andando; lateral (6,54), 3/4 (7,50) | câmera vira duas vezes, depois entra no farol |
| 8,74–10,26 | frente → adesivo do capô (9,16) → motor (9,71) | o adesivo fica no mesmo ponto; mergulho |
| 10,26–11,92 | embora por baixo do viaduto → traseira parada (11,37) | lanterna, depois câmera vira |
| 11,92–14,2 | volta até o quadro do começo; em 13,57 ele afunda | loop |

## Refazer
Motor em `../2026-12-svj-uma-viagem/`. `limpa.py` → `amplia.py` (Real-ESRGAN só nos quadros usados, pula céu liso) → `rastreio.py` → `blocos.sh hi 1 0 851` → ffmpeg. Conferência: `sentido.py` da SVJ.

## Lições
- **Fundo pra carro que se monta:** inventar o que está atrás do carro vira mancha. O próprio clipe tinha o pátio vazio meio segundo antes do carro entrar; procurar sempre esse quadro primeiro.
- **Peça saindo do reflexo:** a peça começa espelhada na linha da água e "abre" (escala vertical de −1 a 1); chega pronta na batida, sem precisar tremer.
- **Círculo com círculo:** lente, volante e roda no mesmo raio na hora da troca.
- **Loop:** o fim desfaz o começo.

## Direitos
Clipes: @toyotanation (carro @prabusmotors, via @ruanghobies) e @rangga13polnaja. Música CASCADO (Slowed). Clipes, música e MP4 fora do repo. **Não usar em anúncio pago.** Pessoal do Davi, nunca case da GuDev.

## Conferido em 26/12
852 quadros, 0 parados, 8,0 Mbps, -12,0 LUFS, pico -4,0 dBFS, 13 de 13 trocas no mesmo sentido, batidas a até ~45 ms (a afundada do fim começa 70 ms antes, de propósito). Falta ouvir e ver no celular.
