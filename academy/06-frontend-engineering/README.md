# 06 · Engenharia de front

**Ideia central:** entrega em um HTML único (< ~2 MB), liso no celular, sem pedido externo quebrado, sem erro no console.

## Ler
- `gudev/03-PADRAO-DE-SITE.md`: "Técnica (obrigatório)", "Segurança"
- `GUDEV_MASTER_KNOWLEDGE.md` §5 e §6 (tecnologias e componentes reutilizáveis)
- `gudev/17-PESQUISA-WEB-2026.md` §8 (performance e qualidade)
- `gudev/reactbits-knowledge/performance/`

## Ferramentas (`gudev/ferramentas/`)
- `arquivo_unico.py`: gera a prévia num arquivo só (entrega pro Davi)
- `previa_embutida.py`: prévia com bibliotecas embutidas e SRI conferido
- `embute_google_fonts.py`, `recortar_fundo.py`, `nitidez_ia.py` (Real-ESRGAN)
- `originkit_sugerir.py`, `reactbits_analisar.py`: escolher efeito por nicho

## Lições
- `gudev/05-LICOES-E-BUGS.md`: "Ambiente do Claude", "Prévia embutida não achou a biblioteca", "faca preta = fetch de data URL bloqueado (CSP)", lições do Renan (`overflow-x:clip`, `minmax(0,1fr)`)

## Exercício
Pegue um site da pasta `sites/`, gere o arquivo único e passe no QA de `quality-control/`.
