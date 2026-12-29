#!/bin/bash
# finaliza.sh   espera o render, junta as cenas, estabiliza a pista, passa a nitidez por IA e a cor. Saída: t3n/
cd /tmp/claude-0/s/231556041640/scratchpad; until [ $(ls gn/3 | wc -l) = 76 ] && [ $(ls gn/5 2>/dev/null | wc -l) = 52 ] && ! pgrep -f p3/corrida_real.py >/dev/null; do sleep 5; done
mkdir -p gf; for c in 1 2 4 6; do ln -sfn $PWD/gr/$c gf/$c; done; for c in 3 5; do ln -sfn $PWD/gn/$c gf/$c; done
python3 p3/estabiliza.py gf gs
for c in 1 2 3 4 5 6; do python3 /home/user/Men-kent/gudev/ferramentas/nitidez_ia.py quadros n/esr.onnx gs/$c gu/$c 1080 >/dev/null || echo erro $c; echo cena $c $(ls gu/$c | wc -l); done
mkdir -p t3n; NIT=gu python3 p3/cor3d.py gs t3n; ls t3n | wc -l
