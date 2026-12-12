# Aula 4 · Espaço, grade e ritmo

**Em uma frase:** o layout que não parece template tem grade firme, espaço generoso e uma composição diferente por seção.

## Grade
- **12 colunas editoriais** no computador (Renan 4.0: lead alinhado à direita, texto em 6–7 colunas).
- No celular, 1 coluna, mas com margens e espaços do mesmo sistema.
- **`minmax(0,1fr)` em todo grid** e `html{overflow-x:clip}`: é o remédio pro bug da página mais larga que a tela (`gudev/05`).
- A partir de 768 px, lado a lado (não esticar foto de baixa resolução em tela cheia no tablet).

## Ritmo entre seções
- **Uma ideia por tela.** Seção que tenta dizer 4 coisas vira lista.
- Alterne a composição: foto grande → texto estreito → grade → seção escura. Se todas as seções são "título centralizado + 3 cards", é template.
- Use a seção escura como respiro e virada (no Renan ela "se abre" até a borda ao entrar).
- Espaço vertical grande e consistente (escala de espaços: 8, 16, 24, 40, 64, 104...). Espaço apertado é o que mais deixa site com cara barata.

## O que é template (`gudev/07`)
- Hero "Delicious [produto]" com foto na direita e botão laranja
- Fileira de cards idênticos com a mesma sombra ("Nossas especialidades")
- Layout de jornal sem motivo
- Notebook e celular de mockup como hero

## Composição que funciona
- **Assimetria com intenção:** o topo do Renan 4.0 é assimétrico, retrato tratado como campanha.
- **Objeto-herói preso na tela** enquanto o conteúdo passa (método MotionSites, `gudev/16`): copo, frasco, fone.
- **Palavra gigante + produto recortado na frente** com parallax (`gudev/07`, ideias de WOW).
- **O básico no lugar de sempre:** logo em cima à esquerda, contato no rodapé. A ousadia é na composição, não na navegação.

## Detalhes que sobem o nível
- Filetes finos que se desenham (Renan) no lugar de caixas com sombra.
- Ícones monocromáticos num sprite `<symbol>` só, do mesmo traço.
- Raio e sombra: escolha um sistema e mantenha. Renan 4.0 tirou tudo: sem sombra, sem pílula, sem cartão arredondado.
