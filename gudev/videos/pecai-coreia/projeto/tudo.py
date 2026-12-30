# render completo em 3 processos: python3 tudo.py LARGURA AMOSTRAS PASTA (pares primeiro, depois ímpares; pula o que já existe)
import subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
W,S,P=sys.argv[1:4]; PL=dict(A=(0,167),B=(168,215),C1=(216,239),C2=(240,263),C3=(264,287),C4=(288,311),D1=(312,359),D2=(360,407),E=(408,478))
L=[(k,x,min(x+23,b)) for d in(0,1) for k,(a,b) in PL.items() for x in range(a+d,b+1,24)]
def faz(j):
    k,a,b=j
    if all(os.path.exists(f'{P}/{f:04d}.png') for f in range(a,b+1,2)): return
    with open(f'logs/{k}_{a}.log','w') as l: subprocess.run(['blender','-b','-P','clipe.py','--',k,str(a),str(b),'2',S,W,P],stdout=l,stderr=l)
with ThreadPoolExecutor(3) as ex: list(ex.map(faz,L))
print('fim',len(os.listdir(P)))
