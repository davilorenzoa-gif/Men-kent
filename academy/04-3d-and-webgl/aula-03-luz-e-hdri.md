# Aula 3 · Luz e HDRI

**Em uma frase:** o ganho de realismo mais barato que existe é trocar a luz genérica por um HDRI de verdade.

## Poly Haven é a fonte padrão (`gudev/03`, desde 18/11/2026)
Tudo CC0: pode em cliente sem crédito (anote no README mesmo assim).
- **HDRI: sempre que tiver metal, vidro, carro ou joia**
- Modelos e texturas: só cenário (mesa, ferramenta, chão), nunca no lugar do produto ou da comida
- 1K, comprimido

## Já no repo: `gudev/efeitos/hdri/`
18 HDRIs em 512 px, 100–300 KB cada (via npm `@pmndrs/assets`, porque o site do Poly Haven dá 403 daqui).
| Arquivo | Serve pra |
|---|---|
| `studio.exr` | **padrão**: joia, produto, metal polido |
| `warehouse`, `workshop` | oficina, ferragem, automotivo |
| `lobby`, `apartment`, `hall` | interior, estética, salão |
| `city`, `night` | carro, moto; `night` pra site escuro |
| `sunset`, `sunrise`, `dawn` | luz quente: café, bar, joia dourada |

Demo comparando HDRI × `RoomEnvironment`: `gudev/demos/hdri-polyhaven.html` (o HDRI ganha de longe).

## Carregar sem `fetch` (arquivo único)
`EXRLoader.load()` usa `fetch`, que o app bloqueia em `data:`. No arquivo único:
```js
const bin = Uint8Array.from(atob(HDRI_B64), c => c.charCodeAt(0));
const tex = new EXRLoader().parse(bin.buffer);           // parse, não load
tex.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = pmrem.fromEquirectangular(tex).texture;
```
Exemplo vivo: `sites/curva/` (README: "HDRI embutido em base64 e lido com `EXRLoader.parse`"). E sempre o `RoomEnvironment` de reserva antes.

## A luz conta a história
- Fio: a luz do HDRI `workshop` corre na lâmina com o dedo
- Fusca Itamar: o risco dourado acende o carro
- VEREDA: faixa de luz de estúdio que segue o dedo pela RAM
- NØR: o sol arrastado pela janela mostra a textura do material (luz rasante)

Luz que o usuário controla é um WOW pronto.

## Acabamento de cinema
Fundo de estúdio, desfoque de lente, close (Âncora v2), bloom (Fio v2), tone mapping ACES. "Liso = barato" em objeto de luxo.
