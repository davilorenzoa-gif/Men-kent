# 21 · Avaliador Codex pelo GitHub (24/12/2026)

Pedido do Davi: o ChatGPT avaliando vídeos, sites, imagens e rolagens, sem copiar e colar. O Plus dele inclui o **Codex**; servidor MCP próprio no ChatGPT só está documentado pra Business e Enterprise/Edu.

**Estado (24/12/2026):**
- ✅ **Pelo app do ChatGPT (Codex → Cloud) funciona:** abriu o repo, leu o `AGENTS.md`, viu as 7 folhas do "5 Mundos" e devolveu crítica boa (8,1/10). O Davi cola o pedido lá e traz a resposta.
- ⏳ **Pelo comentário `@codex` no PR:** dois pedidos no PR 323 ainda sem resposta. Conferir se o repo está ligado em chatgpt.com/codex/settings e se comentário escrito pelo Claude é aceito.

## Ligar (uma vez, o Davi)
Em chatgpt.com/codex, conectar o GitHub e liberar **só o `Men-kent`**. O `Pecai-gestao` fica fora (dado financeiro). Não comprar créditos extras.

## Usar
1. `node gudev/ferramentas/avaliar_projeto.js <sites/nome | URL | video.mp4 | imagens> --nome <nome> --contexto "objetivo e público"`
   - vídeo: 8 quadros do gancho + 1 por segundo;
   - site: telas no celular e no computador, medidas e 12 paradas da maior seção presa na rolagem;
   - imagem: até 1600 px.
2. Conferir as folhas (Read). O repo é público: nada de cliente sem autorização, nem dado pessoal.
3. Commit, push, PR e comentário no PR: `@codex Avalie avaliacoes/<nome>/ seguindo o AGENTS.md. Só avaliar, não altere arquivos.` (`@codex review` é só revisão de código.)
4. Acompanhar o PR com `subscribe_pr_activity`.
5. A crítica é opinião: o Claude confere cada ponto na folha, diz ao Davi o que aceita e o que recusa, e só depois mexe. Quem manda é o `03` e o Davi.
6. Antes do merge, apagar `avaliacoes/<nome>/` e guardar o que foi aprendido no `05`.

Regras do avaliador: `AGENTS.md` (raiz). Alternativa na hora: `consultar_gpt` com imagens (`13`), que precisa de crédito na API.
