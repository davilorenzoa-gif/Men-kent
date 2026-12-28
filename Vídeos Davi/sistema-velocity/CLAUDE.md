# Edição cinematográfica do Davi (regras permanentes)
Pessoal, não é GuDev. Este é o motor de todo edit: character edit, velocity, beat sync, tipografia e VFX por código.

## Antes de editar, ler nesta ordem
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
