# PORTA ABERTA: a cidade que acorda

Filme de marca da GuDev (06/12/2026), feito do briefing "PORTA ABERTA — A CITY THAT COMES ALIVE" que o Davi colou (versão longa do `PROMPT.md` desta pasta) e da música que o Claude escolheu entre as 3 de referência. É tudo 3D em código (Three.js), renderizado quadro a quadro: nada de vídeo de IA nem de banco de imagens.

| Arquivo | O que é |
|---|---|
| `gudev-porta-aberta.mp4` | **Master 16:9**, 1920×1080, 24 q/s, 55,3 s (versão 5 = v4 com a revisão de fotografia: câmera, luz, cor, relógio e mesa) |
| `gudev-porta-aberta-vertical.mp4` | **9:16 pro Reels/TikTok**, 1080×1920, 24 q/s, 55,3 s. Não é corte do 16:9: as demonstrações têm câmera e lugar do celular próprios (celular embaixo, loja em cima), e o recuo final, o letreiro e o texto também mudam |
| `gudev-porta-aberta-efeitos.m4a` | Só os efeitos (o foley), no mesmo nível do mix, pra trocar a música |
| `PROMPT.md` | O prompt original (turno 1) |
| `projeto/` | Código pra refazer (ver "Refazer") |

## A música: a 2, "Borderline"
Das 3 referências (1 · MALA, 2 · Borderline, 3 · Wake Up in the Sky), a escolhida é a **2**:
- A letra é o filme: "then I saw the time... watched it speeding by" cai no relógio da torre e no time-lapse; "like a train" cai no trem da maquete, que é a cortina da noite pro dia.
- 98 bpm, Dó menor, groove solto: dá tempo pra cada coisa da cidade acontecer num tempo forte, sem virar clipe corrido. Maquete pede calma.
- **Versão 4 (06/12/2026): a música inteira.** O Davi mandou a faixa completa e pediu uma demonstração das empresas. A música segue até 47,8 s do filme (o trecho depois do trem vira as demonstrações das 3 lojas, no tempo dela) e sai em fade até ~52 s, cortada antes da vinheta do TikTok que vem no fim do áudio. O final (letreiro de luz + clique da porta) fica só com o som da cidade e um acorde original, que é o que o briefing pede: terminar num clique mecânico, não num drop.
- A 1 é agressiva demais pra miniatura; a 3 é etérea e longa (65 s) e não tem batida marcada pra sincronizar a arquitetura.

## Roteiro (tempo do filme; a música entra em 3,0 s; 1 tempo = 0,612 s)
| Tempo | Na tela | Som |
|---|---|---|
| 0–1,3 s | Preto, silêncio de sala | tom de sala, cidade ao longe |
| 1,27 s | **Clique**: acende a janela do dono da lojinha (1º andar, terracota) | interruptor + zumbido da luminária |
| 2,50 s | 2º clique: a tela do computador dele mostra um site (barra, título, botão laranja, foto, cursor) | clique de mouse + "plim" da tela |
| 3,0–7,4 s | A música entra. A câmera sai da janela e recua até revelar que é uma **maquete** em cima de uma mesa de carvalho: borda da base, plaqueta de latão "PORTA ABERTA · ESC. 1:87" e régua de aço, com a janela acesa ainda no centro e a torre do relógio já no quadro | vento no recuo |
| 7,4–10 s | Mergulho na rua. 8,62 s (tempo forte): 1º poste acende; 9,23 s: porta da Andrade; 9,85 s: 2º poste | relé + zumbido de vapor de sódio, trinco e rangido, vento |
| 10–13,9 s | Plano de rua em teleobjetiva: um carro vem com farol aceso pela rua, poças de luz dos postes, fachadas da Katraka e da Péçaí. 12,9 s: 3º poste | motor e pneu com doppler e pan |
| 13,5–16 s | A câmera encosta na vitrine da Péçaí: **chuva no vidro (Rain Pane)**. 14,13 s: uma borda de luz varre o vidro e deixa a grade do desenho atrás dela | gotas no vidro (mais alto perto), varredura que sobe |
| 15,97 s | **O gêmeo digital nasce no vidro**: as linhas do desenho saem da vitrine e voam em arco até assentar nas arestas de cada fachada. 16,6/17,2/17,8 s: três janelas acendem no desenho | swoosh + faíscas na pentatônica de Dó menor, três notas |
| 18,42 s | **Arquitetura sincronizada:** a porta de vidro da Péçaí abre → ficha do site dela | sininho de loja |
| 19,64 s | A porta de aço da Katraka sobe em semicolcheias, a garagem acende → ficha | chacoalho metálico + baque no topo |
| 20,87 s | A fita de LED da Andrade corre de ponta a ponta → ficha | zíper elétrico da esquerda pra direita |
| 21,5–23,3 s | Carro com rastro de luz, postes piscam no tempo, rede de luz no meio-fio | |
| 23,3 s | O relógio da torre em close | tique-taque na colcheia |
| 23,9–25,8 s | **O tempo dispara:** ponteiros girando, janelas acendendo e apagando (time-lapse) | o tique acelera até virar zumbido + rajada subindo |
| 25,77 s | **Máscara líquida noite → manhã** começa a varrer a cidade (borda orgânica, no mundo 3D) | a aurora "floresce", pássaros |
| 28,2–32 s | O trem entra; **rack focus** pro trem quando ele passa na frente e volta pra cidade, que do outro lado já é manhã | buzina ao longe, trilho em colcheias, ronco e vento da passagem |
| 33,1–38,0 s | **Demonstração 1, Péçaí:** um celular 3D cai do alto e para em pé na calçada, com o site de verdade na tela. A cada toque no "+" (4 toques no tempo), a caixa de 10 L sai da tela, voa em arco com rastro laranja e cai no palete na porta da loja (açaí, açaí, cupuaçu e o pote de 1 L com o rótulo real) | toque no vidro + nota que sobe, sopro do voo, baque de papelão no palete |
| 38,0–42,9 s | **Demonstração 2, Katraka:** a câmera desliza pela calçada até a oficina com o celular junto (36,3–39,0 s); um Fusca 3D sai da garagem. Cada toque na chave do farol do site manda duas luzes da tela pros faróis: lanterna → farol baixo → farol alto, com facho no asfalto | relé, zumbido quente, o facho "abre" no alto |
| 42,9–47,8 s | **Demonstração 3, Andrade:** mesmo travelling até a Andrade (41,3–43,9 s); no 1º toque o desenho do site se descola da tela, voa e vira o feixe de vergalhão nos caibros; depois estribos, a armação montada e a etiqueta "ANDRADE 30x55 L 3,00 m" (a do site) | vergalhão chacoalhando, baque da armação, papel e tique |
| 47,8 s | A música acaba; o celular sobe e a câmera recua até a maquete inteira de manhã | grave que floresce + pad (Dó menor com nona) |
| 48,8 s | **Light Shaft Text:** raios de luz descem de cima e convergem; as letras de PORTA ABERTA acendem da esquerda pra direita | brilho de sinos nas notas do acorde, seguindo as letras |
| 51,4 s | "Uma cidade. Mil histórias. Infinitas conexões." | pad vai pra Lá♭ maior com nona (termina "aberto") |
| 52,7 s | Logo GuDev + "sites que vendem · @gudev.ofc" | |
| 54,0 s | **O clique final:** o trinco da porta abre | trinco metálico + sininho |
| 55,3 s | Fim | |

## Os 4 módulos do briefing, onde estão
- **Rain Pane:** a vitrine da Péçaí (gotas paradas e gotas que escorrem com rastro, refratando o interior; brilho nas gotas à noite).
- **Liquid Mask (noite → aurora):** a cidade é renderizada duas vezes (noite e manhã) e misturada por uma frente orgânica no espaço do mundo (x + 2,2·y + ruído), com borda brilhante. Não é transição de tela: o dia "escorre" pelas fachadas.
- **Light Shaft Text:** raios volumétricos que descem de um ponto acima do quadro e só existem onde há letra (amostragem radial da máscara do texto), estrias angulares; as letras acendem quando o raio chega.
- **Synchronized Architecture:** cada evento físico tem a resposta digital no mesmo instante e no tempo da música: porta → ficha do site, porta de aço → ficha, LED → ficha, postes nos tempos fortes, trem na colcheia.

## Direção de arte
- Maquete HO 1:87 de verdade, em centímetros: fachadas extrudadas com vãos reais, peitoris, toldos, trilhos com dormentes e brita, árvores de espuma, bonequinhos, base de MDF com moldura, mesa, régua e estilete (pistas de escala).

### Cidade v2 (06/12/2026)
O Davi viu a 1ª versão e disse "essa cidade tá horrível": era uma fileira de caixas lisas com grade de janelas, telhado chato, cor chapada e nada atrás. A cidade foi refeita depois de pesquisar referência:
- **Miniatur Wunderland** (Hamburgo, a seção do Rio): densidade, rua povoada, "telhado vivo" (caixa d'água, varal, antena, fiação).
- **Timelapses tilt-shift** (The Sandpit, Keith Loutit): a cidade vista de cima, sol marcado e cor forte.
- **Bairro da Zona Leste ao longo do trem**: sobrado colorido, tijolo baiano no puxadinho, telha, laje com caixa d'água azul, portão de aço, poste de concreto com o emaranhado de fios, bar com cadeira de plástico, muro grafitado na linha do trem.

O que mudou: a base vai até z 100 com **3 fileiras atrás** (quintais com puxadinho, rua de trás com sobrados de recuo, muro e portão, uma fileira de meia altura e o horizonte de prédios que acendem na batida); **telhados de verdade** (laje com platibanda, caixa d'água e varal; telha de duas águas com beiral; fibrocimento atrás da platibanda; dente de serra na Andrade); **sujeira de maquete** no shader (pé da parede, escorrido, tinta desbotada) com textura no espaço do mundo; moldura, verga, veneziana, grade e ar-condicionado nas janelas; **postes de concreto** com cruzeta, transformador e fios; Fusca, Kombi, sedã e hatch com perfil próprio, motos, ponto de ônibus, orelhão, bar com mesas na calçada, ipê amarelo; névoa de distância e sombra 4096. A câmera, os tempos e o som não mudaram (mesmos `events.json` e `campath.json`).
- Técnica: tudo que é estático vira **uma malha por material** (`lib/kit.js`, `Batch`): são milhares de peças e o render é em CPU. Os prédios do fundo têm janela como textura (cor + emissivo) e não fazem sombra (a lua vem de trás e cobriria a rua).
- **Tilt-shift físico, não filtro:** lente fina com círculo de confusão calculado pela distância real (bokeh hexagonal de 72 amostras), foquista que segue o assunto, rack focus no trem.
- Interior das janelas por "interior mapping" (cômodo com paredes, quadro, móveis e silhuetas: sofá, casal, planta, TV, estante, loja, oficina com Fusca, balcão da Péçaí, o dono na mesa).
- Desfoque de movimento por obturador de 180° (2 a 6 subquadros por quadro, mais nos movimentos rápidos e no trem), bloom, ACES, vinheta, grão leve.
- Os únicos trabalhos mostrados são **Katraka, Andrade e Péçaí** (regra do `08`), com miniatura do próprio site do repositório nas fichas.

### Realismo v3 (06/12/2026)
O Davi perguntou se os elementos não estavam irreais e pediu pra melhorar. Mudou só luz, pós e árvores (câmera, tempos e som iguais):
- **Sol do amanhecer rasante, de lado** (antes vinha do lado da câmera e achatava as fachadas), céu azul enchendo a sombra, menos luz ambiente, menos névoa, grade sem véu leitoso e exposição da manhã um pouco acima.
- **Oclusão de ambiente** na pós (`lib/post.js`, `qAO` + desfoque bilateral): sombra de contato no pé das paredes, debaixo dos carros, janelas e beirais. Força em `AO` no `film.js` (`?aon=` / `?aod=`); `?dbgao=1` mostra só a oclusão.
- **Árvores de espuma novas:** tronco com galhos e copa de ~60 tufos pequenos com sombra interna (sorteio próprio, a cidade continua idêntica).
- **Desfoque de maquete mais forte** nos planos abertos (abertura menor nos KEYS de 7,7 / 26,7 / 28,4 / 34,2 s).
- Comparativo antes × agora: `porta-aberta-v3-antes-depois.jpg` nesta pasta.

### Demonstrações v4 (06/12/2026)
A 1ª prévia das demonstrações mostrava um celular de vidro na tela com o site rolando e, ao mesmo tempo, coisas aparecendo na maquete. O Davi achou a ideia legal, mas **não dava pra ver o que acontecia quando a tela rolava** e as caixas no palete não chamavam atenção. Pediu mais sentido e que eu usasse o repertório de objetos 3D. O que mudou:
- **O celular agora é um objeto 3D na rua** (o aparelho de titânio do BEYOND DIGITAL, em escala de prédio), em pé na calçada de cada loja, com luz de estúdio própria (HDRI `studio`). Cai do alto e quica na 1ª loja, salta pra próxima e sai subindo no fim.
- **Sem rolagem:** cada site foi gravado parado numa tela só e com toques (`capturar-demos.js`); o toque aparece como ponto e onda na tela.
- **A ação sai da tela e vai pra maquete:** o que foi tocado vira objeto, voa em arco com rastro laranja até o lugar certo, quica e deixa um anel no chão. Toque → voo → pouso, sempre no tempo da música (o toque vem 0,45 s antes do tempo forte e o pouso cai nele).
- **Repertório usado:** caixas e o pote de 1 L com o rótulo real (do comercial Black Friday da Péçaí), o Fusca do Fusca Lab (modelo CC BY, crédito abaixo) com faróis que acendem como no site da Katraka, e o vergalhão/estribo/armação com a etiqueta do site da Andrade.
- **Vertical com composição própria:** câmera mais alta, celular embaixo e a loja com os objetos em cima, e o desfoque mais leve pro texto do site ler no celular.
- Código: `projeto/lib/demo3d.js` (celular, voos, objetos de cada loja), câmeras em `CAMD` no `film.js`.

### Revisão de fotografia (06/12/2026, versão principal)
O Davi pediu uma revisão completa de diretor de fotografia, montador e supervisor de efeitos, **sem refazer o filme**: mesmo roteiro, mesma música e tempos, mesma maquete, mesmas lojas, nomes, letreiros e fichas. O que mudou:
- **Câmera, medida e não no olho:** calculei, quadro a quadro, quanto a imagem "corre" na tela (velocidade percebida, em °/s: movimento lateral dividido pela distância + metade do movimento pra frente + giro) e refiz as chaves onde passava de ~90. **Pico caiu de 167 para 86 °/s** (era a chegada na vitrine). As aproximações agora são de frente (a câmera anda pro assunto em vez de varrer de lado), cada chave tem um fator de tangente (`tk`) pra frear sem parar seco, e **a passagem de uma loja pra outra nas demonstrações virou um travelling contínuo pela calçada com o celular junto** (antes eram saltos). O trajeto não cruza fio, poste nem braço de luminária (conferido no `campath.json`), e na saída do trem a câmera sobe por cima do ipê-roxo da beira da maquete (antes atravessava a copa e virava uma mancha roxa na lente).
- **O ambiente físico vem primeiro:** o recuo (7,35 s) agora vai até a mesa: borda da base, plaqueta de latão, régua, a janela acesa no centro e a torre do relógio no quadro (o close do relógio aos 23 s passa a ter contexto). Uma luminária de bancada, baixa e quente, ilumina só a mesa; a mesa virou carvalho claro e a moldura uma nogueira visível (antes tudo sumia no preto). No vertical, a mira desse plano sobe pra cidade ficar no centro.
- **Foco:** o plano de rua em teleobjetiva (10–13,9 s) desfocava demais (carro e fachadas moles); a abertura fechou (f/8 → f/11) e agora carro, porta de aço da Katraka e fachada da Péçaí ficam nítidos, só o fundo da rua desfoca.
- **Luz e cor:** noite com mais preenchimento (lua, céu e reflexo) e sombras levemente levantadas sem deixar o preto leitoso; **manhã sem magenta** (o HDRI do amanhecer é rosado: menos reflexo dele, mais preenchimento neutro e um pouco de verde no grade; medido: a parede creme da Péçaí saía R108 G87 B94 e agora sai R93 G77 B75); saturação um pouco menor; bloom mais contido nos postes e faróis; verde da faixa da Péçaí menos neon, equilibrado com o roxo.
- **Maquete:** relógio da torre com mostrador impresso de verdade (esmalte envelhecido, algarismos romanos, trilho de minutos, manchas), vidro abaulado que pega reflexo, ponteiros chanfrados de aço azulado com sombra e tampa de latão. Saiu o Fusca amarelo de baixo polígono que ficava ao lado do Fusca 3D da Katraka (dois Fuscas no mesmo plano confundiam). Régua menos espelhada (o reflexo dela estourava).
- **Som:** refeito só pra seguir a câmera nova (vento e voos); música, tempos e efeitos iguais.

### Crédito do modelo do Fusca (CC BY 4.0, obrigatório)
"Beetle/Fusca (Version 1)" by soujagah (https://sketchfab.com/soujagah) is licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Alterado (escala, materiais, faróis). Arquivo completo em `projeto/assets/repertorio/fusca-CREDITS.txt`. **Na legenda do post, pôr:** "Modelo do Fusca: soujagah (Sketchfab), CC BY 4.0".

## O que é real e o que é dramatização
- **Real:** nome, bairro e frase de cada ficha saem do `04-HISTORICO-CLIENTES.md` e dos sites do repositório (Péçaí: "Açaí no atacado · Guarulhos", "Monte o pedido. Ele chega pronto no WhatsApp."; Katraka: "VW a ar · Tatuapé", "Orçamento direto no WhatsApp."; Andrade: "Jardim Helena · Zona Leste", "Do vergalhão à armação pronta."). As miniaturas são prints dos sites.
- **Dramatização:** a cidade, as fachadas (estilizadas, não são as reais), os carros, o trem, as pessoas. As fichas dizem **"feito pela GuDev"**, não "site no ar": nenhum dos três está confirmado no ar ainda.
- Nenhum número, avaliação ou depoimento.

## Som
- Música: "Borderline", a faixa inteira que o Davi mandou, sem cortes internos, de 3,0 s até o fade em ~49–52 s (cortada antes da vinheta do TikTok que vem no fim do áudio). Baixa 2 dB de leve em 3 momentos pros efeitos-chave passarem (porta de aço, sininho, trem).
- Foley 100% sintetizado por código (`projeto/som.py`), no tempo exato dos eventos (`events.json`) e do trajeto da câmera (`campath.json`): o **vento segue a velocidade da câmera** (toda aproximação e todo afastamento; mais agudo aproximando, mais grave afastando, pan contrário ao movimento); carros e trem com distância, pan e doppler calculados da câmera; reverb de sala sintético.
- Mix a −14 LUFS. **O Claude não ouve:** foi medido (espectrograma e nível por evento). Ouvir no celular.

### ⚠️ Direitos da música
"Borderline" é de terceiros e não tem licença. Post orgânico: pode ser silenciado ou reivindicado; o mais seguro é subir com `gudev-porta-aberta-efeitos.m4a` e escolher a música pela biblioteca do app, alinhando o começo em 3,0 s. **Anúncio pago: só com música licenciada** (~98 bpm, entrando em 3,0 s e indo até ~48 s).

## Pendências (o Davi confirma)
1. Ouvir no celular (o mix foi medido, não ouvido).
2. Música pra anúncio pago (ver acima).
3. Ok dos donos de Katraka, Andrade e Péçaí antes de anúncio pago.
4. O briefing pede master 4K. O render saiu em 1920×1080 (4K aqui leva ~4× o tempo, umas 7 h). O código já faz 4K: `W=3840 H=2160` no `render.js` (ver "Refazer").
5. Pôr o crédito do Fusca (CC BY) na legenda.

## Refazer
```
cd projeto && npm i                                   # three 0.170 (o playwright é o global do ambiente)
W=1920 H=1080 STILLS=st node render.js stills 1.5,15.5,35   # conferir quadros soltos
W=320 H=180 node render.js events                     # events.json (tempos que o som usa)
W=320 H=180 node render.js campath                    # campath.json (trajeto da câmera; confere altura mínima e velocidade)
node capturar-demos.js                                # grava os 3 sites com toques (assets/demo/, fora do git)
python3 som.py <borderline inteira, 48 kHz, a partir do instante que entra no filme> saida/   # musica.wav, efeitos.wav, mix.wav
bash normalizar.sh saida/mix.wav audio.wav            # −14 LUFS
OUT=frH W=1920 H=1080 node render.js seq 0 1328 24    # quadros (dá pra dividir em vários processos: 0 664 / 664 1328)
OUT=frV W=1080 H=1920 node render.js seq 0 1328 24
bash juntar.sh frH ../gudev-porta-aberta.mp4 audio.wav
bash juntar.sh frV ../gudev-porta-aberta-vertical.mp4 audio.wav
```
Depuração: `QS="nodof=1"` (sem desfoque), `QS="dbg=1"` (foco no console), `PRE="<js>"` (roda antes de renderizar, ex. esconder objetos via `__dbg()`), `node render.js eval "<js>"`.

Código: `film.js` (roteiro, câmera, estados), `lib/demo3d.js` (as demonstrações), `lib/city.js` (a maquete v2), `lib/kit.js` (material com textura no espaço do mundo + sujeira, lotes estáticos), `lib/windows.js` (interiores), `lib/twin.js` (gêmeo digital), `lib/post.js` (lente, máscara líquida, bloom, letreiro de raios), `lib/tex.js` (texturas procedurais).
