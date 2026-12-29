import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from t3 import *
sc=cena(100,100,1); [bpy.data.objects.remove(o) for o in list(sc.collection.objects)]
def pbr(m,cor,r=.4,met=0): p=m.node_tree.nodes['Principled BSDF']; [m.node_tree.links.remove(l) for l in list(p.inputs['Base Color'].links)+list(p.inputs['Normal'].links)]; p.inputs['Base Color'].default_value=(*cor,1); p.inputs['Roughness'].default_value=r
def leve(o,k):
    bpy.context.view_layer.objects.active=o; o.select_set(True); d=o.modifiers.new('d','DECIMATE'); d.ratio=k; bpy.ops.object.modifier_apply(modifier='d'); o.select_set(False)
copo(1); bpy.data.objects.remove(bpy.data.objects['gotas']); recheio(); T=topo_pronto(); T.name='acai_topo'; c=liquido(D+'/calda.npz',mat_choc()); c.name='calda_chocolate'
pl=bpy.data.materials['plastico']; nt=pl.node_tree; nt.links.new(nt.nodes['Principled BSDF'].outputs[0],nt.nodes['Material Output'].inputs['Surface'])
for n,o in dict(morango_1=('m1',morango('morango_1',True,1)),morango_2=('m2',morango('morango_2',False,2)),banana_1=('b1',banana('banana_1')),banana_2=('b2',banana('banana_2',3))).items(): poe(o[1],o[0]); leve(o[1],.35)
ms=mats_granola(); g=granola('granola',ms,3,4); g.location=(.9,0,.1); leve(g,.15)
for n,k in dict(acai_topo=.25,calda_chocolate=.4,recheio=.15).items(): leve(bpy.data.objects[n],k)
for m in bpy.data.materials:
    if m.name.startswith('acai'): pbr(m,(.17,.012,.075))
    elif m.name.startswith('choc'): pbr(m,(.15,.04,.014),.2)
    elif m.name.startswith('aveia'): pbr(m,(.66,.32,.08))
    elif m.name.endswith('_folha'): pbr(m,(.09,.2,.02)); m.node_tree.links.new(m.node_tree.nodes['Principled BSDF'].outputs[0],m.node_tree.nodes['Material Output'].inputs[0])
bpy.ops.export_scene.gltf(filepath=D+'/kit/copo-pecai.glb',export_format='GLB',export_image_format='JPEG',export_apply=True)
print('OBJ',[(o.name,len(o.data.polygons)) for o in sc.collection.objects])
