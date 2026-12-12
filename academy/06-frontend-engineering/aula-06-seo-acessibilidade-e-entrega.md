# Aula 6 · SEO, acessibilidade e entrega

**Em uma frase:** o site só está pronto quando o Google entende, qualquer pessoa consegue usar e você testou de verdade o que diz que funciona.

## SEO local (itens 10–17 dos 19)
- Título único e meta description reais
- og:image (prévia no Zap e no Instagram)
- robots.txt + sitemap. Site de lead sem aprovação: bloquear no robots (Renan, até o médico aprovar)
- **JSON-LD** do tipo certo: `LocalBusiness`, `Restaurant`, `Physician`... com nome, endereço, telefone, geo. **Nota só se for real.** FAQ pode virar `FAQPage` gerada do HTML (Renan 3.0)
- **Texto real no HTML**, nunca só dentro do canvas/WebGL (tela inteira de WebGL sem texto mata SEO)

## Acessibilidade (onde a GuDev ganha dos premiados)
- `alt` em toda imagem
- Contraste AA (4.5:1)
- Foco visível, ordem do Tab certa, WOW interativo funciona com Enter/Espaço, slider com `role="slider"` e setas
- Toque ≥ 44 px
- `prefers-reduced-motion` com versão parada **bonita**
- Nada de scroll hijacking
- **axe-core sem violação** em 390 e 1440 (padrão desde o Renan 3.0)

## QA antes de "pronto" (`gudev/06`)
Rodar no Playwright, com as ferramentas de `gudev/ferramentas/testes/` (`LEIA.md`):
```bash
node gudev/ferramentas/testes/servidor.js sites/<nome> 8766 &
node gudev/ferramentas/testes/larguras.js     # erro de JS, link quebrado, página larga, 1 h1
node gudev/ferramentas/testes/links.js        # links internos e âncoras
node gudev/ferramentas/testes/interacao.js    # menu, teclado, modais, formulário, movimento reduzido, sem JS
node gudev/ferramentas/testes/texto.js        # texto que não cabe (320/360/390)
```
(Os scripts nasceram pro site da GuDev: confira as páginas que cada um percorre antes de apontar pra outro site.)

- Larguras 390, 768, 1024, 1440
- Console limpo, sem 404 de imagem, fonte ou script
- Todo botão e link clicado; mensagem do Zap lida
- Arquivo único < 2 MB, aberto com a meta de CSP

## A frase final
**Dizer o que foi verificado e o que não foi.** "Não testei FPS no celular real, iPhone nem som" é resposta profissional; "tudo funcionando" sem ter testado é mentira.

## Depois do "pronto"
README com o que falta confirmar → "manda o HTML pro Gu finalizar, gerar a proposta e subir no Netlify" → lição nova no `gudev/05` → sessão na memória `00` → merge.
