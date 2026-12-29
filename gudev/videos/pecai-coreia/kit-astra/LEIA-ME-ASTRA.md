# Texturas do copo da Péçaí (para o Astra)

Astra: **não precisa mexer no 3D.** Gere só imagens de textura, uma por vez. O Claude aplica no modelo.

Regras para todas:
- quadrada, 2048 x 2048, PNG;
- luz de estúdio suave e igual em toda a imagem, **sem sombra e sem brilho forte** (o 3D já faz isso);
- vista reta, de frente, sem perspectiva; sem texto, sem fundo decorado;
- aparência de foto macro de comida de verdade.

| Arquivo que você entrega | O que é | Regra |
|---|---|---|
| `morango.png` | corte de um morango ao meio | mesmo enquadramento de `1-morango-atual.png`: a polpa encosta nas 4 bordas, sem folha |
| `banana.png` | rodela de banana vista de cima | círculo que encosta nas 4 bordas, centro no meio, como `2-banana-atual.png` |
| `acai.png` | superfície de açaí cremoso gelado, roxo escuro, com cristaizinhos de gelo | repete sem emenda nos 4 lados |
| `granola.png` | superfície de aveia tostada com mel | repete sem emenda nos 4 lados |

`copo-pecai.glb` é o modelo, só para ver onde cada textura entra. Comece pelo morango e mostre antes de fazer as outras.
