#@title Aperte o play  ▶
QUALIDADE = 256 #@param {type:"integer"}
import os, subprocess, sys, zipfile, time
B = '/content/c911'; os.makedirs(B+'/fotos', exist_ok=True); os.chdir(B); os.environ['PWD'] = B
FOTOS = [(2, 50), (4, 40), (1, 40), (6, 30), (3, 30), (5, 40)]
if subprocess.run('nvidia-smi -L', shell=True).returncode:
    raise SystemExit('Sem placa de vídeo. Menu "Ambiente de execução" > "Alterar o tipo de ambiente de execução" > escolha "GPU T4" > Salvar, e aperte o play de novo.')
from google.colab import files
from IPython.display import Image, display
if not os.path.exists('cena.py'):
    print('Escolha o arquivo 911-colab.zip:'); up = files.upload()
    zs = [n for n in up if n.endswith('.zip')]
    if not zs: raise SystemExit('Faltou o 911-colab.zip. Aperte o play de novo e escolha ele.')
    zipfile.ZipFile(zs[0]).extractall('.')
def roda(c, erro):
    r = subprocess.run(c, shell=True, capture_output=True, text=True)
    if r.returncode: print((r.stdout+r.stderr)[-1500:]); raise SystemExit(erro)
t0 = time.time(); V = 'blender-4.5.17-linux-x64'
if not os.path.exists(V+'/blender'):
    print('Baixando o Blender...', flush=True)
    roda('apt-get -qq update; apt-get -qq install -y libxi6 libxxf86vm1 libxfixes3 libxrender1 libgl1 libxkbcommon0 libsm6 libegl1 xz-utils', 'Não instalou as bibliotecas. Mande um print pro Claude.')
    roda(f'curl -sfL https://download.blender.org/release/Blender4.5/{V}.tar.xz | tar xJ', 'O Blender não baixou. Aperte o play de novo.')
print('Baixando árvores, asfalto e céu...', flush=True); roda(f'{sys.executable} baixa.py .', 'Um cenário não baixou. Aperte o play de novo.')
if not os.path.exists('carro.blend'): print('Montando o carro...', flush=True); roda(f'{V}/blender -b {B}/carro_mat.blend -P {B}/monta_carro.py -- {B}/carro.glb {B}/tmp.blend && mv tmp.blend carro.blend', 'O carro não montou. Mande um print pro Claude.')
print('Preparado em %.0f min. Agora as fotos (a primeira demora mais).' % ((time.time()-t0)/60), flush=True)
env = dict(os.environ, AM=str(QUALIDADE), CEU=B+'/ceu.hdr', PH=B+'/ph', GPU='1'); feitas = []
for c, q in FOTOS:
    f = f'fotos/{c}/{q:04d}.jpg'
    if not os.path.exists(f):
        r = subprocess.run([V+'/blender', '-b', B+'/carro.blend', '-P', B+'/cena.py', '--', f'{B}/fotos/{c}', str(c), str(q), str(q+1), '1', '1080'], env=env, capture_output=True, text=True); s = r.stdout+r.stderr
        print('\n'.join(l for l in s.splitlines() if l.startswith(('PLACA', 'FOTO', 'SEM PLACA')))); open('fotos/tempos.txt', 'a').write('\n'.join(l for l in s.splitlines() if l.startswith(('PLACA', 'FOTO')))+'\n')
        if not os.path.exists(f): print(s[-1500:]); print('A foto da cena', c, 'falhou. Mande um print pro Claude.'); continue
    display(Image(f, width=360)); feitas.append(f)
with zipfile.ZipFile('911-fotos.zip', 'w') as z: [z.write(f, f.replace('fotos/', 'cena').replace('/', '-')) for f in feitas]; os.path.exists('fotos/tempos.txt') and z.write('fotos/tempos.txt', 'tempos.txt')
print(len(feitas), 'de', len(FOTOS), 'fotos prontas em %.0f min. Mande o 911-fotos.zip pro Claude.' % ((time.time()-t0)/60)); files.download('911-fotos.zip')
