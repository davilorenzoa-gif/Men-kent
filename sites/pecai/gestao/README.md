# Pasta de gestão pra mãe do Davi (18/12/2026)

Pedido: "acessa esse post (Rush Co, 5 tarefas do delivery que o Claude faz) e faz uma pesquisa de empresa/gestão pra minha mãe, numa pasta compactada".

- `guia.html` → `Guia-de-Gestao.pdf` (15 páginas A4): resumo do post + 29 legendas da @rushcodigital, 6 números do negócio, separar contas/pró-labore/fluxo de caixa, ficha técnica/CMV/preço por canal, cardápio, Google e avaliações, apps de delivery, atacado sem calote, fidelidade, estoque/equipe, 7 comandos de IA, plano de 30 dias, fontes.
- `gerar_planilha.py` → `Planilhas-de-Gestao.xlsx` (fluxo de caixa, ficha técnica, preço por canal, ponto de equilíbrio, atacado a receber; fórmulas conferidas no LibreOffice).
- `Comandos-de-IA.txt`: os 7 comandos do guia.

**O zip e as imagens/vídeos do post ficam fora do repo** (material da Rush Co, repo público). O guia usa `00.jpg` e `06.jpg` (capa e final do post) na mesma pasta na hora de gerar o PDF.
PDF: Playwright `page.pdf` (A4, `preferCSSPageSize`). Números com "exemplo" são inventados; taxas do iFood vêm de blogs (sem tabela oficial).
