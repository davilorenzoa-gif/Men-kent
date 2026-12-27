# Jason (GTA VI): a vida passa diante dos olhos

27/12/2026, edit pessoal do Davi. 18 s, 1080×1920, 60 q/s. **Só o código está no repo:** jogo, clipes e música são de terceiros.

**Pedido:** "peguei um clipe de graça, quero que você faça uma edição muito top."
**Ideia:** ele rendido na luz da polícia → a câmera entra nos olhos → no drop, a vida passa: **o olhar fica cravado no mesmo ponto da tela e o mundo troca em volta a cada batida** → volta pra ele rendido e emenda em loop.

## Material
- Clipe do Davi (720×900, 18 s, já cortado): abertura, fim, garrafa, silhueta no barco, óculos escuros, e a **música**.
- Pacote de cenas 1080p60 de **@rush0nae** (TikTok `7712084732531592470`), 28 tomadas com o rosto já centralizado. Creditar na legenda.

## Como funciona
1. `face.py`: YuNet (OpenCV, opencv_zoo) acha olhos e altura do rosto em cada quadro. `base.py` limpa e alisa.
2. `matte.py B23 B20`: recorte (BiRefNet lite) só das duas tomadas com letra atrás.
3. `edit.py`: a câmera é uma curva só, em "tamanho do rosto na tela". `R` é o roteiro (batida, tomada, quadros, tamanho); `cam()` a câmera; `VIDAS` a rajada do fim. `edit.py quadros folha.jpg 2.3 8.4` gera prova.
4. `som.py`: música do clipe + vento só nos mergulhos.

Batida: 84 bpm, 1ª forte em 2,18 s, uma a cada 0,7143 s. Cortes conferidos no arquivo pronto (até 15 ms).

## Lições
- **Pacote "facetracked" + olhos travados = corte invisível.** O tamanho do rosto cresce de batida em batida, então nada inverte nem treme.
- Ordenar as tomadas pelo tamanho mínimo do rosto que ainda enche a tela 9:16.
- Fatias e metades de rosto só encaixam porque olhos, tamanho e giro já estão alinhados.
- Ampliar 1080p com nitidez simples ficou melhor que Real-ESRGAN (a IA desenha anel no olho).
- Mundo dentro da lente: reduzir pouco (expoente 0,12), senão a borda espelhada mostra uma cabeça de ponta-cabeça.
- Recorte e render juntos estouram a memória: terminar o recorte antes, senão algum quadro sai com a letra na frente.

## 2.0 (27/12/2026)
"Vai no marcin_future e faz o que você aprendeu na edit do Jason." Estudo em `../REFERENCIA-MARCIN-FUTURE.md`.
Mesma história, olhos travados e loop; por cima, `fx.py` (chamado por `edit2.py`): letra acesa curva na abertura ("MÃOS PRA CIMA / VOCÊ TÁ CERCADO") mudando com a sirene, cor que corre no drop, chicote (batidas 2 e 12), anel de luz nascendo entre os olhos (4), assinatura "DAVI" que derrete em metal líquido (10), neon que passa por trás da silhueta (14), giroflex no reflexo do óculos (15), rajada colorida e metal líquido de volta pra polícia (20).
Render: `python3 k/edit2.py saida.mp4 f0 f1` em 4 processos (~4 min). Fonte da letra: Syncopate Bold (Google Fonts).
- **Metal líquido:** ruído grande e pouco (2 a 8 ondas na largura); ruído fino vira papel-alumínio e não se lê.
- **Cor que corre só em 2 lugares:** em 3 já parecia filtro.
Falta o Davi ver e ouvir no celular.

## 3.0 (27/12/2026; código evoluiu pro `edit4.py`)
Davi sobre a 2.0: "tira esse mãos para cima, tira essa parte também (rosto fatiado) e faz umas transições melhores com batidas ou rotações, ou mescla os dois."
- Saíram o texto da abertura e o rosto em metades/fatias. No lugar, 6 tomadas curtas cortadas na **levada medida**: batida, palma (+0,5) e bumbo (+0,75).
- **Giro na batida** (`GIRO`): a tomada velha gira e aproxima acelerando, a nova chega girando no **mesmo sentido** e assenta; o centro do giro são os olhos. De 60 a 180 graus de cada lado. Borrão calculado pela velocidade (até 76 amostras).
- **Pancada** (`SOCO`): zoom de 5 a 10% nas palmas e bumbos dentro da tomada, só pra frente, sem tremida.
- Saiu o chicote; ficaram anel de luz, metal líquido, neon, giroflex e mergulhos (agora girando também).
Falta o Davi ver e ouvir no celular.

## 4.0 (27/12/2026, reprovada: efeito demais): `edit4.py` + `fx4.py`
Davi: "essa rotação ficou legal, só que é edit muito repetitiva": jogar pro lado, pro outro, dar zoom e aparecer com zoom afastando, baixar, outro tipo de rotação.
- `MOV` é a tabela de transições: **um gesto por corte, nunca o mesmo duas vezes seguidas**. Gestos: `x`/`y` (joga a tela), `rot` (giro nos olhos), `pen` (pêndulo, gira preso embaixo), `vy`/`vx` (virada 3D com perspectiva), `z`.
- `igual()`: o novo chega no mesmo sentido (o movimento atravessa o corte). `bate()`: entra no zoom, aparece perto e **afasta** (aqui a inversão é de propósito, foi pedido dele).
- Na mesma tomada a tela também pula pro lado e ele aparece do outro (batidas 10,5, 12,5, 15,5).
- Virada 3D precisa de lente curta (foco 1300) e ~5 quadros a mais que o resto, senão ninguém percebe. Limite de ângulo: 64° na horizontal, 50° na vertical (acima disso aparece o horizonte).
Falta o Davi ver e ouvir no celular.

## 5.0 "corte de editor" (27/12/2026, versão principal): `corte.py`
Davi pediu refazer a **abordagem**: "prefiro poucos efeitos, mas extremamente bem executada"; nada que pareça IA mostrando efeito. Recomeçada do zero, sem o motor antigo.

**Erro de base das 4 anteriores:** o drop não é em 2,18 s, é em **5,75 s** (a voz para e entra só grave e palma). Descoberto no espectrograma (`mus.py`), não no detector de batida.
| Trecho | Música | Imagem |
|---|---|---|
| 0–2,18 | só voz | rendido, mão vazia, câmera lenta |
| 2,18–5,66 | entra o grave | cada plano mais perto: sentado, cigarro, luz no olho |
| 5,66 | fim da voz | 5 quadros de preto |
| 5,75–8,61 | drop | as mesmas mãos, com a arma |
| 8,61–10,04 | levada | respira: um plano só (silhueta) |
| 10,04–11,47 | varredura longa | avião, abre no plano aberto |
| 11,47–13,61 | palmas | caminhada em 5 roupas, rosto no mesmo ponto (match cut) |
| 14,32–16,47 | clímax | óculos com óculos, depois 4 olhares no mesmo ponto |
| 16,47 | varredura que parece sirene | volta pra noite, mão levantada |
| 17,18 | último golpe | vira as costas, preto em 17,72 |

- 25 pontos de corte medidos (0 a 1 quadro da música); o resto das batidas fica sem corte de propósito.
- Só 2 chicotes, os dois nas varreduras, usando a lateral **real** da imagem (nada espelhado).
- Velocidade acelera no golpe e assenta; acelerado junta quadros reais (obturador), lento usa fluxo.
- **Uma cor pra tudo**, tirada do clipe original: sombra funda e fria, pele quente, realce que dobra, saturação menor.
- **Quadro repetido na fonte** vira tranco na câmera lenta: `dup()` acha e reconstrói entre os vizinhos.
- Conferência: `rev.py` (cortes quadro a quadro), `treme.py` (tranco e brilho por plano).
- Áudio original inteiro, sem efeito de som.
Falta o Davi ver e ouvir no celular.
