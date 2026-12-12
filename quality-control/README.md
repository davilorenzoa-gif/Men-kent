# Controle de qualidade

O que rodar antes de dizer "pronto". Sempre dizer o que foi e o que **não** foi verificado.

## Checklists
- `gudev/03-PADRAO-DE-SITE.md`: **Checklist dos 19 itens** + "Polimento antes de entregar"
- `gudev/17-PESQUISA-WEB-2026.md` §12: **as 8 perguntas antes de "pronto"**
- `GUDEV_MASTER_KNOWLEDGE.md` §8 (padrão de qualidade) e fase de autocrítica
- `gudev/06-SISTEMA-DE-DESIGN.md`: "Controle de qualidade"

## Roteiro mínimo (Playwright)
1. Larguras 390, 768, 1024 e 1440: sem rolagem lateral, nada cortado
2. Console sem erro; todos os links e botões com ação (WhatsApp abre com a mensagem certa)
3. Celular: 60fps no WOW principal, `prefers-reduced-motion` respeitado
4. Arquivo único < ~2 MB, abre offline
5. Só dados reais: nada de avaliação, número ou depoimento inventado
6. Acessibilidade: axe sem violação séria, contraste, foco visível

## Testes automáticos
- `node gudev/reactbits-knowledge/testes/kit.test.js` (depois de mexer no kit)
- `gudev/ferramentas/testes/`

## Onde os erros ficam
`gudev/05-LICOES-E-BUGS.md`: bug novo vira lição lá.
