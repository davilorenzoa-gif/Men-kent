# Pesquisa da madrugada: o que é novo de verdade em site e 3D (17/12/2026)

Pedido do Davi: "pesquisa na web, GitHub, tutoriais do TikTok e Instagram; quero algo diferente, inovador, pra gente aprender a fazer e se destacar".
Fontes: TikTok (HasData, 2 buscas), Instagram (API da Meta, token curto do Davi, usado só na hora, não salvo; só leitura), web e páginas do GitHub.
O que já estava nos relatórios de 16/12 (charles.unemployed, webforge6, genie scroll etc.) não se repete aqui.

## A descoberta: Gaussian Splatting é o "3D de foto" que a gente ainda não usava

**O que é:** em vez de malha + textura, a cena é feita de centenas de milhares de "manchinhas de luz" (gaussianas) tiradas de fotos reais. Fica com cara de **foto, mas você anda dentro**. Roda no celular.

**Por que importa pra GuDev:** comércio local tem o lugar como produto (salão, barbearia, oficina, ateliê). Hoje a gente simula isso com vídeo de IA ou Blender. Splat é o **lugar real do cliente**, sem modelar nada.

**Quem já usa (prova de que é nível premiado):**
- **Lusion, site Oryzo** (Site of the Day da FWA, nota 90): mesa do herói feita de splats + malhas. Bastidores lidos no blog deles: cena renderizada no Houdini de várias câmeras em **hemisfério** (não no trilho da rolagem: dá quadros repetidos), treinada no Postshot; cena inteira com ~900 mil splats tinha defeito no veio da madeira, então **só os objetos e reflexos viraram splat: 78 mil no computador, 44 mil no celular**; o resto é malha com textura. Tardígrado escondido feito com imagem do Nano Banana → Hunyuan 3D → ZBrush. Lusion também abriu o **WebGL-Scroll-Sync** (sincronizar WebGL com DOM na rolagem nativa).
- **@simone_developer** (TikTok/IG): splat **dentro de uma esfera de vidro** que refrata; **mergulhar de um splat pra outro com a rolagem** (a câmera atravessa a 1ª cena e sai na próxima). Ótimo formato de "capítulos" pra site de lugar.
- **@xavitribo**: rastreio da cabeça pela câmera move o splat = janela 3D de verdade (não cabe no app do Claude, que bloqueia câmera; serve em site publicado).
- **@maoyuya**: splats **procedurais** (sem arquivo) empacotados em texturas float + malha PBR junto: escrito com números no prompt, igual ao método do @webforge6.
- Terrapin Sky Media: **retrato da pessoa em splat** no site no lugar de foto.

**Ferramentas (licença conferida):**
| Ferramenta | Pra quê | Licença / custo |
|---|---|---|
| **Spark** (World Labs) | renderizar splat no three.js, edita por shader (dyno), LOD, portais | **MIT**, npm `@sparkjsdev/spark` 2.4.0, three ≥ 0.180 |
| **Scaniverse** (app, Niantic) | escanear com o celular, exporta **PLY/SPZ** | app grátis (conferir), SPZ é **MIT** |
| **Brush** (Arthur Brussee) | treinar splat no PC/navegador (WebGPU), sem CUDA | open source; **licença não confirmada** daqui (GitHub fora do escopo da sessão) |
| **LichtFeld Studio** | treinar splat, grátis, com LOD | open source (citado pela Lusion) |
| Postshot | treinar, melhor qualidade | pago |
| SuperSplat (PlayCanvas) | **editar/limpar** splat no navegador | open source |
| **SHARP (Apple)** | **uma foto → splat** em 1 s | **NÃO USAR: modelo só pra pesquisa, proibido comercial** |
| Depth Anything V2 **Small** | profundidade de uma foto | **Apache 2.0** (Base/Large são não comerciais) |

**O que fizemos hoje:** `gudev/efeitos/foto-que-vira-lugar/` (celular: https://claude.ai/artifact/Y1PaF1Pad2aEg9Nvk3uZ9N). Nosso próprio caminho comercial e liberado: **foto → Depth Anything Small → splats → Spark**, com onda de revelação, parallax e "Ver como foto". Uma foto do Google do Quintal Burger virou o salão em 3D. Receita e limites no README da pasta.

**Escada de qualidade (o que oferecer):**
1. **Foto do Google → 3D** (feito, roda aqui na nuvem em 2 min): passeio curto. Ótimo de gancho na prospecção ("olha sua foto do Google virando lugar").
2. **Vídeo de 30–60 s do celular → splat treinado** (Scaniverse no celular do Davi, ou Brush/LichtFeld num PC com placa de vídeo): passeio de verdade pela loja. **Falta testar**: o Davi grava a casa/quarto com o Scaniverse e manda o `.spz`.
3. **Híbrido estilo Lusion**: o objeto-herói em splat (o burger, a moto, o bolo) + o resto em malha/Blender. Dá pra renderizar no **Blender daqui** de várias câmeras em hemisfério, mas **treinar precisa de GPU** (não tem aqui).

## Outras coisas novas que valem (rápidas)

- **Glass Hand** (@simone_developer, 6 mil curtidas, contra ~20 dos outros posts dele): sombra de uma mão **atrás de vidro jateado** segue o cursor; clicar encosta a mão no vidro (desfoque → contraste nítido) e **arrastar a mão move a página**; a tipografia inverte a cor onde os dedos encostam. Segunda versão: botão "não aperte" enche o vidro de mãos que vão atrás do cursor. **Ideia pra GuDev:** barbearia/tatuagem/estética (a mão do profissional), ou o próprio site da GuDev. Dá pra fazer em canvas 2D com uma silhueta de mão CC0 + `filter: blur` variando com a "pressão".
- **Render fora da linha principal** (@webforge6): `canvas.transferControlToOffscreen()` + WebGL2 dentro de um Worker. A rolagem e os cliques não engasgam enquanto o 3D pesado roda. Usar no próximo site com 3D pesado (911, PRENSA).
- **Anel de fotos em CSS 3D com a conta fechada** (@webloved): 12 painéis de 220 px, `rotateY(i·30°) translateZ(r)`, **r = 110 / tan 15° ≈ 410 px** (fecha sem fresta), rolagem × 0,2° gira, opacidade `0,35 + 0,65·(cos+1)/2`, 8 painéis no celular.
- **Letra do logo vira objeto** (@webloved, construtora VIGA): o "I" é uma viga que o guindaste tira do nome; cabo = `lerp(curto, longo, p)`, balanço `sin(t·2)·0,03`; rodas `distância / raio` (velocidade errada = falso); seletor de andar com 15 faixas invisíveis sobre a foto do prédio; contador de dias `round(1 + p·639)`.
- **Paralaxe que não briga com o celular** (@webforge6, site de skincare): antes de mexer, `matchMedia('(pointer: fine)')` e `prefers-reduced-motion`; celular e "reduzir movimento" ficam **sem** paralaxe, não com uma quebrada. Palavra gigante `clamp(142px, min(29vw, 48vh), 480px)`. Tudo em 40 KB de JS puro.
- **4D Gaussian Splatting** (4DV.ai): vídeo real em que você mexe a câmera depois de filmado. Cedo demais pra site de comércio; anotar.

## Contas pra acompanhar (novas)

- **@simone_developer** (IG 1,1 mil seguidores, posta todo dia): splat, mãos, interação física (ímã e limalha de ferro em Three.js). Melhor fonte de interação "nunca vi" achada até agora.
- **@lusionltd**: bastidores técnicos honestos (blog.lusion.co, série Oryzo em 7 partes; partes 1–3 publicadas).
- Não abriram pela API (pessoal ou nome diferente): webloved, sparkjsdev, worldlabsai, bruno_simon, codrops.

## O que ficou de fora / não verificado

- three.js "r186 com splat nativo" (um resultado de busca diz que sim): **não conferido**. Hoje o npm está na 0.187; usar Spark até confirmar.
- Licença do Brush: não confirmada (GitHub fora do escopo desta sessão).
- Vídeos não foram assistidos (só legenda/descrição); quadros dos reels não foram baixados nesta rodada.
- FPS do efeito num celular real: não medido (o teste aqui é sem placa de vídeo).
