#!/usr/bin/env python3
"""Busca no catálogo do DesignTaste (designtaste.wtf, MIT) sem conta e sem token.

O servidor MCP deles pede token (login com GitHub). Os catálogos são públicos:
  - sites:  sites.json do repositório ethanplusai/designtaste (curadoria com observação, lição e cuidado)
  - fontes: https://designtaste.wtf/fonts.json  (fontes livres, licença, import)
  - cores:  https://designtaste.wtf/colors.json (paletas com contraste)
Lê ao vivo (nada é copiado pro repo). Os prints dos sites são de terceiros: só referência, nunca no site.

Uso:
  python3 gudev/ferramentas/designtaste_buscar.py sites --nicho carro
  python3 gudev/ferramentas/designtaste_buscar.py sites --tag WebGL --tag Dark --limite 8
  python3 gudev/ferramentas/designtaste_buscar.py sites --busca "editorial photo" --categoria Portfolio
  python3 gudev/ferramentas/designtaste_buscar.py fontes --busca serif
  python3 gudev/ferramentas/designtaste_buscar.py cores --busca teal
  python3 gudev/ferramentas/designtaste_buscar.py categorias

Aviso: o catálogo é forte em SaaS, IA, ferramentas e portfólio. Pra comércio local ele serve de
referência de ofício (composição, tipografia, movimento), não de nicho. Nicho continua vindo do
07, Profitize, MotionSites e Awwwards.
"""
import argparse
import json
import sys
import urllib.request
from collections import Counter

FONTES = {
    "sites": "https://raw.githubusercontent.com/ethanplusai/designtaste/main/apps/gallery/sites.json",
    "fontes": "https://designtaste.wtf/fonts.json",
    "cores": "https://designtaste.wtf/colors.json",
}
SITE = "https://designtaste.wtf"

# Nicho da GuDev -> tags do DesignTaste que costumam render referência de ofício
NICHOS = {
    "carro": ["3D", "Dark", "Motion", "WebGL", "Hardware"],
    "joia": ["Minimal", "Editorial", "Photographic", "Dark"],
    "relogio": ["Hardware", "Minimal", "3D", "Dark"],
    "restaurante": ["Photographic", "Editorial", "Typography", "Colorful"],
    "hamburgueria": ["Bold", "Playful", "Colorful", "Photographic"],
    "cafe": ["Editorial", "Photographic", "Typography", "Light"],
    "barbearia": ["Bold", "Dark", "Typography", "Editorial"],
    "estetica": ["Minimal", "Light", "Editorial", "Clean"],
    "saude": ["Clean", "Light", "Minimal", "Editorial"],
    "arquitetura": ["Minimal", "Editorial", "Grid", "Photographic"],
    "loja": ["Product-led", "Photographic", "Hardware", "Clean"],
    "academia": ["Bold", "Dark", "Motion", "Typography"],
    "experimental": ["Experimental", "WebGL", "Interactive", "3D"],
}


def baixar(qual):
    req = urllib.request.Request(FONTES[qual], headers={"User-Agent": "gudev-referencias/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def texto(item):
    return " ".join(str(v) for v in item.values() if isinstance(v, (str, list))).lower()


def cmd_sites(a):
    sites = baixar("sites")
    tags = list(a.tag or [])
    if a.nicho:
        if a.nicho not in NICHOS:
            sys.exit(f"nicho desconhecido. Use: {', '.join(sorted(NICHOS))}")
        tags += NICHOS[a.nicho]
    res = []
    for s in sites:
        if a.categoria and s.get("category", "").lower() != a.categoria.lower():
            continue
        if a.busca and not all(p in texto(s) for p in a.busca.lower().split()):
            continue
        st = {t.lower() for t in s.get("tags", [])}
        pontos = sum(t.lower() in st for t in tags)
        if tags and pontos == 0:
            continue
        res.append((pontos, -s.get("rank", 999), s))
    res.sort(key=lambda x: (x[0], x[1]), reverse=True)
    print(f"{len(res)} sites (mostrando {min(len(res), a.limite)}). Abra o print em {SITE}/ e o site real pelo link.\n")
    for pontos, _, s in res[: a.limite]:
        print(f"• {s['name']} [{s.get('category')}] {', '.join(s.get('tags', []))} ({s.get('theme', '?')})")
        print(f"  {s['url']}  · id {s['id']}")
        for campo, rot in (("observation", "Faz"), ("lesson", "Lição"), ("caution", "Cuidado")):
            if s.get(campo):
                print(f"  {rot}: {s[campo]}")
        print()


def cmd_fontes(a):
    fs = baixar("fontes")
    for f in fs:
        if a.busca and a.busca.lower() not in texto(f):
            continue
        print(json.dumps({k: f[k] for k in list(f)[:8]}, ensure_ascii=False))
        a.limite -= 1
        if a.limite <= 0:
            break


def cmd_cores(a):
    cs = baixar("cores")
    for c in cs:
        if a.busca and a.busca.lower() not in texto(c):
            continue
        tons = " ".join(f"{x['label']} {x['hex']}" for x in c.get("samples", []))
        print(f"• {c['name']} ({', '.join(c.get('colors', []))}): {tons}  {c.get('url', '')}")
        a.limite -= 1
        if a.limite <= 0:
            break


def cmd_categorias(a):
    sites = baixar("sites")
    print("Categorias:", dict(Counter(s.get("category") for s in sites)))
    print("Tags mais comuns:", Counter(t for s in sites for t in s.get("tags", [])).most_common(30))
    print("Nichos GuDev mapeados:", ", ".join(sorted(NICHOS)))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("sites")
    s.add_argument("--nicho")
    s.add_argument("--tag", action="append")
    s.add_argument("--categoria")
    s.add_argument("--busca")
    s.add_argument("--limite", type=int, default=10)
    for nome in ("fontes", "cores"):
        x = sub.add_parser(nome)
        x.add_argument("--busca")
        x.add_argument("--limite", type=int, default=10)
    sub.add_parser("categorias")
    a = p.parse_args()
    {"sites": cmd_sites, "fontes": cmd_fontes, "cores": cmd_cores, "categorias": cmd_categorias}[a.cmd](a)


if __name__ == "__main__":
    main()
