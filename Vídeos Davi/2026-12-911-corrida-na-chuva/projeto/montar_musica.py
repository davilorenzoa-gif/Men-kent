"""montar_musica.py QUADROS som.wav SAIDA.mp4 [crf]   Junta as 6 cenas nos cortes do mapa_musica.py (24 q/s)."""
import os, subprocess, sys, shutil, tempfile
Q, SOM, SAI = sys.argv[1:4]; CRF = sys.argv[4] if len(sys.argv) > 4 else '17'; CENAS = [(1, 0, 81), (2, 0, 93), (3, 0, 76), (4, 0, 76), (5, 1, 44), (6, 0, 68)]; T = tempfile.mkdtemp(); n = 0
for c, de, q in CENAS:
    for i in range(de, de+q): os.symlink(os.path.abspath(f'{Q}/{c}/{i:04d}.jpg'), f'{T}/{n:05d}.jpg'); n += 1
print(n, 'quadros', n/24, 's')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', T+'/%05d.jpg', '-i', SOM, '-vf', f'fade=t=out:st={n/24-.6}:d=0.6,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF, '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-t', str(n/24), '-movflags', '+faststart', SAI], check=True); shutil.rmtree(T)
