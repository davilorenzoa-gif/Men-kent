# Comal · taqueria (conceito GuDev, 09/12/2026)

Marca fictícia. **Conceito, nunca case.** Pedido do Davi: "faz um site pra mostrar alguma habilidade que você aprendeu", no dia em que o Profitize passou a funcionar.

## De onde veio
- Estrutura e ritmo do template **Shari** do Profitize (grátis, restaurante japonês), **recriado do zero** pra outra cozinha. O prompt e o .zip do Profitize **não estão no repo** (licença: não publicar o prompt). Curadoria e regras: `gudev/15-REFERENCIA-PROFITIZE.md`.
- O que é nosso: a taqueria, o desenho da abertura (taco em 4 passos), o papel picado no lugar das pétalas, as pimentas arrastáveis, o panorama de pimentas e o **Pimentômetro** (WOW novo, no lugar do mural de depoimentos, que exigiria depoimento real).

## Seções (cada uma com um gesto)
1. **Abertura:** o taco se monta (tortilha sobe, carne cai quicando, cebola e coentro estalam, limão desce), legendas do preparo, a tela sobe com borda em onda.
2. **Hero:** "COMAL" de borda a borda com sombra dura, tacos recortados caindo sobre a metade de baixo das letras, nachos e 2 pimentas **arrastáveis que freiam ao soltar**, papel picado caindo em 3 camadas, selo girando, parallax.
3. **Faixas cruzadas** correndo em sentidos opostos com miniaturas.
4. **O dia em horários** (seção presa): 09h, 12h, 16h e 23h; **um gesto da roda = uma hora**, fundo troca de cor, fotos giram desfocando; subir é livre; no toque encaixa.
5. **Panorama** de pimentas correndo de lado, etiquetas das salsas estalando, "¡Provecho!".
6. **Cardápio** em cards que atravessam o "TACOS" balançando com a velocidade.
7. **Pimentômetro:** arrasta a pimenta (ou teclado, ou os 5 botões) de Suave a ¡Diablo!; o fundo esquenta, a palavra treme no Diablo, saem fagulhas, a salsa indicada aparece e **vai pra comanda**.
8. **Fecho:** churros entrando, **comanda que imprime** com a salsa escolhida, "Quero um site assim" (WhatsApp da GuDev), "COMAL" subindo pelo pé.

## Arquivos
- `index.html`: o site (GSAP, ScrollTrigger e Lenis por CDN com SRI). Cores no bloco "TROQUE AQUI".
- `comal-arquivo-unico.html`: prévia offline (1,7 MB), gerada com `python3 gudev/ferramentas/previa_embutida.py sites/comal sites/comal/comal-arquivo-unico.html`.
- `ferramentas/preparar_fotos.py`: IDs das fotos do Unsplash, recortes (ISNet) e tamanhos.
- `?pronto` na URL pula a abertura.

## Créditos
Fotos: Unsplash (licença Unsplash). Fontes: Bowlby One e Archivo (OFL, via Fontsource). GSAP (licença padrão, grátis), Lenis (MIT).

## QA (09/12/2026, Playwright)
- 1440 e 390: sem rolagem lateral, console limpo, todas as seções conferidas por print.
- Roda: quem chega rápido para no 09h; cada gesto anda uma hora; depois do 23h solta; subir é livre.
- Arrastar recorte, Pimentômetro (mouse até o Diablo, teclado voltando), comanda atualizando, link da nav passando pelo dia sem travar.
- Reduzir movimento: abre parado e completo. Offline com a prévia: nenhum pedido pra fora.
- **Não testado:** celular de verdade (toque, encaixe das horas), Safari.
