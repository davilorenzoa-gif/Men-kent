"""baixa.py PASTA   baixa os cenários (Poly Haven, CC0) da lista.json e confere cada arquivo"""
import json, sys, os, hashlib, urllib.request
from concurrent.futures import ThreadPoolExecutor
P = sys.argv[1]; L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lista.json')))
def um(x):
    f = os.path.join(P, x['arq']); os.makedirs(os.path.dirname(f), exist_ok=True)
    for _ in range(4):
        if os.path.exists(f) and hashlib.md5(open(f, 'rb').read()).hexdigest() == x['md5']: return
        try: open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(x['url'], headers={'User-Agent': 'Mozilla/5.0'}), timeout=300).read())
        except Exception as e: print('de novo', x['arq'], e, flush=True)
    sys.exit('nao baixou certo: '+x['arq'])
with ThreadPoolExecutor(6) as p: list(p.map(um, L))
print('cenarios ok:', len(L), 'arquivos')
