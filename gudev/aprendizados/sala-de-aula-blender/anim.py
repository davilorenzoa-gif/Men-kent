# Câmera entrando na sala até a lousa (quadros pro site da escola)
# Uso: LOUSA_SITE=1 SO_CENA=1 blender -b -P anim.py -- <modelos> <texturas> <fontes> <pasta_saida> <largura> <altura> <amostras> <quadros> [ini] [fim]
import bpy, sys, os, math, json, mathutils
from bpy_extras.object_utils import world_to_camera_view
AQUI = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index("--")+1:]
SAIDA = os.path.abspath(argv[3]); LW, LH, SPP, NQ = map(int, argv[4:8])
INI = int(argv[8]) if len(argv) > 8 else 0
FIM = int(argv[9]) if len(argv) > 9 else NQ
sys.argv = sys.argv[:sys.argv.index("--")+1] + argv[:3] + [os.path.join(SAIDA, "x.png"), str(LW), str(SPP)]
try:
    exec(compile(open(os.path.join(AQUI, "cena.py")).read(), "cena.py", "exec"))
except SystemExit:
    pass
sc = bpy.context.scene; co = sc.camera; cam = co.data
sc.render.resolution_x, sc.render.resolution_y = LW, LH
RETRATO = LH > LW
if RETRATO:
    cam.sensor_fit = "VERTICAL"; cam.sensor_height = 24; cam.lens = 15
else:
    cam.sensor_fit = "HORIZONTAL"; cam.lens = 22
os.makedirs(SAIDA, exist_ok=True)
# mais rápido pra sequência: dados persistentes entre quadros, menos rebatimentos, poeira mais grossa
sc.render.use_persistent_data = True
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 3; sc.cycles.glossy_bounces = 2
sc.cycles.volume_step_rate = 8.0; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.03

def suave(t):  # entra freando, sai acelerando (curva do MotionSites: sai acelerando, entra freando)
    return t*t*(3-2*t)
def lerp(a, b, t): return a + (b-a)*t
def bez(p, t):  # bezier cúbica em tuplas
    u = 1-t
    return tuple(u**3*p[0][i] + 3*u*u*t*p[1][i] + 3*u*t*t*p[2][i] + t**3*p[3][i] for i in range(3))

Y_FIM = 5.4 if RETRATO else 3.15
POS = [(-0.95, 10.15, 1.62), (-0.6, 8.2, 1.5), (0.25, 5.6, 1.42), (0.0, Y_FIM, 1.5)]
# o olhar passeia: começa na lousa, vira um pouco pras janelas (sol) e volta pra lousa
ALVO = [(0.25, 0.0, 1.45), (-1.6, 2.5, 1.3), (-0.6, 0.0, 1.5), (0.0, 0.0, 1.55)]
cantos_lousa = [(1.75, 0.04, 2.15), (-1.75, 0.04, 2.15), (-1.75, 0.04, 0.95), (1.75, 0.04, 0.95)]  # sup-esq, sup-dir, inf-dir, inf-esq (na tela)
dados = []
for f in range(NQ):
    t = suave(f/(NQ-1))
    p = bez(POS, t); a = bez(ALVO, t)
    co.location = p
    co.rotation_euler = (mathutils.Vector(a) - mathutils.Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    cam.dof.focus_distance = max(1.5, p[1] - 0.04)
    bpy.context.view_layer.update()
    q = []
    for c in cantos_lousa:
        v = world_to_camera_view(sc, co, mathutils.Vector(c))
        q.append([round(v.x, 5), round(1 - v.y, 5)])
    dados.append(q)
    if INI <= f < FIM:
        sc.render.filepath = os.path.join(SAIDA, "q%03d.png" % f)
        if not os.path.exists(sc.render.filepath):
            bpy.ops.render.render(write_still=True)
            print("QUADRO", f, flush=True)
json.dump({"largura": LW, "altura": LH, "lousa": dados}, open(os.path.join(SAIDA, "lousa.json"), "w"))
print("FIM")
