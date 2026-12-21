#!/usr/bin/env bash
# Verificador de consistência da Taste Skill 2.5.0 (design-taste-frontend, MIT) com o Chromium do ambiente.
# Acha defeito de acabamento: texto cortado, sobreposição, vazamento, seção vazia, contraste de botão,
# revelação que some, ação principal fora da dobra. Muitos FAIL são efeito de propósito (palavra gigante
# cortada, burger que vaza do card): cada FAIL é lido e julgado, nunca seguido no automático.
# Uso: gudev/ferramentas/taste_consistencia.sh sites/<nome>/index.html "<o que vende>" "<ação principal>" [larguras]
# Ex.: gudev/ferramentas/taste_consistencia.sh sites/king-lanches/index.html hamburgueria "Fazer meu pedido"
# Site pesado leva ~2-3 min. Relatório e recortes em /tmp/taste-consistencia/<nome>/.
set -euo pipefail
RAIZ="$(cd "$(dirname "$0")/../.." && pwd)"
PAGINA="$(realpath "${1:?diga a página}")"; CATEGORIA="${2:-comércio local}"; ACAO="${3:-WhatsApp}"; LARG="${4:-1440,390}"
NOME="$(basename "$(dirname "$PAGINA")")"; SAIDA="/tmp/taste-consistencia/$NOME"; mkdir -p "$SAIDA"
CH="$(mktemp)"; trap 'rm -f "$CH"' EXIT
printf '#!/bin/sh\nexec %s --no-sandbox "$@"\n' "${CHROME_BIN:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome}" > "$CH"; chmod +x "$CH"
cd "$SAIDA"
CHROME_PATH="$CH" timeout 600 node "$RAIZ/.claude/skills/design-taste-frontend/scripts/consistency.mjs" "$PAGINA" \
  --quick --widths "$LARG" --profile "$SAIDA/perfil" --page place --category "$CATEGORIA" --primary "$ACAO" 2>&1 \
  > "$SAIDA/saida.txt" || true
grep -E "FAIL|WARN|total|screens" "$SAIDA/saida.txt" | head -80 || true
# o verificador grava a pasta .taste-skill ao lado da página: leva pra fora do repo
if [ -d "$(dirname "$PAGINA")/.taste-skill" ]; then rm -rf "$SAIDA/taste-skill"; mv "$(dirname "$PAGINA")/.taste-skill" "$SAIDA/taste-skill"; fi
echo "Completo: $SAIDA/saida.txt  ·  recortes: $SAIDA/taste-skill/consistency"
