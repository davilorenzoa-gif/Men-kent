# mistura os 3 grupos de luz e aplica AgX. uso: blender -b -P juntar.py -- pasta saida.png amb loja site
import bpy,sys,os
A=sys.argv[sys.argv.index('--')+1:]; D,O=map(os.path.abspath,A[:2]); K=list(map(float,A[2:5])); EV=float(A[5]) if len(A)>5 else 0
sc=bpy.context.scene; sc.use_nodes=True; nt=sc.node_tree; nt.nodes.clear(); ant=None
for g,k in zip(('ambiente','loja','site'),K):
    i=nt.nodes.new('CompositorNodeImage'); i.image=bpy.data.images.load(f'{D}/{g}_0001.exr'); W,H=i.image.size
    m=nt.nodes.new('CompositorNodeMixRGB'); m.blend_type='MULTIPLY'; m.inputs[2].default_value=(k,k,k,1); nt.links.new(i.outputs[0],m.inputs[1]); s=m.outputs[0]
    if ant:
        a=nt.nodes.new('CompositorNodeMixRGB'); a.blend_type='ADD'; nt.links.new(ant,a.inputs[1]); nt.links.new(s,a.inputs[2]); s=a.outputs[0]
    ant=s
gl=nt.nodes.new('CompositorNodeGlare'); gl.glare_type='BLOOM'
try: gl.inputs['Threshold'].default_value=1.2; gl.inputs['Strength'].default_value=.35; gl.inputs['Size'].default_value=.5
except Exception as e: print('glare',e)
nt.links.new(ant,gl.inputs[0]); c=nt.nodes.new('CompositorNodeComposite'); nt.links.new(gl.outputs[0],c.inputs[0])
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.resolution_percentage=100; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=EV
sc.render.filepath=O; sc.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
