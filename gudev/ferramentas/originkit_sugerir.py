#!/usr/bin/env python3
"""
Sugere efeitos do Originkit pra um site, pelo nicho do negócio (GuDev, 03/12/2026).

O catálogo é lido AO VIVO do endereço público deles (https://mcp.originkit.dev/v1/registry,
sem chave e sem gastar cota) e guardado só em cache local (~/.cache), nunca no repositório:
o repo é público e o catálogo é deles.

Uso:
  python3 gudev/ferramentas/originkit_sugerir.py hamburgueria
  python3 gudev/ferramentas/originkit_sugerir.py "pet shop" --top 25
  python3 gudev/ferramentas/originkit_sugerir.py --busca "glass refraction logo"
  python3 gudev/ferramentas/originkit_sugerir.py --nichos          # lista os nichos conhecidos
  python3 gudev/ferramentas/originkit_sugerir.py barbearia --leve  # só canvas/CSS, sem Three.js

Depois de escolher: abrir a prévia ao vivo (https://www.originkit.dev/components/<nome>) no
Playwright, estudar painel + movimento e RECRIAR DO ZERO (nunca copiar o código). Regras no gudev/10.
"""
import json, os, re, sys, time, urllib.request

URL = "https://mcp.originkit.dev/v1/registry"
CACHE = os.path.expanduser("~/.cache/gudev-originkit-registry.json")

# Efeitos que a GuDev já recriou do zero (nome no Originkit -> arquivo nosso)
JA_TEMOS = {
    "glass-icon": "gudev/efeitos/icone-de-vidro.html",
    "cosmic-orb": "gudev/efeitos/orbe-cosmico.html",
    "single-glass-keyboard": "gudev/efeitos/tecla-de-vidro.html",
    "plush-tile": "gudev/efeitos/azulejo-de-pelucia.html",
    "vector-wordmark": "gudev/efeitos/wordmark-vetorial.html",
    "glimmer-vale": "sites/margarida (cena inteira)",
    "wax-seal": "sites/lacre",
    "liquid-burn-reveal": "sites/lacre",
    "sunset-velocity": "sites/poente (estrada que vira o site)",
    "rain-puddle": "sites/poente (poça que espelha o carro)",
    "liquid-chrome": "sites/poente (cromo na cor do carro)",
    "metal-text": "sites/poente (nome cromado, CSS)",
}

# Nicho (português) -> palavras em inglês que o catálogo usa. Peso 2 = muito ligado ao nicho.
NICHOS = {
    "hamburgueria": {"fire": 2, "flame": 2, "ember": 2, "smoke": 2, "spark": 1, "grill": 2, "burger": 2, "food": 2, "menu": 2, "sticker": 1, "heat": 1, "melt": 1, "drip": 1},
    "pizzaria": {"fire": 2, "flame": 2, "ember": 2, "smoke": 1, "oven": 2, "food": 2, "menu": 2, "flour": 2, "dough": 2, "slice": 1, "wood": 1},
    "padaria": {"flour": 2, "bread": 2, "warm": 1, "morning": 1, "sun": 1, "dust": 1, "food": 2, "menu": 2, "paper": 1, "steam": 2},
    "cafeteria": {"steam": 2, "smoke": 2, "coffee": 2, "ink": 1, "warm": 1, "cup": 2, "liquid": 1, "paper": 1, "menu": 2},
    "acai": {"liquid": 2, "fluid": 2, "bubble": 2, "drip": 2, "berry": 2, "fruit": 2, "splash": 2, "purple": 1, "juice": 2, "ice": 1, "cream": 1},
    "sorveteria": {"liquid": 2, "bubble": 2, "drip": 2, "melt": 2, "ice": 2, "cream": 2, "candy": 2, "pastel": 1, "fruit": 1, "sweet": 2},
    "doceria": {"candy": 2, "sweet": 2, "sugar": 2, "sprinkle": 2, "cake": 2, "cream": 1, "pastel": 1, "confetti": 2, "icing": 2, "jelly": 1},
    "bar": {"neon": 2, "night": 2, "glass": 1, "liquid": 1, "bubble": 1, "light": 1, "glow": 1, "drink": 2, "smoke": 1},
    "adega": {"wine": 2, "glass": 1, "liquid": 1, "wood": 2, "cork": 2, "seal": 2, "wax": 2, "barrel": 2, "dark": 1, "velvet": 1},
    "barbearia": {"blade": 2, "razor": 2, "chrome": 2, "metal": 2, "steel": 1, "stripe": 2, "vintage": 1, "retro": 1, "smoke": 1, "hair": 2, "strands": 1},
    "salao": {"hair": 2, "strands": 2, "silk": 2, "shine": 1, "glossy": 1, "mirror": 2, "beauty": 2, "soft": 1, "color": 1, "before": 2},
    "estetica": {"skin": 2, "soft": 2, "glass": 1, "water": 1, "petal": 2, "pearl": 2, "glow": 1, "mirror": 1, "beauty": 2, "calm": 1, "aura": 1},
    "clinica": {"calm": 2, "soft": 2, "clean": 2, "water": 1, "breath": 2, "pulse": 2, "heart": 2, "cell": 1, "dna": 2, "helix": 1},
    "odonto": {"clean": 2, "white": 1, "smile": 2, "glass": 1, "shine": 1, "tooth": 2, "before": 2, "soft": 1},
    "academia": {"energy": 2, "pulse": 2, "kinetic": 2, "speed": 2, "impact": 2, "bar": 1, "metal": 1, "neon": 1, "beat": 2, "stretch": 1, "counter": 2},
    "pilates": {"spring": 2, "stretch": 2, "calm": 2, "breath": 2, "spine": 2, "balance": 2, "soft": 1, "flow": 1},
    "pet": {"fur": 2, "plush": 2, "fluffy": 2, "paw": 2, "soft": 2, "bounce": 2, "jelly": 1, "cute": 2, "squish": 2, "toy": 1},
    "infantil": {"toy": 2, "plush": 2, "bounce": 2, "jelly": 2, "candy": 2, "confetti": 2, "cute": 2, "balloon": 2, "bubble": 1, "squish": 2},
    "floricultura": {"flower": 2, "flowers": 2, "petal": 2, "bloom": 2, "leaf": 2, "garden": 2, "spring": 1, "meadow": 2, "stem": 1},
    "joalheria": {"gem": 2, "crystal": 2, "diamond": 2, "gold": 2, "ring": 2, "jewel": 2, "sparkle": 2, "faceted": 2, "dispersion": 2, "iridescent": 1, "chrome": 1},
    "relojoaria": {"clock": 2, "gear": 2, "watch": 2, "time": 2, "metal": 1, "mechanism": 2, "dial": 2, "chrome": 1},
    "perfumaria": {"smoke": 2, "mist": 2, "glass": 2, "liquid": 1, "bottle": 2, "fluid": 1, "silk": 1, "aura": 1, "iridescent": 1, "refraction": 1},
    "moda": {"fabric": 2, "cloth": 2, "silk": 2, "textile": 2, "fashion": 2, "editorial": 2, "runway": 2, "poster": 1, "gallery": 1, "stitch": 2},
    "costura": {"stitch": 2, "thread": 2, "embroidery": 2, "fabric": 2, "cloth": 2, "textile": 2, "yarn": 2, "knit": 2},
    "oficina": {"engine": 2, "metal": 2, "chrome": 2, "gear": 2, "speed": 2, "tire": 2, "smoke": 1, "spark": 2, "industrial": 2, "garage": 2},
    "automotivo": {"car": 2, "speed": 2, "chrome": 2, "metal": 2, "light": 1, "streaks": 2, "tunnel": 1, "road": 2, "neon": 1, "drive": 2},
    "construcao": {"concrete": 2, "stone": 2, "brick": 2, "blueprint": 2, "grid": 1, "isometric": 2, "layer": 2, "build": 2, "industrial": 2, "tile": 1, "floor": 2},
    "imobiliaria": {"isometric": 2, "building": 2, "city": 2, "house": 2, "architecture": 2, "blueprint": 1, "window": 1, "map": 2},
    "advocacia": {"paper": 2, "ink": 2, "serif": 2, "editorial": 2, "calm": 1, "marble": 2, "classic": 2, "type": 1},
    "contabilidade": {"chart": 2, "counter": 2, "number": 2, "grid": 1, "data": 2, "stats": 2, "clean": 1},
    "tecnologia": {"glass": 1, "grid": 1, "network": 2, "data": 2, "code": 2, "ascii": 2, "terminal": 2, "pixel": 1, "neon": 1, "chrome": 1, "keyboard": 2},
    "agencia": {"typography": 2, "kinetic": 2, "editorial": 2, "poster": 2, "cursor": 2, "wordmark": 2, "vector": 2, "glass": 1, "gallery": 1, "chrome": 1},
    "fotografia": {"photo": 2, "photos": 2, "gallery": 2, "lens": 2, "film": 2, "frame": 2, "camera": 2, "polaroid": 2},
    "musica": {"audio": 2, "beat": 2, "wave": 2, "vinyl": 2, "sound": 2, "equalizer": 2, "bpm": 2, "neon": 1, "pulse": 1},
    "games": {"game": 2, "pixel": 2, "retro": 2, "arcade": 2, "neon": 1, "glitch": 2, "8-bit": 2, "playable": 2},
    "eventos": {"confetti": 2, "balloon": 2, "sparkle": 2, "light": 1, "neon": 1, "party": 2, "firework": 2, "celebration": 2},
    "esotérico": {"star": 2, "stars": 2, "galaxy": 2, "cosmic": 2, "moon": 2, "orb": 2, "crystal": 2, "aura": 2, "mystic": 2, "nebula": 2},
    "praia": {"water": 2, "wave": 2, "ocean": 2, "sand": 2, "sun": 2, "sunset": 2, "caustic": 2, "summer": 2},
    "natureza": {"leaf": 2, "forest": 2, "grass": 2, "tree": 2, "wind": 2, "meadow": 2, "water": 1, "earth": 1, "rain": 2},
}
SINONIMOS = {
    "hamburguer": "hamburgueria", "lanchonete": "hamburgueria", "lanches": "hamburgueria", "burger": "hamburgueria",
    "pizza": "pizzaria", "panificadora": "padaria", "pao": "padaria", "café": "cafeteria", "cafe": "cafeteria",
    "açaí": "acai", "acaí": "acai", "sorvete": "sorveteria", "doces": "doceria", "confeitaria": "doceria", "bolo": "doceria",
    "vinho": "adega", "barber": "barbearia", "cabeleireiro": "salao", "salão": "salao", "beleza": "estetica", "estética": "estetica",
    "clínica": "clinica", "saude": "clinica", "saúde": "clinica", "fisioterapia": "pilates", "dentista": "odonto",
    "pet shop": "pet", "petshop": "pet", "veterinario": "pet", "veterinária": "pet", "criança": "infantil", "brinquedo": "infantil",
    "flores": "floricultura", "joias": "joalheria", "joia": "joalheria", "relogio": "relojoaria", "relógio": "relojoaria",
    "perfume": "perfumaria", "roupa": "moda", "loja de roupa": "moda", "ateliê": "costura", "atelie": "costura",
    "mecanica": "oficina", "mecânica": "oficina", "moto": "oficina", "motos": "oficina", "carro": "automotivo", "carros": "automotivo",
    "construção": "construcao", "material de construção": "construcao", "pisos": "construcao", "imóveis": "imobiliaria",
    "advogado": "advocacia", "contador": "contabilidade", "software": "tecnologia", "app": "tecnologia", "ti": "tecnologia",
    "estúdio": "agencia", "estudio": "agencia", "design": "agencia", "fotógrafo": "fotografia", "fotografo": "fotografia",
    "dj": "musica", "música": "musica", "festa": "eventos", "buffet": "eventos", "tarô": "esotérico", "taro": "esotérico",
    "astrologia": "esotérico", "pousada": "praia", "turismo": "praia", "jardinagem": "natureza", "paisagismo": "natureza",
}

# Serve pra qualquer comércio (foto do cliente, título, botão): pontua um pouco sempre
GERAL = {"photo": 1, "photos": 1, "gallery": 1, "image": 1, "reveal": 1, "text": 0.5, "typography": 0.5, "cta": 0.5, "button": 0.5}
# Evita: tela de carregamento atrasa o cliente; jogos só quando pedir
EVITAR_CATEGORIA = {"loader": -3, "games": -1.5}


def carrega():
    if os.path.exists(CACHE) and time.time() - os.path.getmtime(CACHE) < 86400:
        return json.load(open(CACHE))["components"]
    req = urllib.request.Request(URL, headers={"User-Agent": "gudev-sugerir/1.0"})
    data = urllib.request.urlopen(req, timeout=30).read()
    os.makedirs(os.path.dirname(CACHE), exist_ok=True)
    open(CACHE, "wb").write(data)
    return json.loads(data)["components"]


def texto_de(c):
    return " ".join([c["name"].replace("-", " "), c.get("displayName", ""), c.get("description", ""), " ".join(c.get("tags", []))]).lower()


def pontua(c, pesos, leve):
    t = texto_de(c)
    s = 0.0
    achou = []
    for k, w in pesos.items():
        if re.search(r"\b" + re.escape(k.lower()) + r"s?\b", t):
            s += w
            achou.append(k)
    for k, w in GERAL.items():
        if re.search(r"\b" + re.escape(k) + r"\b", t):
            s += w * 0.3
    s += EVITAR_CATEGORIA.get(c.get("category"), 0)
    deps = c.get("dependencies") or []
    if leve and ("three" in deps or "webgl" in t or "webgpu" in t):
        return -99, achou
    if "webgpu" in t:
        s -= 2  # WebGPU ainda não roda em muito celular
    return s, achou


def peso(c):
    deps = c.get("dependencies") or []
    t = texto_de(c)
    if "webgpu" in t: return "WebGPU (evitar)"
    if "three" in deps: return "3D pesado (Three.js)"
    if "webgl" in t or "shader" in t: return "WebGL"
    if "canvas" in t: return "canvas"
    return "leve (CSS/JS)"


def main(argv):
    leve = "--leve" in argv
    top = 15
    if "--top" in argv:
        top = int(argv[argv.index("--top") + 1])
    if "--nichos" in argv:
        print("Nichos:", ", ".join(sorted(NICHOS)))
        print("Sinônimos aceitos:", ", ".join(sorted(SINONIMOS)))
        return
    args = [a for i, a in enumerate(argv) if not a.startswith("--") and not (i > 0 and argv[i - 1] == "--top")]
    comps = carrega()
    if "--busca" in argv:
        q = " ".join(args).lower().split()
        pesos = {w: 2 for w in q}
        titulo = "busca: " + " ".join(q)
    else:
        nome = " ".join(args).strip().lower()
        nome = SINONIMOS.get(nome, nome)
        if nome not in NICHOS:
            print(f"Nicho '{nome}' não conhecido. Use --nichos pra ver a lista, ou --busca com palavras em inglês.")
            return
        pesos = NICHOS[nome]
        titulo = "nicho: " + nome
    res = []
    for c in comps:
        s, achou = pontua(c, pesos, leve)
        if s > 1.4:
            res.append((s, c, achou))
    res.sort(key=lambda x: -x[0])
    print(f"Originkit, {titulo} ({len(comps)} no catálogo, {len(res)} combinam). Top {top}:\n")
    for s, c, achou in res[:top]:
        marca = f"  [JÁ TEMOS: {JA_TEMOS[c['name']]}]" if c["name"] in JA_TEMOS else ""
        print(f"- {c['displayName']} ({c['name']}) · {c['category']} · {peso(c)} · nota {s:.1f}{marca}")
        print(f"  {c['description']}")
        print(f"  por causa de: {', '.join(achou)} · prévia: https://www.originkit.dev/components/{c['name']}")
    print("\nPróximo passo: abrir as prévias das 3–5 melhores no Playwright e recriar do zero (gudev/10).")


if __name__ == "__main__":
    main(sys.argv[1:])
