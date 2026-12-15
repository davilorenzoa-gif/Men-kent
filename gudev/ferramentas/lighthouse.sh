#!/usr/bin/env bash
# Lighthouse (Google, Apache 2.0) num site local da GuDev, com o Chromium que já vem na nuvem.
# Uso: gudev/ferramentas/lighthouse.sh sites/<nome> [celular|computador]
# Mostra as 4 notas (performance, acessibilidade, boas práticas, SEO) + LCP, CLS e TBT,
# e salva o relatório completo em HTML em /tmp/lighthouse-<nome>.html.
# Testado em 15/12/2026 (lighthouse 12) na King Lanches: 81 / 96 / 100 / 100.
set -euo pipefail
PASTA="${1:?uso: lighthouse.sh sites/<nome> [celular|computador]}"
MODO="${2:-celular}"
NOME="$(basename "$PASTA")"
PORTA=8799
if [ -z "${CHROME_PATH:-}" ]; then
  for c in /opt/pw-browsers/chromium-*/chrome-linux*/chrome /opt/pw-browsers/chromium; do
    if [ -x "$c" ]; then export CHROME_PATH="$c"; break; fi
  done
fi
python3 -m http.server "$PORTA" --directory "$PASTA" >/dev/null 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null || true' EXIT
sleep 1
EXTRA=()
[ "$MODO" = "computador" ] && EXTRA=(--preset=desktop)
SAIDA="/tmp/lighthouse-$NOME"
npx -y lighthouse@12 "http://localhost:$PORTA/" --quiet "${EXTRA[@]}" \
  --chrome-flags="--headless=new --no-sandbox" \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=json --output=html --output-path="$SAIDA" >/dev/null 2>&1
python3 - "$SAIDA.report.json" <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
nomes = {"performance": "Performance", "accessibility": "Acessibilidade", "best-practices": "Boas práticas", "seo": "SEO"}
for k, v in d["categories"].items():
    print(f"{nomes.get(k, k)}: {round((v['score'] or 0) * 100)}")
a = d["audits"]
for k in ("largest-contentful-paint", "cumulative-layout-shift", "total-blocking-time"):
    print(f"{a[k]['title']}: {a[k].get('displayValue', '-')}")
falhas = [a[i]["title"] for c in d["categories"].values() for r in c["auditRefs"]
          for i in [r["id"]] if r.get("weight", 0) > 0 and a[i].get("score") is not None and a[i]["score"] < 0.9]
if falhas:
    print("\nO que mais pesa (nota < 90):")
    for t in falhas[:12]:
        print(" -", t)
PY
echo "Relatório completo: $SAIDA.report.html"
