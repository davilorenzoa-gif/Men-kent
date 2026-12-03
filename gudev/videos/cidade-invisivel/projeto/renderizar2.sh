#!/usr/bin/env bash
# Director's Cut 2.0: renderiza todos os quadros em 4 processos (60 q/s; o juntar.sh mistura de 2 em 2).
cd "$(dirname "$0")"; N=$(python3 -c "print(round(51.6*60))"); P=4; S=$(( (N+P-1)/P ))
export FILM=film2.html OUT=${OUT:-fr2_1080x1920}
for k in $(seq 0 $((P-1))); do node render.js seq $((k*S)) $(( (k+1)*S < N ? (k+1)*S : N )) 60 > render2_$k.log 2>&1 & done; wait
