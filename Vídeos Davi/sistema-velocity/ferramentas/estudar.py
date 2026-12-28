"""Estuda um edit de referencia (ou o nosso) e mede tudo que da pra medir.
estudar.py <video.mp4> <pasta-saida> [--quadros]    -> relatorio.md, relatorio.json, linha.jpg (graficos), cortes.jpg (8 quadros em volta de cada corte)
estudar.py comparar <ref/relatorio.json> <nosso/relatorio.json>    -> tabela lado a lado
Mede: cortes, duracao e gesto de cada transicao, velocidade NA TELA, tremida, cor, batida e distancia corte-ataque.
Nao mede: nome de plugin, velocidade real do clipe (so a da tela), fonte e animacao de letra. Isso e no olho, com cortes.jpg e quadros.py da skill edits-cinematic."""
import sys,os,json,subprocess,cv2,numpy as np
AQ=os.path.dirname(os.path.abspath(__file__));med=np.median
def le(v):
    i=json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_streams','-show_format','-of','json',v],capture_output=True,check=True).stdout);s=i['streams'][0];a,b=map(int,s['avg_frame_rate'].split('/'));fps=a/b;W,H=s['width'],s['height']
    w=240;h=int(round(w*H/W/2))*2;x=subprocess.run(['ffmpeg','-v','error','-i',v,'-vf',f'scale={w}:{h}:flags=area','-fps_mode','passthrough','-pix_fmt','bgr24','-f','rawvideo','-'],capture_output=True,check=True).stdout;return np.frombuffer(x,'u1').reshape(-1,h,w,3),fps,W,H
def camera(X):
    """Movimento da camera quadro a quadro: dx,dy (fracao da largura), zoom (log), giro (graus), confianca; e o fluxo medio."""
    D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST);G=[cv2.cvtColor(x,6) for x in X];h,w=G[0].shape;gx,gy=np.meshgrid(np.arange(6,w,9),np.arange(6,h,9));P=np.stack([gx.ravel(),gy.ravel()],1).astype('f4');o=[[0]*6]
    for a,b in zip(G,G[1:]):
        f=D.calc(a,b,None)[P[:,1].astype(int),P[:,0].astype(int)];M,inl=cv2.estimateAffinePartial2D(P-[w/2,h/2],P-[w/2,h/2]+f,method=cv2.RANSAC,ransacReprojThreshold=1.2);m=np.hypot(*f.T).mean()/w
        o.append([0,0,0,0,0,m] if M is None else [M[0,2]/w,M[1,2]/w,np.log(max(.2,np.hypot(M[0,0],M[1,0]))),np.degrees(np.arctan2(M[1,0],M[0,0])),float(inl.mean()),m])
    return np.array(o)
def cortes(X):
    """Corte = a cor/estrutura muda de vez em relacao a vizinhanca E o antes e o depois sao cenas diferentes (assim flash e whip dentro do mesmo plano nao contam)."""
    L=np.stack([cv2.cvtColor(cv2.resize(x,(48,48),interpolation=3),cv2.COLOR_BGR2LAB) for x in X]).astype('f4');d=np.r_[0,np.abs(np.diff(L,axis=0)).mean((1,2,3))];H=np.stack([cv2.normalize(cv2.calcHist([cv2.cvtColor(x,cv2.COLOR_BGR2HSV)],[0,1,2],None,[12,6,8],[0,180,0,256,0,256]),None).ravel() for x in X]);n=len(X);c=[]
    for i in range(3,n-3):
        v=np.r_[d[max(1,i-9):max(1,i-1)],d[i+2:i+10]];razao=d[i]/(med(v)+1.2)
        if d[i]!=d[max(0,i-3):i+4].max() or d[i]<5:continue
        k=6;cena=1-np.dot(H[max(0,i-k)],H[min(n-1,i+k)]);estr=np.abs(L[max(0,i-k)]-L[min(n-1,i+k)]).mean()
        if (razao>2.4 and cena>.12 and estr>9) or (razao>1.5 and cena>.45 and estr>16):c.append(i)
    return c,d
def nitidez(X):return np.array([cv2.Laplacian(cv2.cvtColor(x,6),cv2.CV_32F).var() for x in X])
def gesto(C,lum,i,a,b):
    """O gesto que domina cada lado do corte."""
    def lado(s):
        if len(s)==0:return 'parado'
        t=s[np.argmax(np.abs(s[:,:2]).sum(1)+np.abs(s[:,2])*.6+np.abs(s[:,3])*.012)];F={'direita' if t[0]>0 else 'esquerda':abs(t[0]),'desce' if t[1]>0 else 'sobe':abs(t[1]),'aproxima' if t[2]>0 else 'afasta':abs(t[2])*.6,'gira':abs(t[3])*.012};k=max(F,key=F.get);return k if F[k]>.012 else 'parado'
    base=med(lum);j=lum[max(0,i-4):i+5];l=' clarao' if j.max()>max(200,base*1.7) else ' preto' if j.min()<8 and base>20 else '';return lado(C[a:i]),lado(C[i+1:b+1]),l.strip()
def estuda(v,out):
    os.makedirs(out,exist_ok=True);X,fps,W,H=le(v);n=len(X);C=camera(X);c,d=cortes(X);N=nitidez(X);g=X.reshape(n,-1,3).mean(2);lum=g.mean(1);LAB=[cv2.cvtColor(cv2.resize(x,(64,64),interpolation=3).astype('f4')/255,cv2.COLOR_BGR2LAB).reshape(-1,3) for x in X];ini=[0]+c;fim=c+[n];vel=C[:,5].copy();vel[c]=0;k30=fps/30
    au=subprocess.run(['ffprobe','-v','error','-select_streams','a','-show_entries','stream=codec_name','-of','csv=p=0',v],capture_output=True,text=True).stdout.strip();M=None
    if au:
        r=subprocess.run([sys.executable,AQ+'/musica.py',v,out+'/marcadores.json'],capture_output=True,text=True)
        if r.returncode==0:M=json.load(open(out+'/marcadores.json'))
        else:print('musica falhou:',r.stderr[-200:])
    T=[]
    for z,i in enumerate(c):
        a0,b1=ini[z],fim[z+1];calma=med(np.r_[vel[a0+1:i],vel[i+1:b1]]) if b1-a0>4 else 0;lm=max(calma*2,.010*1/k30)
        a=i
        while a-1>a0 and i-a<14*k30 and vel[a-1]>lm:a-=1
        b=i
        while b+1<b1 and b-i<18*k30 and vel[b+1]>lm:b+=1
        s,e,l=gesto(C,lum,i,a,b);at=None
        if M and M['golpes']:q=np.array([x[0] for x in M['golpes']]);at=float((i/fps-q[np.argmin(np.abs(q-i/fps))])*1000)
        T.append(dict(t=round(i/fps,3),quadro=int(i),sai=s,entra=e,luz=l,antes=round((i-a)/k30,1),depois=round((b-i)/k30,1),ms_do_ataque=None if at is None else round(at),batida=None if not M else round((i/fps-M['fase'])*M['bpm']/60,2),seco=bool(i-a<=1 and b-i<=1)))
    P=[]
    for a,b in zip(ini,fim):
        s=vel[a+1:b] if b-a>2 else np.zeros(1);u=np.linspace(0,len(s)-1,5);f=np.convolve(np.pad(s,2,'edge'),np.ones(5)/5,'valid');q=np.interp(u,np.arange(len(s)),f);m=max(s.mean(),1e-6);o=np.concatenate(LAB[a:b:max(1,(b-a)//6)]);cr=np.hypot(o[:,1],o[:,2])
        dx=C[a+1:b,:2];inv=int(((np.sign(dx[1:])!=np.sign(dx[:-1]))&(np.abs(dx[1:])>.002)&(np.abs(dx[:-1])>.002)).sum()) if len(dx)>1 else 0
        P.append(dict(t=round(a/fps,3),dur=round((b-a)/fps,3),velocidade=[[round(j/4,2),int(round(100*x/m))] for j,x in enumerate(q)] if m>.0012 else 'parado',tela_por_s=round(float(m*fps),2),zoom_total=round(float(np.exp(C[a+1:b,2].sum())),2),giro_total=round(float(C[a+1:b,3].sum()),1),inversoes=inv,parados=int((d[a+1:b]<.05).sum()),luz=round(float(o[:,0].mean()),1),preto=round(float(np.percentile(o[:,0],3)),1),branco=round(float(np.percentile(o[:,0],97)),1),croma=round(float(cr.mean()),1),quente=round(float(o[:,2].mean()),1)))
    dur=[p['dur'] for p in P];A=[abs(t['ms_do_ataque']) for t in T if t['ms_do_ataque'] is not None]
    R=dict(video=os.path.basename(v),w=W,h=H,fps=round(fps,3),dur=round(n/fps,3),bpm=M and M['bpm'],cortes=len(c),plano_mediano=round(float(med(dur)),3),planos_min_max=[min(dur),max(dur)],secos=sum(t['seco'] for t in T),transicao_mediana_quadros30=[float(med([t['antes'] for t in T])) if T else 0,float(med([t['depois'] for t in T])) if T else 0],erro_corte_ataque_ms=round(float(med(A)),0) if A else None,claroes=sum(t['luz']=='clarao' for t in T),inversoes_por_s=round(sum(p['inversoes'] for p in P)/(n/fps),2),tela_por_s=round(float(vel.mean()*fps),2),luz=round(float(np.mean([p['luz'] for p in P])),1),croma=round(float(np.mean([p['croma'] for p in P])),1),quente=round(float(np.mean([p['quente'] for p in P])),1),desvio_cor_entre_planos=round(float(np.std([p['quente'] for p in P])),1),transicoes=T,planos=P)
    json.dump(R,open(out+'/relatorio.json','w'),indent=1,ensure_ascii=False)
    m=[f"# {R['video']}\n",f"{W}x{H}, {R['fps']} q/s, {R['dur']} s, BPM {R['bpm']} (automatico, conferir), {R['cortes']} cortes, plano mediano {R['plano_mediano']} s.\n","## Transicoes (duracao em quadros de 30 q/s)\n","| t | batida | sai | entra | luz | antes | depois | ms do ataque |","|---|---|---|---|---|---|---|---|"]+[f"| {t['t']} | {t['batida']} | {'seco' if t['seco'] else t['sai']} | {'seco' if t['seco'] else t['entra']} | {t['luz']} | {t['antes']} | {t['depois']} | {t['ms_do_ataque']} |" for t in T]
    m+=["\n## Planos (velocidade medida na tela, ja no formato do JSON do motor)\n","| t | dur | velocidade | zoom | giro | inversoes | luz | croma | quente |","|---|---|---|---|---|---|---|---|---|"]+[f"| {p['t']} | {p['dur']} | {p['velocidade']} | {p['zoom_total']} | {p['giro_total']} | {p['inversoes']} | {p['luz']} | {p['croma']} | {p['quente']} |" for p in P]+["\n## Olhar com os olhos (a ferramenta nao ve)\n- [ ] letra: fonte, como entra, como sai\n- [ ] o que leva de um plano pro outro (objeto, direcao, olhar)\n- [ ] composicao e onde o olho para\n- [ ] cor por cena"]
    open(out+'/relatorio.md','w').write('\n'.join(m)+'\n');Z=1600;im=np.full((420,Z,3),18,'u1');x=lambda q:int(q/n*(Z-1))
    for y,s,cor in((130,vel,(90,220,255)),(260,N,(120,255,120)),(390,lum,(255,255,255))):
        s=s/(np.percentile(s,99)+1e-9)
        for q in range(1,n):cv2.line(im,(x(q-1),int(y-110*min(1.05,s[q-1]))),(x(q),int(y-110*min(1.05,s[q]))),cor,1,16)
    for i in c:cv2.line(im,(x(i),0),(x(i),419),(60,60,255),1)
    for q in (M['bumbo'] if M else []):cv2.circle(im,(x(q[0]*fps),410),4,(80,160,255),-1)
    for y,s in((14,'velocidade na tela'),(146,'nitidez'),(276,'luz (vermelho = corte, laranja = bumbo)')):cv2.putText(im,s,(6,y),0,.45,(170,170,170),1,16)
    cv2.imwrite(out+'/linha.jpg',im);F=[]
    for i in c[:40]:
        l=[X[int(np.clip(i+o,0,n-1))].copy() for o in np.round(np.array([-6,-4,-2,-1,0,1,3,6])*k30).astype(int)];cv2.putText(l[0],f'{i/fps:.2f}s',(4,18),0,.55,(0,255,255),2);l[4][:4]=(0,0,255);F.append(np.hstack(l))
    if F:cv2.imwrite(out+'/cortes.jpg',np.vstack(F),[1,88])
    print(open(out+'/relatorio.md').read());return R
def compara(a,b):
    A,B=json.load(open(a)),json.load(open(b));K=['fps','dur','bpm','cortes','plano_mediano','secos','transicao_mediana_quadros30','erro_corte_ataque_ms','claroes','inversoes_por_s','tela_por_s','luz','croma','quente','desvio_cor_entre_planos'];print(f"| medida | {A['video']} | {B['video']} |\n|---|---|---|");print('\n'.join(f'| {k} | {A[k]} | {B[k]} |' for k in K))
if __name__=='__main__':compara(*sys.argv[2:4]) if sys.argv[1]=='comparar' else estuda(sys.argv[1],sys.argv[2])
