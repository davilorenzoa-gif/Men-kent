# Mãe Solteira 2.0: CTA, legibilidade e testes (03/12/2026)

Resposta ao feedback do Davi sobre a 1.0. O que já está aplicado na 2.0 vem marcado com ✅.

## 1. CTA final (os 3 já estão renderizados)
O final virou **marca → frase → botão**. O botão cai na batida de 40,05 s, e a tela fica parada 0,8 s depois que a música acaba, pra dar tempo de ler.

| Arquivo | Botão | Linha 2 | Linha 3 | Onde usar |
|---|---|---|---|---|
| `gudev-mae-solteira-2.mp4` ✅ | CHAMA NO WHATSAPP | (11) 96465-0141 | manda: QUERO MEU SITE | Reels e status do WhatsApp (o número aparece; "QUERO MEU SITE" mostra de onde veio o lead) |
| `gudev-mae-solteira-2-bio.mp4` ✅ | LINK NA BIO | @gudev.ofc | orçamento direto no WhatsApp | Reels/Instagram (link da bio leva pro wa.me) |
| `gudev-mae-solteira-2-coment.mp4` ✅ | COMENTA "SITE" | a gente te chama | @gudev.ofc | TikTok (comentário pesa no alcance; responder cada um no direct) |

Mais CTAs curtos que cabem no mesmo botão (trocar `CTAS` no `film.js` e renderizar só de 39 s pra frente):
- "QUERO O MEU" + número (o mais curto)
- "MANDA UM OI" + número (o mais leve, pra quem tem vergonha de pedir orçamento)
- "SEU PERFIL NO GOOGLE TÁ ASSIM?" + "manda GOOGLE no WhatsApp" (puxa pro **Google em Dia, R$ 97**, a oferta de entrada; ver `11`)
- Legenda do post (vale pra todas): "Manda QUERO MEU SITE no WhatsApp (11) 96465-0141 que o Davi te responde." + fixar um comentário com o link do wa.me.

## 2. Legibilidade e ritmo (o que mudou da 1.0 pra 2.0)
- ✅ **Duplicação/glitch no texto:** a aberração cromática ficou com menos da metade da força e só aparece no golpe (~0,1 s). Frase longa nunca treme.
- ✅ **Grade:** de 12 quadradinhos (3×4) pra **6 grandes (2×3)**, e cada um só troca na batida inteira (0,65 s), não na meia (0,32 s). As palavras nos quadrados ficaram 40% maiores.
- ✅ **Telão:** troca de site a cada batida (antes era a cada meia batida), e tem um degradê escuro embaixo do "FAÇA SER VISTO." pra separar o texto do site.
- ✅ **Área segura do Reels/TikTok:** todo texto importante fica entre 250 px do topo e ~450 px do fim (a legenda e os botões do app cobrem o rodapé e a lateral direita). Saíram do rodapé: destaque dos projetos, "CELULAR./WHATSAPP." etc., "VISTO." e o CTA.
- ✅ **Tamanho mínimo:** rótulos pequenos subiram de 28–30 px pra 38–46 px (equivale a ~13 px no celular).
- ✅ **"NO AUGE." em cima dos celulares** ganhou uma faixa preta atrás.
- ✅ **Aparelhos:** o celular e o notebook feitos em código saíram. Agora são os vídeos do iPhone e do MacBook (fundo verde, gratuitos, enviados pelo Davi): nitidez 4× no Real-ESRGAN, verde tirado e o site encaixado em perspectiva em cada quadro (`projeto/aparelhos.py`).
- Regra que ficou: **1 palavra = pode durar 1 batida (0,65 s); frase de 3 a 5 palavras = no mínimo 2 batidas (1,3 s); nada de texto em cima de outro texto.** A abertura com "EMPREENDEDOR" repetido é a única exceção, porque ali as palavras repetidas são textura e a que importa fica sozinha no fim.

## 3. Testes A/B e ângulos
Teste sério muda **uma coisa por vez**. Primeiro o gancho (decide se assistem), depois o CTA (decide se chamam).

**Teste 1: CTA (já pronto).** Postar a versão WhatsApp e a versão bio em dias parecidos (mesmo horário, mesma legenda tirando o CTA). O que conta: mensagens com "QUERO MEU SITE" (ou "SITE") no WhatsApp por 1.000 visualizações. Curtida não conta.

**Teste 2: gancho dos 2 primeiros segundos** (trocar só a abertura, o resto igual):
- A (atual): "EMPREENDEDOR... NÃO TEM TEMPO A PERDER."
- B (dor direta): começa no carimbo "PREJUÍZO" e na busca com 0 resultados, e depois volta pro começo. É o momento mais forte do vídeo.
- C (pergunta): "SEU CLIENTE TE PROCURA NO GOOGLE. ACHA O QUÊ?"

**Teste 3: tom/canal** (mesma estética preto, branco e vermelho; muda a música e a voz):
- **TikTok:** a versão Mãe Solteira como está. A música é conhecida e o humor (PREJUÍZO, CHAMA O DAVI) funciona.
- **Reels pra dono de comércio (versão consultiva):** mesma montagem com trilha instrumental sem letra e o Davi narrando 3 frases ("Seu cliente te procura no Google. Se não acha, compra do vizinho. A gente resolve isso.") + CTA WhatsApp. Público mais velho tende a confiar mais em voz de gente do que em funk.
- **Status do WhatsApp / lista de transmissão:** corte de 15 s (projetos + CTA WhatsApp), sem a abertura. Quem vê status já te conhece e não precisa de gancho.
- **Anúncio pago:** só com música licenciada (essa é de terceiro). Usar a versão consultiva.

**Como decidir:** cada versão precisa de pelo menos ~1.000 visualizações antes de comparar. Ganha quem traz mais conversas no WhatsApp, não quem tem mais curtidas.
