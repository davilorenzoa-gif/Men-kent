# Péçaí · "A Coreia fez uma música chamada Açaí. A gente fez o açaí." (29/12/2026)

15,9 s, 1080×1920, 30 q/s. 3D no Blender (Cycles) com o copo do `../pecai-copo-3d/`. Aqui no repo só a versão **sem a música** (tem os efeitos de passagem); a com música foi entregue ao Davi e fica fora do git (faixa de terceiro).

**Roteiro:** fruta parada no ar com a câmera girando (0–5,5 s) → drop com coroa de chocolate → A GENTE / FEZ / O / AÇAÍ, uma cor por corte → dezenas de copos pulando na batida → logo, "Vem tomar o seu." e Av. Jurema, 436.

**Música:** "ACAI", do CORTIS (K-pop, 2026), 150 bpm: 12 quadros por batida. O vídeo começa em 14,04 s da prévia oficial do iTunes e o drop é o quadro 168. Pra postar: som do próprio app. Conta comercial pode não ter a faixa; anúncio pago só com licença. Não citar o grupo como se apoiasse a marca.

**Texturas do Astra (`texturas-astra/`, aplicadas em 29/12):** morango, banana e açaí feitos pelo Astra a partir do `kit-astra/`. Do açaí entrou o desenho; o roxo é o da marca (o dele puxava pro vinho). Chocolate, coroa, granola e folha foram refeitos pelo Claude. Não falta textura.

**Refazer (`projeto/`):** copiar de `../pecai-copo-3d/projeto/` o `d_acai.glb`, `rotulo.png`; salvar as 3 de `texturas-astra/` como PNG com o mesmo nome (`tx_banana.png`...); `Black.ttf` = Archivo wght 900 wdth 112; `whoosh-short.mp3` está em `../passa-reto/film/assets/sfx/`; a prévia da música vira `musica.m4a`. `python3 liquidos.py`, `bash tudo.sh 0 1 12 540 q` (~2h40 em 4 núcleos, retoma de onde parou), `python3 pos.py`.

**Falta:** Davi aprovar e ouvir no celular (a letra não foi conferida).
