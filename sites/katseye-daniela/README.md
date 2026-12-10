# Daniela · KATSEYE: fan site (estudo, nunca case)

Pedido do Davi (10/12/2026): "site da banda KATSEYE com destaque da Daniela, usando Profitize e React Bits, com alguma interação com a música do vídeo". Vídeo de referência: edit do TikTok de @frizzaudioz com "Gabriela" (KATSEYE), onda neon rosa no meio e cortes no ritmo.

**É fan site não oficial.** Artista real, música de terceiros: **não vender, não postar, não usar como case.** Serve de estudo e de base se aparecer artista, banda, DJ ou escola de dança.

## O que tem (3 WOWs)
1. **Palco que dança com a música** (Profitize *Bounce*: pessoa no centro com cartões em órbita + *Kromo*: nome gigante atrás do retrato; React Bits *TextPressure*). "DANIELA" em fonte variável incha com o grave da música e com o dedo; a cada batida do 3-3-2 sai uma onda pelas letras; os cartões dos números pulam na batida; a onda neon rosa do edit de referência é desenhada ao vivo pelo áudio. **Disco em forma de rosa** (o vinil 7" de Gabriela é cortado em rosa): toque = play/pausa, arrastar em círculo = volta/avança a música com som de scratch.
2. **Faça o seu edit** (vem do próprio vídeo de referência): 19 s de Gabriela, cada toque corta pra próxima foto da Daniela; no tempo do 3-3-2 a foto ganha cor e "soco" de zoom, fora fica preto e branco. Pista com as batidas chegando, placar (cortes, no tempo, melhor sequência) e **"Assistir meu edit"** que repete os cortes no tempo exato com a música.
3. **A novela da Daniela** (o clipe de Gabriela homenageia telenovelas; React Bits *ScrollStack*): 6 capítulos que se empilham na rolagem, título sublinhado em rosa, número do capítulo pisca na batida. Depois **o elenco** (React Bits *ChromaGrid*): foto do grupo em preto e branco, a cor volta onde o dedo passa (e o círculo cresce com o grave).
Extra: pétalas de rosa no toque (React Bits *ClickSpark*).

## Ritmo
Medido no áudio (`ferramentas/preparar_audio.py` explica): **144,65 bpm, padrão 3-3-2 em colcheias, fase 0,59 s**. As batidas do jogo e do palco saem dessa grade (`BPM`, `FASE`, `PADRAO` no topo do script). Áudio tocado por Web Audio a partir do base64 (sem `fetch`, que o app bloqueia em data URL).

## Fatos usados (conferidos na busca em 10/12/2026)
Nasceu em 1º/07/2004 em Atlanta; raízes cubanas; dancesport desde criança; a mãe foi a 1ª cubana campeã mundial de dança de salão (Wikipédia); top 10 do *So You Think You Can Dance: The Next Generation*; KATSEYE formada em nov/2023 no *Dream Academy* (HYBE x Geffen, 20 finalistas → 6); "Gabriela" (20/06/2025, EP *Beautiful Chaos*) tem o 1º verso em espanhol do grupo, cantado pela Daniela; #21 na Billboard Hot 100; 2 indicações ao Grammy 2026 (Artista Revelação e Melhor Performance Pop de Duo/Grupo); 1 bilhão no Spotify (out/2026); Manon em pausa desde fev/2026. Fontes: Wikipédia (via busca), Variety, Korea Times, Hollywood Reporter.

## Arquivos
- `index.html`: o site (dados no topo do script, bloco `DADOS · TROQUE AQUI`)
- `img/`: fotos do Wikimedia Commons (licença livre, crédito no rodapé) + `fotos.js` (gerado)
- `ferramentas/preparar_fotos.py` + `fotos.json`: converte as fotos e grava `img/fotos.js`
- `ferramentas/preparar_audio.py <video.mp4>`: grava `audio/gabriela.js` (**fora do git**: música de terceiro)
- `ferramentas/arquivo_unico.py <saida.html>`: prévia num arquivo só (fora do git, leva a música)

## Falta
- Davi abrir no celular e ouvir (o ritmo do jogo foi medido; confirmar que "no tempo" bate com o ouvido).
- Mais fotos da Daniela: o Commons limitou o download (429); a lista está em `ferramentas/fotos.json`.
