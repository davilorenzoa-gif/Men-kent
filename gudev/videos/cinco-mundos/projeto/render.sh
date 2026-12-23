#!/bin/bash
# render.sh <pasta> [largura altura amostras] · ~9,5 s por quadro em 4 núcleos; pula quadro pronto, é só religar se cair (P="A1 B2" = só esses planos)
D=${1:?pasta}; W=${2:-720}; H=${3:-1280}; A=${4:-7}; cd "$(dirname "$0")"; mkdir -p $D
for p in ${P:-A1 A2 B1 B2 C1 C2 D1 D2 E1 E2 F1 F2 H1 H2 I1 I2 I3 I4 I5 J}; do blender -b -P cenas.py -- $p $D $W $H $A 2>&1 | grep -E "Error|line [0-9]" >> $D/erros.txt; done
