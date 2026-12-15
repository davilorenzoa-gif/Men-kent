# FACETA · Direção (os 5 papéis do `CLAUDE-ULTIMATE/AGENTS/`, em ordem)

Pedido do Davi (15/12/2026): "teste real de capacidade" do CLAUDE-ULTIMATE, experiência de nível internacional com Three.js, rolagem que conta história, transições, interações, celular e performance. **Conceito fictício, nunca case.**

## 1. Architect: o que o site precisa fazer e com que estrutura
- **Objetivo de venda:** mostrar a um dono de negócio o que a GuDev entrega e levar ao WhatsApp da GuDev com a peça montada na mensagem.
- **8 momentos** (régua do 911: 6 a 10): abertura · o bruto · o corte (6 cortes) · anatomia · 4 pedras · teste da luz · encomenda · fecho.
- **Caminho até o WhatsApp:** botão "Encomendar" fixo na barra em qualquer ponto (1 toque) + encomenda que monta a mensagem.
- **Stack:** HTML único + JS puro. Three.js r170 num bundle separado (486 KB, 127 KB gzip) que **só baixa no 1º gesto** (lição do GuDev Experience: carregar sozinho deu TBT de 42 s). Pôster tirado da própria cena 3D como LCP. **Sem GSAP e sem Lenis:** o roteiro inteiro é uma função pura da rolagem (`estadoEm(scrollY)`), então timeline não acrescentava nada e custaria ~70 KB.
- **Dados:** só fatos gemológicos verificáveis (índice de refração, dispersão, dureza, origem). Nenhum preço, nota ou depoimento. Ateliê fictício e avisado na página.

## 2. Creative Director: a ideia que só serve pra esse nicho
- **Conceito em uma frase:** "A luz já estava lá dentro." A pedra bruta é cortada na rolagem e a gema aparece dentro dela, como num geodo.
- **Paleta:** quase preto `#08090b` + marfim `#ece7de` + **1 acento = a cor da pedra escolhida** (muda o site inteiro: barra, botões, laser e veio).
- **Fontes:** Spectral 300 (serifa leve de joalheria) + Geist + Geist Mono (dados), todas locais.
- **3 WOWs** (nenhum repete o `03`):
  1. **Pesado: corte por planos na rolagem.** 6 lâminas de laser cortam a pedra 3D de verdade (planos de recorte), soltando faíscas; por dentro, um geodo que brilha; a gema lapidada está lá dentro; no fim a casca se desfaz em ruído. Scrub que volta. *Referência: Profitize **Lavri** (pedra que um fio de luz lapida na rolagem; aqui em 3D de verdade, não par de imagens).*
  2. **Leve: anatomia com rótulos presos às partes** (mesa, coroa, cintura, pavilhão, culaça) que seguem a gema projetada da cena 3D. *Referência: rótulos da vista explodida do Profitize **Corda** e os pinos do `911-edicoes`.*
  3. **Interativo: segure pra acender a lanterna.** A gema gira mais rápido, os brilhos estouram e o fogo (dispersão) se abre em 22 raios de espectro. *Referência: Originkit **Single Clear Faceted** / **Refract Gem** (refração por canal R, G, B), recriado do zero.*
- **Movimento:** números do MotionSites **Aperture** (grátis, lido com `get_prompt`): suavização `1 − e^(−dt·k)`, curvas `--out (.16,1,.3,1)` / `--io (.77,0,.18,1)`, troca de título que sai pra cima em 0,6 s, troca o conteúdo em 300 ms e entra de baixo, barra 84 → 70 px depois de 40 px.

## Referências estudadas (mínimo de 5, regra do `07`)
| Referência | Fonte | O que veio dela |
|---|---|---|
| Lavri | Profitize (ver_item, sem gastar cópia) | Gesto da lapidação por luz presa à rolagem |
| Corda | Profitize (busca) | Vista explodida com rótulos → anatomia |
| Aperture (camera-shop) | MotionSites, prompt grátis lido | Suavização, curvas, troca de título, barra |
| Single Clear Faceted / Refract Gem | Originkit (`originkit_sugerir.py joalheria`) | Refração por canal e fogo |
| Halvane / Aurel (joias) | MotionSites (busca, premium, só miniatura) | Joia em palco escuro, luz de estúdio |
| GuDev Experience 2.0 | Repo | Pôster = LCP, 3D no 1º gesto, régua de Lighthouse |

## 3. Developer · 4. Motion Designer · 5. Quality Assurance
Ver `README.md` (como montar, o que foi feito) e `AUDITORIA.md` (o que a auditoria achou, o que foi corrigido e os números).
