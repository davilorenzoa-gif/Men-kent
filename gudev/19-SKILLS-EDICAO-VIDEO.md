# 19 · Skills e ferramentas de edição de vídeo (GitHub, 16/12/2026)

Pedido do Davi: "pesquisa no GitHub todas as skills que a gente vai usar, inclusive pros vídeos da minha irmã (edits de TikTok). Você não sabe fazer slow motion, não ficou legal."
Método: busca na API do GitHub (por estrelas), clonei os candidatos numa pasta temporária e li `SKILL.md`, README, licença e dependências. **Nada foi instalado no repo ainda.**

## 1. Por que o slow motion da KATSEYE v2 ficou ruim
- Usei o `minterpolate` do ffmpeg (`mi_mode=mci`). Ele estima movimento por **blocos**: em dança (braço cruzando corpo, cabelo, roupa solta) ele erra o bloco e aparece **borrão derretido, contorno duplicado e "geleia"**. Em 90–180 fps parece liso parado, mas em movimento rápido entrega o defeito.
- O padrão dos edits bons (Twixtor, Speed Warp do DaVinci, Optical Flow do CapCut/Premiere) é **fluxo óptico de verdade / IA**. O equivalente aberto é o **RIFE**.
- Além da ferramenta, faltou ofício:
  - Slow só no **momento forte** (impacto, giro, olhar), não no clipe todo.
  - Rampa com curva: 1,0x → 0,3–0,4x em ~0,3 s com saída suave **antes** do momento, segura, volta acelerando. Tempo da rampa em batidas (146 bpm = 0,41 s por batida).
  - O trecho consumido do vídeo original é a **integral** da curva de velocidade, não tempo × velocidade (por isso o corte "anda" pro lugar errado).
  - **Desfoque de movimento** nos trechos rápidos (obturador ~180°) vende a rampa; slow sem ele parece engasgo.
  - Fonte de 24/30 fps com desfoque forte ou corte de câmera no meio interpola mal: escolher plano com movimento limpo e **sem corte** dentro do trecho (PySceneDetect acha).

## 2. O que vale a pena (ordem de prioridade)
| # | O quê | Licença | Pra quê | Situação |
|---|---|---|---|---|
| 1 | **RIFE** · `nihui/rife-ncnn-vulkan` (1,1 mil ⭐, binário com modelos até v4.6, 431 MB) e `hzwer/Practical-RIFE` (modelos 4.2x mais novos, PyTorch) | MIT | **Slow motion de verdade** (2x, 4x, 8x) e rampas | **Testado em 16/12 (ok do Davi), funciona aqui na CPU.** Ver seção 5 |
| 2 | **FILM** · `google-research/frame-interpolation` (3,1 mil ⭐) | Apache-2.0 | Interpolar **movimento grande** (onde o RIFE quebra); mais lento | Reserva do RIFE |
| 3 | **vidmoat/skills** (60 skills) | Apache-2.0 (código) + CC BY 4.0 (texto, pede crédito) | Ofício escrito: `speed-ramps`, `beat-sync`, `music-video-editor`, `music-montage`, `camera-motion`, `colour-grade`, `seamless-loop`, `highlight-reel`, `shortform-strategist`, `trailer-editor` | Os comandos são do editor fechado deles (Vidmoat); **aproveitar as regras**, executar com ffmpeg/nosso motor. Melhor como referência no `Vídeos Davi/` do que instalada |
| 4 | **guigulaoshi/music-video-director-skill** (`mvd`) | MIT | Edit de música: batida e estrutura (librosa), letra no tempo (Whisper/stable-ts), cortes (PySceneDetect), lista de cortes que o agente monta e **valida** (pega trecho repetido) antes de renderizar | Bom pros edits da irmã. Instalar em pasta própria e testar num edit |
| 5 | **AskEditor/ai-video-editing-skills** (41 efeitos) | MIT | `words-behind` (palavra gigante **atrás da pessoa**, cabelo na frente), `glitch`, `transitions`, `punch-in`, `freeze-point`, `grade`, `stickers`, `retro-overlay` | Feito pra vídeo falado, mas o `words-behind` e as transições servem direto em edit |
| 6 | **RobustVideoMatting** (9,7 mil ⭐) | GPL-3.0 | Recortar a pessoa em **vídeo** (texto atrás, troca de fundo) sem tremer como recorte quadro a quadro | Usar como ferramenta, não misturar o código em site |

## 3. O que não vale
- `Melvynx/video-agent-skills`: vídeo falado em estilo "papel", ligado a curso pago e ao app Treg.
- `nateherkai/herk-edit-kit` (790 MB): é HyperFrames + cortar silêncio de vídeo falado; o HyperFrames a gente já tem.
- `Vincentwei1021/video-shotcraft`: promo de produto em Remotion; 27 mil estrelas em pouco tempo, número suspeito.
- `Clipwing/skills`: converte pra After Effects (a gente não usa).
- `video2x`, `REAL-Video-Enhancer`, `flowframes`: programas com janela/GPU; o miolo deles é o mesmo RIFE.

## 4. Receita nova de slow motion (aplicar no próximo edit)
1. Achar o momento forte e checar que o trecho não tem corte (PySceneDetect).
2. Interpolar **só esse trecho** com RIFE (4x ou 8x).
3. Montar a rampa pela curva (integral da velocidade), com início e fim nas batidas.
4. Desfoque de movimento nos trechos acelerados (`tmix`/média de quadros do próprio RIFE).
5. Comparar lado a lado com o `minterpolate` num print de quadro do meio do movimento antes de entregar.

Fontes: busca da API do GitHub (16/12/2026), repositórios lidos no clone; [guia RIFE × FILM](https://www.apatero.com/blog/rife-vs-film-video-frame-interpolation-comparison-2025), [wiki de modelos do ComfyUI](https://comfyui-wiki.com/en/models/frame-interpolation/frame-interpolation), [velocity edit no Filmora](https://filmora.wondershare.com/video-effect/tip-to-create-video-with-velocity-edit.html).

## 5. Teste do RIFE na KATSEYE (16/12/2026)
- Montagem (por sessão; o ambiente não tem isso no setup script): `apt-get update && apt-get install -y mesa-vulkan-drivers` (Vulkan de CPU, lavapipe) + zip `rife-ncnn-vulkan-20221029-ubuntu.zip` do release do `nihui/rife-ncnn-vulkan` (431 MB, MIT, modelos até v4.6).
- Comando: `VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json ./rife-ncnn-vulkan -i quadros -o saida -m rife-v4.6 -n <total de quadros> -g 0` (`-n` = 4x os quadros de entrada pra 4x mais lento; o v4.6 aceita qualquer múltiplo).
- Velocidade: 36 quadros → 144 em recorte 324×576 levou **1 min 43 s** (~0,7 s por quadro gerado, 4 núcleos). Em 1080×1920 deve ser ~10x isso: interpolar no tamanho do recorte e ampliar depois, e **só os trechos de slow**.
- Resultado (coreografia em 2:57 do clipe, 4x): o `minterpolate` deixa **fantasma** (dançarina do fundo vira borrão duplo, vestido e cabelo viram mancha); o RIFE segura contorno de perna, vestido e cabelo. A fonte é 576p e já borrada, então o RIFE não cria nitidez: pra ficar cristalino, RIFE **e depois** Real-ESRGAN.
- Vídeo de comparação foi entregue na conversa (fora do repo: clipe oficial de terceiro).

## 6. Velocity e "PNG que vira a cena" (16/12/2026)
- **Velocity** = curva de velocidade com um ponto por batida (CapCut: Velocidade → Curva → Personalizar), lento entre as batidas e rápido chegando na batida, com slow suave (fluxo óptico/RIFE). Em cada batida: keyframe de zoom e ~3° de rotação, flash branco fraco. Números que funcionaram: 0,28x / 2,6x, pico 45 ms antes da batida.
- **PNG que vira a cena**: o recorte é sempre o **1º quadro da próxima cena**, no mesmo lugar e tamanho; ele entra (de baixo ou de cima), para, segura um instante e no pum a cena começa estourada de branco com a pessoa exatamente onde o PNG estava. Recorte de um quadro aleatório não faz sentido (correção do Davi).
- Código: `Vídeos Davi/2026-12-katseye-gabriela/v3/velocity.py`.

## 7. Batida e transição que não parecem "estranhas" (26/12/2026, SVJ 2.0)
- **Skill lida e usada:** `jackiezheng1318-hash/beat-locked-vlog-editor` (MIT, só numpy + ffmpeg; não instalada, o método basta). Ideias que ficaram: usar batida **medida**, cortar no **bumbo**, conferir no **arquivo pronto** (90% dos cortes a ±40 ms). O detector de corte dela não enxerga transição com borrão nem clarão, então serve pra corte seco.
- `chintux-car-edits-skill` e `tiktok-edit-skill` não foram lidas (acesso bloqueado na sessão).
- **Regra principal: a velocidade tem que continuar.** Se a câmera entra num plano, o próximo começa **ainda entrando**, na mesma direção e freando depois. Chicote: os dois planos pro mesmo lado. Medir com `sentido.py`; "INVERTE" = refazer.
- Match cut só vale com mesmo ponto, tamanho **e giro**; roda pra roda se troca no pico do giro.
- Luz de transição: núcleo quente no objeto, bordas escuras, some em ~3 quadros. Chapa de cor por cima da tela parece filtro. Círculo que abre parece PowerPoint.
- Batida sem corte também pede resposta: o carro avança ou a câmera dá um passo, sem tremer.
- Fontes: [chicote](https://nofilmschool.com/how-to-do-a-whip-pan), [match cut](https://www.adobe.com/creativecloud/video/discover/match-cut), [corte na batida](https://cursa.app/en/page/beat-based-editing-in-capcut-syncing-cuts-transitions-and-motion-to-music).
