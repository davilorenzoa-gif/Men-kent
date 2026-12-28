# Sistema Velocity
Edits estilo After Effects feitas por código. Você troca vídeos, música e um JSON; o motor é o mesmo.
**Começar pelo `CLAUDE.md` da pasta** (ordem de leitura, gosto do Davi, bibliotecas, lições). Teste rápido em sessão nova, só com material nosso: `npm i`, os `pip` abaixo e `bash ferramentas/previa.sh` (~1,5 min, prévia de 5 s).

Feito em 27/12/2026 a partir de duas edits do @marcin_future estudadas quadro a quadro (só a linguagem: nada do material nem da assinatura dele). Primeira edição: Jason 8.0 (`configuracoes/jason.json`).

**Vídeo, música, quadros e modelos nunca entram no repo** (é público): ficam em `public/`, `saida/`, `modelos/` e `cache/`, todos no `.gitignore`.

## Edição nova, em 6 passos
```bash
npm i && pip install opencv-python-headless numpy scipy librosa onnxruntime faster-whisper
mkdir -p modelos public       # yunet.onnx (OpenCV Zoo, MIT) e dav2.onnx (Depth Anything V2 SMALL, Apache 2.0; os maiores são proibidos pra uso comercial)
python3 ferramentas/musica.py musica.mp3 public/marcadores.json           # BPM, batidas, bumbo, caixa, mudanças + gráfico. Errou? passar fase e bpm no fim
cp configuracoes/jason.json configuracoes/<nome>.json                      # trocar fontes, planos, textos, marca; pôr no EDICOES do src/Root.tsx
python3 ferramentas/legendas.py cena.mp4 legendas.json pt                  # só se tiver fala: palavra por palavra
python3 ferramentas/preparar.py configuracoes/<nome>.json [ids]            # ~1 a 2 min
python3 ferramentas/som.py configuracoes/<nome>.json
node ferramentas/quadros.mjs <nome>-quadrado folha.jpg 5.6-6.2:12 0.3 6     # olhar os impactos antes de renderizar
node ferramentas/render.mjs <nome>-quadrado saida/<nome>.mp4                # ~1,5 min em 4 núcleos
python3 ferramentas/conferir.py configuracoes/<nome>.json saida/<nome>.mp4
```
Composições: `-quadrado` (1080×1080), `-vertical` (1080×1920) e as duas com `60` no fim. `catalogo` mostra as 42 transições em fila, com número e nome. `npm run estudio` abre a linha do tempo no navegador.

## O JSON
- **Plano:** `b` = batida (aceita 8.5) ou `t` = segundo; `fonte`, `de`, `ate` em quadros da fonte (`fontes` aceita vídeo ou pasta de quadros); `entra` = transição; `camera.zoom` [começo, fim] sempre em volta dos olhos; `velocidade` = `[[posição, %]...]`, ex. `[[0,100],[0.22,250],[0.6,55],[1,120]]`.
- **Novos de 28/12:** `alvo`, `obturador` por plano, `tremor`, `camera.trava`, alças Bézier em `velocidade`, texto `batida` e `preso` (tabela no `EFFECTS-LIBRARY.md`).
- **Extras do plano:** `dof` (fundo desfocado), `pb` [de, até, s], `seletivo` (só a pele em preto e branco), `estrela` [s, força] no olho, `golpes` (batidas com pancada), `fagulhas`, `respira` (luz pulsando), `sirene`, `limpa` (compressão), `casar` [luz, cor] da pele.
- **Textos:** `curva` (arco letra por letra), `brasa` (partículas viram letra 3D), `marca` (metal preso ao corpo).
- **Geral:** `grade`, `obturador` (graus), `fxTotal` (1 = cheio, 0,5 = metade de todos os efeitos), `marca` (assinatura), `poeira` (fontes com sujeira de filme), `som.volumes`.

## Estudar uma referência
`python3 ferramentas/estudar.py ref.mp4 pasta/` mede tudo que dá; `python3 ferramentas/estudar.py comparar a/relatorio.json b/relatorio.json` põe lado a lado.

## Pastas
`src/transicoes` (42, cada uma com o lado que sai e o que entra) · `src/shaders` (GLSL: turbulência, líquido, riscos, fatias, lente, gibi, bloom, raios, vazamento de luz, grão) · `src/efeitos` (curvas, câmera, textos, assinatura) · `src/componentes/Palco.tsx` (motor) · `ferramentas` (Python e Node) · `configuracoes`.

## O que as referências ensinaram (medido)
- Corte a cada ~18 quadros (30 fps); abertura de 5 s quase sem corte, drop aos ~6 s, assinatura de ~3 s.
- Todo plano **nasce grande e borrado, assenta em 6 a 8 quadros, deriva e nos últimos 4 já antecipa o próximo**. A transição é o mesmo gesto dos dois lados do corte.
- Drop: 6 quadros de riscos verticais → 1 branco → volta da distorção em preto e branco → a cor entra em ~12 quadros.
- Antes do drop, um plano só, aproximação lenta e **uma palavra** em brasa. Nunca a mesma transição duas vezes seguidas.

## Sincronia (27/12/2026, "as batidas tão meio atrasadas")
A grade estava certa (erro de 0 a 10 ms); o atraso era do que se VÊ e OUVE. Regras que já estão no motor:
- `adianta` (0,042 s): a imagem chega 1 quadro antes do som. Atrasada o olho percebe, adiantada não.
- `assenta` (0,7): encurta a volta das transições. A cena tem que estar legível em ~100 ms.
- Cortar no bumbo cheio; no contratempo só um `golpes` (pancada de luz e zoom).
- `velocidade` começa rápida **no corte** (280% → 55%); pico aos 22% da cena soa atrasado.
- Grave sintetizado com ataque de 1 ms e curto; o do drop chegava no pico 212 ms depois do bumbo. Sopro termina antes da batida.
- `conferir.py` mede contra o ataque real da música: média tem que dar entre -20 e -40 ms.

## Lições
- **WebGL na nuvem:** um navegador com várias abas engasga (um processo de GPU só). `render.mjs` abre um navegador por núcleo.
- Borrão de movimento = até 40 instantes somados dentro do obturador (220°). Serve pra qualquer transição sem truque.
- Desfocar o fundo: tirar o corpo da conta do desfoque, senão faz halo.
- Clipe pronto da internet vem com poeira de filme em cima: `poeira` tira o que só existe num quadro.
- Quem não tem fala não ganha legenda inventada como fala: no Jason, o texto é nosso.

Remotion é grátis pra pessoa física e empresa de até 3 pessoas; acima disso é pago.
