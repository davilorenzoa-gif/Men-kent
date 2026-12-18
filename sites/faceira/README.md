# Faceira · gasosa de bairro (conceito, 18/12/2026) · nunca case

Pedido do Davi: "faz uma demonstração pegando um site de sucesso no Instagram".

## De onde veio
- **Site de sucesso:** **La Revoltosa** (larevoltosa.es), refrigerante espanhol de 1953, site da agência **Waka** (Madri). **Site do Dia no Awwwards** (maio/2026, nota 7,45) e o mais repostado pela **@awwwards no Instagram** na pesquisa de 16/12 (`gudev/aprendizados/design-instagram-2026-12-16.md`).
- O token da Meta tinha expirado (`Malformed access token`), então não deu pra puxar reel novo; usei o que já tinha sido estudado do Instagram + o estudo de caso da Waka no Awwwards + o site ao vivo (no navegador daqui o loader WebGL deles não passa do vermelho, mas o texto, as fontes e as cores saem pelo DOM).
- **O que eles têm:** garrafa 3D que refrata o título (o título mora dentro da cena Three.js), letras como peças separadas entrando na abertura, seção em que o desenho cresce até os copos tomarem a tela, cada sabor num "mundo" de rolagem (garrafa, ilustração, fundo, paleta e texto trocando juntos), alternar entre a experiência e a grade clássica, rodapé "A TODO, GAS". Voz em 1ª pessoa, com ironia ("Como verás, no soy muy casera"). Ilustração de tatuagem antiga em 1 cor. Creme `#f4f2ea` + vermelho `#fe3e29` + quase-preto. GT America + Teko (condensada) + Vulf Mono. Stack: WordPress, Three.js, GSAP, Lenis.
- **MotionSites (obrigatório):** `cherry-float-build` (Redtile, grátis) lido pelos números: quadro 1440×900, seguir a rolagem amortecido por `1 − e^(−9·dt)`, título por máscara em `cubic-bezier(.2,.8,.2,1)` com atraso de 0,08 s, **anotação à mão girada −6° com seta curva apontando pro produto**. Nada de código copiado.

## O que virou (traduzido pro boteco brasileiro)
Marca fictícia **Faceira**, gasosa da Mooca desde 1958 (guaraná, laranjinha, limão, tubaína), falando em 1ª pessoa.
1. **Topo:** "GASOSA DE BAIRRO" condensado gigante desenhado num canvas que é o fundo da cena WebGL; as letras sobem uma a uma; **a garrafa de vidro 3D fica na frente e o líquido refrata o título de verdade** (transmissão do Three.js). Vidro = casca com faixas de softbox presas à câmera + Fresnel (shader próprio), bolhas subindo, tampinha de 21 dentes, segue o mouse.
2. **Minha turma:** 4 cenas de boteco que acendem uma a uma na rolagem com o flash de tatuagem pulando (mola), e um **copo americano em SVG que cresce até o refrigerante encher a tela**, que já é o 1º mundo (sem emenda).
3. **Meus sabores (preso à rolagem, scrub que volta):** a garrafa dá uma volta por sabor e **troca rótulo e líquido no meio do giro** (o rótulo tem conteúdo na frente e nas costas); o mundo seguinte abre numa **cortina em círculo saindo da garrafa**; nome gigante + flash em 1 cor (gravura feita no canvas a partir do flash colorido) + anotação à mão com seta. **"Ver em grade"** abre a vista clássica (círculo saindo do botão) e o card leva de volta ao sabor na rolagem.
4. **Abre uma aí:** escolhe o sabor (a garrafa gira e troca), **segura pra abrir** (pressão no anel, a garrafa treme, as bolhas aceleram), a tampinha voa com física, sobe a espuma, som de "psst" + tampinha sintetizado, o fundo vira "SAÚDE!".
5. **Pede pro teu boteco:** engradados por sabor → mensagem pro WhatsApp (da GuDev, avisado na página), com link de reserva quando o `window.open` é bloqueado.
6. **Rodapé:** "A TODA, GÁS" correndo na velocidade da rolagem e **bolhas que estouram no dedo** (com som).

## Arquivos
- `src/app.js` (código) → `js/app.js` (three 0.170 + código num IIFE): `npm i --prefix /tmp/fb three@0.170.0 esbuild && NODE_PATH=/tmp/fb/node_modules node build.mjs`
- `python3 montar.py` → `faceira-arquivo-unico.html` (1,57 MB, abre offline).
- Celular: https://claude.ai/artifact/KYiaBtrkPGNVio6QQK9VAp
- Fontes: Archivo variável (condensada 62%), JetBrains Mono, Caveat 600 (só as letras usadas). Ilustrações: flash do Smithsonian (CC0), as mesmas do MÃO FIRME.

## QA (18/12/2026)
- Playwright 1440×900, 768×1024 e 390×844: topo, turma, copo, 4 sabores, trocas, abre (pressão, aberta, saúde), grade, pedido, rodapé. Sem erro no console, sem rolagem lateral, WhatsApp com a mensagem certa nas 3 larguras. Arquivo único testado.
- **Não verificado:** celular de verdade (fps da transmissão em aparelho médio), som no iPhone.

## Se virar cliente (fábrica de bebida, cervejaria, açaí, sorveteria)
Trocar `SABORES` no topo do `src/app.js` (nome, cores do fundo/líquido/tampa, flash, frase, nota), o rótulo (`desenhaRotulo`), a voz dos textos e o WhatsApp (`ZAP`). Garrafa: `raioFora(y)` é o perfil; pra lata, trocar o perfil e o rótulo vira a lata inteira.
