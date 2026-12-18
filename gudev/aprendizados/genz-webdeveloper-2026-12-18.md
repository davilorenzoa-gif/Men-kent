# @genz.webdeveloper (Alagappan): como ele chega nesse nível (18/12/2026)

Conta indiana, 43 mil seguidores, 39 posts (todos reels). Bio: "Websites That Elevate Brands", link `book.genzwebdeveloper.com` (agendar call). Fonte: API da Meta (`business_discovery`, token curto do Davi, não salvo), vídeo que o Davi mandou (Bayline, 92 s) e o repo público que ele dá pra quem comenta "repo": **github.com/alagappan567/bayline-showcase** (prompts, pseudocódigo, "how we made", prints; **sem o código**).

## Números (reels recentes)
- Picos: 39,7 mil curtidas (29/10), 38 mil (25/09), 32 mil (KTM, 10/07), 20 mil (07/11). Views do perfil: KTM 950 mil, Saree 1 mi, cinema 879 mil.
- Comentários altíssimos (até 20 mil) = isca "Comenta REPO / GUIDE / Prompt / spiderman". Engajamento fabricado pela isca, mas funciona: o algoritmo lê comentário.
- Posta quase todo dia em dezembro (12 reels em 10 dias).

## O que ele faz (o método, pelo próprio repo)
1. **Um mundo, não um site com efeitos.** Bayline = um showroom inteiro: pré-loader (logo vira carro que estaciona no menu) → fachada à noite que abre lâmina por lâmina → andar baia por baia → um carro de perto (girar, 5 vistas, 34 pinturas) → corrida 0–100 com os tempos reais → túnel de vento (simulação de fluido de verdade, assada) → cartas de drift arremessáveis → conta-giros de filmes → estacionamento de dia → noite na rolagem → passe impresso → letras com física derrubadas pelo carro. 11 capítulos, cada um um "brinquedo".
2. **Modelos 3D preparados no Blender.** 5 carros **gerados no Tripo** (IA de imagem→3D) + 2 do Sketchfab CC BY. 142 MB → 2,5 MB; rodas separadas, peças nomeadas pelo material, versão "longe" com 34% dos triângulos. Pintura = textura só de sombra × cor (qualquer carro aceita qualquer cor, e a cor escolhida segue pelo site todo).
3. **Uma tela WebGL só** fixa atrás da página, cada seção desenha na sua "janela"; salas montadas em segundo plano enquanto a pessoa está no showroom; aquecimento num canto de 2 px pra não travar.
4. **Número real move a animação** (0–100 do fabricante, aceleração real, fluido de verdade).
5. **Stack:** Next.js 16 + React 19, three.js puro, GSAP ScrollTrigger, Lenis, cannon-es, CSS puro, 1 fonte (Archivo com eixo de largura), som sintetizado. Hospedagem estática.
6. **Feito com agente de IA** (reel "Blender + Claude"; o repo é 17 prompts em ordem + pseudocódigo das partes difíceis, mesmo estilo de escrita do Claude). Testado com script no Chrome em 5 tamanhos, contando quadros.
7. **Embalagem do vídeo** (isso é metade do sucesso): moldura clara fixa com computador + celular lado a lado rodando o mesmo site, selos "Full Stack · UI/UX · 3D/WebGL · Live Site", "DESKTOP + MOBILE BUILD", "Pixel-perfect UI / Real-time 3D", adesivo "Comment REPO" o vídeo todo, capa com objeto recortado + título enorme ("KTM BIKE 3D SCROLL WEBSITE").
8. **Nichos de apelo de massa local:** moto KTM, saree, casamento, cinema de Bollywood, restaurante, carros, tênis. Não é cliente: é vitrine pra "DM for paid projects".

## O que a GuDev já tem igual
Carro 3D real e estúdio (911-edicoes, AUREON, CÍRCULO), túnel de vento (gt3rs), letras com física (911 2.0), Blender sem tela (PRENSA, Escola), som sintetizado, Lenis/GSAP. **Técnica não é o que falta.**

## O que falta pra chegar lá (em ordem)
1. **Um projeto-vitrine de mundo inteiro**, 8–11 capítulos com o mesmo objeto atravessando tudo (a cor escolhida no começo segue até o fim). Os nossos são 3–5 seções.
2. **Sair do arquivo único de 2 MB pros projetos-vitrine.** Ele usa ~2,5 MB **por carro**. Arquivo único continua pra prévia de lead; vitrine vai pro Netlify em vários arquivos.
3. **Pipeline de modelo:** imagem → 3D por IA (Tripo/Meshy/Hunyuan3D; Buzzy não faz 3D) → Blender (separar rodas, nomear materiais, decimar, textura de sombra pra repintar).
4. **Embalagem padrão GuDev** pros reels (moldura PC + celular, selos, CTA fixo) e postar com frequência.
5. **Nicho brasileiro de massa** (moto Honda/CG, barbearia, açaí, casamento, futebol) no lugar dos nichos dele.
6. **Isca de comentário** só se valer pra GuDev (ele vende pra dev; nós vendemos pra comércio: a isca nossa seria "comenta SITE" → mensagem com a proposta). Regra do Instagram: o Claude não posta nem responde; o Davi faz.
