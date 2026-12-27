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

## 2.0 (27/12/2026, versão principal)
"Vai no marcin_future e faz o que você aprendeu na edit do Jason." Estudo em `../REFERENCIA-MARCIN-FUTURE.md`.
Mesma história, olhos travados e loop; por cima, `fx.py` (chamado por `edit2.py`): letra acesa curva na abertura ("MÃOS PRA CIMA / VOCÊ TÁ CERCADO") mudando com a sirene, cor que corre no drop, chicote (batidas 2 e 12), anel de luz nascendo entre os olhos (4), assinatura "DAVI" que derrete em metal líquido (10), neon que passa por trás da silhueta (14), giroflex no reflexo do óculos (15), rajada colorida e metal líquido de volta pra polícia (20).
Render: `python3 k/edit2.py saida.mp4 f0 f1` em 4 processos (~4 min). Fonte da letra: Syncopate Bold (Google Fonts).
- **Metal líquido:** ruído grande e pouco (2 a 8 ondas na largura); ruído fino vira papel-alumínio e não se lê.
- **Cor que corre só em 2 lugares:** em 3 já parecia filtro.
Falta o Davi ver e ouvir no celular.
