# Mesa giratória: cardápio que gira (24/12/2026)
O dedo gira a mesa, o prato chega na frente, e nome, cor e preço trocam. Põe no pedido e manda pelo WhatsApp. JS puro, sem biblioteca. Restaurante, preços e pratos de exemplo ("Meia-Volta", fictício).

- **De onde veio:** reel do @webdesigndorsten (mesa redonda no lugar do cardápio), refeito do zero. A crítica dos comentários entrou no projeto: **botão de pedir sempre na tela** e **"Ver em lista"** pra quem tem pressa.
- **Celular:** https://claude.ai/artifact/2M3gmCkeSoWGpUb3FGrEr5 (privado do Davi; arquivo único de 1 MB por `python3 montar.py`).
- **Trocar:** bloco `TROQUE AQUI` (nome, texto, preço, cor) e `img/<id>.webp`: foto **de cima**, prato redondo, sem fundo, 860×860. Pedir ao cliente: celular em cima do prato, perto da janela, sem flash.
- **Meu prato (24/12/2026):** botão no topo. A pessoa escolhe uma foto de cima, a página **acha o prato sozinha** (procura o círculo na foto, ~0,2 s, sem IA e sem enviar nada), recorta, põe nome, preço e casa, e a mesa gira com o prato dela. **Pra prospecção:** o Davi põe a foto do Instagram do lead, grava a tela e manda. Em site de cliente, `TESTE = false`. Testado em 8 fotos: círculo certo em 5; nas outras 3 (pizza e 2 fotos muito fechadas) fica perto e se ajusta com o dedo. Foto de lado não serve: use o `prato-na-mesa`.
- **Serve pra:** restaurante, pizzaria, hamburgueria, doceria, floricultura (buquê de cima), rodízio. **Não serve** com mais de ~8 itens na roda: usar uma roda por categoria.
- **Testado:** 360, 390, 768, 1024, 1440 e 1920; toque que segura a mesa no meio do giro; toque no vizinho; setas do teclado; menos movimento; contraste mínimo 5,4; nada roda com a mesa parada. Falta ver em celular de verdade.
- **Créditos:** fotos StockSnap (CC0), madeira Poly Haven (CC0), Young Serif e Instrument Sans (OFL).
