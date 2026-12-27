for k in "$@"; do TH=1 python3 ed/clipes.py quadros 0 1 $k; TH=1 python3 ed/clipes.py rastro $k; done
