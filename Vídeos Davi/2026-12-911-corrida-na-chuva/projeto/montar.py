"""python3 montar.py QUADROS SAIDA.mp4 [passo]   Junta os 5 planos nos cortes do mapa.py.
Se existir ../do-flow/N.mp4 (o clipe N que voltou do Google Flow), ele entra no lugar do 3D. Também gera os guias em ../guias-pro-flow/."""
import subprocess, sys, os
Q, SAI = sys.argv[1:3]; PAS = int(sys.argv[3]) if len(sys.argv) > 3 else 1; AQ = os.path.dirname(os.path.abspath(__file__))
TRECHO = {1: (.4, 3.3), 2: (.4, 3.6), 3: (.4, 3.2), 4: (.4, 3.6), 5: (.75, 2.3)}
ff = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
os.makedirs(AQ+'/../guias-pro-flow', exist_ok=True); W, H = 1080, 1920; ent, fil = [], []
for k, (n, (de, dur)) in enumerate(TRECHO.items()):
    ia = f'{AQ}/../do-flow/{n}.mp4'; g = f'{AQ}/../guias-pro-flow/{n}.mp4' if PAS == 1 else f'{SAI}.g{n}.mp4'
    ff('-framerate', str(24/PAS), '-pattern_type', 'glob', '-i', f'{Q}/{n}/*.jpg', '-vf', 'scale=720:1280:flags=lanczos,fps=24', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', g)
    ent += ['-i', ia if os.path.exists(ia) else g]
    fil.append(f'[{k}:v]fps=24,trim=start={de}:duration={dur},setpts=PTS-STARTPTS,scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},setsar=1[v{k}]')
sum_ = ''.join(f'[v{k}]' for k in range(5))
ff(*ent, '-i', sys.argv[4] if len(sys.argv) > 4 else 'som.wav', '-filter_complex', ';'.join(fil)+f';{sum_}concat=n=5:v=1[v]', '-map', '[v]', '-map', '5:a', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-t', '16', '-movflags', '+faststart', SAI)
