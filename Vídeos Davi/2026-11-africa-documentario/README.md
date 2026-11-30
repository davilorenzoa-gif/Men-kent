# África: entre crises e transformações (documentário, trabalho escolar)

Documentário de 7 min 22 s, 16:9, 1920×1080, 25 qps, feito por código a partir de 4 áudios do grupo.
Estética de reportagem especial: globo e mapas de satélite, manchetes reais, dados com fonte, fotos com profundidade (2,5D), legendas.

- **Vídeo final:** `africa-documentario.mp4` (versão leve, ~1,3 Mbps, boa para celular e para o repositório). A versão de alta qualidade para projetar (3 Mbps) não cabe no repositório: foi enviada direto pro Davi; dá pra gerar de novo com o comando no fim.
- **Roteiro completo (cena por cena, com segundos):** `ROTEIRO.md`
- **Projeto (para reeditar):** `projeto/`

## Os 4 áudios

| Parte | Áudio | Quem fala | Trecho usado | No filme |
|---|---|---|---|---|
| Abertura + I | `VID-20261129-WA0046.mp4` (103 s) | nome a confirmar | 3,15–101,37 s (corta "E aí, olá a todos" e o "Obrigado") | 6,9–18,1 s e 29,0–115,7 s |
| II | `VID-20261129-WA0027.mp4` (87 s) | nome a confirmar | 0,75–87,10 s (inteiro) | 120,5–206,9 s |
| III | `AUD-20261130-WA0004.m4a` (138 s) | **Paulin Bacana** | editado para 117 s (ver abaixo) | 208,4–325,4 s |
| IV | ElevenLabs "Para fechar…" (79 s) | **Vinnycius** (texto dele, voz do ElevenLabs) | inteiro | 331,0–409,6 s |

Nenhuma frase foi mudada, reordenada ou acelerada. Os 4 áudios são de 4 vozes diferentes (conferido com modelo de voz).
**Áudio do Paulin (30/11, 2ª versão do vídeo):** gravação com ruído de fundo grave; passou por redução de ruído espectral (perfil tirado dos primeiros segundos, que são só ruído).
Só saíram hesitações: o ruído antes de começar, "camponeses solares, não," (ele se corrige para "componentes solares"), um "Tri-" antes de "Tribunal Arbitral" e um começo repetido entre "na economia" e "e na transição energética"; pausas acima de 0,7 s viraram 0,45 s.
Script: `projeto/audio/editar_paulin.py` (os cortes estão listados no topo). Conferido transcrevendo o resultado.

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
| Paulin: pressão da União Africana por representatividade no Conselho de Segurança e nas instituições financeiras | **Confere**: a África não tem assento permanente; o Consenso de Ezulwini (UA, 2005) pede pelo menos 2 | Carta da ONU; União Africana |
| Paulin: cobranças por reparação e reconhecimento do colonialismo | **Confere**: 2025 foi o ano da UA dedicado a "justiça para africanos e afrodescendentes por meio de reparações" | União Africana |
| Paulin: China tentando conter a escalada entre Etiópia e Eritreia | **Confere**: enviados especiais da China a Etiópia, Eritreia, Djibouti e Egito em novembro de 2026; disputa ligada ao acesso da Etiópia ao Mar Vermelho | Al Jazeera, 24/11/2026 |
| Paulin: Quênia como destino de componentes solares chineses e exportações de energia limpa | **Confere**: US$ 576 milhões em células solares chinesas de jan. a out. de 2026 (cerca de US$ 5 milhões no mesmo período de 2025); painéis montados lá seguem para EUA, Egito e Indonésia | Bloomberg via pv magazine, 27/11/2026 |
| Paulin: o Tribunal Arbitral do Esporte devolveu ao Senegal o título da Copa Africana após a disputa com o Marrocos | **Confere**: a CAF deu a vitória ao Marrocos em março de 2026 (3 × 0); o TAS restabeleceu o 1 × 0 do Senegal em 24/11/2026; o Marrocos diz que vai recorrer | Insider Sport e The National, 25/11/2026 |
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
N=11050; for i in 0 1 2 3; do node render.js /tmp/q $((i*N/4)) $(((i+1)*N/4)) & done; wait
python3 audio/trilha.py musica.wav efeitos.wav
python3 audio/editar_paulin.py audio/originais/AUD-WA0004-paulin.m4a paulin.wav paulin_mapa.json
python3 audio/mix.py audio/originais/WA0046-ola-a-todos.m4a audio/originais/WA0027-conflitos.m4a paulin.wav audio/originais/elevenlabs-vinnycius.mp3 musica.wav efeitos.wav mix.wav
# versão leve (repositório): 2 passadas a 1150k; versão alta: troque por -b:v 3000k
ffmpeg -framerate 25 -i /tmp/q/%05d.jpg -vf hqdn3d=1.5:1.5:4:4 -c:v libx264 -b:v 1150k -maxrate 3000k -bufsize 6000k -preset slow -tune film -pix_fmt yuv420p -pass 1 -an -f null /dev/null
ffmpeg -framerate 25 -i /tmp/q/%05d.jpg -i mix.wav -map 0:v -map 1:a -vf hqdn3d=1.5:1.5:4:4 -c:v libx264 -b:v 1150k -maxrate 3000k -bufsize 6000k -preset slow -tune film -pix_fmt yuv420p -pass 2 -c:a aac -b:a 128k -shortest -movflags +faststart africa-documentario.mp4
```

Os áudios originais estão em `projeto/audio/originais/` (só o áudio, copiado sem reprocessar) com as transcrições (Whisper turbo + VAD).
As fotos ficam em `projeto/assets/fotos/` já em 16:9 com o mapa de profundidade; autor e licença de cada uma em `_creditos.json` e nos créditos do vídeo.

## O que falta confirmar
1. **Quem fala no "Olá a todos" (capítulo I) e nos conflitos (capítulo II).** Estão sem nome na tela. Troca em `NOMES`, no topo do `timeline.js`, e renderiza de novo só os trechos com nome (≈ 29–35 s, 120–126 s e os créditos).
2. **Crédito da voz do ElevenLabs** nos créditos finais: deixei por transparência; se o professor não exigir, dá pra tirar em `creditos.js`.
3. Ouvir no celular/caixa de som (a mixagem foi conferida por transcrição e medição: fala clara, −16 LUFS).
