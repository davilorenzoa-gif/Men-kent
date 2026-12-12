# Aula 3 · A mensagem do WhatsApp

**Em uma frase:** a mensagem que o site escreve é o primeiro atendimento do cliente, então ela tem que ser curta, completa e terminar com uma pergunta.

## O formato (master §7, item 5)
1. Saudação curta com o nome do negócio
2. **O que a pessoa escolheu** (itens, opções, quantidades)
3. Dados mínimos que o dono precisa (retirada/entrega, bairro, nome)
4. **Uma pergunta no fim**, pra conversa continuar

Exemplo:
```
Oi, King Lanches! Quero fazer um pedido:
• 2x King Magnífico
• 1x Batata
Retirada no balcão. Meu nome é Ana.
Consegue confirmar o valor e o tempo?
```

## O formulário pede só o necessário
- Nome e o pedido. Nada de CPF, e-mail ou data de nascimento sem motivo (LGPD, `gudev/03` "Lado jurídico").
- Saúde: sem campo de sintoma ou exame (regra CFM). O Renan mostra a mensagem **antes** de enviar.
- Lei de **Postel**: aceitar telefone com ou sem traço, parêntese e DDD. Quem limpa é o código.

## Código: montar e abrir
```js
var ZAP = "5511999999999"; // TROQUE AQUI: só números, com 55 e DDD
function zapUrl(texto) {
  return "https://wa.me/" + ZAP + "?text=" + encodeURIComponent(texto);
}
```
- Sempre `encodeURIComponent` (acento, quebra de linha e "&" quebram a URL sem ele).
- O que o visitante digitou entra com `textContent` na tela, nunca em `innerHTML` (`gudev/03`, Segurança).
- Link externo com `target="_blank"` leva `rel="noopener"`.

## O bug do pop-up bloqueado
Se a animação roda antes de abrir o Zap, `window.open` dentro de `setTimeout` é **barrado pelo navegador** (Eduburger's, `gudev/05`). A receita:
```js
botao.addEventListener("click", function () {
  var j = window.open("", "_blank");      // abre vazia NO clique
  animarEnvio(function () {
    var url = zapUrl(mensagem());
    if (j) { j.opener = null; j.location.href = url; }
    else { location.href = url; }          // bloqueou mesmo assim: vai na mesma aba
  });
});
```

## Teste obrigatório
Clicar em **todo** botão de Zap e ler a mensagem que chegou. Número certo? Acentos ok? Itens certos? Nenhum `href="#"` sobrando (`gudev/03`, Polimento).
