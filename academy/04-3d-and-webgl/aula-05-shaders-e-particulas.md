# Aula 5 · Shaders e partículas

**Em uma frase:** quando o efeito é a superfície inteira (fluido, vidro, cromo, rua desfocada), um plano com fragment shader faz mais com menos que uma cena 3D.

## Quando WebGL puro em vez de Three.js
- Efeito de tela inteira num plano só
- Prévia que precisa ser leve
- Controle total (Névoa, Dioptria, NØR, Tinta inflada, AUREON carro em WebGL2 puro com decodificador de 15 KB)
Skill: `shader-dev` (GLSL/WebGL2: ray marching, SDF, fluido, partículas, pós-processo).

## O repertório pronto (`gudev/efeitos/`, cada um com "TROQUE AQUI")
| Efeito | Técnica | Nicho |
|---|---|---|
| `fumaca-fluido-gpu.html` | Navier-Stokes (advecção, vorticidade, pressão Jacobi); cor por absorção `fundo·exp(−tinta)` | perfume, café, bar (fundo claro) |
| `vidro-fosco-refracao.html` | 9 padrões de vidro, parallax no dedo | vidraçaria, bar, vitrine na chuva |
| `frasco-vidro-3d.html` | ray tracing analítico de vidro e líquido (Fresnel, refração, absorção) | perfume, garrafa, joia |
| `tinta-inflada.html` | campo de distância do texto (TinySDF) + balão metalizado | gancho de prospecção |
| `ferrofluido-ima.html` | fluido magnético | lead com nome forte |
| `onda-de-fluxo-particulas.html`, `tunel-particulas.html` | partículas em Three.js, câmera na rolagem | tecnologia, abertura |
| `orbe-cosmico.html`, `icone-de-vidro.html`, `tecla-de-vidro.html` | Originkit recriado do zero | detalhe premium |

## Receitas que funcionaram (`gudev/03`)
- **Cromo:** fbm com domain warp, normal por diferença finita, reflexo em **faixas largas** (`sin(r.y*4.5…)`); escala alta vira ruído. Em texto: o raio de visão desce ao longo da letra, senão a face plana mancha.
- **Relevo de foto:** albedo achatado + passa-alta como altura → normais; luz rasante mostra a textura (NØR).
- **Passe de cor:** foto entra com luminância achatada, uma faixa de luz pinta a cor real (Vistal).
- **Nome atrás do prédio:** mapa de profundidade, misturar o texto só onde é céu.

## Partículas
- **Foto que vira partículas** (ORBIT, ~60 mil pontos): fonte **limpa**, produto recortado em fundo preto. Foto com cenário vira poeira e o produto some.
- **Nome em partículas:** ~2.000 pontos; esperar a fonte carregar antes de amostrar o texto.
- Canvas 2D basta pra pó e monte (moedor da CURVA).
- Onda/líquido: espalhar o impulso em ~8 colunas (gaussiano) e amortecer, senão vira serrote (Névoa).

## Recriar pelo print
Recortar e ampliar a referência e comparar lado a lado a cada ajuste. A miniatura engana (orbe com arco-íris que a referência não tinha).
