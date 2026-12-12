# Respostas · Exercícios do módulo 01

Feitas em 12/12/2026 pelo Claude, a pedido do Davi. Servem de exemplo resolvido; a correção de verdade é o Davi olhar e dizer se compraria.

Dados usados: só os dos READMEs (`sites/mestre-das-motos`, `sites/pecai`, `sites/drive-burguer`) e o que está no `gudev/`. O açougue do exercício 1c é **fictício** (nicho que a GuDev ainda não fez).

---

## 1. Teste da frase

### a) Oficina Mestre das Motos
| Tentativa | Frase | Troca pelo concorrente ("Oficina do Zé") | Resultado |
|---|---|---|---|
| 1 (a do site atual) | "O site é o painel da moto." | "O site do Zé é o painel da moto": continua fazendo sentido | **Reprova.** É conceito de categoria (qualquer oficina de moto) |
| 2 | "Sua moto na bancada do mestre." | "Sua moto na bancada do Zé": funciona | **Meio.** "Bancada" é genérico |
| 3 | **"Toda moto sai diplomada pelo mestre."** | "Toda moto sai diplomada pelo Zé": perde o sentido | **Passa.** A metáfora só existe porque o nome é "Mestre" |

Como vira site: a revisão é uma "prova", cada sistema revisado é uma "matéria" (óleo, freio, injeção) e o pedido termina num **diploma da moto** com o carimbo do mestre, que vai pro WhatsApp com o que a pessoa marcou.
Cuidado: o diploma não pode prometer serviço que a oficina não confirmou (os 9 serviços do README estão "sujeitos à confirmação").
Lição: com só nome e WhatsApp, **o nome é o único dado que diferencia**. O site atual tem execução boa (conta-giros, mapa da moto, painel de alertas), mas o conceito serviria pra qualquer oficina.

### b) Péçaí atacado
| Tentativa | Frase | Troca ("Açaí do Zé") | Resultado |
|---|---|---|---|
| 1 | "Do palete da Péçaí pro seu cardápio." | "Do palete do Zé": funciona | **Reprova** |
| 2 | **"1,4 mil avaliações, agora em balde de 10 litros."** | O Zé não tem 1,4 mil avaliações | **Passa** (8 palavras) |

Por que funciona: no B2B, quem compra (açaiteria, lanchonete) quer saber se o cliente final dele vai gostar. A prova é o varejo da própria Péçaí (4,5 no Google, 1,4 mil avaliações, segundo o README).
Cuidado: o número muda. **Conferir no Maps no dia de subir** e mostrar com a fonte ("no Google"). Nunca arredondar pra cima.

### c) Nicho novo: açougue (fictício, "Dois Dedos")
| Tentativa | Frase | Resultado |
|---|---|---|
| 1 | "Carne fresca cortada na hora." | **Reprova.** Todo açougue diz isso |
| 2 | **"Aqui a carne se pede em dedos."** | **Passa**, porque o nome da casa é a medida ("dois dedos" é como se pede bife grosso no balcão) |

Num cliente real, o conceito sairia do nome, do logo ou do processo dele. Aqui o nome foi inventado pra carregar o conceito, e isso é honesto só porque é conceito de estudo.

---

## 2. Plano de direção (Dois Dedos)

```
CONCEITO: Aqui a carne se pede em dedos.
PALETA: Papel manteiga #F1ECE2 (domina: o papel de embrulhar)
        Carvão #1E1B19 (texto)
        Vermelho carne #A3262A (acento: SÓ o botão de pedir)
        Azulejo verde #2F5D50 (seções escuras: azulejo de açougue antigo)
        Gordura #E9D7C8 (filetes e fundo das fotos)
FONTES: Alfa Slab One (títulos, como letreiro pintado de açougue)
        + IBM Plex Sans (texto e números da balança, com tabular-nums)
PRINCÍPIO: tudo se mede como no balcão (dedos, gramas, peça). Nada de "kg" frio no título.
SEÇÕES: topo (WOW 1) → os cortes da casa → a peça fatiada (WOW 2)
        → "Pede em dedos" (WOW 3) → horário e endereço → rodapé
WOWs: ver exercício 3
FICARIA IGUAL PRA OUTRO? Não: a unidade "dedos" e o nome são a mesma ideia.
  O que seria genérico e saiu: fundo preto com vermelho e foto de picanha na brasa
  (é o clichê de churrascaria/açougue de banco de imagem).
```
Contraste medido (fórmula WCAG): carvão sobre papel manteiga 14,6:1; branco sobre azulejo verde 7,5:1; branco sobre o vermelho do botão 7,3:1. Todos passam AA (4,5:1).

---

## 3. Os 3 WOWs (Dois Dedos)

1. **Abertura: o papel desembrulha.** A tela é um pacote de papel manteiga dobrado; as abas abrem com vinco e sombra e aparece a peça (foto real recortada) com o nome no letreiro em azulejo.
   Conferido no `03`: ninguém desembrulha. Parente distante: a "folha sobre o herói" do repertório, mas aqui é dobra com vinco, não folha que sobe.
2. **Rolagem: a peça é fatiada.** Um contrafilé inteiro fica preso na tela; a rolagem passa a faca e as fatias se afastam (vista explodida, efeito de retenção 4), cada uma com o uso (grelha, chapa, panela). Rolar pra cima junta de novo.
   **Risco de repetição:** parece a pizza da Oliveira que "abre em 8 fatias" e o Fermento do Profitize. Diferença que justifica: aqui a espessura é a informação (é o conceito), lá era só revelar. Se o Davi achar parecido demais, trocar pelo boi de azulejos (ideia do `07`).
3. **Interativo: "Pede em dedos".** No celular, a pessoa abre e fecha **dois dedos na tela** (pinça) e o bife na foto engrossa ou afina: 1 dedo, 2 dedos, 3 dedos, com a medida em cm e o preparo que combina. No computador, um slider com teclado (`role="slider"`). Escolhe o corte e quantas unidades, e o WhatsApp sai pronto: "2 bifes de contrafilé, dois dedos, pra retirar".
   Conferido no `03`: a pinça como gesto de pedido é nova. A Âncora tem uma pinça, mas é ferramenta na tela, não gesto.

Filtro rápido da aula 3:
| | WOW 1 | WOW 2 | WOW 3 |
|---|---|---|---|
| Nasce do conceito? | sim (o embrulho do balcão) | sim (a espessura) | sim (a medida em dedos) |
| Funciona com o dedo? | sim | sim (rolagem) | sim, é o gesto principal |
| Estado final parado? | pacote aberto | peça fatiada | slider simples |
| Foto real? | sim, peça recortada | sim, precisa de fotos das fatias de verdade | sim |
| Já usado igual? | não | perto da Oliveira (ver risco) | não |

Efeitos de retenção (3 dos 10):
- **4, vista explodida:** é o WOW 2.
- **2, planta que vira produto:** na seção "os cortes da casa", o desenho técnico do boi (traço de açougue) se pinta até as fotos dos cortes.
- **3, página que cai:** no rodapé, as etiquetas de corte e o papel caem e dá pra arremessar; botão "embrulhar de novo".

Pesado: o WOW 2 (fotos grandes presas). O resto em CSS e GSAP, pra caber no "1 pesado + 2 leves".

---

## 4. Ler o nicho (açougue)

Açougue **não está** no master §2. O mais parecido **pela sensação** é **Café/padaria** (ofício, o produto como cor, processo) com um pedaço de **Oficina** (confiança, mão na massa). Não é "Restaurante/hamburgueria": o açougue não vende fome imediata, vende **confiança no corte e frescor**.

| Campo | Açougue |
|---|---|
| Sensação | Confiança no açougueiro, frescor, ofício |
| Cor | Do ambiente do balcão: papel, azulejo, mármore; vermelho só no acento |
| Tipografia | Slab ou letreiro pintado + grotesca legível; números de balança tabulares |
| Movimento | Seco e preciso, de corte (entrada rápida, para firme); nada elástico ou "suculento" |
| Evitar | Foto de carne em brasa de banco de imagem, fundo preto com vermelho, boi de desenho fofo, preço inventado, "a melhor carne da região" |

Proposta: acrescentar essa linha no master §2 se um açougue real aparecer.

---

## 5. Ficha de referências (Dois Dedos)

Formato: referência · o que tiro · roupa nova.
1. **MotionSites ★aged-cheese** (curadoria "Bebidas, empório" do `16`) · rótulo de trás que acende linha a linha · a etiqueta do corte acende peso, preparo e espessura linha a linha. *Só li a curadoria; o prompt não foi aberto (gasta a cota diária).*
2. **Profitize Fermento** (curadoria do `15`) · o mesmo produto atravessa o site inteiro e muda de estado · a mesma peça desembrulha (topo), é fatiada (meio) e volta embrulhada no pedido (fim). *Visto pela curadoria; sem cópia gasta.*
3. **React Bits, kit da GuDev `GD.squish`** (`gudev-motion-kit.js`) · estica e amassa com mola · o papel manteiga "amassa" quando o dedo puxa a aba no WOW 1.
4. **Corte Maestro** (açougue no `07`) · azulejo + vermelho · azulejo verde de açougue antigo como seção escura, vermelho só no botão.
5. **El Salchichero** (açougue no `07`) · selo vintage + ícones de bicho · selo do "Dois Dedos" com a mão mostrando a medida, usado como carimbo no embrulho e no favicon.

Faltou (pra um projeto de verdade): uma referência ao vivo do Awwwards de 2026 e um vídeo de balcão real pra tirar o ritmo do corte.

---

## 6. Reprovar um site nosso: Drive Burguer v1

Aberto em 390×844 no Playwright (`drive-burguer-v1-arquivo-unico.html`, 889 KB), 10 prints da página inteira e o texto extraído. Sem erro no console, sem rolagem lateral.

**As 5 perguntas**
1. **Parece template?** Não no conceito (drive-in é dele), **sim no meio:** o "Em cartaz" são 7 telas seguidas com o mesmo layout (foto + título + preço a confirmar + botão). É um carrossel vertical.
2. **Tem identidade?** No topo e no fim, sim (telão, logo que vira relógio do horário). No meio some: dá pra trocar o nome e servir pra qualquer hamburgueria escura.
3. **Surpreende?** Pouco. O telão do topo é pequeno no celular e a 2ª tela é quase toda preta (só o rótulo "EM CARTAZ" num canto).
4. **Converte?** Sim: bandeja, "Piscar o farol e pedir" e mensagem pronta. É a parte mais forte.
5. **É fluido?** Sem erro e sem rolagem lateral aqui. **Não verificado:** FPS no celular real.

**3 enfeites que eu tiraria**
1. Rótulo em CAIXA ALTA em cima de tudo ("SESSÃO 2 · EXEMPLO", "PEDIDO", "HORÁRIO E ENDEREÇO"): é o vício nº 2 do filtro anti-IA.
2. Os " · " ligando textos (7 no texto da página, ex.: "Uvaranas · Ponta Grossa, PR · 84025-000").
3. "Quadro 3 / 7" em cada lanche: numeração que não ajuda a escolher.

**O que ficou fraco**
O conceito drive-in estava certo, mas o gesto ficou fraco: a rolagem só troca o quadro do telão, ninguém "faz" nada até o pedido.
O meio da página repete o mesmo layout 7 vezes e tem uma tela quase vazia logo depois do topo.
Foi exatamente o que o Davi disse ("não está nada envolvente"), e a v2 resolveu com o smash na chapa e o conta-giros preso.
