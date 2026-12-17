# Cristalina · Piscinas (17/12/2026)

Conceito, nunca case. Pedido do Davi: "faz um site que você pense: esse vai surpreender ele". Empresa **fictícia** de limpeza e tratamento de piscinas (nicho comum em bairro, bom pra venda).

**A piscina é o site:** um shader WebGL2 sem biblioteca faz o raio bater na água, refratar, andar dentro da piscina até a pastilha do fundo/parede, com cáusticas do sol, absorção (turquesa limpa, verde suja), turbidez, alga nas pastilhas, folhas boiando com sombra no fundo, borda de pedra e piso de travertino, e LED subaquático de noite.

- **Dedo/mouse na água = ondas de verdade** (até 24 gotas analíticas); toque forte empurra as folhas.
- **Mergulhar:** gota grande, tremida de câmera, gotas na lente e som de splash (Web Audio sintetizado, botão de som no topo).
- **Rolagem (ida e volta):** 00 limpa → 01 verde e turva com folhas → 02 frente de limpeza com espuma atravessa a piscina e a peneira leva as folhas → 03 câmera baixa, água cristalina, medidores de pH e cloro entram na faixa → 04 anoitece, escolhe a cor do LED → 05 calculadora de litros + pedido pro WhatsApp.
- Números do método MotionSites "Wildline": curva cubic-bezier(.6,0,.18,1), mola 1-0.04^dt, DPR no máximo 1,5. Queda automática de resolução se o aparelho estiver pesado.
- pH 7,2–7,6 e cloro livre 1–3 ppm são as faixas de referência usuais; os valores de antes/depois estão marcados como exemplo. WhatsApp vai pra GuDev (`DADOS` no topo do script).
- Testado no Playwright em 1440 e 390: 0 erro, sem rolagem lateral, volta ao topo limpa de novo, formulário abre o WhatsApp com a mensagem montada.
- Para virar cliente real: trocar `DADOS`, as cores do LED oferecidas e os textos. Serve pra piscineiro, loja de piscina, clube e pousada.
- Falta: o Davi ver no celular (o shader é pesado; se travar, baixar `esc`).
