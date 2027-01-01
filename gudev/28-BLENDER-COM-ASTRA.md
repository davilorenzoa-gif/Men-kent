# 28 · Blender com o Astra (01/01/2027)

O Astra (GPT-6.3, no Codex do ChatGPT) usando o Blender por dois caminhos. **Comece pela nuvem:** depois de ligada, funciona até pelo celular e não depende do PC.

| | Nuvem (recomendado) | No computador |
|---|---|---|
| Como | o Astra escreve o script e roda o Blender sem tela | o Astra mexe no Blender aberto, ao vivo, por MCP |
| Bom pra | renders, animação, GLB pra site | ver acontecer e ajustar na mão |
| Precisa | criar o ambiente 1 vez, no site ou app de computador | PC ligado, Blender e app do ChatGPT abertos |

## Nuvem: ligar uma vez
Criar ambiente não aparece na documentação do celular: fazer pelo navegador do computador ou pelo app de computador.
1. ChatGPT → Codex → nova tarefa → **Work in > Cloud → Select environment → Create environment**.
2. Escolher só o repo `Men-kent` (nunca o `Pecai-gestao`) → **Get started**.
3. Colar na conversa:
   > Rode `bash gudev/ferramentas/blender-codex/instalar.sh` e depois `blender -b --factory-startup --python-exit-code 1 -P gudev/ferramentas/blender-codex/teste.py -- /tmp/prova`. Guarde a instalação como Install script deste ambiente. Abra /tmp/prova/teste.png e me mostre: tem que ser uma barra laranja num chão escuro. Se a rede bloquear, libere download.blender.org e me diga o erro exato.
4. Apareceu a barra laranja e "BLENDER OK": **Save → Publish**, com o nome `GuDev Blender`.
5. Daí em diante, no celular: Codex → ambiente `GuDev Blender` → pedir.

**Pedido pronto:**
> BLENDER: [o que criar]. Formato [9:16 ou 16:9], [imagem, X segundos ou GLB pra site]. Referência: [foto anexada]. Siga o modo Blender do AGENTS.md e me mostre a prévia antes do render final.

## Computador: ao vivo pelo MCP
Usa o [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) (antigo `blender-mcp`, GPL-3.0, de terceiro, não é da Blender). No Windows, com o Blender e o app do ChatGPT instalados, no PowerShell:
```powershell
winget install --id=astral-sh.uv -e
```
Fechar, abrir outro PowerShell e rodar:
```powershell
$env:DISABLE_TELEMETRY="true"
uvx mcp-for-blender setup
```
Marcar **Codex**. Depois fechar o app do ChatGPT de verdade (também na bandeja) e abrir de novo. No Blender, tecla **N** → aba **MCP for Blender** → conferir se o servidor está ligado. Pedido de teste: "Use o MCP do Blender e me diga o que tem na cena, sem mudar nada".
- No Mac: `brew install uv`, depois `DISABLE_TELEMETRY=true uvx mcp-for-blender setup`.
- Pra desligar de vez a estatística de uso, pôr em `~/.codex/config.toml`: `[mcp_servers.blender.env]` e, na linha de baixo, `DISABLE_TELEMETRY = "true"`.
- **Cuidado:** ele roda qualquer código Python no PC. Salvar o arquivo antes e não aprovar o que não entender. As gerações "Premium" do addon são pagas: não usar.
- Um programa por vez ligado ao Blender (Astra ou Claude Desktop).

## Testado
- ✅ 01/01/2027, na nuvem do Claude (Ubuntu 24.04, a mesma base da imagem de referência pública do Codex): instalação do zero em 36 s com soma conferida, e o teste modelou, renderizou (12 s no processador), salvou `.blend` e exportou `.glb`.
- ❌ Ainda não: dentro do Codex do Davi, e o MCP com o Blender aberto no PC.
- Mesma versão nos dois (4.5.17): o `.blend` do Astra abre no Claude e vice-versa.

Fontes: [ambientes do Codex](https://learn.chatgpt.com/docs/environments/cloud-environments), [MCP no Codex](https://learn.chatgpt.com/docs/extend/mcp).
