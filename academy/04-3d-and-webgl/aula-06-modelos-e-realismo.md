# Aula 6 · Modelos e realismo

**Em uma frase:** realismo vem de densidade de detalhe, material certo e comparar com a foto real, não de polígono a mais.

## De onde vem o modelo
1. Do cliente (o ideal; pedir GLB, como o fone do ORBIT)
2. Poly Haven (cenário, CC0)
3. Sketchfab/three.js com licença conferida: CC BY pede **crédito** (Fusca do PORTA ABERTA); a Ferrari 458 do AUREON está com **licença a confirmar antes de publicar**
4. Feito em código: só objeto geométrico ou de marca (aliança, relógio, grão, faca), nunca comida nem carro

## Peso
- GLB com Meshopt/Draco, texturas WebP/KTX2 em 1K, meta de ~1,5 MB por modelo (até ~3 MB o herói)
- **Simplificar a malha amassa a pintura** (AUREON): pintura e vidro na malha original; simplificar só o escondido (interior, pneu, plástico). Pra caber, reduzir a precisão da posição (13 bits ≈ 0,5 mm), não triângulos.

## Consertar o que veio
- Roda e calota brancas parecem "sem roda": achar as rodas pelos pontos que tocam o chão e pintar no shader (Fusca Itamar)
- Animação que abre e fecha sozinha: separar com `AnimationUtils.subclip`
- Marca real na foto/textura (concessionária no para-choque do GT3 RS): apagar antes de usar

## Liso = barato (Âncora v1 → v3)
O relógio da v1 foi achado fraco: platina lisa, poucas pontes, poucos parafusos. A v3, feita das fotos do Davi, bateu item por item (anel do mostrador, esmalte, ponteiros, alças) e chegou a 150 peças com engrenagens de relação real.
**Regra:** antes de mostrar, comparar com foto/vídeo real do produto e **contar os elementos** (parafusos, rubis, furos, bordas polidas).

## Cena que parece real
Do PORTA ABERTA (`gudev/05`): cidade de caixas parece maquete barata; sujeira, fiação, telhado vivo, sol rasante com sombra azulada, oclusão de ambiente e desfoque fazem parecer real. Vale pra qualquer cenário.

## Checklist do 3D (guia de motion §5)
- [ ] Modelo comprimido, < ~3 MB
- [ ] `pixelRatio` ≤ 1,5
- [ ] Para de desenhar fora da tela e quando nada muda
- [ ] HDRI (ou RoomEnvironment) desde o 1º quadro, carregado com `parse` no arquivo único
- [ ] Plano B em foto se o WebGL falhar
- [ ] Testado com a meta de CSP e, de verdade, no celular do Davi
