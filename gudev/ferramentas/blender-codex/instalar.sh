#!/bin/bash
# Blender 4.5 LTS sem tela para o Codex na nuvem (mesma versão do Claude, os .blend servem nos dois).
# Uso: bash gudev/ferramentas/blender-codex/instalar.sh     DESTINO=/outra/pasta muda o local.
set -euo pipefail
V=4.5.17
DESTINO="${DESTINO:-/opt/blender}"
SUDO=""; [ "$(id -u)" = 0 ] || SUDO="sudo"
URL="https://download.blender.org/release/Blender${V%.*}"
ARQ="blender-$V-linux-x64.tar.xz"

[ "$(uname -m)" = x86_64 ] || { echo "ERRO: o Blender oficial pra Linux é só x86_64"; exit 1; }

if ! "$DESTINO/blender" -b --version >/dev/null 2>&1; then
  $SUDO apt-get update -qq
  $SUDO apt-get install -y -qq --no-install-recommends curl ca-certificates xz-utils \
    libx11-6 libxrender1 libxfixes3 libxi6 libxkbcommon0 libsm6 libice6 libgl1 libegl1 >/dev/null
fi
if [ ! -x "$DESTINO/blender" ]; then
  T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
  curl -fsSL --retry 3 -o "$T/$ARQ" "$URL/$ARQ"
  curl -fsSL --retry 3 -o "$T/soma" "$URL/blender-$V.sha256"
  (cd "$T" && grep " $ARQ\$" soma | sha256sum -c -)
  $SUDO mkdir -p "$DESTINO"
  $SUDO tar xf "$T/$ARQ" -C "$DESTINO" --strip-components=1
fi
[ "$DESTINO" != /opt/blender ] || $SUDO ln -sf "$DESTINO/blender" /usr/local/bin/blender
"$DESTINO/blender" -b --version | head -1
