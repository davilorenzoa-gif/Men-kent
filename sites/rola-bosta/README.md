# Rola-Bosta (25/12/2026)
Loja **fictícia** de esterco curtido. Conceito, **nunca case**. Pedido do Davi: "um site de uma loja que vende bosta, bem merda, mas bem legal", em 3D, pra mostrar a potência do Claude.
Celular: https://claude.ai/artifact/AeArvPd4Yaut8M3MqHVep8 · Offline: `rola-bosta-arquivo-unico.html` (1,55 MB)

## O que tem
1. **A bola engole o título:** o besouro rola-bosta empurra a bola num planetinha e as letras de BOSTA grudam nela.
2. **O bicho produz:** vaca, cavalo, galinha e minhoca jogam a parte deles na bola; de noite o besouro segue a Via Láctea; a bola vira sol, é enterrada e o planeta floresce ("Da merda nasce flor").
3. **Faça sua merda aqui:** segurar o botão, o bicho enche a balança com física e o peso vira o pedido no WhatsApp (da GuDev).

Direção, referências e fontes: `DIRECAO.md`.

## Mexer
`src/` → `NODE_PATH=<pasta com three 0.188 e esbuild>/node_modules node build.mjs && python3 montar.py`.
Outro negócio: trocar textos no `index.html`, WhatsApp em `src/app.js` (`ZAP`), letras em `ferramentas/letras.cjs`, modelos com `ferramentas/converter.mjs`.
Teste: `?q` liga `__q(u,t)` (vai pra um ponto da rolagem) e `__loja(n)`.

## Conferido (Chromium sem placa de vídeo)
- Fotos em 360, 390, 768, 844 deitado, 1024, 1200 e 1440. Sem estouro lateral e sem erro no console em 390 e 1440.
- Botão de segurar, teclado, limpar, som liga/desliga, mensagem do WhatsApp, "reduzir movimento", volta da rolagem idêntica à ida, zero pedido de rede.
- Lighthouse celular: boas práticas 100, acessibilidade 96, SEO 60 (só o `noindex`, de propósito), **performance 35, com LCP de 9,1 s**. Medido sem placa de vídeo, então o 3D pesa muito mais que num celular, mas o número real ainda não existe. Os avisos de contraste da loja são falsos: o medidor não vê o fundo escuro desenhado no canvas.

## Falta
Ver a fluidez num celular de verdade, ouvir o som, e medir a performance num aparelho real.
