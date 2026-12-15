#!/usr/bin/env bash
# Agent Browser (vercel-labs, Apache 2.0) com versão presa e o Chromium que já vem na nuvem.
# Uso: gudev/ferramentas/agent-browser.sh open file:///caminho/index.html ; ... snapshot -i ; ... close
# Testado em 15/12/2026 com a 0.45.1 (abrir, snapshot, clicar, eval, viewport, screenshot).
set -euo pipefail
VERSAO="0.45.1"
if [ -z "${AGENT_BROWSER_EXECUTABLE_PATH:-}" ]; then
  for c in /opt/pw-browsers/chromium-*/chrome-linux*/chrome /opt/pw-browsers/chromium; do
    if [ -x "$c" ]; then export AGENT_BROWSER_EXECUTABLE_PATH="$c"; break; fi
  done
fi
export DO_NOT_TRACK=1
if command -v agent-browser >/dev/null 2>&1 && agent-browser --version 2>/dev/null | grep -q "$VERSAO"; then
  exec agent-browser "$@"
fi
exec npx -y "agent-browser@${VERSAO}" "$@"
