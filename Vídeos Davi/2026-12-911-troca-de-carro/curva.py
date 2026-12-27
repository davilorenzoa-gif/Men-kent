"""curva.py ini fim : por onde passa o carro na tela (cena + balanço), quadro a quadro, sem renderizar"""
import sys,os;sys.path.insert(0,'n');a,b=map(float,sys.argv[1:3])
exec(open('n/edit.py').read().split("if __name__=='__main__':")[0].replace('__file__',"'n/edit.py'"))
P=[]
for f in np.arange(a,b,.5):
    Q[0]=int(f*2)
    k,A=('lado',cam6(f)) if f>324 else ('jz',cam5(f)) if f>291 else cam4(f)
    B=balanco(f)@A;t=B@T(k);c=B@[*({'jz':PJ}.get(k,(545,1040))),1];P.append((f,c[0],c[1],np.hypot(B[0,0],B[1,0])))
P=np.array(P)
for p in P:print('%.1f x%.0f y%.0f z%.3f'%tuple(p),end=' | ')
