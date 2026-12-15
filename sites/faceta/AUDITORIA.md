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

## 2.0 (15/12/2026): som + fotos reais
**O que entrou**
- **Som do ateliê, todo sintetizado (Web Audio, 0 arquivo):** ambiente grave de oficina, **laser** (dente de serra num passa-faixa + chiado de faísca) com volume pela velocidade da rolagem do corte e tom que sobe do 1º ao 6º corte, **estalo** a cada corte novo, **casca esfarelando** (46 grãos), **vidro** quando a gema aparece (parciais de taça 1 · 2,76 · 5,40 · 8,93, com sala gerada por convolução), tique na anatomia e no quilate, nota própria de cada pedra na troca, **brilho da lanterna** que cresce enquanto segura e acorde no 100%. Só liga no botão "Som" (a escolha fica guardada); pausa quando a aba some.
- **05 · Na lupa, foto real:** a foto abre num círculo **de dentro da gema 3D** (camada fixa, raio pela rolagem, volta igual) e a gema encolhe pra dentro dele; **lupa 10×** que segue o cursor/dedo e passeia sozinha; troca de pedra na própria seção. 4 fotos com licença livre, ampliadas 4× (Real-ESRGAN): Turmalinas Paraíba (Mauro Cateb, CC BY-SA), Topázio imperial (Em-hai, CC BY-SA), geodo de ametista do Brasil (James St. John, CC BY 2.0), Esmeralda de Gachalá (greyloch, CC BY-SA 2.0). Crédito na seção.

**Achados e correções**
| # | Achado | Correção |
|---|---|---|
| 14 | Foto subia como folha com borda reta na transição | Camada `position: fixed` com círculo centrado na gema; no fim sobe junto com a seção (`--ty`) |
| 15 | Celular: a gema passava por cima das abas a caminho do círculo | Âncoras extras: sai por cima e reaparece minúscula no centro do círculo |
| 16 | Lupa saindo da tela | Alvo preso dentro da tela (e abaixo do texto no celular) |
| 17 | Texto da lupa sumido no começo | Opacidade pela abertura do círculo (0,6 → 1) |
| 18 | axe: nome do botão de som diferente do texto | Texto "Som" + `aria-pressed`, sem `aria-label` |
| 19 | LCP do celular subiu pra 2,2 s (a foto baixava com a página) | Foto só baixa a 1,5 tela da lupa; as outras 3 pré-carregam aí |
| 20 | 3D desenhando atrás da foto em tela cheia | `api.pausa` enquanto a foto cobre tudo |

**Números da 2.0:** Lighthouse celular 99/100/100/100 (2 rodadas, LCP 2,0 s, TBT 10–20 ms); computador 100/100/100/100 (LCP 0,4 s). axe 0 em 390/768/1024/1440. Som medido no teste (nível RMS): ambiente 0,011, laser no corte 0,11–0,12, lanterna a 100% 0,16–0,17, mudo 0,0003. Arquivo único 1,35 MB, offline sem pedido externo e com a foto trocando. **Não verificado:** ouvir de verdade (aqui não tem caixa de som: medi o nível, não o gosto do som), Safari/iOS (Web Audio só depois do toque).
