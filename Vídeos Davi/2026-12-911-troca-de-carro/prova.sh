# prova.sh saida.jpg f1 f2 ... : render rápido e folha ref x nosso
o=$1; shift; printf '%s\n' "$@" | xargs -P3 -n4 sh -c 'L=""; for f in "$@"; do L="$L $((f*2))"; done; LISTA="$L" SAIDA=${P:-t} SUB=4 python3 n/edit.py 2>&1|grep -i error' _; python3 n/par.py $o t "$@"
