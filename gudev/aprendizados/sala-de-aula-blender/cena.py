# Sala de aula antiga, render de teste (GuDev, 16/12/2026)
# Uso: blender -b -P cena.py -- <pasta_modelos> <pasta_texturas> <pasta_fontes> <saida.png> [largura] [amostras]
import bpy, sys, math, random, os, mathutils
argv = sys.argv[sys.argv.index("--")+1:]
PH, TEX, FON, OUT = [os.path.abspath(a) for a in argv[:4]]
W = int(argv[4]) if len(argv) > 4 else 1600
SPP = int(argv[5]) if len(argv) > 5 else 128
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
# S=-1: janelas à direita da câmera (que olha pra lousa, no -y)
S = -1
RX0, RX1, RY0, RY1, RZ = 4.2*-S, 4.2*S, 0.0, 10.5, 3.6

# ---------- materiais ----------
def mat_tex(nome, pasta, escala=0.5, tinta=None, mistura=0.0, rough_mult=1.0):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    nt = m.node_tree; n = nt.nodes; l = nt.links
    bsdf = n["Principled BSDF"]
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (escala, escala, escala)
    l.new(tc.outputs["Object"], mp.inputs["Vector"])
    def img(arq, cor=True):
        t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(TEX, pasta, arq))
        if not cor: t.image.colorspace_settings.name = "Non-Color"
        t.projection = "BOX"; t.projection_blend = 0.25
        l.new(mp.outputs["Vector"], t.inputs["Vector"]); return t
    d = img("diff.jpg")
    if tinta:
        mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"
        mx.inputs["Factor"].default_value = mistura
        l.new(d.outputs["Color"], mx.inputs[6]); mx.inputs[7].default_value = (*tinta, 1)
        l.new(mx.outputs[2], bsdf.inputs["Base Color"])
    else:
        l.new(d.outputs["Color"], bsdf.inputs["Base Color"])
    r = img("rough.jpg", False)
    mt = n.new("ShaderNodeMath"); mt.operation = "MULTIPLY"; mt.inputs[1].default_value = rough_mult
    l.new(r.outputs["Color"], mt.inputs[0]); l.new(mt.outputs[0], bsdf.inputs["Roughness"])
    nm = img("nor.jpg", False); nmap = n.new("ShaderNodeNormalMap"); nmap.inputs["Strength"].default_value = 0.8
    l.new(nm.outputs["Color"], nmap.inputs["Color"]); l.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    return m

def mat(nome, cor, rough=0.5, metal=0.0, emit=None, forca=0.0):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = forca
    return m

M_PISO   = mat_tex("piso", "old_wood_floor", 0.35, (0.75, 0.55, 0.38), 0.5, 0.9)
M_PAREDE = mat_tex("parede", "painted_plaster_wall", 0.45, (0.93, 0.86, 0.72), 1.0)
M_LAMBRI = mat_tex("lambri", "distressed_painted_planks", 0.6, (0.30, 0.34, 0.32), 1.0)
M_TETO   = mat_tex("teto", "painted_plaster_wall", 0.3, (0.88, 0.85, 0.78), 1.0)
M_BRANCO = mat("caixilho", (0.80, 0.78, 0.72), 0.45)
M_LOUSA  = mat("lousa", (0.035, 0.05, 0.045), 0.85)
M_MADEIRA= mat("madeira", (0.32, 0.17, 0.07), 0.55)
M_GIZ    = mat("giz", (0.75, 0.75, 0.72), 0.95)
M_FAIXA  = mat("faixa", (0.025, 0.025, 0.03), 0.7)
M_CREME  = mat("letra", (0.78, 0.66, 0.42), 0.6)
M_CORTICA= mat("cortica", (0.42, 0.27, 0.13), 0.95)
M_CANO   = mat("cano", (0.62, 0.60, 0.56), 0.4, 0.3)
M_RADIA  = mat("radiador", (0.70, 0.68, 0.62), 0.5, 0.2)
M_PORTA  = mat("porta", (0.38, 0.42, 0.40), 0.5)

# lousa com sujeira de giz (ruído clareando)
nt = M_LOUSA.node_tree; b = nt.nodes["Principled BSDF"]
nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.0; nz.inputs["Detail"].default_value = 8
cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].position = 0.45
cr.color_ramp.elements[0].color = (0.03, 0.045, 0.04, 1); cr.color_ramp.elements[1].color = (0.11, 0.13, 0.12, 1)
nt.links.new(nz.outputs["Fac"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])

def caixa(nome, x0, x1, y0, y1, z0, z1, m):
    x0, x1 = min(x0, x1), max(x0, x1)
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0+x1)/2, (y0+y1)/2, (z0+z1)/2))
    o = bpy.context.object; o.name = nome; o.scale = (x1-x0, y1-y0, z1-z0)
    bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m); return o

def cilindro(nome, r, p0, p1, m, v=24):
    a = mathutils.Vector(p0); c = mathutils.Vector(p1); d = c - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d.length, location=(a+c)/2)
    o = bpy.context.object; o.name = nome
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m)
    bpy.ops.object.shade_smooth(); return o

def texto(t, fonte, tam, loc, rot, m, ext=0.0004, alinha="LEFT"):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    o = bpy.context.object; o.data.body = t; o.data.size = tam; o.data.extrude = ext
    o.data.font = bpy.data.fonts.load(os.path.join(FON, fonte), check_existing=True)
    o.data.align_x = alinha; o.data.materials.append(m); return o

def importar(nome, loc, rot_z=0.0, esc=1.0):
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(PH, nome, f"{nome}_1k.gltf"))
    novos = [o for o in bpy.data.objects if o not in antes]
    raiz = bpy.data.objects.new(nome+"_raiz", None); sc.collection.objects.link(raiz)
    for o in novos:
        if o.parent is None: o.parent = raiz
    raiz.location = loc; raiz.rotation_euler = (0, 0, rot_z); raiz.scale = (esc,)*3
    return raiz, novos

# ---------- sala ----------
T = 0.2
caixa("piso", RX0, RX1, RY0, RY1, -0.1, 0, M_PISO)
caixa("teto", RX0, RX1, RY0, RY1, RZ, RZ+0.1, M_TETO)
caixa("parede_frente", RX0, RX1, RY0-T, RY0, 0, RZ, M_PAREDE)
caixa("parede_fundo", RX0, RX1, RY1, RY1+T, 0, RZ, M_PAREDE)
# parede esquerda com porta (y 0.9..1.95)
caixa("pe_a", RX0-S*T, RX0, RY0, 0.9, 0, RZ, M_PAREDE)
caixa("pe_b", RX0-S*T, RX0, 1.95, RY1, 0, RZ, M_PAREDE)
caixa("pe_c", RX0-S*T, RX0, 0.9, 1.95, 2.25, RZ, M_PAREDE)
caixa("porta", RX0-S*0.05, RX0+S*0.02, 0.92, 1.93, 0, 2.23, M_PORTA)
caixa("porta_vidro", RX0+S*0.02, RX0+S*0.025, 1.08, 1.77, 1.3, 2.05, mat("vidro_fosco", (0.85, 0.85, 0.8), 0.25))
for (y0,y1,z0,z1) in [(0.86,0.92,0,2.29),(1.93,1.99,0,2.29),(0.86,1.99,2.23,2.29)]:
    caixa("batente", RX0, RX0+S*0.05, y0, y1, z0, z1, M_MADEIRA)

# parede direita com 3 janelões
JAN = [(1.6, 3.6), (4.3, 6.3), (7.0, 9.0)]
ZJ0, ZJ1 = 1.0, 3.15
caixa("pd_baixo", RX1, RX1+S*T, RY0, RY1, 0, ZJ0, M_PAREDE)
caixa("pd_cima", RX1, RX1+S*T, RY0, RY1, ZJ1, RZ, M_PAREDE)
ys = [RY0] + [v for j in JAN for v in j] + [RY1]
for i in range(0, len(ys), 2):
    caixa("pd_pilar", RX1, RX1+S*T, ys[i], ys[i+1], ZJ0, ZJ1, M_PAREDE)
for (y0, y1) in JAN:
    caixa("peitoril", RX1-S*0.12, RX1+S*0.02, y0-0.05, y1+0.05, ZJ0-0.03, ZJ0, M_BRANCO)
    for (a, b) in [(y0, y0+0.07), (y1-0.07, y1)]:
        caixa("ombreira", RX1+S*0.02, RX1+S*0.12, a, b, ZJ0, ZJ1, M_BRANCO)
    caixa("verga", RX1+S*0.02, RX1+S*0.12, y0, y1, ZJ1-0.07, ZJ1, M_BRANCO)
    for k in range(1, 4):
        y = y0 + (y1-y0)*k/4
        caixa("montante", RX1+S*0.05, RX1+S*0.09, y-0.02, y+0.02, ZJ0, ZJ1, M_BRANCO)
    for zz in [1.55, 2.1, 2.62]:
        caixa("travessa", RX1+S*0.05, RX1+S*0.09, y0, y1, zz-0.02, zz+0.02, M_BRANCO)
# persiana meio abaixada no janelão do fundo (listras de luz no chão)
for k in range(26):
    z = ZJ1 - 0.12 - k*0.045
    s = caixa("lamina", RX1-S*0.02, RX1+S*0.0, 7.05, 8.95, z, z+0.004, M_BRANCO)
    s.rotation_euler = (math.radians(35), 0, 0)
caixa("persiana_topo", RX1-S*0.06, RX1+S*0.0, 7.0, 9.0, ZJ1-0.1, ZJ1-0.02, M_BRANCO)

# lambri + roda-meio
for (x0,x1,y0,y1) in [(RX0, RX1, RY0, RY0+0.02), (RX0, RX0+S*0.02, RY0, 0.86), (RX0, RX0+S*0.02, 1.99, RY1),
                      (RX1-S*0.02, RX1, RY0, RY1)]:
    caixa("lambri", x0, x1, y0, y1, 0, 0.98, M_LAMBRI)
caixa("rodameio_f", RX0, RX1, RY0, RY0+0.045, 0.96, 1.0, M_MADEIRA)
caixa("rodameio_e1", RX0, RX0+S*0.045, 1.99, RY1, 0.96, 1.0, M_MADEIRA)
caixa("rodameio_e0", RX0, RX0+S*0.045, RY0, 0.86, 0.96, 1.0, M_MADEIRA)

# radiadores embaixo das janelas
for (y0, y1) in JAN:
    yc = (y0+y1)/2
    for k in range(22):
        y = yc - 0.75 + k*0.07
        caixa("aleta", RX1-S*0.26, RX1-S*0.1, y-0.022, y+0.022, 0.15, 0.78, M_RADIA)
    cilindro("rad_cano", 0.025, (RX1-S*0.18, yc-0.8, 0.12), (RX1-S*0.18, yc+0.8, 0.12), M_RADIA)

# canos no teto
cilindro("cano1", 0.06, (RX0+S*0.25, RY0+0.3, RZ-0.18), (RX1-S*0.25, RY0+0.3, RZ-0.18), M_CANO)
cilindro("cano2", 0.035, (RX0+S*0.25, RY0+0.48, RZ-0.12), (RX1-S*0.25, RY0+0.48, RZ-0.12), M_CANO)
cilindro("cano3", 0.05, (RX0+S*0.2, RY0+0.3, RZ-0.16), (RX0+S*0.2, RY1-0.3, RZ-0.16), M_CANO)
cilindro("cano4", 0.035, (RX1-S*0.35, RY0+0.3, RZ-0.12), (RX1-S*0.35, RY1-0.3, RZ-0.12), M_CANO)
for y in [1.0, 3.5, 6.0, 8.5]:
    caixa("viga", RX0, RX1, y-0.15, y+0.15, RZ-0.22, RZ, M_TETO)

# ---------- parede da frente ----------
YF = RY0
caixa("lousa", -1.75, 1.75, YF, YF+0.04, 0.95, 2.15, M_LOUSA)
for (x0,x1,z0,z1) in [(-1.82,1.82,0.89,0.95),(-1.82,1.82,2.15,2.21),(-1.82,-1.75,0.95,2.15),(1.75,1.82,0.95,2.15)]:
    caixa("moldura", x0, x1, YF, YF+0.07, z0, z1, M_MADEIRA)
caixa("canaleta", -1.82, 1.82, YF, YF+0.12, 0.86, 0.9, M_MADEIRA)
for x in [-1.2, -1.15, 0.4, 1.3]:
    cilindro("giz", 0.006, (x, YF+0.08, 0.906), (x+0.07, YF+0.09, 0.906), M_GIZ, 10)
caixa("apagador", 0.7, 0.85, YF+0.04, YF+0.1, 0.9, 0.94, M_MADEIRA)
rot = (math.radians(90), 0, math.pi)  # texto virado pra sala (lê da câmera)
texto("Quarta-feira, 16 de dezembro", "kalam-latin-400-normal.ttf", 0.085, (1.6, YF+0.045, 2.0), rot, M_GIZ)
if not os.environ.get("LOUSA_SITE"): texto("Frações", "kalam-latin-400-normal.ttf", 0.16, (1.55, YF+0.045, 1.7), rot, M_GIZ)
if not os.environ.get("LOUSA_SITE"): texto("1/2 + 1/4 = 3/4", "kalam-latin-400-normal.ttf", 0.12, (1.45, YF+0.045, 1.48), rot, M_GIZ)
if not os.environ.get("LOUSA_SITE"): texto("Lição de casa: pág. 48", "kalam-latin-400-normal.ttf", 0.09, (1.45, YF+0.045, 1.25), rot, M_GIZ)
if not os.environ.get("LOUSA_SITE"): texto("O sol entra pela janela\ne a sala acorda.", "kalam-latin-400-normal.ttf", 0.075, (-0.25, YF+0.045, 1.95), rot, M_GIZ)
# círculo de fração desenhado
if not os.environ.get("LOUSA_SITE"):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.2, minor_radius=0.006, location=(-0.9, YF+0.045, 1.35), rotation=rot)
    bpy.context.object.data.materials.append(M_GIZ)
    caixa("raio1", -0.903, -0.897, YF+0.04, YF+0.05, 1.15, 1.55, M_GIZ)
    caixa("raio2", -0.9, -0.7, YF+0.04, YF+0.05, 1.347, 1.353, M_GIZ)

# faixa do alfabeto
caixa("faixa_alfabeto", -3.6, 3.6, YF, YF+0.02, 2.36, 2.56, M_FAIXA)
letras = "Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz"
texto(letras, "caveat-latin-700-normal.ttf", 0.135, (0, YF+0.021, 2.41), rot, M_CREME, alinha="CENTER")
# números e relógio
for (x0, t) in [(0.35, "1 2 3 4 5"), (-1.25, "6 7 8 9 0")]:
    caixa("placa_num", x0, x0+0.9, YF, YF+0.02, 2.78, 2.98, M_FAIXA)
    texto(t, "caveat-latin-700-normal.ttf", 0.16, (x0+0.45, YF+0.021, 2.82), rot, M_CREME, alinha="CENTER")
r, _ = importar("wall_clock", (0, YF+0.07, 2.88), math.pi, 1.0)

# murais de cortiça com papéis
def mural(x0, x1, z0, z1, y=YF, eixo="frente"):
    if eixo == "frente":
        caixa("mural", x0, x1, y, y+0.025, z0, z1, M_CORTICA)
    for k in range(int((x1-x0)*(z1-z0)*9)):
        w, h = random.uniform(0.16, 0.24), random.uniform(0.2, 0.3)
        cx, cz = random.uniform(x0+w/2+0.03, x1-w/2-0.03), random.uniform(z0+h/2+0.03, z1-h/2-0.03)
        tom = random.uniform(0.78, 0.92)
        p = caixa("papel", cx-w/2, cx+w/2, y+0.026, y+0.028+k*0.0004, cz-h/2, cz+h/2,
                  mat("papel%d" % k, (tom, tom*0.98, tom*0.92), 0.9))
        p.rotation_euler = (0, random.uniform(-0.12, 0.12), 0)
mural(-3.7, -2.1, 1.2, 2.15)
mural(2.1, 3.7, 1.2, 2.15)

# parede esquerda: mural + mapa + cabideiro
def na_esquerda(o):
    o.rotation_euler = (0, 0, math.radians(-90)); return o
pivo = bpy.data.objects.new("pivo_esq", None); sc.collection.objects.link(pivo)
caixa("mural_e", RX0, RX0+S*0.025, 2.6, 4.4, 1.25, 2.2, M_CORTICA)
for k in range(12):
    w, h = random.uniform(0.17, 0.24), random.uniform(0.2, 0.3)
    cy, cz = random.uniform(2.75, 4.25), random.uniform(1.4, 2.05)
    tom = random.uniform(0.78, 0.92)
    p = caixa("papel_e", RX0+S*0.026, RX0+S*0.028+k*0.0004, cy-w/2, cy+w/2, cz-h/2, cz+h/2, mat("pe%d" % k, (tom, tom*0.97, tom*0.9), 0.9))
    p.rotation_euler = (random.uniform(-0.12, 0.12), 0, 0)
# mapa (procedural: mar + continentes)
mm = bpy.data.materials.new("mapa"); mm.use_nodes = True; n = mm.node_tree.nodes; l = mm.node_tree.links
nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 4; nz.inputs["Detail"].default_value = 10
cr = n.new("ShaderNodeValToRGB"); cr.color_ramp.interpolation = "CONSTANT"
cr.color_ramp.elements[0].color = (0.55, 0.68, 0.70, 1); cr.color_ramp.elements[1].position = 0.55
cr.color_ramp.elements[1].color = (0.78, 0.70, 0.48, 1)
l.new(nz.outputs["Fac"], cr.inputs["Fac"]); l.new(cr.outputs["Color"], n["Principled BSDF"].inputs["Base Color"])
n["Principled BSDF"].inputs["Roughness"].default_value = 0.8
caixa("mapa", RX0, RX0+S*0.012, 5.0, 6.4, 1.3, 2.25, mm)
cilindro("mapa_vara", 0.015, (RX0+S*0.03, 4.95, 2.28), (RX0+S*0.03, 6.45, 2.28), M_MADEIRA)
cilindro("cabide", 0.02, (RX0+S*0.15, 2.2, 0), (RX0+S*0.15, 2.2, 1.85), M_MADEIRA)
for a in range(4):
    ang = a*math.pi/2
    cilindro("pe_cab", 0.015, (RX0+S*0.15, 2.2, 0.25), (RX0+S*0.15+0.3*math.cos(ang), 2.2+0.3*math.sin(ang), 0.01), M_MADEIRA)
# casaco: cilindro achatado com tecido
casaco = cilindro("casaco", 0.18, (RX0+S*0.15, 2.2, 1.0), (RX0+S*0.15, 2.2, 1.75), mat("casaco", (0.30, 0.13, 0.06), 0.9))
casaco.scale = (0.6, 1, 1)
caixa("bolsa", RX0+S*0.08, RX0+S*0.26, 2.05, 2.35, 1.3, 1.6, mat("couro", (0.45, 0.22, 0.08), 0.6))

# ---------- móveis ----------
COLS = [-2.85, -1.0, 0.85, 2.7]
ROWS = [3.0, 4.75, 6.5, 8.25]
for x in COLS:
    for y in ROWS:
        dx, dy, dr = random.uniform(-0.08, 0.08), random.uniform(-0.1, 0.1), random.uniform(-0.07, 0.07)
        importar("SchoolDesk_01", (x+dx, y+dy, 0), math.pi + dr)
        importar("SchoolChair_01", (x+dx+random.uniform(-0.05, 0.05), y+dy+0.55+random.uniform(-0.05, 0.08), 0),
                 math.pi + dr + random.uniform(-0.15, 0.15))
importar("metal_office_desk", (-2.2, 1.45, 0), math.pi)
importar("painted_wooden_cabinet", (RX0+S*0.35, 7.6, 0), -S*math.pi/2)
importar("SchoolChair_01", (-2.1, 0.85, 0), 0.2)
# livros na mesa do professor
for k, c in enumerate([(0.5, 0.1, 0.08), (0.12, 0.2, 0.35), (0.2, 0.3, 0.15)]):
    caixa("livro", -2.85, -2.57, 1.3, 1.5, 0.79+k*0.035, 0.82+k*0.035, mat("livro%d" % k, c, 0.7))
# luminárias
LAMP = []
for x in [-2.0, 1.8]:
    for y in [1.9, 4.6, 7.2]:
        importar("hanging_industrial_lamp", (x, y, RZ), 0, 0.8)
        L = bpy.data.lights.new("lamp", "POINT"); L.energy = 60; L.color = (1.0, 0.78, 0.52); L.shadow_soft_size = 0.12
        o = bpy.data.objects.new("lamp", L); o.location = (x, y, RZ-0.98); sc.collection.objects.link(o)

# ---------- luz ----------
w = bpy.data.worlds.new("mundo"); sc.world = w; w.use_nodes = True
sky = w.node_tree.nodes.new("ShaderNodeTexSky"); sky.sky_type = "NISHITA"
sky.sun_elevation = math.radians(20); sky.sun_rotation = math.radians(-35); sky.sun_intensity = 0.4
sky.air_density = 1.2; sky.dust_density = 2.0
bg = w.node_tree.nodes["Background"]; bg.inputs["Strength"].default_value = 0.35
w.node_tree.links.new(sky.outputs["Color"], bg.inputs["Color"])
sol = bpy.data.lights.new("sol", "SUN"); sol.energy = 9.0; sol.angle = math.radians(0.8); sol.color = (1.0, 0.86, 0.66)
so = bpy.data.objects.new("sol", sol); sc.collection.objects.link(so)
# vem da direita (+x), um pouco de trás, baixo
so.rotation_euler = mathutils.Vector((-S*1.0, 0.35, -0.42)).to_track_quat('-Z', 'Y').to_euler()
# poeira no ar (raios de sol)
bpy.ops.mesh.primitive_cube_add(size=1, location=((RX0+S*RX1)/2, (RY0+RY1)/2, RZ/2))
v = bpy.context.object; v.scale = (abs(RX1-RX0)-0.02, RY1-RY0-0.02, RZ-0.02); v.name = "poeira"
mv = bpy.data.materials.new("poeira"); mv.use_nodes = True
nn = mv.node_tree.nodes; nn.remove(nn["Principled BSDF"])
pv = nn.new("ShaderNodeVolumePrincipled"); pv.inputs["Density"].default_value = 0.026; pv.inputs["Anisotropy"].default_value = 0.55
pv.inputs["Color"].default_value = (1, 0.95, 0.88, 1)
mv.node_tree.links.new(pv.outputs["Volume"], nn["Material Output"].inputs["Volume"]); v.data.materials.append(mv)
v.visible_shadow = False

# ---------- câmera ----------
cam = bpy.data.cameras.new("cam"); cam.lens = 22; cam.sensor_width = 36
co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
co.location = (-0.9, 10.05, 1.55)
alvo = mathutils.Vector((0.25, 0.0, 1.45))
co.rotation_euler = (alvo - co.location).to_track_quat('-Z', 'Y').to_euler()
cam.dof.use_dof = True; cam.dof.focus_distance = 7.5; cam.dof.aperture_fstop = 5.6

# ---------- render ----------
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"
sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.denoiser = "OPENIMAGEDENOISE"
sc.cycles.max_bounces = 8; sc.cycles.volume_bounces = 1; sc.cycles.volume_step_rate = 4.0
sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
sc.render.resolution_x = W; sc.render.resolution_y = int(W*9/16)
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
sc.view_settings.exposure = 0.85
sc.render.image_settings.file_format = "PNG"; sc.render.filepath = OUT
if os.environ.get("SO_CENA"):
    raise SystemExit  # anim.py segue daqui (exec)
bpy.ops.wm.save_as_mainfile(filepath=os.path.splitext(OUT)[0] + ".blend")
bpy.ops.render.render(write_still=True)
print("PRONTO", OUT)
