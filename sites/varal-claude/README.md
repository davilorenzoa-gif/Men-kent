# Varal · versão do Claude (24/12/2026)

Lavanderia de coleta e entrega **fictícia**. Feita pra comparar com o Varal 2 do Codex (PR 326), usando a **estrutura dele** como base. Conceito, nunca case. WhatsApp da GuDev no pedido.

Celular: https://claude.ai/artifact/Y4UGpSekYPbCgvMjbuw4h7 · arquivo único: `varal-claude-arquivo-unico.html` (1,86 MB, abre offline).

## O que veio de quem
- **Do Codex:** o caminho da roupa em 7 cenas, a meia que vira sorriso, a camiseta que entra no visor, a etiqueta que vira pedido, a paleta e as fontes.
- **Do Claude:** a lavadora com pernas que corre, o tecido simulado (cai, entra, torce, balança), a cena do varal ("Choveu? Relaxa."), as trocas sem corte (espuma, lençol passando na câmera), a porta vista de dentro e o rodapé em letras penduradas.
- Método do MotionSites `gym-flythrough` (um relógio só comanda tudo); números, nunca código.

## Modelos do Tripo
Tênis, calça e camisa vieram de foto → Tripo (v3.1, com textura) → `blender/tripo.py` (de ~1 milhão pra 5 a 6 mil faces, textura 512). Foram **3 gerações**; estimativa de 45 créditos ou um pouco mais (15 por geração na tabela do Tripo, textura cobrada à parte). A conta não mostra o saldo pelo conector.
- Fotos do Unsplash (licença grátis, uso comercial): tênis `photo-1603808033192-082d6919d3e1` (couro bege pintado de laranja), calça `photo-1624378439575-d8705ad7ae80`, camisa `photo-1596755094514-f87e34085b2c`. A etiqueta da calça é minúscula; trocar a foto se virar site de cliente.
- A **camiseta laranja não é do Tripo**: ele entrega malha parada, e ela precisa torcer e balançar (simulação no Blender, `blender/camiseta.py`).

## Montar
`npm i --prefix /tmp/varal-build three@0.170.0 esbuild && NODE_PATH=/tmp/varal-build/node_modules node build.mjs && python3 montar.py`

## Testado
390, 768, 1024 e 1440: sem erro no console, sem pedido externo, sem estouro, botões ≥ 44 px, pedido certo, rolagem que volta igual. Também movimento reduzido, sem WebGL, 844×390 e 320×568. Lighthouse celular: acessibilidade 100, LCP 1,8 s, desempenho 58 (a nuvem não tem placa de vídeo e o 3D roda no processador). SEO 60 por causa do `noindex`, de propósito.

**Falta:** ver no celular de verdade.
