#!/bin/bash
# finaliza.sh   espera o render, junta as cenas, tira o chiado, estabiliza a pista, passa a nitidez por IA, espera a névoa e faz a cor. Saída: t3n/
cd /tmp/claude-0/s/231556041640/scratchpad; n() { ls $1 2>/dev/null | wc -l; }
until [ $(n gn/3) = 76 ] && [ $(n gn/5) = 52 ]; do sleep 5; done; sleep 40
mkdir -p gf; for c in 1 2 4 6; do ln -sfn $PWD/gr/$c gf/$c; done; for c in 3 5; do ln -sfn $PWD/gn/$c gf/$c; done
python3 p3/firma.py gf gt; python3 p3/estabiliza.py gt gs
for c in 1 2 3 4 5 6; do python3 /home/user/Men-kent/gudev/ferramentas/nitidez_ia.py quadros n/esr.onnx gs/$c gu/$c 1080 >/dev/null || echo erro $c; echo cena $c $(n gu/$c); done
until [ $(n mq/1) = 81 ] && [ $(n mq/2) = 93 ] && [ $(n mq/4) = 76 ] && [ $(n mq/6) = 60 ] && [ $(n mq/5) = 52 ]; do sleep 5; done; sleep 10
mkdir -p t3n; NEV=$PWD/mq NIT=gu python3 p3/cor3d.py gs t3n; n t3n
