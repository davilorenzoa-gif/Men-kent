# 21 · Avaliador Codex pelo GitHub (24/12/2026)

Pedido do Davi: o ChatGPT avaliando vídeos, sites, imagens e rolagens, sem copiar e colar. O Plus dele inclui o **Codex**; servidor MCP próprio no ChatGPT só está documentado pra Business e Enterprise/Edu.

**Estado (24/12/2026):**
- ✅ **Pelo app do ChatGPT (Codex → Cloud) funciona:** abriu o repo, leu o `AGENTS.md`, viu as 7 folhas do "5 Mundos" e devolveu crítica boa (8,1/10). O Davi cola o pedido lá e traz a resposta.
- ❌ **`@codex <pedido livre>` no PR não funciona:** o robô respondeu "Starting coding tasks from PR comments is currently unavailable". O GitHub está ligado e ele aceita comentário escrito pelo Claude.
- ✅ **`@codex review` funciona e abre as imagens** (~5 min, sem o Davi no meio): citou a folha e a tela certas da Respiga. **Limite:** traz só achado grave, sem nota. No teste veio 1 comentário, sobre a Respiga, e nada sobre o "5 Mundos", que estava no mesmo PR. Então: **um projeto por PR**, e avaliação completa com nota continua pelo app.
- **Folha de site com abertura animada:** a 1ª tela sai no meio da abertura e o topo de verdade pode não aparecer (foi o caso da Respiga). Dizer isso no `--contexto` ou juntar um print do topo.

## Ligar (uma vez, o Davi)
Em chatgpt.com/codex, conectar o GitHub e liberar **só o `Men-kent`**. O `Pecai-gestao` fica fora (dado financeiro). Não comprar créditos extras.

## Usar
1. `node gudev/ferramentas/avaliar_projeto.js <sites/nome | URL | video.mp4 | imagens> --nome <nome> --contexto "objetivo e público"`
   - vídeo: 8 quadros do gancho + 1 por segundo;
   - site: telas no celular e no computador, medidas e 12 paradas da maior seção presa na rolagem;
   - imagem: até 1600 px.
2. Conferir as folhas (Read). O repo é público: nada de cliente sem autorização, nem dado pessoal.
3. Commit, push, PR e comentário `@codex review`. Pra nota e crítica completa, o Davi cola o pedido no app do ChatGPT (Codex → Cloud) e traz a resposta.
4. Acompanhar o PR com `subscribe_pr_activity`.
5. A crítica é opinião: o Claude confere cada ponto na folha, diz ao Davi o que aceita e o que recusa, e só depois mexe. Quem manda é o `03` e o Davi.
6. Antes do merge, apagar `avaliacoes/<nome>/` e guardar o que foi aprendido no `05`.

Regras do avaliador: `AGENTS.md` (raiz). Alternativa na hora: `consultar_gpt` com imagens (`13`), que precisa de crédito na API.

## Codex como arquiteto (24/12/2026)
**Teste "Varal"** (lavanderia fictícia, PR 324, feito inteiro pelo Codex; ele se disse "baseado em GPT-6", modelo exato não confirmado): nota 7,5 do Claude. Forte em primeira tela clara, mascote renderizado no Blender, pedido e técnica limpa (412 KB). Fraco em movimento: 1 cena presa à rolagem, objeto-herói some depois do topo. Parte da culpa foi do pedido, que só citava "3 WOWs".

**Divisão:** Codex faz a estrutura (conceito, cenas, textos, pedido, rascunho) → o Claude critica e corrige a estrutura **antes** de construir → Davi aprova → Claude faz arte, 3D, movimento e QA → Codex avalia o resultado. Regras no `AGENTS.md`, "Modo arquiteto". Cada erro repetido dele vira uma linha lá.

**Pedido pro Davi colar no app (Codex → Cloud, repo Men-kent):**
> ESTRUTURA: site para [nome], [ramo] em [cidade]. Quem compra: [público]. O que a pessoa tem que fazer no site: [pedir, agendar, orçar]. Dados reais: [fotos, cardápio, horário, Instagram]. Siga o "Modo arquiteto" do AGENTS.md e abra um PR com o título "Estrutura: [nome]".

O repo é público: nada de telefone pessoal, dado de cliente sem autorização ou finanças no pedido.

**Primeira volta completa (24/12/2026):** estrutura do Codex (Varal 2, PR 326) → site do Claude (`sites/varal-claude/`, https://claude.ai/artifact/Y4UGpSekYPbCgvMjbuw4h7). A estrutura serviu de verdade: conceito, ordem das cenas e pedido foram aproveitados; o Claude trocou uma cena e refez arte, 3D e transições.

## Codex como construtor (24/12/2026)
O Davi achou os sites do Codex fracos e quer que ele evolua. Pedidos "TREINO: n" e "SITE: ..." seguem o [tutorial](24-TUTORIAL-CODEX.md), com imagens pelo [guia 25](25-IMAGENS-COM-GPT.md). O modo arquiteto continua valendo pra site de cliente até ele passar do treino 5.
