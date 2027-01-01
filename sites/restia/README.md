# Réstia · ateliê de vitrais (conceito, nunca case)

"A gente corta o vidro. O sol pinta a sala." Empresa **fictícia**, nicho escolhido pelo Claude em 01/01/2027. O WhatsApp é o da GuDev, avisado no rodapé.

**O que é:** uma sala realista onde o sol atravessa um vitral e pinta o chão. A rolagem anda com a hora do dia, o vitral se monta peça por peça na bancada, e o visitante monta a própria janela e manda o pedido pronto no WhatsApp.

## Os 3 WOWs
1. **A luz do vitral de verdade.** A posição do sol é calculada pra São Paulo (hora, mês e lado da casa). Cada ponto do chão recebe a cor do vidro por onde o raio passou, e essa cor ainda rebate na parede e nos móveis.
2. **Do risco à luz.** O Ipê tem 123 peças e 218 pontos de solda (contados no desenho). Risco, corte, chumbo, solda, e o painel levanta da bancada e vira a janela da sala sem corte.
3. **Sua janela.** 4 desenhos, 4 paletas, lado da casa, junho ou dezembro, hora, medida e número da casa dentro do vidro (o número aparece na luz do chão). Vira mensagem no WhatsApp.

Apoio: 5 tipos de vidro distorcendo a mesma vista, peças dos serviços com sombra colorida que gira, restauro que recupera as peças que faltam, nome no rodapé como vitral.

## Rodar e montar
- Abrir por servidor: `python3 -m http.server` nesta pasta.
- Arquivo único: `python3 montar.py` → `restia-arquivo-unico.html` (abre offline).
- Trocar textos dos vidros e o WhatsApp: bloco `TROQUE AQUI` no topo de `src/site.js`.
- Desenho novo de vitral: `ferramentas/desenhos.py` (serve na bancada, na janela, nas miniaturas e na contagem de peças).
- Sala nova: `ferramentas/sala.py` (Blender, câmera L deitada e P em pé) e depois `ferramentas/pacote.py`. Modelos do Poly Haven ficam fora do repo.
- Testar só o motor: `ferramentas/teste-motor.html`.

## O que é real e o que é exemplo
- **Real:** cálculo do sol em São Paulo, etapas do ofício (risco, corte, chumbo, solda, massa), contagem de peças.
- **Exemplo:** a marca, os desenhos, as paletas e as respostas de "Antes de encomendar". Nenhum preço, avaliação ou cliente inventado.

## Conferido em 01/01/2027
- Fotos em 360, 390, 768, 1024 e 1440 px: sem estouro e sem erro de console. Formulário testado em 390 (arquivo único, offline) e 1440.
- Lighthouse: celular 97 / 100 / 100, computador 100 / 100 / 100 (desempenho, acessibilidade, boas práticas). SEO 60 só pelo `noindex`, que é de propósito.
- Sem WebGL: a foto da sala, os textos e o pedido continuam funcionando.
- **Não conferido:** celular de verdade (fluidez e calor). Aqui a placa de vídeo é simulada.

## Se aparecer um cliente
Precisa: nome, cidade e WhatsApp, fotos dos vitrais dele (viram os desenhos), tipos de vidro que trabalha, se faz restauro e porta, medida máxima, região de instalação e as respostas técnicas confirmadas por ele. Serve também pra vidraçaria, persiana, cortina, marcenaria de janela e arquitetura de igreja. Tirar o `noindex` só quando for pro ar.

## Licenças
Modelos, texturas e paisagem: Poly Haven (CC0). Fontes Grenze Gotisch e Instrument Sans: OFL. Nada copiado do Profitize ou do MotionSites (0 cópia gasta).
