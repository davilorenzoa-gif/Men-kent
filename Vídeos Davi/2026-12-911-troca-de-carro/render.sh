# retoma: só faz o que falta
for i in 0 1 2 3; do L=$(for c in $(seq 0 1199); do [ $(( (c/6) % 4 )) = $i ] && [ ! -s fim2/$(printf %05d $c).png ] && echo $c; done|tr '\n' ' '); [ -n "$L" ] && LISTA="$L" SAIDA=fim2 OMP_NUM_THREADS=1 OPENCV_LOG_LEVEL=ERROR python3 n/edit.py & done; wait; ls fim2|wc -l
