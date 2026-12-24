"""Baixa do Poly Haven (CC0): modelos glTF 1k em ph/, texturas em tex/, HDRIs em tex/."""
import json,os,sys,subprocess
from concurrent.futures import ThreadPoolExecutor as T
def get(u,o):
    if os.path.exists(o) and os.path.getsize(o):return
    os.makedirs(os.path.dirname(o),exist_ok=True);subprocess.run(['curl','-sfL','--retry','4','-m','120',u,'-o',o],check=True)
def api(a):return json.loads(subprocess.run(['curl','-sf','--retry','4','https://api.polyhaven.com/files/'+a],capture_output=True,check=True).stdout)
M='food_kiwi_01 food_lime_01 food_apple_01 food_ginger_01 food_pears_asian_01 lemon croissant ceramic_vase_01 ceramic_vase_02 ceramic_vase_04'.split()
X={}
def mod(a):
    f=api(a)['gltf']['1k']['gltf'];d=f'ph/{a}/';J=[(f['url'],d+a+'.gltf')]+[(v['url'],d+k) for k,v in f['include'].items()]
    for u,o in J:get(u,o)
    return a
def tex(a):
    f=api(a);r=X[a]
    for k,s in(('Diffuse','d'),('Rough','r'),('nor_gl','n')):
        if k in f:get(f[k][r]['jpg']['url'],f'tex/{a}_{s}.jpg')
    return a
def hdr(a):get(api(a)['hdri']['1k']['hdr']['url'],f'tex/{a}.hdr');return a
def s(fa):
    try:return 'ok '+fa[0](fa[1])
    except Exception as e:return f'FALHOU {fa[1]} {e}'
print('\n'.join(T(8).map(s,[(mod,a) for a in M]+[(tex,a) for a in X]+[(hdr,a) for a in('kloofendal_48d_partly_cloudy_puresky','belfast_sunset_puresky','qwantani_sunrise_puresky')])))
