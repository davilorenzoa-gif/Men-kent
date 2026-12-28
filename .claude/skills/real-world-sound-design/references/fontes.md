# Fontes de som real (testadas daqui em 28/12/2026)

| Fonte | Bom pra | Licença | Daqui |
|---|---|---|---|
| **Wikimedia Commons** (`commons`) | carro por modelo ("engine and exhaust sound": 992, GTS, GT3, Turbo...), rua, estrada | por arquivo: CC0, PD, CC BY; BY-SA evitar | funciona. A série de carros veio do YouTube com CC BY e quase toda está com "licença ainda não revisada": usar `--conferido` e avisar. Pede pausa de 10 min se baixar rápido demais: esperar, não insistir |
| **Archive.org / radio aporee** (`archive`) | **ambiente real com lugar e data**: túnel, rua, chuva | por arquivo, no `licenseurl`; muito CC0/PD | funciona, é a melhor pra ambiente |
| **Mixkit** (`mixkit`) | clique, lápis, porta, carro parado | grátis, comercial, sem crédito; não redistribuir solto | funciona. **Mistura gravação com efeito de estúdio**: passar no `ouvido.py` sempre |
| BigSoundBank | objetos, carros franceses | livre | a busca não lê daqui (a página monta por JavaScript) |
| Freesound | tudo | por arquivo | **não automatizar**: o `robots.txt` proíbe busca por robô. Só pela API com chave (segredo de rede) ou o Davi baixando |
| Pixabay, ZapSplat, Sonniss GDC | geral, motor profissional | grátis com regras próprias | bloqueiam a nuvem (403). O Davi pode baixar e mandar |
| Gravar com o celular | clique, chave, porta, carro de conhecido | nossa | **a melhor de todas** quando dá: 48 kHz, longe do vento, 10 s de silêncio do lugar junto |

## Licença em uma linha
CC0/PD: livre. **CC BY: usa com crédito** (nome, autor, licença, link, "editado"). BY-SA: obriga a liberar o que deriva, evitar. **NC/ND: não.** "Royalty free" sem texto da licença: não. Som de YouTube sem CC: não. Marca do carro: o som pode, dizer que é oficial da marca não.

## Já baixados e aprovados
| Som | Id | Nota |
|---|---|---|
| Túnel de estrada A40, Essen | `archive:aporee_22621_26258` | 3 min contínuos, carros reais, estéreo |
| Carros em túnel, Madri | `archive:aporee_42168_48069` | passagens isoladas em 0–5 s e 15–18 s; porta em 25 s |
| Carros de corrida acelerando na subida, Nürburgring | `archive:aporee_58983_67686` | **aceleração longa de verdade**: 46,5–54,6 s, 29,6–36 s, 177–185,8 s, 13,6–20 s; modelo do carro não identificado |
| Acervo SSE/USC de veículos (Hollywood) | `archive:SSE_Library_VEHICLES` | CC0, 288 arquivos; tem um Porsche 1972 passando e chegando |

**Vídeo de carro andando pede puxada longa (5 s ou mais com o giro subindo).** Gravação de carro parado só tem aceleradinha de 1 s e fica curta (reclamação do Davi, 28/12/2026).

## Reprovados
`mixkit:1538` "Fast car drive by": o segundo ouvido deu 50% whoosh, 42% efeito sonoro. É de estúdio.
