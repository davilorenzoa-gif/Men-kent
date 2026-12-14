# 10 estilos 3D de site (vídeo do @rashad.ashur, mandado pelo Davi em 14/12/2026)

Reels vertical de 24 s: "10 3D Website Styles — Turn scrolling into an experience." Cada estilo aparece ~2 s numa janela de navegador, com a rolagem andando. CTA dele: "Comment SCROLL" (20 estilos + 5 prompts grátis). **Os prompts dele não entram no repo; recriar do zero.**

## O segredo: é tudo a mesma técnica
Os 10 são **um vídeo de IA (quadro inicial → quadro final) amarrado à rolagem**, num palco preso na tela, com o texto trocando por capítulo por cima. Ou seja, a **receita do Pingado v2** (`05`, "Líquido feito em código não chega perto de vídeo") e do 911 3.1 (cor média por quadro). O que muda de um pro outro é só o **conteúdo do vídeo**. Nada de Three.js: o "3D" é renderizado pela IA.

O que o vídeo ensina de novo:
1. **O texto troca de capítulo junto com o vídeo** (título sobe e sai, o próximo entra embaixo, botão muda: "Explore the notes", "Explore the craft"). Ex.: "Rare by nature." → "Every facet matters."; "Hear every layer." → "Unrivaled Clarity.".
2. **Um painel de cor entra junto com o vídeo** (Form Audio: uma faixa clara varre da esquerda e vira o fundo do 2º capítulo; o texto passa de branco a preto). É CSS por cima do canvas, não vídeo.
3. **Um gesto só por vídeo**: montar, varrer, formar, aproximar. Nunca dois.
4. Layout fixo de herói: logo + menu curto em cima, título grande à esquerda, produto à direita, 1 botão.

## Os 10, o que acontece e onde serve na GuDev

| # | Nome | O que o vídeo faz | Nicho GuDev | Já temos? |
|---|------|------------------|-------------|-----------|
| 01 | Flame Assembly | Hambúrguer explodido no ar (pão, alface, tomate, cebola, bacon, carne) desce e se monta; chamas sobem embaixo e fumaça no fim | Hamburgueria (King Lanches, Drive Burguer), pizzaria, churrasco | ➖ (montagem em código no Comal/KING; em vídeo, não) |
| 02 | Liquid Glass | Anel de vidro líquido gira em volta do frasco e o rótulo aparece por trás da refração | Cosmético, perfume, bebida, ótica | ➖ (vidro em código: Névoa, ícone de vidro) |
| 03 | Clay World | Lojinha de massinha/argila; a câmera entra pela porta e chega no pote do produto num pedestal | Doceria, sorveteria, pet shop, infantil | ❌ estilo novo |
| 04 | Paper-Cut Depth | Paisagem em camadas de papel recortado; a câmera atravessa o arco e as camadas se abrem | Turismo, pousada, escola, floricultura | ➖ (camadas no Reis e Reis/Retícula) |
| 05 | Cinematic Journey | Conversível na estrada da costa no pôr do sol; a câmera desce e acompanha | Carro, viagem, hotel | ✅ (Poente, VEREDA, 911) |
| 06 | Architectural Assembly | Casa moderna se constrói em volta da câmera (estrutura → vidro → luz acesa) | Construtora, arquitetura, material (Andrade!) | ➖ (NØR em código) |
| 07 | X-Ray Reveal | Linha de luz varre o fone e deixa ele transparente com as peças por dentro, rótulos "Driver/Diaphragm/Voice Coil"; painel claro entra junto | Eletrônico, oficina (moto/carro por dentro), relojoaria | ➖ (vista explodida do ORBIT, vistoria do VEREDA) |
| 08 | Particle Formation | Pó de ouro vira o frasco de perfume e o líquido acende | Perfumaria, joia, bebida premium, logo do cliente | ➖ (partículas em código: ORBIT 2.0, Sabor da Cor) |
| 09 | Macro Luxury | Close de safira girando com reflexo estourando ("glint") | Joalheria, relógio, ótica, cosmético | ➖ (Lume, Âncora em 3D) |
| 10 | Living Print | A estampa da camiseta (garça) ganha vida e bate as asas, sai do tecido | Loja de roupa/estamparia, tatuagem, padaria com logo ilustrado | ❌ estilo novo |

## Mais forte pra comércio local (ordem)
1. **Flame Assembly** pra hamburgueria: é a cara do King Lanches e do Drive Burguer, e vende fome na 1ª rolagem. Precisa de foto boa do burger real (quadro final) e o Davi gerar o vídeo no Flow com quadro inicial "explodido".
2. **Architectural Assembly** pra Andrade (padrinho): a casa se montando "do vergalhão ao acabamento" casa com o que eles vendem.
3. **Living Print** pra qualquer cliente com logo/arte própria: o logo do cliente ganha vida na fachada, camiseta, caixa. Gancho bom de prospecção.
4. **X-Ray Reveal** pra oficina (Mestre das Motos): moto que fica transparente e mostra motor, freio, corrente com rótulo de cada serviço.
5. **Clay World** como estilo de vídeo de 15 s de prospecção (fofo, diferente de tudo que a gente já fez).

## Como fazer (quando escolher um)
- **Vídeo:** o Davi gera no Google Flow com quadro inicial e final (o final = foto real do produto/cliente, nunca inventar o produto). 5 a 8 s, câmera lenta e contínua, fundo liso da cor do site (facilita a emenda). Prompt em inglês, um gesto só.
- **Site:** receita do Pingado (`05`): quadros WebP no canvas preso, scrub que volta, mistura entre quadros, texto em capítulos `data-de/data-ate`. Acrescentar o **painel de cor que varre** (07) como `clip-path: inset()` ligado ao mesmo progresso.
- **Cuidado:** um vídeo assim é o WOW 1, não o site inteiro. Os outros 2 WOWs continuam sendo interação (comanda, configurador etc.), senão vira "site que é só um vídeo".
- Peso: 96 quadros 432×768 q48 ≈ 800 KB; no desktop pedir quadros mais largos (16:9) senão pixela.
