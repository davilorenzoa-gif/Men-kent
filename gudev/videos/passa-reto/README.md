# PASSA RETO? · Reels da GuDev feito com HyperFrames (07/12/2026)

**Vídeo:** `gudev-passa-reto.mp4` (30 s, vertical 1080×1920, 30 q/s, com som). 1º vídeo da GuDev feito no **HyperFrames** (HTML + GSAP renderizado quadro a quadro).

## Roteiro (tempo do Reels; batida a cada 0,5 s)

| s | O que aparece |
|---|---|
| 0–1,2 | Porta de aço laranja da marca com **SEU CLIENTE PASSA RETO.** já no 1º quadro (capa). Um farol de carro passa na porta. |
| 1,2–3,5 | As palavras "passam reto" pra direita; entra **ATÉ O SITE / FAZER / ALGO.**, uma palavra por batida, e o risco embaixo. |
| 3,5–8 | A porta sobe (vento) e o **site da Katraka funcionando**: interruptor do farol do Fusca. Faixa de lâmina vira a palavra junto com o site: DESLIGADO → LANTERNA → FAROL BAIXO → FAROL ALTO. |
| 8–12 | Chicote pra cima, **Andrade**: do vergalhão à armação (CORTE → DOBRA → ARMAÇÃO → ENTREGA). |
| 12–16 | **Péçaí**: toques nos botões montam o pedido no palete (10 → 20 → 22 → 23 L) e a mensagem pronta pro WhatsApp. |
| 16–18 | A porta desce de novo: **SITE QUE FAZ O CLIENTE PARAR.** |
| 18–20 | Vitrine aberta na porta com os 3 sites, um por batida. |
| 20–22 | **SITES QUE VENDEM.** + riser. |
| 22–25,4 | A porta sobe pro escuro; risco de luz laranja revela o logo GuDev + "Sites que vendem." |
| 25,4–30 | **@gudev.ofc**, "chama no link da bio" com seta, "Projetos: Katraka · Andrade Ferro e Aço · Péçaí". |

Cada site aparece com "site feito pela GuDev" (só os 3 autorizados). Sem preço, sem prazo, sem número inventado.

## Som
- Trilha **original** da GuDev (a do BEYOND DIGITAL 3.0, 120 bpm) a partir do segundo 4 dela: a seção do logo da música cai exatamente no logo do Reels (22 s). Pode usar em anúncio.
- Efeitos da biblioteca da skill `media-use` (Pixabay, uso comercial liberado, sem crédito; ver `film/assets/sfx/CREDITS.md`): vento em toda porta subindo/descendo (pedido do Davi), clique nos toques da Péçaí, pop nas palavras, riser + impacto no logo. Cada efeito com o pico 1 quadro depois da imagem.
- **Sem narração** (a regra do `08` pede voz): a chave da ElevenLabs não está aqui. Se o Davi gravar, encaixar pela tabela acima.

## Como refazer / mudar
1. **Sites gravados funcionando** (`captura/`): `npm i` e `node capturar.js` grava os 3 sites em 360×640 @3 com o relógio da página controlado, no tempo do Reels; `./encode.sh` gera os MP4 em `film/assets/sites/`. Mesma técnica do `cidade-invisivel/projeto/capturar-sites2.js`.
2. **Filme** (`film/`): textos, tempos e sons estão no topo do `build.py`. `python3 build.py` gera `index.html` + `compositions/*.html`.
3. Conferir: `node .claude/skills/hyperframes/scripts/plugin-cli.mjs check` e `snapshot --at 0,5,10` dentro de `film/`.
4. Renderizar: `... plugin-cli.mjs render . -o ../gudev-passa-reto.mp4 -q delivery --video-frame-format png`.
5. **Nunca** rodar `feedback`, `events`, `usage` nem `auth login` da HyperFrames (telemetria desligada em `.claude/settings.json`).

## Falta
- Ouvir no celular (o som foi medido, não ouvido).
- Narração do Davi, se quiser (o vídeo funciona sem som também: tudo está escrito na tela).
