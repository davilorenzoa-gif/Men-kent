# Clark · "O herói é feito no momento" (28/12/2026)

Edição pessoal do Davi. **Não é GuDev, nunca é case.** Ele mandou um edit do @marcin_future (Tom Welling, Smallville 10x04) e pediu a nossa versão: mesma música, fiel ao espírito, sem copiar.

- 1080×1080, 60 q/s, 41,1 s. O vídeo, os clipes e a música são de terceiros: **ficam fora do git** (repo público).
- Montagem: `../sistema-velocity/configuracoes/clark.json`.

## O que ficou da referência e o que é nosso
| Dele | Nosso |
|---|---|
| Mesma música e o mesmo diálogo dublado, com a boca casada | O diálogo **vai** aos lugares de que fala: "passado" corta pro enterro do pai na neve e pra fazenda, "futuro" pro Clark de óculos e pra capa no gelo |
| Pele fria sobre fundo colorido, letra curva acesa | **Cor com sentido:** azul = passado, vermelho = futuro, dourado = presente (as cores do traje) |
| Virada em 24,8 s e cortes no grave | A câmera entra no olho dele e a vida passa **em ordem**: menino correndo → salvamento → símbolo em brasa → luto → Liga → fortaleza → voo → camisa abrindo |
| Repete os planos na 2ª metade | Nenhum plano repete; a 2ª metade sobe até o S |
| Logo no preto | A tela **abre e fecha como um olho** (a música é Eyes Without a Face) e a frase fecha em cima da Terra |

## Material (crédito dos donos)
Smallville (Warner/The CW). Clipes achados no TikTok: @lolocapessoa (diálogo), @newsomix (fortaleza, voo e espaço; a marca dele aparece e **não foi tirada**), @jp.creative.desig (Clark de óculos), @slicxzscp (enterro), @krypt.k (capa e traje no gelo), @brend.clips0 (símbolo em brasa), @taavi9990 (Liga) e um pacote cujo autor não ficou anotado (fazenda e escola); final da série no Dailymotion (xjl5zi). Som: post original do @marcin_future. Música de terceiro: nada de anúncio pago.

## Refazer
1. Clipes em `cache/clark/<plano>/` (nomes no JSON) e o áudio em `public/clark-origem.mp4`.
2. `python3 ferramentas/musica.py public/clark-origem.mp4 public/clark-marcadores.json 24.82 79`
3. `preparar.py` → `som.py` → `render.mjs clark-quadrado60`.

O diálogo do clipe limpo está 29,148 s à frente do som do post (medido por correlação): é isso que casa a boca. O diálogo tinha 408 px de altura e foi ampliado 4x (`gudev/ferramentas/nitidez_ia.py`).
