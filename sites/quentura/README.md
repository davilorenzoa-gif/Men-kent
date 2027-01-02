# QUENTURA (conceito, nunca case)

Demo de delivery da GuDev. Abrir `index.html` por servidor ou `quentura-arquivo-unico.html` direto (2,05 MB).

- `src/main.js` câmera e caixa, `src/cidade.js` cidade e moto, `src/glsl.js` paleta térmica, `pedido.js` montador e rodapé.
- Refazer: `NM=/pasta/com/node_modules sh build.sh` (three + esbuild) e `python3 montar.py`.
- `ferramentas/fotos.js` fotografa pontos da rolagem. `cidade.py`, `pack.py`, `limpa.py` e `q.txt` são os scripts que geraram os dados (esperam os arquivos baixados na mesma pasta).
- Sem WebGL ou sem JavaScript, a primeira tela é a foto da caixa; sem JavaScript o montador não funciona.

## Trocar pra um cliente real
Sabores e preços em `SAB`, WhatsApp em `ZAP` (`pedido.js`); nome impresso na tampa em `linha(...)` (`src/main.js`) e refazer as capas; fotos de cima das pizzas dele em `img/` (fundo transparente); bairro dele com nova consulta ao OpenStreetMap.

## De onde veio
Ruas e prédios: OpenStreetMap (ODbL, crédito obrigatório no rodapé). Fotos: Unsplash. Moto: Tripo, 1 geração. Papelão, caixa, bolsa, carros e calor: código.

## Testado em 02/01/2027
Lighthouse com o 3D desligado (a nuvem não tem placa de vídeo): celular 99, computador 95, acessibilidade 100. axe 0 em 390 e 1440. Pedido, giro, toque nas metades e link do WhatsApp conferidos. **Não visto em celular de verdade: falta conferir a fluidez.** SEO baixo é de propósito (`noindex`).

## Exemplo, não fato
Preços, sabores, horário, pagamento, tempos e temperaturas (conta de resfriamento com 42 min na bolsa e 15 min sem; números escolhidos, não medidos).
