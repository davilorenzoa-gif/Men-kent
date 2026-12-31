# Homem-Aranha · SYMBIOTE (31/12/2026)

Edit pessoal do Davi (não é GuDev, nunca case). 11,2 s, 1080x1080, 60 q/s. Vídeo, música e clipes ficam fora do git.

- **Referência:** @anikixdd, "The tuffest suit oat" (672 quadros). Pedido: usar **só como referência**, mesclar o que aprendemos nos outros edits e, se ficar tosco, voltar pro fiel.
- **Veio da referência:** música, quadros de corte, pulsos com preto na abertura, clarão do drop, preto e prata escuro, borrão de chicote, negativo piscando e letreiro no fim.
- **É nosso:** história (traje vermelho → simbionte toma o braço, a mão e o rosto → traje preto → Bully), vermelho só no traje antigo, lentes que acendem no drop, cena vermelha no meio (v2), nenhuma cena repetida (a referência repete a metade), final entrando na lente acesa, letreiro SYMBIOTE.

## Medidas da referência
- A cena fica nítida até 1–3 quadros antes do corte; o borrão vem quase todo **depois** e some em ~6 quadros. A 1ª versão tinha 7 antes e 11 depois: a cena sumia no borrão. `projeto/nit.py` mede isso (nitidez quadro a quadro, meu × referência).
- Semelhança do movimento quadro a quadro: 0,10 antes do ajuste, 0,77 depois.
- Fim: negativo em 613–614 e 618–619; letreiro branco 626–627, preto 628–629, branco 630–631, preto até o fim.

## Refazer
`ext.py <pacote>` (clipes, lista em `plano.py`) → `nitidez_ia.py` nos pacotes pequenos (pasta `up/`) → `matte.py B1 B7 C1 C2` (recorte) → `edit.py q0 q1 saida.mp4` em partes → juntar com o áudio do original. Fonte do letreiro: Covered By Your Grace.

## v2 (31/12/2026, versão principal)
O Davi pediu pra arrumar a cena dos 6 s (352–396). Saiu a colagem com moldura (máscara vermelha cortada, contorno com pontas soltas). Agora é tela cheia: ele em prata e a cidade do próprio plano acesa em vermelho na batida. Recorte refeito com BiRefNet (`bi.py`, só esse plano) e mão consertada pelos quadros vizinhos (`mao.py`). O resto do vídeo não mudou.
