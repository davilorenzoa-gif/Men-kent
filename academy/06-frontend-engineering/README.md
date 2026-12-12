# 06 · Engenharia de front

**Ideia central:** entrega em um HTML único (< ~2 MB), liso no celular, sem pedido externo quebrado, sem erro no console, e dizendo o que foi e o que não foi testado.

## Aulas
1. [Um HTML só](aula-01-html-unico.md): por quê, a pasta de um site, "TROQUE AQUI", quando tem build
2. [Arquivo único e prévia](aula-02-arquivo-unico-e-previa.md): as ferramentas, os limites, CSP, primeira tela sem JS
3. [CSS que não quebra no celular](aula-03-css-que-nao-quebra.md): o kit de abertura, sticky, barra do navegador, cliques em 3D
4. [Segurança e bibliotecas](aula-04-seguranca-e-bibliotecas.md): textContent, SRI, `_headers`, licenças
5. [Performance](aula-05-performance.md): Web Vitals, orçamento GuDev, imagens, INP
6. [SEO, acessibilidade e entrega](aula-06-seo-acessibilidade-e-entrega.md): JSON-LD, axe, QA com as ferramentas, a frase final

[Exercícios + gabarito do caso King Lanches](exercicios.md)

## Fonte (as aulas resumem, quem manda são estes)
- `gudev/03-PADRAO-DE-SITE.md`: Técnica, Segurança, Checklist dos 19, Polimento
- `gudev/05-LICOES-E-BUGS.md`: Celular, Fio (CSP), King Lanches, Âncora, AUREON, Fusca Itamar
- `gudev/06-SISTEMA-DE-DESIGN.md`: Controle de qualidade
- `gudev/17-PESQUISA-WEB-2026.md` §8
- `GUDEV_MASTER_KNOWLEDGE.md` §5, §6, §8
- `gudev/ferramentas/` (`arquivo_unico.py`, `previa_embutida.py`, `embute_google_fonts.py`, `testes/`)

Se uma regra mudar nesses arquivos, atualizar a aula junto.
