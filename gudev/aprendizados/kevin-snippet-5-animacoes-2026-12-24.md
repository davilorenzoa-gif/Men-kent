# 5 animações de site do @kevin.snippet (24/12/2026)

Reel de 52 s mandado pelo Davi, visto quadro a quadro. A narração não foi transcrita; só dá pra ler as palavras da legenda que aparecem nos quadros. Os nomes dos efeitos são os da tela. As páginas são de terceiros: **recriar do zero, sem copiar foto, marca ou código.** Os tempos são do vídeo e podem ter corte ou aceleração na edição.

| # | Efeito | O que acontece | Pra quem serve na GuDev |
|---|---|---|---|
| 1 | **Floating Card Gallery** (3 a 11 s) | Cartões soltos pela tela, com desfoque e franja de cor nos distantes. Eles se juntam num **anel em pé** (~1,5 s), o anel gira, abre, vira um **tapete inclinado** e encosta na metade esquerda enquanto o texto entra na direita | Cardápio, portfólio, coleção |
| 2 | **Underwater Page Repel** (11 a 20 s) | O cursor empurra a página como se estivesse embaixo d'água: letras gigantes e casaco entortam só perto dele e voltam devagar. O nome de baixo ondula letra por letra | Moda, perfumaria, piscina, bebida |
| 3 | **Interactive Portfolio Binder** (20 a 31 s) | Um **fichário** fechado abre no meio, com argolas de metal. A folha vira com sombra, e as abas da lateral pulam direto pra um capítulo | **Restaurante, confeitaria, tatuagem, arquitetura** |
| 4 | **3D Project Wall** (31 a 39 s) | Cartões deitados num **chão inclinado** sem fim, em fundo escuro. Arrasta pra qualquer lado, o fundo some no preto e um cartão troca de conteúdo sozinho | Loja com muito item, portfólio da GuDev |
| 5 | **3D Card Cluster** (39 a 45 s) | Folhas presas no mesmo eixo, como um **livro aberto em 360°**. Gira com a rolagem e o cursor inclina; de frente parece um livro, de lado vira estrela | Abertura de estúdio, moda, fotografia |

## Receita pra recriar
1. **Anel → tapete:** cada cartão guarda 3 posições (solta, anel, tapete) e a rolagem mistura as três. Cada um começa um pouco depois do outro. Curvar a malha no meio do caminho é o que dá cara de papel. Three.js com `InstancedMesh`.
2. **Repel:** guardar o movimento do dedo numa textura pequena que se apaga aos poucos e usar ela pra deslocar a leitura da imagem da página. Só WebGL enxerga: o texto precisa existir também em HTML pra leitor de tela e Google.
3. **Fichário:** CSS 3D resolve (`rotateY` com eixo nas argolas, frente e verso, sombra na folha que vira). Leve e nítido. No celular, uma página por vez e arrastar de lado.
4. **Chão infinito:** grade que se repete, com arrasto e inércia; `rotateX` no plano e máscara escurecendo o horizonte.
5. **Cluster:** folhas com `rotateY` em passos iguais no mesmo eixo; a rolagem gira o conjunto.

## O que serve
- **Prioridade 1, fichário:** único dos cinco que já é um objeto do comércio. Cardápio de verdade, com abas de Lanches, Bebidas e Sobremesas e botão de pedir na página.
- **Prioridade 2, anel → tapete:** o mais cinematográfico, bom de abertura e de vídeo.
- **Repel** entra como tempero num título, não como site inteiro.
- **Chão e cluster** são bonitos em portfólio, mas ruins pra vender: a foto fica torta e pequena, e dá trabalho achar o item.

## O formato do reel também ensina
Monitor na mesa → a tela enche o quadro → nome do efeito em letra gigante → próximo, a cada ~9 s. Termina pedindo comentário pra mandar os links. Dá pra fazer igual com efeitos nossos: "5 cardápios que não são PDF".
