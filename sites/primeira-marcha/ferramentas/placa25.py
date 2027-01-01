exec(open('lama.py').read().split("a=cv2.imread('l25.png')")[0])
a=cv2.imread('g25.jpg');H,W=a.shape[:2]
# 1) os de longe
a=tira(a,[R(745,655,800,725),R(870,655,932,742)],(600,480,420)) if 0 else a
a=tira(a,[R(1000,665,1090,755)],(840,520,400));a=tira(a,[R(1175,680,1330,802)],(1020,520,460));a=tira(a,[R(1365,665,1665,895)],(1180,480,620));a=tira(a,[R(1900,905,1919,950)],(1640,780,280))
# 2) o grande, de cima pra baixo
moto=[[695,700],[845,700],[860,790],[990,800],[1050,815],[1060,960],[1105,1060],[1115,1290],[1000,1340],[930,1390],[800,1439],[0,1439],[0,1400],[110,1320],[120,1285],[450,1265],[430,1170],[350,1080],[350,960],[460,890],[620,880],[690,790]]
orig=a.copy();a=tira(a,[moto,R(745,655,800,725),R(870,655,932,742)],(0,560,1180) if 0 else (200,540,900));cv2.imwrite('t1.jpg',a)
m=np.zeros((H,W),'u1');cv2.fillPoly(m,[np.array(moto)],255);m=cv2.dilate(m,np.ones((9,9),'u1'))
b=orig.copy();b=tira(b,[moto,R(745,655,800,725),R(870,655,932,742)],(0,260,1180))
# textura: alta frequência do asfalto da mesma linha, à direita
yy,xx=np.mgrid[0:H,0:W].astype('f');sx=np.where(xx<480,xx+1125,xx+np.interp(np.arange(H),[900,1440],[640,800])[:,None]).astype('f')
src=cv2.remap(orig,np.clip(sx,0,W-1),yy,cv2.INTER_LINEAR).astype('f');hi=src-cv2.GaussianBlur(src,(0,0),7);hi=np.where(cv2.GaussianBlur(hi,(0,0),3).max(2,keepdims=True)>9,hi*.25,hi);k=cv2.GaussianBlur((m>0).astype('f'),(0,0),4)*np.clip((yy-905)/60,0,1)
lo=cv2.GaussianBlur(b.astype('f'),(0,0),3);o=b*(1-k[...,None])+(lo+hi*.95)*k[...,None];cv2.imwrite('p25.png',np.clip(o,0,255).astype('u1'))
# capim: textura real do capim da esquerda no lugar do borrão
a=cv2.imread('p25.png').astype('f');ref=orig.astype('f')
g=np.zeros((H,W),'u1');cv2.fillPoly(g,[np.array([[640,690],[733,690],[780,717],[853,737],[893,752],[905,800],[880,830],[800,868],[640,905],[500,925],[500,870],[540,840],[600,800]])],255);g=cv2.GaussianBlur(cv2.bitwise_and(g,m).astype('f')/255,(0,0),4)
src=cv2.remap(ref,np.clip(xx-470,0,W-1),np.clip(yy+55-(xx-650)*.09,0,H-1),cv2.INTER_LINEAR);hg=src-cv2.GaussianBlur(src,(0,0),9)
o=a*(1-g[...,None])+(cv2.GaussianBlur(a,(0,0),5)+hg*.9)*g[...,None]
# resto da pedra e do vulto na ponta da curva: repete a grade e a mata de dentro
ob=tira(np.clip(o,0,255).astype('u1'),[R(795,675,845,722)],(700,560,260));cv2.imwrite('p25.png',ob)

# faixa amarela gasta, ligando os dois pedaços reais
a=cv2.imread('p25.png').astype('f')
from numpy.polynomial import polynomial as Pn
pts=np.array([(300,1050),(400,1034),(473,1017),(640,975),(800,938),(930,911),(1067,881),(1120,865)],'f');c=np.polyfit(pts[:,0],pts[:,1],3);xs=np.arange(330,1085)
ma=np.zeros((H*4,W*4),'u1')
for dy in(0,1):
    off=lambda x:np.interp(x,[330,1085],[14,11])*dy;w0=lambda x:np.interp(x,[330,1085],[5,5.5])
    up=[(x*4,(np.polyval(c,x)+off(x)-w0(x)/2)*4) for x in xs];lo_=[(x*4,(np.polyval(c,x)+off(x)+w0(x)/2)*4) for x in xs[::-1]];cv2.fillPoly(ma,[np.array(up+lo_,'i4')],255)
ma=cv2.GaussianBlur(cv2.resize(ma,(W,H),interpolation=cv2.INTER_AREA).astype('f')/255,(0,0),.7);ma*=np.clip((xx-400)/120,0,1)*np.clip((1085-xx)/60,0,1)
l=a.mean(2);gasto=np.clip((l-cv2.GaussianBlur(l,(0,0),6))/22+.75,.25,1);k=(ma*gasto*.72)[...,None];am=np.array([88,168,205],'f')*(l/185)[...,None]
cv2.imwrite('p25.png',np.clip(a*(1-k)+am*k,0,255).astype('u1'))
