from pecas import *
POSE=dict(m1=((-.27,-.10,1.60),(-.10,-.42,.18),.36),m2=((-.03,.06,1.70),(-.12,.12,-.10),.35),b2=((.20,.02,1.62),(1.18,.10,-.12),.31),b1=((.31,-.16,1.50),(1.02,.22,.12),.32))
def poe(o,k):
    l,r,s=POSE[k]; o.location=l; o.rotation_euler=r; o.scale=(s,)*3
def curva(o,ang,z,s,rot,prof):
    # dobra a peça na parede do copo: x vira ângulo, y vira profundidade
    M=Euler(rot).to_matrix(); a0=math.radians(ang)-math.pi/2; vs=[M@Vector((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2])) for v in o.data.vertices]; y0=min(v.y for v in vs)
    for v,p in zip(o.data.vertices,vs):
        zz=z+p.z; R=raio(zz)-prof-(p.y-y0); a=a0+p.x/raio(z); v.co=(R*math.cos(a),R*math.sin(a),zz)
    o.data.update()
def enterrados(ms):
    rnd=random.Random(4); r=[]
    for i,(an,z,g) in enumerate([(-24,.735,1.2),(34,.725,1.85),(115,.72,1.4),(-105,.72,1.7),(178,.73,1.5)]):
        o=morango('mc%d'%i,False,10+i); curva(o,an,z,(.27,.12,.25),(0,g,0),.007); r.append(o)
    for i,(an,z) in enumerate([(-60,.65),(6,.655),(66,.64),(-140,.65),(150,.65),(100,.64)]):
        o=banana('bc%d'%i,20+i); curva(o,an,z,(.25,.25,.2),(math.pi/2,1.9+.7*i,0),.0065); r.append(o)
    for i in range(80):
        g=granola('gc%d'%i,ms,100+i,rnd.choice((2,3,4))); curva(g,rnd.uniform(-180,180),rnd.choice((.60,.80,.79))+rnd.gauss(0,.022),(.6,)*3,(rnd.uniform(0,6),rnd.uniform(0,6),0),.0085); r.append(g)
    return r
def topo_pronto():
    t=acai_topo(); d=t.dimensions; c=sum((Vector(v) for v in t.bound_box),Vector())/8; t.data.transform(__import__('mathutils').Matrix.Translation(-c)); t.scale=(1.0*.97/d.x,.93/d.y,.60/d.z); t.location=(0,0,1.355); return t
