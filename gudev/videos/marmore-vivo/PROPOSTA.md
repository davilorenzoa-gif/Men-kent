# MÁRMORE VIVO: proposta de direção criativa (13/12/2026)

Vídeo da GuDev com a linguagem das estátuas. **Ainda não produzido**: isto é a fase 1 do briefing (pesquisa + direção). Produção começa quando o Davi aprovar.

## 1. Objetivo
Reels/TikTok vertical de ~38 s que faz parar de rolar e vende a ideia "seu negócio precisa ser encontrado". Público: dono de comércio local. CTA: @gudev.ofc / WhatsApp.

## 2. O que já usamos (memória)
- **"Construindo o próximo passo"** (21/11, `../proximo-passo/`): estátuas recortadas em tom de mármore, preto e branco, filósofo com notebook, mãos da Criação de Adão, cérebro entre mãos, aperto de mão em retícula, estátua olhando pra cima com feixe de luz. Tudo **2D chapado** (recorte + mola). Foi o que deu certo de linguagem.
- **Comercial da Andrade** (17/11): estátua de aço entre colunas, vento em toda aproximação.
- **DK Utilidades** (Vídeos Davi): filósofo de mármore em fundo verde; lição: recorte próprio em numpy, o `chromakey` do ffmpeg come o mármore.

## 3. Referências novas
**Pasta do Davi no Pinterest ("uyyy", salvas hoje, lidas pelo Zapier):**
1. David de terno, óculos escuros, café e Financial Times, notebook na mesa de mármore (luz de janela, sépia) → *estátua vivendo o presente*.
2. Mãos de mármore segurando um cérebro (fundo verde) → *ideia na mão*.
3. Estoico musculoso no celular com notificação vermelha (fundo preto) → *a tela acende o mármore*.
4. Filósofo de barba no notebook, mão no queixo (fundo verde, frontal).
5. Filósofo de perfil digitando no notebook, mão no queixo (fundo verde).
+ as 2 que ele mandou no chat: filósofo sentado lendo livro (preto) e estátua escura digitando com a **luz roxa da tela** no rosto.

**Pesquisa (web):**
- *Valentino "Interferenze"* (2026): fragmentos clássicos gigantes (mão, cabeça) num depósito industrial: **escala + lugar errado**.
- *Café San Marco* (2026): estátuas venezianas inseridas por IA em filmagem real.
- *Lucio Arese, "Les Dieux Changeants"*: esculturas 3D em fundo preto com **uma luz que se move por estátua**; mármore que se parte em dezenas de milhares de lascas.
- Tutoriais de fratura (Rookies): **névoa volumétrica** é o que tira a cara de CG; poeira saindo das lascas vende o impacto.

**O que fica de cada uma:** uma luz que anda (Arese), escala errada (Valentino), a tela iluminando a pedra (pin 3 + roxo do Davi), névoa e poeira em todo plano.

## 4. Ideia central
> **"Há 2.000 anos, quem queria ser lembrado virava estátua. Hoje, precisa ser encontrado."**

As estátuas não são enfeite: são o negócio parado no tempo. A luz de uma tela acorda o mármore. No clímax o busto racha, e **as rachaduras se enchem de laranja (kintsugi)**: o veio laranja é a GuDev. O mármore não quebra, fica mais valioso.

Identidade própria (diferente do Próximo passo): **mármore quente em preto profundo, luz de tela roxa-anil + veio laranja GuDev**, névoa volumétrica, câmera sempre em movimento. Nada de P&B chapado.

## 5. Música
Faixa do vídeo do Davi (slowed, 38,1 s, de terceiro: orgânico ok, anúncio pago só com licença).
Medido aqui: ~108 bpm, frase de 4,45 s; entra forte em **~7 s**; acentos em **9,75 · 14,2 · 18,65 · 23,1 · 27,5 · 32,0 · 36,4 s**; **respiros em ~19 s e ~28 s**. Os cortes caem nesses pontos.

## 6. Roteiro visual (9:16, 38 s)
| Tempo | Cena | Câmera | Fonte |
|---|---|---|---|
| 0–2,2 | Preto, névoa. Um feixe de luz desce e acha um busto romano que sai da fumaça | órbita lenta 30° + aproximação | **3D real** (Poly Haven) |
| 2,2–7 | "Há 2.000 anos, / quem queria ser lembrado / virava estátua." Travelling entre colunas até o filósofo lendo | travelling lateral, colunas em primeiro plano | 3D (colunas) + pin 2.5D |
| ~7 (entra a música) | **Match cut:** a página do livro vira a tela de um notebook; a luz roxa acende o rosto | push-in rápido | pin roxo + Flow |
| 7–9,75 | "Hoje, / precisa ser encontrado." | | tipografia |
| 9,75–18,6 | Estátuas no presente, uma por acento: estoico no celular ("Oi, vi seu site."), David lendo o jornal (manchete: "SEU NEGÓCIO APARECEU NO GOOGLE"), filósofo no notebook com **Katraka / Andrade / Péçaí** na tela, mãos com o cérebro que vira wireframe de site | cada plano com parallax 2.5D + luz da tela que pulsa no tempo | pins + Depth Anything + Flow |
| ~19 (respiro) | Silêncio. Close do busto 3D, **uma rachadura atravessa o rosto** | dolly lento até o olho | 3D |
| 19–27,5 | O busto estilhaça em lascas; dentro, luz laranja; as lascas viram janelas de site e a câmera passa entre elas | atravessar | 3D (fratura) |
| ~28 (respiro) | As lascas voltam e remontam o busto com **veios laranja (kintsugi)** | órbita de 180° | 3D |
| 28–38 | "Sites que vendem." → logo GuDev em mármore com veio laranja → @gudev.ofc · WhatsApp | recuo + subida | 3D + tipografia |

Texto: Instrument Serif itálico nas palavras de emoção + sans grande (a mesma mistura do logo). Nenhuma avaliação, número ou cliente inventado; o "Oi, vi seu site." é genérico, como no Próximo passo.

## 7. O que é 3D, o que é IA, o que é 2.5D
| Elemento | Como | Status |
|---|---|---|
| Busto romano, órbita, racha, estilhaça, kintsugi | **Three.js** + `marble_bust_01` do **Poly Haven (CC0, scan real)** + HDRI `studio` | **testado hoje** (`teste-busto-3d.jpg`: órbita, close no cabelo e na orelha aguenta) |
| Colunas, névoa, feixe, poeira | Three.js procedural + névoa volumétrica no shader (raymarch curto) | a fazer |
| Estátuas dos pins | recorte (fundo verde → numpy; preto → BiRefNet) + **Depth Anything V2** (já usado no vídeo do Beto Carrero) = câmera 2.5D de verdade, não zoom chapado | a fazer |
| Estátua digitando / virando a cabeça | **Google Flow (I2V), gerado pelo Davi** a partir dos pins; prompts abaixo | depende do Davi |
| Telas dos sites | gravação dos sites com relógio controlado (`cidade-invisivel/projeto/capturar-sites2.js`) | pronto pra usar |
| Interface/tipografia | GSAP / HyperFrames | pronto |
| Som | trilha do Davi + efeitos sintetizados (vento nos movimentos, rachadura, estilhaço, tilintar do kintsugi) | a fazer |

## 8. Ferramentas citadas no briefing: o que é real
- **Poly Haven, Three.js, GSAP, HyperFrames, ffmpeg, Depth Anything, Pinterest (Zapier)**: disponíveis e já usados.
- **Google Flow**: existe, mas só o Davi gera (não tenho acesso). Eu escrevo os prompts e encaixo os clipes.
- **Ghost**: não achei ferramenta com esse nome aqui. O que existe são os efeitos *Ghost Cursor* e *Ghost Fibers* do React Bits (fumaça/fibras de luz): dá pra usar a fumaça na abertura.
- **Muse**: não tem aqui.
- **Fable**: é nome de modelo da Anthropic, não ferramenta de vídeo ou 3D.
- **Akool** (vídeo por IA): conectado, mas a API só funciona com assinatura (recusou no ORBIT). **MotionSites `make_video`**: só com plano Studio (não temos).
- **Estátua 3D sentada com notebook**: não tem grátis com licença boa. Por isso: busto 3D real para os planos de câmera livre e os pins em 2.5D para as cenas do presente.

## 9. Prompts pro Google Flow (Davi gera, 8 s, vertical)
1. **Filósofo digitando (pin 5):** *Hyper-realistic white marble statue of a bearded Greek philosopher typing on a silver laptop, seated at a marble desk, the laptop screen casts a soft violet light on his face and beard, he slowly lifts his gaze toward camera, dark studio with drifting fog and dust in a single overhead light beam, slow dolly-in, 35mm, shallow depth of field, cinematic, no text.*
2. **Estoico no celular (pin 3):** *Muscular marble stoic statue sitting on a stone block looking at a smartphone, the phone screen lights up and glows warm orange on the marble, tiny dust particles float, the statue turns its head slightly, pitch-black background, slow orbit from left to right, anamorphic, photoreal marble with veins, no text.*
3. **Livro vira notebook (pin do chat):** *A seated marble philosopher reading an open marble book in a dark hall, the book slowly morphs into a glowing laptop, violet screen light spreads across his face, fog, volumetric light from above, locked camera then slow push-in, cinematic, no text.*
4. **Mãos com cérebro (pin 2):** *Two marble hands holding a marble brain against a black background, thin orange light lines trace across the brain like circuitry, slow 90-degree orbit, macro lens, dust, no text.*

Regra pra todos: fundo preto ou verde liso, sem texto, sem logo, 1080×1920.

## 10. Ritmo e som
Corte só em acento ou respiro da música. Vento em toda órbita e aproximação (padrão do Davi). Nos respiros (~19 s e ~28 s): a música abafa (passa-baixa) e entra o som da pedra: rachar, estilhaçar, lascas voltando. Kintsugi = tilintar metálico. Volume final por volta de −14 LUFS.

## 11. Antes de chamar de pronto
Cada plano visto quadro a quadro; se um plano 2.5D esticar a borda, refaz; se o Flow não vier bom, o plano vira 3D ou 2.5D. Prévia em 1080×1920 + versão 4K. Pins são de terceiros (provavelmente IA): post orgânico ok; **anúncio pago só trocando por imagem própria**.
