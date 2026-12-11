# ORBIT AUDIO · Orbit One (conceito GuDev, 11/12/2026)

Marca **fictícia** de fones premium, pedida pelo Davi no briefing "ORBIT AUDIO — PREMIUM DIGITAL EXPERIENCE" com 4 vídeos do Google Flow. **Conceito, nunca case.**
Prévia no celular: https://claude.ai/artifact/Cqswfe93gy37H51acSz2Ng

Stack: React 19 + TypeScript + Vite, Three.js (fone 3D feito em código), GSAP + ScrollTrigger, CSS puro, Geist + Geist Mono (locais). Sem Lenis (rolagem nativa).

## A ideia
O fone é **um objeto 3D só, fixo atrás da página**, que muda de pose a cada seção (estrutura do Tecla do Profitize, recriada do zero, sem cópia). Os vídeos do Flow entram como filme (01), macro (02) e luz ambiente (topo e 06); nenhuma interação é vídeo.

| Seção | O que acontece |
| --- | --- |
| Abertura | 4 anéis de órbita acendem com o progresso real (fontes + 1º quadro do 3D + pôster); o fone se monta peça por peça |
| Hero | "SOUND WITHOUT / BOUNDARIES." com o fone **na frente** do título; arrastar gira com inércia, o cursor inclina e move a luz-chave; vídeo ambiente atrás |
| 01 The Sound | máscara redonda (o anel de luz) que cresce com a rolagem: close do logo → rotunda; frase acende palavra por palavra |
| 02 Engineered | **vista explodida presa à rolagem**: tampa, anel, driver, almofada e coroa se separam, rótulos presos às peças 3D. Depois, o vídeo macro abre por máscara |
| 03 Comfort | **arrastar o ajuste do arco**: a haste estica no 3D e as conchas pivotam. Depois, 3 stills do macro em máscara (couro, arco, coroa) |
| 04 Performance | **teste de silêncio**: Off/Ambient/Adaptive achata as ondas de luz e muda o anel; "Play" toca uma cidade sintetizada + música (a cidade some, a música fica); **girar a coroa** = volume e gira a coroa do 3D. Ficha só com o que se vê no filme; números deixados em branco de propósito |
| 05 Collection | Graphite / Ice / Cobalt trocam os materiais do 3D com giro e pulso do anel; arrastar para girar |
| 06 Experience | fenda de luz azul que abre o vídeo ambiente, "EXPERIENCE ORBIT." letra por letra, filme em tela cheia |

## Rodar
```bash
cd sites/orbit-audio
npm install
npm run dev
npm run build                                          # dist/ pro Netlify (base directory = sites/orbit-audio)
python3 scripts/single_file.py orbit-audio-arquivo-unico.html   # prévia num arquivo só (~1,9 MB, vídeos leves de 640 px)
bash scripts/prepare_assets.sh                         # refaz public/assets a partir de fontes/ (vídeos originais do Flow)
```

## Onde mexer
| O quê | Arquivo |
| --- | --- |
| Acabamentos (cores e brilho) | `src/data/product.ts` (`FINISHES`) |
| **Trocar pelo GLB real** | `src/data/product.ts` → `PRODUCT_GLB = './assets/orbit-one.glb'` (o GLTFLoader só carrega se tiver). Na prévia de arquivo único, embutir o GLB e usar `parse`, nunca URL (lição do Fio no `05`) |
| Peças do fone 3D | `src/three/headphones.ts` |
| Poses por seção (posição, giro, explosão; celular separado) | `src/three/stage.ts` (`POSES`) |
| Som do teste de silêncio | `src/lib/city.ts` |
| Textos | `src/sections/Story.tsx` e `Finale.tsx` |

## Antes de mostrar fora
- **Akool não gerou nada:** a API respondeu "Only subscribed users can use the API functions" (precisa de assinatura da API, não só do app). Tudo visual vem dos 4 vídeos do Flow do Davi e do 3D em código.
- Sem modelo GLB: o fone é feito em código (honesto no rodapé: "3D model built in code").
- Nenhuma especificação numérica: driver, bateria, peso e frequência aparecem como "—" com o aviso.
- `noindex` no HTML.
