import subprocess,sys,re
s=open('cenas.py').read();C=eval(re.search(r"CORTES=(dict\(.*?\))\ndef",s,re.S).group(1))
for k,(a,b) in C.items():print(k,','.join(f'{a+.04+(b-a-.09)*u:.3f}' for u in (0,.25,.5,.75,1)))
