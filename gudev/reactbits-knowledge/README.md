# Base de conhecimento do React Bits (GuDev)

Estudo completo do [React Bits](https://reactbits.dev) feito em 09–10/12/2026: os **223 componentes** das 5 categorias (+ 201 sons de interface) lidos no código-fonte, medidos e organizados pra a GuDev escolher e reescrever efeitos sem chute.

## O que tem aqui

| Arquivo | Pra quê |
|---|---|
| `COMPONENT-INDEX.md` | Tabela de todos os 223 (o que faz, tecnologia, deps, custo, celular, reduzir movimento, pausa, props). **Gerado, não editar.** |
| `dados/componentes.json` | Mesmos dados com todas as props e valores padrão. |
| `text-animations/` · `animations/` · `components/` · `micro-interactions/` · `backgrounds/` | Curadoria por categoria: os melhores, como funcionam por dentro, quando usar, o que evitar. |
| `combinations/` | Receitas por nicho (luxo, automotivo, institucional, restaurante, médico), orçamento por tela, combinações proibidas. |
| `performance/` | Números da biblioteca, os 8 padrões de engenharia aprendidos no código e a tabela de teste. |
| `DESIGN-SYSTEM.md` | Princípios de movimento da GuDev, tokens (duração, curva, mola), regras de uso. |
| `examples/kit/gudev-motion-kit.js` | **Kit próprio** (JS puro, 0 dependência, ~33 KB): 16 efeitos + a infraestrutura (laço que dorme, mola, liga/desliga), escritos do zero com os padrões aprendidos. |
| `examples/lab/` | **GUDEV — Interactive Experience Lab**: a demo funcionando, com painel que liga/desliga cada efeito. |

## Como usar num site novo (passo a passo)

1. **Escolher pelo nicho:** `python3 gudev/ferramentas/reactbits_analisar.py --offline --nicho restaurante` (também `luxo`, `automotivo`, `medico`, `institucional`, `portfolio`, `tecnologia` e, desde 10/12/2026, os dos clientes reais: `barbearia`, `academia`, `oficina`, `doceria`, `estetica`, `loja`). Cruzar com `combinations/README.md` e com os WOWs já usados no `gudev/03`.
2. **Buscar por termo** (em português ou inglês): `--buscar texto rolagem` ou, no Claude, a ferramenta MCP `search_items_in_registries` com registro `@react-bits`.
3. **Ver se já existe no kit** (`examples/README.md`). Se existir, usar o kit: zero dependência, já testado.
4. **Se não existir:** ler o código com `npx shadcn@latest view @react-bits/<Nome>-JS-CSS` (ou `view_items_in_registries`), entender a técnica e **reescrever do zero** dentro do site. Se ficar bom e for reaproveitável, entra no kit.
5. **QA:** 390/768/1024/1440, console limpo, `prefers-reduced-motion`, toque (sem hover), aba em segundo plano parada. Tabela em `performance/README.md`.

## Qual stack (seção 9 do briefing)

| Projeto | O que fazer |
|---|---|
| **React/Next** (ex.: `sites/glassy-dashboard`, `sites/apex-gt`) | `npx shadcn@latest add @react-bits/<Nome>-TS-TW` (ou `-JS-CSS`). Conferir as deps que ele puxa (motion, gsap, ogl, three) antes: se o projeto já tem uma, preferir componente que use a mesma. |
| **HTML único** (padrão GuDev, `gudev/03`) | **Nunca** instalar React só pra um efeito. Ler a variante `-JS-CSS`, reescrever em JS puro ou usar o kit. GSAP/three só se o site já usa. |
| **Vue / Svelte / Solid** | Existem ports oficiais (vue-bits, svelte-bits). Conferir licença do port antes. |
| **Vídeo (HyperFrames)** | Só a técnica: animação dirigida pelo tempo do quadro, sem `requestAnimationFrame` livre. |

Regra: dependência nova só se o efeito precisar de verdade (física → matter-js; 3D com modelo → three). 135 dos 223 componentes não têm dependência nenhuma (contado em `dados/componentes.json`; o 132 que saiu antes estava errado).

## Licença (ler antes de tudo)

React Bits é **MIT + Commons Clause**. Pode usar dentro de site e app, inclusive de cliente pago. **Não pode** vender, sublicenciar ou redistribuir os componentes, nem sozinhos, nem em pacote, nem "portados". Por isso:

- **Código original nunca entra no repositório** (o repo é público). O analisador guarda o código só no cache `~/.cache/gudev-reactbits/`.
- O kit e o Lab são **código nosso**, escrito do zero a partir da técnica (o React Bits é referência de ideia, como o Originkit e o Profitize).
- Num site de cliente feito em React com `shadcn add`, o componente vai dentro do site (uso permitido); não publicar como biblioteca nem vender o componente.

## Limites deste estudo

- `www.reactbits.dev` dá 403 aqui; o registro (`reactbits.dev/r/...`) e o `llms.txt` abrem. As demos ao vivo do site não foram navegadas: a análise é pelo código.
- Os componentes **Pro** (pagos) não estão no registro público e não foram analisados.
- FPS real não dá pra medir aqui (Chromium sem GPU, swiftshader). Custo é estimado pela técnica; medir no celular de verdade antes de prometer.
- AeroShards e ShapeWaves usam WebGPU (sem suporte amplo no celular): não usar em cliente ainda.
- Os sons (`Sound*`) só foram contados e amostrados (4); não foram auditados um por um.

## Atualizar

`python3 gudev/ferramentas/reactbits_analisar.py` baixa tudo de novo (precisa de `reactbits.dev` liberado no ambiente) e regenera o índice e o JSON. A curadoria (pastas) é escrita à mão: revisar se aparecer componente novo relevante.
