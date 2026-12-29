#!/bin/bash
# finaliza_rodas.sh   espera as rodas novas (rd/), cola em cima do render antigo (gf/), e refaz chiado, estabilização, nitidez e cor. Saída: t4/
cd /tmp/claude-0/s/231556041640/scratchpad; q() { ls rd/$1/*.png rd/$1/*.nada 2>/dev/null | wc -l; }
until [ $(q 1) = 81 ] && [ $(q 2) = 93 ] && [ $(q 3) = 76 ] && [ $(q 4) = 76 ] && [ $(q 5) = 52 ] && [ $(q 6) = 60 ]; do sleep 5; done; sleep 20
python3 p3/junta_rodas.py gf rd hf; python3 p3/firma.py hf ht; python3 p3/estabiliza.py ht hs
for c in 1 2 3 4 5 6; do python3 /home/user/Men-kent/gudev/ferramentas/nitidez_ia.py quadros n/esr.onnx hs/$c hu/$c 1080 >/dev/null || echo erro $c; echo cena $c $(ls hu/$c | wc -l); done
mkdir -p t4; NEV=$PWD/mq NIT=hu python3 p3/cor3d.py hs t4; ls t4 | wc -l
