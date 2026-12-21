# Dr. Renan S. Varginha: 5.2 "O fígado do logo" (21/12/2026, versão principal)

Pedido do Davi: refazer com fotos melhores, muito mais interação e o que houvesse no Instagram dele (diploma, entrevistas).
A 4.0 ficou em `v4/` (+ `renan-varginha-v4-arquivo-unico.html`, `v4/README-4.0.md`).

## Ideia
O logo dele é um fígado dentro de um disco verde com dois anéis. Então o fígado sai do logo, vira 3D, se abre nas oito partes, entra no corpo, mostra cada área de atuação e termina com o visitante segurando a câmera da videolaparoscopia.

## 5.2 (21/12/2026, principal): voo no lugar de jogo
Pedido: "remove os jogos, quero mais interação e objetividade, mais voos: quando vai passando, as coisas passam na sua cara".
- **Saíram:** jogo do almoço, caça aos órgãos no relógio, mito ou verdade e o som.
- **Voo 1:** o fígado se abre, os pedaços passam ao lado de quem rola e o corpo chega por trás.
- **O que ele opera:** 5 abas numa tela só; tocar vira o corpo e acende os órgãos.
- **Voo 2:** mergulho pelo umbigo e passeio em tela cheia por dentro (`rota` e `olhar` em `src/cena.js`), com os nomes crescendo e passando (`PASSA` em `src/app.js`). Arrastar olha em volta. Termina na luz.
- **Voo 3:** as 7 fotos vêm na direção de quem rola (CSS 3D) e desaceleram perto de cada uma. A moção de louvor fica no meio, nunca parada no fim.
- Seguem: girar o fígado e puxar as partes, lupa no título, TV, mensagem do WhatsApp ao vivo.
- Da 5.1 ficou a renderização leve (ruído em textura 3D, material próprio com uma luz, íris no WebGL). Por software, celular: 1ª câmera ~430 ms por quadro, voo em tela cheia ~205 ms.

## Arquivos
- Editar em `src/` (`cena.js`, `app.js`, `estilo.css`) e `ferramentas/pagina.py` (textos e HTML). Não editar `index.html` na mão.
- Gerar: `npm i && python3 ferramentas/pagina.py && node build.mjs && python3 ferramentas/montar.py`
- Prévia: `renan-varginha-arquivo-unico.html` (2 MB, offline). Netlify: subir a pasta inteira menos `node_modules` (o `index.html` já vem pronto).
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
0. **O voo por dentro do abdome** em tela cheia e a frase "É assim que ele opera por vídeo.": ele aprova?
1. **Imagens do RJ1** são da TV Rio Sul/Globo: ele precisa ter autorização pra usar no site (se não tiver, fica só o link do Instagram).
2. **Autorização de quem aparece** nas fotos (pai, equipe) e dos hospitais (SAMER, Santa Casa, Unimed).
3. **Moção de louvor:** é homenagem pública, entrou discreta no filme de fotos; a Resolução CFM 2.336/2023 restringe divulgar premiação promocional. Ele decide se fica.
4. **"Hepatologista"/"oncológico":** o único RQE que temos é o 31528 (Aparelho Digestivo). O site não usa "hepatologista"; a tarja do RJ1 que dizia isso foi cortada. Se tiver outro RQE, incluir.
5. A manchete, a frase, os textos das áreas, as cartas e as dúvidas (informação de saúde).
6. A divisão do fígado: a base trazia 8 peças, com uma duplicada e o segmento VII trocado de nome; o rótulo foi corrigido pela posição. Ele confere em um minuto.
7. Dias e horários, planos, valor, qual telefone é o principal.
8. Fotos: a do jaleco é um post antigo recuperado (tinha uma faixa verde por cima). Uma foto nova em alta melhora muito o topo.
9. Tirar o `noindex` (em `ferramentas/pagina.py`) quando ele aprovar.

## Verificado na 5.0 (21/12/2026, Playwright com WebGL por software)
- 360, 390, 430, 600, 768, 1024 e 1440 px, sem rolagem lateral e sem erro no console; todas as interações acima, em computador e celular emulados.
- axe sem violação nas 4 posições testadas em 1440 e 390. Lighthouse celular 100/100/100 (LCP 1,5 s) e computador 100/97/100; SEO 69 só por causa do `noindex` proposital. O 97 é falso positivo do cabeçalho branco sobre o topo verde.
- Sem WebGL: imagem dos órgãos + textos. Movimento reduzido: carrega e responde.
- **Não verificado:** celular de verdade (fluidez do 3D, giro com o dedo).
