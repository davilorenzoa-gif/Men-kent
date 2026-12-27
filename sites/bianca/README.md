# A máquina da Bianca (presente, não é cliente)

Site-presente que o Davi pediu pra uma amiga (27/12/2026). Mesmo cuidado do site da Ana: **tom de amizade, sem nada romântico**. Não é case nem demo; não usar em post sem ela autorizar.

- `bianca-arquivo-unico.html`: tudo dentro (1,16 MB), abre offline. `index.html` + `js/`, `modelos/`, `fonts/`: versão em pasta.
- **Mandar como link, não como arquivo:** a prévia de HTML do WhatsApp no iPhone não roda script.

## O que tem
1. **BIANCA em 3D** cai na tela; cada letra dá pra puxar e soltar (volta com mola). Na rolagem, cada letra é fechada numa cápsula e cai dentro da máquina (vai e volta).
2. **Máquina de cápsulas:** a manivela gira com o dedo (ou botão / Enter), as cápsulas têm física, a cápsula cai, abre, a cor toma a tela e sai o boneco, que gira no arrasto. 8 no total; o troféu sai por último. "Soltar tudo" é o atalho.
3. **Mergulho** por dentro do globo, entre as cápsulas, até a estante.
4. **A banda:** cada boneco toca um instrumento (som sintetizado, 104 bpm) e dança na batida. Toque liga e desliga cada um.

O que ela já tirou fica salvo no aparelho dela.

## Pra editar
Textos, cores e nomes em `src/textos.js`. São genéricos de propósito: trocar por piada interna de vocês melhora muito. Depois: `NODE_PATH=<pasta com three@0.188 e esbuild>/node_modules node build.mjs && python3 montar.py`.
Bonecos: `blender/bonecos.py` (100% em código) → `blender/converter.mjs`. Letras: `blender/letras.py` (Bagel Fat One, OFL).

## Verificado (Chromium daqui, sem placa de vídeo)
Fotos em 390, 768, 900, 1100 e 1440; giro da manivela com o mouse, as 8 cápsulas seguidas, puxar letra, tocar e pausar a banda, recarregar, teclado, movimento reduzido, sem JavaScript, offline, console limpo.
**Não verificado:** celular de verdade (fluidez) e o som ouvido.

## Tom (27/12/2026, ajuste do Davi: "pode ser mais fofo, fala que ela é uma boa amiga")
Cada papel diz uma coisa boa dela **como amiga** e o fim agradece ("Valeu por ser uma amiga tão boa."). Continua sem elogio de aparência, coração ou convite. Os textos ficam em `src/textos.js` (a lista sem JavaScript, no `index.html`, repete os mesmos).
