# Mix Ferragens e Madeiras (@mixferragens) · prévia de lead
Loja de MDF, corte, CNC e ferragens no Itaim Paulista, São Paulo. `mix-ferragens-arquivo-unico.html` (2,91 MB, abre offline). No celular: https://claude.ai/artifact/HfgUViM85o379V5FYAnyrm

## Confirmar com a loja
1. **Número do endereço:** a parede da foto diz 207, diretórios dizem Rua Aricanga, 151. O site só mostra a esquina com a Gerhardt Holtz (placa da foto).
2. **Horário:** diretório diz seg a sex 8h15–17h30 e sáb 8h15–12h. Não está no site; o botão pergunta no WhatsApp.
3. Autorização pra usar a foto da fachada e os trechos dos Reels.
4. Logo em vetor (o do site foi redesenhado da foto de perfil, sem o gorro de Natal).
5. Cores de MDF em estoque, medida de chapa (usei 2750 × 1850) e espessura da serra (usei 4 mm). A seccionadora pode pedir refilo na borda.
6. Se cortam peça avulsa pra qualquer pessoa ou só pra marceneiro.
7. O `noindex` sai só quando a loja aprovar.

**Pra venda:** o botão "Nos conheça melhor!" do Linktree deles cai num domínio expirado (visto em 25/12/2026).

## Editar
- Textos: `index.html`. WhatsApp e exemplos do plano: `TROQUE AQUI` em `src/app.js`.
- `NODE_PATH=<pasta com three@0.188 e esbuild>/node_modules node build.mjs`, depois `python3 montar.py`.
- `node ferramentas/teste-plano.mjs` sempre que mexer em `src/plano.js`.
- `?q` no endereço liga o modo de foto: `__passo(0.7)` pula pra um ponto da história.

## Versão parada (26/12/2026)
O HTML mandado pelo WhatsApp abre no iPhone **sem JavaScript**: sumiam logo, chapa e armário. Agora, sem JavaScript, sem 3D ou se o script quebrar, a página mostra a mesma história só com CSS: Router em WebP animado, 36 quadros do 3D presos à rolagem (`animation-timeline`; navegador antigo vê 5 imagens), plano de corte de exemplo e painel. Imagens `midia/parada-*.webp`; se o 3D mudar, refazer. O plano editável continua precisando do navegador. Testado no Chromium com JavaScript desligado, não num iPhone.

## Tripo
9 modelos gerados (~15 créditos cada), **nenhum no site**: o Cloudflare do Tripo barrou o download do GLB daqui. Router, dobradiça, serra e caminhão foram modelados em código. Os modelos estão na conta do Davi no Tripo Studio; baixando de lá, `ferramentas/converter.mjs` prepara o arquivo.

## Verificado em 25/12/2026
390, 768, 1024, 1440, 360×640 e 844×390; sem erro no console, sem estouro, nenhum pedido externo; formulário, teclado, WhatsApp, memória, "reduzir movimento" e sem 3D; plano de corte em 400 pedidos sorteados. Lighthouse celular: acessibilidade 100, boas práticas 100, **desempenho 46 medido sem placa de vídeo**. **Não verificado:** fluidez em celular de verdade.

Madeira: `oak_veneer_01` do Poly Haven (CC0). Fonte: Archivo (OFL).
