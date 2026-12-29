#!/bin/bash
# render_nevoa.sh SAIDA "cena ini fim"…   distância de cada ponto (270 px, ~4 s por quadro). Pula o que já existe.
cd /tmp/claude-0/s/231556041640/scratchpad; o=$1; shift
for x in "$@"; do set -- $x; AM=4 NEVOA=1 blender -b m/carro.blend -t 2 -P p3/corrida_real.py -- $o/$1 $1 $2 $3 1 270 2>&1 | grep -E "^OK|Error"; done
