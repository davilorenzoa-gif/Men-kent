# Noite Feliz · presente de Natal (24/12/2026)

Caixinha de música em que **cada nota é um site da GuDev**: os 78 da pasta `sites/` passam na cara em ordem, com a data real do primeiro commit (22/10 a 24/12/2026), e no fim viram os enfeites de uma árvore. O `_` do logo abre e vira a estrela.

- **Usar:** "Dar corda". Deslizar (ou rolar a roda) adianta e volta a música. Na árvore: arrastar gira, tocar abre o site.
- **Presente** (`natal-arquivo-unico.html`): os 78, **só pro Davi e o Gu**. Tem lead sem autorização e o site da Ana: não mandar pra ninguém.
- **Cartão pra cliente** (`cartao-arquivo-unico.html`): só os 54 liberados, sem nenhum lead no código. No Netlify, `?para=Katraka` põe o nome. Os sites ali são conceitos (e Katraka, Andrade, Péçaí): nunca apresentar todos como clientes.
- **Quem está liberado:** lista `SO_NOSSO` no `montar-dados.py`.

## Mexer
`src/musica.js` (arranjo e som, tudo sintetizado) · `src/natal.js` (cena) · `node build.mjs` (three 0.180 + esbuild) · `python3 montar.py` e `python3 montar.py cartao`.

Tudo sai de um relógio só (`quadro(p)`), por isso a música anda pra trás e o vídeo sai quadro a quadro.

## Direitos
Melodia de Franz Gruber (1818), domínio público; arranjo e som nossos. Fonte Bricolage Grotesque (OFL). three.js (MIT).

## Falta
Ver a fluidez num celular de verdade e ouvir o som.
