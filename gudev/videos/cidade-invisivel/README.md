# GUDEV — THE INVISIBLE CITY · DIRECTOR'S CUT 2.0

## Director's Cut 2.0 (03/12/2026) · versão principal
`gudev-cidade-invisivel-2.mp4`: 1080×1920, **51,6 s**, 30 q/s, −14 LUFS. Reedição do filme abaixo pelo briefing "Director's Cut 2.0" do Davi: **tudo em português**, narrativa em 4 atos e **os sites como protagonistas, funcionando em aparelhos de verdade**. Os melhores planos da 1.0 ficaram (cidade, negócios, monitores, SEM SINAL, o pulso vermelho, o logo 3D); saíram o túnel e as frases em inglês.

| Tempo | Ato | Na tela |
|---|---|---|
| 0–21,7 s | **1 · O mundo real** | GUDEV APRESENTA → MILHARES DE NEGÓCIOS FAZEM A CIDADE FUNCIONAR → barbearia, oficina, serralheria: GENTE QUE ABRE CEDO E FECHA TARDE → MAS A CIDADE PASSA RETO → câmeras perdendo o sinal: NA INTERNET, NINGUÉM ENCONTRA → SEM SINAL |
| 21,7–25,6 s | **2 · O sinal** | o ponto da TV fica vermelho e acende a cidade: **TODO GRANDE NEGÓCIO MERECE SER VISTO.** |
| 25,6–42,5 s | **3 · Os sites** (um por 2 compassos) | Cada negócio real vira o site dele, no mesmo enquadramento: o mundo acende → a linha vermelha varre e revela a tela → a tela recua até virar a tela de um **iPhone/MacBook de verdade** → close em 3D com foco raso. **Katraka:** o farol da moto acende → o interruptor do farol do Fusca no site (desligado → lanterna → baixo → alto, um por tempo) → close no "Pedir orçamento no WhatsApp". **Andrade:** a solda acende → MacBook com "Do vergalhão à armação pronta" (corte, dobra, armação, entrega, um por tempo) → close na armação com a etiqueta. **Péçaí:** a câmera vai até a vitrine → "Monte o pedido": uma caixa no palete por tempo (toques com anel), total 10 → 32 L → close na mensagem que vai pro WhatsApp com o próprio pedido |
| 42,5–45,3 s | **4 · A assinatura** | Os três aparelhos acesos num salão escuro, fachadas apagadas ao fundo: **SEU NEGÓCIO NÃO PRECISA SER MAIS UM. / SUA PRESENÇA DIGITAL TAMBÉM NÃO.** |
| 45,3–51,6 s | | Logo GuDev em 3D (macro → plano herói, o "_" acende no tempo) + **Criação de experiências digitais.** + @gudev.ofc · (11) 96465-0141. A música para seco em 49,5 s |

**Como os sites entram (honesto, sem inventar nada):** cada site do repositório foi gravado funcionando de verdade (`projeto/capturar-sites2.js`: relógio da página controlado, cada interação cai no tempo da música; nada de página, texto ou botão inventado). Os aparelhos são os vídeos de iPhone e MacBook em fundo verde do Davi (`projeto/aparelhos2.py`: Real-ESRGAN, sem verde, cantos da tela medidos em cada quadro) e o site é encaixado na tela dentro do render (homografia, cantos arredondados, ilha, reflexo do vidro). Nos aparelhos e closes a cor do site fica fiel (sem tone map, quase sem aberração).

**Som:** a mesma música, agora até 49,5 s; efeitos novos sincronizados (chave do farol, vergalhão, toque + caixa assentando, varredura) e **vento em toda aproximação e afastamento**. `gudev-cidade-invisivel-2-efeitos.m4a` = só os efeitos.

**Pendências da 2.0:** (1) ouvir no celular (o Claude mede, não ouve); (2) música de terceiro: pra anúncio pago, trocar por licenciada mantendo o `-2-efeitos.m4a`; (3) ok dos donos de Katraka, Andrade e Péçaí antes de anúncio pago; (4) as fotos do farol da Katraka e dos potes da Péçaí são as "ilustrativas" que já estão nos sites.

Refazer a 2.0 (depois dos passos da 1.0): `npm i` · `node capturar-sites2.js` · aparelhos (recorte → `nitidez_ia.py` → `python3 aparelhos2.py <upscale> celular assets/ap2/iph` e `notebook assets/ap2/mac`; iPhone quadros 72–160 recorte x 276–460 y 20–396, MacBook 110–180 x 216–520 y 104–330) · `python3 audio2.py && bash normalizar.sh audio2_bruto.wav audio2.wav` · `bash renderizar2.sh` · `FR=fr2_1080x1920 bash juntar.sh 1080x1920 ../gudev-cidade-invisivel-2.mp4 audio2.wav`. Quadros soltos: `FILM=film2.html STILLS=stills2 node render.js stills 27,33,39`.

---

## Versão 1.0 (em inglês): THE INVISIBLE CITY

Filme de marca cinematográfico (03/12/2026), feito do prompt "THE INVISIBLE CITY" do Davi + a música de referência que ele mandou (visualizer do TikTok, ~92 s, versão remix de ~86 bpm).

**Ideia:** uma cidade à noite cheia de negócios que existem de verdade, mas que ninguém acha online. Um sinal vermelho atravessa a cidade e transforma as fachadas em experiências digitais. A GuDev é a força por trás. Fecha no preto: **NOT ENOUGH TO EXIST. BE SEEN.**

| Arquivo | O que é |
|---|---|
| `gudev-cidade-invisivel.mp4` | **Principal.** 1080×1920 (vertical), 41,4 s, 30 q/s, −14 LUFS |
| `gudev-cidade-invisivel-efeitos.m4a` | Só o sound design (pra trocar a música mantendo os efeitos) |
| `projeto/` | Código pra refazer (ver "Refazer") |

## Roteiro (tempo da música = tempo do filme; compasso = 2,81 s)
| Tempo | Cena | Na tela | Por que existe |
|---|---|---|---|
| 0–5,9 s | Preto absoluto → a cidade monumental surge de cima, devagar (drone real) | THE INVISIBLE CITY | A música chega abafada, "de longe" |
| 5,9–8,7 s | Arranha-céus, travelling pra cima | EVERY NIGHT, THOUSANDS OF BUSINESSES | Escala: milhares de negócios |
| 8,7–14,4 s | Negócios reais em planos de arquitetura, um a cada 2 tempos: barbearia vazia, oficina (farol apagado), serralheria (faíscas), rua com lojas e carros passando reto | KEEP THE DOORS OPEN. → BUT THE CITY PASSES BY. (+ etiqueta de lugar e hora) | Eles existem e trabalham |
| 14,4–15,8 s | Câmera de vigilância em macro, fumaça | CAM 07 · LIVE | Entra a estética de vigilância analógica |
| 15,8–18,6 s | Parede de 15 monitores CRT com as câmeras dos negócios (preto e branco, OSD, REC); as câmeras perdem o sinal em colcheias, a do centro por último; a câmera mergulha nela | ONLINE, NO ONE CAN FIND THEM. | Online, ninguém acha |
| 18,6–21,4 s | CRT em tela cheia, chiado e rasgos nos tempos; a TV desliga (linha → ponto) | SIGNAL NOT FOUND · SEARCHING… · 0 RESULTS | A música fica "dentro da TV" |
| 21,4–21,7 s | O ponto branco da TV fica **vermelho** | — | Corte de continuidade: o ponto vira o sinal |
| 21,7–23,5 s | **A voz entra** e o pulso vermelho explode do ponto e corre a cidade em anel; atrás dele as luzes acendem quentes | — | O sinal desperta a cidade |
| 23,5–25,6 s | Segundo ângulo aéreo: a frente vermelha corre pelas ruas | — | |
| 25,6–29,9 s | **Transformação, 3 vezes:** o sinal chega no negócio (o farol da oficina acende no tempo, o arco da solda acende, a rua) e uma linha vermelha varre a tela: atrás dela a fachada vira o site real | 01 — KATRAKA · 02 — ANDRADE FERRO E AÇO · 03 — PÉÇAÍ | Fachada → experiência digital (match cut na mesma moldura) |
| 29,9–31,3 s | A câmera recua do site da Péçaí e revela que ele é uma tela num salão escuro: Katraka e Andrade dos lados, fachadas apagadas ao fundo, chão molhado refletindo, linhas vermelhas do sinal chegando em cada tela | — | As três agora são vistas; as outras continuam no escuro |
| 31,3–34,1 s | A câmera entra na tela: túnel de molduras no formato de tela de celular, riscos de luz, velocidade em rampa | — | Túnel futurista |
| 34,1–37,6 s | Do clarão nasce o **logo GuDev em 3D** (vetorizado do PNG original): macro deslizando nas letras, luz varrendo o metal, "Dev" laranja, "_" acende no tempo (36,2 s); a linha vermelha chega pelo chão até o logo | — | A força por trás |
| 37,6–41,4 s | Preto. A música vai ficando longe e **para seco em 39,73 s** com um impacto grave | NOT ENOUGH TO EXIST. → BE SEEN. → @gudev.ofc | A frase cai no silêncio |

## Direção de arte
- Noir futurista: pretos esmagados, sombras frias, uma cor só de destaque (o vermelho do sinal). O laranja só aparece no logo (fiel à marca).
- Planos reais de banco de vídeo (Mixkit, licença grátis com uso comercial) recortados na vertical; os de 720p passaram por Real-ESRGAN.
- Pós feita no próprio render: bloom, **rastro anamórfico horizontal** nos realces, aberração cromática leve, vinheta, grão de filme, desfoque de movimento (60 q/s misturados de 2 em 2).
- Texto: Inter Tight (frases) + JetBrains Mono (vigilância e etiquetas). Sem distorcer letra: só opacidade, subida curta e foco.
- Os únicos trabalhos mostrados como case são **Katraka, Andrade e Péçaí** (regra do `08`), com os sites do repositório.

## Som
- **Música: a faixa do vídeo de referência**, sem cortes internos: filtrada na abertura (chega de longe até 8,7 s), "dentro da TV" de 18,4 a 21,7 s, aberta de vez quando a voz entra (21,7 s), longe de novo no preto e corte seco em 39,73 s.
- Sound design sintetizado aqui (`projeto/audio.py`): vento e sub da cidade, faíscas, carro passando, servo da câmera, zumbido de CRT, relé + chiado a cada câmera que cai, TV desligando, o "ping" do ponto vermelho, pancada grave do pulso, varreduras elétricas nas transformações, clique do farol, arco da solda, risers e whooshes do túnel, impacto metálico do logo, o "_" acendendo e o grave final.
- −14,0 LUFS integrado, pico real −3,1 dBTP. **O Claude não ouve:** medido (curva música × efeitos). Ouvir no celular.

### ⚠️ Direitos da música
O prompt cita "Nightcall" (Kavinsky) e diz "onde a licença permitir". A faixa do vídeo de referência é de terceiros e **não tem licença**. Post orgânico: pode ser silenciado ou reivindicado; o mais seguro é subir com `gudev-cidade-invisivel-efeitos.m4a` e escolher a música pela biblioteca do app, alinhando o começo. **Anúncio pago: só com música licenciada** (~86 bpm, a voz/drop entrando em 21,7 s).

## Pendências (o Davi confirma)
1. Ouvir no celular.
2. Música pra anúncio pago (ver acima).
3. Ok dos donos de Katraka, Andrade e Péçaí antes de anúncio pago.
4. Versão horizontal 2,39:1 (o código já tem `?w=1920&h=1080&lb=1`; não renderizada).

## Refazer
```
cd projeto && npm i                       # three 0.170 (o playwright é o global do ambiente)
python3 ../../../ferramentas/nitidez_ia.py modelo /tmp/esrgan.onnx
python3 preparar_clips.py                  # baixa do Mixkit e extrai só os trechos (não vão pro repo)
node capturar-sites.js                     # Katraka, Andrade, Péçaí no celular → assets/sites/
# música: áudio do vídeo de referência em assets/musica-referencia.wav (48 kHz, estéreo; não vai pro repo)
python3 audio.py && bash normalizar.sh
bash renderizar.sh                         # 2.484 quadros a 60 q/s
bash juntar.sh 1080x1920 ../gudev-cidade-invisivel.mp4
```
`node render.js stills 21.5,26.6,36.4` tira quadros soltos; `python3 sheet.py stills/1080x1920 folha.jpg` monta a folha.
