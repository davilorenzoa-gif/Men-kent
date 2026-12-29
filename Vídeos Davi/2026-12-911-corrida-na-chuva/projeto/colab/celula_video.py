#@title Aperte o play  ▶
QUALIDADE = 128 #@param {type:"integer"}
import os, subprocess, sys, zipfile, time, shutil, glob, urllib.request
VERSAO = '@@SHA@@'; REPO = 'https://raw.githubusercontent.com/davilorenzoa-gif/Men-kent/'+VERSAO+'/V%C3%ADdeos%20Davi/2026-12-911-corrida-na-chuva/projeto/colab/'
B = '/content/c911v'; DR = '/content/drive/MyDrive/911-video'; os.makedirs(B, exist_ok=True); os.chdir(B); os.environ['PWD'] = B
CENAS = [(5, 65), (6, 60), (2, 93), (4, 76), (3, 76), (1, 81)]; TOTAL = sum(n for _, n in CENAS)
if subprocess.run('nvidia-smi -L', shell=True).returncode:
    raise SystemExit('Sem placa de vídeo. Menu "Ambiente de execução" > "Alterar o tipo de ambiente de execução" > escolha "GPU T4" > Salvar, e aperte o play de novo.')
from google.colab import files, drive
from IPython.display import Image, display
print('O Google vai pedir permissão pra salvar os quadros no seu Drive (pasta 911-video).', flush=True); drive.mount('/content/drive'); os.makedirs(DR, exist_ok=True)
if not os.path.exists('carro.glb'):
    if not os.path.exists(DR+'/911-colab.zip'):
        print('Escolha o arquivo 911-colab.zip (o mesmo de antes):', flush=True); up = files.upload(); zs = [n for n in up if n.endswith('.zip')]
        if not zs: raise SystemExit('Faltou o 911-colab.zip. Aperte o play de novo e escolha ele.')
        if 'carro.glb' not in zipfile.ZipFile(zs[0]).namelist(): raise SystemExit('Esse não é o 911-colab.zip. Aperte o play de novo e escolha o certo.')
        shutil.copy(zs[0], DR+'/911-colab.zip')
    zipfile.ZipFile(DR+'/911-colab.zip').extractall('.')
for f in ('cena.py', 'agua.py'): urllib.request.urlretrieve(REPO+f, f)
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
env = dict(os.environ, AM=str(QUALIDADE), CEU=B+'/ceu.hdr', PH=B+'/ph', GPU='1')
prontos = lambda: sum(len(glob.glob(f'{DR}/cena{c}/*.jpg')) for c, _ in CENAS)
print('Já prontos no Drive: %d de %d quadros.' % (prontos(), TOTAL), flush=True); t1 = time.time(); novos = 0
def guarda(c, i):
    """copia pro Drive com outro nome e só então renomeia: quadro cortado no meio nunca conta como pronto"""
    a, d = f'{B}/q/{c}/{i:04d}.jpg', f'{DR}/cena{c}/{i:04d}.jpg'; shutil.copy(a, d+'.tmp'); os.replace(d+'.tmp', d)
for c, n in CENAS:
    os.makedirs(f'{DR}/cena{c}', exist_ok=True); shutil.rmtree(f'q/{c}', ignore_errors=True); os.makedirs(f'q/{c}'); seguidas = 0
    while True:
        falta = [i for i in range(n) if not os.path.exists(f'{DR}/cena{c}/{i:04d}.jpg')]
        if not falta: break
        for i in range(n):                                                      # quadro que já está no Drive: marca pro Blender pular
            if i not in falta: open(f'q/{c}/{i:04d}.jpg', 'w').write('pronto')
        antes = len(falta); fim = []
        p = subprocess.Popen([V+'/blender', '-b', B+'/carro.blend', '-P', B+'/cena.py', '--', f'{B}/q/{c}', str(c), str(falta[0]), str(n), '1', '1080'], env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors='replace')
        for l in p.stdout:
            fim = (fim+[l])[-25:]
            if l.startswith('FOTO'):
                i = int(l.split()[2]); guarda(c, i); novos += 1; k = prontos(); s = (time.time()-t1)/novos
                print('cena %d  quadro %d/%d  |  %d de %d prontos  |  %.0f s por quadro, faltam ~%.1f h' % (c, i+1, n, k, TOTAL, s, (TOTAL-k)*s/3600), flush=True)
                if novos % 25 == 1: display(Image(f'q/{c}/{i:04d}.jpg', width=240))
        p.wait(); falta = [i for i in range(n) if not os.path.exists(f'{DR}/cena{c}/{i:04d}.jpg')]
        for i in falta: os.path.exists(f'q/{c}/{i:04d}.jpg') and os.remove(f'q/{c}/{i:04d}.jpg')
        seguidas = seguidas+1 if len(falta) == antes else 0
        if seguidas == 3: print(''.join(fim)[-1500:]); print('A cena', c, 'travou 3 vezes. Mande um print pro Claude. Seguindo pra próxima.', flush=True); break
    parte, tam, z = 0, 1e12, None                                               # pacotes de até 20 MB, pra caber na conversa
    if all(os.path.exists(f'{DR}/cena{c}/{i:04d}.jpg') for i in range(n)):
        for i in range(n):
            f = f'{DR}/cena{c}/{i:04d}.jpg'; t = os.path.getsize(f)
            if tam+t > 20e6: z and z.close(); parte += 1; tam = 0; z = zipfile.ZipFile(f'{DR}/cena{c}-parte{parte}.zip', 'w')
            z.write(f, f'cena{c}-{i:04d}.jpg'); tam += t
        z.close(); print('CENA', c, 'PRONTA:', parte, 'zip(s) na pasta 911-video do Drive.', flush=True)
print('%d de %d quadros prontos. Baixe os zips da pasta 911-video do Drive e mande pro Claude.' % (prontos(), TOTAL))
