# Cardápio Péçaí (varejo): impresso de loja

Pedido do Davi em 16/12/2026: redesign profissional do cardápio da loja, com padrão de franquia, todos os preços e as alterações da planilha. **É cardápio físico** (fica no balcão, A4 retrato), não site.

## Status (16/12/2026)
**Versão 2 pronta pra revisão** (capa com a foto da loja, foto de cada complemento, passo a passo do açaí, da barca e do sorvete, unidades nomeadas: Loja física Av. Jurema, 436 · Delivery Rua Campo Maior, 357; o que mudou no topo do `RELATORIO.md`). São 15 páginas A4, e as 47 alterações da planilha de 09/12 estão aplicadas. A conferência automática e a conferência à mão contra as páginas originais não acharam problema.
**Falta antes de imprimir:** confirmar os itens 1 a 5 do `PENDENCIAS.md` (preço da hamburgueria, abas da planilha que não vieram e 3 itens mantidos) e pedir prova de cor na gráfica.

## Arquivos
| Arquivo | Para que serve |
|---|---|
| `cardapio-pecai-A4.pdf` | PDF pra ver e mandar (A4, 15 páginas, ~17 MB) |
| `cardapio-pecai-A4-sangria-3mm.pdf` | **PDF da gráfica**: 216 × 303 mm, 3 mm de sangria, sem marca de corte |
| `cardapio-previa-arquivo-unico.html` | Prévia leve (2,1 MB) pra abrir no celular, com as páginas encaixadas na largura |
| `dados/cardapio.json` | **O editável**: todos os produtos, preços, descrições e fotos |
| `cardapio.html` + `impresso.css` | O que desenha as páginas a partir do JSON |
| `RELATORIO.md` | Cada pedido da planilha e como ficou, as padronizações e como foi conferido |
| `PENDENCIAS.md` | O que falta confirmar (preço, foto, texto, gráfica) |
| `img/fotos/` | Fotos reais da Péçaí recortadas das páginas atuais (`g-` gourmet, `s-` supremo, `t-` taças, `x-` avulsos, `fruta-`, `cantos-`) |
| `img/fotos/f-*.jpg` | v2: fotos da sessão profissional "ALTA Yago" e das pastas FOTOS/Novos do Drive (copos, tigela, barca, shakes, salgados, banana split) |
| `img/comp/c-<nome>.jpg` | v2: foto redonda de cada complemento (o nome do arquivo vem do nome no JSON, sem acento; trocar a foto = trocar o arquivo) |
| `img/logo-capa.webp` | Logo em alta, recortado da capa atual |
| `direcao.html` | Prancha de direção de arte da 1ª etapa (histórico). Os componentes antigos estão em `cardapio.css`, que não é mais usado |

## Como mudar um preço ou um produto
1. Editar `dados/cardapio.json`. Preço vai em texto com vírgula (`"19,99"`). `null` = a confirmar: aparece tracejado no cardápio. Foto = nome do arquivo em `img/fotos/` sem extensão.
2. `node gerar-pdf.js`: gera os 2 PDFs. Cada página se ajusta sozinha pra caber na folha.
3. `python3 montar-previa.py`: gera a prévia de celular.
4. `node conferir.js`: confere preços, remoções da planilha, ordem alfabética, letra mínima e página estourando. Tem que terminar com "Nenhum problema encontrado."

Ver no navegador: `python3 -m http.server 8765` nesta pasta e abrir `http://127.0.0.1:8765/cardapio.html`. Pela URL `?sangria`, mostra a versão com sangria. Precisa de servidor, porque o JSON não abre por `file://`.

Editar sem código: dá pra importar o PDF no Canva (cada página vira editável), mas aí a fonte da verdade deixa de ser o JSON. Preferir mudar o JSON.

## Direção de arte
- **Base:** o modelo que o cliente mandou pra página dos cantos (creme, roxo, pílula verde de preço, cartão arredondado), aplicado no cardápio inteiro.
- **Cores do logo:** noite do açaí `#331232`, polpa `#4A1B52`, magenta `#7E2274`, palmeira `#8DB63F`, verde do preço `#3B7520`, papel `#FBF6EF`.
- **Letras locais (`fontes/`):** Archivo condensada e pesada nos títulos e preços, Manrope nos textos, Yellowtail só na chamada manuscrita de cada página.
- **Peças fixas:** chamada manuscrita + título + onda verde; logo em selo redondo no canto; rodapé roxo em onda ("Faça seu pedido no caixa · @curtapecai · página"); folhas de palmeira desenhadas em código.
- **Só fotos reais** dos produtos da Péçaí. Nada de foto de banco ou de IA no lugar de produto.

## Lições (registradas em `gudev/05`)
- **Recorte das fotos:** as páginas atuais são imagens achatadas de 300 dpi. O recorte saiu do modelo ISNet (rembg) depois de pintar por cima a pílula roxa do preço. Nas taças, que estavam em roxo chapado, chave de cor + preenchimento conectado, porque o ISNet comia o prato.
- **Nome de arquivo engana:** `Pecai_Cardapio_A4_Logo_Original.png` era o modelo da página dos cantos, não o logo. Abrir todo arquivo antes de assumir.
- **PDF pelo Chrome:** sai em RGB, e as fontes variáveis entram como Type 3. Avisar a gráfica e pedir prova.
