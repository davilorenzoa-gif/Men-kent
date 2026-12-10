#!/usr/bin/env python3
"""Tira a música do vídeo de referência (edit do TikTok de @frizzaudioz) e grava audio/gabriela.js.
Uso: python3 sites/katseye-daniela/ferramentas/preparar_audio.py <video.mp4>
Corta 0 a 19,2 s (depois disso é a vinheta do TikTok), AAC 128k, base64 num JS.
A música é de terceiros: fica fora do repositório (.gitignore).
Ritmo medido: 144,65 bpm, padrão 3-3-2 em colcheias, fase 0,59 s (BPM/FASE no index.html).
"""
import base64, os, subprocess, sys, tempfile
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(os.path.join(raiz, 'audio'), exist_ok=True)
tmp = os.path.join(tempfile.mkdtemp(), 'g.m4a')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sys.argv[1], '-vn', '-t', '19.2', '-af', 'afade=t=out:st=18.7:d=0.5', '-c:a', 'aac', '-b:a', '128k', tmp], check=True)
open(os.path.join(raiz, 'audio', 'gabriela.js'), 'w').write('window.GABRIELA_B64="' + base64.b64encode(open(tmp, 'rb').read()).decode() + '";')
print('ok')
