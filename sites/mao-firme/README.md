# MÃO FIRME · tatuagem tradicional (conceito)

Estúdio de tatuagem **fictício** em São Paulo, feito em 16/12/2026 pro pedido do Davi: "faz um site maneiro, estilo aqueles de 10 mil, use o Profitize, mas não gaste ele inteiro". **Conceito, nunca case.** O WhatsApp vai pra GuDev (`5511964650141`).

- Prévia num arquivo só: `mao-firme-arquivo-unico.html` (2,29 MB, abre offline). Gerar de novo: `python3 montar.py`.
  - Na prévia as fotos vão reduzidas; o mapa da rosa e a máscara da pele vão sem perda, porque são dados.
- Site: `index.html` + `js/` (GSAP + ScrollTrigger locais, sem Lenis) + `img/` + `fonts/`.

## Os 3 WOWs (+ apoio)
1. **Tinta que revela.** O topo é papel de flash. O mouse pinta tinta preta em metaballs (WebGL2), e dentro da tinta aparece outra camada de texto ("DÓI? UM POUCO." / "SAI? NUNCA.").
   - No celular, o toque faz a tinta escorrer, e uma assinatura de tinta passa sozinha.
   - Os desenhos do flash entram em curvas expo.
2. **Do papel pra pele**, preso à rolagem (scrub que volta), na foto real de um antebraço. Cinco passos:
   - desenho;
   - o decalque roxo cola na pele;
   - a agulha traça o contorno na ordem de um tatuador (mapa de distância por BFS gerado do desenho);
   - a cor entra com a pele irritada em volta;
   - cicatriza.
3. **Prove na pele**:
   - escolhe 1 de 10 desenhos do flash;
   - arrasta pelo braço, pinça pra escalar/girar;
   - vê o tamanho em cm (medido pela largura do antebraço na máscara);
   - vê como fica no **Dia 1** (vermelho e brilho da pomada), no **Dia 7** (descascando) e **cicatrizada**;
   - "Quero essa" abre a gaveta de orçamento já preenchida.
- Apoio:
  - estilos com o desenho seguindo o mouse em mola;
  - parede de flash horizontal que balança com a velocidade;
  - estúdio com fotos que abrem;
  - dúvidas;
  - rodapé "MÃO FIRME" pingando tinta das letras de verdade;
  - gaveta de 4 passos que monta a mensagem pro WhatsApp.

## De onde veio cada coisa
- **Profitize (0 cópia gasta; a semana estava zerada até 16/12 23h21):**
  - **Pente Fino** (já era nosso, abre de graça) deu a ferramenta que segue o mouse em mola no cardápio e a gaveta de agendamento em passos.
  - Prévias grátis de Hook, Shade e Drip deram o ritmo das seções e o tom escuro/papel.
- **MotionSites `abyssal-ink-reveal`** (prompt grátis). Copiados os números, não o código:
  - quadro 1440×900 com `s=max(vw/1440*.9, vh/900)`;
  - tinta em metaballs com rastro somado antes do limiar 0,5;
  - ponto do rastro cresce 0,35 s, fica até 4 s, some em 0,6 s;
  - texto escondido só dentro da tinta;
  - entradas em expo (dama, andorinha em caminho "gelatina").
- **Pesquisa de design do Instagram (16/12):**
  - 2 cores (papel `#ede6d6` + tinta `#141110`) e o vermelho do flash como acento;
  - título gigante ou rótulo mono pequeno, nada médio;
  - ilustração de uma cor só.
- Fontes (as mesmas do 911-edicoes): Archivo (condensada 62%), Instrument Sans, Instrument Serif itálico, JetBrains Mono.

## Créditos e licenças
- **Flash:** 6 folhas de flash antigas (EUA, c. 1900–1940, autor desconhecido) do **Smithsonian American Art Museum**, CC0. Achadas pelo Openverse e baixadas em 3000 px pelo `ids.si.edu`.
  - Os desenhos foram recortados com alfa (dividindo pela cor do papel), e os furos de tachinha foram apagados.
- **Fotos** (antebraço e estúdio): rawpixel, CC0, via Openverse, ampliadas 4x com `gudev/ferramentas/nitidez_ia.py`.
- Nada de Profitize ou MotionSites (prompt, código, imagem) está no repo. Tudo foi recriado do zero.

## Verificado
- 390, 768, 1024 e 1440:
  - sem rolagem lateral;
  - sem erro no console (só avisos de GPU do swiftshader).
- O arquivo único foi testado em 390.
- Interação testada: escolher a andorinha, arrastar, ver 11 cm, Dia 1/7, "Quero essa" → gaveta no passo 2 → link do WhatsApp com ideia, lugar e tamanho.
- A rolagem volta e desfaz o processo.

## Falta
- Ver no celular de verdade (toque, pinça e desempenho do WebGL).
- Se virar cliente, trocar pelas fotos e pelo flash do próprio estúdio, e pelo WhatsApp, endereço, horário e preços reais.
