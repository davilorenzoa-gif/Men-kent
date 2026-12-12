# Exercícios · Módulo 04

## 1. Precisa de 3D? (aula 1)
Para cada um, diga o nível (1 a 4) ou "foto": (a) hambúrguer da King Lanches, (b) anel de noivado, (c) fachada de oficina, (d) perfume, (e) piso de epóxi (Reis e Reis), (f) moto da Mestre das Motos.

## 2. O esqueleto (aula 2)
Monte uma cena com um `LatheGeometry` (copo ou aliança), `RoomEnvironment`, laço que dorme fora da tela e que só redesenha quando o mouse mexe. Meça o FPS rolando a página com ele parado.

## 3. HDRI (aula 3)
Troque o ambiente do exercício 2 por `studio.exr` e depois por `sunset.exr`, carregando com `parse` do base64. Abra com a meta de CSP `connect-src 'none'`. Print lado a lado.

## 4. Enquadramento (aula 4)
Coloque o objeto num retângulo livre ao lado de um texto e implemente o encaixe por busca binária. Teste em 390 e 1440 girando 360°: corta em algum ângulo?

## 5. Shader (aula 5)
Pegue `gudev/efeitos/vidro-fosco-refracao.html`, troque a foto por uma de um lead real e escolha o padrão de vidro que conversa com o nicho. Escreva em 1 linha por que esse padrão.

## 6. Contar elementos (aula 6)
Escolha um objeto do repertório (aliança da Lume, faca do Fio, relógio da Âncora), ache uma foto real equivalente e conte 5 tipos de detalhe que a foto tem e o 3D não.

---

## Gabarito comentado: OF Fusca Itamar + Âncora
- **Nível certo:** Fusca é produto do cliente que só existe como objeto → 3D real (GLB), não desenho em código. Âncora: relógio é objeto de luxo cujo valor é o mecanismo → 3D em código faz sentido porque mostra o que a foto não mostra (desmontagem).
- **Câmera:** o Fusca precisou de 3 rodadas: parar de girar sozinho, distância calculada pelo retângulo livre, gesto de 12 px/1,6x pra não girar ao rolar, poses interpoladas pela rolagem.
- **Material:** rodas pintadas no shader; risco dourado que acende o carro como WOW de luz.
- **Realismo:** a Âncora só ficou boa quando bateu com as fotos de referência (150 peças, engrenagens de relação real, desfoque de lente).
- **Performance:** redesenhar só quando algo muda; card sólido em vez de `backdrop-filter` sobre o canvas.
- **O que criticar:** os dois dependem de teste no celular real que não dá pra fazer daqui. O que você deixaria pronto pro Davi testar e reportar (ex.: `?fps`, botão de qualidade)?
