# Margarida (conceito GuDev, 02/12/2026)

Floricultura **fictícia**. Pedido do Davi depois de reprovar o Lacre: "queria algo mais assim" + o código do **Glimmer Vale** do Originkit (campo noturno de morros de purpurina e margaridas desfocadas, em WebGL2 com bloom). **Conceito, nunca case.**

Abrir: `index.html` (arquivo único, 55 KB; só as fontes vêm do Google).

## O que tem
1. **A cena é o site:** o campo do Glimmer Vale ocupa a tela inteira, fixo, e o conteúdo rola por cima. Mouse (ou inclinar o celular) move a câmera; segurar o clique faz o brilho estourar.
2. **A rolagem passa a noite:** 4 horas (Crepúsculo, Meia-noite, Aurora, Manhã), cada uma uma paleta de céu, purpurina e flores; a câmera desce pro meio do campo. Marcador "1 de 4" no topo.
3. **"Qual é o recado?":** Amor, Saudade, Parabéns, Desculpa. Escolher pinta o campo inteiro nas cores do buquê. O mesmo recado vai pro pedido (tamanho Mão/Braço/Abraço + cartão) no WhatsApp (da GuDev, marcado como teste).

## Arquivos
- `src/vale.ts`: o frame do componente em JS puro (sem React), com `live` pra página mexer (cores, câmera, pausa). **Também fora do GitHub** (é quase todo código do Originkit); se sumir, refazer a conversão a partir do `useEffect` do componente.
- `src/app.ts`: horas, recados, pedido. `src/pagina.html`: layout (Instrument Serif + Hanken Grotesk).
- `src/vale-base.ts`: **código original do Originkit, fora do GitHub** (repo público). Pra recriar: copiar o Glimmer Vale do Originkit (ou `GET mcp.originkit.dev/v1/components/glimmer-vale`), pegar tudo menos o componente React, exportar os nomes que o `vale.ts` importa. Montar: `npm install && node build.mjs`.

## QA (02/12)
Playwright em 1440 e 390, nas 4 horas + recado: sem erro, sem rolagem lateral. **Não testado em celular de verdade:** a cena é pesada (122 mil pontos + bloom). No celular já usa menos pontos e resolução menor; se travar, baixar `density` em `app.ts`.
