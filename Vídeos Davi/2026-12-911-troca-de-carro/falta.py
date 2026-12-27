import sys,os;I,N=map(int,sys.argv[1:3]);ks=sys.argv[3:];sys.path.insert(0,'n');sys.argv=['x']
import clipes as c,cv2
L=[(k,i) for k in ks for i in range(c.CL[k][4],c.CL[k][5]+1) if not os.path.exists(f'c/{k}/{i:03d}.jpg') and not os.path.exists(f'c/{k}/{i}.jpg')]
for k,i in L[I::N]:
    os.makedirs('c/'+k,exist_ok=True);x,m=c.quadro(k,i)
    if m is not None:cv2.imwrite(f'c/{k}/{i:03d}_m.png' if os.path.exists(f'c/{k}/') else '',m)
    cv2.imwrite(f'c/{k}/{i:03d}.jpg',x,[1,96])
print('ok',len(L))
