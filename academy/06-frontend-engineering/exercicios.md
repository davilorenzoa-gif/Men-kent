# Exercícios · Módulo 06

## 1. Anatomia (aula 1)
Abra `sites/king-lanches/` e ache: o bloco "TROQUE AQUI", um preço `null`, a 404, a política de privacidade e os cabeçalhos. Falta algo da pasta-modelo da aula 1?

## 2. Prévia (aula 2)
Gere o arquivo único de um site com `arquivo_unico.py`, veja o tamanho e abra com a meta de CSP `connect-src 'none'`. Alguma coisa quebrou? Se passou de 2 MB, o que você cortaria primeiro?

## 3. Caça ao bug de celular (aula 3)
Num site nosso, ache e conserte em 390 px: rolagem lateral, sticky que some, ou algo preso por cima de botão. Anote a regra da aula que resolveu.

## 4. Auditoria de segurança (aula 4)
Procure em `sites/` (com `grep`): `innerHTML` com dado do visitante, `target="_blank"` sem `noopener`, script de CDN sem `integrity`. Liste o que achar.

## 5. Orçamento (aula 5)
Rode o Lighthouse (celular) num site com WebGL. O LCP é imagem/texto ou o canvas? Quanto pesa o JS de efeito?

## 6. Pronto de verdade (aula 6)
Rode as 4 ferramentas de teste num site e escreva o parágrafo final no formato "verifiquei X; não verifiquei Y".

---

## Gabarito comentado: King Lanches
- **HTML único** com o bloco `DADOS · TROQUE AQUI`; preço `null` = "a confirmar".
- **Pasta completa:** `404.html`, `privacidade.html`, `robots.txt`, `sitemap.xml`, `_headers` (com `frame-ancestors` pro Netlify), favicon, apple-touch-icon, `netlify.toml`.
- **Bugs que viraram regra:** `[hidden]{display:none!important}`; pointer-events no carrossel 3D; nome de variável que apagou função; foto montada pelo JS num `<div hidden id="fotos">` pra entrar na prévia; GSAP somando o `translateY` do CSS.
- **Ferramentas próprias:** `ferramentas/preparar_fotos.py` (recorte) e `previa.py`.
- **O que criticar:** fotos ilustrativas do Unsplash; prova real e LCP dependem da foto da casa. Qual imagem você marcaria com `fetchpriority="high"`?
