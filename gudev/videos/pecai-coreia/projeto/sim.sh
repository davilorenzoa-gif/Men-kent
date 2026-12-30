# chocolate com física (Mantaflow do Blender): coroa ~3 min, fita ~1,5 min. Depois: alisar e copiar para onde o clipe.py lê
K='{"n":44,"var":0.34,"alt":0.10,"r0":0.395,"r1":0.465,"frente":0.32,"jatos":26,"vr":1.65,"onda":0.13}' TS='[[1,0.8],[4,0.8],[7,0.15],[48,0.11]]' blender -b -P sim_coroa.py -- 120 49 $PWD/simB 4.7
K='{"alt":0.10,"esp":0.040,"vz":1.3,"vr":0.9,"vt":1.5,"jatos":30}' SEM=21 blender -b -P sim_fita.py -- 136 24 $PWD/simF 1
mkdir -p coroa_sim; for i in $(seq 1 49); do python3 alisa.py simB/m/$(printf %03d $i).npz coroa_sim/$(printf %03d $((i-1))).npz 8; done
python3 alisa.py simF/m/009.npz fita.npz 14 # quadro 9: a fita já dobrou e ainda está aberta
# prévia rápida: blender -b -P sim_ver.py -- v.png 440 simB:8 simB:22 simB:48
