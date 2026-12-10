# Tribunal Barbearia · prévia de site (10/12/2026)

Barbearia, **lead**. Fonte: print do perfil do WhatsApp que o Davi mandou.
- WhatsApp **+55 62 9578-2252** (`wa.me/556295782252`), "Responde rapidamente". DDD 62 = Goiás (cidade **não informada**).
- E-mail: tribunalbarbearia2018@gmail.com
- Facebook: **TRIBUNAL DA BARBA** (107 curtidas). Logo: "TRIBUNAL / BARBEARIA / estd. 2018", pente + tesoura + martelo de juiz cruzados, cobre e azul-marinho (no perfil, versão vermelha com gorro de Natal).
- Perfil diz **"Aberta 24 horas"**: quase certeza de que está errado, **não usei no site**. Categoria: "Serviço profissional, Beleza, cosméticos e cuidados pessoais".
- Nos posts do Facebook (miniatura) aparece algo como "AV. BERNARDO SAYÃO": **não confirmado**, fora do site.
- Busca na web (10/12): nada indexado (sem Instagram, Maps ou Booksy achados).

## Arquivos
| O quê | Onde |
| --- | --- |
| Site (Netlify, base directory = `sites/tribunal`) | `index.html` + `img/` + `fonts/` |
| **Prévia pro celular** (abre sem internet, 623 KB) | `tribunal-arquivo-unico.html` |
| Refazer a prévia | `python3 gudev/ferramentas/previa_embutida.py sites/tribunal sites/tribunal/tribunal-arquivo-unico.html` |
| Serviços, pauta, opções do retrato | bloco `DADOS · TROQUE AQUI` no `<script>` + os `<li class="art">` do HTML |

## Conceito: a barbearia é um tribunal
Paleta do logo: azul-marinho `#0f1b2d`, cobre `#c97a2c`, papel de processo `#efe7d9`, vermelho-lacre `#9b1219` (da foto de perfil). Fontes locais: Barlow Condensed 800 (o "TRIBUNAL"), Newsreader (texto "jurídico"), JetBrains Mono (números do processo), Archivo. JS puro, zero biblioteca.

### Referências (Profitize + React Bits, tudo recriado do zero)
- **Profitize Pente Fino** (1 cópia, autorizada pelo Davi; prompt **fora do repo**): abertura com o pente deixando fios de luz, canhão de luz no nome, cardápio com a ferramenta seguindo o mouse, nav que some ao descer.
- **React Bits:** StrokeText (nome em contorno que enche), SplitFlapText (placa "Em pauta hoje"), HoldButton (segurar pra bater o martelo), ClickSpark (faíscas do martelo e dos carimbos).

### Seções e WOWs
1. **Abertura (WOW 1):** o pente atravessa a tela deixando 7 fios de luz cobre, o martelo desce acelerando e bate (onda de choque, faíscas, tremor), "A sessão está aberta.", e a tela fecha num círculo no ponto da batida. Toque/rolagem pula. Só na 1ª visita da aba.
2. **Hero:** "TRIBUNAL" se desenha em contorno e enche de cobre; o foco de luz segue o mouse (no celular passeia sozinho). Placa que vira com os serviços.
3. **Código Capilar (WOW 2):** serviços como artigos de lei (Art. 1º Corte… Art. 6º Corte + barba); no computador a ferramenta do artigo (tesoura, máquina, navalha, pinça, pente, martelo, em SVG) segue o mouse com mola e inclina com a velocidade; no celular acende o artigo do meio da tela. Cada "Agendar" manda a mensagem com o artigo.
4. **Juntada de provas:** 4 fotos caem na mesa e são carimbadas "JUNTADA"; no computador dá pra arrastar com inércia; no celular, carrossel de lado.
5. **Retrato falado (WOW 3):** nome + 6 cabelos + 5 barbas; o rosto se desenha a lápis na régua de altura de foto de ficha, com a placa mostrando nome e caso; **segurar o botão** faz o martelo bater, o retrato ganha o carimbo **DEFERIDO** e sai o mandado pro WhatsApp.
6. **Caso encerrado:** WhatsApp gigante, e-mail, Facebook, desde 2018.

## Fotos
- **Prova nº 01 e 03:** do Facebook da casa (recortadas do print, ampliadas 4x com `gudev/ferramentas/nitidez_ia.py`). Baixa resolução: pedir as originais.
- **Prova nº 02 e 04: ilustrativas** do Wikimedia Commons, crédito no rodapé: "Barber brings a haircut and beard to his client" (Shixart1985, CC BY 2.0) e "Barber cutting hair with comb. Back view of man in barber shop" (Nenad Stojkovic, CC BY 2.0). Trocar pelas da casa.

## Falta confirmar com a Tribunal
- Cidade e endereço (e se é mesmo Av. Bernardo Sayão), horário de verdade (o "24 horas" do perfil).
- Lista de serviços e **preços** (hoje "Valor: a confirmar"; Art. 4º Sobrancelha e 5º Acabamento são suposição).
- Instagram, nota do Google, fotos originais (equipe, ambiente, cortes) e o **logo em vetor** (o emblema do site é redesenhado).
- Nome dos barbeiros, se quiserem aparecer.
- `<meta name="robots" content="noindex">` está ligado: tirar quando for pro ar.
