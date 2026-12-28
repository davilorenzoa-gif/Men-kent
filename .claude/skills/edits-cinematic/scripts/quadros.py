"""Extrai amostras locais de um trecho curto sem alterar o vídeo."""
import argparse
from pathlib import Path
import math
import shutil
import subprocess
import tempfile

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('video', type=Path)
    p.add_argument('inicio', type=float)
    p.add_argument('duracao', type=float)
    p.add_argument('fps', type=int, nargs='?', default=10)
    a = p.parse_args()
    if not a.video.is_file():
        p.error("Arquivo de vídeo não encontrado.")
    if not math.isfinite(a.inicio) or a.inicio < 0 or not 0 < a.duracao <= 60:
        p.error("Use início não negativo e duração maior que zero e de até 60 segundos.")
    if not 1 <= a.fps <= 60 or a.fps * a.duracao > 120:
        p.error("Escolha de 1 a 60 fps, com no máximo 120 imagens no total.")
    exe = shutil.which('ffmpeg')
    if not exe:
        p.error("É preciso instalar o FFmpeg e disponibilizá-lo no PATH.")
    out = Path(tempfile.mkdtemp(prefix='quadros-',dir=str(Path.cwd())))
    subprocess.run([exe, '-nostdin','-v','error','-n','-protocol_whitelist','file',
                    '-ss',str(a.inicio),'-i',str(a.video.resolve()),'-t',str(a.duracao),
                    '-map','0:v:0','-an','-vf',
                    f'fps={a.fps},scale=512:512:force_original_aspect_ratio=decrease',
                    '-frames:v',str(math.ceil(a.duracao*a.fps)), '-q:v','2',
                    str(out/'img-%04d.jpg')], check=True)
    files = sorted(out.glob('img-*.jpg'))
    if not files:
        p.error("Sem quadros no intervalo. Confira o início e a duração.")
    for i,f in enumerate(files):
        f.rename(out/f'{i:03d}_{a.inicio+i/a.fps:.3f}s.jpg')
    print(f'{len(files)} imagens em {out}')

if __name__ == '__main__':
    main()
