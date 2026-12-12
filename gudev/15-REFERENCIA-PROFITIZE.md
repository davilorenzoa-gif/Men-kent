# Profitize (ProfitizeBuild): referência e curadoria por nicho

Conector ligado no claude.ai e funcionando desde 09/12/2026 (ferramentas `mcp__ProfitizeBuild__*`). Catálogo lido inteiro em 09/12/2026: **89 landing pages, 23 componentes grátis, 10 motions (vídeo), 9 skills, 9 design systems**.

## O que é e quanto custa
- Biblioteca de **prompts testados**: cada landing page vem com prompt longo (~20 mil caracteres), guia do projeto (CLAUDE.md), checklist e um .zip com o código pronto (Vite + GSAP + Lenis, sem framework) e as imagens da demo.
- Conta da GuDev: **plano Max, 10 cópias por semana** (voltam todas juntas a cada 7 dias). Raio-X sem limite.
- **De graça, sem cópia:** `buscar_biblioteca`, `ver_item` (seções, stack, custo), `ver_previa` (imagem), `minha_conta`, `baixar_skill`, `pegar_design_system`, `analisar_site` (Raio-X), e pegar os **itens grátis** (Shari, Norte, Zênite, Margem e os 23 componentes grátis).
- **Gasta 1 cópia:** `pegar_prompt` ou `pegar_secoes` de item premium novo. **Só com o "sim" do Davi na conversa** (`confirmar: true`). Depois de pego, o item é nosso: `abrir_meu_item` abre de novo sem gastar (prompt inteiro ou só seções).
- Nunca pegar pra comparar: comparar pelo `ver_item` e pela `ver_previa`.

## Licença e repositório (importante: o repo é público)
- Pode: usar nos sites da GuDev e dos clientes.
- Não pode: revender ou publicar o prompt.
- Então: **o prompt, o guia e o .zip nunca entram no repo.** Igual ao Originkit: a gente estuda e **recria do zero** no nosso padrão (HTML único, `03`), com fotos nossas ou do cliente. O site que sai daí é nosso.
- Os links do .zip vêm de `evvcoqcdnfhpvtktikmf.supabase.co` (valem 10 min). **Esse host está bloqueado na rede daqui** (09/12): sem o zip, o prompt sozinho já basta pra recriar. Se um dia precisar das imagens/receitas da demo, pedir pro Davi liberar esse host no ambiente.

## Como usar num site novo (junto com o fluxo do `10`)
1. Pelo nicho, olhar a curadoria abaixo e o `ver_item` de 2 ou 3 candidatas (de graça). O nicho da demo é só a roupa: vale a estrutura e o gesto de cada seção.
2. Se a melhor for premium: dizer ao Davi qual, por quê e que gasta 1 cópia (de 10 na semana). Só pegar com o ok dele.
3. Ler o prompt, separar **o gesto de cada seção** (o que se mexe e por quê) e recriar do zero no HTML único, com a marca, fotos e dados do cliente. Fato que o cliente não deu fica de fora (regra do `03`), nunca inventado.
4. Somar com os WOWs do `03` e os efeitos do Originkit (`10`): Profitize dá a **estrutura e o ritmo da página**; Originkit dá **efeitos soltos**.
5. Registrar no `03` os WOWs usados e, aqui, qual item virou qual site.

## Curadoria por nicho (os nichos que a GuDev mais pega)
★ = grátis (não gasta cópia). O resto é premium (1 cópia). "pede" = material que a demo usa.

| Nicho GuDev | 1ª escolha | Outras | Por quê |
|---|---|---|---|
| Hamburgueria, lanchonete, food truck | **Brasa** (SMASH desce como espátula e esmaga o nome na chapa) | ★Shari, Capiá | Brasa é chapa e atitude; Shari já virou o Comal (ver abaixo) |
| Pizzaria | **Fermento** (a mesma pizza atravessa o site, parte em 8, entra no forno, fecha na caixa) | ★Shari | Fio condutor de produto real, sem 3D de comida |
| Padaria, café | **Torra** (miniatura entre as palavras vira filme em 3 capítulos) | Cherry, ★Shari (o dia em horários = fornadas) | Pede vídeo; sem vídeo, usar o "dia em horários" do Shari |
| Açaí, sorveteria | **Purpa** (nome enche de açaí, copo pula com complementos) | Scoopie (pote 3D desce e o rótulo vira faixa) | Purpa só pede fotos; cuidado pra não repetir o Açaí Happy |
| Doces, confeitaria, salgados (Silvani) | **Cherry** (título que troca de letra, caixa de docinhos que se monta) | Scoopie | Caixa que se monta = pedido |
| Japonês, restaurante, bar | **★Shari** | Brasa | Grátis e testado (Comal) |
| Bebidas (lata, garrafa, cachaça) | Taboa (garrafa no centro, rótulo e madeira trocam na rolagem) | Pomo, Sumiço, Akari, Uvra | Péçaí atacado poderia usar Pomo (fila de produtos girando) |
| Barbearia | **Pente Fino** (cadeira 3D sob o foco, ferramenta por corte) | Nanquim, Hook | Checkpoint já existe; Pente Fino é outro clima |
| Salão, cabelo, coloração | **Shade** (antes e depois arrastável da coloração) | Drip, Tona | Antes/depois só com foto real e autorização |
| Unhas, sobrancelha, cílios | **Drip** (8 cartas de unha em leque, escada, pilha) | Shade | Só fotos |
| Estética, harmonização | **Tona** (nome gigante atrás da modelo, vidro fosco escorrendo) | Alvio | Regra de saúde do `03` vale aqui também |
| Tatuagem | **Traço** (beija-flor se tatua traço a traço no antebraço) | Nanquim (shader) | Vetor do trabalho do tatuador |
| Academia, luta, crossfit | **Kilo** (peça 3D de borracha vira anilha e halter na rolagem) | Bounce | Academia Paulo de Souza |
| Pilates, fisio, nutri, psicólogo | **Prudente** (cada tratamento troca a foto do card, frases se leem sozinhas) | Colina | Vivian Modolo |
| Médico com o próprio nome | Prudente | Nóbrega (troca a estátua por outro símbolo) | Renan já tem a 4.0; usar só como referência de ritmo |
| Dentista | **Alvio** (implante 3D abre peça por peça e vira vidro) | Prudente | 3D de objeto técnico pode (não é comida) |
| Ótica | Grau (página nasce desfocada, nítida pela lente) | — | **Dioptria já faz isso melhor**; não pegar |
| Pet shop, veterinário | **Pelu** (cada serviço é um brinquedo 3D, hover abre a cor do cursor) | mypet | Pelu também serve pra papelaria e presentes |
| Oficina, estética automotiva | **ORBO** (carro visto de cima chega sujo e sai limpo, vira desenho técnico) | Classe G, M4 Competition | Mestre das Motos, Lustro; carro sempre foto ou 3D real (`05`) |
| Loja de carro, lançamento, moto | Classe G (vídeo abre como íris no farol) | M4, Rastro, Sulko | Pedem vídeo do veículo |
| Material de construção, ferro e aço, serralheria | **Prumo** (5 planos de drone, do terreno à chave; ou 5 fotos que se dissolvem) | Nook, Alvio (peça por partes) | Andrade, Reis e Reis; Prumo aceita fotos por etapa no lugar do vídeo |
| Transportadora, logística | Saltmere (avião revela o nome, cursor desfaz as letras como espuma) | — | |
| Imobiliária, corretor, lançamento | Vistal (casa ganha cor na hora azul) | Arbo, Solua, Maison, Clareira | Maison/Clareira pedem vídeo de drone |
| Advocacia, contabilidade | **Taveira & Sodré** (fachada em carrossel, seção sobe sobre a outra) | Nóbrega, Cláusula | Cláusula: contrato revisado em vermelho na rolagem |
| Escola, curso, idiomas | **Kite** (lousa em que o mouse escreve a giz) | Voca, Luneta | |
| Moda, loja que vende pelo Instagram | **argila** (fecha o pedido no WhatsApp, catálogo com modelo recortado) | Nix, Prega, Vulto | argila é o mais "comércio local" |
| Joalheria, relojoaria, alianças | Veio (filme da mão com anéis vira o 1º produto) | Skeleton, Corda | Lume e Âncora já existem |
| Perfume, velas, cosméticos | Breu (jardim escuro, fio de luz acende as notas) | Sereno | Névoa já existe |
| Pousada, turismo, passeio | Aroeira (plano contínuo do living à mata) | Proa, Alísio | Pedem vídeo |
| Energia solar | **★Zênite** (casa em miniatura flutuando entre nuvens) | — | Grátis; também serve pra "loja de bairro com a fachada em miniatura no céu" |
| Papelaria, presentes, artesanato (ENTRElinhas) | Pelu (brinquedos/presentes recortados) | Traço (ilustração que se desenha) | |
| Site da própria GuDev, agência | **Blip Studios** (TV retrô em render gira com o mouse, mancha líquida troca as cores) | ★Margem (túnel de trabalhos), Hook, Sinal | Blip conversa com a TV GuDev |
| Painel, sistema, SaaS | Prado (painel surge atrás das colinas) | Trami, Pátio | Base: `sites/glassy-dashboard` |

## O resto do catálogo
- **Componentes grátis que servem pra comércio local:** Polaroid Line Carousel (varal de fotos que cede), Halftone Wordmark Footer (rodapé com o nome em retícula), Card Fan Carousel (cartas em leque), Interactive Selector (faixa de fotos que abre), Progressive Blur Card, 3D Globe (cidades atendidas), Topografia (shader de curvas de nível; bom pra agro e construção).
- **Motions (vídeo, todos premium):** **Sobrevoo** (câmera sobrevoa a landing page deitada, cards descolam em 3D) e **Do Prompt ao Site** são os que mais servem pros Reels da GuDev mostrando sites de cliente.
- **Skills (Max, grátis pra baixar):** Direção de Arte (247 sites de referência), **SEO para o Google** (casa com o Google em Dia, `11`), Tráfego Pago, Anúncios da Concorrência, Banco de Dados, Backend, Jogos, PowerPoint, Word. Nada instalado ainda: antes de instalar, ler o código inteiro (regra do `14`).
- **Design systems (grátis):** Apple, Wise, Cursor, Duna, Linear, Notion, Vercel, Duolingo, Anthropic. Servem pra painel/sistema, não pra site de comércio (que nasce da marca do cliente).
- **Raio-X (`analisar_site`, sem limite):** nota de velocidade, celular, SEO, Pixel e privacidade de um site publicado, com correções. **Uso na venda:** rodar no site atual do lead (ex.: Reis e Reis, que já tem site) e mostrar 2 ou 3 problemas no print, junto da prévia.

## Já usados
| Item | Virou | Data |
|---|---|---|
| Halftone Wordmark Footer e Card Fan Carousel (grátis, **sem cópia**) | **Pingado** (`sites/pingado`): "pingado" em retícula de 6 px no rodapé que foge do dedo e esquenta pro ciano, clique solta anel; avaliações em leque com entrada elástica e vizinhas que se afastam no hover. Tudo recriado em JS puro (sem GSAP), só os números | 11/12/2026 |
| ★Shari (grátis) | **Comal** (`sites/comal`): taqueria fictícia, conceito | 09/12/2026 |
| Sopro (só o vídeo do anúncio, **sem cópia**) | **Tinta inflada** (`efeitos/tinta-inflada.html`): tinta que revela o nome em balão metalizado; detalhe no `03` | 09/12/2026 |
| Classe G, M4 Competition, Cromo, Mercúrio, Glassy Coverflow Carousel, Holo Card, Vulto/Tecla (estrutura), Stacked Work Cards, Esteira, Moldura, Campo (**sem cópia**: só `ver_item` + prévia) | **AUREON MOTORS** (`sites/aureon`): concessionária fictícia; tabela de onde cada um entrou no README da pasta | 09/12/2026 |
| Brasa, Rastro, Capiá (**3 cópias**, ok do Davi) + React Bits ClickSpark/CurvedLoop | **Drive Burguer v2** (`sites/drive-burguer`): smash do nome na chapa (Brasa), loader de velocímetro + conta-giros + fecho vermelho (Rastro), cardápio em painel rasgado com ingredientes flutuando (Capiá). O zip dos assets vem de `evvcoqcdnfhpvtktikmf.supabase.co`, bloqueado na rede daqui | 10/12/2026 |
| ★Margem (grátis) + Maison e Nook (**2 cópias**, ok do Davi: "pode gastar sem medo") | **Atelier NØR 2.0** (`sites/atelier-nor`): o túnel de trabalhos do Margem virou o **corredor das obras** em WebGL1 puro (sem Three.js), e a janela de aço da Maison virou o caixilho da janela. O Nook foi só estudado (traço de croqui → obra, arco). Restam 4 cópias até 16/12. Pra baixar o zip, liberar `evvcoqcdnfhpvtktikmf.supabase.co` no ambiente (feito) e usar link novo (vale 10 min) | 10/12/2026 |
| Rastro (já era nosso: `abrir_meu_item`, **sem cópia**) | **911 · Edições** (`sites/911-edicoes`): só o método (máscaras com folga, curvas, Lenis 0,09, sticky); o conta-giros não entrou pra não repetir o Drive Burguer | 12/12/2026 |
| Prumo, Arbo, Vistal, Solua (**4 cópias**, ok do Davi: "usa as 4 que sobraram"; semana zerada até 16/12) | **Atelier NØR 3.0**: fio de prumo que desce com o carregamento real e vira o Ø (Prumo), maquete branca cortada e arrastável gerada da planta (Arbo), nome atrás do prédio + passe de cor (Vistal), duas janelas que se fundem no Estúdio (Solua). Pegos com `pegar_secoes` (1 cópia libera o item inteiro) | 10/12/2026 |

Vídeo de anúncio do Profitize também serve de referência: dá pra recriar o efeito do zero olhando os quadros, sem pegar o prompt (o Davi vai mandar mais vídeos).

### O que aprendi com o Shari (vale pra qualquer restaurante)
- **Cada seção tem um gesto.** Seção que vira bloco parado ainda não está pronta.
- Cores por papel (`--cor-hero`, `--cor-papel`, `--cor-tinta`, `--cor-fria`...), nunca pelo nome: a paleta inteira troca num lugar só.
- Palavra gigante medida pela fonte (`data-fit` = fração da largura), com **sombra dura deslocada** (nunca contorno), e o prato recortado cobrindo só a metade de baixo das letras.
- Recortes arrastáveis que **freiam ao soltar** (inércia), sem trocar de camada.
- "O dia em horários": seção presa, **um gesto da roda = uma hora**, a sobra do mesmo gesto é ignorada, subir é livre, no toque encaixa (snap).
- Panorama: foto 3:1 correndo de lado com a seção presa, etiquetas que estalam ao entrar.
- Cards que atravessam a palavra gigante balançando; comanda de papel picotado que "imprime" no fim.
- Detalhes técnicos que pegaram aqui: `img{height:auto}` (sem isso a altura do atributo estica a foto), deslocamento fixo em CSS com a propriedade `translate` (o GSAP fica com o `transform`), escala inicial 0 pelo `gsap.set` (CSS `scale:0` nunca sai), checar posição no `onUpdate` da animação (não do ScrollTrigger, que vem antes do scrub).

- **Pente Fino → Tribunal Barbearia (10/12/2026):** 1 cópia com ok do Davi (restam 6/10 até 16/12). Aproveitado: pente com fios de luz na abertura, canhão de luz no nome, ferramenta do serviço seguindo o mouse, nav que some. Ficou de fora (não cabia sem material): cadeira 3D (.glb), espelhos dos barbeiros, clube e agendamento em gaveta. Tudo recriado do zero; prompt fora do repo.

### O que aprendi com o Margem (túnel de trabalhos, serve pra portfólio de agência, arquiteto, fotógrafo)
- As paredes são **muitas imagens pequenas** (fotos + texturas da própria marca), não só os trabalhos: assim o túnel parece cheio sem pesar.
- Posição pelo **ângulo áureo** com semente fixa: espalha sem amontoar e fica igual a cada visita.
- **Névoa na cor do fundo da página**, não em preto: o túnel "nasce" do papel.
- Profundidade de campo barata: `texture2D(t, uv, bias)`, com o bias crescendo com a distância (mipmap). Sem pós-processo.
- Cada trabalho **sai da parede** pro centro e a câmera chega até a capa encher a tela. Depois o texto entra, segura 1 tempo e a câmera atravessa a foto. Uma timeline só, com scrub numa seção sticky cuja altura sai da duração da timeline.
- Desenhar só quando muda (sob demanda), ordenar de longe pra perto e deixar a capa puxada por último.
- Retrato (celular): fov maior, capa em pé e o texto **embaixo** da foto. O botão vai na linha do número, em cima, pra não cobrir o texto.
