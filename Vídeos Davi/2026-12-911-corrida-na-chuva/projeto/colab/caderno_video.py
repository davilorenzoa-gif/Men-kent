"""caderno_video.py SHA SAIDA.ipynb   caderno do vídeo inteiro; pega cena.py e agua.py do GitHub nesse commit"""
import json, os, sys
aq = os.path.dirname(os.path.abspath(__file__)); cel = open(aq+'/celula_video.py').read().replace('@@SHA@@', sys.argv[1])
json.dump(dict(nbformat=4, nbformat_minor=0, metadata=dict(accelerator='GPU', colab=dict(name='911-video-inteiro.ipynb', gpuType='T4', provenance=[]), kernelspec=dict(name='python3', display_name='Python 3')), cells=[
    dict(cell_type='markdown', metadata={}, source='# 911 na chuva: vídeo inteiro\n1. Aperte o **play**.\n2. Aceite o acesso ao Google Drive (é onde os quadros ficam guardados, na pasta **911-video**).\n3. Escolha o **911-colab.zip**, o mesmo de antes. Só na primeira vez.\n4. Deixe a página aberta.\n\nSe cair, aperte o play de novo: continua de onde parou.'),
    dict(cell_type='code', execution_count=None, outputs=[], metadata=dict(cellView='form'), source=cel)]), open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
