# 04 · 3D e WebGL

**Ideia central:** 3D só quando o produto pede (carro, joia, relógio, garrafa). Carro e comida = foto real ou 3D real, nunca desenho em código. HDRI sempre que tiver metal ou vidro.

## Ler
- `gudev/03-PADRAO-DE-SITE.md`: "Objetos 3D e animação", regras do Poly Haven
- `GUDEV_MASTER_KNOWLEDGE.md` §5 (tecnologias: quando Three.js, quando WebGL puro, WebGPU com reserva)
- `gudev/17-PESQUISA-WEB-2026.md` §5 (catálogo de ferramentas) e §8 (performance)
- Skills: `shader-dev` (GLSL/WebGL2)

## Ver funcionando
- Shaders e GPU: `gudev/efeitos/fumaca-fluido-gpu.html`, `vidro-fosco-refracao.html`, `frasco-vidro-3d.html`, `ferrofluido-ima.html`, `tinta-inflada.html`
- Partículas: `gudev/efeitos/onda-de-fluxo-particulas.html`, `tunel-particulas.html`
- HDRI: `gudev/efeitos/hdri/` (18 prontos) e `gudev/demos/hdri-polyhaven.html`
- Sites: `sites/ancora/` (relógio em Three.js), `sites/fio/`, `sites/curva/`, `sites/orbit-audio/`, `sites/apex-gt/`

## Lições
- `gudev/05-LICOES-E-BUGS.md`: "3D no celular de verdade", "Enquadramento de modelo 3D", "aliança do avesso", "faca toda preta no celular", "Cidade 3D que parece cidade", "AUREON MOTORS" (simplificar malha amassa a pintura)

## Exercício
Um objeto do nicho de um lead real, com HDRI, girando a 60fps num celular médio, com fallback em imagem.
