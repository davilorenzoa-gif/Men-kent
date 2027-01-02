# Varal

Lavanderia fictícia de São Paulo. Conceito GuDev para demonstrar coleta e entrega. Abra somente `index.html`. Fontes, arte, CSS e JavaScript estão embutidos. Apenas a saída para o WhatsApp precisa de rede. O link leva a mensagem para revisão, sem confirmar coleta ou envio.

## Imagens e fontes

- Lavadora e animação originais de Codex para GuDev, modeladas e renderizadas no Blender 4.3.2 com Cycles. Arte vetorial, camiseta articulada e ícones também originais. Essas peças visuais ficam disponíveis sob [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Nenhum modelo externo.
- Bricolage Grotesque, The Bricolage Grotesque Project Authors, instância latina 800 com tamanho óptico 32. Instrument Sans, The Instrument Sans Project Authors. WOFF2 a partir das cópias locais do repositório. Licenças SIL OFL 1.1 em `FONTES.txt`.

## Revisão

A mesma máquina que corre para a coleta empresta o seletor ao pedido. A dobra das mangas acompanha o dedo nos dois sentidos. O percurso mais curto leva dois toques, com “Lavar e passar” pré-selecionado e bairro opcional.

Na primeira inspeção, o desenho empurrava a coluna a 390 px e o título tinha letras coladas no desktop. Corrigi a grade, a largura da ilustração, o tamanho óptico e o espaçamento. Recompus a abertura em paisagem. Reduzi o HTML de cerca de 1 MB para 412 KiB com uma fonte estática e giro curto em WebP.

O ponto mais fraco é o tecido. As dobras têm perspectiva e sombra, mas as costuras ainda se movem como abas rígidas. Para ganhar naturalidade, a próxima versão poderia usar uma sequência de simulação de pano, comparando peso e fluidez no aparelho.

## Verificação

- Chromium e Playwright, incluindo inspeção visual GuDev em 390 × 844, 768 × 1024, 1024 × 768 e 1440 × 900. Testes extras em 320 × 568 e 844 × 390. Conferência da dobra a 25%, 50% e 75%, retorno, teclado, toque simulado, arrasto, perguntas, âncoras, movimento reduzido e prévia com `?embed`.
- Conteúdo do HTML carregado via Playwright sem rede e via HTTP local. O Chromium gerenciado bloqueou a navegação direta por `file://`. Conferi o destino do clique com interceptação e a codificação de bairro com acentos e &. Nenhuma mensagem enviada.
- Lighthouse em servidor local, sem compressão HTTP. Desempenho 91 no celular simulado e 100 no desktop. Acessibilidade e boas práticas 100 em ambos. Uma execução por perfil na versão final. A conexão e o aparelho influenciam os resultados.
- Sem teste em aparelho físico, Safari, WhatsApp real ou hospedagem pública. Por ser um conceito offline sem endereço real, não há mapa, avaliações, rastreamento ou configuração de produção.
