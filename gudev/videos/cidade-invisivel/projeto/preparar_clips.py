#!/usr/bin/env python3
"""Baixa os clipes do Mixkit (licença grátis, uso comercial) e extrai só os trechos usados no filme.
Os clipes e os quadros NÃO vão pro repositório (repo público + licença do Mixkit proíbe redistribuir o clipe solto).

Uso: python3 preparar_clips.py [nome ...]      (sem nome = todos)
Precisa do modelo do Real-ESRGAN pros clipes 720p:
  python3 ../../../ferramentas/nitidez_ia.py modelo /tmp/esrgan.onnx   (uma vez) e ESRGAN=/tmp/esrgan.onnx
Saída: assets/clips/<nome>/00000.jpg … + assets/clips/meta.json
"""
import json, os, subprocess, sys, shutil, glob

AQUI = os.path.dirname(os.path.abspath(__file__))
CACHE = os.environ.get('CACHE', os.path.join(AQUI, 'cache'))
OUT = os.path.join(AQUI, 'assets', 'clips')
ESRGAN = os.environ.get('ESRGAN', '/tmp/esrgan.onnx')
NITIDEZ = os.path.join(AQUI, '..', '..', '..', 'ferramentas', 'nitidez_ia.py')

# id do Mixkit, resolução baixada
FONTES = {
    49878: 1080,  # big-city-at-night-from-an-aerial-shot (vertical)
    40654: 1080,  # night-panorama-of-the-skyscrapers-of-a-big-city (vertical)
    43236: 2160,  # male-barber-chairs
    41944: 2160,  # headlight-of-a-motorcycle-that-is-turned-on
    41927: 2160,  # many-motorcycles-parked-in-a-row-in-a-garage
    3432: 2160,   # narrow-avenue-at-night
    42343: 2160,  # movement-in-a-city-at-night-in-an-aerial-shot
    47298: 720,   # worker-using-a-metal-grinder-at-a-workshop
    47290: 720,   # worker-welding-metal-parts-in-a-workshop
    23280: 720,   # close-up-of-security-camera-and-smoke
    40746: 1080,  # night-walk-through-the-streets-of-a-big-city (vertical)
}

# nome: (id, início no clipe, duração, foco x do recorte vertical 0..1, modo)
# modo 'v' = recorte vertical 9:16 em tela cheia; 'cctv' = recorte 4:3 pequeno a 12 q/s (monitores)
TRECHOS = {
    'abertura':   (49878, 0.0, 6.0, .5, 'v'),
    'torres':     (40654, 5.6, 3.0, .5, 'v'),
    'barbearia':  (43236, 1.8, 1.6, .30, 'v'),
    'farol':      (41944, 0.0, 1.6, .26, 'v'),
    'esmeril':    (47298, 6.0, 1.6, .38, 'v'),
    'rua':        (3432, 0.3, 1.6, .64, 'v'),
    'camera':     (23280, 9.0, 1.8, .70, 'v'),
    'pulso':      (49878, 8.0, 2.0, .5, 'v'),
    'pulso2':     (42343, 2.0, 2.3, .45, 'v'),
    'farol_liga': (41944, 2.62, 1.6, .26, 'v'),
    'solda':      (47290, 3.80, 1.6, .45, 'v'),
    'rua2':       (3432, 5.9, 1.6, .64, 'v'),
    # monitores de vigilância
    'c_barbearia': (43236, 4.0, 3.0, .5, 'cctv'),
    'c_motos':     (41927, 1.0, 3.0, .5, 'cctv'),
    'c_esmeril':   (47298, 12.0, 3.0, .45, 'cctv'),
    'c_rua':       (3432, 2.0, 3.0, .6, 'cctv'),
    'c_solda':     (47290, 1.0, 3.0, .5, 'cctv'),
    'c_aereo':     (42343, 6.0, 3.0, .5, 'cctv'),
    'c_torres':    (40654, 1.0, 3.0, .5, 'cctv'),
    'c_calcada':   (40746, 7.0, 3.0, .5, 'cctv'),
    'c_farol':     (41944, 5.0, 3.0, .3, 'cctv'),
}


def sh(*a):
    subprocess.run(a, check=True)


def baixar(i):
    os.makedirs(CACHE, exist_ok=True)
    f = os.path.join(CACHE, f'{i}.mp4')
    if not os.path.exists(f) or os.path.getsize(f) < 10000:
        r = FONTES[i]
        sh('curl', '-s', '-L', '-m', '900', '-o', f, f'https://assets.mixkit.co/videos/{i}/{i}-{r}.mp4')
    return f


def info(f):
    o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,r_frame_rate',
                        '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip().split(',')
    n, d = o[2].split('/')
    return int(o[0]), int(o[1]), float(n) / float(d)


def main(nomes):
    meta_f = os.path.join(OUT, 'meta.json')
    meta = json.load(open(meta_f)) if os.path.exists(meta_f) else {}
    for nome in nomes:
        i, t0, dur, fx, modo = TRECHOS[nome]
        f = baixar(i)
        w, h, fps = info(f)
        d = os.path.join(OUT, nome)
        shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
        if modo == 'cctv':
            cw = min(w, int(h * 4 / 3))
            vf = f'crop={cw}:{h}:{int((w - cw) * fx)}:0,scale=480:360,fps=12'
            sh('ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(dur), '-i', f, '-vf', vf, '-q:v', '4', f'{d}/%05d.jpg')
            fps = 12
        else:
            cw = min(w, round(h * 9 / 16))
            x = int((w - cw) * fx)
            if h >= 1080:
                vf = f'crop={cw}:{h}:{x}:0' + (',scale=1080:1920:flags=lanczos' if h < 1920 or h > 2160 else '')
                sh('ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(dur), '-i', f, '-vf', vf, '-q:v', '3', f'{d}/%05d.jpg')
            else:  # 720p: recorte + Real-ESRGAN 4x → 1080 de largura
                tmp = d + '_tmp'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
                sh('ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(dur), '-i', f, '-vf', f'crop={cw}:{h}:{x}:0', f'{tmp}/%05d.png')
                sh(sys.executable, NITIDEZ, 'quadros', ESRGAN, tmp, d, '1080')
                shutil.rmtree(tmp)
        n = len(glob.glob(f'{d}/*.jpg'))
        # nome dos arquivos começa em 00001 (ffmpeg); guardamos n e fps
        meta[nome] = {'fps': fps, 'n': n, 'src': i}
        print(nome, n, 'quadros', f'{fps:.3f} q/s')
        json.dump(meta, open(meta_f, 'w'), indent=1)


if __name__ == '__main__':
    main(sys.argv[1:] or list(TRECHOS))
