#!/usr/bin/env bash
# Baixa do Originkit os 2 efeitos usados no Lacre e recorta a parte reaproveitada.
# Gasta 2 da cota diária (10/dia). Precisa da chave salva no ambiente (segredo de rede de mcp.originkit.dev).
# O código original NÃO sobe pro repositório (é público): fica no .gitignore.
set -e
cd "$(dirname "$0")/.."
T=$(mktemp -d)
for c in wax-seal liquid-burn-reveal; do
  curl -sf "https://mcp.originkit.dev/v1/components/$c?styling=css" -o "$T/$c.json"
  python3 -c "import json,sys;d=json.load(open(sys.argv[1]));open(sys.argv[2],'w').write(d['files'][0]['content'])" "$T/$c.json" "$T/$c.jsx"
done
sed -n 38,887p "$T/wax-seal.jsx" > src/cera-base.ts
sed -n 9,268p "$T/liquid-burn-reveal.jsx" > src/brasa-base.ts
python3 ferramentas/ajustar_base.py
echo "ok: src/cera-base.ts e src/brasa-base.ts"
