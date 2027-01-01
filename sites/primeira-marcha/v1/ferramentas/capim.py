import bpy,math,random,sys,os
pl=sys.argv[-1]=='pampa';random.seed(5)
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n,c):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=.8;return m
v=[];f=[];mi=[]
M=[mat('a',(.16,.21,.05)),mat('b',(.25,.27,.08)),mat('s',(.42,.36,.17)),mat('p',(.78,.68,.5))]
def lamina(x,y,az,l,w,curva,ma,n=9):
    b=len(v);r=0;z=0;an=math.radians(random.uniform(74,89))
    for i in range(n+1):
        t=i/n;ww=w*(1-t)**.7*(.55+.45*min(1,t*6));px,py=x+math.cos(az)*r,y+math.sin(az)*r
        v.append((px-math.sin(az)*ww,py+math.cos(az)*ww,z));v.append((px+math.sin(az)*ww,py-math.cos(az)*ww,z))
        r+=math.cos(an)*l/n;z+=math.sin(an)*l/n;an-=curva/n*(.4+1.6*t)
        if i: f.append((b+2*i-2,b+2*i-1,b+2*i+1,b+2*i));mi.append(ma)
    return x+math.cos(az)*r,y+math.sin(az)*r,z
for i in range(430 if pl else 620):
    a=random.uniform(0,6.28);q=random.random()**.5*(.16 if pl else .42)
    lamina(math.cos(a)*q,math.sin(a)*q,a+random.gauss(0,.7),random.uniform(.5,1.25) if pl else random.uniform(.2,.75),random.uniform(.005,.011),random.uniform(1.,2.9),random.choices([0,1,2],[5,4,2])[0])
if pl:
    for i in range(6):
        a=random.uniform(0,6.28);l=random.uniform(1.5,2.15);x,y=math.cos(a)*.08,math.sin(a)*.08
        b=len(v);X,Y,Z=lamina(x,y,a,l,.006,.35,2,12)
        x2,y2=x+(X-x)*.72,y+(Y-y)*.72;z2=Z*.74
        for j in range(420):
            t=random.random();cx,cy,cz=x2+(X-x2)*t,y2+(Y-y2)*t,z2+(Z-z2)*t
            e=random.uniform(0,6.28);ll=.13*math.sin(math.pi*min(1,t*.85+.15))+.02;b=len(v)
            v+= [(cx,cy,cz),(cx+math.cos(e)*ll*.5+.004,cy+math.sin(e)*ll*.5,cz+ll*.7),(cx+math.cos(e)*ll*.5-.004,cy+math.sin(e)*ll*.5,cz+ll*.66),(cx+math.cos(e)*ll,cy+math.sin(e)*ll,cz+ll*.35)]
            f.append((b,b+1,b+3,b+2));mi.append(3)
me=bpy.data.meshes.new('g');me.from_pydata(v,[],f)
for m in M: me.materials.append(m)
me.polygons.foreach_set('material_index',mi);o=bpy.data.objects.new('g',me);bpy.context.scene.collection.objects.link(o)
n=sys.argv[-1];os.makedirs(f'modelos/{n}',exist_ok=True);bpy.ops.export_scene.gltf(filepath=os.path.abspath(f'modelos/{n}/{n}.gltf'),export_format='GLTF_SEPARATE')
