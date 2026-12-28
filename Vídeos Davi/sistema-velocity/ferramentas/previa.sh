#!/usr/bin/env bash
# Prévia de 5 s feita SÓ com material nosso que já está no repo (3 clipes do Flow do Davi + trilha original da GuDev).
# Serve pra testar o motor em qualquer sessão nova, sem baixar nada. previa.sh [preparar|tudo]
set -euo pipefail; cd "$(dirname "$0")/.."; R="$(git rev-parse --show-toplevel)"; mkdir -p public cache saida
for f in garagem macro saida; do [ -d cache/$f ] || { mkdir -p cache/$f; ffmpeg -v error -i "$R/sites/lustro-estetica/video/$f.mp4" -q:v 2 cache/$f/%05d.jpg; }; done
[ -f public/previa.m4a ] || ffmpeg -v error -y -ss 5.98 -t 5.2 -i "$R/gudev/videos/beyond-digital/gudev-beyond-digital-3-musica.m4a" -c:a aac -b:a 320k public/previa.m4a
python3 ferramentas/musica.py public/previa.m4a public/previa-marcadores.json 0.0 120 >/dev/null
python3 ferramentas/preparar.py configuracoes/previa.json; python3 ferramentas/som.py configuracoes/previa.json
[ "${1:-tudo}" = preparar ] || { node ferramentas/render.mjs previa-quadrado60 saida/previa.mp4 4 12; python3 ferramentas/conferir.py configuracoes/previa.json saida/previa.mp4; }
