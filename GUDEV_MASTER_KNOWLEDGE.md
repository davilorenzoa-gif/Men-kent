# GUDEV_MASTER_KNOWLEDGE

O documento mestre de design e desenvolvimento da GuDev. **Ler antes de qualquer projeto novo** (site, conceito, prévia). Ele não repete tudo: resume, decide e aponta pro arquivo que tem o detalhe. Criado em 11/12/2026 (masterclass); atualizar no fim de todo projeto (seção 9).

Ordem de autoridade: `CLAUDE.md` → `gudev/03-PADRAO-DE-SITE.md` (regra de site de cliente) → este documento (método e repertório) → skills.

---

## 1. Metodologia (as 10 fases)

| # | Fase | O que fazer | Onde está o detalhe |
|---|---|---|---|
| 1 | Entender o negócio | Nome, cidade, o que vende, quem compra, por que escolhem ele. Só dado real (Maps, Instagram, cardápio, print do Zap) | `03` "Quando pedirem um site", `04` |
| 2 | Objetivo e conversão | Qual é a ação: WhatsApp com mensagem pronta, agendar, rota, ligar. Uma ação principal por página | seção 7 abaixo |
| 3 | Referências | Curadoria do nicho (`07`, `10`, `15`, React Bits) + Awwwards do mês (o WebFetch abre `awwwards.com`). No mínimo 5, cada uma com o que se tira dela | `gudev/07` |
| 4 | Direção de arte | Paleta (da marca ou do produto), 2 fontes com papel, um princípio único ("o grão muda de cor"), e a pergunta: "ficaria igual pra qualquer pizzaria?" | seção 2 abaixo, `03` |
| 5 | Estrutura | Seções na ordem da decisão de compra (o que é → prova → como pedir). Onde entram os 3 WOWs e cada CTA | `06` (shape) |
| 6 | Animação | Os 3 WOWs são o processo do negócio virando gesto. O resto entra quieto (biblioteca de efeitos) | seção 3, `gudev/biblioteca-efeitos/` |
| 7 | Construir | HTML único (ou `src/` + build quando tem Three.js), mobile-first, dados no topo em "TROQUE AQUI" | `03` Técnica |
| 8 | Testar | Playwright 390/768/1024/1440, console, toque, teclado, reduzir movimento, offline do arquivo único | seção 8 |
| 9 | Autocrítica | "Parece template? Tem identidade? Surpreende? Converte? É fluido?" Escrever o que ficou fraco no README | seção 8 |
| 10 | Registrar | Lição no `05`, WOW no `03`, referência no `07`, cliente no `04`, sessão no `00`, resumo no `CLAUDE.md` | seção 9 |

**Padrão "site de 10 mil" (11/12/2026, `03` "Efeitos de retenção"):** além dos 3 WOWs, cada seção tem um gesto; todo site novo leva pelo menos 3 dos 10 efeitos de retenção. Seção só de texto com fade = "site de R$ 200".

**Padrão MotionSites (11/12/2026, pedido do Davi depois do laboratório: "usa daqui pra frente"):** em todo site novo, na fase 3, ler no `16` os designs do nicho e o prompt de pelo menos 1 grátis; na fase 7, construir com o método dele: quadro de desenho fixo (1440×900 / 390×844), tempos e curvas escritos como números no topo do código, movimento que vai e volta com a rolagem, e um "objeto-herói" do negócio preso na tela quando fizer sentido (copo, bisnaga, frasco, peça). Os 6 efeitos do laboratório (`03`, "Do MotionSites") entram no cardápio dos WOWs.

**Regra de ouro:** o WOW nasce do negócio, nunca da biblioteca. Primeiro pergunta "qual é o processo ou o gesto desse ofício?" (torrar, cortar, pintar, montar armação), depois escolhe a técnica que mostra isso.

---

## 2. Direção de arte por nicho

Formato: **sensação** · cor · tipo · fotografia · movimento · WOW típico · o que evitar.

| Nicho | Sensação | Cor | Tipografia | Movimento | WOW que já funciona | Evitar |
|---|---|---|---|---|---|---|
| **Automotivo** (revenda, estética, oficina premium) | Potência, precisão, cuidado | Preto/grafite + 1 acento da marca (vermelho, laranja) | Condensada ou grotesca larga, números tabulares | Rápido na entrada, peso no fim (power3/expo), luz que varre | Foto real recortada ou 3D real com luz de estúdio (VEREDA, Poente, AUREON); farol que acende; "um dia com o carro" (Spyker) | **Carro desenhado em código** (reprovado, `05`), cromo genérico, neon roxo |
| **Oficina mecânica / moto** | Confiança, mão na massa | Cor da fachada + cinza aço; laranja/amarelo de segurança se for da marca | Grotesca forte, etiqueta de peça | Seco, mecânico (steps, encaixe) | Diagnóstico interativo (escolhe o barulho → serviço), peça explodida, ficha de OS que se preenche pro WhatsApp | Promessa de prazo/preço, foto de banco de mecânico sorrindo |
| **Arquitetura / construção** | Calma, material, luz | Neutros quentes (concreto, madeira) + 1 escuro | Serifada editorial ou grotesca fina, muito espaço | Lento, longo, máscara e corte | Corredor de obras, maquete cortada, estudo de luz (Atelier NØR); camadas do piso (Reis e Reis) | Efeito barulhento: calma ganha (Casa Momo, PDA) |
| **Depósito de material de construção** | Estoque, rapidez, preço justo | Cor da fachada/caminhão + amarelo de obra se for da marca | Grotesca condensada, números grandes | Direto, empilhar, carregar | "Monte sua obra" (lista de material que vira orçamento no Zap), vergalhão → armação (Andrade), caminhão da entrega no mapa | Catálogo infinito sem preço; inventar estoque |
| **Restaurante / hamburgueria** | Fome, calor, cheiro | Da marca + tons de comida (brasa, queijo); fundo escuro realça a foto | Display com personalidade + leitura limpa | Quente, elástico, "suculento" (back.out) | Montar o burger/pedido, comanda que imprime, chapa que esmaga (Drive Burguer, King Lanches, Comal) | Foto de banco como se fosse da casa, cardápio em PDF |
| **Café / padaria / doceria** | Ofício, tempo, aroma | Do próprio produto (grão, massa, açúcar) | Display de cartaz + grotesca | Processo no tempo (scrub), partícula (farinha, pó) | Torra na rolagem + moedor + prova (CURVA); farinha que revela a pizza (Oliveira); bandeja de forminhas (Silvani) | Xícara com fumaça genérica, bege sem contraste |
| **Luxo / joia / perfume / relógio** | Raridade, detalhe | 2 cores, muito escuro ou muito claro, metal real (HDRI) | Serifada fina + grotesca pequena com tracking | Lento, foco, lupa, revelar | Lupa, desmontagem (Âncora), frasco 3D (Névoa), aliança em brasa (Lume) | Dourado em gradiente, brilho falso, excesso de efeito |
| **E-commerce / loja** | Escolher fácil, confiar | Da marca; produto é a cor | Grotesca neutra | Rápido e útil: filtro FLIP, carrinho que voa | Configurador (cor/tamanho mudando o produto), filtro animado, carrinho = mensagem do Zap | Página de produto sem preço/estoque real; carrossel automático |
| **Imobiliária** | Imaginar-se morando | Neutros + 1 acento institucional | Serifada de títulos + grotesca | Passeio (câmera), luz do dia que muda | "Um dia no imóvel" (luz manhã → noite na foto), planta que acende o cômodo ao passar o dedo, mapa com o trajeto até o que importa | Tour 360 pesado no 1º carregamento, preço sem confirmação |
| **Institucional / empresa** | Solidez, clareza | Da marca, 2 cores | Grotesca séria | Pouco e preciso: números, linha do tempo real | Linha do tempo só com fatos, mapa de atuação, "como trabalhamos" preso na rolagem | Número inventado ("+1000 clientes"), banco de imagem de aperto de mão |
| **Clínica / saúde** | Segurança, acolhimento | Claros + verde/azul calmo ou o "quiet luxury" (marfim, carvão, verde) | Serifada + grotesca legível | Calmo, nada que pisque | Prancha anatômica que acende a área, central de agendamento que mostra a mensagem antes (Renan) | Antes/depois, sintoma no formulário, especialidade sem RQE (regras CFM no `03`) |
| **Ateliê / artesanato (cerâmica, marcenaria)** | Mão, tempo, matéria | Cor da matéria (barro, madeira) + osso + 1 escuro | Serifada macia (Fraunces) + grotesca | Processo na rolagem e gesto que modela | Torno na rolagem + arrastar a peça + esmalte/forno (Oleira) | Mão de banco de imagem, "feito à mão" sem mostrar o feito |
| **Barbearia / salão** | Estilo, ritual | Escuro + metal ou cor da marca | Display com caráter | Ritmado, "corte" | Retrato falado / simulador de corte, ferramenta que segue o mouse (Tribunal, Checkpoint) | Navalha/bigode genérico, "estilo vintage" sem motivo |

---

## 3. Biblioteca de efeitos

Três camadas, nessa ordem de busca:
1. **`gudev/biblioteca-efeitos/`** (11/12/2026): 21 efeitos de interface "do dia a dia" (navbar que some, menu em círculo, texto por linha, cartas empilhadas, galeria horizontal, cursor com rótulo, botão magnético, View Transition, filtro FLIP, sanfona CSS, contador...), cada um funcionando no `index.html` e catalogado no `EFEITOS.md` (resultado, biblioteca, dificuldade, custo, celular, quando usar e **quando não usar**).
2. **`gudev/reactbits-knowledge/examples/kit/gudev-motion-kit.js`**: 16 efeitos do React Bits reescritos em JS puro (rodar `node gudev/reactbits-knowledge/testes/kit.test.js` depois de mexer).
3. **`gudev/efeitos/`**: os WOWs pesados prontos (fluido na GPU, vidro com refração, frasco 3D, tinta inflada, ferrofluido, orbe, HDRIs do Poly Haven...). Lista e uso por nicho no `03` "Repertório".

Para escolher: `python3 gudev/ferramentas/originkit_sugerir.py <nicho>` e `python3 gudev/ferramentas/reactbits_analisar.py --offline --nicho <nicho>`, curadoria Profitize no `15` e **MotionSites no `16`** (767 designs, 352 grátis; prompts com a coreografia medida: tempos, curvas e quadro de desenho 1440×900/390×844). Demo dos padrões: `gudev/aprendizados/motionsites-lab/` (copo de vidro que refrata a página, vitrine com rastro, raio-X por camadas, título que decifra).

**Quando é CSS, JS ou WebGL** (resumo do `EFEITOS.md`):
- CSS puro: parallax leve (`animation-timeline: view()`), sanfona (`::details-content`), revelar com `clip-path`, View Transition. Sempre com fallback.
- GSAP: tudo que tem sequência, rolagem com scrub, texto dividido, SVG que se desenha, FLIP.
- Canvas 2D: partículas que formam monte/pó, apagar (crosta, raspadinha), gráfico que se desenha.
- WebGL/Three.js: só quando o objeto ou a luz são o produto (metal, vidro, grão, carro, joia) ou o fundo inteiro é a cena.

---

## 4. Referências

- **Biblioteca por nicho (330+):** `gudev/07-REFERENCIAS-DESIGN.md`.
- **MotionSites (11/12/2026):** `gudev/16-REFERENCIA-MOTIONSITES.md`, curadoria por nicho e o método que os prompts ensinam (medir tudo, página dentro do WebGL, sair acelerando e entrar freando, ida e volta pela rolagem).
- **Ao vivo, out a dez/2026 (Awwwards, com tecnologia e paleta declaradas):** fim do `07`, seção "Referências ao vivo". Delta Cafés, Dialed Coffee, Agrumea, Thunderbuns, Casa Momo, PDA, SANTAL, Spyker, Forge, ESR, Monument, premotio, Monet 100, Huxley, Night Drive, Cyera, Sweet Tape.
- **Tendências que se repetem em 2026:** paleta de 2 cores; GSAP quase universal; Three.js nas notas altas de animação; narrativa com tempo (um dia, do grão à xícara); 404 caprichada como elemento premiado; 3D renderizado (Blender) virando vídeo; calma e usabilidade ganhando juntas.
- **Pesquisa profunda 2026 (11/12/2026):** `gudev/17-PESQUISA-WEB-2026.md`: +10 sites novos por nicho (Lando Norris, Justin Jefferson, White Desert, Tengile, Délice, NAKAGAWA, Studio PLATO, Dwell, Insta360 X6, Terminal Industries, Messenger, Igloo), 32 efeitos, vídeos por assunto, ferramentas, 16 receitas com código, direção por segmento e o **padrão de 8 perguntas** (seção 12) que todo site responde antes de "pronto".
- **Limite honesto:** daqui só o `awwwards.com` abre. Os sites premiados não navegam (bloqueio de rede). Nunca afirmar como um site se comporta sem ter visto: escrever "dados do Awwwards".

---

## 5. Tecnologias (o que usar e quando)

| Tecnologia | Uso na GuDev | Status |
|---|---|---|
| **GSAP 3.13** (ScrollTrigger, SplitText, DrawSVG, Flip, quickTo, matchMedia) | Padrão de toda animação com sequência ou rolagem. Todos os plugins são grátis desde 2025 | Usado em quase todo site; guias oficiais nas skills `gsap-*` |
| **Lenis 1.1.13** | Rolagem suave **só no PC** (no celular a nativa é melhor) | Usado; o Renan 4.0 mostrou que sem Lenis também premia |
| **Three.js 0.170** (InstancedMesh, MeshPhysicalMaterial, EXRLoader, HDRI) | Objeto-herói 3D, cenas de tela inteira | Usado (CURVA, Fio, Âncora, APEX GT, ORBIT) |
| **WebGL/WebGL2 puro + GLSL** | Shader de tela inteira (fluido, vidro, cromo, corredor) quando Three.js é pesado demais | Usado (Névoa, Dioptria, NØR); skill `shader-dev` |
| **Canvas 2D** | Partículas, apagar, gráficos | Usado (CURVA moedor e crosta) |
| **CSS moderno** (scroll-driven, View Transitions, `clip-path`, `interpolate-size`, `@property`) | Efeitos leves sem JS, sempre com fallback | Testado na biblioteca de efeitos |
| **Web Audio** | Som sintetizado, **desligado por padrão**, botão de som | Usado (CURVA, Dioptria, VEREDA) |
| **React + R3F + Motion** | Só quando o projeto já é React (painel, `sites/glassy-dashboard`, ORBIT). Site de comércio fica em JS puro (HTML único) | React usado; **R3F e Motion ainda não usados em projeto** |
| **Spline** | Cena 3D montada visualmente e exportada | **Não testado aqui** (precisa de conta/editor). Se o Davi montar uma cena, dá pra embutir o runtime |
| **Rive** | Animação vetorial com estado (ícone que reage, mascote) | **Não testado aqui** (arquivos `.riv` saem do editor deles) |
| **esbuild** | Juntar `src/` em um HTML quando o projeto tem Three.js | Usado (CURVA, Âncora) |
| **Playwright** | QA e captura | Sempre |

Não inventar biblioteca: se não foi testado no repo, dizer "não testado".

---

## 6. Componentes reutilizáveis

- **Pedido pelo WhatsApp com mensagem montada** (CURVA `src/pedido.js`, King Lanches, Oliveira): escolhas → resumo visível → botão só libera completo → `wa.me` com texto codificado → estado de "enviado". Nunca preço inventado: a mensagem pergunta preço e frete.
- **Seção presa com scrub** (CURVA `src/torra.js`): seção alta + palco `position: sticky` + timeline pausada dirigida pelo ScrollTrigger. Sem `pin` no celular.
- **Anel/slider arrastável com inércia e teclado** (CURVA `src/moedor.js`): `role="slider"`, setas/Home/End, trava com `back.out`.
- **Apagar com medida** (CURVA `src/prova.js`): `destination-out` + amostra 32×32 do alfa pra saber quanto foi apagado.
- **HDRI embutido** (`gudev/efeitos/hdri/` + `EXRLoader.parse` do base64).
- **Cabeçalho que some e troca de cor pela seção**, **menu em círculo**, **CTA flutuante que sai de cima das áreas de gesto**: biblioteca de efeitos.
- **Arquivo único:** `gudev/ferramentas/arquivo_unico.py` + `embute_google_fonts.py` (abre offline, < 2 MB).

---

## 7. Conversão (o site existe pra vender)

1. Uma ação principal, repetida no topo, no meio (depois do WOW) e no fim. Quase sempre WhatsApp com mensagem pronta.
2. O WOW leva ao pedido: o gesto do usuário vira dado do pedido (moagem do moedor, lote da prova, salsa do Pimentômetro).
3. Prova real: avaliação do Google, foto real, endereço, horário. Nunca inventar número, depoimento ou cliente.
4. Botão flutuante some onde o dedo está fazendo um gesto e no topo.
5. Mensagem do Zap curta, com o que a pessoa escolheu e uma pergunta no fim.
6. Celular primeiro: polegar alcança o botão, nada de efeito que trave a rolagem.
7. Velocidade: primeira tela em menos de ~2,5 s, 3D carrega depois do texto.

---

## 8. Padrão de qualidade

**Régua mínima desde 13/12/2026: o 911 · Edições (`sites/911-edicoes/`).** Nenhum site novo sai abaixo dele. Os 8 itens estão no topo do `gudev/03-PADRAO-DE-SITE.md`.

**Técnico** (detalhe no `03` e `06`):
- Mobile-first; testar 390/768/1024/1440; `html{overflow-x:clip}`; `minmax(0,1fr)` em grid.
- Animar só `transform` e `opacity`; render de WebGL dorme fora da tela (IntersectionObserver).
- `prefers-reduced-motion`: estado final parado e legível.
- Lazy load fora do topo; imagem < 300 KB quando dá; WebP.
- Sem bloquear rolagem; sem `pin` no celular.
- Console limpo; foco de teclado; `alt`; contraste AA.
- Checklist dos 19 itens do `03`.

**Autocrítica antes de entregar** (responder por escrito no README do projeto):
- Parece template? Trocando o nome, serve pra outro negócio igual? Se sim, refazer o WOW.
- Tem identidade? A cor, a fonte e o gesto vêm do negócio?
- Surpreende? Tem pelo menos um momento que a pessoa mostra pra alguém?
- Converte? Em 3 toques chega no WhatsApp com a mensagem certa?
- É fluido? O que **não** deu pra verificar (FPS no celular real, iPhone, som)?

---

## 9. Aprendizados de projetos anteriores (os que mais custaram)

Lista completa no `gudev/05-LICOES-E-BUGS.md`. Os que valem pra todo projeto:
- **Carro desenhado em código é reprovado:** carro é foto recortada ou 3D real (Poente).
- **Cidade/objeto 3D "irreal":** luz rasante, sombra, oclusão, sujeira e referência real antes de modelar (Porta Aberta v2/v3).
- **CSP do app bloqueia `fetch` de data URL:** carregar asset com `parse` do base64 (Fio).
- **Wikimedia dá 429/403:** fila paciente e caminho de miniatura do `upload.wikimedia.org` (CURVA, Vereda).
- **GSAP `.from()` no cabeçalho deixa `transform` inline que briga com a classe CSS de esconder** (CURVA): não animar com GSAP o que uma classe CSS também controla.
- **Desenhar linha por comprimento (DrawSVG) desalinha do tempo** quando o ponto "agora" anda por tempo: construir o caminho pelo tempo (CURVA).
- **`const` usado antes de declarar em módulo (TDZ)** some no build minificado: gerar com `DEV=1` pra ler o erro (CURVA).
- **ScrollTrigger com `start` que nunca chega** no fim da página (contador do rodapé): usar `top 95%` ou `end` da página (biblioteca).
- **Arrastar em área com texto** seleciona tudo em azul: `user-select:none` nas áreas de gesto (CURVA).
- **3D no topo:** foto do próprio 3D até o 1º gesto e nada de bloco com fundo opaco por cima do canvas (Renan 5.0, detalhe no `05`).
- **IntersectionObserver ignora alvo recortado pelo próprio `clip-path`:** máscara no filho (Renan).
- **O Davi não quer "site normal com efeito":** o nível é cena de tela inteira sendo o site (Margarida, `00`).
- **Modelo 3D de terceiro (Poly Haven) + shader próprio:** o modelo vira "matéria-prima" e o gesto do site muda ele (Oleira: vaso branco que esmalta e queima). Altura normalizada pelo `boundingBox`, `meshopt` pra caber no HTML único (`05`).

- **Tema de piada se faz a sério (Rola-Bosta):** a graça vem do contraste entre a palavra e o acabamento, e um fato de verdade sustenta cada piada.

**Ao terminar cada projeto:** acrescentar aqui só a lição que vale pra todos (o resto vai pro `05`).
