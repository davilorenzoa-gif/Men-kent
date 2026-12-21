# CLAUDE-ULTIMATE: painel de controle (15/12/2026)

Esta pasta é um **mapa**, não uma segunda base. Ela organiza o que já existe em `gudev/`, `.claude/skills/`, `sites/` e no `GUDEV_MASTER_KNOWLEDGE.md` em 6 gavetas. **Nada aqui substitui a fonte da verdade:** conteúdo novo continua indo pro arquivo certo de `gudev/`; aqui só entra o ponteiro.

O `CLAUDE.md` da raiz manda. Em conflito, vale a ordem: `CLAUDE.md` raiz → `gudev/03-PADRAO-DE-SITE.md` → resto.

| Gaveta | Pra quê | Quando abrir |
|---|---|---|
| [MEMORY/](MEMORY/) | Lições, histórico, padrão de design, decisões técnicas | Antes de começar qualquer coisa |
| [SKILLS/](SKILLS/) | 6 "superpoderes", cada um = skills instaladas + arquivos `gudev/` + ferramentas | Ao escolher como fazer |
| [AGENTS/](AGENTS/) | 5 papéis (chapéus) que o Claude veste em ordem num projeto | Durante o projeto |
| [BENCHMARKS/](BENCHMARKS/) | Régua de qualidade e números de performance | Antes de dizer "pronto" |
| [PROJECTS/](PROJECTS/) | Índice dos projetos reais + modelo de pasta de cliente | Ao abrir/retomar um cliente |

## Fluxo de um site novo (resumo)
**Desde 21/12/2026 o roteiro é o `gudev/20-PROCESSO-OBRIGATORIO.md` (7 etapas com trava).** Os papéis abaixo vestem essas etapas: architect = 1, creative-director = 2-3, developer + motion-designer = 4, quality-assurance = 5-7.
1. `MEMORY/` (o que já deu errado, o que já foi usado)
2. `AGENTS/architect.md` → `creative-director.md` → `developer.md` → `motion-designer.md` → `quality-assurance.md`
3. `BENCHMARKS/` passou? Só então "pronto".
4. Lição nova → `gudev/05-LICOES-E-BUGS.md`; projeto novo → `gudev/04-HISTORICO-CLIENTES.md` + `PROJECTS/README.md`.
