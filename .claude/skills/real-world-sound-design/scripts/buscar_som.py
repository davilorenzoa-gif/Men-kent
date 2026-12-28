#!/usr/bin/env python3
"""Procura e baixa GRAVAÇÃO REAL com licença conferida.
  buscar_som.py buscar "Porsche 992" [--fonte commons|archive|bigsoundbank|mixkit]
  buscar_som.py ver "File:....opus"                          licença, autor, revisão
  buscar_som.py baixar "File:....opus" pasta/ --uso "motor externo"      (commons)
  buscar_som.py baixar archive:<id> pasta/ --uso "ambiente de túnel"
  buscar_som.py baixar mixkit:1538 pasta/ --uso "vento" | bigsoundbank:0123
  buscar_som.py creditos pasta/                              imprime a linha de crédito da legenda
Tudo que baixa entra em pasta/sons.json (origem, autor, licença, hash). Sem licença clara = não baixa.
Freesound: o robots.txt deles proíbe robô. Só com chave da API oficial (FREESOUND como segredo de rede) ou o Davi baixando."""
import sys, json, time, re, html, hashlib, os, urllib.request, urllib.parse, urllib.error, argparse
UA = {'User-Agent': 'SoundDesignTool/1.0 (python-urllib)'}
def pega(url, tent=3):
    esp = 4
    for i in range(tent):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or i == tent-1: raise
            t = e.headers.get('Retry-After', ''); t = int(t) if t.isdigit() else esp
            if t > 60: sys.exit(f'{urllib.parse.urlsplit(url).netloc} pediu {t} s de pausa: esperar esse tempo e tentar UMA vez (insistir aumenta a espera)')
            time.sleep(t); esp = min(esp*2, 30)
def limpo(s): return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', str(s or '')))).strip()
def julga(l):
    """(veredito, crédito obrigatório?)"""
    u = (l or '').upper().replace('-', ' ')
    if not u: return 'REPROVADO: sem licença', False
    if re.search(r'\bNC\b|NONCOMMERCIAL|\bND\b|NODERIV|GFDL|FAIR', u): return 'REPROVADO: '+l, False
    if re.search(r'\bSA\b|SHAREALIKE', u): return 'EVITAR (SA obriga a liberar o derivado): '+l, True
    if re.search(r'CC ?0|PUBLIC DOMAIN|ZERO|PUBLICDOMAIN', u): return 'OK livre', False
    if re.search(r'CC BY|LICENSES/BY/', u): return 'OK com crédito: '+l, True
    return 'CONFERIR À MÃO: '+l, True
def api(**k):
    k.update(action='query', format='json', formatversion=2)
    for _ in range(3):
        d = json.loads(pega('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(k)))
        if 'too-busy' in str(d.get('error', '')): time.sleep(5); continue
        return d.get('query', {}).get('pages', [])
    raise RuntimeError('API ocupada')
def linha(p):
    i = p['imageinfo'][0]; m = i['extmetadata']; g = lambda k: limpo(m.get(k, {}).get('value'))
    v, c = julga(g('LicenseShortName'))
    cat = g('Categories')
    if re.search('license review needed|unreviewed', cat, re.I): v = 'CONFERIR À MÃO (licença ainda não revisada): '+g('LicenseShortName')
    return dict(id=p['title'], dur=round(i.get('duration') or 0, 1), licenca=g('LicenseShortName'), veredito=v, credito=c, autor=g('Artist'),
                fonte=g('Credit')[:200], url=i['url'], pagina=i['descriptionurl'], descricao=g('ImageDescription')[:300], categorias=cat[:300])
def commons(q, n=40):
    r = api(generator='search', gsrnamespace=6, gsrlimit=n, gsrsearch=q+' filetype:audio', prop='imageinfo', iiprop='url|size|extmetadata')
    return [linha(p) for p in sorted(r, key=lambda p: p.get('index', 0)) if 'imageinfo' in p]
def pagina(t):
    """Plano B quando a API responde 429 (IP de nuvem é dividido): lê a página do arquivo."""
    u = 'https://commons.wikimedia.org/wiki/'+urllib.parse.quote(t.replace(' ', '_'), safe=':()/')
    h = pega(u).decode('utf8', 'ignore').replace('&#95;', '_')
    f = lambda c: [limpo(x) for x in re.findall(r'class="[^"]*\b'+c+r'\b[^"]*"[^>]*>(.*?)</(?:span|td|div)>', h, re.S)]
    lic = (f('licensetpl_short') or [''])[0]; m = re.search(r'https://upload\.wikimedia\.org/wikipedia/commons/[0-9a-f]/[0-9a-f]{2}/[^"?]+', h)
    aut = re.search(r'fileinfotpl_aut".*?</td>\s*<td[^>]*>(.*?)</td>', h, re.S); src = re.search(r'fileinfotpl_src".*?</td>\s*<td[^>]*>(.*?)</td>', h, re.S)
    des = re.search(r'fileinfotpl_desc".*?</td>\s*<td[^>]*>(.*?)</td>', h, re.S); d = re.search(r'(?:(\d+) min )?([\d.]+) s(?=[,;< ])', h)
    v, c = julga(lic); rev = re.search(r'(was reviewed on .{0,160}?(?:confirmed|found)[^<]{0,120})', limpo(h))
    if re.search('License review needed|has not yet been reviewed', h): v = 'CONFERIR À MÃO (licença ainda não revisada): '+lic
    return dict(id=t, dur=round(int(d[1] or 0)*60+float(d[2]), 1) if d else '?', licenca=lic, veredito=v, credito=c, autor=limpo(aut[1]) if aut else '', fonte=limpo(src[1])[:200] if src else '',
                url=html.unescape(m[0]) if m else '', pagina=u, descricao=limpo(des[1])[:300] if des else '', revisao=rev[1] if rev else '')
def commons_html(q, n=40):
    h = pega('https://commons.wikimedia.org/w/index.php?'+urllib.parse.urlencode({'search': q+' filetype:audio', 'limit': n, 'ns6': 1})).decode('utf8', 'ignore')
    T = list(dict.fromkeys(html.unescape(urllib.parse.unquote(x)) for x in re.findall(r'title="(File:[^"]+?\.(?:ogg|opus|wav|flac|mp3|oga))"', h)))
    return [dict(id=t, dur='?', veredito='licença conferida no "baixar" ou "ver"', autor='', descricao='') for t in T]
def commons_auto(q, n=40):
    return commons_html(q, n)          # a API vive em 429 daqui; a busca normal da página funciona
def archive(q, n=30):
    u = 'https://archive.org/advancedsearch.php?'+urllib.parse.urlencode({'q': f'({q}) AND mediatype:audio AND licenseurl:*', 'rows': n, 'output': 'json'})+'&fl[]=identifier&fl[]=title&fl[]=licenseurl&fl[]=creator'
    return [dict(id='archive:'+d['identifier'], dur='?', licenca=d.get('licenseurl', ''), veredito=julga(d.get('licenseurl', ''))[0], autor=limpo(d.get('creator')), descricao=limpo(d.get('title')), pagina='https://archive.org/details/'+d['identifier']) for d in json.loads(pega(u))['response']['docs']]
def bigsoundbank(q, n=30):
    h = pega('https://bigsoundbank.com/search?q='+urllib.parse.quote(q)).decode('utf8', 'ignore'); r = {}
    for m in re.finditer(r'href="(?:https://bigsoundbank.com)?/([a-z0-9-]+-s(\d{4}))(?:\.html)?"[^>]*>(.*?)</a>', h, re.S):
        t = limpo(m[3]); r.setdefault(m[2], m[1]); 
    return [dict(id='bigsoundbank:'+k, dur='?', licenca='BigSoundBank (livre, sem crédito; conferir na página)', veredito='OK livre', autor='Joseph Sardin', descricao=v, pagina=f'https://bigsoundbank.com/{v}.html') for k, v in list(r.items())[:n]]
def mixkit(q, n=30):
    h = pega('https://mixkit.co/free-sound-effects/'+q.strip().lower().replace(' ', '-')+'/').decode('utf8', 'ignore'); r = []
    for m in re.finditer(r'sfx/(\d+)/\d+-preview\.mp3', h):
        t = re.findall(r'item-grid-card__title[^>]*>(.*?)<', h[m.start():m.start()+4000], re.S) or re.findall(r'<h2[^>]*>(.*?)</h2>', h[m.start():m.start()+4000], re.S)
        if not any(x['id'] == 'mixkit:'+m[1] for x in r):
            r.append(dict(id='mixkit:'+m[1], dur='?', licenca='Mixkit SFX Free', veredito='OK livre (uso comercial; pode ser DESIGN de estúdio, não gravação: ouvir)', autor='Mixkit', descricao=limpo(t[0]) if t else '', pagina='https://mixkit.co/license/#sfxFree'))
    return r[:n]
F = dict(commons=commons_auto, archive=archive, bigsoundbank=bigsoundbank, mixkit=mixkit)
def baixar(i, pasta, uso, conferido=''):
    os.makedirs(pasta, exist_ok=True); L = os.path.join(pasta, 'sons.json'); D = json.load(open(L)) if os.path.exists(L) else {}
    if i.startswith('mixkit:'):
        n = i[7:]; r = dict(id=i, licenca='Mixkit SFX Free', veredito='OK livre', credito=False, autor='Mixkit', url=f'https://assets.mixkit.co/active_storage/sfx/{n}/{n}-preview.mp3', pagina='https://mixkit.co/license/#sfxFree')
    elif i.startswith('bigsoundbank:'):
        n = i[13:]; r = dict(id=i, licenca='BigSoundBank livre', veredito='OK livre', credito=False, autor='Joseph Sardin', url=f'https://bigsoundbank.com/UPLOAD/mp3/{n}.mp3', pagina='https://bigsoundbank.com/licenses.html')
    elif i.startswith('archive:'):
        n = i[8:]; d = json.loads(pega('https://archive.org/metadata/'+n)); m = d['metadata']; l = m.get('licenseurl', ''); v, c = julga(l)
        a = [f for f in d['files'] if re.search(r'\.(wav|flac|mp3|ogg)$', f['name'], re.I)]; a.sort(key=lambda f: (int(f.get('size') or 0) > 25e6, f.get('source') != 'original', f['name']))   # original, menos quando é gigante
        if not a: sys.exit('sem áudio em '+i)
        r = dict(id=i, licenca=l, veredito=v, credito=c, autor=limpo(m.get('creator')), descricao=(limpo(m.get('title'))+' | '+limpo(m.get('description')))[:300], pagina='https://archive.org/details/'+n,
                 url='https://archive.org/download/'+n+'/'+urllib.parse.quote(a[0]['name']))
    else:
        r = pagina(i)
    if conferido and r['veredito'].startswith('CONFERIR') and julga(r['licenca'])[0].startswith('OK'):
        r.update(veredito=julga(r['licenca'])[0], conferido=conferido)
    if not r['veredito'].startswith('OK'): sys.exit('NÃO BAIXADO. '+r['veredito'])
    b = pega(r['url']); nome = re.sub(r'[^A-Za-z0-9]+', '-', i[5:].rsplit('.', 1)[0] if i.startswith('File:') else i).strip('-')[:70].lower()+'.'+r['url'].split('?')[0].rsplit('.', 1)[1]
    open(os.path.join(pasta, nome), 'wb').write(b); r.update(arquivo=nome, uso=uso, sha256=hashlib.sha256(b).hexdigest(), baixado=time.strftime('%Y-%m-%d'))
    D[nome] = r; json.dump(D, open(L, 'w'), ensure_ascii=False, indent=1); print('ok', nome, len(b)//1024, 'KB |', r['veredito'])
if __name__ == '__main__':
    a = argparse.ArgumentParser(); s = a.add_subparsers(dest='c', required=True)
    x = s.add_parser('buscar'); x.add_argument('q'); x.add_argument('--fonte', default='commons', choices=F)
    x = s.add_parser('baixar'); x.add_argument('id'); x.add_argument('pasta'); x.add_argument('--uso', required=True); x.add_argument('--conferido', default='', help='onde a licença foi conferida, se a página diz que falta revisão')
    x = s.add_parser('ver'); x.add_argument('id')
    x = s.add_parser('creditos'); x.add_argument('pasta'); z = a.parse_args()
    if z.c == 'buscar':
        for r in F[z.fonte](z.q): print(f"{r['id']}\n   {r['dur']} s | {r['veredito']} | {r['autor'][:50]} | {r.get('descricao','')[:110]}")
    elif z.c == 'ver': print(json.dumps(pagina(z.id), ensure_ascii=False, indent=1))
    elif z.c == 'baixar': baixar(z.id, z.pasta, z.uso, z.conferido)
    else:
        for r in json.load(open(os.path.join(z.pasta, 'sons.json'))).values():
            if r.get('credito'): print(f"Som: \"{r['id'].replace('File:','').rsplit('.',1)[0]}\", {r['autor']}, {r['licenca']}, {r['pagina']}")
