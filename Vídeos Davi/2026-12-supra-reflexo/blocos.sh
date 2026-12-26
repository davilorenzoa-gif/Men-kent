# blocos.sh pasta sub inicio fim : renderiza o que falta em blocos de 24 quadros, 4 por vez
for f in $(seq $3 $4); do p=$(printf "$1/%05d.png" $f); [ -s $p ] || echo $f; done | xargs -r -P${P:-4} -n${LOTE:-24} sh -c 'LISTA="$*" SAIDA='$1' SUB='$2' python3 edit3.py 0 0 1 2>&1 | grep -i error' _
ls $1 | wc -l
