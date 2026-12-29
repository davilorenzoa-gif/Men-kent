"""pacote.py PH CEU.hdr PASTA_COM_CARRO SAIDA   monta 911-colab.zip + 911-teste-colab.ipynb"""
import json, sys, os, hashlib, shutil, subprocess, zipfile
ph, ceu, pasta, sai = sys.argv[1:]; aq = os.path.dirname(os.path.abspath(__file__)); L = []; md = lambda f: hashlib.md5(open(f, 'rb').read()).hexdigest()
for a, r in (('asphalt_track', '2k'), ('forrest_ground_01', '2k'), ('concrete_road_barrier_02', '1k'), ('fir_tree_01', '1k')):
    b = json.load(open(f'{ph}/{a}.json'))['blend'][r]['blend']
    for n, x in [(a+'.blend', b)]+list(b['include'].items()):
        f = f'{ph}/{a}/{n}'; assert md(f) == x['md5'], f; L.append(dict(arq=f'ph/{a}/{n}', url=x['url'], md5=x['md5']))
L.append(dict(arq='ceu.hdr', url='https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/%s/belfast_sunset_puresky_%s.hdr' % (('2k',)*2), md5=md(ceu)))
json.dump(L, open(pasta+'/lista.json', 'w'), indent=0)
for f in ('agua.py', 'monta_carro.py', 'baixa.py'): shutil.copy(f'{aq}/{f}', pasta)
subprocess.run([sys.executable, aq+'/cena_gpu.py', aq+'/../corrida_real.py', pasta+'/cena.py'], check=True)
with zipfile.ZipFile(sai+'/911-colab.zip', 'w', zipfile.ZIP_DEFLATED) as z: [z.write(f'{pasta}/{f}', f) for f in ('carro.glb', 'carro_mat.blend', 'cena.py', 'agua.py', 'monta_carro.py', 'baixa.py', 'lista.json')]
cel = open(aq+'/celula.py').read(); md_ = lambda s: dict(cell_type='markdown', metadata={}, source=s)
json.dump(dict(nbformat=4, nbformat_minor=0, metadata=dict(accelerator='GPU', colab=dict(name='911-teste-colab.ipynb', gpuType='T4', provenance=[]), kernelspec=dict(name='python3', display_name='Python 3')), cells=[
    md_('# 911 na chuva: teste com placa de vídeo\n1. Aperte o **play** aqui embaixo.\n2. Quando aparecer o botão de escolher arquivo, mande o **911-colab.zip**.\n3. Deixe esta página aberta. Cada foto aparece quando fica pronta e, no fim, baixa o **911-fotos.zip**: mande ele pro Claude.\n\nSe parar no meio, aperte o play de novo: ele continua de onde parou.'),
    dict(cell_type='code', execution_count=None, outputs=[], metadata=dict(cellView='form'), source=cel)]), open(sai+'/911-teste-colab.ipynb', 'w'), ensure_ascii=False, indent=1)
