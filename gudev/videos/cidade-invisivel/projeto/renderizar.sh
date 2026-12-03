#!/usr/bin/env bash
# Renderiza todos os quadros em 4 processos. W/H/LB por variável (padrão vertical 1080x1920).
cd "$(dirname "$0")"; N=$(python3 -c "print(round(41.4*60))"); P=4; S=$(( (N+P-1)/P ))
for k in $(seq 0 $((P-1))); do node render.js seq $((k*S)) $(( (k+1)*S < N ? (k+1)*S : N )) 60 > render_$k.log 2>&1 & done; wait
