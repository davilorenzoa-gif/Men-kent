# NOVANTA · "uma Ferrari, um mundo" (18/12/2026)

Conceito no estilo do Bayline (@genz.webdeveloper): **um canvas WebGL fixo, o carro 3D sempre na tela e o mundo trocando em volta dele** conforme a rolagem. Marca real (Ferrari SF90): **estudo, nunca case, sem preço**.

## Os 7 capítulos (rolagem em scrub que volta)
1. **Garagem**: porta de aço com "NOVANTA" pintado. Rolar ou **segurar** abre a porta e a câmera entra.
2. **O carro**: volta de 360° com os números contando (1000 cv, 2,5 s, 340 km/h). Dá pra arrastar e girar.
3. **A cor**: 8 tintas. A tinta corre do bico até a traseira (shader sobre a textura do Tripo) e a luz do estúdio muda junto.
4. **Raio-X**: uma linha de luz varre o carro e mostra 5 peças (V8, 2 motores da frente, motor traseiro, bateria, câmbio). As posições são ilustrativas.
5. **Largada**: o semáforo acende na rolagem e o 0–100 acontece em 2,5 s com a curva real (pista, postes e relógio).
6. **Noite**: túnel de arcos. Os botões eDrive e Qualify mudam a luz e o som.
7. **Seu passe**: nome escrito no chão, escolha do dia, cartão do passe e WhatsApp da GuDev.

## Dados reais usados (Ferrari, SF90 Stradale)
1000 cv no total; V8 4.0 biturbo de 780 cv; 3 motores elétricos; bateria de 7,9 kWh; 25 km no modo elétrico; 0–100 em 2,5 s; 340 km/h; câmbio de dupla embreagem de 8 marchas; 4,71 m de comprimento.

## O modelo 3D
- Feito no **Tripo** (conta Pro do Davi), a partir de 1 foto 3/4 (`gudev/aprendizados/tripo-sf90/`). O multivista pede o plano Max.
- Export original: 15 MB, 1,95 milhão de triângulos. Simplificado para 234 mil triângulos, com texturas webp em 2048 e meshopt, ficou com **2,06 MB**. Pipeline: `@gltf-transform` + meshoptimizer.
- Está em base64 em `modelo/sf90.js` (`window.NOVANTA_M`), porque o app não serve `.glb`.
- Limites:
  - É uma malha só, então **as rodas não giram**. Próximo passo: segmentar no Tripo (gasta crédito) ou separar as rodas no Blender.
  - Faróis acesos de verdade ficaram de fora: o modelo não tem o farol no lugar certo.

## 4.0 (21/12/2026, versão principal: "tá sem textura nenhuma", feita no processo de 7 etapas)
Direção, referências medidas e materiais em `DIRECAO-4.0.md`. O detalhe voltou sem voltar a sujeira:
- **Tone mapping Neutral** no lugar do AgX (o AgX deixava o vermelho coral, cara de massinha).
- **Normal map do Tripo de volta** (são os vãos de painel e vincos), fraco no verniz; os vãos escurecem.
- **Partes separadas pela textura:** tinta, preto brilhante, vidro escuro com reflexo, rodas grafite metálicas, pneu, luzes.
- **Tinta automotiva:** base 0,42 com flocos metálicos que somem de longe + verniz 0,18. Estúdio com faixas de luz na cintura e piso #0b0b0b.
- Valores todos no bloco `ACAB` no topo de `src/novanta.js`.

## Textura e lataria (2.0 e 3.0, 18–19/12/2026: "textura estranha", depois "muita textura, não está lisa")
A textura do Tripo traz **luz e reflexo pintados**, em retalhos, e o mapa de oclusão vem vazio. A lataria tem calombos de IA. O que funcionou, sem gastar crédito:
1. **Máscaras limpas** (`ferramentas/mask.py`): da textura sai só "é tinta" e "é claro" (roda), com filtro de mediana e desfoque. Assim a troca vermelho/preto não fica quadriculada.
2. **ORM novo** (`ferramentas/poe_orm.mjs`): R = oclusão assada no Blender (`ferramentas/ao.py`, 128 amostras, desfocada), G = tinta, B = roda. O mapa de relevo do Tripo saiu.
3. **Shader:** a tinta é uma cor lisa, sem nada da textura nem oclusão. Vidro/teto e tampa do motor viram preto brilhante, roda vira metal, pneu fica fosco, e farol e emblema mantêm a cor original.
4. **Sombreado alisado no navegador** (`normaisLisas`): normais somadas por posição e depois 160 passadas de média com os vizinhos (só até ~57°). A forma não muda: só o reflexo fica contínuo. Esse foi o passo que mais ajudou.
5. **Verniz acetinado** (clearcoatRoughness 0,32, roughness 0,5): com verniz espelhado, qualquer calombo aparece.
6. Malha levemente alisada no Blender (`ferramentas/liso.py -- 14 0.7`).
- Alisar a malha com força no Blender (Smooth 60×) **derrete o carro**: não fazer.
- Ordem: `liso.py` → `ao.py` → `mask.py` → `poe_orm.mjs` → `gltf-transform optimize ... --compress meshopt --texture-compress webp` → base64 em `modelo/sf90.js`.
- Limite: um verniz espelhado de Ferrari de verdade pede um modelo mais limpo (multivista do Tripo, plano Max, ou modelo profissional).

## Como mexer
- O bloco `TROQUE AQUI` no topo de `src/novanta.js` tem as cores (`CORES`), as peças do raio-X (`PECAS`) e o `WHATSAPP`.
- Build: `npm i three@0.170.0 esbuild` em qualquer pasta e depois `NODE_PATH=<essa pasta>/node_modules node build.mjs`. Gera `js/novanta.js`.
- Prévia (3,6 MB, várias partes): usar o artifact. Não cabe num arquivo único abaixo de 2 MB.

## Verificado
- No Playwright (swiftshader), em 1440×900 e 390×844, os 7 capítulos aparecem sem erro no console.
- Não testado: celular de verdade (fluidez e aquecimento), som e o botão de segurar no toque.

## Falta
- O Davi ver no celular.
- Rodas girando (segmentação).
- Se virar vitrine de cliente: trocar o carro por um de loja real, com foto e modelo próprios.

## Pintura limpa (21/12/2026, aprovada pelo Davi)
- O Tripo gerou um 2º modelo a partir de **4 vistas** (frente, lado, traseira e lado espelhado, recortados da folha de 6 vistas que o Davi mandou e ampliados 4x), versão HD v3.5 com `delight` (tira a luz pintada). ~40–50 créditos.
- Comparado no mesmo estúdio: a pintura do novo é limpa, mas a forma é mais mole. **Ficou a forma do antigo com a pintura do novo.**
- Como: `ferramentas/projetar_textura.py` (Blender, projeta a cor do modelo novo nos UVs do antigo, com encaixe eixo a eixo), depois a cor nova entra **só onde é lataria e vermelho** (máscara de tinta encolhida), e rodas, vidro e pretos ficam da textura original. `ferramentas/poe_v5.mjs` monta o GLB; `ferramentas/comparar_render.py` faz os renders de comparação.
- Falta: reflexo branco pintado no para-brisa (vem do Tripo nos dois modelos).

## Carro igual ao render (21/12/2026)
- **Causa do "massinha" desde a 3.0:** a malha alisada (`sf90-liso`) + alisar normais no carregamento. O normal map do Tripo não bate mais com a malha e escurece/derrete a lataria. Voltou a **malha original simplificada (`sf90-web`, 234 mil triângulos, com tangentes)** e saiu o `normaisLisas` no carregamento (`ferramentas/poe_v6.mjs`).
- Material: a textura aparece como no Blender (vidro, preto, rodas e pneus com a cor da textura); a lataria troca de cor pelo sombreado largo da textura (`somb`).
- Capítulos 02 e 03 em **estúdio cinza claro** (fundo #a3a3a7, ambiente cinza, softbox grande em cima, exposição 1,45), como o render. Rosso Corsa da paleta = #d0121a.
- Falta: cores que não são vermelho ainda mostram manchas finas; texto branco em fundo claro nos capítulos 02/03 perdeu contraste.

## Malha sem amassado (21/12/2026)
- O "amassado" era a **malha**: a redução pra 234 mil triângulos no Blender (decimate) entortava a lataria. Prova: com cor lisa e sem textura nenhuma continuava amassado; luz, verniz, flocos e normal map não mudavam nada.
- Agora: `gltf-transform simplify --ratio 0.25 --error 0.01` na malha cheia do Tripo (2 mi → 488 mil, mantém os UVs originais) + as mesmas texturas (`cor-junta`, `orm-novo`), sem normal map. Modelo de 4 MB (era 2,7).
- Davi: "uma melhorada, mas ainda não é o ideal, mas tá bom". Ainda sobram ondinhas leves na parte de baixo da porta (vêm do próprio Tripo) e a borda escura recortada no arco traseiro (textura).
