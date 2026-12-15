# Auditoria da 2.0: conversão, otimização e celular (15/12/2026)

Pedido do Davi: "fazer a GuDev parecer uma empresa capaz de sites de alto nível e, ao mesmo tempo, convencer um comerciante a contratar". Regra: preservar tudo que já funcionava (3D, rolo curvo, laboratório, acordeão, menu, planos B).

## O que estava travando a venda
| Problema | Onde | Por que pesa |
|---|---|---|
| Nenhum botão de WhatsApp fixo no celular | todo o site | No celular o botão do topo some; entre o herói e o contato o comerciante não tinha como chamar sem rolar até o fim |
| Sem prova no 1º quadro | herói | Promessa e botão, mas nada que dissesse "eles já fizeram isso pra alguém" |
| Sem "como funciona" | — | Comerciante tem medo de pagar no escuro; o processo real (prévia antes, 50/50, domínio no nome dele) não aparecia |
| Sem dúvidas/objeções | — | "Já tenho Instagram", "já tenho iFood", "quanto custa", "o site é meu?" ficavam sem resposta |
| Preço escondido até onde é fixo | serviços | Google em Dia (R$ 97, paga depois) e plano (R$ 60) são fixos e são a porta de entrada barata |
| Tecnologia em língua de programador | tecnologia | fps e triângulos impressionam, mas o dono quer saber "abre rápido? o Google acha?" |
| Contato era um botão só | contato | Mensagem genérica; o Davi recebia "quero um site" sem saber o ramo nem o que a pessoa quer |
| Carrossel do celular sem dica | trabalhos | Não dava pra saber que tinha 8 trabalhos nem quantos faltavam |
| LCP do celular 2,9–3,5 s | herói | O primeiro desenho da tela esperava o main.js (130 KB) baixar e rodar |

## O que mudou
- **Barra "Pedir orçamento" fixa no celular** (`data-barra`): aparece depois do herói; some no laboratório (pra não cobrir os botões da peça), no contato e com o menu aberto. Escondida = `inert`, fora do leitor de tela.
- **Herói**: botão principal "Pedir orçamento no WhatsApp", subtítulo com o benefício (sem taxa de app) e prova "Já feitos pra Katraka · Andrade Ferro e Aço · Péçaí". No 390 × 844 promessa, botão e prova cabem sem rolar.
- **Serviços com preço onde é fixo**: Site = "Orçamento no WhatsApp"; Google em Dia = "R$ 97 · paga depois"; Plano = "R$ 60/mês · opcional". No celular a etiqueta aparece embaixo do nome.
- **Como funciona** (seção nova): 4 passos reais (chama → prévia → ajustes sem custo → 50% + 50% com domínio no nome dele), linha que enche com a rolagem e volta ao subir, botão "Quero a minha prévia". Sem prazo prometido.
- **Tecnologia "pra você"**: Abre rápido no 4G · O Google entende · Qualquer celular, antes do painel de medidas (o painel ficou).
- **Dúvidas** (seção nova, 8 perguntas com as objeções do `gudev/02`), uma aberta por vez, e o `build.mjs` gera o JSON-LD `FAQPage` a partir do próprio HTML.
- **Contato = monte sua mensagem**: ramo (8 opções), o que quer (site, Google Maps, os dois, não sei) e nome do negócio opcional. A mensagem aparece num balão antes de abrir o WhatsApp. O Davi já recebe o lead qualificado.
- **Carrossel**: setas, contador "3 / 8" e trilho de progresso.
- **Eventos**: todo botão de WhatsApp tem `data-evento` (topo, herói, como, barra, contato, rodapé, menu) e empurra `whatsapp_clique` no `dataLayer` / `gtag` se existir. Pronto pra quando ligarem o Google Analytics/Ads; hoje não manda nada pra fora.
- **Velocidade**: o `main.js` entra depois da 1ª pintura (script de 1 linha com `requestAnimationFrame` + `setTimeout`). O título e o pôster aparecem sem esperar o GSAP.
- Menu do celular com 7 itens (cabe em tela baixa com rolagem), hover só em aparelho com mouse (no toque ficava aceso).

## Evidências (rodadas aqui, 15/12/2026)
- **Lighthouse celular**: antes 89–94 (LCP 2,9–3,5 s). Com as seções novas e o JS ainda bloqueando a pintura: 89–91 (LCP 3,2–3,5 s). Depois do `main.js` pós-pintura, 5 rodadas: **98, 92, 98, 98, 98**, LCP **2,1 s** (uma rodada 3,1 s), TBT 70–90 ms, CLS 0, acessibilidade/boas práticas/SEO 100. Relatório: `qa/lighthouse-celular.html`.
- **Lighthouse computador**: 2 rodadas **100/100/100/100**, LCP 0,5–0,6 s, TBT 0. `qa/lighthouse-computador.html`.
- **axe**: 0 violações em 390, 430, 768, 1024, 1440 e 1920; nenhuma rolagem lateral (scrollWidth = clientWidth). Console: só os avisos "GPU stall due to ReadPixels" que o próprio print gera.
- **Teste de conversão no 390** (`qa/conv-390-*.png`): barra escondida no topo, visível em serviços e dúvidas, escondida no laboratório (conferido em 3 pontos), no contato e com o menu aberto; carrossel começa em 1/8 com a seta ← desligada e vai pra 3/8 com 2 toques; passos 3/4 e 4/4 acesos conforme a rolagem; dúvidas abrem uma por vez; mensagem montada = link do WhatsApp (conferido decodificando o link, com "&" no nome); clique gera `{"event":"whatsapp_clique","origem":"wa_contato"}`.
- **Agent Browser** (`qa/ab-390-monta-mensagem.png`): os 12 rádios e o campo aparecem com nome acessível; clicou Oficina + Google Maps + "Oficina do Zé" e a mensagem saiu certa.
- **Planos B**: sem WebGL (pôster, aviso, chips desligados, 8 cartas, 0 erros); movimento reduzido (pôster, botão "Ativar o 3D" carrega o 3D, 0 erros); menu (foco vai pro 1º link e volta pro botão).
- **Arquivo único**: 1,92 MB, abre offline em 390 e 1440, 3D pronto, 0 imagem quebrada, 0 pedido externo, 0 erro.
- Prints de antes: `qa/antes-auditoria/`.

## O que não foi verificado / decidir
- **Mostrar R$ 97 e R$ 60 no site** contraria o "o preço nunca é dito primeiro pela gente" do `11`, que é regra de abordagem no WhatsApp. No site, quem chegou já está procurando. Se o Davi preferir, é trocar 2 etiquetas e 2 frases.
- Não tem link "ver site no ar" dos clientes: nenhum endereço final confirmado no repo (`katraka.com.br` ainda não foi confirmado como do Alexandre).
- Celular de verdade não foi testado (aqui é GPU de software).
- Nenhuma medida de conversão real: o site não está no ar. Quando subir, ligar o GA4/Ads e comparar origem dos cliques (`data-evento`).
