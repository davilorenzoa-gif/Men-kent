# @marcin_future (TikTok): a linguagem dele, medida

O Davi indicou em 27/12/2026: "ótimo para pegar suas referências de edição". 86 mil seguidores, After Effects, quase tudo Clark Kent/Smallville, 1:1 a 60 q/s. 8 vídeos baixados e 6 olhados quadro a quadro. Dele se copia o **gesto e o tempo**, nunca o vídeo.

| Gesto | Como é (quadros a 60 q/s) |
|---|---|
| **Anel de luz** | anel branco nasce de um objeto da cena, ~20 quadros crescendo; o miolo acende branco; 2 a 5 quadros de tela branca; a cena nova abre num círculo com borda dupla em ~14 |
| **Metal líquido** | a imagem derrete das bordas em ~9 quadros, vira cromo no meio e a cena nova sai derretida em ~10 |
| **Chicote** | 5 quadros acelerando com a imagem espelhada na lateral, barra branca atravessando de cima pra baixo, ~10 assentando |
| **Cor que corre** | no impacto o fundo vira vermelho → roxo → azul → ciano → verde em ~18 quadros, com riscos saindo das luzes; a pele segura a cor dela |
| **Pulso P&B** | entre as batidas a cena perde a cor e o foco por ~8 quadros e volta |
| **Entrada borrada** | corte seco com borrão de zoom que limpa em 6 a 8 quadros |
| **Letra acesa** | fina, larga, curva, branca com brilho, presa no corpo; entra letra por letra e escurece o que está atrás |
| **Neon em volta** | uma linha dá a volta no personagem e fica fraca onde é escuro |
| **Faixas de cinema tortas** | entram inclinadas com borda vermelha acesa e abrem no golpe |
| **Refrão** | a 2ª metade repete a ideia mais escura e com franja de cor na beira |

**Onde usamos:** `2026-12-jason-vida-nos-olhos/fx.py` (cada gesto é uma função; serve pra qualquer edit).
**Lição:** ele não faz um efeito por corte. Uns 3 cortes grandes levam transição de verdade; os outros são secos, com pulso e borrão.
Não reproduzido: sala 3D com a TV antiga (Blender) e títulos em 3D.

**Gosto do Davi (27/12/2026):** não quis texto na abertura nem o rosto cortado em fatias; pediu transição com **batida + rotação**. Padrão novo: giro contínuo nos olhos caindo na batida, palma e bumbo (`SOCO` e `MOV` no `edit4.py` do Jason). **E nunca só um gesto:** giro em todo corte ele achou repetitivo; alternar lado, outro lado, baixar, zoom que afasta, giro, pêndulo e virada 3D.

**Virada (27/12/2026):** depois de 4 versões cheias de efeito, o Davi pediu o contrário: edit cinematográfica, poucos efeitos e cada transição com função. **Este é o padrão pros próximos:** 1) espectrograma da música inteira antes de tudo; 2) decupagem e história com o material; 3) corte seco e match cut primeiro; 4) efeito só se a cena pedir; 5) uma cor pra tudo. Ver `corte.py` do Jason. Os gestos da tabela acima só entram se ele pedir.

**Montagem (27/12/2026, 6.0 do Jason):** cena boa em ordem não é edit. Checar antes de renderizar: 1) existe uma **ação que atravessa** o vídeo em pedaços? 2) cada corte tem motivo (gesto, olhar → o que ele vê, causa → efeito)? 3) duração varia com a música, e corta na **voz** quando ela manda; 4) mesmo lugar + mesma roupa = repetição; 5) final é consequência ou loop de verdade.

**Identidade (27/12/2026, 7.0 do Jason):** pra várias cenas parecerem um filme: 1) escolher **um figurino/fio** e montar em cima dele; 2) **casar a pele** antes do look (`filme.py: casa`), medir com `pele.py`; 3) seguir a **hora do dia**; 4) plano parado ganha parallax por profundidade com o rosto fixo, cada um com um gesto; plano que já se mexe fica quieto.

**Duas edits estudadas quadro a quadro (27/12/2026):** receita medida e biblioteca pronta em `sistema-velocity/` (README, "O que as referências ensinaram"). Resumo: plano nasce grande e borrado, assenta em 6 a 8 quadros e antecipa o próximo; drop = riscos verticais → 1 branco → distorção em P&B → cor.
