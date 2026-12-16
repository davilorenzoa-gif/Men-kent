K="${1:?pasta de trabalho}"; cd "$K"; F="$(dirname "$0")/../../gudev/ferramentas/nitidez_ia.py"
for d in $(ls up/in | sort -n); do
  for p in 0 1; do PARTE=$p/2 THREADS=2 python3 "$F" quadros models/esrgan.onnx up/in/$d up/out_tmp/$d 1080 >/dev/null & done; wait
  mv up/out_tmp/$d up/out/$d 2>/dev/null || { mkdir -p up/out; mv up/out_tmp/$d up/out/$d; }
  echo feito $d
done
