---
name: real-world-sound-design
description: REAL-WORLD-SOUND-DESIGN. Sonorização realista de vídeo com gravações reais (carro, motor, escape, pneu, ambiente, objeto). Pesquisa, confere licença, baixa, organiza, monta em camadas sincronizadas com a imagem e avalia de ouvido antes de entregar. Use em TODO vídeo que leva efeito sonoro, e quando o Davi disser "som", "ronco", "motor", "efeito sonoro", "sonoplastia", "parece falso" ou "som de IA".
---

# REAL-WORLD-SOUND-DESIGN

**Prioridade máxima: realismo.** Quem assiste tem que sentir que ouve um carro de verdade, não uma montagem feita por IA. Na dúvida entre impressionante e verdadeiro, fica o verdadeiro.

## Regras que não quebram
1. Nunca usar som gerado por IA ou sintetizado quando existe gravação real. Sintetizado só música e, em último caso, algo que não existe no mundo (e dizer no README).
2. Som só de biblioteca confiável (`references/fontes.md`).
3. Licença conferida **arquivo por arquivo** e registrada no `sons.json`. Sem licença clara, NC ou ND: não entra. Pode ser anúncio? Só CC0, domínio público, CC BY com crédito, Mixkit.
4. Veículo, motor, escape, pneu e ambiente: sempre gravação real.
5. Todo som tem um motivo na tela e cai no quadro certo (tolerância: 2 quadros).
6. Camadas naturais, sem exagero. Se um som chama atenção pra si, está alto demais.
7. EQ, compressão, reverb e espaço só quando a cena pede.
8. Nada repetitivo, artificial ou alto demais. O mesmo trecho não toca duas vezes.
9. **Não inventar som de modelo específico.** Sem gravação do modelo, usar a mais próxima e dizer qual é ("991 Carrera S real"), nunca chamar de som do carro da tela. Escape esportivo na gravação também se diz.
10. Nada fica pronto sem a avaliação auditiva (passo 6).

## O caminho
`S=.claude/skills/real-world-sound-design/scripts`

**1. Mapa do que se vê.** Antes de procurar som, listar cada acontecimento: tempo, o que é, distância, lado da tela, lugar. Ver o vídeo quadro a quadro, não de cabeça.

**2. Pesquisar.** `python3 $S/buscar_som.py buscar "Porsche 992" --fonte commons` (ou `archive`, `mixkit`). Procurar pelo **modelo exato** → mesma geração → mesmo tipo de motor. Sempre 2 ou 3 candidatos por som.

**3. Conferir e baixar.** `ver "File:..."` mostra licença, autor e se a licença já foi revisada. `baixar <id> sons/ --uso "motor"` só baixa se a licença deixa, e grava origem, autor, licença, data e sha256 em `sons/sons.json`. Página que diz "licença ainda não revisada" só entra com `--conferido "onde e o que foi conferido"`, e isso vira aviso na avaliação e no README.

**4. Ouvir antes de usar.** `python3 $S/ouvido.py arquivo` : um modelo aberto (AST/AudioSet) diz o que ouve em cada trecho. Reprova se der "Sound effect", "Whoosh", "Video game" num som que devia ser real (título "fast car drive by" não prova nada). Achar também voz, música e vento no microfone e escolher o trecho limpo.

**5. Montar.** `mapa.json` + `python3 $S/mixar.py mapa.json trilha.wav`. O formato está no topo do `mixar.py`. Camadas de um carro:

| Camada | O que é | Volume perto do motor |
|---|---|---|
| ambiente | o lugar (túnel, rua), contínuo, nunca some | −12 a −18 dB |
| motor | giro contínuo; muda com a imagem, não com a música | 0 |
| pneus | asfalto, seco ou molhado; sobe com a velocidade | −6 a −10 dB |
| passagem | o que cruza a câmera: coluna, outro carro, luz | −4 a −8 dB |
| detalhe | clique, trinco, lápis | −10 a −16 dB |
| musica | abre espaço pro carro (`abaixa`) | −6 a −14 dB |

- **Corte de câmera = corte de som.** Muda distância, lado e brilho junto com a imagem; o ambiente passa por cima do corte.
- **Longe** = menos agudo + mais reverb + mais baixo (campo `longe`). Só abaixar o volume soa falso.
- **Pan** segue o lado da tela, até ±0,6. Carro no meio fica no meio.
- **Câmera junto com o carro não tem Doppler.** Doppler só quando algo passa pela câmera.
- **Rotação:** `vel` entre 0,94 e 1,06. Mais que isso vira brinquedo. Pra mudar de giro, cortar pra outro trecho da gravação.
- **Emenda:** 0,1 a 0,4 s de cruzamento, em trechos diferentes da gravação.
- **EQ antes de volume:** `hp` 30 a 60 no motor, tirar lama em 250 a 400 Hz, `lp` no que está longe. Música cede em 80 a 300 Hz pro motor.
- **Compressão** leve no motor (−20 dB, 2,5:1). Se bombeia, é demais.
- **Reverb** do lugar da imagem (`tunel`, `rua`, `quarto`). A gravação já tem sala? Reverb quase zero.
- **Silêncio é efeito:** antes do momento grande, tirar camada, não somar.

**6. Avaliação auditiva (obrigatória).** `python3 $S/avaliar.py mapa.json trilha.wav`
- **Máquina:** volume (−14 LUFS, pico −1), dinâmica, mono, caixinha de celular, aspereza, licença de cada arquivo, trecho repetido, afinação exagerada, sincronia som × imagem, estouro, buraco mudo e o segundo ouvido em cada camada separada. Um ❌ = corrige e roda de novo.
- **Gente:** a ficha `AVALIACAO-AUDITIVA.md` sai junto com 8 perguntas de 1 a 5 (celular, fone, olho fechado). Menos de 4 em qualquer uma volta pra mixagem.
- **O Claude não ouve.** Ele mede e usa o segundo ouvido. Dizer isso na entrega e nunca escrever "o som ficou realista" como fato antes de o Davi ouvir.

**7. Entregar.** Vídeo com a trilha, `sons.json`, ficha e `python3 $S/buscar_som.py creditos sons/` (crédito CC BY vai na legenda do post). Som de terceiro com restrição fica fora do git.

## Cara de IA: o que entrega
Whoosh em todo corte · grave de trailer · ronco que não muda quando a câmera muda · motor sem ambiente embaixo · reverb igual em tudo · tudo no mesmo volume · som exatamente na batida e não na imagem · pneu cantando sem o carro escorregar.
