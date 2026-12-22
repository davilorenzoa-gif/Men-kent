# 1 render, 3 grupos de luz -> video da loja acendendo. blender -b -P acende.py -- pasta saida ini fim
import bpy,sys,os
B=sys.argv[sys.argv.index("--")+1:]; A=B; sys.argv=sys.argv[:sys.argv.index('--')+1]+[A[0],A[1]+'/x.png','1','1','1']
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'juntar.py')).read().replace('bpy.ops.render.render(write_still=True)',''))
mult=[n for n in nt.nodes if n.type=='MIX_RGB' and n.blend_type=='MULTIPLY']
def curva(t,ch):
    for (a,va),(b,vb) in zip(ch,ch[1:]):
        if a<=t<=b: return va+(vb-va)*((t-a)/(b-a))
    return ch[-1][1]
loja=[(0,0),(.70,0),(.74,.9),(.80,.08),(.92,.08),(.95,1.1),(1.02,.35),(1.12,1),(9,1)]
site=[(0,0),(1.75,0),(1.79,.55),(1.86,.05),(2.0,.05),(2.05,1.25),(2.35,1),(9,1)]
for f in range(int(B[2]),int(B[3])):
    t=f/24
    for m,k in zip(mult,(1,curva(t,loja),curva(t,site))): m.inputs[2].default_value=(k,k,k,1)
    sc.render.filepath=B[1]+"/%04d.png"%f; bpy.ops.render.render(write_still=True)
