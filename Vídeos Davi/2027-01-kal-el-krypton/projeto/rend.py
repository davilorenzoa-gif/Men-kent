import sys,os,subprocess; from multiprocessing import Pool
a=sys.argv[1:]; sys.argv=sys.argv[:1]
from motor import quadro,W,N,B
def parte(j):
    k,n0,n1,o=j; p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{W} -r 60 -i - -c:v libx264 -preset {"medium" if W>600 else "veryfast"} -crf {15 if W>600 else 18} -threads 1 -pix_fmt yuv420p -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 {o}.{k:03d}.mp4',shell=True,stdin=-1)
    for n in range(n0,n1): p.stdin.write(quadro(n).tobytes())
    p.stdin.close(); assert p.wait()==0; return k
if __name__=='__main__':
    o=os.path.abspath(a[0]); n0,n1=(int(a[1]),int(a[2])) if len(a)>2 else (0,N); T=60; J=[(i,x,min(x+T,n1),o) for i,x in enumerate(range(n0,n1,T))]; F=[j for j in J if not os.path.exists(f'{o}.{j[0]:03d}.mp4')]; print(len(F),'partes a fazer',flush=True)
    with Pool(4) as p:
        for k in p.imap_unordered(parte,F): print(k,end=' ',flush=True)
    open(o+'.txt','w').write(''.join(f"file '{o}.{i:03d}.mp4'\n" for i,*_ in J))
    subprocess.run(f'ffmpeg -v error -y -f concat -safe 0 -i {o}.txt -ss {n0/60} -i {B}/ref/orig.mp4 -map 0:v -map 1:a -c copy -t {(n1-n0)/60} -movflags +faststart {o}.mp4',shell=True,check=True)
    for i,*_ in J: os.remove(f'{o}.{i:03d}.mp4')
