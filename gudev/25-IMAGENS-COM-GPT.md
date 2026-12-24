# 25 · Criar imagem com o GPT (24/12/2026)

Guia pro Davi, e receita que o Codex e o Claude seguem. Conferido na documentação da OpenAI em 24/12/2026.

## O que é o quê
O **GPT-6.3 Astra não desenha**: ele pensa, programa e **chama um modelo de imagem** (família GPT Image). Por isso não existe "abrir o Astra pra imagem": você pede a imagem na conversa, e o que muda o resultado é a clareza do pedido.

| Onde | Como pedir | Use pra |
|---|---|---|
| **ChatGPT, conversa normal** (celular ou site) | "Crie uma imagem: ..." e anexe referências | Testar ideia, post, foto de cenário. **Comece por aqui** |
| **Codex no computador** (app, terminal ou editor) | `$imagegen` + o pedido | Imagem que já cai na pasta do site |
| **Codex na nuvem** (o que você usa pelo celular) | Peça uma imagem de teste | **Não confirmado:** a documentação de imagem cita app, terminal, editor e site, e não diz se vale na nuvem |

**Gasto:** no Codex, imagem sai do mesmo limite do plano e gasta em média 3 a 5 vezes mais que uma resposta parecida sem imagem. A OpenAI não publica um número fixo de imagens pro Plus. Então: aprove uma imagem-guia antes de pedir a série.

## O passo a passo
1. **Imagem-guia.** Uma só, com a cena principal. Mude até gostar.
2. **Uma mudança por vez.** "Mude só a luz. Mantenha todo o resto igual." Pedir 5 coisas juntas embaralha tudo.
3. **Série.** Na mesma conversa, com a guia anexada: "Mesma luz, mesmas cores e mesmo material da imagem 1. Agora mostre ...".
4. **Peças do site.** Fundo sem texto e objeto recortado em PNG transparente, separados. Assim cada um se mexe sozinho.
5. **Conferir.** Zoom em mão, letra, reflexo e borda.
6. **Entregar.** Baixe o arquivo original (print perde qualidade) e mande aqui: "use a 1 no topo e a 2 como objeto que gira".

## A fórmula do pedido
> **Pra que serve** + **o que aparece** + **onde fica cada coisa** + **luz (de onde vem)** + **material** + **cores** + **formato** + **o que não pode ter**

Fraco: "uma padaria bonita e realista, 4K, premium".
Forte: o primeiro modelo abaixo. Palavra como "premium" não diz nada; "luz baixa entrando pela esquerda" diz.

## Pedidos prontos

**1. Fundo do topo (computador)**
```
Fotografia para o fundo do topo de um site de padaria. Balcão de madeira gasta com pães de fermentação natural recém-saídos do forno e farinha solta. Pães no terço direito, em primeiro plano; o lado esquerdo fica escuro e vazio para receber texto. Luz baixa da manhã entrando pela esquerda, vapor visível contra a luz. Casca rachada com textura nítida. Marrom queimado, creme e preto quente. Formato horizontal 16:9. Sem texto, sem logotipo, sem pessoas.
```

**2. A mesma cena pro celular**
```
Use a imagem 1 como referência. Refaça a mesma cena em formato vertical 9:16. Mesma luz, mesmas cores, mesmos pães. Pães na metade de baixo, bem perto da câmera; a metade de cima fica escura e vazia para o texto. Sem texto e sem logotipo.
```

**3. Objeto recortado**
```
Recorte o produto da imagem 1 e entregue em PNG com fundo transparente de verdade. Não desenhe xadrez, cenário nem sombra. Mantenha forma, proporção, cor e o texto do rótulo exatamente iguais. Borda limpa, sem halo claro. Produto inteiro e centralizado.
```

**4. Foto real do cliente, só melhorando a luz**
```
Edite a imagem 1. Mude só a luz e o fundo: luz suave de janela pela esquerda e fundo cinza escuro desfocado. Mantenha o prato exatamente igual: mesmos ingredientes, mesma quantidade, mesmo formato e mesmo ângulo. Não acrescente nada à comida.
```

**5. Estudo de tela pro Codex construir**
```
Estudo de uma tela de site para [ramo], formato horizontal 16:9. Composição: [uma da lista do guia 24, por exemplo "close extremo do tecido na tela inteira, título pequeno no canto de baixo"]. Cores: [duas cores]. Título exato: "[texto]". Um botão: "[texto]". Nenhum outro texto. Não use cartões, ícones nem texto à esquerda com objeto à direita.
```

**6. Começo e fim pra virar vídeo**
```
Use a imagem 1 como primeiro quadro. Crie o último quadro da mesma cena: [o que mudou, por exemplo "os pães agora estão dourados e com vapor"]. Mesma câmera, mesma lente, mesmo enquadramento, mesma posição de cada objeto. Mude só isso.
```
Depois as duas vão pro Google Flow como primeiro e último quadro. O vídeo vira cena presa à rolagem (receita do Pingado no `05`).

**7. Fundo pra post ou Reels**
```
Fundo para vídeo vertical 9:16. [cena]. O assunto fica no centro. Deixe livres a faixa de cima e o quarto de baixo, onde entram legenda e botões do aplicativo. Contraste forte, legível em tela pequena. Sem texto, sem logotipo.
```

## Quando não usar
- **Comida ou produto que o cliente vende:** foto real. O pedido 4 melhora a luz; não inventa prato. Imagem gerada só com "foto ilustrativa" escrito.
- **Fachada, equipe, cliente, antes e depois, obra feita:** nunca gerar. É mentir pro comprador.
- **Logo do cliente:** use o arquivo dele. O modelo erra detalhe.
- **Preço, telefone e texto do site:** em HTML, por cima da imagem.
- **Rosto de alguém:** só com autorização da pessoa.
- **Foto de lead sem ok:** não vai pro repo, que é público.

## Conferência técnica (Codex e Claude)
- Largura real: 2x o espaço em que aparece. Menor que isso, `gudev/ferramentas/nitidez_ia.py`.
- Transparência: xadrez desenhado não é transparência. Confira o canal alfa:
  `python3 -c "import sys;from PIL import Image;a=Image.open(sys.argv[1]).convert('RGBA').getchannel('A');h=a.histogram();print('transparente %.0f%%'%(100*h[0]/sum(h)))" foto.png`
  Deu 0%: não tem fundo transparente.
- Site recebe WebP, com `width`, `height` e `alt`. Fundo do celular é outro arquivo, não corte do horizontal.
- No Codex local, a imagem nasce em `$CODEX_HOME/generated_images/`. Copie a escolhida pra `sites/<nome>/img/`; não aponte o site pra pasta de origem.
- Guarde o pedido final de cada imagem em `IMAGENS.md`, na pasta do site, e marque quais são geradas.

## Bônus: o Astra assiste vídeo
Segundo a OpenAI, o 6.3 entende áudio e vídeo. Dá pra gravar a tela rolando o site e mandar no ChatGPT: "Assista e diga em que segundo cansa, trava ou repete". Ainda não testamos.

## Fontes
- [Geração de imagem no ChatGPT e no Codex](https://learn.chatgpt.com/docs/image-generation)
- [Como a imagem conta no limite](https://learn.chatgpt.com/docs/pricing#image-generation-usage-limits)
- [Guia de pedidos do GPT Image](https://developers.openai.com/api/docs/guides/image-prompting)
- [GPT-6.3 Astra](https://learn.chatgpt.com/docs/whats-new/gpt-63-astra) e [o que ele gera](https://developers.openai.com/api/docs/models/gpt-6.3-astra)
- [Modelos e esforço por plano](https://learn.chatgpt.com/docs/models)
- [Skill imagegen do Codex](https://github.com/openai/codex/blob/main/codex-rs/skills/src/assets/samples/imagegen/SKILL.md)
