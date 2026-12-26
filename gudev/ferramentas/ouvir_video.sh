#!/usr/bin/env bash
# Ouve um vídeo e escreve o que foi dito, com o tempo de cada frase. Grátis, sem chave, roda aqui.
# Uso: gudev/ferramentas/ouvir_video.sh <arquivo ou link do TikTok/Instagram> [mais arquivos ou links...]
# Motor: faster-whisper (MIT), modelo "small" (~460 MB, baixa na 1ª vez). ~20 a 35 s por minuto de vídeo.
# Erra nome próprio e gíria: conferir antes de citar. YouTube não baixa daqui (bloqueio de IP).
# Vídeo de terceiro é só pra estudo: não entra no repo.
set -euo pipefail
[ $# -gt 0 ] || { echo "uso: ouvir_video.sh <arquivo ou link> [...]"; exit 1; }
CASA="${XDG_CACHE_HOME:-$HOME/.cache}/gudev-ouvir"; PY="$CASA/venv/bin/python"; mkdir -p "$CASA/baixados"
[ -x "$PY" ] && "$PY" -c "import faster_whisper" 2>/dev/null || { python3 -m venv "$CASA/venv"; "$PY" -m pip -q install --disable-pip-version-check faster-whisper; }
command -v yt-dlp >/dev/null || { [ -x "$CASA/venv/bin/yt-dlp" ] || "$PY" -m pip -q install --disable-pip-version-check yt-dlp; PATH="$CASA/venv/bin:$PATH"; }
ARQ=()
for a in "$@"; do
  if [[ "$a" == http* ]]; then
    f="$CASA/baixados/$(printf %s "$a" | md5sum | cut -c1-12).mp4"
    [ -s "$f" ] || yt-dlp -q --no-warnings -f 'b[height<=540]/b' -o "$f" "$a" || { echo "não baixou: $a" >&2; continue; }
    ARQ+=("$f" "$a")
  else ARQ+=("$a" "$a"); fi
done
[ ${#ARQ[@]} -gt 0 ] || exit 1
"$PY" - "${ARQ[@]}" <<'P'
import subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
for f, nome in zip(sys.argv[1::2], sys.argv[2::2]):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True)
    print(f'\n## {nome}')
    if not r.stdout: print('(sem áudio)', r.stderr.decode()[:120]); continue
    s, i = m.transcribe(np.frombuffer(r.stdout, np.int16).astype('f4') / 32768, vad_filter=True)
    n = 0
    for x in s: n += 1; print(f'[{x.start:5.1f}] {x.text.strip()}', flush=True)
    print(f'({i.language}, {i.duration:.0f} s)' if n else '(ninguém fala)')
P
