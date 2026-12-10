#!/usr/bin/env python3
"""Analisa a biblioteca React Bits inteira a partir do registro oficial e gera o índice da GuDev.

Uso:
    python3 gudev/ferramentas/reactbits_analisar.py            # baixa (cache) e gera o índice
    python3 gudev/ferramentas/reactbits_analisar.py --offline  # só usa o cache
    python3 gudev/ferramentas/reactbits_analisar.py --buscar fumaça cursor   # procura no índice gerado
    python3 gudev/ferramentas/reactbits_analisar.py --nicho restaurante      # sugestões por nicho

O código original fica SÓ no cache (~/.cache/gudev-reactbits), nunca no repositório:
o repo é público e a licença (MIT + Commons Clause) proíbe redistribuir os componentes.
No repo entram apenas metadados medidos (tecnologia, dependências, props, sinais de celular e desempenho).

Fontes: https://reactbits.dev/r/registry.json, https://reactbits.dev/llms.txt e
https://reactbits.dev/r/<Nome>-JS-CSS.json (o mesmo que o MCP do shadcn usa).
"""
import argparse
import concurrent.futures as cf
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
SAIDA = RAIZ / "gudev" / "reactbits-knowledge"
CACHE = Path(os.environ.get("GUDEV_RB_CACHE", Path.home() / ".cache" / "gudev-reactbits"))
BASE = "https://reactbits.dev"
CATEGORIAS = {
    "Text Animations": "texto",
    "Animations": "animacoes",
    "Components": "componentes",
    "Micro": "micro",
    "Backgrounds": "fundos",
}
# Componentes novos que ainda não aparecem no llms.txt (página ainda não publicada; link aponta pro registro)
EXTRAS = {
    "EvilEye": {"titulo": "Evil Eye", "cat": "fundos", "url": "https://reactbits.dev/r/EvilEye-JS-CSS.json"},
    "FlyingButton": {"titulo": "Flying Button", "cat": "micro", "url": "https://reactbits.dev/r/FlyingButton-JS-CSS.json"},
}
NOME_CAT = {
    "texto": "Animações de texto",
    "animacoes": "Animações",
    "componentes": "Componentes",
    "micro": "Microinterações",
    "fundos": "Fundos (backgrounds)",
}


def baixar(url, destino, forcar=False):
    destino = Path(destino)
    if destino.exists() and not forcar:
        return destino.read_bytes()
    req = urllib.request.Request(url, headers={"User-Agent": "gudev-reactbits-index/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        dados = r.read()
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_bytes(dados)
    return dados


def categorias_do_llms(texto):
    """Lê o llms.txt oficial: seção -> lista de (nome CLI, slug da página)."""
    mapa, atual = {}, None
    for linha in texto.splitlines():
        m = re.match(r"^## (.+)$", linha)
        if m:
            atual = CATEGORIAS.get(m.group(1).strip())
            continue
        if not atual:
            continue
        m = re.match(r"^- \[(.+?)\]\((https://www\.reactbits\.dev/[^)]+)\): (.*?) CLI: `(\w+)`", linha)
        if m:
            mapa[m.group(4)] = {"titulo": m.group(1), "url": m.group(2), "cat": atual}
    return mapa


def props_padrao(src, nome):
    """Extrai as props desestruturadas da assinatura do componente, com o valor padrão."""
    padroes = [
        rf"(?:const|let)\s+{nome}\s*=\s*(?:forwardRef\(\s*)?(?:memo\(\s*)?\(\s*\{{",
        rf"function\s+{nome}\s*\(\s*\{{",
        r"export default function\s+\w*\s*\(\s*\{",
        rf"{nome}\s*=\s*forwardRef\(\s*\(\s*props[^)]*\)\s*=>\s*\{{\s*const\s*\{{",
    ]
    ini = -1
    for p in padroes:
        m = re.search(p, src)
        if m:
            ini = m.end()
            break
    if ini < 0:
        return []
    nivel, i, buf, itens = 1, ini, "", []
    while i < len(src) and nivel > 0:
        c = src[i]
        if c in "{([":
            nivel += 1
        elif c in "})]":
            nivel -= 1
            if nivel == 0:
                break
        if c == "," and nivel == 1:
            itens.append(buf)
            buf = ""
        else:
            buf += c
        i += 1
    itens.append(buf)
    props = []
    for it in itens:
        it = " ".join(it.split())
        if not it or it.startswith("..."):
            continue
        if "=" in it:
            k, v = it.split("=", 1)
            k, v = k.strip(), v.strip()
            if len(v) > 48:
                v = v[:45] + "…"
        else:
            k, v = it.strip(), ""
        if re.match(r"^[A-Za-z_]\w*$", k):
            props.append([k, v])
    return props


def analisar(item):
    arquivos = item.get("files", [])
    jsx = "\n".join(f["content"] for f in arquivos if f["path"].endswith((".jsx", ".js")))
    css = "\n".join(f["content"] for f in arquivos if f["path"].endswith(".css"))
    tudo = jsx + "\n" + css
    deps = [re.sub(r"@\^?[\d.]+.*$", "", d) if not d.startswith("@") else "@" + re.sub(r"@\^?[\d.]+.*$", "", d[1:]) for d in item.get("dependencies", [])]

    def tem(*padroes):
        return any(re.search(p, tudo) for p in padroes)

    tec = []
    if tem(r"from ['\"]three['\"]", r"@react-three"):
        tec.append("three.js")
    if tem(r"from ['\"]ogl['\"]"):
        tec.append("ogl")
    if tem(r"getContext\(\s*['\"]webgl2"):
        tec.append("WebGL2")
    elif tem(r"getContext\(\s*['\"]webgl['\"]", r"experimental-webgl"):
        tec.append("WebGL")
    if tem(r"vgpu"):
        tec.append("WebGPU (vgpu)")
    webgl = any(t in tec for t in ("three.js", "ogl", "WebGL2", "WebGL"))
    desenha2d = len(re.findall(r"\.(arc|fillRect|drawImage|fillText|lineTo|stroke)\(", jsx))
    if tem(r"getContext\(\s*['\"]2d") and (not webgl or desenha2d >= 6):
        tec.append("Canvas 2D")
    if tem(r"<svg", r"createElementNS\("):
        tec.append("SVG")
    if tem(r"from ['\"]gsap", r"gsap\."):
        tec.append("GSAP")
    if tem(r"from ['\"](motion|framer-motion)"):
        tec.append("Motion")
    if tem(r"matter-js"):
        tec.append("Matter.js (física)")
    if tem(r"AudioContext"):
        tec.append("Web Audio")
    if not tec:
        tec.append("CSS/DOM" if re.search(r"@keyframes|transition", css) else "DOM + JS")
    shaders = len(re.findall(r"#version 300 es|gl_FragColor|void main\(\)", tudo)) // 2

    sinais = {
        "ponteiro": tem(r"pointermove", r"mousemove", r"onPointerMove", r"onMouseMove"),
        "toque": tem(r"pointerType", r"touchstart", r"touchmove", r"onTouch", r"pointerdown", r"onPointerDown"),
        "hover_only": tem(r"onMouseEnter|mouseenter|:hover") and not tem(r"pointerType", r"touch", r"onPointerDown", r"pointerdown", r"onClick"),
        "rolagem": tem(r"ScrollTrigger", r"addEventListener\(\s*['\"]scroll", r"useScroll", r"onScroll", r"wheel"),
        "visibilidade": tem(r"IntersectionObserver", r"useInView", r"whileInView"),
        "pausa_fora": tem(r"IntersectionObserver", r"visibilitychange", r"document\.hidden"),
        "reduz_mov": tem(r"prefers-reduced-motion", r"useReducedMotion"),
        "dpr_limite": tem(r"Math\.min\([^)]*devicePixelRatio", r"devicePixelRatio[^;]{0,40}Math\.min", r"dpr"),
        "resize_obs": tem(r"ResizeObserver"),
        "raf": tem(r"requestAnimationFrame", r"useFrame", r"gsap\.ticker"),
        "limpeza": tem(r"cancelAnimationFrame", r"removeEventListener", r"\.kill\(\)", r"dispose\(\)", r"loseContext"),
        "teclado": tem(r"onKeyDown", r"keydown", r"tabIndex"),
        "aria": tem(r"aria-"),
    }
    linhas = jsx.count("\n") + css.count("\n") + 2
    kb = round(len(tudo.encode()) / 1024, 1)

    pesado = any(t in tec for t in ("three.js", "ogl", "WebGL2", "WebGL", "WebGPU (vgpu)"))
    if "three.js" in tec or "WebGPU (vgpu)" in tec or (pesado and kb > 30):
        custo = "alto"
    elif pesado or "Canvas 2D" in tec or "Matter.js (física)" in tec:
        custo = "médio"
    else:
        custo = "baixo"
    if "WebGPU (vgpu)" in tec:
        celular = "fraco (WebGPU)"
    elif sinais["hover_only"]:
        celular = "ok (hover só no mouse)"
    elif sinais["ponteiro"] and not sinais["toque"]:
        celular = "ok (ponteiro só no mouse)"
    elif custo == "alto":
        celular = "cuidado (GPU)"
    else:
        celular = "bom"
    return {
        "tec": tec,
        "deps": deps,
        "shaders": shaders,
        "linhas": linhas,
        "kb": kb,
        "custo": custo,
        "celular": celular,
        "sinais": sinais,
    }


def gerar(offline=False):
    CACHE.mkdir(parents=True, exist_ok=True)
    if offline:
        reg = json.loads((CACHE / "registry.json").read_text())
        llms = (CACHE / "llms.txt").read_text()
    else:
        reg = json.loads(baixar(f"{BASE}/r/registry.json", CACHE / "registry.json", forcar=True))
        llms = baixar(f"{BASE}/llms.txt", CACHE / "llms.txt", forcar=True).decode()
    cats = categorias_do_llms(llms)
    nomes = sorted({i["name"][:-7] for i in reg["items"] if i["name"].endswith("-JS-CSS")})
    sons = sorted({re.sub(r"-(JS|TS)$", "", i["name"]) for i in reg["items"] if i["name"].startswith("Sound")})
    desc = {i["name"][:-7]: i.get("description", "") for i in reg["items"] if i["name"].endswith("-JS-CSS")}

    def pegar(n):
        destino = CACHE / "src" / f"{n}-JS-CSS.json"
        if offline and not destino.exists():
            return n, None
        dados = baixar(f"{BASE}/r/{n}-JS-CSS.json", destino)
        d = json.loads(dados)
        return n, d[0] if isinstance(d, list) else d

    resultado = []
    with cf.ThreadPoolExecutor(8) as ex:
        for n, item in ex.map(pegar, nomes):
            if not item:
                continue
            a = analisar(item)
            jsx = "\n".join(f["content"] for f in item.get("files", []) if f["path"].endswith((".jsx", ".js")))
            info = cats.get(n) or EXTRAS.get(n, {})
            resultado.append({
                "nome": n,
                "titulo": info.get("titulo", n),
                "cat": info.get("cat", "?"),
                "url": info.get("url", f"https://www.reactbits.dev/"),
                "descricao": desc.get(n, ""),
                "props": props_padrao(jsx, n),
                **a,
            })
    resultado.sort(key=lambda r: (list(NOME_CAT).index(r["cat"]) if r["cat"] in NOME_CAT else 9, r["nome"]))
    (SAIDA / "dados").mkdir(parents=True, exist_ok=True)
    (SAIDA / "dados" / "componentes.json").write_text(json.dumps({
        "fonte": f"{BASE}/r/registry.json + {BASE}/llms.txt",
        "total": len(resultado),
        "sons": sons,
        "componentes": resultado,
    }, ensure_ascii=False, indent=1) + "\n")
    escrever_indice(resultado, sons)
    print(f"{len(resultado)} componentes analisados, {len(sons)} sons. Índice em {SAIDA / 'COMPONENT-INDEX.md'}")


def escrever_indice(res, sons):
    from collections import Counter
    linhas = [
        "# Índice de componentes do React Bits (gerado)",
        "",
        "Gerado por `python3 gudev/ferramentas/reactbits_analisar.py` a partir do registro oficial (código JS+CSS de cada componente lido e medido). **Não editar à mão:** rodar de novo quando a biblioteca mudar. Curadoria e opinião ficam nas pastas por categoria.",
        "",
        f"**{len(res)} componentes** em 5 categorias + **{len(sons)} sons de interface** (`Sound*`). Dados completos (todas as props com valor padrão e os sinais medidos) em `dados/componentes.json`.",
        "",
        "Legenda. **Custo:** baixo = DOM/CSS/GSAP; médio = Canvas 2D, física ou WebGL leve; alto = three.js, WebGPU ou shader grande. **Celular:** bom; ok (ponteiro/hover só no mouse: a parte interativa não roda no toque, o resto funciona); cuidado (GPU pesada); fraco (WebGPU, ainda sem suporte amplo). **RM** = respeita `prefers-reduced-motion`. **Pausa** = para de desenhar fora da tela/aba.",
        "",
    ]
    cont = Counter(r["cat"] for r in res)
    linhas.append("| Categoria | Qtde |")
    linhas.append("|---|---|")
    for c, n in NOME_CAT.items():
        linhas.append(f"| {n} | {cont.get(c, 0)} |")
    linhas.append("")
    for c, nome in NOME_CAT.items():
        grupo = [r for r in res if r["cat"] == c]
        if not grupo:
            continue
        linhas += [f"## {nome} ({len(grupo)})", "", "| Componente | O que faz | Tecnologia | Deps | Custo | Celular | RM | Pausa | Props principais |", "|---|---|---|---|---|---|---|---|---|"]
        for r in grupo:
            s = r["sinais"]
            props = ", ".join(p[0] for p in r["props"][:7] if p[0] not in ("className", "style", "children"))
            if len(r["props"]) > 7:
                props += f" (+{len(r['props']) - 7})"
            desc = r["descricao"].replace("|", "/")
            linhas.append(
                f"| [{r['titulo']}]({r['url']}) | {desc} | {', '.join(r['tec'])} | {', '.join(r['deps']) or '—'} | {r['custo']} | {r['celular']} | {'sim' if s['reduz_mov'] else '—'} | {'sim' if s['pausa_fora'] else '—'} | {props or '—'} |"
            )
        linhas.append("")
    linhas += ["## Sons de interface (Sound*)", "", "Cada som é um componente/hook com o áudio sintetizado ou embutido (ver `micro-interactions/README.md`). Nomes:", "", ", ".join(s.replace("Sound", "") for s in sons), ""]
    (SAIDA / "COMPONENT-INDEX.md").write_text("\n".join(linhas))


NICHOS = {
    "restaurante": ["ScrollReveal", "BlurText", "CircularGallery", "Counter", "ClickSpark", "SpotlightCard", "TiltedCard", "LogoLoop", "CurvedLoop", "BounceCards"],
    "luxo": ["SplitText", "BlurText", "GradientBlinds", "Silk", "DarkVeil", "GlareHover", "Ferrofluid", "FluidGlass", "Magnet", "ScrollFloat"],
    "automotivo": ["Hyperspeed", "LightRays", "Beams", "TiltedCard", "GlareHover", "Counter", "ScrollVelocity", "TargetCursor", "ElectricBorder", "DecryptedText"],
    "medico": ["FadeContent", "BlurText", "AnimatedContent", "Counter", "SpotlightCard", "Aurora", "ScrollReveal", "StarBorder", "Folder", "Stepper"],
    "institucional": ["SplitText", "RotatingText", "Aurora", "AnimatedContent", "SpotlightCard", "LogoLoop", "CountUp", "Magnet", "CardNav", "StarBorder"],
    "portfolio": ["CircularGallery", "FlyingPosters", "ImageTrail", "TextPressure", "MagnetLines", "Dock", "ChromaGrid", "Masonry", "ScrollStack", "TargetCursor"],
    "tecnologia": ["DecryptedText", "FaultyTerminal", "Galaxy", "LetterGlitch", "Particles", "Threads", "PixelBlast", "GlitchText", "Lanyard", "CardSwap"],
    # nichos dos clientes reais da GuDev (10/12/2026)
    "barbearia": ["SplitFlapText", "StrokeText", "Ferrofluid", "TargetCursor", "Stepper", "HoldButton", "SpotlightCard", "Noise", "GlareHover", "Counter"],
    "academia": ["Counter", "ScrollVelocity", "SloshGauge", "ElasticSlider", "ScrollStack", "TextPressure", "LightRays", "HoldButton", "CardSwap", "Magnet"],
    "oficina": ["LightRays", "ScrollExpand", "Counter", "TiltedCard", "HalftoneReveal", "SplitFlapText", "Stepper", "TargetCursor", "ElectricBorder", "Noise"],
    "doceria": ["ClickSpark", "BounceCards", "ElasticMesh", "MetaBalls", "PulseHeart", "OrbitImages", "CircularText", "Stack", "HoldButton", "TextType"],
    "estetica": ["Silk", "BlurText", "FadeContent", "GradientWaves", "SpotlightCard", "Stepper", "Iridescence", "GlareHover", "ScrollReveal", "Magnet"],
    "loja": ["Counter", "Carousel", "Masonry", "ChromaGrid", "FlipCard", "SwipeRow", "JellyRadio", "HoldButton", "LogoLoop", "ClickSpark"],
}

# termos em português -> palavras das descrições (que são em inglês)
SINONIMOS = {
    "rolagem": "scroll", "texto": "text", "letra": "char", "cursor": "cursor", "mouse": "cursor", "fundo": "background",
    "particula": "particle", "partícula": "particle", "luz": "light", "vidro": "glass", "botao": "button", "botão": "button",
    "cartao": "card", "cartão": "card", "imagem": "image", "foto": "image", "galeria": "gallery", "menu": "menu",
    "numero": "number", "número": "number", "contador": "count", "onda": "wave", "fumaca": "smoke", "fumaça": "smoke",
    "liquido": "liquid", "líquido": "liquid", "metal": "metal", "cromo": "chrome", "neon": "neon", "brilho": "glow",
    "3d": "3d", "arrastar": "drag", "segurar": "hold", "clique": "click", "toque": "click", "digitar": "typ",
    "estrela": "star", "avaliacao": "rating", "avaliação": "rating", "chave": "switch", "deslizar": "slide",
}


def buscar(termos):
    dados = json.loads((SAIDA / "dados" / "componentes.json").read_text())
    termos = [t.lower() for t in termos]
    for r in dados["componentes"]:
        alvo = " ".join([r["nome"], r["titulo"], r["descricao"], " ".join(r["tec"]), r["cat"]]).lower()
        if all(t in alvo or SINONIMOS.get(t, t) in alvo for t in termos):
            print(f"{r['nome']:<22} [{r['cat']}] {r['custo']:<5} {r['celular']:<20} {r['descricao']}")


def nicho(n):
    dados = {r["nome"]: r for r in json.loads((SAIDA / "dados" / "componentes.json").read_text())["componentes"]}
    lista = NICHOS.get(n)
    if not lista:
        print("Nichos:", ", ".join(NICHOS))
        return
    print(f"Sugestões para {n} (curadoria em gudev/reactbits-knowledge/combinations/README.md):")
    for nome in lista:
        r = dados.get(nome)
        if r:
            print(f"  {nome:<18} {r['custo']:<5} {r['celular']:<20} {r['descricao']}")
        else:
            print(f"  {nome:<18} (não está no registro atual)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--offline", action="store_true")
    ap.add_argument("--buscar", nargs="+")
    ap.add_argument("--nicho")
    a = ap.parse_args()
    if a.buscar:
        buscar(a.buscar)
    elif a.nicho:
        nicho(a.nicho)
    else:
        gerar(a.offline)
