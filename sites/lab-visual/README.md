# Laboratório visual GuDev

Este laboratório reúne dez ferramentas para sites, 3D, imagens e direção de arte. Cada projeto tem um identificador e uma revisão do GitHub em [ferramentas.json](ferramentas.json). O código de terceiros fica fora dos sites dos clientes. As versões npm do teste estão no arquivo de lock e podem diferir da revisão de estudo.

## Primeiro teste no PC

Com Git, Node.js 24 e npm, rode na pasta do laboratório.

```sh
npm ci --ignore-scripts
npm test
```

Abra [movimento.html](movimento.html) localmente depois do build, mantendo a pasta dist ao lado. Arraste o controle até atravessar o aro e volte ao início. A câmera deve retornar à mesma posição. O exemplo usa a linha do tempo do Theatre Core, Three.js e Stats GL. O painel mede o navegador em uso. Os tempos de GPU dependem de suporte do aparelho. A cena de diagnóstico renderiza continuamente, então feche a aba ao terminar.

Para conferir a direção da Varal, edite [DESIGN.md](DESIGN.md) e rode o teste outra vez. O validador verifica a estrutura dos dados. A equipe ainda precisa conferir contraste na página, legibilidade em 390 px e clareza da coleta.

## Buscar o código de referência

```sh
npm run fontes
npm run fontes -- vat
npm run fontes -- material krita
npm run fontes -- --todas
```

O primeiro comando lista as dez opções. Os demais baixam as revisões indicadas em fontes/ e conferem o commit. Use apenas o grupo necessário para economizar disco. A última opção baixa todas e pode demorar. Git LFS pode ser necessário para arquivos grandes. A instalação de aplicativos e modelos é separada. Consulte o README da revisão escolhida. Não publique a pasta do laboratório como parte de um site de cliente.

## O que testar e como decidir

| ID e projeto | Ensaio da GuDev | Critério de decisão |
|---|---|---|
| theatre · [Theatre.js](https://github.com/theatre-js/theatre) | Fazer o mergulho no tambor seguir o dedo nos dois sentidos. | Ao voltar, a câmera deve reencontrar o aro sem salto. Para edição visual, avaliar o Studio à parte. |
| stats · [Stats GL](https://github.com/RenaudRohlinger/stats-gl) | Medir a mesma cena com e sem reflexos no mesmo celular. | Guardar os tempos de quadro e retirar o painel do site entregue. |
| fluid · [WebGL Fluid Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | Estudar a água que reage ao movimento. | Comparar com quadros renderizados. Desativar o efeito fora da tela e garantir leitura com movimento reduzido. |
| vat · [Vertex Animation Toolkit](https://github.com/flement/VAT-blender-addon) | No Blender 4.2+, simular o tecido, gravar o cache e exportar com topologia constante. | Comparar o volume da manga a 25%, 50% e 75% na ida e na volta. Medir memória e tamanho contra WebP. |
| material · [Material Maker](https://github.com/RodZill4/material-maker) | Criar trama de algodão e relevo para a gola. | Conferir sob luz lateral e reduzir a resolução até o limite anterior à perda visível. |
| triposr · [TripoSR](https://github.com/VAST-AI-Research/TripoSR) | Reconstruir um objeto simples a partir de uma foto autorizada. | Inspecionar verso, buracos e escala no Blender. O padrão do projeto indica cerca de 6 GB de VRAM. |
| krita · [Krita AI Diffusion](https://github.com/Acly/krita-ai-diffusion) | Usar uma máscara para testar o fundo de uma imagem própria. | Preservar silhueta, logotipo e cor do produto. Conferir GPU ou custo do servidor antes. |
| comfy · [ComfyUI](https://github.com/Comfy-Org/ComfyUI) | Salvar um fluxo de imagem com modelo, resolução e semente registrados. | Reabrir o fluxo em ambiente limpo. Revisar nós externos e licenças de pesos separadamente. |
| design · [Google DESIGN.md](https://github.com/google-labs-code/design.md) | Registrar paleta, tipografia, gesto e restrições antes de programar. | Validar o documento e comparar o resultado com a referência visual aprovada. |
| penpot · [Penpot](https://github.com/penpot/penpot) | Compor as telas de abertura e pedido em 390 e 1440 px. | Conferir com Davi se o negócio e a ação ficam claros antes de investir em 3D. |

## Estado da verificação

- Testados no laboratório com Node 24 e Chromium emulado a 390 px: validação do DESIGN.md, build, câmera em 0%, 100% e 0% e painel de desempenho. A página foi carregada no Chromium sem rede com o pacote local injetado pelo teste.
- VAT teve o download por commit e a segunda execução verificados. O manifesto declara versão 1.0.12 e Blender mínimo 4.2. A exportação de tecido continua pendente.
- Os outros seis projetos são referências para ensaio. Não houve instalação deles, teste em celular físico nem uso de serviços pagos. Antes de incorporar qualquer dependência a um site comercial, conferir a licença da versão, dos recursos e dos modelos. Manter fotos de clientes, tokens e pesos fora do Git público.
