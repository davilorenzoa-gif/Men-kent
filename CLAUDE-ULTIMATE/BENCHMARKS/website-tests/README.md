# Website tests

## Régua (tudo tem que ser "sim")
1. As **8 perguntas** do `gudev/17-PESQUISA-WEB-2026.md` §12
2. **Checklist dos 19 itens** do `gudev/03-PADRAO-DE-SITE.md`
3. Nível igual ou acima do `sites/911-edicoes/` (régua mínima)

## Testes automáticos (`gudev/ferramentas/testes/`, ver `LEIA.md` lá)
| Script | Checa |
|---|---|
| `larguras.js` | 390/768/1024/1440 sem rolagem lateral |
| `links.js` | links e WhatsApp |
| `texto.js` | texto cortado/sobreposto |
| `interacao.js` | botões e gestos respondem |
| `servidor.js` | servidor local pros testes |

Mais: `node gudev/reactbits-knowledge/testes/kit.test.js` (depois de mexer no kit), axe sem violação séria.
