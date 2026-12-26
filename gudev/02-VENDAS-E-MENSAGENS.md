# Vendas e mensagens

## O Radar de Clientes
- **Onde fica:** num link do claude.ai, o "GuDev · Painel e Radar". O Gu e o Davi usam juntos.
- **O que tem:**
  - uns 330 leads do Brasil todo, todos com nota de 4,7 pra cima, 150 ou mais avaliações, celular e **sem site próprio**;
  - os segmentos de pizzaria, hamburgueria, açaí, doceria, barbearia, salão, pet e outros.
- **Dono do lead:** cada lead tem um dono. **Próximo lead** só abre leads seus ou da sua parte da fila, então os dois nunca mandam pro mesmo. O follow-up só aparece pros leads que você mesmo mandou.
- **Status:** A contatar → Mensagem enviada → Respondeu → Reunião marcada → Fechou / Não quis.
- **Botões 1ª/2ª mensagem:** abrem o WhatsApp com o texto já personalizado. Quem envia é a pessoa, na mão. **Nunca disparo em massa**, porque o WhatsApp bane.

## Limites pra não tomar ban
- **Até 20 mensagens novas por dia, por pessoa.**
- Mandar em **blocos de 5, com uns 30 min entre os blocos**.
- Follow-ups (mensagem 2) podem ir direto, porque a conversa já existe.
- Dia bom de mandar: de segunda a sexta, de manhã ou no começo da tarde.

## Mensagem 1 (primeiro contato)
Estrutura que converte: **saudação → perfil e nota deles → a dor → quem somos → um pedido pequeno (a prévia grátis).**

> Boa tarde! Vi o perfil da **{nome}** no Google Maps — **{nota}** estrelas com **{avaliações}** avaliações, mandaram muito bem 👏
>
> Uma coisa que reparei: quem acha vocês no Google e quer ver o cardápio com preço **{cai só no Instagram / cai no app de entrega, que fica com uma parte de cada pedido / não acha um site de vocês}**. Muita gente desiste bem nessa hora.
>
> Sou o **{Davi}**, da GuDev, faço sites pra negócios locais. Posso montar uma prévia do site de vocês e te mandar um vídeo curtinho mostrando como ficou? É de graça, sem link pra clicar 🙂

**A dor muda por segmento:**
- **Comida:** "quer ver o cardápio com preço…"
- **Doces:** "quer ver os bolos e doces pra encomendar…"
- **Agenda (barbearia, salão, estética, pet):** "quer ver preço ou marcar horário… e acaba tendo que mandar mensagem pra perguntar tudo."

**Variante do pedido:**
> Topa ver como ficaria? Eu monto o site de vocês e te mando um vídeo de 15 segundos aqui mesmo. Se não curtir, é só ignorar.

**Por que vídeo e não link:** um dono não quis abrir o link da proposta por medo de vírus. Na 1ª conversa, mande o **vídeo de 15s** gravando a tela da prévia. O link só vai depois que ele responder.
**Prioridade:** leads **sem nenhum link** no Google respondem cerca de 20%, contra cerca de 7% de quem tem Instagram ou iFood. O Radar já coloca esses primeiro na fila.

## Mensagem 2 (follow-up, 2 dias depois, sem resposta)
Traz um motivo novo. Nada de "só passando".

> Boa tarde! Passando só pra deixar uma condição dos 3 primeiros clientes: eu faço o site da **{nome}**, coloco no ar, e vocês só pagam depois de ver funcionando e aprovar. Quer que eu monte a prévia? Responde só "quero" 🙂

Ou:

> Boa tarde! Última mensagem, prometo 😅 Pros 3 primeiros clientes o risco é todo meu: faço o site da **{nome}**, vocês veem no ar e só pagam se aprovarem. Posso começar a prévia?

**Oferta piloto (3 primeiros clientes):** paga só depois do site no ar e aprovado, e o 1º mês do plano é por nossa conta. Em troca, o cliente autoriza usar o site no portfólio.

## Quando pedem a prévia
1. Avisa que monta em até 24h. **A GuDev promete responder em até 24h.**
2. Passa o nome, a cidade e o que tiver (fotos, cardápio) pro Gu, ou constrói o rascunho aqui e manda o HTML pra ele.
3. O Gu gera a proposta e sobe em `proposta-<nome>.netlify.app`.
4. Mensagem de envio:
   > Oi! Montei a prévia de como ficaria o site da {nome}, com {o que tem de especial}: {link}
   > Dá uma olhada e me fala o que achou!

## A proposta (o que o cliente vê)
- **Topo:** "O site da {nome} já começou."
- **Prévia do site:**
  - No PC, a prévia roda animada.
  - No celular, aparece como imagem, com o botão **"Ver o site animado"**, que abre o site numa gaveta dentro da própria proposta.
  - A prévia mostra só **50%** do site. Depois vem o cadeado "o resto libera quando você fechar" e os links não funcionam.
- **Preço:** o valor combinado com o cliente (referência R$ 800, ver `01`). Nada de "de/por" nem "vagas limitadas" inventadas. Depois, a oferta do plano mensal.
- **Fechamento:** o botão leva pro WhatsApp. O Pix é combinado no chat.

## Lead quente que sumiu (pediu prévia, falou com o "chefe", marcou de pagar e não voltou)
É normal: correria, sócio, dinheiro. **Ritmo do follow-up:**
1. **Na hora:**
   > Oi! Tudo certo por aí? Imagino que a semana tá corrida. Só pra não deixar parado: o site da {nome} tá pronto pra ir pro ar, já com os ajustes que você pediu. Quando você e seu sócio conseguirem ver, me dá um toque que eu resolvo tudo no mesmo dia 👍
2. **3 dias depois:**
   > Oi! Passando rapidinho: se o valor tiver pesado, dá pra fazer metade agora e metade quando o site estiver no ar. Consigo manter essa condição até sexta. O que fica melhor pra vocês?

   Só prometa o prazo se for verdade.
3. **1 semana depois:**
   > Oi! Vou deixar o projeto da {nome} guardado aqui. Se quiser retomar, é só me chamar que coloco no ar rapidinho. Sucesso aí!

Depois disso, para. Correr atrás demais derruba o preço.

## Objeções comuns
- **"Já tenho Instagram."** O Instagram não aparece bem no Google e não mostra cardápio com preço organizado. O site é a vitrine que recebe quem vem do Google e manda pro WhatsApp.
- **"Já tenho iFood."** O iFood fica com uma parte de cada pedido. Pelo site, o pedido chega direto no WhatsApp, sem taxa. Dá pra manter o iFood também e pôr os botões dos apps no site.
- **"Tá caro."** É um pagamento só, e o site é dele pra sempre (o domínio fica no nome dele). Se trouxer uns poucos pedidos a mais por mês, já se pagou. Dá pra fazer 50% agora e 50% quando estiver no ar. Se ainda travar, desconto só com motivo (ver `01`).
- **"Vou ver com meu sócio."** Ótimo! Mande o link da prévia pra ele. Fico no aguardo, e qualquer dúvida dele eu respondo.

## Venda perdida
Para cada venda que não fecha: anotar o motivo e, com educação, pedir um feedback ao cliente. Isso melhora a próxima.

## Quando um cliente FECHA
Só depois de fechar: ler as **avaliações negativas** dele no Google e usar o site pra responder às reclamações com honestidade. Exemplo: "carne veio crua" vira a opção de escolher o ponto da carne no pedido. Nunca esconder nem mentir.

## Testes novos (26/12/2026, ainda sem resultado)
- **"A outra metade":** visita a pé com cartão (print do site cortado ao meio + QR da prévia). Não gasta mensagem fria no Zap, que agora testa limite mensal pra quem não responde.
- **Pergunta com duas opções boas** no lugar de "quer ver?", depois da 1ª resposta.
- **Indicação:** pedir uma pessoa específica na entrega. Brinde por indicação pode; por avaliação, nunca.
Textos, argumentos com fonte e o que anotar: `gudev/aprendizados/pesquisa-geral-2026-12-26.md`, seção 3.
