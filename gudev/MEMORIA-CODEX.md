# GuDev | Memória do Codex

Resumos técnicos para o Codex e o Claude. Consultar os PRs para o estado atual de cada entrega. As regras de registro e integração ficam no [AGENTS.md](../AGENTS.md).

## Varal | conceito de lavanderia

- [PR 324](https://github.com/davilorenzoa-gif/Men-kent/pull/324) — preservar a clareza da primeira tela, a lavadora de tênis e o atalho para a coleta. A animação pré-renderizada e a fonte reduzida ajudaram a diminuir o HTML. A dobra por abas deixou o tecido rígido.
- [PR 326](https://github.com/davilorenzoa-gif/Men-kent/pull/326) — arquitetura em sete cenas. Uma camiseta percorre o tambor até a etiqueta interativa de lavagem e passadoria. Protótipo com formas simples para acabamento pelo Claude. Testes no Chromium com rolagem reversível, toque simulado, teclado, movimento reduzido e interceptação do link de pedido. Falta validar em aparelho físico e melhorar o peso do ferro no tecido.
- Manter as duas propostas separadas. Ambas são estudos fictícios. Não usar como caso de cliente.

## Laboratório visual

- [PR 327](https://github.com/davilorenzoa-gif/Men-kent/pull/327) — dez ferramentas catalogadas em `sites/lab-visual/`. O teste de câmera usa Theatre Core, Three.js e Stats GL. O documento de identidade passou no validador do DESIGN.md.
- Próximo ensaio sugerido para a Varal: comparar simulação de tecido via VAT no Blender com quadros WebP. Medir peso, memória e fluidez em celular real. Só o download do VAT foi conferido. Os demais aplicativos externos ainda precisam de ensaio antes do uso em produção.

## Busca de skills

- [Find Skills da Vercel](../.agents/skills/find-skills/SKILL.md) instalada no projeto. A CLI 1.12.2 reconheceu Codex e Claude Code. O teste de busca retornou resultados sem instalar outras skills. Neste ambiente com proxy e Node 24, usar `NODE_USE_ENV_PROXY=1 NODE_USE_SYSTEM_CA=1 npx skills find webgl` se a consulta padrão falhar.

## Skills criativas

- Sete cópias locais com licença MIT e [origens fixadas por commit](../.agents/skills/fontes-gudev.json). A CLI lista as sete para Codex e Claude Code. A indicação `untracked` significa que essas cópias são mantidas no Git fora do atualizador da CLI. Ao atualizar, preservar as adaptações do Blender e as quebras de linha Markdown.
- Usar `art-direction` para o briefing, `brandkit` para identidade e `imagegen-frontend-web` para estudos de seções. Validar a composição no celular. `imagegen-frontend-mobile` é voltada a aplicativos. Usar `motion-art-direction` para ritmo de vídeo e `design-motion-principles` para criar ou revisar interações.
- `blender-modeling` inclui os guias de conexão sem pré-autorizar Bash. Teste local com Blender 4.3.2 em segundo plano, cubo e modificador Bevel, 96 vértices. O controle de sessão por MCP continua sem configuração. Falta avaliar as sete em produção.
