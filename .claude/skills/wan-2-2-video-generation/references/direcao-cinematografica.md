# Direção audiovisual pra publicidade (com Wan 2.2)

Objetivo: comercial que parece filmado, não gerado. Realismo, física coerente, movimento natural, luz que não muda sozinha, nada deformado.

## Princípios

1. **Um clipe = uma ideia = um movimento.** 5 s comportam um movimento de câmera e uma ação. Ideia grande vira vários clipes.
2. **A luz é um personagem fixo.** Decidir uma vez por projeto: hora, fonte, lado, temperatura. Repetir no bloco `continuidade` de todos os clipes. Luz trocando entre clipes é o maior entregador de "IA".
3. **Câmera lenta e com peso.** Movimento de grua, dolly e gimbal: `slowly`, `steadily`. Nada de "fast", "whip", "spinning" no prompt.
4. **Física descrita, não suposta.** Dizer o que acontece com o mundo: "a fine mist lifts from the rear tires", "the liquid surface stays calm", "shadows move steadily from right to left". O modelo segue melhor quando a causa e o efeito estão escritos.
5. **Poucos elementos.** 1 sujeito principal, 0 a 2 pessoas, fundo simples. Cada coisa a mais é uma chance de deformar.
6. **Imagem primeiro quando importa a marca.** Produto, carro ou prédio real do cliente: **I2V a partir da foto real** (ou render), nunca T2V "inventando" o produto. T2V é pra ambiente, abertura, textura, clima.
7. **Texto e logo só na edição.**
8. **Rascunho barato, final caro.** 5B ou 480P (ou LightX2V 4 passos) pra achar enquadramento e seed; depois o 14B a 720P com a mesma seed e o mesmo prompt.

## Receitas por tipo de filme

### Comercial premium (marca, serviço)
- Estrutura de 15 s: **gancho (0–3 s)** imagem que intriga → **prova (3–11 s)** 2 ou 3 detalhes do produto/serviço → **assinatura (11–15 s)** plano aberto e limpo pra cartela.
- Luz: `Edge lighting` ou `Side lighting` + `Soft lighting`; fundo escuro; reflexos.
- Câmera: push-in lento, orbit lento, focus pull.

### Arquitetura e construção
- Lente "35mm" ou "24mm", câmera **nivelada** (linhas verticais retas: pedir `level camera, straight vertical lines`).
- Movimentos: descida de drone (`Aerial shot` + descend), travelling lateral ao longo da fachada, push-in pela porta.
- Passagem de tempo / obra crescendo: **FLF2V** (primeiro quadro = canteiro, último = pronto, mesmo ângulo) com câmera travada.
- Negativo: `bent columns, melting walls, warped windows, floating beams`.
- Luz de fim de tarde vinda de um lado, sombras longas. Noite: luzes acendendo andar por andar.

### Produto (estúdio)
- Superfície + fundo + uma luz grande (softbox) = estética de estúdio. Descrever material: vidro, metal escovado, cerâmica fosca.
- Movimentos: orbit lento 30–90°, push-in, rack focus, gota/fumaça/pó como ação secundária.
- Sem mãos em close (dedos deformam). Se precisar de mão: plano médio, ação simples.
- Comida: I2V da foto real; ação pequena (vapor, calda escorrendo, queijo esticando devagar).

### Automotivo
- Carro **real** (foto do cliente) via I2V; T2V só pra estrada/ambiente ou carro genérico sem marca.
- Planos clássicos: tracking low angle pela frente, travelling lateral na roda, close do farol acendendo, arco em volta parado, drone seguindo de cima.
- Física: rodas girando no sentido certo, spray de água, reflexo deslizando na lataria, suspensão estável.
- Conferir quadro a quadro: roda oval, raio mudando, lataria ondulando, emblema embaralhado, placa com letra inventada. Placa e emblema: borrar ou trocar na edição.
- Negativo: `warped wheels, bent car body, extra cars, text, logo, license plate characters`.

### Cena cinematográfica geral
- Pensar em **profundidade**: algo em primeiro plano, sujeito no meio, fundo. `shallow depth of field` separa os planos.
- `anamorphic lens look`, `35mm film grain`, `natural color grading` ajudam o look; não empilhar mais de 2.

## Transições naturais entre clipes

| Transição | Como fazer com a Wan |
|---|---|
| **Continuidade direta** (mesma ação seguindo) | ultimo quadro do clipe A → `wan_qa.py --last-frame` → I2V do clipe B. Mesmo bloco de continuidade e mesma seed |
| **Ponte controlada** (A vira B) | FLF2V: primeiro quadro = fim de A, último quadro = começo de B |
| **Match cut** (forma/cor/posição igual) | planejar no roteiro: o objeto termina no mesmo lugar da tela onde o próximo começa (ex. farol → lua) |
| **Movimento contínuo** (whip pan, passar por objeto) | o fim de A e o começo de B têm o mesmo movimento de câmera; o corte esconde no borrão/objeto (feito na edição) |
| **Corte na batida** | clipes independentes; o ritmo vem da edição |
| **Passagem de tempo** | FLF2V com câmera travada, ou I2V "sky darkens to blue hour, lights turn on" |

## Checklist de direção antes de gerar

- [ ] Objetivo e formato (9:16 Reels/TikTok, 16:9 YouTube/site) definidos
- [ ] Duração final ≤ soma dos trechos bons (conte ~2–3 s úteis por clipe de 5 s)
- [ ] Bloco de continuidade (sujeito, luz, lente, cor) escrito uma vez e repetido
- [ ] Cada clipe: 1 ação + 1 movimento de câmera, até 4 tags estéticas
- [ ] Produto/carro/prédio real entra como imagem (I2V), não por descrição
- [ ] Zero texto/logo no prompt
- [ ] Seed fixa por clipe, anotada
- [ ] Transição de cada corte decidida no roteiro
