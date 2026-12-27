# refz.sh pasta quadros... : refaz só estes, 4 processos
p=$1;shift;printf '%s\n' "$@"|xargs -P4 -n10 sh -c 'LISTA="$*" SAIDA='$p' SUB=1 python3 ed/edit.py 2>&1|grep -i error' _
