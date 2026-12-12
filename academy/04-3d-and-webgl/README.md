# 04 · 3D e WebGL

**Ideia central:** 3D só quando o produto pede (carro, joia, relógio, garrafa). Carro e comida = foto real ou 3D real, nunca desenho em código. HDRI sempre que tiver metal ou vidro.

## Aulas
1. [Quando usar 3D](aula-01-quando-usar-3d.md): a pergunta, os 4 níveis, o orçamento
2. [Three.js essencial](aula-02-three-js-essencial.md): o esqueleto, desenhar só quando muda, materiais, geometria
3. [Luz e HDRI](aula-03-luz-e-hdri.md): Poly Haven, os 18 do repo, `parse` sem fetch, luz como WOW
4. [Câmera e enquadramento](aula-04-camera-e-enquadramento.md): as 5 lições do Fusca, gesto x rolagem, 1 unidade = 1 pixel
5. [Shaders e partículas](aula-05-shaders-e-particulas.md): quando WebGL puro, o repertório pronto, receitas
6. [Modelos e realismo](aula-06-modelos-e-realismo.md): de onde vem, peso, "liso = barato", checklist

[Exercícios + gabarito dos casos Fusca Itamar e Âncora](exercicios.md)

## Fonte (as aulas resumem, quem manda são estes)
- `gudev/03-PADRAO-DE-SITE.md`: Objetos 3D e animação, Poly Haven, Repertório de efeitos prontos
- `gudev/05-LICOES-E-BUGS.md`: 3D no celular, Enquadramento, aliança do avesso, Soda, Âncora, Fio, AUREON, PORTA ABERTA
- `gudev/aprendizados/guia-motion-premium.md` §5
- `gudev/efeitos/hdri/README.md`
- `GUDEV_MASTER_KNOWLEDGE.md` §5 e `gudev/17-PESQUISA-WEB-2026.md` §5 e §8
- Skill: `shader-dev`

Se uma regra mudar nesses arquivos, atualizar a aula junto.

## Ver funcionando
- Shaders: `gudev/efeitos/` (fumaça, vidro, frasco, tinta, ferrofluido, partículas) e `gudev/demos/hdri-polyhaven.html`
- Three.js: `sites/fusca-itamar/`, `sites/ancora/`, `sites/fio/`, `sites/curva/`, `sites/orbit-audio/`, `sites/apex-gt/`
- WebGL puro: `sites/nevoa/`, `sites/dioptria/`, `sites/atelier-nor/`, `sites/aureon/`
