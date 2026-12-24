"""Baixa do Poly Haven (CC0): modelos glTF 1k em ph/, texturas em tex/, HDRIs em tex/."""
import json,os,sys,subprocess
from concurrent.futures import ThreadPoolExecutor as T
def get(u,o):
    if os.path.exists(o) and os.path.getsize(o):return
    os.makedirs(os.path.dirname(o),exist_ok=True);subprocess.run(['curl','-sfL','--retry','4','-m','120',u,'-o',o],check=True)
def api(a):return json.loads(subprocess.run(['curl','-sf','--retry','4','https://api.polyhaven.com/files/'+a],capture_output=True,check=True).stdout)
M='street_lamp_01 street_lamp_02 potted_plant_02 potted_plant_04 potted_plant_01 planter_box_01 standing_chalkboard_01 bar_chair_round_01 wooden_display_shelves_01 steel_frame_shelves_01 wicker_basket_01 food_apple_01 croissant wooden_crate_01 ceramic_vase_01 brass_pot_01 BarberShopChair_01 ornate_mirror_01 flower_gazania periwinkle_plant hanging_industrial_lamp exterior_aircon_unit metal_trash_can round_wooden_table_01 painted_wooden_chair_01 root_cluster_01 root_cluster_02 fire_hydrant trashbag utility_box_01 rock_07 rock_09 hamburger_buns'.split()
X={k:'2k' for k in 'asphalt_02 brick_wall_10 painted_plaster_wall metal_plate walnut_veneer concrete_pavers_02 rock_face_03 excavated_soil_wall patterned_brick_wall_02 concrete_wall_008'.split()}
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
print('\n'.join(T(8).map(s,[(mod,a) for a in M]+[(tex,a) for a in X]+[(hdr,a) for a in('kloofendal_48d_partly_cloudy_puresky','belfast_sunset_puresky','cobblestone_street_night','qwantani_sunrise_puresky')])))
