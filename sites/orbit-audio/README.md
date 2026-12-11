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
| 01 The Sound (2.0) | **portal na letra**: o filme da rotunda mora dentro de "ORBIT"; a rolagem mergulha pela haste do O até o filme tomar a tela (`src/effects/PortalLetter.tsx`) |
| Partículas (2.0) | **o fone em ~60 mil pontos de luz**: se monta na rolagem, foge do dedo, se espalha no fim (`ParticlePortrait.tsx`; fonte = render do próprio 3D em fundo preto, `public/assets/particles-src.jpg`) |
| 02 Engineered | **vista explodida presa à rolagem que remonta no fim**: tampa, anel, driver, almofada e coroa se separam, rótulos presos às peças 3D. Depois, o vídeo macro abre por máscara |
| 03 Comfort | **arrastar o ajuste do arco**: a haste estica no 3D e as conchas pivotam. Depois, 3 stills do macro em máscara (couro, arco, coroa) |
| Detalhes (2.0) | **galeria gelatina**: 9 stills ampliados que esticam e balançam com a velocidade da rolagem (`JellyGallery.tsx`) |
| 04 Performance | **teste de silêncio**: Off/Ambient/Adaptive achata as ondas de luz e muda o anel; "Play" toca uma cidade sintetizada + música (a cidade some, a música fica); **girar a coroa** = volume e gira a coroa do 3D. Ficha só com o que se vê no filme; números deixados em branco de propósito |
| 05 Collection | **giro de acabamento**: Graphite / Ice / Cobalt giram o fone, a cor nova cobre a tela a partir da bolinha tocada e o nome gigante vira (Ice deixa a tela clara) |
| Túnel (2.0) | **túnel de fotos**: a rolagem voa por anéis de quadros do filme, "Every frame. / Every angle. / One ring of light.", clarão azul no fim (`PhotoTunnel.tsx`) |
| 06 Experience | fenda de luz azul, "EXPERIENCE ORBIT." letra por letra e **a página cai**: letras e etiquetas com física (matter-js), pegar e arremessar, "Put it back together" |

## Rodar
```bash
cd sites/orbit-audio
npm install
npm run dev
npm run build                                          # dist/ pro Netlify (base directory = sites/orbit-audio)
python3 scripts/single_file.py orbit-audio-arquivo-unico.html   # prévia num arquivo só (~1,9 MB, vídeos leves de 640 px)
bash scripts/prepare_assets.sh                         # refaz public/assets a partir de fontes/ (vídeos originais do Flow)
bash scripts/upscale_videos.sh <esrgan.onnx> <tmp>     # vídeos -hd.mp4 a 1920 (Real-ESRGAN, ~20 min por vídeo de 10 s)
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

## 2.0 (11/12/2026)
O Davi achou a 1.0 "site de R$ 200" e pixelada. A 2.0 traz 7 dos 10 efeitos do vídeo do @o.yagorocha (padrão no `gudev/03`, "Efeitos de retenção") e vídeos em 1920 no computador (`-hd.mp4`, cai pro original se faltar). O artifact agora é publicado em vários arquivos (`npm run build` + `publish_files` do `dist/`), com o vídeo HD. O arquivo único segue com os vídeos leves. `Sound` e `Materials` da 1.0 ficaram em `Story.tsx` sem uso.

## Antes de mostrar fora
- **Akool não gerou nada:** a API respondeu "Only subscribed users can use the API functions" (precisa de assinatura da API, não só do app). Tudo visual vem dos 4 vídeos do Flow do Davi e do 3D em código.
- Sem modelo GLB: o fone é feito em código (honesto no rodapé: "3D model built in code").
- Nenhuma especificação numérica: driver, bateria, peso e frequência aparecem como "—" com o aviso.
- `noindex` no HTML.
