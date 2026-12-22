import json,os,sys,urllib.request,concurrent.futures as cf
D=sys.argv[1]
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=90).read()
def save(u,p):
    if os.path.exists(p): return
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(get(u))
def safe(base,rel):
    p=os.path.realpath(os.path.join(base,rel)); assert p.startswith(os.path.realpath(base)); return p
def model(i):
    f=json.loads(get('https://api.polyhaven.com/files/'+i))['gltf']['1k']['gltf']; b=D+'/m/'+i
    save(f['url'],b+'/'+i+'.gltf')
    for r,v in f.get('include',{}).items(): save(v['url'],safe(b,r))
def tex(i):
    f=json.loads(get('https://api.polyhaven.com/files/'+i))
    for k in('Diffuse','nor_gl','Rough'):
        if k in f: save(f[k]['2k']['jpg']['url'],f'{D}/t/{i}/{k}.jpg')
M='plastic_monobloc_chair_01 potted_plant_01 potted_plant_02 potted_plant_04 exterior_aircon_unit plastic_crate_01 plastic_crate_02 cardboard_box_01 rollershutter_door hand_truck measuring_tape_01 spray_paint_bottles screwdriver bananas food_kiwi_01 food_lime_01 food_pomegranate_01 food_apple_01 desk_lamp_arm_01 utility_box_01 street_lamp_01 modular_street_seating pachira_aquatica_01 planter_box_01 calathea_orbifolia_01 trowel_01 security_light water_manhole_cover metal_trash_can hand_plane_no4'.split()
T='plywood asphalt_02 concrete_pavement_02 painted_plaster_wall wood_table_worn painted_brick interior_tiles square_tiles white_plaster_rough_01 concrete_floor_worn_001 long_white_tiles brick_wall_006'.split()
def run(a):
    f,i=a
    try: f(i); return i+' ok'
    except Exception as e: return i+' ERRO '+repr(e)[:90]
with cf.ThreadPoolExecutor(6) as ex:
    for r in ex.map(run,[(model,m) for m in M]+[(tex,t) for t in T]): print(r)
