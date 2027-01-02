# 23 · O que serve e o que não serve (24/12/2026)

Pedido do Davi: navegar, achar ferramenta nova, **testar na prática** em site e em vídeo e dizer o que faz a GuDev evoluir. Só leva "testado" o que rodou aqui. O resto está marcado como "só li".

**Os dois testes de verdade:** o site `sites/gas-nobre/` (letreiro de neon que o visitante escreve e baixa em vídeo) e o filme `gudev/videos/acende/` (mesmo motor, quadro a quadro).

## A conclusão em 4 linhas
1. **A maior novidade é o site que entrega um vídeo com o nome do cliente**, gravado no próprio navegador. É gancho de prospecção, não enfeite.
2. **Um motor, dois produtos:** a cena feita pro site vira filme mudando só a câmera. Custo de IA: zero.
3. **O gargalo da GuDev não é efeito.** Já temos 130 mapeados. Falta resposta de lead e case publicado. Ferramenta nova só entra se ajudar nisso.
4. **WebGPU ainda não:** ninguém percebe a diferença, e parte dos celulares fica de fora.

## Serve: usar já
| O quê | Pra quê na GuDev | Situação |
|---|---|---|
| **Mediabunny + WebCodecs** (MPL-2.0) | O visitante monta algo no site (letreiro, bolo, rótulo) e **baixa um MP4 vertical**. | Testado: 6 s em 1080×1920, 180 quadros, com som, no Chrome daqui (exemplo em `gudev/videos/acende/exemplo-nome-do-lead.mp4`). Falta em celular real. |
| **Link com o nome do lead** (`?nome=Bar%20do%20Zé&gas=xe`) | O 1º contato mostra o nome dele aceso. A gente grava o vídeo e manda; vídeo, não link, como já é a regra. | Testado. |
| **Three.js novo com TSL, rodando em WebGL2** | Um código só pro site e pro filme, efeitos mais curtos de escrever. | Testado: site inteiro e 678 quadros de filme. |
| **Luz calculada a partir do desenho borrado** | Neon, tela acesa, vitrine e LED iluminando parede e chão molhado de verdade, sem luz 3D pesada. | Testado. Receita no `05`. |
| **Fontes de traço único EMS** (licença OFL, têm Ç, Ã, É) | Letreiro, bordado, giz, laser, confeitar: qualquer nome vira linha contínua. | Testado. |
| **Trilha feita em código** | Vídeo que pode virar anúncio pago sem medo de direito autoral. | Testado; falta o Davi julgar de ouvido. |
| **MotionSites grátis** (`lantern-glow-store`) | Números de como uma luz acende (o clarão largo chega atrasado). | Lido e aplicado. |

## Serve com ressalva
| O quê | Ressalva |
|---|---|
| **WebGPU** | **Não validado:** aqui a placa simulada cai até numa tela vazia. Só ligado por `?webgpu`. Rever em meados de 2027. |
| **Vídeo no navegador no iPhone** | Som completo pede Safari 26 ou mais novo. O site avisa quando o aparelho não grava. |
| **Voz de IA em português** | Pocket TTS (Kyutai) e Rápido TTS (Apache 2.0) têm licença boa, **mas não rodei**. As vozes de IA já foram reprovadas uma vez ("muito IA"); a voz do Davi segue melhor pro TikTok. |
| **Skills novas de vídeo** (explainer-video, recut, throughline, kinetic-reel-editor, unparalleled-motion-design; MIT) | Só li. HyperFrames, Blender e nosso método já cobrem. Vale abrir a `recut` se o Davi passar a gravar falando. |
| **img-auto-parallax** (MIT) | Só li. Já temos o "Foto que vira lugar". |

## Não serve
| O quê | Por quê |
|---|---|
| Phonon-40M e F5-TTS em português | Licença não comercial. |
| Kitsune-TTS | GPL e voz de anime. |
| Repositórios sem licença (astra-animation, immersive-section-skill) | Sem licença clara não entra em site de cliente. |
| Assinar mais ferramenta agora | Nada testado hoje precisou de assinatura. |
| Mais demos de marca grande (Porsche, Ferrari) | Rende treino, mas não pode virar case nem anúncio. |

## O que eu faria com isso, em ordem
1. **Trocar o vídeo de prospecção por "o nome do lead acende"** em 20 contatos e comparar a taxa de resposta com o vídeo atual. É o único teste daqui que mexe em venda.
2. **Postar o "Acende"** e ver se segura mais que os filmes com música famosa.
3. **Guardar o "baixe o vídeo" como extra de site**, pra doceria, floricultura e ateliê: o cliente do cliente posta e marca a loja. Preço a combinar com o Gu.
4. **Pegar um case com autorização** (Katraka primeiro). Vale mais que qualquer efeito desta lista.

## Referências vistas nesta rodada
- Neon: sygns.com (configurador "em menos de 2 minutos"), neonmuseum.org, godsownjunkyard.co.uk. O padrão do mercado é configurador chapado em 2D; o nosso acende e ilumina a parede.
- Técnica: utsubo.com (o que mudou no Three.js em 2026), github.com/Vanilagy/mediabunny, caniuse.com/webcodecs, getty.edu (glossário do neon, de onde vêm os fatos do site).
- Awwwards e Codrops continuam bloqueados daqui.

**Gasto:** nenhuma cópia do Profitize, nenhum crédito de Tripo ou Buzzy.

## Segunda rodada (24/12/2026)
Serve: `ouvir_video.sh` (transcreve vídeo), model-viewer (3D na mesa pela câmera), Tripo pra comida (verso inventado), Meu prato na mesa giratória. Não serve em site de cliente: `@imgly/background-removal` (licença). Tabela completa em `gudev/aprendizados/pesquisa-profunda-2026-12-24.md`.

## OpenJarvis (02/01/2027): não serve pro trabalho da GuDev, só curiosidade
Link que o Davi mandou: `github.com/open-jarvis/OpenJarvis` (Stanford, Apache 2.0). Lidos a documentação e trechos do código no commit `145b366`; **não instalado nem testado**.
- **O que é:** assistente de IA que roda no próprio PC (Ollama + Qwen3.5), com chat, resumo do dia falado, pesquisa nos arquivos, tarefas agendadas e canais (WhatsApp, Telegram etc.). Não é skill nem MCP.
- **Por que não:** modelo local é pequeno (PC sem placa com 16 GB usa o de 4B), bem abaixo do Claude pra código e design; a nuvem daqui é temporária, então teria que morar num PC ligado.
- **Risco:** o canal de WhatsApp `whatsapp_baileys` é conexão não oficial (QR code): nunca no número comercial. `jarvis ask` aprova sozinho comandos no terminal.
- **Se for testar no PC:** instalar com `--no-analytics`, usar `jarvis chat` (pergunta antes de cada comando), começar sem ligar conta nenhuma.
