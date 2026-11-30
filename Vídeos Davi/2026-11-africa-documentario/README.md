# África: entre crises e transformações (documentário, trabalho escolar)

Documentário de 5 min 23 s, 16:9, 1920×1080, 25 qps, feito por código a partir de 3 áudios do grupo.
Estética de reportagem especial: globo e mapas de satélite, manchetes reais, dados com fonte, fotos com profundidade (2,5D), legendas.

- **Vídeo final:** `africa-documentario.mp4` (52 MB, 1,3 Mbps, bom para celular e para o repositório). A versão de alta qualidade para projetar (3 Mbps, ~125 MB) não cabe no repositório: foi enviada direto pro Davi; dá pra gerar de novo com o comando no fim.
- **Roteiro completo (cena por cena, com segundos):** `ROTEIRO.md`
- **Projeto (para reeditar):** `projeto/`

## Os 3 áudios

| Parte | Áudio | Quem fala | Trecho usado | No filme |
|---|---|---|---|---|
| Abertura + I | `VID-20261129-WA0046.mp4` (103 s) | **Paulin Bacana (a confirmar)** | 3,15–101,37 s (corta "E aí, olá a todos" e o "Obrigado") | 6,9–18,1 s e 29,0–115,7 s |
| II | `VID-20261129-WA0027.mp4` (87 s) | **nome a confirmar** | 0,75–87,10 s (inteiro) | 120,5–206,9 s |
| III | ElevenLabs "Para fechar…" (79 s) | **Vinnycius** (texto dele, voz do ElevenLabs) | inteiro | 212,0–290,6 s |

Nenhuma frase foi mudada, reordenada ou acelerada. Os 3 áudios são de 3 vozes diferentes (conferido com modelo de voz).
O prompt fala de Etiópia, Eritreia, Quênia, Senegal e Marrocos na parte do Paulin: **nenhum dos áudios fala disso**, então essas cenas não entraram.
Se existir outro áudio do Paulin, ele vira um capítulo a mais.

## Checagem dos fatos citados (30/11/2026)

| Fala | Situação | Fonte |
|---|---|---|
| Ebola na RD Congo: "casos passaram de 10 mil, mortes passam de 6 mil" | **Confere**: 12.254 confirmados e 6.025 mortes até 27/11/2026 (cepa Bundibugyo, 2º maior surto da história) | INSP-RDC via Observador, 29/11/2026 |
| "Chegada do caso na Nigéria após mais de uma década" | **Confere**: 1º caso em 12 anos, Abuja, 20/10/2026 (mulher vinda de Uganda) | AllAfrica 22/10/2026; Al Jazeera 21/10/2026 |
| Risco de reversão contra o HIV por cortes de financiamento | **Confere** | UNAIDS jun./jul. 2026; Euronews 03/08/2026 |
| Tensões no Oriente Médio e gargalos marítimos encarecendo energia, alimentos e fertilizantes | **Confere** (guerra no Golfo em 2026, Hormuz, Bab el-Mandeb, Suez) | FMI 30/03/2026; The EastAfrican |
| Guerra civil no Sudão, uma das maiores crises humanitárias | **Confere**: desde 15/04/2023; 33,7 milhões precisam de ajuda em 2026 | ONU/OCHA, plano 2026 |
| Leste da RD Congo, M23, "cobalto, coltan e ouro" | **Confere, com ressalva**: coltan e ouro estão no leste (Kivu, Ituri); o cobalto fica no sul (Katanga). O mapa mostra cada um no lugar certo, sem mudar a fala | USGS; Al Jazeera 18/11/2026 |
| Sahel e Nigéria: grupos extremistas atacando forças de segurança e civis | **Confere** | Africa Center 2026; AP 19/06/2026 |
| Camarões: "uma década", "milhares de mortos", "centenas de milhares de deslocados" | **Confere**: crise anglófona desde 2016; mais de 6 mil mortos; ~580 mil deslocados internos | International Crisis Group; ONU/OCHA |
| Quênia: líder de seita condenado por homicídio culposo de mais de 100 pessoas | **Confere**: Paul Mackenzie, 123 acusações, 27/11/2026, 4ª condenação | The Star e Citizen Digital, 27/11/2026 |
| Morte da 1ª mulher vice-presidente da África do Sul, aos 71 | **Confere**: Phumzile Mlambo-Ngcuka, morreu em 20/11/2026 | AP; EWN |
| Caminhão-tanque perto do Cairo, dezenas de mortos | **Confere**: 25/11/2026, Anel Viário (Warraq, Gizé), 31 mortos | The Irish Times 25/11; Al Jazeera 26/11/2026 |
| Sobreviventes apoiando crianças doentes | **Confere**: sobreviventes do ebola cuidam de crianças nas alas de isolamento da RDC | Reuters/TimesLIVE, 03/11/2026 |
| Resfriamento de baixo custo com energia solar e barro | **Parcial**: existem as duas coisas (câmaras frias solares, AP 16/06/2026; refrigerador de pote de barro), mas não achei uma notícia única de "solar + barro" em 2026. Mostrei as duas, sem inventar manchete | AP 16/06/2026; MIT J-WAFS |

Regra seguida: nenhum número, manchete ou imagem inventada. Manchetes estrangeiras aparecem como "tradução livre".
Fotos que não são do acontecimento aparecem marcadas como "imagem de arquivo".

## Como reeditar

Tudo é um HTML (`projeto/index.html`) com WebGL (globo e fotos), canvas (mapas) e textos; cada quadro é `render(t)`, capturado pelo Playwright.
- `timeline.js`: **o roteiro** (câmera do globo, mapas, fotos, manchetes, dados, legendas). Os nomes dos apresentadores ficam no topo (`NOMES`).
- `engine.js`: o motor (globo ortográfico igual ao d3, satélite NASA, grade documental, paralaxe 2,5D das fotos, máscara circular satélite → foto, legendas, faixas de cinema).
- `audio/trilha.py`: trilha e efeitos sintetizados (sem direito autoral de terceiros). `audio/mix.py`: limpeza das vozes, nível (−16 LUFS), ducking.
- `prep_fotos.py` + `profundidade.py`: fotos em 16:9, mapas de profundidade (Depth Anything V2) e créditos.

```bash
cd projeto
python3 prep_fotos.py <pasta_das_fotos_originais> <depth_anything_v2_vits.onnx>
node render.js /tmp/teste t:30,60,140 nofotos      # quadros soltos para conferir
N=8075; for i in 0 1 2 3; do node render.js /tmp/q $((i*N/4)) $(((i+1)*N/4)) & done; wait
python3 audio/trilha.py musica.wav efeitos.wav
python3 audio/mix.py audio/originais/WA0046-paulin.m4a audio/originais/WA0027-conflitos.m4a audio/originais/elevenlabs-vinnycius.mp3 musica.wav efeitos.wav mix.wav
# versão leve (repositório): 2 passadas a 1150k; versão alta: troque por -b:v 3000k
ffmpeg -framerate 25 -i /tmp/q/%05d.jpg -vf hqdn3d=1.5:1.5:4:4 -c:v libx264 -b:v 1150k -maxrate 3000k -bufsize 6000k -preset slow -tune film -pix_fmt yuv420p -pass 1 -an -f null /dev/null
ffmpeg -framerate 25 -i /tmp/q/%05d.jpg -i mix.wav -map 0:v -map 1:a -vf hqdn3d=1.5:1.5:4:4 -c:v libx264 -b:v 1150k -maxrate 3000k -bufsize 6000k -preset slow -tune film -pix_fmt yuv420p -pass 2 -c:a aac -b:a 128k -shortest -movflags +faststart africa-documentario.mp4
```

Os áudios originais estão em `projeto/audio/originais/` (só o áudio, copiado sem reprocessar) com as transcrições (Whisper turbo + VAD).
As fotos ficam em `projeto/assets/fotos/` já em 16:9 com o mapa de profundidade; autor e licença de cada uma em `_creditos.json` e nos créditos do vídeo.

## O que falta confirmar
1. **Quem fala em cada áudio.** Assumi "Olá a todos…" = Paulin Bacana e "Para fechar…" = Vinnycius; o áudio dos conflitos ficou sem nome. Troca em `NOMES`, no topo do `timeline.js` (aparece na identificação de cada parte e nos créditos), e renderiza de novo só os trechos com nome (≈ 29–35 s, 120–126 s, 212–217 s e os créditos).
2. **A parte do Paulin sobre Etiópia, Eritreia, Quênia, Senegal e Marrocos**: não está em nenhum áudio. Se existir, mandar o áudio que vira capítulo.
3. **Crédito da voz do ElevenLabs** nos créditos finais: deixei por transparência; se o professor não exigir, dá pra tirar em `creditos.js`.
4. Ouvir no celular/caixa de som (a mixagem foi conferida por transcrição e medição: fala clara, −16 LUFS).
