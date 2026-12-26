# Pesquisa a fundo, parte 2 (24/12/2026)
Pedido do Davi: "vá além, pesquise mais coisas que você pode usar". 19 vídeos ouvidos com transcrição, comentários do TikTok, dados oficiais de navegador, 4 skills lidas no código. Views medidas no dia.

## O que muda na GuDev
1. **O assunto que o dono de comida procura é "cardápio", não "site".** Vídeos de cardápio digital falam com o dono; vídeos de site falam com quem quer *vender* site.
2. **Duas demos pra mostrar em vez de explicar:** `mesa-giratoria` com **Meu prato** (o prato do lead na mesa, na hora) e `prato-na-mesa` (o lanche em 3D na mesa do cliente).
3. **O Claude agora ouve vídeo:** `gudev/ferramentas/ouvir_video.sh <link ou arquivo>`.

## 1. Mercado: cardápio digital
| Vídeo | Views | O que chama atenção |
|---|---|---|
| pede.me | 222 mil | 130 comentários |
| scarlettdodelivery | 114 mil | 127 comentários |
| fernandomiranda777_ | 99,8 mil | 174 comentários |
| menuau | 71,8 mil | **495 comentários**, muitos de dono querendo comprar |
| neural.scales | 54,4 mil | 709 compartilhamentos, cardápio em realidade aumentada |

- Perguntas dos donos no menuau: quanto custa, tem Zap, avisa o cliente quando o pedido sai.
- Dores: comissão do iFood, depender do dono pra tudo, pedido chegar bagunçado.
- **Concorrente:** o menUAU cobra **R$ 59,90/mês com 30 dias grátis** e é um *sistema* (painel, impressão, status do pedido).
- **Nosso ângulo:** "cardápio bonito que manda o pedido pronto pro seu WhatsApp, sem comissão por pedido". **Ser honesto:** o nosso não imprime comanda, não controla estoque nem avisa status. Quem precisa disso precisa do sistema; o site convive com ele (botão leva pro sistema).
- Do outro lado, "fiz o site da loja da minha mãe em 10 minutos de graça" (150 mil) ensina todo mundo a fazer e vender site. Oferecer só "um site" vai ficar cada vez mais fraco; mostrar o prato **dele** funcionando não.
- **Realidade aumentada vende?** Misto. [Journal of the Academy of Marketing Science](https://link.springer.com/article/10.1007/s11747-022-00919-x): aumenta desejo e intenção de compra. [Washington State University](https://news.wsu.edu/press-release/2026/02/18/augmented-reality-menus-may-help-restaurants-attract-customers/): mais vontade de visitar e contar pra alguém (intenção, não venda). [TU Delft, restaurante de verdade](https://repository.tudelft.nl/record/uuid:0a814007-0d67-4ec0-9a7c-f789e8d80e1e): **não aumentou o valor do pedido**. Usar como chamariz, nunca prometer venda.

## 2. Google Maps: dois erros virais pra não copiar
- **Encher o nome do perfil de serviço** (ensinado pelo hyago.lynk) e **dar chocolate por avaliação** (daysongbarber): contra as regras do Google. Bom assunto de post: "o conselho viral que pode derrubar seu perfil".
- De blog, **confirmar antes de falar pra cliente** (não consegui abrir a fonte do Google): verificação por vídeo pra perfil novo no Brasil; sugestão de edição que entra sozinha se o dono não responde em 4 dias; proibição de pedir que o cliente cite o nome do funcionário.

## 3. Instagram: Reels de teste
> **Correção de 26/12/2026:** pedem 200 seguidores em conta profissional. A @gudev.ofc ainda não pode usar.
[Página oficial](https://creators.instagram.com/blog/instagram-trial-reels): o reel vai **primeiro pra quem não segue**; números em ~24 h; pode passar pros seguidores sozinho se for bem nas 72 h. É o melhor remédio pro problema da @gudev.ofc (quase não é entregue). **Não confirmei quem tem direito em 2026:** o Davi vê se aparece a chave "Teste" na tela de publicar.

## 4. Ferramentas testadas ou lidas
| Ferramenta | Veredito |
|---|---|
| **faster-whisper** (MIT) | **Serve.** Transcreve com tempo, grátis, sem chave, ~20–35 s por minuto. Erra gíria e nome próprio |
| **model-viewer** 4.4.0 (Apache 2.0) | **Serve.** 3D e realidade aumentada em Android e iPhone. Falta testar a câmera em celular |
| **Tripo pra comida** | **Serve com ressalva.** Hambúrguer ficou muito bom com 1 foto; o verso é inventado |
| **Achar o prato na foto** (código nosso) | **Serve** pra foto de cima: exato em 5 de 8, perto nas outras 3 |
| skill `/jury` (juliobsz, MIT) | Lida, **não testada** (o ambiente barrou os scripts). Régua boa: design 40, uso 30, criatividade 20, conteúdo 10; celular abre em < 2,5 s, página < 3 MB, JS < 300 KB. Castiga efeito colado por cima, só fade, abertura longa e foto de banco |
| `real-sound` (leonxlnx/earshot, MIT) | Lida. Trilha só com gravação real e licença anotada. Instalar no próximo vídeo |
| `reanimate` (MIT), `rea-video` (Apache 2.0) | Lidas. Refazer animação de vídeo quadro a quadro; já temos parecidas |
| `@imgly/background-removal` 1.7 | **Não** pôr em site de cliente: licença restritiva (AGPL) |
| Catálogos vistos só pela descrição | polyfork-catalog (4.389 modelos 3D, CC BY), 3d-model-anything (iPhone → 3D). Ler antes de usar |

## 5. CSS que já dá pra usar (dados do [webstatus.dev](https://webstatus.dev), 24/12/2026)
- **Funciona nos 3 navegadores, com reserva pra celular antigo:** animação presa à rolagem em CSS (desde 27/10/2026), transição entre páginas diferentes e `anchor-positioning` (08/12/2026), `sibling-index()` (08/2026), `contrast-color()` e `field-sizing`.
- **Ainda só em parte:** gatilho de rolagem (`animation-trigger`, só Chrome), `scroll-state`, `corner-shape`, `interpolate-size`, WebGPU, WebXR (só Chrome no Android). Só como enfeite.
- **Vale agora:** foto do cardápio que voa pra página do prato **entre dois HTMLs**, sem biblioteca.

## 6. Próximos testes, em ordem
1. Davi: abrir as duas demos no celular; Gu: subir o `prato-na-mesa` no Netlify pra testar a câmera.
2. Gravar a tela do **Meu prato** com a foto de 1 lead e mandar no lugar do vídeo de 15 s. Comparar respostas em ~20 leads.
3. Reel de teste com "Seu cardápio ainda é um PDF?" usando a mesma gravação.

## O que não consegui
Página do Google sobre avaliações e elegibilidade dos Reels de teste; rodar a `/jury`; câmera em celular real. Transcrição automática tem erro: nenhuma frase daqui deve ser citada como literal.
