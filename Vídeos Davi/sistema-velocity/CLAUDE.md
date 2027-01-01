# Edição cinematográfica do Davi (regras permanentes)
Pessoal, não é GuDev. Este é o motor de todo edit: character edit, velocity, beat sync, tipografia e VFX por código.

## Antes de editar, ler nesta ordem
0. **`../2027-01-clark-igual-a-referencia/MODELO-DE-GOSTO.md`**: o edit que o Davi escolheu como régua do gosto dele (01/01/2027, "toda vez que eu pedir para você editar algo você veja esse vídeo"). Obrigatório em todo pedido.
1. `ESTILO-EDITS.md`: o gosto do Davi, com as palavras dele. **Manda em tudo, menos no pedido atual.**
2. `EFFECTS-LIBRARY.md` e `TRANSITIONS-LIBRARY.md`: usar o que já existe antes de criar.
3. `LESSONS-LEARNED.md`: erros que já custaram uma versão.
4. Skill `edits-cinematic` (método e exercícios de 5 s) e `README.md` (comandos).

## Quando chegar uma referência
1. `python3 ferramentas/estudar.py ref.mp4 <pasta fora do repo>`: cortes, gesto e duração das transições, velocidade na tela, cor, batida, tremida.
2. **Abrir** `cortes.jpg` e `linha.jpg`; nos pontos de dúvida, `quadros.py` da skill. Letra, composição e "o que leva de um plano pro outro" só se vê no olho.
3. BPM automático erra: conferir com o gráfico do `musica.py` e achar o drop pelo som (não só pelo detector).
4. Escrever em 5 linhas o que a referência faz. Copiar a técnica, nunca o material, a marca ou a assinatura.
5. Técnica nova vira componente no motor + linha na biblioteca + teste no `catalogo`.

## Padrão obrigatório com referência (Davi, 31/12/2026: "toda edição que eu te pedir")
Modelo: `../2026-12-homem-de-ferro-back-in-black/` (aprovado). Não entregar sem os 6:
1. **Origem:** procurar o pacote de cenas que o autor usou; comparar o clipe cru com o edit dá o CC exato e mostra se existe zoom.
2. **Medir tudo antes de montar:** cada corte (quadro exato), transição, janela, CC, nitidez, letra (forma, cor, sombra, brilho) e a curva de movimento. Nada no chute.
3. **Não acrescentar nada** que a referência não tem, nem "melhorar" por conta própria.
4. **Cenas:** outras, com enquadramento parecido e espaço livre onde entra a letra.
5. **Conferir contra o original:** cortes no mesmo quadro, nenhum congelado, letra a poucos px (olhar os 3 primeiros quadros de cada palavra), som casado, folha lado a lado.
6. **Dizer o que ficou diferente** e por quê. A assinatura do autor nunca é copiada: sai ou vira "DAVI".

Sem referência no pedido: **usar as do `REFERENCIAS.md`** (regra do Davi, 31/12/2026: abrir em todo edit), junto com o `ESTILO-EDITS.md` e os passos abaixo.

## Quando for produzir
1. Primeiro a montagem em corte seco: que história, o que leva de um plano pro próximo. Efeito vem depois.
2. Prévia de 5 s em volta da virada antes do vídeo inteiro (se ele não pedir direto o completo).
3. Folha de quadros (`quadros.mjs`) antes de renderizar; `conferir.py` depois; `estudar.py comparar ref nosso`.
4. Dizer o que foi e o que não foi conferido. **Claude não ouve:** som se confere por medida, o ouvido é do Davi.

## Quando ele responder
- "Gostei", "vira padrão", "essa transição não": registrar na hora no `ESTILO-EDITS.md` com data e a frase dele, e mudar o status na biblioteca. Só o que ele disse; palpite do Claude não vira preferência.
- Aprovado não se mexe: a configuração fica em `configuracoes/<nome>.json`; versão nova é outro arquivo.

## Nunca
- Vídeo, música, quadro ou modelo no repo (é público). Rosto de criança, nem recorte.
- Dizer que assistiu, ouviu, testou ou renderizou sem ter feito.
