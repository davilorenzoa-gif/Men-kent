# tudo.sh DESLOC PASSO AMOSTRAS LARGURA PASTA
for r in "A 0 167" "B 168 215" "C1 216 239" "C2 240 263" "C3 264 287" "C4 288 311" "D1 312 359" "D2 360 407" "E 408 478"; do set -- $1 $2 $3 $4 $5 $r; blender -b -P clipe.py -- $6 $(( $7+$1 )) $8 $2 $3 $4 $5; done
