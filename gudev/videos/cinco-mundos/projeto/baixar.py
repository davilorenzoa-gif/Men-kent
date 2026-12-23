"""Baixa do Poly Haven (CC0): modelos glTF 1k em ph/, texturas em tex/, HDRIs em tex/."""
import json,os,sys,subprocess
from concurrent.futures import ThreadPoolExecutor as T
def get(u,o):
    if os.path.exists(o) and os.path.getsize(o):return
    os.makedirs(os.path.dirname(o),exist_ok=True);subprocess.run(['curl','-sfL','--retry','4','-m','120',u,'-o',o],check=True)
def api(a):return json.loads(subprocess.run(['curl','-sf','--retry','4','https://api.polyhaven.com/files/'+a],capture_output=True,check=True).stdout)
M='hamburger_buns modular_urban_apartments_facade street_lamp_01 street_lamp_02 rollershutter_door rollershutter_window_01 modular_electricity_poles trashbag fire_hydrant covered_car standing_chalkboard_01 marble_bust_01 horse_statue_01 gothic_statue hanging_industrial_lamp bar_chair_round_01 metal_stool_01 wooden_table_02 exterior_aircon_unit security_camera_01 brass_pan_01 wooden_cutting_board round_wooden_table_01 lantern_chandelier_01 planter_box_01 metal_trash_can industrial_wall_lamp plastic_crate_01 utility_box_01 potted_plant_02'.split()
X={'asphalt_02':'2k','marble_01':'2k','concrete_wall_008':'2k','brick_wall_10':'2k','painted_plaster_wall':'2k','metal_plate':'2k','walnut_veneer':'2k','red_brick_03':'2k','wood_table_001':'2k','rusty_metal_02':'1k'}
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
print('\n'.join(T(8).map(s,[(mod,a) for a in M]+[(tex,a) for a in X]+[(hdr,a) for a in('cobblestone_street_night','modern_evening_street','warm_restaurant_night','photo_studio_01','solitude_night')])))
