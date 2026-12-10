# Sistema de movimento da GuDev

Princípios e tokens tirados do estudo do React Bits e da experiência dos sites da GuDev. Vale pra todo site, com ou sem React. Em conflito, `gudev/03-PADRAO-DE-SITE.md` manda.

## Princípios

1. **Todo movimento tem um motivo:** guiar o olho, explicar o produto, confirmar uma ação ou dar presença à marca. Se não faz nenhum dos quatro, sai.
2. **Dois ou três efeitos grandes por página.** Os 3 WOWs do `03` são o teto. O resto é microinteração discreta.
3. **O conteúdo nunca espera o efeito.** Texto legível em até 1 s; nada de tela bloqueada por animação de entrada.
4. **Celular primeiro.** Hover é bônus, nunca o único jeito de ver algo. Todo efeito de ponteiro precisa de um estado bonito parado.
5. **Reduzir movimento é obrigatório:** com `prefers-reduced-motion`, tudo aparece no estado final, sem esconder conteúdo.
6. **Custo pago só onde aparece:** efeito fora da tela ou com a aba escondida para de desenhar.
7. **Cara de marca, não de biblioteca.** Ninguém pode reconhecer "isso é o componente X do React Bits". Cor, ritmo e forma vêm do cliente.

## Tokens

### Duração

| Token | Valor | Uso |
|---|---|---|
| `--t-toque` | 120–180 ms | Feedback de clique, pressionar, troca de cor |
| `--t-micro` | 250–350 ms | Chave, ícone, contador, menu |
| `--t-entrada` | 700–900 ms | Bloco entrando na tela |
| `--t-cena` | 1,2–1,8 s | Manchete, odômetro, abertura |
| Escalonado | 25–30 ms por letra, 50–60 ms por palavra, 80 ms por cartão | Texto e grades |

### Curvas

| Token | Valor | Uso |
|---|---|---|
| `--ease` (saída suave) | `cubic-bezier(.2,.7,.2,1)` | Padrão de entrada |
| `--ease-forte` | `cubic-bezier(.16,1,.3,1)` | Odômetro, grande deslocamento |
| Linear | `linear` | Só pra coisa contínua (faixa, rotação, rolagem com scrub) |

### Mola (física por tempo)

`GD.spring(estado, alvo, dt, tempo, zeta)`: chega no alvo em ~`tempo` segundos, independente do FPS (ω = 4,6/tempo).

| Uso | tempo | zeta |
|---|---|---|
| Ímã (seguindo) | 0,25 | 0,85 |
| Ímã (voltando) | 0,45 | 0,5 (balança um pouco) |
| Inclinação do cartão | 0,3–0,35 | 0,7 |
| Letra sob pressão | 0,28 | 0,8 |
| Chave | 0,38 | 0,55 (estica e amassa) |
| Mira do cursor | 0,12–0,2 | 0,62 (do TargetCursor) |

### Profundidade

- Inclinação máxima de cartão: 8–10°. Mais que isso enjoa.
- `perspective` entre 900 e 1200 px; filhos com `translateZ(20–30px)`.
- Holofote: gradiente radial com várias paradas (sem faixas), raio 200–300 px, opacidade ≤ 0,2.

### Tipografia em movimento

- Fonte variável (Roboto Flex, OFL) quando o efeito mexe em peso/largura; senão a fonte da marca.
- Manchete por linha em máscara (`overflow:hidden` + `translateY(108%)`), não letra voando solta.
- Odômetro sempre com `font-variant-numeric: tabular-nums`. **Só número real.**

## Regras de uso (seção 11 do briefing)

- Animar só `transform`, `opacity` e `filter` leve. `width/height` só em elemento isolado (como o ScrollExpand) e nunca em lista.
- Nada de `will-change` permanente em muita coisa; só no que anima o tempo todo.
- Pixel ratio do canvas no máximo 2 (fundo WebGL a 75% da tela já basta).
- Um laço só por efeito, que dorme quando para (`GD.loop`). Pausa com `IntersectionObserver` e `visibilitychange`.
- WebGL sempre com fallback em CSS (`.gd-sem-webgl`) e tratando `webglcontextlost`.
- Toque: `pointerType === 'touch'` não aciona ímã, mira nem inclinação; botões com no mínimo 44 px.
- Teclado: tudo que reage ao mouse também funciona com foco (`:focus-visible`, segurar com Espaço/Enter).
- Leitor de tela: texto quebrado em letras ganha `aria-label` com a frase inteira; números do odômetro também.
- Licença: código do React Bits nunca copiado pro repositório; reescrever do zero.

## Orçamento por tela

| Camada | No máximo |
|---|---|
| Fundo WebGL ou canvas | 1 por tela visível |
| Efeito de texto grande | 1 por seção |
| Efeito de ponteiro contínuo (mira, rastro) | 1 por página |
| Microinterações | à vontade, se forem de custo baixo |

Detalhe por nicho em `combinations/README.md`.
