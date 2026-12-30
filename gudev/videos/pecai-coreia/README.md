# Péçaí · "A Coreia fez uma música chamada Açaí. A gente fez o açaí." (29/12/2026)

15,9 s, 1080×1920, 30 q/s. 3D no Blender (Cycles) com os copos P, M e G da Péçaí. Aqui no repo só a versão **sem a música** (tem os efeitos de passagem); a com música foi entregue ao Davi e fica fora do git (faixa de terceiro).

**Roteiro:** fruta parada no ar com a câmera girando (0–5,5 s) → drop com coroa de chocolate → A GENTE / FEZ / O / AÇAÍ, uma cor por corte → dezenas de copos pulando na batida → logo, "Vem tomar o seu." e Av. Jurema, 436.

**Música:** "ACAI", do CORTIS (K-pop, 2026), 150 bpm: 12 quadros por batida. O vídeo começa em 14,04 s da prévia oficial do iTunes e o drop é o quadro 168. Pra postar: som do próprio app. Conta comercial pode não ter a faixa; anúncio pago só com licença. Não citar o grupo como se apoiasse a marca.

**Texturas do Astra (`texturas-astra/`, aplicadas em 29/12):** morango, banana e açaí feitos pelo Astra a partir do `kit-astra/`. Do açaí entrou o desenho; o roxo é o da marca (o dele puxava pro vinho). Chocolate, coroa, granola e folha foram refeitos pelo Claude. Não falta textura.

**Copos de papel de verdade (v3, 30/12):** o copo transparente saiu e entraram os **P, M e G** da casa, com a estampa "não é só açaí" tirada das fotos do cardápio (`sites/pecai/cardapio/img/copo-*.webp`). A GENTE = P, FEZ = M, O = G, AÇAÍ e o final = os três juntos; na cena das dezenas, os três misturados. A boca dos três é igual (só muda a altura: 240, 355 e 480 ml no cardápio). **A foto só mostra a frente:** a de trás do copo repete a mesma arte, é suposição.

**Chocolate com física (v4, 30/12, versão principal):** o Davi reclamou do chocolate 2 vezes; a primeira correção mexeu em cor e textura e o problema era a **forma desenhada**. Agora a coroa e a fita saem do simulador de fluido do Blender (Mantaflow): a coroa explode, quase congela no ar e rasga em furos; a fita dobra e solta gotas. A calda do copo afina até virar fio, como na foto real da casa (`sites/pecai/cardapio/img/copo-calda.webp`), que também deu a cor. Três luzes estreitas só o chocolate enxerga (`luz_choc` no `base.py`): é o risco branco de calda molhada.

**Refazer (`projeto/`):** copiar de `../pecai-copo-3d/projeto/` o `d_acai.glb`; salvar as 3 de `texturas-astra/` como PNG com o mesmo nome (`tx_banana.png`...); `Black.ttf` = Archivo wght 900 wdth 112; `whoosh-short.mp3` está em `../passa-reto/film/assets/sfx/`; a prévia da música vira `musica.m4a`. `bash sim.sh` (coroa e fita de chocolate, ~5 min), `python3 tudo.py 720 12 q` (~4 h em 4 núcleos; retoma de onde parou), `python3 pos.py`. A estampa (`estampa.py`) e a calda de cada copo (`calda3.py`, a partir da simulação `goo.py` do copo-3d) já vão prontas na pasta.

**Falta:** Davi aprovar e ouvir no celular (a letra não foi conferida).
