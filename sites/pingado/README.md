# Pingado · landing page de cafeteria (conceito)

Feito em 11/12/2026 a partir do vídeo do @devppe ("Como vender sites para cafeterias": landing "BODRIN" + prompt mestre). O prompt veio com `[Nome/Nicho da Empresa]` em branco, então a marca é **fictícia**. **Conceito, nunca case.**

- No celular: https://claude.ai/artifact/EKqYp9NzBmKL1vqAohF3P4
- Prévia offline: `pingado-arquivo-unico.html` (~1,55 MB). Gerar de novo: `python3 sites/pingado/montar.py`.
- Versão antiga (vídeo num card + copo 3D em código, reprovada): `pingado-v1-arquivo-unico.html`.
- Tudo que muda de cliente pra cliente está no bloco `DADOS · TROQUE AQUI` do `index.html`.

## v2 (mesmo dia): a rolagem derrama o café
O Davi reprovou o v1 duas vezes ("o líquido tá muito podre" e depois "não gostei de verdade"): ele queria **o copo preso na tela e o café caindo conforme a página desce**, como objeto 3D, estilo Apple.

1. **História presa na tela** (`section.historia`, 760vh; 680vh no celular): 96 quadros tirados do vídeo dele do Google Flow (`seq/f000–f095.webp`, 432×768, WebP q48, 799 KB) desenhados num canvas fixo. A rolagem escolhe o quadro, com lerp .16 e mistura entre 2 quadros vizinhos (sem degrau). Fundo sem emenda: as colunas da borda de cada quadro esticadas num canvas 64×64 com blur 26px; o quadro nítido some nas laterais (`destination-in`, 20%) e, no celular, embaixo.
2. **5 capítulos** em cima da sequência (o grão, a extração, o seu jeito, o pedido, o seu), trilha de bolinhas, tempo do vídeo e "Role pra derramar". Volta tudo ao subir.
3. **Fotos do Davi** no site: `img/pingado-vapor.webp` (copo com vapor) no cardápio e no **"Seu nome no copo"** (o nome aparece escrito à mão no copo da foto e vai no pedido), `img/pingado-respingo.webp` no cardápio e no CTA final. A 3ª foto é quase igual à do respingo e ficou de fora. Os outros 2 cards usam quadros da sequência.
4. Mantidos: quiz "Qual é o seu café?" (camadas no copo em corte), comanda que manda o pedido pro WhatsApp, leque de avaliações (Card Fan, Profitize grátis), rodapé em retícula (Halftone Footer, Profitize grátis), RotatingText e CircularText (React Bits reescritos).
5. Paleta nova tirada do vídeo (bege `#ece3d6`, chocolate `#2a1b13`, kraft `#c6a47c`, caramelo `#a9592a`) e Newsreader (igual ao logo do copo) + Manrope + Caveat. Three.js saiu.

Os 2 TikToks de referência (@kmeel, @hupresso) **não entram no site** (são de terceiros, com marca d'água).

## Trocar quadros ou fotos
- Outro vídeo: extrair 96 quadros iguais (ffmpeg) em 432×768, WebP q45–50, como `seq/fNNN.webp`, e manter o total do arquivo único abaixo de ~2 MB.
- Fotos: substituir os arquivos de `img/` (mesmo nome) ou mudar `DADOS.imagens`.

## Exemplo / falta confirmar (cliente real)
- **WhatsApp é o da GuDev** (`5511964650141`): trocar pelo da cafeteria.
- Nome, logo e cores da marca; cardápio e **preços** (todos "exemplo").
- **Avaliações** são ilustrativas (marcadas "exemplo"): trocar pelas reais do Google, com autorização; se ficar vazio, a seção some.
- Endereço, horário, leite vegetal e Pix na retirada.

## Verificado (Playwright, Chromium)
1440/768/390 sem erro no console e sem rolagem lateral; capítulos em cada ponto da rolagem, nome no copo, quiz, comanda, CTA final. O botão verde flutuante só aparece depois da história (no celular ele tampava "Fazer o teste"). **Não verificado:** celular de verdade (fluidez da rolagem e decodificação dos quadros em aparelho fraco).
