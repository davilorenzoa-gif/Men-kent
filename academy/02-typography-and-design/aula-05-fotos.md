# Aula 5 · Fotos

**Em uma frase:** foto real do negócio vale mais que qualquer efeito, e foto ruim derruba o melhor design.

## Ordem de preferência (`gudev/03`, "Fotos")
1. **Do próprio cliente**, com permissão (Maps, Instagram, iFood/Saipos)
2. **Produção nova** (especificação no README do site, como a do Renan: retrato 4:5 com luz de janela)
3. **Banco grátis com licença** (Unsplash, Pexels, Wikimedia com crédito) marcada **"foto ilustrativa"**
4. **IA**, marcada "foto ilustrativa"

Nunca: foto de outro restaurante, Google Imagens, Pinterest no ar (só pra montar a prévia, com selo e trocar antes de publicar).

## Regras de nicho
- **Comida:** sempre foto real, de preferência recortada. Comida 3D em código parece "bolacha recheada".
- **Carro:** foto real ou 3D real. Carro desenhado em código foi reprovado (Poente).
- **Saúde:** sem antes/depois.
- Foto do Instagram não segura visual premium: peça a foto certa.

## Foto pequena
- Esticada na tela inteira fica **borrada** (`gudev/05`). Mostre no tamanho dela (círculo, card) ou melhore antes.
- Melhorar: Real-ESRGAN 4x (`gudev/ferramentas/nitidez_ia.py`), como na Oliveira e no Tribunal.
- Cardápio de delivery (~700 px) melhora bem; descrição em letra miúda não se lê: vira "a confirmar".

## Recorte
- `gudev/ferramentas/recortar_fundo.py` (modelo do npm/GitHub; Hugging Face dá 403 daqui).
- `arquivo_unico.py` converte pra RGB e **tira a transparência**: pra recorte no arquivo único, embutir com script próprio (`gudev/00`, vitrine de pinos).

## Tratamento que dá unidade
Fotos de fontes diferentes ficam coerentes com o mesmo tratamento: mesma temperatura, mesmo contraste, às vezes o mesmo passe de cor (Vistal, NØR) ou o mesmo enquadramento. Sem isso, a galeria parece colagem.

## Peso
WebP, no tamanho que aparece (nada de 3000 px num card de 400), `width`/`height` no HTML, `loading="lazy"` fora do topo, < 300 KB quando dá.
