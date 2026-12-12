# Aula 5 · Performance

**Em uma frase:** o site do comércio abre no 4G de um celular médio; se demora, o cliente volta pro Instagram.

## As metas (`gudev/17` §8)
| Métrica | Meta "bom" | O que é |
|---|---|---|
| LCP | ≤ 2,5 s | maior coisa do topo aparecendo |
| INP | ≤ 200 ms | resposta ao toque |
| CLS | ≤ 0,1 | layout pulando |

## O orçamento da GuDev
- HTML único ≤ 2 MB
- JS de efeito ≤ ~250 KB
- **1 canvas WebGL por página** (no máximo 2)
- O LCP é sempre imagem ou texto, **nunca o canvas**
- 1 momento pesado (o WOW principal) + 2 leves (CSS/GSAP); o pesado só carrega quando chega perto

## Imagens e vídeo
- WebP/AVIF com `srcset`, no tamanho que aparece
- `width`/`height` no HTML (evita CLS)
- `fetchpriority="high"` na imagem do topo, `loading="lazy"` no resto
- Vídeo H.264, `playsinline muted`, com pôster
- < 300 KB por imagem quando dá

## Fontes
Só os pesos usados, `font-display:swap`, `preconnect` ou locais.

## Scripts
`defer`; 3D carregado depois do 1º quadro (`requestIdleCallback`) com pôster no lugar.

## Página longa
`content-visibility:auto` em seções longas (o navegador não desenha o que está longe).

## Resposta ao toque (INP)
O botão muda de estado **no ato** (Doherty, < 0,4 s); a animação vem depois. Nada pesado no handler do clique: agenda pro próximo quadro.

## Medir
DevTools Performance e Lighthouse em modo celular, e **abrir no 4G do celular** antes de mandar. O Chromium do container roda GPU emulada: o FPS medido aqui não vale pro celular (`gudev/05`). Escrever isso como "não verificado".
