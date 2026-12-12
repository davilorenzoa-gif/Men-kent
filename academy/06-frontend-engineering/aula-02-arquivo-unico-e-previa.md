# Aula 2 · Arquivo único e prévia

**Em uma frase:** o Davi vê o site no celular por um HTML com tudo dentro, abaixo de ~2 MB, que abre offline e sem pedir nada pra fora.

## As ferramentas
- `python3 gudev/ferramentas/arquivo_unico.py sites/<nome> <saida>.html`
  Fotos viram WebP de até 560 px (qualidade 62); vídeos são recomprimidos em 480 px e entram **uma vez** em `window.MIDIA`. O site original não muda.
- `gudev/ferramentas/previa_embutida.py`: embute também as bibliotecas, com SRI conferido.
- `gudev/ferramentas/embute_google_fonts.py`: fontes dentro.

## Os limites que já machucaram (`gudev/05`)
- **Prévia do app não abre arquivo de 7 MB.** Meta: < 2 MB (o VEREDA 3.0 ficou em 1,97, no limite).
- **Mandar só o `index.html` = fotos quebradas.** As fotos estão em `img/`.
- **Vídeo trocado pela capa parece travado.** Vídeo comprimido entra, não some.
- **Mesma imagem em dois `<img>` entra duas vezes no base64.** Imagem repetida pega o `src` pelo JS; muitas imagens: `window.MIDIA` + `<img data-midia>` com pixel vazio (NØR).
- **Foto montada pelo JS não é embutida** (a ferramenta só troca `src="img/..."` do HTML). Colocar as fotos num `<div hidden id="fotos">` com `loading="lazy"` e o JS pega de lá.
- **`arquivo_unico.py` tira a transparência** (converte pra RGB): recorte precisa de script próprio.

## CSP: nada de `fetch` de data URL
O visualizador do app bloqueia `fetch` de `data:` (CSP `connect-src`). A faca do Fio saiu **toda preta** no celular porque o `EXRLoader.load()` usa `fetch`. Regra:
- Decodificar o base64 na mão e usar `loader.parse(buffer)` (HDRI, glTF, áudio).
- Ambiente reserva (`RoomEnvironment`) já no 1º quadro.
- **Testar toda prévia 3D com** `<meta http-equiv="Content-Security-Policy" content="connect-src 'none'">`.

## Primeira tela sem JS
A prévia de arquivo do app às vezes não roda JS. A primeira tela tem que aparecer **sem JS** (conteúdo visível por padrão, a classe `.js` liga as animações).

## Modos de prévia (`gudev/03`)
- `?embed`: captura estática, sem intro, tudo no estado final.
- Dentro de iframe (proposta): animações ligadas, sem Lenis, sem botão flutuante.

## Onde publicar a prévia
Site com nome e WhatsApp de comércio real **não vira página pública do Claude**: o link pro cliente é sempre o do Netlify. Conceito fictício pode virar artifact (como CURVA, Pingado).
