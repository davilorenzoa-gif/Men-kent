# compasso e forca dos golpes de cada video do Marcin
import numpy as np,subprocess,glob
from scipy.signal import butter,sosfiltfilt
from multiprocessing import Pool
def f(p):
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-vn','-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout,'f4'); o=[p[-23:-4]]
    N={}
    for n,a,b in(('g',35,140),('m',300,2500),('a',4000,10000)):
        z=np.abs(sosfiltfilt(butter(3,[a,b],'band',fs=22050,output='sos'),y)); z=z[:len(z)//110*110].reshape(-1,110).mean(1); z=np.convolve(z,np.ones(3)/3,'same'); d=np.maximum(0,z[6:]-z[:-6]); N[n]=d/np.percentile(d,99.5)
    t=(np.arange(len(N['g']))+3)*110/22050; s=N['g']+N['m']+.6*N['a']
    ac=s-s.mean(); L=np.arange(50,260); r=np.array([(ac[l:]*ac[:-l]).mean() for l in L]); q=L[np.argsort(-r)[:1]]*110/22050
    pk=[i for i in range(8,len(s)-8) if s[i]==s[i-8:i+9].max() and s[i]>.9]
    o.append('periodo %.3f'%q[0]); o.append(' '.join(f"{t[i]:.2f}{''.join(n for n in 'gma' if N[n][max(0,i-4):i+5].max()>.55)}" for i in pk)); return '\n'.join(o)
if __name__=='__main__':
    with Pool(4) as p: [print(x) for x in p.map(f,sorted(glob.glob('mf/*.mp4')))]
