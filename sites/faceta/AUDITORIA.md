# FACETA · Auditoria (15/12/2026)

## Problemas achados nos prints e corrigidos
| # | Achado (papel) | Causa | Correção |
|---|---|---|---|
| 1 | Erro na carga: a página nem iniciava (QA) | `escolhe(0)` rodava antes de `ct` existir (o bundle vira `var`) | Inicialização movida pra `inicia()` e `estadoEm` mede as âncoras se precisar |
| 2 | Gema com "chuvisco de TV" (QA) | Hash por faceta calculado de derivadas por pixel | Normal por face (atributo) e id quantizado |
| 3 | Cortes quase não apareciam (Creative) | Profundidade rasa e pedra girando de costas | Corte até 0,60, giro quase parado no corte, interior de geodo mais claro |
| 4 | Veio parecia camuflagem (Creative) | Faixa grossa e frequência baixa | 2 camadas finas + tom mineral variável; o veio acende perto do cursor |
| 5 | Casca se desfazendo com manchas brancas (Motion) | Borda de brilho larga demais | Borda 0,035 e intensidade 0,9 |
| 6 | Quadrado escuro em volta do laser (QA) | Soma de luz escrevendo no alfa do canvas transparente | Mistura própria: soma a cor e não mexe no alfa |
| 7 | Mesa da gema lisa e cinza (Creative) | 16 triângulos com a mesma normal | Caleidoscópio do pavilhão visto pela mesa (setor e anel) |
| 8 | Costura pontilhada nesse caleidoscópio (QA) | Nível de mipmap pulando entre pixels vizinhos | `textureLod` fixo |
| 9 | Rótulos da anatomia um em cima do outro (QA) | Posição só pelo ponto | Computador: 2 colunas com folga de 14 px; celular: só o rótulo atual, embaixo |
| 10 | Gema atrás do cartão na encomenda (Architect) | Layout | Cartão foi pra coluna da esquerda; a direita virou palco (a pedra cresce com os quilates) |
| 11 | Texto e botão ilegíveis com os raios acesos (QA) | `mix-blend-mode` e fundo colorido | Texto escuro com a barra cheia e caixa escura atrás da explicação |
| 12 | Pedra encostando no título em 4:3 e no celular (Motion) | `x` em unidades fixas | `x` em fração da meia-largura visível; ajustes de 390 px |
| 13 | Travada de ~650 ms no 1º gesto (Developer) | Shaders compilados de uma vez | `compileAsync` + o pôster só some depois do 1º quadro desenhado (sem piscar) |

## Números finais
- **Lighthouse celular:** 99 / 100 / 100 / 100 (3 rodadas: 99, 99, 99), LCP 1,9–2,0 s, TBT 0–70 ms, CLS 0,002. `qa/lighthouse-celular.html`.
- **Lighthouse computador:** 100 / 100 / 100 / 100, LCP 0,4 s, TBT 0. `qa/lighthouse-computador.html`.
- **axe-core:** 0 violações em 390, 768, 1024 e 1440.
- **Sem rolagem lateral** em 390, 768, 1024 e 1440 (`scrollWidth` = largura).
- **Console:** sem erro de página. Só avisos do SwiftShader (GPU por software da nuvem) e o aviso do Three de que a extensão de compilação paralela não existe nele.
- **Peso:** página 7,6 KB gzip + main 4,9 KB gzip; 3D 127 KB gzip (só no 1º gesto); pôsteres 45 + 34 KB; arquivo único 0,75 MB.
- **Custo do 3D no 1º gesto (SwiftShader, pessimista):** maior tarefa caiu de 647 ms pra 402 ms com `compileAsync`. Em GPU de verdade é bem menos, mas não deu pra medir daqui.

## O que NÃO foi verificado
- **FPS em celular de verdade** (aqui a GPU é por software: 16–49 qps no SwiftShader não diz nada do aparelho).
- **Lighthouse com o 3D carregado:** o teste mede a página antes do 1º gesto (mesmo método do GuDev Experience).
- Safari/iOS e giroscópio.
