# Auditoria da base React Bits, do kit e do Lab (10/12/2026)

Pedido do Davi: validar tudo com evidência antes de começar projetos novos, sem mexer no que já funciona. Testes em `testes/` (rodar de novo com os comandos do `testes/README.md`). Ambiente: Chromium 158 sem placa de vídeo (WebGL por software); Firefox e Safari/WebKit não estão instalados aqui.

## Placar

| Bateria | Antes das correções | Depois |
|---|---|---|
| Kit fora do Lab (`kit.test.js`, página mínima) | 2 falhas reais em 28 | **28/28** |
| Lab (`lab.test.js`) | 5 falhas reais em 22 | **21/22** (a que sobra é limite da máquina, ver item 6) |
| Segurar com o dedo (`toque.test.js`) | não existia | **3/3** |
| Visualizador real de artifacts (sandbox + CSP) | não testado | abre, 0 erros (lá o WebGL fica desligado, aparece o fundo reserva em CSS) |

## 1. Os 223 componentes estão documentados e acessíveis?

**Sim, com 2 ressalvas.**

- `dados/componentes.json`: 223 componentes, 223 nomes únicos, 0 com props vazias; 14 campos cada (categoria, tecnologia, deps, custo, celular, sinais medidos, URL…). Por categoria: fundos 68, componentes 48, animações 39, micro 35, texto 33.
- `COMPONENT-INDEX.md`: 223 linhas, uma por componente.
- A ferramenta funciona **numa sessão nova, sem o cache** (testado com cache vazio): `--nicho` nos 7 nichos e `--buscar`.
- Ressalva 1: a curadoria por categoria (opinião, quando usar) cita **208 de 223**. Os 15 que só estão no índice: AnimatedList, Counter, FluidGlass, SpecularButton, Antigravity, CRTWarp, DotField, EvilEye, FluxLines, GradientASCII, MagicRings, MicroSlats, PixelSnow, PrismaticBurst, Radar.
- Ressalva 2: os links do índice apontam pra `www.reactbits.dev`. Abrem no navegador do Davi, mas não daqui (403); daqui o acesso é pelo MCP/registro.
- **Corrigido:** a busca só entendia inglês (`--buscar texto rolagem` não achava nada). Agora aceita português (`rolagem`, `botão segurar`, `vidro`, `contador` testados).
- **Corrigido:** não havia nicho pros clientes reais. Entraram `barbearia`, `academia`, `oficina`, `doceria`, `estetica`, `loja` (todos os nomes conferidos no registro).
- **Corrigido:** o README dizia 132 componentes sem dependência; o certo é 135.

## 2. Os 16 efeitos do kit funcionam e são reutilizáveis?

**Sim, depois de 5 correções.** Prova de reuso: os 16 rodam numa página mínima, sem nenhum CSS do Lab (`testes/harness.html`).

| Efeito | Teste | Resultado |
|---|---|---|
| reveal | entra na tela → `.is-in`, 8 letras, texto pro leitor de tela | passa |
| decrypt | termina no texto certo | passa |
| rotate | troca a palavra | passa (**estava quebrado, corrigido**) |
| type | digita a frase | passa |
| pressure | letras mudam peso/largura perto do mouse; onda no toque | passa |
| scrollWords | palavras acendem conforme a rolagem | passa |
| counter | odômetro para nos dígitos certos (223) | passa |
| magnet | puxa com o mouse; parado no toque | passa |
| tilt + spotlight | inclina e acende com o mouse; no toque só acende | passa |
| targetCursor | aparece com mouse; não existe no toque | passa (**girava pra sempre, corrigido**) |
| clickSpark | cria a faísca e remove o canvas | passa |
| marquee | anda, duplica o conteúdo com `aria-hidden` | passa |
| scrollExpand | `--p` entre 0 e 1 na rolagem | passa |
| hold | mouse (soltar cedo cancela), teclado (Espaço), dedo (soltar cedo, segurar, arrastar pra rolar) | passa |
| squish | teclado e toque | passa |
| veil | desenha; sem WebGL2 cai no reserva; shader quebrado; contexto perdido | passa (**2 defeitos, corrigidos**) |

Defeitos que o teste achou e foram corrigidos:

1. **`rotate`, visível na tela:** a palavra original ("vendem") ficava por baixo e as palavras se sobrepunham a partir da 1ª troca. O QA da conversa anterior não pegou porque só fotografou o primeiro segundo.
2. **`veil`:** se o shader não compilasse (celular antigo, driver ruim), o erro derrubava **todo o script da página**, e nenhum outro efeito ligava. Agora cai no fundo reserva e avisa no console.
3. **`veil`:** quando o celular derruba o contexto WebGL (comum no iPhone ao trocar de app), o fundo ficava preto pra sempre. Agora se remonta sozinho (testado: brilho 0 → volta a desenhar).
4. **Leitor de tela:** os textos quebrados em letras usavam `aria-label` em `<span>`/`<p>`, que leitor de tela ignora. O axe acusou 9 violações; agora um texto escondido só pro leitor de tela, e o axe dá 0.
5. **`targetCursor`:** girava a 60 quadros/s mesmo com o mouse fora da página. Agora só gira com o mouse na página (0 quadros/s quando sai).

Falso alarme investigado: o "segurar" com mouse falhou 2 a 4 vezes em 10 rodadas. O registro de eventos mostrou que era a **página de teste**, que não tem CSS e se mexia (a palavra com pressão engordava, quebrava linha e empurrava o botão pra fora do mouse). Isolado, deu 0 falhas em 8. Com o teste medindo a posição do botão de novo, também deu 0 falhas.

## 3. O CLAUDE.md manda novas sessões consultar React Bits, Originkit e Profitize?

**Sim.** O passo 2 de "Quando pedirem um site" (linha 106 do `CLAUDE.md`) manda, na ordem:

1. a curadoria por nicho do `15` (**Profitize**);
2. `originkit_sugerir.py <nicho>` (**Originkit**);
3. `reactbits_analisar.py --offline --nicho <nicho>`, as receitas de `combinations/` e o kit (**React Bits**);
4. cruzar com a curadoria do `10` e os WOWs já usados do `03`.

Reforçado nas linhas 20 (Originkit), 24 (React Bits) e 6 menções ao Profitize, e no `06` e na skill `motion-gudev`. A branch padrão tem isso desde o PR #170.

## 4. O histórico registra os efeitos usados pra evitar repetição?

**Em parte.**

- O que funciona: o `03` tem "WOWs já usados" com 56 sites e conceitos, cada um com seus efeitos em texto, e o passo 2 do CLAUDE.md manda cruzar com essa lista.
- Faltava: o ferrofluido e o kit não estavam no repertório do `03`, então uma sessão nova lendo só o `03` não os veria. **Corrigido:** entrou a seção "React Bits: ferrofluido + kit de 16 efeitos", com a regra de anotar o nome da função quando um efeito do kit entrar num site, e o que pode e o que não pode repetir.
- Ainda falta: pastas de `sites/` sem bloco nos "WOWs já usados" (Reis e Reis, Jimmy Neutron, Fervo como site próprio, glassy-dashboard, anna). E não há um índice "efeito → em quais sites" consultável por ferramenta; a checagem é lendo o texto.

## 5. Os componentes têm alternativa pro celular?

**No kit, sim (testado). Na biblioteca, depende do componente (está marcado no índice).**

- Índice (medido no código de cada um): 156 **bom**; 29 **ok, só mouse** (a parte de hover/ponteiro não roda no toque, o resto funciona); 36 **cuidado** (GPU pesada); 2 **fraco** (WebGPU: AeroShards, ShapeWaves, não usar).
- Kit, comportamento no toque:
  - `tilt`: no toque o cartão não inclina, só acende o holofote onde o dedo encosta.
  - `pressure`: respira sozinho e solta onda no toque.
  - `magnet` e `targetCursor` desligam; os botões funcionam normal.
  - `hold`: segurar com o dedo funciona, e arrastar pra rolar não envia por engano.
- Lab em 4 celulares emulados (iPhone 13, iPhone SE, Pixel 7, Galaxy S9+): sem rolagem lateral, sem mira, toques ok.
- **Corrigido:** áreas de toque abaixo de 44 px (botão "Quero um assim" 40 px; chaves de 28 e 34 px). Agora todas têm 44 px ou mais (medido onde o dedo acerta), sem mudar o desenho.

## 6. Problemas de dependências, desempenho ou compatibilidade

**Dependências:** o kit e o Lab não têm nenhuma (zero pedido externo). O Lab tem 491 KB, dos quais 326 KB são a fonte Roboto Flex (licença OFL). Na biblioteca, 135 de 223 não têm dependência; as outras usam motion 28, @hugeicons 28, gsap 18, ogl 10, three 6.

**Desempenho, medido:**

| Medida | Resultado |
|---|---|
| Carregamento (arquivo local) | 275 ms até o conteúdo, 284 ms até o 1º desenho |
| Nada animando na tela | 0 quadros/s (os laços dormem de verdade) |
| Aba em segundo plano | 2 quadros/s (para) |
| Todos os efeitos desligados pelo painel | 0 quadros/s |
| Memória JS | 10 MB |
| Rolagem rápida | 17 tarefas longas (~85 ms) |

Investigação das tarefas longas:

| Cenário | Tarefas longas |
|---|---|
| Página estática de controle | 0 |
| Lab com os 14 efeitos desligados | 16 |
| Lab sem o desfoque da barra (`backdrop-filter`) | 3 |

Conclusão: quem pesa é o desfoque de vidro da barra fixa, desenhado sem placa de vídeo, não o kit. No celular de verdade o desfoque vai pra GPU. **Não mexi** (pode estar ótimo no aparelho); se travar no celular do Davi, a troca é um fundo sólido na barra.

**Compatibilidade, pelo código** (sem Safari aqui):

| Requisito | iOS mínimo |
|---|---|
| Kit inteiro e Lab | iOS 15.4 (`svh`, `:focus-visible`, `mask-composite`) |
| Trava de rolagem lateral (`overflow-x: clip`) | iOS 16 |
| Borda que gira (`@property`) | iOS 16.4; antes disso fica parada, sem quebrar |

WebGL2: iOS 15+, e sem ele o fundo reserva em CSS aparece (testado). FPS real não dá pra medir aqui.

## O que ainda não foi feito

- Teste num celular de verdade (FPS, desfoque da barra, toque real). **É o próximo passo, pelo link do Lab.**
- Teste em Safari/WebKit e Firefox (não instalados aqui).
- Curadoria dos 15 componentes que só estão no índice.
- Blocos de "WOWs já usados" pras 5 pastas sem registro, e um índice "efeito → site" consultável por ferramenta.
- Demos ao vivo do site do React Bits (`www` bloqueado), componentes Pro (pagos) e os 201 sons (só contados).
