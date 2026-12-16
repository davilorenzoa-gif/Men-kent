# Cardápio Péçaí (varejo): redesign

Pedido do Davi em 16/12/2026: cardápio novo da loja (açaí, sorvete, tapioca, lanches, bebidas...), com padrão de franquia, todos os preços e as alterações da planilha. Entregas pedidas: PDF em alta, versão de celular, arquivo editável, relatório das alterações e lista de pendências.

## Status (16/12/2026)
**Parado esperando material.** Não chegaram nesta conversa:
1. A planilha `.xlsx` com as abas **"Alterações 07 12"** e **"Alterações 15 12"** (fonte oficial; a informação mais recente prevalece).
2. O **cardápio original** (PDF ou foto de cada página): é dele que saem a lista de produtos e os preços atuais.
3. **Fotos dos produtos.** O Instagram @curtapecai não abre daqui (instagram.com pede login e a chave da Meta não está ativa nesta sessão).
4. **Logo em vetor** (só temos PNG de 480 px).

Feito enquanto isso: pesquisa de referências e a **prancha de direção de arte** pra aprovar o visual.
- Prancha: `direcao.html` (arquivo único: `direcao-arquivo-unico.html`, 0,42 MB). No celular: https://claude.ai/artifact/GZyaepZnULQqhnKGqhJERn

## Direção (proposta, falta o ok do Davi)
- **Ideia:** o mundo do pote de 1 L (roxo de noite, palmeira, "Sabor o ano inteiro") nas capas e aberturas; páginas de produto em papel claro pra foto e preço aparecerem primeiro. Preço sempre à direita do nome, mesmo tamanho, "R$" pequeno e número grande, centavos sempre, sem linha pontilhada.
- **Cores** (tiradas do logo): noite do açaí `#331232` (é o fundo do logo), polpa `#4A1B52`, magenta `#7E2274`, palmeira `#8DB63F` (só sobre roxo), papel `#FAF6F0`.
- **Letras:** Archivo estreita e pesada (títulos, nomes, preços; mesma família dos vídeos de Black Friday), Manrope (descrições), Yellowtail só no "Sabor o ano inteiro" da capa. Bricolage Grotesque foi testada e trocada: é clichê de página feita por IA. Fontes locais em `fontes/` (OFL/Apache, licenças junto).
- **Componentes** em `cardapio.css` (A4 em mm): cabeçalho de categoria, linha de produto, preço, **escada de tamanhos** (copo que cresce), **"Monte o seu" em 3 passos** (tamanho, complementos inclusos com a quantidade do cardápio, adicionais pagos), destaque com foto.
- **Capa:** logo recortado (`img/logo-recorte.png`, sem o círculo) sobre o mesmo roxo, folhas de palmeira desenhadas em código passando por trás.
- **Ordem proposta:** capa, monte seu açaí, açaís gourmet, açaí por todos os cantos + barca, pra levar (potes e marmitas), sorvetes e milk-shakes, tapiocas, hamburgueria e lanches (com batatas e porções), salgados/doces/sobremesas, bebidas, contracapa (2 lojas, horário, WhatsApp, Instagram). Ajustar pela quantidade real de produtos.

## Fotos reais que já temos
- `img/copo-calda.webp`: copo com calda de chocolate, morango, kiwi e granola (373×576, pequeno: até ~50 mm de largura na impressão). **Não sabemos qual produto do cardápio é.**
- `img/pote-1l.webp`: pote de açaí de 1 L recortado (das fotos do Davi da Black Friday).
- `img/logo.png` e `img/logo-recorte.png`.

## Plano quando o material chegar
1. Ler a planilha inteira (as 2 abas) e o cardápio original; montar `dados/cardapio.json` (categoria → itens com nome, descrição, medidas, preço por tamanho, opções, foto) aplicando cada alteração, a mais recente vale.
2. Conferência item a item (planilha × original × JSON) num relatório `RELATORIO.md`; produto sem preço em lugar nenhum vai pra `PENDENCIAS.md`, nunca com preço inventado.
3. Gerar as páginas A4 do JSON (`cardapio.html`), PDF pelo Playwright (versão pra mandar e versão com 3 mm de sangria pra gráfica), versão de celular (`cardapio-celular.html`, categorias no topo, busca) e o editável (JSON + HTML; dá pra importar o PDF no Canva se o Davi quiser editar lá).
4. QA: comparar com o original, conferir preços, duplicados, ortografia, foto x produto, margens, páginas equilibradas, celular 390 px.

## Perguntas em aberto
- O que é a categoria "Açaí por todos os cantos"?
- O cardápio é pra imprimir (gráfica, tamanho A4?) ou só digital?
- WhatsApp do varejo pra contracapa: o antigo da loja era (11) 96465-0080. Confirmar. Horário das 2 lojas.
- Ferramenta: `montar.py <html> <saida>` junta CSS, fontes e fotos num arquivo só.
