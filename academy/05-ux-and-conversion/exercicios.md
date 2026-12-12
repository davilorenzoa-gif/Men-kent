# Exercícios · Módulo 05

## 1. Achar a ação (aula 1)
Abra `sites/mestre-das-motos/index.html` no navegador em 390 px. Conte quantos botões diferentes existem e escreva qual é a ação principal. Ela aparece no topo, no meio e no fim com o mesmo texto? O acento da marca está só nela?

## 2. Gesto que vira dado (aula 2)
Escolha um site nosso cujo WOW **não** alimenta o pedido. Proponha como o gesto viraria uma linha na mensagem do Zap.

## 3. Escrever a mensagem (aula 3)
Escreva a mensagem que o site da Oficina Mestre das Motos deveria montar quando a pessoa escolhe um serviço. Siga o formato: saudação, o que escolheu, dado mínimo, pergunta. Depois diga quais campos o formulário precisa ter (e quais **não**).

## 4. Caça ao dado inventado (aula 4)
Leia o README de `sites/oliveira/` e separe o que é confirmado do que é "exemplo" ou "falta". Algo "exemplo" aparece no site sem aviso?

## 5. Teste do polegar (aula 5)
No Playwright em 390×844: algum alvo de toque menor que 44 px? Alguma coisa presa por cima de botão? Tem rolagem lateral? Anote a linha do CSS culpada.

## 6. Depois do clique (aula 6)
Escreva o "obrigado" e 5 perguntas de FAQ pra Péçaí atacado (`sites/pecai`), usando só o que é real. O que não se sabe vira pergunta pro Davi, não resposta inventada.

---

## Gabarito comentado: King Lanches
- **Ação principal:** "Enviar pedido pelo WhatsApp", na comanda.
- **WOW que vira pedido:** a vitrine em carrossel 3D é integrada à comanda: escolher já adiciona.
- **Mensagem:** itens, quantidades e subtotal; quem confirma valor e pagamento é a casa.
- **Honestidade:** FAQ "O pedido já fica confirmado quando eu envio? Não." e preço `null` = "a confirmar" pro King Magnífico e os hot dogs.
- **Obrigado:** "Pedido enviado." + próximo passo + "Abrir o WhatsApp de novo".
- **Completo:** `404.html`, `privacidade.html`, `robots.txt`, `sitemap.xml`, `_headers`, favicon e apple-touch-icon.
- **O que criticar:** as fotos são ilustrativas do Unsplash. Pro cliente real, a prova mais forte (foto da casa) ainda falta.
