# monta mapa.json da trilha: cada som num acontecimento da imagem (24 q/s; quadro f aparece em (f-1)/24 s)
import json,os,subprocess,numpy as np
from scipy import signal as sg
D=os.path.dirname(os.path.abspath(__file__)); G=json.load(open(os.environ.get('GRANOLA',D+'/../projeto/granola.json'))); E=[]
def ev(cam,arq,em,de,dur,g,pan=0,**k): E.append(dict(camada=cam,arq=arq,em=round(em,3),de=round(de,3),dur=round(dur,3),ganho=round(g,1),pan=[[0,round(pan,2)],[20,round(pan,2)]],**k))
def le(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+'/sons/'+p,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,'f4')
def pico(p,a,b):  # instante exato da batida dentro da gravação
    x=np.abs(le(p)[int(a*48000):int(b*48000)]); i=int(np.argmax(x)); lim=x[i]*.25; j=i
    while j>0 and x[max(0,j-480):j].max(initial=0)>lim: j-=48
    return a+j/48000
def bate(cam,arq,t,a,b,antes,dur,g,pan=0,nota=None,**k):
    p=pico(arq,a,b); ev(cam,arq,t-antes,p-antes,dur,g,pan,**k)
    if nota: E[-1].update(marca=round(t,3),nota=nota)
MASSA='archive-aporee-26764-30871.WAV'; CEREAL='mixkit-130.mp3'; TIGELA='cereal-shredded-wheat.ogg'; f=lambda q:(q-1)/24
# cozinha de verdade por baixo (os trechos entre uma batida e outra da massa)
for em,de,d in ((0,22.2,4.0),(3.7,28.2,3.4),(6.8,16.0,3.4)): ev('ambiente',MASSA,em,de,d,0,fade=[.3 if em else .05,.3],eq=dict(hp=220,lp=6000))
# açaí: massa pesada e macia batendo + um molhado curto por cima
bate('acai',MASSA,f(24.4),14.9,15.6,.03,.55,-4,0,'açaí cai no copo',fade=[.01,.25],eq=dict(hp=45,lp=2600))
bate('acai','mixkit-385.mp3',f(24.6),0,.3,.02,.9,-13,0,fade=[.01,.4],eq=dict(hp=150,lp=2600))
bate('acai','mixkit-1886.mp3',f(28),.3,.5,.05,.4,-22,0,fade=[.02,.2],eq=dict(hp=200,lp=3000))
# calda grossa: líquido real, sem o agudo da água; some quando o fio acaba (3,4 s)
ev('calda','mixkit-1310.mp3',1.38,.45,2.25,-9,0,fade=[.12,.6],eq=dict(hp=140,lp=950)); E[-1]['pan']=[[1.38,0],[1.75,-.25],[2.1,.3],[2.6,-.3],[3.0,.2],[3.4,0]]
ev('calda','mixkit-142.mp3',2.0,.35,1.3,-10,0,fade=[.3,.6],eq=dict(hp=120,lp=750))
# frutas: 4 pousos macios, cada um com outro som
bate('frutas','mixkit-753.mp3',f(106),0,.2,.015,.30,-10,-.22,'morango 1',fade=[.005,.15],eq=dict(hp=90,lp=2200))
bate('frutas','mixkit-3058.mp3',f(113),0,.2,.015,.32,-20,-.03,'morango 2',fade=[.005,.18],eq=dict(hp=90,lp=2000))
bate('frutas',MASSA,f(121),26.9,27.5,.02,.28,-13,.16,'banana 1',fade=[.005,.18],eq=dict(hp=110,lp=1900))
bate('frutas',MASSA,f(129),20.9,21.6,.02,.30,-11,.25,'banana 2',fade=[.005,.18],eq=dict(hp=90,lp=1700))
# granola: um grão de cereal seco crocante (gravação real, sem louça) pra CADA pedaço, no quadro em que ele encosta (trechos nunca repetidos)
x=le(CEREAL); y=sg.sosfilt(sg.butter(2,700,'hp',fs=48000,output='sos'),x); h=240; n=len(y)//h; r=np.sqrt((y[:n*h].reshape(n,h)**2).mean(1)); on=[]
FA=[(.15,12.2)]
sub=np.array([r[i]/(r[max(0,i-5):i].mean()+1e-5) if i else 0 for i in range(n)])
for i in np.argsort(-sub*np.sqrt(r)):
    t=i*h/48000
    if any(a<t<b for a,b in FA) and all(abs(t-o[0])>.052 for o in on): on.append((t,float(r[i:i+6].max())))
    if len(on)>=len(G): break
print('grãos',len(on),'pedaços',len(G)); rng=np.random.default_rng(4); on=[on[i] for i in rng.permutation(len(on))]
P=[]
for k,m in G.items():
    z=[q[2][3] for q in m]; v=[z[i]-z[i+1] for i in range(len(z)-1)]; im=int(np.argmax(v)); P.append(((128+im)/24,m[-1][0][3],z[-1]<.3))
P.sort(); med=np.median([o[1] for o in on])
for i,(t,px,mesa) in enumerate(P[:len(on)]):
    o,a=on[i]; g=20*np.log10(med/max(a,1e-4))*.75+rng.uniform(-3,2)
    # no açaí é abafado; na mesa é seco e mais claro
    ev('mesa' if mesa else 'granola',CEREAL,t-.006,o-.006,.12 if mesa else .07,g+(1 if mesa else 0),max(-.6,min(.6,px*1.1)),fade=[.003,.045],eq=dict(hp=260,lp=8500 if mesa else 5500))
    if i<2: E[-1]['ganho']+=3
    if i==1: E[-1].update(marca=round(t,3),nota='2º pedaço de granola')  # o 1º é mais baixo; o medidor acha o maior salto
# por baixo, o peso surdo do despejo (só o grave, sem o tinido da tigela)
ev('corpo',TIGELA,5.62,6.05,1.95,0,0,fade=[.3,.5],eq=dict(hp=180,lp=480))
M=dict(dur=10,lufs=-18,pasta='sons',fade_fim=.35,camadas=dict(ambiente=dict(ganho=-8.5),acai=dict(ganho=-2),calda=dict(ganho=-1,comp=[-24,2.5]),frutas=dict(ganho=3),granola=dict(ganho=1),mesa=dict(ganho=-1),corpo=dict(ganho=-16)),eventos=E,aceita_vida=False)
json.dump(M,open(D+'/mapa.json','w'),ensure_ascii=False,indent=1)
