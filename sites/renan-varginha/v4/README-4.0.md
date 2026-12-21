# Dr. Renan S. Varginha: central de atendimento (redesign 4.0 "Quiet Luxury Medical", 09/12/2026)

Cirurgião em Resende, RJ. Dados tirados do print do Instagram que o Davi mandou (@dr.renanvarginha) e de diretórios públicos (Doctoralia, Santa Casa de Resende, listas do Núcleo IMC). **Nada enviado ao médico ainda.**

- Prévia pra abrir no celular: `renan-varginha-arquivo-unico.html` (490 KB, abre sem internet; o mapa do Google só aparece no site no ar e só quando a pessoa toca em "Mostrar o mapa").
- Site pro Netlify: a pasta inteira (`index.html`, `404.html`, `img/`, `fonts/`, ícones, `_headers`, `netlify.toml`, `robots.txt`, `sitemap.xml`). Base directory = `sites/renan-varginha`. Endereço previsto: `proposta-renan-varginha.netlify.app`.
- Histórico: 1.0 (central), 2.0 (mais interação), 3.0 (auditoria) em 08/12/2026; **4.0 = redesign completo de identidade** em 09/12/2026 (briefing "REDESIGN COMPLETO" colado pelo Davi). O que cada versão fez está no fim deste arquivo.

## Direção 4.0: "Quiet Luxury Medical"
- **Paleta:** marfim `#F3F0E9` (fundo), carvão `#242923` (texto), verde floresta `#344C43` (identidade: CTA, item ativo, destaque em itálico), bronze discreto `#B19A78` (só filete, número e detalhe; `#76623F` quando precisa ser lido no marfim), pedra `#D8D3C8` (filetes). Apoio: marfim 2 `#ECE8DF` pros fundos de seção.
- **Fontes (2 famílias, locais em `fonts/`):** Newsreader (títulos, tamanho óptico 72, peso 300, itálico só pra 1 palavra por título) + Manrope (texto e interface). Itálico cortado só com os caracteres do português (24 KB).
- **Linguagem:** grade editorial de 12 colunas, seções numeradas (01 a 06) com filete que se desenha, cantos quase retos (2 px), zero sombra, ícones monocromáticos num sprite SVG só, grão fino na foto.
- **Narrativa (cada seção continua a anterior):** topo → 01 O médico (apresentação + formação e atuação + registros) → 02 Áreas de atuação (prancha) → 03 Abordagem (videolaparoscopia por dentro) → 04 Dúvidas (FAQ + Mito ou verdade) → 05 Atendimento (central) → 06 Como chegar → rodapé com "Agende sua consulta".

### Topo
- Composição assimétrica: texto em 7 colunas, retrato em 5 (a partir de 768 px). Manchete **"Precisão na técnica. *Clareza* em cada conversa."** (precisa do ok do médico), nome no h1, linha "Atua em...", **Agendar consulta** + **WhatsApp**, faixa embaixo com RQE, CRM-RJ/SP, telefone de agendamento e local.
- Retrato tratado como campanha (cor ajustada pra paleta, grão em CSS, plaqueta com o nome que invade a borda da foto). Entra por uma **"incisão"**: um filete de bronze se desenha no meio e a foto se abre a partir dele. O texto aparece na hora (não espera a foto).
- Celular: foto primeiro, recortada no rosto, depois o texto; a barra fixa (Ligar / WhatsApp / Agendar) só aparece quando os botões do topo saem da tela.

### Movimento (sofisticação, não excesso)
- IntersectionObserver em tudo; nada de rolagem controlada (o Lenis saiu, a rolagem é a nativa do navegador).
- Títulos sobem palavra por palavra por máscara (o itálico continua itálico), filetes dos números se desenham, medalhão do médico abre em círculo, mapa abre como cortina, a seção escura da Abordagem "se abre" até a borda da tela enquanto entra, órgãos da prancha são "tingidos" com o traço, legenda da foto entra por último.
- Parallax de no máximo 28 px só na foto do topo, só no PC com mouse.
- Botões: fundo que preenche da esquerda e seta que anda 4 px. Sem botão magnético, sem brilho, sem nada voando.
- `prefers-reduced-motion`: tudo aparece pronto, sem transformação.

### O que cada seção virou
- **01 O médico:** frase de apresentação grande em serifa + retrato de perfil em medalhão monocromático com anel de bronze. "Formação e atuação" virou índice editorial (número, rótulo, nome, resumo, + que abre). "Registros médicos" com os números grandes (CRM-RJ, CRM-SP, RQE) e o passo a passo pra conferir no CFM, fixo ao lado no PC. Saiu o cartão holográfico que virava.
- **02 Áreas:** a prancha anatômica foi mantida e refinada (traço cinza quente, hachura verde floresta, linhas de legenda em bronze, tinta que corre no contorno ao acender). No PC a prancha fica parada e a lista rola ao lado (cada área acende ao passar); no celular, carrossel com segmentos e setas quadradas. "Saiba mais" abre painel lateral (PC) ou de baixo (celular) com anterior/próxima.
- **03 Abordagem:** simulador da câmera mantido, em moldura sóbria, com os atalhos como lista numerada e 3 passos curtos (câmera pelo umbigo, pinças por 2 incisões, técnica definida na consulta). Tudo tirado de textos que já existiam.
- **04 Dúvidas:** busca com linha fina, temas como texto sublinhado, perguntas em filetes. "Mito ou verdade?" foi pra coluna ao lado, sem cartas tortas, sem carimbo colorido, botões neutros, placar em segmentos.
- **05 Atendimento:** formulário em cartão marfim (motivos 2×2, campos de 54 px, foco verde, erro em terracota), balão da mensagem com tique verde, "Fale direto" (telefone, WhatsApp, Instagram) e a lista "o que levar" com anel fino.
- **06 Como chegar:** mapa sob pedido com mira em filetes (sem coordenada inventada), endereço em serifa e rotas.
- **Rodapé:** carvão, "Agende sua *consulta*." grande, colunas e linha de responsável técnico.
- **Ícones e compartilhamento:** favicon e apple-touch novos (monograma R | V em curva com filete de bronze), `og.jpg` novo, 404 no visual novo.

## Auditoria crítica da 3.0 (o que motivou o redesign)
- **Datado/genérico:** petróleo em tudo, cartões arredondados com sombra, botões em pílula e chips em todo lugar (cara de template), ícones em círculo na lista de credenciais.
- **Proibido no briefing e que existia:** revelação da foto por "bolhas" (goo), cartão holográfico com brilho, carimbos coloridos e cartas tortas no Mito ou verdade, botões magnéticos, rolagem controlada (Lenis), títulos com desfoque.
- **CTA demais:** botão flutuante do WhatsApp + barra fixa + botão no cabeçalho + linha de 3 atalhos no topo repetindo os botões. Agora: cabeçalho (Agendar + ícone do WhatsApp), botões do topo, barra no celular e rodapé.
- **Narrativa quebrada:** a central vinha antes das dúvidas, a câmera e o Mito ou verdade cortavam o fluxo, o cartão "Canais diretos" repetia o topo e o rodapé.
- **Mantido (funciona e é dado real):** todos os textos e números, a prancha, a câmera, as 5 cartas, o formulário com a prévia da mensagem, a lista do que levar, a busca do FAQ, o mapa sob pedido, os painéis, a política de privacidade, o JSON-LD (Physician + FAQPage) e a acessibilidade.

## Referências do briefing
- **Thorax Surgery (antonosart.com):** o Playwright levou erro 520 do QUIC.cloud; estudei pelo HTML e imagens baixados (hierarquia de especialidade, números grandes, seções numeradas). Recriado do zero, nada copiado.
- **Dr. Joseph Rizk (jamesduong.com.au):** aberta. Daí veio o tratamento da foto como campanha (contraste suave, grão, legenda em plaqueta) sem virar estética de cirurgia plástica.
- **Cleveland Clinic:** estrutura visível (assets bloqueados). Daí: navegação curta, "Agendar" sempre no mesmo lugar, nome de seção claro ("Áreas de atuação").
- **Aesop:** **não deu pra estudar** (desafio do Cloudflare bloqueado aqui). Usei os princípios conhecidos (tipografia editorial, muito respiro, paleta de pedra). Os 4 hosts foram liberados no ambiente "GuDev sites (fotos livres)" em 08/12.

## Limitação das fotos (pedir ao médico)
As duas fotos saíram do Instagram (quadro de vídeo ampliado com IA: pele lisa demais, luz chapada, camisa casual; o perfil tem cantos pretos e terno azul saturado). O site trata as duas pra caber na paleta, mas o que segura um visual premium é foto de verdade. Pedir:
1. **Retrato do topo:** vertical 4:5, três quartos (da cintura pra cima), fundo neutro (parede pedra/bege lisa ou consultório desfocado), luz de janela suave de lado, jaleco branco ou terno escuro, olhando pra câmera com expressão tranquila. Mínimo 3000 px no lado maior, arquivo original (RAW ou JPEG em alta).
2. **Foto de ambiente horizontal** (consultório ou centro cirúrgico, sem paciente identificável) pra Abordagem ou Atendimento.
3. **2 ou 3 detalhes** (mãos, instrumental, mesa do consultório), sem paciente.

## Funciona
- Menu com a seção ativa (filete que desliza), menu de tela cheia no celular com números, barra de contato no celular (some com teclado, painel e menu abertos), linha de leitura em bronze no cabeçalho.
- Formação e atuação que abre cada item, registros com link pro portal do CFM.
- Formulário com validação, telefone normalizado, aviso de "não escreva sintomas", aceite da política, "Abrindo o WhatsApp..." e confirmação ("Mensagem pronta, Maria") com "abrir de novo" e "copiar a mensagem" (avisa se o navegador bloquear a janela).
- FAQ com busca, temas e 8 perguntas. Mapa do Google sob pedido + Google Maps, Waze e copiar endereço.
- Política de privacidade (LGPD) em painel (`#privacidade`), links diretos `#area-hbp`, `#area-video` etc.
- `?embed` mostra tudo no estado final (print/iframe).
- **Trocar o destino do formulário:** `DADOS.canalFormulario` no topo do script: `'whatsapp'` (padrão) ou `'netlify'` (Netlify Forms; o form já tem `data-netlify` e anti-robô).
- Analytics sem cookie (GoatCounter) comentado no `<head>`.

## Verificado na 4.0 (Playwright + axe, 09/12/2026)
- 360, 390, 768, 820, 1024 e 1440: sem erro no console, sem rolagem lateral, prints antes/depois em todas as seções.
- 38 testes de interação em 390 e 1440 (prancha, etiqueta do órgão, câmera com atalhos/zoom/teclado/passeio, Mito ou verdade com botão e arrasto até o fim e "Jogar de novo", busca e temas do FAQ, "digitando", lista do que levar, registros e item da formação abrindo).
- Testes da 3.0: barra que some no topo e volta, Agendar do topo e do rodapé com o motivo marcado, menu, arrastar o painel pra fechar, anterior/próxima, Esc, formulário até a confirmação, mapa só no clique, âncoras, telefones, rolagem nativa.
- axe-core: 0 violação em 390 e 1440. Sem JavaScript: todo o conteúdo visível. Movimento reduzido: tudo visível de cara, rolagem sem animação.
- Prévia em arquivo único com a internet cortada: fontes, fotos e ícones carregam, zero pedido externo.
- Filtro de texto: nenhum travessão, seta em texto ou ponto médio.
- **Não verificado:** celular de verdade, o mapa do Google aparecendo (bloqueado aqui; o iframe sai com o endereço certo) e o WhatsApp abrindo de fato (wa.me bloqueado aqui; o link sai certo).

## Confirmar com o médico antes de publicar
1. **Manchete do topo:** "Precisão na técnica. Clareza em cada conversa." Ele aprova ou troca.
2. **RQE e especialidades (regra do CFM):** só aparece "RQE 31528" no Instagram. O site trata como **Cirurgia do aparelho digestivo** e fala de cirurgia oncológica, fígado/vias biliares/pâncreas e videolaparoscopia como **atuação**. Se ele tiver outro RQE, pôr o número.
3. O (24) 99997-2532 é WhatsApp? É ele ou a secretária que responde?
4. Telefone de agendamento: o Instagram mostra **(24) 3355-2532**; um diretório mostra (24) 3355-4414. O site usa o do Instagram.
5. Dias e horários, planos aceitos e valor da consulta particular (hoje: "confirme no agendamento").
6. Formação: faculdade, residências, onde fez a especialização em videolaparoscopia, anos. "Formação: Cirurgia geral" é dedução (pré-requisito da cirurgia digestiva): ele confirma ou sai.
7. Sociedades (CBC, SOBRACIL, CBCD etc.) e congressos: só entram se ele confirmar.
8. Outros locais (diretórios citam Santa Casa de Resende e Samer). O site só mostra o Núcleo IMC.
9. Qual foi a reportagem do RJ1 (tema e data), pra pôr o link.
10. **Fotos novas** (lista acima).
11. Aprovação de todos os textos educativos: as 5 áreas e os "Saiba mais", as respostas do FAQ, as 5 cartas do Mito ou verdade, as frases de cada órgão no monitor e os **3 passos da Abordagem** (novos na 4.0, montados com frases que já estavam no site).
12. Nome completo "Renan Sacramento Varginha" e o CRM-RJ 934925 conferem?
13. Receber o formulário no WhatsApp (padrão) ou por e-mail (Netlify Forms)?
14. Linha do rodapé "Responsável técnico: Dr. Renan Sacramento Varginha, CRM-RJ 934925, RQE 31528 (Cirurgia do aparelho digestivo)".
15. **Antes de aprovar, não indexar:** o `robots.txt` libera o Google. Enquanto for proposta, o Gu pode pôr `Disallow: /` (ou `X-Robots-Tag: noindex` no `_headers`) e tirar quando o médico aprovar.

## Arquivos
- `img/retrato-campanha.webp` (topo, cor tratada), `img/perfil-tom.webp` (medalhão, monocromático quente), `img/og.jpg` (compartilhamento 1200×630). Originais mantidos: `img/retrato.webp` e `img/perfil.webp` (o JSON-LD usa o `og.jpg`).
- `fonts/newsreader-latin.woff2` (pesos 300 a 500, tamanho óptico), `fonts/newsreader-italic-latin.woff2` (itálico, só PT-BR), `fonts/manrope-latin.woff2` + `LICENSE-manrope.txt` (OFL).
- `favicon.svg` (monograma R | V em curva, sem depender da fonte), `favicon-32.png`, `apple-touch-icon.png`.

## Versões anteriores (resumo)
- **1.0 (08/12):** retrato revelado pelos 3 portais da videolaparoscopia, prancha anatômica que acende os órgãos de cada área, central que mostra a mensagem do WhatsApp antes de enviar.
- **2.0 (08/12, "muita fala e pouca interação"):** textos cortados, simulador da câmera, Mito ou verdade, cartão do CRM que virava, busca no FAQ.
- **3.0 (08/12, auditoria):** topo com quem/especialidade/cidade, lista de credenciais, painel com anterior/próxima e arrastar pra fechar, mapa só no clique, JSON-LD de médico + FAQ, axe sem violação. Bugs corrigidos: grid alargando a página em 390 (`minmax(0,1fr)`), botões do topo embaixo da barra fixa, texto esperando a foto.
