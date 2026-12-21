# NOVANTA 4.0: direção (processo obrigatório, `gudev/20`)

Pedido do Davi (19/12/2026): "tá muito ruim essa Ferrari, ela tá sem textura nenhuma". A 3.0 resolveu as manchas, mas deixou o carro com cara de massinha.

## 1. Referências (estudadas e medidas)
| Referência | Detalhe observado (medido) | O que ensina | Onde entra |
|---|---|---|---|
| ferrari.com/sf90-stradale (medido com `extract-style`: fundo #181818 29,5% e #303030 11,4%, acento #da291c, conteúdo 1000 px) | Nas fotos de estúdio, a tinta vai do vinho quase preto (lado na sombra) a uma faixa de reflexo branca e nítida. Teto, entradas laterais, saia dianteira, difusor e retrovisor são **pretos brilhantes**. Vãos de porta e capô em linha fina escura. Rodas grafite com aro claro e pinça vermelha | Tinta de carro não é cor chapada: é contraste de valor + reflexo nítido + peças pretas que emolduram o vermelho | Material da tinta, peças pretas, rodas, estúdio |
| Exemplo oficial do three.js "materials / car" (Ferrari 458) | Carroceria `MeshPhysicalMaterial` com base metálica áspera e verniz liso por cima (`clearcoat` 1, verniz quase espelho) | O modelo físico de tinta automotiva: base que espalha a luz + verniz que reflete nítido. É isso que dá a "profundidade" | Verniz 0,18 sobre base 0,42 com flocos (0,035 testado e reprovado: espelho mostra os degraus da malha de IA) |
| Khronos PBR Neutral (tone mapping do three r170) | Feito pra mostrar a cor de produto sem mudar o matiz; o AgX desbota vermelho saturado (medido no nosso print: #b80a0a saía coral) | Em vitrine de produto, a cor da marca tem que sair certa | `NeutralToneMapping` no lugar do AgX |
| Lusion (DesignTaste, Experimental · Dark · WebGL; medido: coluna de texto 634 px) | Cena 3D em tempo real com texto editorial nítido e contido por cima | O 3D carrega a página; texto pequeno e preciso não disputa | Mantém a tipografia atual (números grandes, rótulo mono) |
| Augen (DesignTaste, Product · 3D) | "Um único objeto renderizado carrega a página" | Se o objeto é o herói, o acabamento dele vale mais que qualquer efeito | Prioridade da 4.0: só o carro |
| Normal map do Tripo (o nosso próprio arquivo) | Os traços que tirei na 2.0 são **vãos de painel e vincos** (contornos de porta, capô, entradas) | O detalhe existia; foi jogado fora junto com o ruído | Volta, no verniz e na base |

## 2. Direção
"Quem chega vê uma SF90 de estúdio, gira o carro e reconhece cada peça: vão de porta, entrada de ar, pinça."
- **WOW da 4.0 = o próprio carro:** reflexo de estúdio correndo nítido pela lataria quando ele gira, sobre uma base com flocos que brilham de perto.
- Os capítulos, a tipografia e as interações da 1.0 a 3.0 ficam como estão (preservar o que funciona).
- **Não vai ter:** a textura do Tripo com a luz "assada" dentro dela (era a causa das manchas). Do original, só o **detalhe fino** (passa-alta) e o normal map.

## 3. Materiais (tokens no topo de `src/novanta.js`, bloco `ACABAMENTO`)
| Parte | Cor | Rugosidade | Metal | Verniz | Detalhe |
|---|---|---|---|---|---|
| Tinta | a da paleta (Rosso Corsa #b80a0a) | base 0,42 | da paleta | 1 · rugosidade 0,18 (estúdio com desfoque 0,04) | flocos (normal da base, some de longe), vãos do normal map, passa-alta da textura só escurecendo |
| Preto brilhante (teto, entradas, frisos) | 0,014 × detalhe | 0,12 | 0 | 0,8 · 0,05 | passa-alta da textura |
| Vidro | 0,004 | 0,03 | 0 | 0,6 · 0,02 | — |
| Rodas | textura original sem cor × 0,9 | 0,3 | 0,9 | — | spokes da textura |
| Pneu | 0,02–0,05 pela textura | 0,8 | 0 | — | relevo da textura |
| Faróis, lanternas, emblemas | textura original | 0,25 | 0 | 0,5 | — |
- **Estúdio:** softbox no teto (topo do capô), **2 faixas finas na altura da cintura** (a linha de reflexo que corre na lateral nas fotos oficiais), chão do reflexo mais escuro (#0b0b0b) pra parte de baixo cair no vinho.
- **Tone mapping:** Neutral, exposição recalibrada pelo print.

## Etapas 5 a 7 · inspeção, correção e auditoria (21/12/2026)
- **Verniz:** 0,035 e 0,07 mostraram raios brancos em zigue-zague na lateral. Testes: sem normal map, sem flocos, normais 100% lisas, máscaras em debug: o zigue-zague ficava. Causa: degraus reais na malha do Tripo que o verniz espelhado reflete. Escolhido **0,18 + estúdio com desfoque 0,04**: some o zigue-zague e a tinta continua vermelha e brilhante.
- **Tom:** AgX deixava o Rosso Corsa coral (cara de massinha). Neutral (Khronos) mantém o vermelho.
- **Cores:** as 8 conferidas; Argento estava grafite no estúdio escuro, subiu pra #b6bbc1.
- **Celular (390):** legenda "meta 100 em 2,5 s" quebrava (nowrap + espaço fixo); etiquetas do raio-X encavalavam e saíam da tela (posição presa na tela, alternam em cima/embaixo, as da direita viram pro lado esquerdo e sobem).
- **Auditoria:** `inspecao_visual.js` em 390 e 1440: 0 erro de console, 0 falha de rede, sem estouro horizontal. Fica: troca de capítulo no meio da rolagem mostra dois textos ao mesmo tempo por um instante (já era assim desde a 1.0).
