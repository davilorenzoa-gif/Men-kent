# Foto que vira lugar (17/12/2026)

Uma foto comum do estabelecimento (Google, Instagram, celular) vira **cena 3D de Gaussian splats** no navegador:
abre igual à foto, infla em 3D com uma onda de luz quente, o mouse/celular mexe a câmera, a rolagem entra no
salão e o botão "Ver como foto" achata tudo de volta na foto (bom pra mostrar o truque ao cliente).

- Celular: https://claude.ai/artifact/Y1PaF1Pad2aEg9Nvk3uZ9N
- Teste: foto `salao-verde.webp` do Quintal Burger 375 (perfil público, só estudo interno).
- ~383 mil splats + ~6 mil da placa de fundo. 4,1 MB no total (Spark 2,85 MB é o grosso): **não cabe no arquivo único de 2 MB**, usar artifact de vários arquivos.

## Como trocar a foto (2 minutos)

```bash
# modelo (Apache 2.0, 99 MB, baixa daqui):
curl -sL -o /tmp/dav2.onnx https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx
python3 -I preparar.py <foto.jpg> /tmp/dav2.onnx dados 560
```
Depois ajustar no bloco `CENA` do `index.html`: `perto`/`longe` (metros), `entrar` (quanto a rolagem anda), `parallax`.
Funciona melhor com foto **de ambiente com profundidade** (salão, corredor, oficina, fachada com calçada).
Retrato de produto em fundo liso não ganha nada.

## O que tem dentro (receita)

1. **Profundidade**: Depth Anything V2 **Small** em ONNX no processador (1,2 s). Só o Small é Apache 2.0; Base/Large são não comerciais.
2. **Grade → splats** (`montar()`): cada pixel vira um splat no raio da câmera, na profundidade dele.
3. **Bordas pela cor**: o modelo borra a profundidade na silhueta; cada pixel de borda (janela 13×13 com salto >15%) vai pro lado (frente/fundo) cuja cor média é mais parecida. Sem isso, pixels boiam no ar.
4. **Surfel**: o splat deita na superfície (normal pelos vizinhos), achatado; chão e tampo de mesa ficam sólidos vistos de lado. Salto relativo >12% = borda → disco de frente.
5. **Placa de fundo** (`PLACA`): a cada 3 px, um splat largo na profundidade mais longe da vizinhança com a cor média do fundo; tapa os rasgos pretos atrás das ripas das cadeiras.
6. **Efeito (dyno do Spark, GLSL)**: `flat` leva cada splat pro plano da foto pelo próprio raio (`c * plano/prof`) e gira de volta pra frente (nlerp do quaternion); a onda vai do perto pro longe com brilho âmbar.
7. Câmera: parallax por mouse/giroscópio (iOS pede permissão no 1º toque), rolagem com ease, respiração leve; `prefers-reduced-motion` pula a onda.

## Limites (honesto)

- É **uma foto só**: atrás das coisas não existe nada. Anda bem até ~1 m pra dentro e ±20 cm de lado. Passeio de verdade pela loja = **vídeo do celular → splat treinado** (ver o relatório `gudev/aprendizados/pesquisa-inovacao-2026-12-17.md`).
- Testado no Playwright (SwiftShader, sem placa de vídeo): 390 e 1440, abertura, 3D, rolagem e "Ver como foto", zero erro no console. **Não medido:** FPS num celular de verdade.
- Lição de teste: no navegador sem GPU roda a ~2 quadros/s; animação contada por quadro parece "quebrada" no print. **Animação de revelação sempre por tempo real** (`performance.now()`), nunca somando `dt` limitado.

## Licenças

Spark (MIT, World Labs) em `vendor/` com `LICENSE-spark.txt`; three.js (MIT); Depth Anything V2 Small (Apache 2.0, não fica no repo).
**Não usar o SHARP da Apple** (foto → splat melhor que isto): licença só pra pesquisa, proibido uso comercial.
