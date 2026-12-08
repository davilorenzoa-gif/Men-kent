# Dr. Renan S. Varginha: central de atendimento (prévia 3.0 auditada, 08/12/2026)

Cirurgião em Resende, RJ. Dados tirados do print do Instagram que o Davi mandou (@dr.renanvarginha) e de diretórios públicos (Doctoralia, Santa Casa de Resende, listas do Núcleo IMC). **Nada enviado ao médico ainda.**

- Prévia pra abrir no celular: `renan-varginha-arquivo-unico.html` (562 KB, abre sem internet; o mapa do Google só aparece no site no ar e só quando a pessoa toca em "Mostrar o mapa").
- Site pro Netlify: a pasta inteira (`index.html`, `404.html`, `img/`, `fonts/`, `js/` (Lenis 1.1.13, MIT, com `LICENSE`), ícones, `_headers`, `netlify.toml`, `robots.txt`, `sitemap.xml`). Base directory = `sites/renan-varginha`. Endereço previsto: `proposta-renan-varginha.netlify.app`.

## Direção
- **Cor:** porcelana `#F2F3F0`, grafite esverdeado `#142220` e petróleo `#1D5953` (o tom do material do próprio Dr.). Nada de "azul hospital".
- **Fontes:** Newsreader (títulos, serifada editorial) + Instrument Sans (texto). Locais em `fonts/`.
- **3 WOWs:**
  1. **Retrato que se revela pelas incisões** (topo): a foto aparece por 3 círculos que nascem nos pontos de entrada da videolaparoscopia (umbigo e 2 pinças) e se fundem (máscara SVG com filtro goo). A especialização dele é o próprio efeito.
  2. **Prancha anatômica que responde** (Áreas de atuação): ilustração em SVG traçada no código (fígado, vesícula, vias biliares, pâncreas, estômago, esôfago, duodeno, intestinos). Cada área acende os órgãos que ela envolve, com linhas de legenda e hachura de prancha antiga. No PC muda com a rolagem; no celular, carrossel com bolinhas. O "Saiba mais" abre um painel com a prancha recortada na região.
  3. **Central de atendimento que mostra a mensagem antes de enviar:** o formulário (nome, telefone, e-mail opcional e motivo) monta a mensagem ao vivo num balão de WhatsApp; enviar abre o WhatsApp do consultório com tudo escrito. Junto, a lista "Primeira consulta: o que levar" com progresso e "mandar a lista para mim".
- **2.0 (mesmo dia, pedido do Davi: "muita fala e pouca interação"):** menos texto em todas as seções e mais coisa pra mexer:
  4. **Simulador da câmera de videolaparoscopia** (seção nova "Por dentro da videolaparoscopia"): mapa do abdome com os 3 portais; arrastar a alça (ou tocar no mapa, ou setas do teclado) move a câmera e o monitor mostra a cena "por dentro" com as 2 pinças saindo dos portais. Zoom 2,2× a 4,6×, atalhos por órgão, tocar no monitor fecha a pinça. Parado, faz um passeio sozinho. Nome e 1 frase do órgão embaixo.
  5. **"Mito ou verdade?"** (seção nova): baralho de 5 cartas pra arrastar (esquerda mito, direita verdade) ou responder pelos botões/setas; a carta vira e mostra a explicação, placar em bolinhas e "Você acertou X de 5" no fim.
  - Também: **cartão do registro** (CRM-RJ, CRM-SP, RQE) que inclina com o mouse, tem brilho holográfico e **vira** pra mostrar como conferir no CFM; títulos que sobem palavra por palavra; prancha com etiqueta ao tocar num órgão; balão do WhatsApp com "digitando..." e tiques azuis ao enviar; anel de progresso na lista do que levar; busca e temas no FAQ (destaca o termo, abre sozinho quando sobra 1); botões magnéticos; barra de leitura no topo. (A etiqueta que seguia o cursor e a seção de diferenciais saíram na auditoria.)
  - Referências do Originkit (estudadas na prévia e recriadas do zero): Swipe Stack (baralho), Tilt Card / Holographic (cartão do registro), Blur Reveal (títulos).
- Referências do briefing (deniserezende.com, hertz.digital, santofimiagraphic.com, bykatss.com): **não abriram daqui** (hosts fora da rede liberada). A direção veio do briefing e das descrições na busca, sem copiar nada.

## Funciona
- Menu com a seção ativa, menu de tela cheia no celular, barra de contato fixa embaixo no celular (some quando o teclado abre ou com painel aberto), botão flutuante do WhatsApp no PC.
- Lista de credenciais que abre cada item, cartão do registro e link pra conferir no portal do CFM.
- Formulário com validação, telefone normalizado, aviso de "não escreva sintomas", aceite da política, confirmação ("Mensagem pronta, Maria") com "abrir de novo" e "copiar a mensagem" (se o navegador bloquear a janela, avisa).
- FAQ com 8 perguntas em acordeão animado. Mapa do Google sob pedido + rota no Google Maps, Waze e copiar endereço.
- Política de privacidade (LGPD) em painel (`#privacidade`), links diretos `#area-hbp`, `#area-video` etc.
- `?embed` mostra tudo já no estado final (pra print/iframe).
- **Trocar o destino do formulário:** no topo do script, `DADOS.canalFormulario`: `'whatsapp'` (padrão) ou `'netlify'` (Netlify Forms; o formulário já tem `data-netlify` e o anti-robô).
- Analytics sem cookie (GoatCounter) comentado no `<head>`: criar a conta e tirar o comentário.

## Verificado (Playwright, 08/12/2026)
- 390, 768, 1024 e 1440: sem erro no console, sem rolagem lateral.
- Animação do topo (quadros no PC e no celular), as 5 áreas da prancha, rolagem que troca de área no PC, carrossel no celular, menu, painéis abrindo e fechando (Esc devolve o link pra `#areas`), erros do formulário, mensagem do WhatsApp gerada (`wa.me/5524999972532?text=...`), tela de confirmação.
- Prévia em arquivo único aberta com a internet cortada: fontes, fotos, Lenis e ícones carregam, zero pedido externo.
- **Não verificado:** o mapa do Google (bloqueado aqui; no site no ar ele carrega, e há plano B com o endereço), envio pelo Netlify Forms (só funciona publicado), celular de verdade.

## Verificado na 2.0 (Playwright, 08/12/2026)
- 390, 768, 1024 e 1440: sem erro no console, documento com a largura da tela em todas as seções.
- Câmera: os 5 atalhos levam ao órgão certo, zoom, arrastar a alça no PC, tocar no mapa no celular, setas do teclado, pinça, passeio automático.
- Mito ou verdade: botões, arrastar com o dedo (toque simulado) e com o mouse, tela final e "Jogar de novo". Rodado 3 vezes seguidas sem falha.
- Cartão que vira, etiqueta do órgão, busca do FAQ (filtra, marca, aviso de nada encontrado, temas), "digitando...", anel da lista.
- Prévia em arquivo único: mesmos testes passando, zero pedido externo (fora o mapa do Google).
- **Não verificado:** celular de verdade (toque real e desempenho do monitor em aparelho fraco).

## Auditoria e evolução (3.0, 08/12/2026)
Briefing colado pelo Davi: auditoria completa e evolução "nível estúdio premium" (confiança, autoridade, acolhimento, contato fácil), sem trocar a identidade. Referências pedidas (Aesop, Cleveland Clinic, Mayo Clinic) **não abriram daqui**; usei os princípios conhecidos delas (hierarquia clara, contato sempre à mão, credencial verificável, texto curto e calmo), sem copiar nada.

**O que mudou**
- **Topo:** quem é, especialidade, cidade e contato em 1 tela. Sobretítulo "Cirurgião do aparelho digestivo | Resende, RJ", linha de atuação, endereço, **Agendar consulta** + **WhatsApp** lado a lado e CRM/RQE embaixo. O texto aparece na hora (antes esperava a foto, até 4 s); a foto se revela por cima. No celular o retrato é recortado no rosto (viewBox próprio) e os botões cabem na 1ª tela até em 360×740; a barra fixa de contato fica escondida enquanto os botões do topo aparecem.
- **Autoridade:** a linha do tempo virou **lista de credenciais** (RQE, especialização, atuação, formação, registros, atendimento, comunicação) com ícone, abre e fecha, e o cartão do registro com o link do CFM ao lado. A seção "Diferenciais" saiu (repetia o que a lista já diz).
- **Áreas:** painel com **Área anterior / Próxima área** (troca sem fechar), botões de Agendar/WhatsApp fixos no pé do painel, alça e **arrastar pra baixo fecha** no celular.
- **Central:** botão mostra "Abrindo o WhatsApp..." com ícone girando antes da confirmação. Continua só nome, telefone, e-mail opcional e motivo.
- **Microinterações:** saiu a etiqueta que seguia o cursor (atrapalhava a leitura), parallax do topo reduzido a 36 px, botões magnéticos mais sutis, `prefers-reduced-motion` cobre tudo (inclusive os novos).
- **Menu do celular:** WhatsApp, Ligar com ícone e endereço.
- **Mapa:** o iframe do Google **só carrega quando a pessoa pede** ("Mostrar o mapa"), com endereço e rotas visíveis antes (privacidade/LGPD e velocidade). A política de privacidade fala isso.
- **Rodapé:** faixa "Agendar consulta" + WhatsApp, linha de responsável técnico com CRM e RQE, títulos de coluna sem virar cabeçalho.
- **SEO local:** descrição nova, geo meta, og completo, **JSON-LD** com `Physician` (CRM e RQE como `identifier`, endereço, geo, contato, área atendida, `knowsAbout`), `WebSite` e `FAQPage` gerada das 8 perguntas.
- **Desempenho:** Lenis local (era unpkg), foto do topo com `preload` e `fetchpriority`, cache longo pra fontes/js/img no `_headers`. **Zero pedido externo** até a pessoa abrir o mapa ou o WhatsApp.
- **Acessibilidade:** axe-core com 0 violação em 390 e 1440, h1 lido certo ("Dr. Renan S. Varginha"), botão flutuante dentro de `<aside>`, Tab chega nos botões do topo, Esc fecha painel.

**Bugs achados e corrigidos**
- Painel das áreas e faixa do rodapé **alargavam a página em 390** (grid crescendo até o tamanho do botão): `minmax(0,1fr)` + padding menor nos botões só no celular.
- Botões do topo ficavam **embaixo da barra fixa** no celular pequeno.
- Texto do topo esperava a foto carregar.
- Leitor de tela lia o nome grudado ("Dr.RenanS. Varginha").

## Verificado na 3.0 (Playwright + axe, 08/12/2026)
- 390, 768, 1024 e 1440 (e o topo em 360 e 1280): sem erro no console, sem rolagem lateral.
- Todos os testes da 2.0 de novo (câmera, mito ou verdade, cartão, FAQ, formulário) em 390 e 1440, duas rodadas.
- Novos: barra que some no topo e volta, Agendar do topo e do rodapé levando à central com o motivo marcado, menu com WhatsApp, item da lista de credenciais abrindo, anterior/próxima no painel, Esc, arrastar a alça fecha (e arrastar pouco volta), "Abrindo o WhatsApp..." e confirmação, mapa só no clique, todas as âncoras existem, telefone e WhatsApp com o número certo.
- Prévia em arquivo único: os mesmos testes com a internet cortada, zero pedido externo.
- **Não verificado:** celular de verdade, o mapa do Google aparecendo (bloqueado aqui; o iframe é criado com o endereço certo) e o WhatsApp abrindo de fato (wa.me bloqueado aqui; o link sai certo).

## Confirmar com o médico antes de publicar
1. **RQE e especialidades (regra do CFM):** só aparece "RQE 31528" no Instagram. O site trata como **Cirurgia do aparelho digestivo** e fala de cirurgia oncológica, fígado/vias biliares/pâncreas e videolaparoscopia como **atuação**. Se ele tiver RQE de Cirurgia Oncológica ou outra, pôr o número; se não tiver, ele aprova o texto como está.
2. O (24) 99997-2532 é WhatsApp? É ele ou a secretária que responde?
3. Telefone de agendamento: o Instagram dele mostra **(24) 3355-2532**; um diretório mostra (24) 3355-4414. O site usa o do Instagram.
4. Dias e horários de atendimento, planos aceitos e valor da consulta particular (hoje o site diz "confirme no agendamento").
5. Formação: faculdade, residências, onde fez a especialização em videolaparoscopia, anos. Hoje a lista de credenciais só diz o que o registro comprova, sem instituição nem ano. O item "Formação: Cirurgia geral" é dedução (é o pré-requisito da cirurgia digestiva): ele confirma ou a gente tira.
6. Sociedades (CBC, SOBRACIL, CBCD etc.) e congressos: só entram se ele confirmar.
7. Outros locais de atendimento: diretórios citam Santa Casa de Resende e Samer (Montese). O site só mostra o Núcleo IMC.
8. Qual foi a reportagem do RJ1 (tema e data), pra pôr o link.
9. **Fotos:** as duas atuais saíram do print do Instagram e foram ampliadas com IA (Real-ESRGAN). Pedir fotos originais ou um ensaio rápido no consultório.
10. Aprovação dos textos educativos (as 5 áreas, os "Saiba mais" e as respostas do FAQ) Publicidade médica é responsabilidade dele perante o CRM.
11. **Textos da 2.0:** as 5 cartas do "Mito ou verdade" (afirmação e explicação) e as frases curtas de cada órgão no monitor da câmera. São gerais e sem promessa, mas ele precisa aprovar.
12. Nome completo "Renan Sacramento Varginha" (dos diretórios) e o CRM-RJ 934925 conferem?
13. Quer receber o formulário no WhatsApp (padrão) ou por e-mail (Netlify Forms)?
14. **Textos da 3.0:** a lista de credenciais (7 itens) e a linha do rodapé "Responsável técnico: Dr. Renan Sacramento Varginha, CRM-RJ 934925, RQE 31528 (Cirurgia do aparelho digestivo)".
15. **Antes de aprovar, não indexar:** o `robots.txt` libera o Google. Enquanto for proposta, o Gu pode pôr `Disallow: /` (ou `X-Robots-Tag: noindex` no `_headers`) e tirar quando o médico aprovar.

## Arquivos
- `img/retrato.webp` (topo), `img/perfil.webp` (Conheça o médico), `img/og.jpg` (imagem de compartilhamento 1200×630).
- `favicon.svg` (monograma RV em curva, sem depender da fonte), `favicon-32.png`, `apple-touch-icon.png`.
