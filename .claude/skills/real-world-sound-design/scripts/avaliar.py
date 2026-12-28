#!/usr/bin/env python3
"""Avaliação auditiva (obrigatória antes de entregar). avaliar.py mapa.json trilha.wav [saida_dir]
Mede o que dá pra medir, passa o segundo ouvido em cada camada e gera a ficha pra ouvido humano. Sai com código 1 se algo reprova."""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mixar as mx, ouvido as ov
from scipy import signal as sg
SR = mx.SR; db = lambda v: 20*np.log10(max(v, 1e-9)); rms = lambda x: float(np.sqrt((x**2).mean())) if len(x) else 0
def faixa(x, a, b): return sg.sosfilt(sg.butter(4, [a, b], 'bp', fs=SR, output='sos'), x.mean(1))
def main(mapa, wav, out=None):
    M = json.load(open(mapa)); base = os.path.join(os.path.dirname(os.path.abspath(mapa)), M.get('pasta', '')); D = os.path.splitext(wav)[0]+'_camadas'; out = out or os.path.dirname(os.path.abspath(wav)); R = []
    def r(ok, nome, txt): ok = None if ok is None else bool(ok); R.append((ok, nome, txt)); print({True: '✅', False: '❌', None: '⚠️ '}[ok], nome, '|', txt)
    x = mx.le(wav); I, L, P = mx.lufs(wav); alvo = M.get('lufs', -14)
    r(abs(I-alvo) <= 1, 'volume', f'{I} LUFS (alvo {alvo})'); r(P <= -1, 'pico real', f'{P} dBTP (máx. -1)'); r(L >= 3 or None, 'dinâmica', f'LRA {L} (menos de 3 = tudo no mesmo volume)')
    r(abs(len(x)/SR-M['dur']) < .1, 'duração', f'{len(x)/SR:.2f} s de {M["dur"]} s'); m = db(rms(x.mean(1)))-db(rms(x)); r(m > -4, 'soma em mono (celular)', f'perde {-m:.1f} dB')
    f = db(rms(sg.sosfilt(sg.butter(4, 300, 'hp', fs=SR, output='sos'), x, axis=0)))-db(rms(x)); r(f > -14, 'caixinha de celular', f'acima de 300 Hz sobra {f:.1f} dB do total')
    a = db(rms(faixa(x, 2500, 5500)))-db(rms(faixa(x, 120, 2500))); r(a < 0, 'aspereza 2,5 a 5,5 kHz', f'{a:.1f} dB contra o corpo')
    # licença e origem
    S = json.load(open(os.path.join(base, 'sons.json'))); us = sorted({e['arq'] for e in M['eventos']})
    for u in us:
        s = S.get(u); r(bool(s) and s['veredito'].startswith('OK') and (None if s and s.get('conferido') else True), 'licença '+u, (s['licenca']+' | '+s['autor']+(' | conferir: '+s['conferido'] if s.get('conferido') else '')) if s else 'SEM REGISTRO em sons.json')
    # repetição: mesmo trecho do mesmo arquivo tocado duas vezes
    E = M['eventos']; rep = []
    for i, p in enumerate(E):
        for q in E[i+1:]:
            if p['arq'] == q['arq'] and p['camada'] == q['camada']:
                s = min(p.get('de', 0)+p['dur'], q.get('de', 0)+q['dur'])-max(p.get('de', 0), q.get('de', 0))
                if s > .35*min(p['dur'], q['dur']): rep.append(f"{p['arq']} {p['em']}s e {q['em']}s")
    r(not rep, 'repetição', '; '.join(rep) or 'nenhum trecho repetido'); v = [e for e in E if not .92 <= e.get('vel', 1) <= 1.08]; r(not v, 'afinação', f'{len(v)} evento(s) com velocidade fora de 0,92 a 1,08 (som de brinquedo)' if v else 'todos perto do original')
    # sincronia: a subida mais forte da camada tem que cair na marca (tolerância 2 quadros)
    for e in E:
        if 'marca' not in e: continue
        c = mx.le(f"{D}/{e['camada']}.wav"); i = int((e['marca']-.25)*SR); s = c[max(0, i):i+int(.5*SR)].mean(1); h = np.array([rms(s[k:k+1440]) for k in range(0, len(s)-1440, 240)])
        t = (np.argmax(np.log(h[12:]+1e-3)-np.log(h[:-12]+1e-3))*240+720+1440)/SR+max(0, i)/SR; r(abs(t-e['marca']) <= .085, 'sincronia', f"{e['camada']} ({e.get('nota', e['arq'])}): imagem {e['marca']:.2f} s, som {t:.2f} s")
    # hierarquia e saltos
    j = int(.1*SR); C = {n[:-4]: mx.le(f'{D}/{n}') for n in sorted(os.listdir(D)) if n.endswith('.wav')}; V = np.array([db(rms(x[k:k+j])) for k in range(0, len(x)-j, j)])
    pl = float(np.percentile(V, 99)-np.median(V)); r(pl < 14, 'nada estourando', f'o momento mais alto passa {pl:.1f} dB do normal (máx. 14)'); bur = [round(k*.1, 1) for k in range(8, len(V)-8) if V[k] < -58]; r(not bur, 'buraco mudo', str(bur[:6]) if bur else 'o ambiente nunca some')
    print('\nCAMADAS (volume quando toca)'); 
    for n, c in C.items():
        q = np.array([db(rms(c[k:k+j])) for k in range(0, len(c)-j, j)]); q = q[q > -60]; print(f'  {n:12s} {np.median(q) if len(q) else -99:6.1f} dB, toca {len(q)/len(V):.0%} do tempo')
    print('\nSEGUNDO OUVIDO (o que a máquina acha que é)'); K = ov.modelo(); sint = set(M.get('sintetico', []))
    for n in list(C)+['MIX']:
        p = wav if n == 'MIX' else f'{D}/{n}.wav'; y = ov.le(p); w = 16000*4; e = [(float((y[k:k+w]**2).mean()), k) for k in range(0, max(1, len(y)-w), w//2)]; e = [k for v, k in sorted(e, reverse=True)[:3]]
        for k in sorted(e):
            z = ov.ouve(K, y[k:k+w], 5); print(f'  {n:10s} {k/16000:5.1f}s', ' · '.join(f'{a} {b:.0%}' for a, b in z)); ruim = [a for a, b in z[:2] if b > .25 and a.startswith(ov.RUIM)]+[a for a, b in z[:3] if b > .10 and a.startswith(ov.INTRUSO) and not M.get('aceita_vida')]
            if ruim and n not in sint and n != 'MIX': r(False, 'som que não devia estar ali', f'{n} em {k/16000:.1f} s: {ruim}')
    # ficha e desenho
    os.system(f"ffmpeg -v error -y -i '{wav}' -lavfi 'showspectrumpic=s=1800x420:legend=1:fscale=log:gain=2:stop=14000' '{out}/espectro.png'")
    ruins = [x for x in R if x[0] is False]; F = open(f'{out}/AVALIACAO-AUDITIVA.md', 'w')
    F.write('# Avaliação auditiva\n\n## 1. Medição\n\n'+'\n'.join(f"- {dict([(True,'✅'),(False,'❌'),(None,'⚠️')])[o]} **{n}**: {t}" for o, n, t in R)+'\n\n## 2. Ouvido humano (nota 1 a 5; menos de 4 em qualquer uma = volta pra mixagem)\n\nOuvir 3 vezes: celular na caixinha, fone, e **de olho fechado**.\n\n'+'\n'.join(f'- [ ] {q}: __' for q in (
        'De olho fechado, dá pra dizer que é um carro de verdade', 'Dá pra saber onde o carro está (longe, perto, passando)', 'O lugar soa como o lugar da imagem', 'Cada som cai junto com a imagem', 'Nenhum som chama atenção pra si', 'Nada se repete de um jeito que se perceba', 'O volume não assusta nem some no celular', 'Tirando o som, o vídeo piora muito'))+'\n')
    print('\nRESULTADO:', 'REPROVADO '+str([a[1] for a in ruins]) if ruins else 'passou na máquina; falta o ouvido humano (AVALIACAO-AUDITIVA.md)'); sys.exit(bool(ruins))
if __name__ == '__main__': main(*sys.argv[1:4])
