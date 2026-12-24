# Mesa giratória: cardápio que gira (24/12/2026)
O dedo gira a mesa, o prato chega na frente, e nome, cor e preço trocam. Põe no pedido e manda pelo WhatsApp. JS puro, sem biblioteca. Restaurante, preços e pratos de exemplo ("Meia-Volta", fictício).

- **De onde veio:** reel do @webdesigndorsten (mesa redonda no lugar do cardápio), refeito do zero. A crítica dos comentários entrou no projeto: **botão de pedir sempre na tela** e **"Ver em lista"** pra quem tem pressa.
- **Celular:** https://claude.ai/artifact/2M3gmCkeSoWGpUb3FGrEr5 (privado do Davi; arquivo único de 1 MB por `python3 montar.py`).
- **Trocar:** bloco `TROQUE AQUI` (nome, texto, preço, cor) e `img/<id>.webp`: foto **de cima**, prato redondo, sem fundo, 860×860. Pedir ao cliente: celular em cima do prato, perto da janela, sem flash.
- **Serve pra:** restaurante, pizzaria, hamburgueria, doceria, floricultura (buquê de cima), rodízio. **Não serve** com mais de ~8 itens na roda: usar uma roda por categoria.
- **Testado:** 360, 390, 768, 1024, 1440 e 1920; toque que segura a mesa no meio do giro; toque no vizinho; setas do teclado; menos movimento; contraste mínimo 5,4; nada roda com a mesa parada. Falta ver em celular de verdade.
- **Créditos:** fotos StockSnap (CC0), madeira Poly Haven (CC0), Young Serif e Instrument Sans (OFL).
