# Como escrever prompt pra Wan 2.2

Base: o system prompt **oficial** do prompt extender da Wan 2.2 (`wan/utils/system_prompt.py`, versões T2V e I2V em inglês e chinês). É o que a própria equipe da Wan usa pra transformar um pedido curto num prompt bom. A doc do ComfyUI também aponta o "Wan2.2 Prompt Guide" oficial (alidocs.dingtalk.com, não acessível daqui).

## Regras oficiais de T2V (texto → vídeo)

1. **Inglês**, 60 a 200 palavras.
2. Não mudar o sentido (sujeito, ação). Acrescentar **no máximo 4** ajustes estéticos desta lista fechada:
   - Hora: `Day time`, `Night time`, `Dawn time`, `Sunrise time` (sem indicação → Day time)
   - Fonte de luz: `Daylight`, `Artificial lighting`, `Moonlight`, `Practical lighting`, `Firelight`, `Fluorescent lighting`, `Overcast lighting`, `Sunny lighting` (dizer de onde vem: janela, luminária…)
   - Intensidade: `Soft lighting`, `Hard lighting`
   - Tom: `Warm colors`, `Cool colors`, `Mixed colors`
   - Ângulo da luz: `Top lighting`, `Side lighting`, `Underlighting`, `Edge lighting`
   - Plano: `Medium shot`, `Medium close-up shot`, `Wide shot`, `Medium wide shot`, `Close-up shot`, `Extreme close-up shot`, `Extreme wide shot`
   - Ângulo de câmera: `Over-the-shoulder shot`, `Low angle shot`, `High angle shot`, `Dutch angle shot`, `Aerial shot`, `Overhead shot` (**se o prompt já descreve movimento de câmera, não pôr ângulo**)
   - Composição: `Center composition`, `Balanced composition`, `Right-heavy composition`, `Left-heavy composition`, `Symmetrical composition`, `Short-side composition`
3. Detalhar o sujeito (aparência, quantidade, pose) **sem inventar sujeito novo** (não pôr gente numa cena de paisagem/produto). Detalhar o fundo.
4. **Nada de frase de clima** ("cheio de energia", "atmosfera sofisticada"). Só o que a câmera vê.
5. **Descrever o movimento do começo ao fim.** Se não há ação, criar uma (e mexer o fundo: nuvem, folha, poeira, reflexo).
6. Estilo não realista (anime, ilustração) vai **no começo**; aí não se usa vocabulário de cinema.
7. Céu: descrever azul limpo pra evitar estouro.

Ordem que funciona (a mesma dos exemplos oficiais):
```
[estilo, se não for realista]. [até 4 tags estéticas]. [sujeito + detalhes]. [ação do início ao fim].
[movimento de câmera]. [fundo e o que se mexe nele]. [bloco de continuidade do projeto].
```
Exemplo oficial (trecho): *"Edge lighting, medium close-up shot, daylight, left-heavy composition. A young girl around 11-12 years old sits in a field of tall grass, with two fluffy small donkeys standing behind her… Sunlight bathes the field…"*

## Regras oficiais de I2V (imagem → vídeo)

1. **No máximo ~100 palavras**, inglês.
2. **Só o que se move.** O que já está na imagem não precisa ser descrito de novo (o guia manda remover descrição estática).
3. Manter e reforçar o movimento de câmera: "the camera pans up", "the camera moves from left to right", "the camera pulls back".
4. Se o pedido é só uma ação ("dançando"), ligar ao sujeito da imagem ("a moça dança").
5. Sem prompt, o modelo imagina o movimento sozinho a partir da imagem (com prompt extension).

Exemplos oficiais: *"The camera pulls back to show two foreign men walking up the stairs."* · *"A model car moves on a wooden board, traveling from right to left across grass and wooden structures."* · *"The camera moves left, then pushes forward to capture a person sitting on a breakwater."*

## Movimento de câmera (vocabulário que a Wan entende bem)

Use frases completas e simples, uma por clipe (no máximo duas encadeadas com "then"):

| Quer | Escreva |
|---|---|
| aproximar | `The camera slowly pushes in toward …` / `dolly in` |
| afastar e revelar | `The camera slowly pulls back to reveal …` |
| seguir | `The camera tracks alongside the car at the same speed` |
| girar em volta | `The camera orbits slowly around … from left to right, keeping it centered` |
| subir/descer | `The camera rises / descends slowly from … toward …` (crane) |
| panorâmica | `The camera pans from left to right across …` |
| inclinar | `The camera tilts up from the base to the top of …` |
| parada | `The camera holds a locked-off position` / `static camera` |
| foco | `slow focus pull from … to …`, `shallow depth of field` |

Velocidade: `slowly`, `steadily`, `gradually` dão movimento limpo. Pressa e corte rápido se fazem **na edição** (speed ramp), não no prompt.

## Negativo

O padrão oficial (em chinês no repo; tradução do exemplo oficial do Diffusers):

> Bright tones, overexposed, static, blurred details, subtitles, style, works, paintings, images, static, overall gray, worst quality, low quality, JPEG compression residue, ugly, incomplete, extra fingers, poorly drawn hands, poorly drawn faces, deformed, disfigured, misshapen limbs, fused fingers, still picture, messy background, three legs, many people in the background, walking backwards

Somar por nicho, curto: carro `warped wheels, bent car body, extra cars`; arquitetura `bent columns, melting walls, warped windows, floating beams`; produto `warped glass, extra bottles, label text`; sempre que não quiser letra: `text, logo, watermark`.

Lembrete: o `generate.py` oficial **não aceita negativo** (usa o padrão). Negativo próprio só em ComfyUI, API ou Diffusers.

## Lições da GuDev que valem igual aqui (do `gudev/05`)

- **Não pedir texto, logo, letreiro, site ou interface** no prompt. IA de vídeo embaralha letra. Texto entra na edição. Placa/letreiro real: trocar depois por rastreio (como no letreiro da Péçaí).
- Clipe de 5 s tem uns 2 s realmente bons. Planejar a duração final contando com o corte.
- Em vídeo de carro, carro é real (foto/3D) no site; em vídeo de IA, conferir rodas e logotipo quadro a quadro.

O `scripts/wan_plan.py` aplica essas regras como avisos (linter).
