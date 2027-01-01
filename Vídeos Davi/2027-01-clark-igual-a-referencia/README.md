# Edit Clark · igual à referência (01/01/2027)
Edit 1:1 (1080×1080, 60 q/s, 41,1 s) recriando quadro a quadro um edit do @marcin_future com o Clark de Smallville. Pedido do Davi: "uma edição exatamente igual essa, procure não sacrificar a qualidade, deixe as batidas sincronizadas, use a mesma fonte de letras". **Pessoal, não é GuDev, nunca case.** Série, quadrinhos e música são de terceiros: aqui só código e medidas, nenhuma mídia. Nada de anúncio pago.

É a mesma referência do `../2026-12-clark-momento/`, que foi a **nossa versão livre**. Esta é a **fiel**.

## Como foi feito
As mesmas cenas vieram de outras fontes limpas (fotos de captura da série e páginas de quadrinho), nunca dos quadros do autor. Da referência saíram só medidas: movimento, tempo, luz suave e cor.

| Trecho (quadros) | O que é | Módulo |
|---|---|---|
| 0–1337 | falas dos dois Clarks, legendas pequenas, letras acesas, frase em brasa | `fala_final.py`, `legenda.py`, `brasa.py` |
| 1338–1486 | rosto → quadrinho com a letra 3D, tarjas, derretimento | `gibi_liq.py`, `barra.py`, `kalel.py` |
| 1487–1534 | P&B que sai do líquido, texto inclinado, quadrados do flash | `drop.py` (PlanoPb), `pb_reg.py`, `pb_luz.py`, `tom_pb.py`, `texto_pb.py` |
| 1535–1851 | planos do refrão, um por batida | `drop.py`, `refrao.py`, `fatias.py` |
| 1852–2213 | segunda volta: o mesmo refrão 365 quadros depois, com arco-íris radial | `volta2.py` |
| 2214–2466 | escudo 3D, falhas de sinal e nome aceso no preto | `logo.py` |

Ordem: `rend_tudo.py a b` → `fecha.py a b` (legendas e brasa) → ffmpeg com o áudio original em `-c:a copy`. Os caminhos apontam pra pasta de trabalho da sessão (`S=`): trocar antes de rodar. As medidas em `.npz` e as fontes não foram guardadas.

## Fontes das letras
Legendas: Times Bold. Nome no peito: Game of Squids. Texto inclinado: Montserrat Italic (peso 850). Nome final: Commando. Frase em brasa: a original não foi achada, a mais próxima é a Saira Black.

## Diferenças de propósito
- A assinatura do autor virou "KAL-EL" e "CLARK_KENT".
- A segunda volta roda a 60 q/s; no original ela roda a 30.

## Conferido (`confere.py`, 2.467 quadros)
- Áudio idêntico ao da referência (mesma soma MD5), mesma duração e mesmo número de quadros.
- Curva de luz com correlação 0,999 e de movimento 0,98 com a original.
- Quadros parados só onde a original também segura: os flashes em negativo e o logo.
- Folhas lado a lado olhadas em todos os trechos. Não foi ouvido (o Claude não ouve).

## O que ficou menos igual
- Derretimento do P&B (24,8 a 25,2 s) e a saída do amarelo (30,9 a 31,1 s): mesmo gesto, desenho das manchas diferente.
- O quadro colorido do flash (1532) é aproximado; a mão que passa na frente no plano do sobretudo não existe na nossa fonte.

## Status
Entregue em 01/01/2027. **Aprovado pelo Davi no mesmo dia e virou a régua do gosto dele:** ver `MODELO-DE-GOSTO.md`.
