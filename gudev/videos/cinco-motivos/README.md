# "5 coisas que fazem o cliente desistir de você" (23/12/2026)

TikTok/Reels, 9:16, 1080×1920, 60 q/s, 44 s. A tela é o celular de um cliente com fome às 20h07. Música: **Borderline (Tame Impala)**, 98 bpm.

| Arquivo | Pra quê |
|---|---|
| `gudev-cinco-motivos-com-musica.mp4` | Música + efeitos, sincronizado. **Fora do git** (música de terceiro, repo público). |
| `gudev-cinco-motivos.mp4` | Só os efeitos: subir este e pôr a Borderline pelo app, se o áudio for silenciado. |

## A ideia
O fundo laranja da GuDev perde a cor e a bateria cai a cada motivo; no 5º está tudo preto e o cliente comprou no vizinho. Rebobina, a cor volta, e o mesmo cliente compra num site funcionando.

## Roteiro (1 batida = 0,6123 s; batida n cai em 0,109 + 0,6123·n)
| s | Na tela |
|---|---|
| 0–4 | "Seu cliente desistiu de você." → "Olha o celular dele." (digita "hambúrguer perto de mim") |
| 5,2 | **1** No Google, você está fechado. *Mas a chapa está ligada.* |
| 9,3 | **2** O cardápio é de 2023. |
| 12,5 | **3** Preço? Só no direct. |
| 16,6 | **4** 22 minutos no vácuo (relógio dispara, música abafa) |
| 20,9 | **5** O vizinho mostrou tudo na 1ª tela |
| 24,6 | "Ele pediu lá. E você nem ficou sabendo." |
| 27–28,3 | VOLTA: celular, cor, placar e música rebobinam |
| 28,4–39 | Tudo no lugar: horário certo → site → cheddar de perto → comanda → WhatsApp → "Pedido feito." |
| 39–44 | "Quantos desses 5 você tem?" + lista + "Comenta o número" + @gudev.ofc |

## Real × fictício
"Sua Hamburgueria", "Chapa" e "Dog da Praça", preços, conversas e comentários são **encenação**. O site é a nossa `gudev/efeitos/vitrine-de-pinos/` gravada funcionando. Fotos do Unsplash. Nenhum número de mercado nem cliente citado.

## Refazer
Textos e tempos em `FALA`, `MOT`, `CAM`, `TAP` no `projeto/film.html`.
```
cd projeto && node gravar-site.js                  # site funcionando → quadros/
python3 som.py <borderline.wav> saida              # precisa de scipy
./renderizar.sh                                    # quadros a 60 q/s → os 2 MP4
```
A música usada foi recuperada do Porta Aberta (`mix − efeitos`, a partir de 3,0 s): sobra um resto bem baixo dos efeitos daquele filme. Se o Davi mandar a faixa limpa, é só rodar o `som.py` de novo.

## Pra postar
Legenda: `5 motivos pro cliente desistir de você sem avisar. Quantos o seu negócio tem? Comenta o número 👇`
Hashtags: `#empreendedorismo #comerciolocal #marketingdigital #gudev`
Comentário fixado: `Pesquisa o nome do seu negócio no Google agora e conta aqui o que apareceu.`

Falta: ouvir no celular (o som foi medido, não ouvido). Anúncio pago: só com música licenciada.
