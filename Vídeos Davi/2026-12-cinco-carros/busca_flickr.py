import sys,re,json,time,urllib.request,urllib.parse,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor as X
UA={'User-Agent':'Mozilla/5.0 (compatible; photo-study/1.0)'}
def g(u):
    for k in range(2):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read()
        except Exception as e:x=e;time.sleep(3)
    print('ERRO',str(x)[:60],u[:80]);return b''
def mini(i):
    im=cv2.imdecode(np.frombuffer(g(i['n']) or b'0',np.uint8),1);c=np.zeros((180,240,3),np.uint8)
    if im is not None:s=min(240/im.shape[1],180/im.shape[0]);im=cv2.resize(im,None,fx=s,fy=s,interpolation=3);c[:im.shape[0],:im.shape[1]]=im
    return c
for a in sys.argv[1:]:
    nome,q=a.split('=',1);h=g('https://www.flickr.com/search/?'+urllib.parse.urlencode(dict(text=q,license='4,5,9,10',sort='relevance'))).decode('utf8','ignore')
    L=[];vis=set()
    for sv,pid,sec in re.findall(r'live\.staticflickr\.com\\?/(\d+)\\?/(\d+)_([0-9a-f]+)',h):
        if pid not in vis:vis.add(pid);L.append(dict(id=pid,sv=sv,sec=sec,n=f'https://live.staticflickr.com/{sv}/{pid}_{sec}_n.jpg'))
    L=L[:28];json.dump(L,open(f't/{nome}.json','w'))
    with X(4) as e:T=list(e.map(mini,L))
    for k,c in enumerate(T):cv2.putText(c,str(k),(3,16),0,.55,(0,255,0),2)
    while len(T)%7:T.append(np.zeros((180,240,3),np.uint8))
    if T:cv2.imwrite(f't/{nome}.jpg',np.vstack([np.hstack(T[j:j+7]) for j in range(0,len(T),7)]))
    print(nome,len(L));time.sleep(2)
