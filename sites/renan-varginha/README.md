# Dr. Renan S. Varginha: central de atendimento (prévia, 08/12/2026)

Cirurgião em Resende, RJ. Dados tirados do print do Instagram que o Davi mandou (@dr.renanvarginha) e de diretórios públicos (Doctoralia, Santa Casa de Resende, listas do Núcleo IMC). **Nada enviado ao médico ainda.**

- Prévia pra abrir no celular: `renan-varginha-arquivo-unico.html` (452 KB, abre sem internet; o mapa do Google só aparece no site no ar).
- Site pro Netlify: a pasta inteira (`index.html`, `404.html`, `img/`, `fonts/`, ícones, `_headers`, `netlify.toml`, `robots.txt`, `sitemap.xml`). Base directory = `sites/renan-varginha`. Endereço previsto: `proposta-renan-varginha.netlify.app`.

## Direção
- **Cor:** porcelana `#F2F3F0`, grafite esverdeado `#142220` e petróleo `#1D5953` (o tom do material do próprio Dr.). Nada de "azul hospital".
- **Fontes:** Newsreader (títulos, serifada editorial) + Instrument Sans (texto). Locais em `fonts/`.
- **3 WOWs:**
  1. **Retrato que se revela pelas incisões** (topo): a foto aparece por 3 círculos que nascem nos pontos de entrada da videolaparoscopia (umbigo e 2 pinças) e se fundem (máscara SVG com filtro goo). A especialização dele é o próprio efeito.
  2. **Prancha anatômica que responde** (Áreas de atuação): ilustração em SVG traçada no código (fígado, vesícula, vias biliares, pâncreas, estômago, esôfago, duodeno, intestinos). Cada área acende os órgãos que ela envolve, com linhas de legenda e hachura de prancha antiga. No PC muda com a rolagem; no celular, carrossel com bolinhas. O "Saiba mais" abre um painel com a prancha recortada na região.
  3. **Central de atendimento que mostra a mensagem antes de enviar:** o formulário (nome, telefone, e-mail opcional e motivo) monta a mensagem ao vivo num balão de WhatsApp; enviar abre o WhatsApp do consultório com tudo escrito. Junto, a lista "Primeira consulta: o que levar" com progresso e "mandar a lista para mim".
- Referências do briefing (deniserezende.com, hertz.digital, santofimiagraphic.com, bykatss.com): **não abriram daqui** (hosts fora da rede liberada). A direção veio do briefing e das descrições na busca, sem copiar nada.

## Funciona
- Menu com a seção ativa, menu de tela cheia no celular, barra de contato fixa embaixo no celular (some quando o teclado abre ou com painel aberto), botão flutuante do WhatsApp no PC.
- Linha do tempo "Formação e registros" que abre cada etapa, link pra conferir o registro no portal do CFM.
- Formulário com validação, telefone normalizado, aviso de "não escreva sintomas", aceite da política, confirmação ("Mensagem pronta, Maria") com "abrir de novo" e "copiar a mensagem" (se o navegador bloquear a janela, avisa).
- FAQ com 8 perguntas em acordeão animado. Mapa do Google + rota no Google Maps, Waze e copiar endereço.
- Política de privacidade (LGPD) em painel (`#privacidade`), links diretos `#area-hbp`, `#area-video` etc.
- `?embed` mostra tudo já no estado final (pra print/iframe).
- **Trocar o destino do formulário:** no topo do script, `DADOS.canalFormulario`: `'whatsapp'` (padrão) ou `'netlify'` (Netlify Forms; o formulário já tem `data-netlify` e o anti-robô).
- Analytics sem cookie (GoatCounter) comentado no `<head>`: criar a conta e tirar o comentário.

## Verificado (Playwright, 08/12/2026)
- 390, 768, 1024 e 1440: sem erro no console, sem rolagem lateral.
- Animação do topo (quadros no PC e no celular), as 5 áreas da prancha, rolagem que troca de área no PC, carrossel no celular, menu, painéis abrindo e fechando (Esc devolve o link pra `#areas`), erros do formulário, mensagem do WhatsApp gerada (`wa.me/5524999972532?text=...`), tela de confirmação.
- Prévia em arquivo único aberta com a internet cortada: fontes, fotos, Lenis e ícones carregam, zero pedido externo.
- **Não verificado:** o mapa do Google (bloqueado aqui; no site no ar ele carrega, e há plano B com o endereço), envio pelo Netlify Forms (só funciona publicado), celular de verdade.

## Confirmar com o médico antes de publicar
1. **RQE e especialidades (regra do CFM):** só aparece "RQE 31528" no Instagram. O site trata como **Cirurgia do aparelho digestivo** e fala de cirurgia oncológica, fígado/vias biliares/pâncreas e videolaparoscopia como **atuação**. Se ele tiver RQE de Cirurgia Oncológica ou outra, pôr o número; se não tiver, ele aprova o texto como está.
2. O (24) 99997-2532 é WhatsApp? É ele ou a secretária que responde?
3. Telefone de agendamento: o Instagram dele mostra **(24) 3355-2532**; um diretório mostra (24) 3355-4414. O site usa o do Instagram.
4. Dias e horários de atendimento, planos aceitos e valor da consulta particular (hoje o site diz "confirme no agendamento").
5. Formação: faculdade, residências, onde fez a especialização em videolaparoscopia, anos. Hoje a linha do tempo só diz o que o registro comprova, sem instituição nem ano.
6. Sociedades (CBC, SOBRACIL, CBCD etc.) e congressos: só entram se ele confirmar.
7. Outros locais de atendimento: diretórios citam Santa Casa de Resende e Samer (Montese). O site só mostra o Núcleo IMC.
8. Qual foi a reportagem do RJ1 (tema e data), pra pôr o link.
9. **Fotos:** as duas atuais saíram do print do Instagram e foram ampliadas com IA (Real-ESRGAN). Pedir fotos originais ou um ensaio rápido no consultório.
10. Aprovação dos textos educativos (as 5 áreas, os "Saiba mais" e as respostas do FAQ) e da frase "Entender o diagnóstico é o primeiro passo do tratamento." Publicidade médica é responsabilidade dele perante o CRM.
11. Nome completo "Renan Sacramento Varginha" (dos diretórios) e o CRM-RJ 934925 conferem?
12. Quer receber o formulário no WhatsApp (padrão) ou por e-mail (Netlify Forms)?

## Arquivos
- `img/retrato.webp` (topo), `img/perfil.webp` (Conheça o médico), `img/og.jpg` (imagem de compartilhamento 1200×630).
- `favicon.svg` (monograma RV em curva, sem depender da fonte), `favicon-32.png`, `apple-touch-icon.png`.
