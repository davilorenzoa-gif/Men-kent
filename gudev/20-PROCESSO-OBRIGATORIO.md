# Processo obrigatório de site (21/12/2026)

Pedido do Davi: "sites com acabamento de estúdio profissional, não aparência de template gerado por IA. Não considere um site finalizado apenas porque o código funciona."

**Vale pra todo site, de cliente, conceito ou reformulação.** São 7 etapas em ordem, e cada uma tem uma **trava**: sem a prova da trava, não passa pra próxima. "Pronto" só depois da etapa 7.

Este arquivo é o **roteiro**. O conteúdo de cada etapa continua nos arquivos de sempre (`03` manda em conflito, régua do `911-edicoes`, `07`, `15`, `16`, `10`, React Bits). Os papéis do `CLAUDE-ULTIMATE/AGENTS/` seguem estas etapas: architect = 1, creative-director = 2 e 3, developer + motion-designer = 4, quality-assurance = 5 a 7.

## 1. Pesquisa de referências profissionais
- **Mínimo:** 5 referências estudadas de verdade, e não só listadas (regra do `07`). Pelo menos 3 de fora do nicho, pelo ofício: composição, tipografia, luz, movimento.
- **Fontes**, nesta ordem:
  - `07` e a biblioteca de 16 fontes;
  - MotionSites (obrigatório, `16`) e Profitize (`15`, só prévia grátis sem ok);
  - Awwwards;
  - **DesignTaste:** `python3 gudev/ferramentas/designtaste_buscar.py sites --nicho <nicho>`. Tem 321 sites com observação, lição e cuidado escritos por curador, e é forte em produto, portfólio e experimental;
  - React Bits e Originkit (efeito).
- **Medir, não só olhar:** rodar `gudev/ferramentas/designtaste_estilo.sh extract-style <url> --out /tmp/ref/<nome>` em pelo menos 2 referências. Sai fonte, escala tipográfica, cores por área, botões, largura de conteúdo e as seções, além das fotos de cada tela e do celular. Ler as fotos (Read) em tamanho de leitura.
- **Trava:** uma tabela com **referência → detalhe observado (com o número medido) → o que isso ensina → onde vai entrar no site**. Sem tabela, não tem direção.

## 2. Direção de arte
- Uma frase que define o site: "Quem chega traz ___, faz ___ e sai podendo ___" (método do DesignTaste). Depois a **ideia central**: o objeto, gesto ou metáfora do negócio que vira o site (o conceito do Tribunal, do drive-in da Drive Burguer, da torra do CURVA).
- **3 WOWs** diferentes entre si e dos já usados (`03` e mapa do `18`), cada um dizendo de qual referência veio.
- Dizer o que **não** vai ter (o que a referência faz e não serve aqui).
- **Trava:** a direção em até 3 linhas (paleta, fontes, 3 WOWs, a origem de cada um), apresentada ao Davi antes de programar, salvo quando ele já mandou decidir sozinho.

## 3. Tipografia, cores, materiais e composição
- **Tipografia:**
  - no máximo 2 famílias, livres e locais (woff2 na pasta);
  - escala com números: título, subtítulo, corpo, rótulo, com tamanho, peso, entrelinha e espaçamento;
  - título gigante ou pequeno, nunca médio (`03`);
  - fontes livres: `designtaste_buscar.py fontes --busca <estilo>`.
- **Cor:**
  - 2 cores de verdade, no máximo, mais neutros;
  - o papel de cada uma escrito: fundo, superfície, tinta, apagado, borda, destaque, botão;
  - contraste AA conferido;
  - paletas prontas: `designtaste_buscar.py cores --busca <cor>`.
- **Materiais:**
  - o que é foto real, o que é 3D (com HDRI do Poly Haven quando tiver metal, vidro, carro ou joia) e o que é textura;
  - de onde vem cada foto, com licença.
- **Composição:**
  - grade e largura de conteúdo em px;
  - margens;
  - ritmo das seções (alta e baixa, cheia e vazia);
  - como cada seção recompõe no celular (não é só empilhar).
- **Trava:** tokens escritos no topo do CSS (`:root`) **antes** da 1ª seção, cada um com o motivo ou a referência na linha de comentário.

## 4. Desenvolvimento
- Seguir o `03` (HTML único, liso no celular, só dados reais), a régua do `911-edicoes` e o padrão de motion de estúdio: continuidade, sem ghosting, scrub que volta.
- Construir **primeiro a peça mais difícil** (o WOW principal) como estudo isolado. Só depois montar a página em volta dela.
- Skills que entram: `frontend-design`, `design-taste-frontend` (2.5.0), `design-taste` (DesignTaste), `motion-gudev` + GSAP, `threejs-*` e `shader-dev` quando tiver 3D, e `impeccable` pra critique, audit e polish.
- **Trava:** a página inteira montada, sem placeholder nem botão sem ação, com o console limpo.

## 5. Inspeção visual com screenshots
- Rodar `node gudev/ferramentas/inspecao_visual.js sites/<nome>`, que gera:
  - fotos de cada tela em 390, 768, 1024 e 1440;
  - folha de contato por largura;
  - relatório de erro, estouro, toque pequeno, texto miúdo e alt;
  - 1º quadro com "reduzir movimento".
- **Abrir as folhas (Read) e criticar tela por tela, como diretor de arte.** Pra cada tela, anotar:
  1. hierarquia (o olho vai pra onde deve?);
  2. alinhamento e respiro (borda igual, nada encostado);
  3. faixa vazia ou tela sem conteúdo;
  4. texto cortado, sobreposto ou miúdo;
  5. foto mole, pixelada ou mal recortada;
  6. "cara de IA" (filtro do `03`);
  7. se o WOW aparece na foto parada.
- Efeito preso à rolagem: fotos no meio da animação (25%, 50%, 75%), e não só nas bordas. Pra interação (arrastar, segurar), usar o Playwright MCP (`browser_*`) ou o `agent-browser`. Pra ver a foto em tela, chamar `browser_take_screenshot` **sem** `filename`: assim ela volta pra conversa e também fica salva em `/tmp/playwright-mcp/`.
- Caçar defeito com o verificador da Taste Skill: `gudev/ferramentas/taste_consistencia.sh sites/<nome>/index.html "<o que vende>" "<ação principal>"`. Cada FAIL é lido e julgado; muitos são efeito de propósito.
- Comparar com as referências da etapa 1 na mesma largura. Se rodar `extract-style --compare ref/style.json build/style.json`, sai a diferença de escala e de cor.
- Segunda opinião (quando tiver crédito na OpenAI): `consultar_gpt --modo design` com as folhas. A resposta é analisada antes de aplicar.
- **Trava:** a lista de defeitos, com tela e largura de cada um, separando "quebra" de "acabamento".

## 6. Correção de defeitos
- Corrigir da lista, do maior pro menor (o que quebra primeiro, depois o acabamento).
- Depois de cada lote, **rodar a etapa 5 de novo** e comparar antes/depois na mesma tela. Correção que piora volta.
- Pra bug que resiste, usar a skill `systematic-debugging`: achar a causa antes de mexer.
- **Trava:** a lista zerada, ou cada item que ficou justificado ("é efeito", "depende de foto do cliente").

## 7. Auditoria final de desktop e mobile
- `inspecao_visual.js` limpo nas 4 larguras: sem erro, sem estouro, sem falha de arquivo.
- Lighthouse celular e computador (`gudev/ferramentas/lighthouse.sh`). Em site 3D, a nota serve pra comparar antes/depois.
- QA do `06`:
  - todo link e botão testado;
  - WhatsApp com a mensagem certa;
  - foco no teclado;
  - reduzir movimento;
  - `?embed`;
  - checklist de 19 itens.
- As 8 perguntas do padrão de qualidade (`17`) e o "site de 10 mil" (`03`).
- Arquivo único (`arquivo_unico.py`) abrindo e testado do jeito que o Davi vai abrir.
- **Trava (skill `verification-before-completion`):** no fim, dizer **o que foi verificado, com que ferramenta e em que largura, e o que não foi**, por exemplo "não vi num celular de verdade" ou "não ouvi o som". Nunca "pronto" sem isso.

## Ferramentas instaladas pra este processo (21/12/2026)
| Ferramenta | O que faz | Estado |
|---|---|---|
| `design-taste` (skill do DesignTaste, MIT, commit `8938908`) | Método: referências → medir → recriar a técnica → glance check | Instalada em `.claude/skills/` |
| `designtaste_buscar.py` | Catálogo DesignTaste sem conta: 321 sites, 283 fontes, 129 paletas, lido ao vivo | Testado |
| `designtaste_estilo.sh` | `extract-style` deles com o Chromium e o proxy daqui (+ correção do bug de quebra de linha) | Testado em site local e externo |
| MCP do DesignTaste (`designtaste.wtf/api/mcp/`) | O mesmo catálogo + moodboard compartilhável | **Não ligado:** pede token (login com GitHub em designtaste.wtf/mcp). O catálogo sem conta cobre a busca |
| Playwright MCP (`@playwright/mcp@0.0.88`, no `.mcp.json`) | Navegador controlado por ferramenta: navegar, clicar, arrastar, redimensionar, foto que volta pra conversa, console, rede | Testado: 25 ferramentas, foto em 390 e 1440 |
| `inspecao_visual.js` | Etapas 5 e 7: telas em 4 larguras, folha de contato, relatório | Testado (King Lanches, 35 s) |
| `taste_consistencia.sh` | Verificador da Taste Skill 2.5.0 (texto cortado, sobreposição, revelação, dobra) | Testado (King Lanches, 2,5 min) |
| `design-taste-frontend` (Taste Skill) | Já estava instalada (2.5.0). A 2.6.0 (17/12) foi avaliada e **não entrou** (ver `.claude/skills/README.md`) | Mantida |
| `threejs-*` (13) | Já estavam instaladas, e o repositório oficial não mudou desde então (`0e18186`) | Em dia |
