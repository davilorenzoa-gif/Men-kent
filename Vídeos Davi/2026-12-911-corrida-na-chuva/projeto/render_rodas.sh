#!/bin/bash
# render_rodas.sh "cena ini fim passo" ...   refaz só a região das rodas em cada quadro (rd/). Retoma de onde parou. Duas filas: passo 2 começando em 0 e em 1
cd /tmp/claude-0/s/231556041640/scratchpad; mkdir -p rd; export RODAS=1 AM=${AM:-20}
for c in "$@"; do set -- $c; blender -b m/carro2.blend -t 2 -P p3/corrida_real.py -- $PWD/rd/$1 $1 $2 $3 $4 540 2>&1 | grep -E "Error|line [0-9]"; echo cena $1 $(ls rd/$1/*.png 2>/dev/null | wc -l); done
