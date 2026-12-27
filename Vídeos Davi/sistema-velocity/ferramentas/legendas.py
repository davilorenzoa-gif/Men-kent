"""Ouve a fala e escreve as legendas com o tempo de cada palavra (Whisper). legendas.py <video> <saida.json> [idioma] [modelo]
Colar o resultado em "textos" do JSON da edição. Conferir sempre: erra nome proprio e giria, e em musica cantada inventa."""
import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
a=sys.argv;x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',a[1],'-vn','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,'i2').astype('f4')/32768
s,_=WhisperModel(a[4] if len(a)>4 else 'small',device='cpu',compute_type='int8').transcribe(x,language=a[3] if len(a)>3 else None,word_timestamps=True,vad_filter=True);O=[]
for q in s:
    P=[(w.word.strip(),round(float(w.start),2),round(float(w.end),2)) for w in q.words]
    for i in range(0,len(P),6):
        b=P[i:i+6];k=(len(b)+1)//2;L=[' '.join(w[0] for w in z).upper().strip('.,') for z in(b[:k],b[k:]) if z]
        O.append(dict(tipo='curva',t=max(0,b[0][1]-.05),ate=round(b[-1][2]+.45,2),linhas=L,segue='olho',dy=.4,tam=50,palavras=b))
for u,v in zip(O,O[1:]):u['ate']=round(min(u['ate'],v['t']),2)
for u in O:u['t']=round(u['t'],2)
json.dump(O,open(a[2],'w'),ensure_ascii=False,indent=1);[print(o['t'],o['ate'],o['linhas']) for o in O]
