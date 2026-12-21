#!/usr/bin/env bash
# Roda os scripts da skill design-taste (DesignTaste, MIT) com o Playwright que já vem no ambiente.
# O script deles faz `import('playwright')` (ESM), que não enxerga o Playwright global: aqui ele é
# copiado pra uma pasta temporária com um atalho pro pacote do ambiente. Nada é instalado.
# Uso:
#   gudev/ferramentas/designtaste_estilo.sh extract-style <url ou index.html> --out <pasta> [--section N | --select css]
#   gudev/ferramentas/designtaste_estilo.sh extract-style --compare a/style.json b/style.json
#   gudev/ferramentas/designtaste_estilo.sh check-dashboard ...   |   redesign ...
set -euo pipefail
RAIZ="$(cd "$(dirname "$0")/../.." && pwd)"
SCRIPT="${1:?diga o script: extract-style, check-dashboard ou redesign}"; shift
ORIG="$RAIZ/.claude/skills/design-taste/scripts/$SCRIPT.mjs"
[ -f "$ORIG" ] || { echo "não achei $ORIG" >&2; exit 1; }
PW="$(node -e "console.log(require('path').dirname(require.resolve('playwright/package.json')))")"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/node_modules"; ln -s "$PW" "$TMP/node_modules/playwright"
ln -s "$(dirname "$PW")/playwright-core" "$TMP/node_modules/playwright-core" 2>/dev/null || true
cp "$RAIZ/.claude/skills/design-taste/scripts/"*.mjs "$TMP/"
# Na nuvem a saída pra internet é só pelo proxy do ambiente. O extract-style abre um "relay" próprio
# que conecta direto (bloqueado aqui) e a página sai em branco. Na cópia temporária (o original da
# skill fica intacto) o Chromium navega pelo proxy do ambiente, como o resto do Playwright daqui.
if [ -n "${HTTPS_PROXY:-}" ]; then
  sed -i 's/^const egress = remote ? await startPublicEgressProxy() : null$/const egress = remote ? { server: process.env.HTTPS_PROXY, close: async () => {} } : null/' "$TMP/extract-style.mjs"
  grep -q "process.env.HTTPS_PROXY, close" "$TMP/extract-style.mjs" || echo "aviso: não consegui ajustar o extract-style pro proxy (versão nova?)" >&2
fi
# Bug da versão 8938908: o style.md sai com as quebras de linha trocadas por "^J" (o texto do terminal é
# reaproveitado no arquivo). Na cópia temporária o arquivo recebe o texto original; o terminal continua filtrado.
sed -i "s/^writeFileSync(join(out, 'style.md'), report)$/writeFileSync(join(out, 'style.md'), summary(style))/" "$TMP/extract-style.mjs"
exec node "$TMP/$SCRIPT.mjs" "$@"
