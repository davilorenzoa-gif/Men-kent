# Dr. Renan S. Varginha: 5.0 "O fígado do logo" (21/12/2026, versão principal)

Pedido do Davi: refazer com fotos melhores, muito mais interação e o que houvesse no Instagram dele (diploma, entrevistas).
A 4.0 ficou em `v4/` (+ `renan-varginha-v4-arquivo-unico.html`, `v4/README-4.0.md`).

## Ideia
O logo dele é um fígado dentro de um disco verde com dois anéis. Então o fígado sai do logo, vira 3D, se abre nas oito partes, entra no corpo, mostra cada área de atuação e termina com o visitante segurando a câmera da videolaparoscopia.

## O que dá pra mexer
1. **Topo:** gira o fígado com o dedo (foto do próprio 3D até o primeiro gesto; depois liga o WebGL).
2. **Oito partes (Couinaud):** a rolagem abre o fígado; tocar numa parte puxa e diz qual é.
3. **Órgãos:** 9 grupos tocáveis no corpo translúcido, com o que cada um faz; 5 áreas de atuação com "Saiba mais" em gaveta.
4. **A câmera é sua:** mergulho pelo umbigo (íris), monitor redondo, pinça, achar intestino, estômago, fígado e vesícula segurando a mira. Dedo, mouse ou botões.
5. **Filme de fotos** com inércia. 6. **Lupa** no título do CBCD/AMB + copiar CRM/RQE. 7. **TV** com 3 canais e chuvisco. 8. **Mito ou verdade** arrastando a carta. 9. Formulário que escreve a mensagem do WhatsApp na hora + lista do que levar. 10. Mapa com as ruas reais desenhadas.

## Arquivos
- Editar em `src/` (`cena.js`, `app.js`, `estilo.css`) e `ferramentas/pagina.py` (textos e HTML). Não editar `index.html` na mão.
- Gerar: `npm i && python3 ferramentas/pagina.py && node build.mjs && python3 ferramentas/montar.py`
- Prévia: `renan-varginha-arquivo-unico.html` (2,2 MB, offline). Netlify: subir a pasta inteira menos `node_modules` (o `index.html` já vem pronto).
- `ferramentas/orgaos.mjs` monta `modelo/orgaos.glb` (340 KB); `ferramentas/ruas.py` monta `src/mapa.svg`.

## Créditos (obrigatórios, já no rodapé/mapa)
- Anatomia: BodyParts3D, © The Database Center for Life Science, **CC BY 4.0**, adaptada (pacotes npm `open-anatomy-3d` e `abussola-med-models`).
- Ruas: © colaboradores do OpenStreetMap (ODbL). Fonte Mona Sans (OFL, licença em `fonts/`). three.js (MIT).
- Referências: Solarly do MotionSites (cena que troca dentro de um círculo) e Alvio do Profitize (objeto que acompanha a página; só a descrição grátis, 0 cópias). Tudo escrito do zero.

## De onde veio cada dado (Instagram @dr.renanvarginha)
- Título: "Dr. Renan Sacramento Varginha, portador do título de Especialista em Cirurgia do Aparelho Digestivo pelo CBCD/AMB", São Paulo, 18/01/2022.
- Frase "Cada pessoa possui uma missão e a minha é cuidar.": legenda dele de 18/10/2022.
- RJ1: hepatite fulminante (post de 17/02/2022), doenças do fígado (29/06/2023), hepatite B (05/08/2023).
- Conselho de ética (30/04/2022), mutirão da Santa Casa (01/2023), moção de louvor (10/2023), família de médicos (Dr. Jonas e Dr. Sócrates).
- Ficaram de fora: filhos, pacientes, peças cirúrgicas.

## Confirmar com o médico antes de publicar
1. **Imagens do RJ1** são da TV Rio Sul/Globo: ele precisa ter autorização pra usar no site (se não tiver, fica só o link do Instagram).
2. **Autorização de quem aparece** nas fotos (pai, equipe) e dos hospitais (SAMER, Santa Casa, Unimed).
3. **Moção de louvor:** é homenagem pública, entrou discreta no filme de fotos; a Resolução CFM 2.336/2023 restringe divulgar premiação promocional. Ele decide se fica.
4. **"Hepatologista"/"oncológico":** o único RQE que temos é o 31528 (Aparelho Digestivo). O site não usa "hepatologista"; a tarja do RJ1 que dizia isso foi cortada. Se tiver outro RQE, incluir.
5. A manchete, a frase, os textos das áreas, as cartas e as dúvidas (informação de saúde).
6. A divisão do fígado: a base trazia 8 peças, com uma duplicada e o segmento VII trocado de nome; o rótulo foi corrigido pela posição. Ele confere em um minuto.
7. Dias e horários, planos, valor, qual telefone é o principal.
8. Fotos: a do jaleco é um post antigo recuperado (tinha uma faixa verde por cima). Uma foto nova em alta melhora muito o topo.
9. Tirar o `noindex` (em `ferramentas/pagina.py`) quando ele aprovar.

## Verificado (21/12/2026, Playwright com WebGL por software)
- 360, 390, 430, 600, 768, 1024 e 1440 px, sem rolagem lateral e sem erro no console; todas as interações acima, em computador e celular emulados.
- axe sem violação nas 4 posições testadas em 1440 e 390. Lighthouse celular 100/100/100 (LCP 1,5 s) e computador 100/97/100; SEO 69 só por causa do `noindex` proposital. O 97 é falso positivo do cabeçalho branco sobre o topo verde.
- Sem WebGL: imagem dos órgãos + textos. Movimento reduzido: carrega e responde.
- **Não verificado:** celular de verdade (fluidez do 3D, giro com o dedo).
