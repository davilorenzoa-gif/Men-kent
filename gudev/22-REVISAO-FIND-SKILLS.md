# 22 · Revisão das skills que a find-skills encontra (24/12/2026)

Pedido do Davi: ver o que a `find-skills` acha, separar o que serve e salvar o que valer a pena.

**Como foi:** 55 temas buscados, ~5 mil resultados (muita repetição e cópia). Baixei 31 repositórios, fiz varredura de segurança em todos e li inteiras só as finalistas. O resto foi julgado por nome, descrição e trechos. Número de instalações não prova qualidade.

## Resumo
1. **O melhor achado é de venda, não de design.** Virou a skill nossa `google-em-dia`.
2. Entraram mais 5 prontas. De design já temos bastante: skill demais briga entre si.
3. **Atenção na prospecção:** a política do WhatsApp só deixa a empresa chamar quem passou o número e aceitou receber mensagem. Mensagem fria está fora da regra, mesmo com 20 por dia. O limite diminui o risco de ban, não tira.

## O que entrou
| Skill | Pra que serve |
|---|---|
| **`google-em-dia`** (nossa, em português) | Comparar o lead com os 3 primeiros do mapa, achar risco de suspensão, escolher o ponto da 1ª mensagem, responder e pedir avaliação sem quebrar regra, provar resultado em 30 dias |
| `mobile-native` | Consertar o que só dá errado no celular: hover preso, zoom no campo, 100vh, notch |
| `gestures` | Arrastar que segue o dedo e solta com a velocidade certa |
| `interrupt-ui` | Testar animação interrompida no meio (o "delay" do 911 era desse tipo) |
| `animation-performance` | Achar por que trava, na ordem certa |
| `storytelling-hooks` | Gancho de TikTok/Reels em 3 camadas: 1º quadro, fala e texto na tela |

As 5 de fora são só texto, licença MIT, sem script. Ainda **não foram usadas num projeto**.

## Ideias que já dá pra usar no Google em Dia
- **Instagram no botão "Site" do Maps é contra a regra do Google** (página oficial). É um ponto honesto pra oferecer o site.
- **Categoria principal errada** é o conserto de maior peso, e não está na nossa tabela de pontos.
- **Tirar o "antes" (ligações, rotas, cliques) antes de mexer** e mostrar de novo em 30 dias. É o gancho pro site e pro plano mensal.
- **Pedido de avaliação com QR** pode virar extra do serviço. Nunca com desconto ou brinde: é proibido.

## Boas, mas ficam pra quando precisar
| Skill | Quando buscar |
|---|---|
| `leonxlnx/earshot` → `real-sound` | **Próxima a testar.** Trilha de vídeo com gravação real, checagem de licença e medição do som. Precisa instalar pacote Python e usa vários agentes |
| `mengto/skills` (310 skills) | Pegar uma por vez: `build-lens-raindrops` (chuva na lente), `build-point-cloud-scan`, `sculpt-wax-seals`, `control-camera-lenses`, `build-readable-3d-books` (cardápio que folheia) |
| `rafaelquintanilha/skills` → `better-portuguese` | Texto em português sem cara de tradução. Muito boa, mas **sem licença**: não pode ir pro nosso repo público |
| `goul4rt/lgpd-skills` | Site que guarda dado de cliente. Olhar antes de ligar o cartão fidelidade da Péçaí |
| `boringmarketer` → `first-screen-check` | Checar a primeira tela do site de um lead no celular |
| `vidmoat/skills` | Regras de corte, ritmo e legenda (CC BY, já citada no `19`) |
| `el4cteo/blender-skills` | Feita pro Blender 5.2; o nosso é 4.5. **Em 29/12 entraram 3, ajustadas (ver `26`)** |
| `netlify/context-and-tools` | Se um site precisar de formulário ou função no Netlify |

## O que não serve
- **WhatsApp automático** (`gokapso`, `whatsapp-automation` e parecidas): pagas ou de disparo. Contra a nossa regra.
- **Raspadores de Instagram/TikTok** (`apidojo`, `fetcher`): risco pra conta, e já temos HasData e a API da Meta.
- **Prospecção por e-mail frio:** feita pros EUA. O bom dela já está na `google-em-dia`.
- **`agricidaniel/claude-seo`:** 38 skills com ganchos e serviços externos. Grande demais pro nosso uso.
- **`squirrelscan`:** depende do programa ou serviço deles. O Lighthouse já cobre.
- **`awwwards-skills`:** depende de um MCP que raspa o Awwwards.
- **`ecliptic-ai` (corte na batida):** precisa do programa Cadence. Já fazemos com ffmpeg.
- **Vercel, React, Next, Tailwind, Shopify, apps nativos:** não é o nosso jeito de fazer site.
- **Geração de imagem/vídeo por API:** quase todas pedem chave paga. Já temos Buzzy, Tripo e Flow.
- **`buruviqis88/agent-skills-kit`:** dezenas de skills com o mesmo número de instalações. Desconfiar.

## Segurança
Nenhuma instrução escondida confirmada: os alertas da varredura eram testes ou avisos de proteção. Isso não é auditoria completa dos repositórios que não entraram. Antes de instalar outra, ler inteira.

## Pra decidir
1. Testar a `real-sound` no próximo vídeo?
2. Incluir "categoria principal" e "site apontando pro Instagram" nos pontos do Radar? (é com o Gu, que cuida do Radar)
3. Mudar o 1º contato pra depender menos de WhatsApp frio (visita, indicação, Instagram, tráfego)?
