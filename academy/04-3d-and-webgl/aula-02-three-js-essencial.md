# Aula 2 · Three.js essencial

**Em uma frase:** a base é sempre a mesma: renderer contido, ambiente de luz, laço que dorme fora da tela e plano B.

## O esqueleto (guia de motion §5, nível 2)
```js
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); // celular: nunca 3x
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment()).texture; // reserva no 1º quadro

let visivel = true;
new IntersectionObserver(([e]) => visivel = e.isIntersecting).observe(canvas);
renderer.setAnimationLoop(() => {
  if (!visivel) return;          // fora da tela: não desenha
  renderer.render(scene, cam);
});
```
Versão usada: Three.js 0.170 (importmap com versão fixa).

## Desenhar só quando muda
Parado, a página tem que rolar como se não houvesse 3D (Fusca Itamar). Redesenhe quando a pose, o arrasto, a tinta ou uma animação mudarem; senão, pule o quadro.

## Instanciar
Muitos objetos iguais (200 grãos da CURVA): `InstancedMesh`, uma chamada de desenho.

## Materiais
- `MeshPhysicalMaterial` pra verniz, vidro (`transmission`), metal (`metalness`, `roughness`)
- Metal com `metalness: 1` **sem ambiente reflete o nada = preto** (faca do Fio). Por isso o `RoomEnvironment` já no 1º quadro.
- Vidro: sem contraste no ambiente vira cinza chapado (Névoa). Laterais escuras + softboxes estreitos desenham a espessura.
- Vidro com `AdditiveBlending` vira disco preto sobre canvas transparente: `CustomBlending` com `blendSrcAlpha: Zero, blendDstAlpha: One` (Âncora).

## Geometria em código
- `LatheGeometry` (aliança, copo, lata): perfil **anti-horário**, senão as faces viram pra dentro (aliança do avesso). Teste: `side: DoubleSide`; se o defeito sumir, inverta.
- `ExtrudeGeometry` da própria planta = maquete (Arbo, NØR).

## Câmera
- `far` curto demais corta a cena **sem erro** (Âncora: afastar a câmera passou de 120 e sumiu metade da bancada).
- Profundidade de campo: medir o foco na posição da peça, não no centro.

## No container
WebGL por software mostra o quadro com atraso: esperar ~3 s antes do print, e esperar o resultado (`waitForFunction`) em vez de tempo fixo.
