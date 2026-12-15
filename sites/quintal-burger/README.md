# Quintal Burger 375: prévia (15/12/2026)

Lead achado na pesquisa de prospecção (15/12/2026): hamburgueria artesanal **sem site**, num quintal com varal de luz em Guaianases, Zona Leste de SP.

## Dados reais usados (fonte: BaresSP, atualizado em 26/01/2026, e perfil do Google Maps)
- Rua Hipólito de Camargo, 375, Vila Lourdes, Guaianases, São Paulo-SP, 08410-030
- WhatsApp (11) 94118-0403 · telefone (11) 94048-4564
- Quarta a sábado, 18h às 22h
- Instagram/Facebook: quintalburger375
- Fotos: as 21 fotos da pasta `img/` foram recortadas dos prints do perfil do Google que o Davi mandou (375 fotos lá) e ampliadas 4x com Real-ESRGAN. A foto da plaquinha "Você é especial" com nomes de clientes **não foi usada** (nome de cliente real).

## Os 3 WOWs
1. **Varal que acende com o carregamento:** a abertura acende as lâmpadas conforme as fotos carregam; os varais balançam com o dedo/mouse (mola) e o do rodapé apaga quando o site acaba ("A gente deixa a luz acesa.").
2. **Do portão à sua mesa:** passeio preso à rolagem (portão → salão → plantas → cozinha → burger na mão); cada cena abre de uma janela no centro da anterior, para um tempo e volta ao rolar pra cima.
3. **A plaquinha da sua mesa:** a reserva vira a plaquinha "VOCÊ é ESPECIAL" da casa: o nome é escrito à mão no cartão, escolhe dia (só quarta a sábado), hora e pessoas, segura o botão, o percevejo prega o cartão e abre o WhatsApp da casa com a mensagem pronta. O cardápio é um varal de polaroides que balançam; o "+" põe o lanche na reserva.

## MotionSites / referências
`get_prompt` do MotionSites falhou duas vezes nessa conversa ("Could not load this prompt"), então a direção foi própria. Nenhum WOW repete King Lanches, Drive Burguer, Eduburger's ou Malibu.

## Falta confirmar com a casa
- [ ] É **só com reserva** mesmo? (BaresSP diz que sim). Se não for, o texto da reserva vira "Reservar ou chegar".
- [ ] Horário segue quarta a sábado, 18h às 22h? Tem domingo?
- [ ] **Nomes e preços** dos lanches (hoje o cardápio tem só descrição do que aparece na foto; preencher `LANCHES` no bloco `DADOS · TROQUE AQUI`).
- [ ] Ok pra usar as fotos do perfil, ou fotos próprias melhores (as do Google são pequenas, ampliadas).
- [ ] Faz entrega/retirada? (a cozinha tem placa "retire o pedido aqui")
- [ ] O WhatsApp (11) 94118-0403 é o que atende reserva?

## Arquivos
- `index.html`: o site (fontes locais em `fonts/`, fotos em `img/`).
- `quintal-burger-arquivo-unico.html`: prévia em arquivo único (1,58 MB, abre offline). Gerar de novo com `cd sites/quintal-burger && python3 montar.py` (o `arquivo_unico.py` não pega as fotos citadas no JS nem as fontes).

## QA feito (15/12/2026)
Playwright em 390, 768, 1024 e 1440: zero erro no console, sem rolagem lateral, fontes e fotos carregando offline, abertura sai, passeio e varal do cardápio voltam ao rolar pra cima, segurar o botão abre `wa.me/5511941180403` com a mensagem certa. **Não verificado:** celular de verdade (toque e desempenho), leitor de tela.
