#!/usr/bin/env python3
"""PASSA RETO? · gera index.html e compositions/*.html do Reels (HyperFrames).
Tudo que é texto e tempo está aqui em cima; rode `python3 build.py` depois de mudar.
Tempo do Reels = tempo da música − 4 s (trilha original do BEYOND DIGITAL 3.0, 120 bpm: batida a cada 0,5 s)."""
import re
from pathlib import Path

AQUI = Path(__file__).parent
W, H = 1080, 1920
DUR = 30.0

# ---------- textos (troque aqui) ----------
PORTA_1 = ["SEU", "CLIENTE", "PASSA", "RETO."]
PORTA_2 = ["ATÉ O SITE", "FAZER", "ALGO."]
SITES = {
    "katraka": dict(start=3.4, dur=4.7, vid=("katraka.mp4", 0.1, 4.5), credito="KATRAKA · site feito pela GuDev",
                    palavras=[(0.6, "DESLIGADO."), (1.1, "LANTERNA."), (2.1, "FAROL BAIXO."), (3.1, "FAROL ALTO.")],
                    entrada=None, saida="cima"),
    "andrade": dict(start=7.75, dur=4.25, vid=("andrade.mp4", 0.25, 4.0), credito="ANDRADE FERRO E AÇO · site feito pela GuDev",
                    palavras=[(0.45, "CORTE."), (1.25, "DOBRA."), (2.25, "ARMAÇÃO."), (3.25, "ENTREGA.")],
                    entrada="baixo", saida=None),
    "pecai": dict(start=12.0, dur=4.2, vid=("pecai.mp4", 0.0, 2.5), vid2=("pecai_msg.mp4", 2.5, 1.5),
                  credito="PÉÇAÍ · site feito pela GuDev",
                  palavras=[(0.15, "MONTA O PEDIDO."), (2.5, "VAI PRO WHATSAPP.")],
                  toques=[(0.5, .85, .1204), (1.0, .85, .1204), (1.5, .85, .2603), (2.0, .85, .4001)],
                  entrada="soco", saida=None),
}
CLAIM = ["SITE QUE", "FAZ O", "CLIENTE", "PARAR."]
VENDEM = ["SITES QUE", "VENDEM."]
MONTAGEM = [("katraka_topo.mp4", 0.0), ("andrade_topo.mp4", 0.0), ("pecai_topo.mp4", 0.0), ("katraka.mp4", 3.7)]
ARROBA = "@gudev.ofc"
CHAMADA = "chama no link da bio"
PROJETOS = "Projetos: Katraka · Andrade Ferro e Aço · Péçaí"

# ---------- cartão do site (o celular sem moldura) ----------
ESC = 0.6
CW, CH = round(W * ESC), round(H * ESC)
CX, CY = (W - CW) // 2, 476

FONTES = """
@font-face{font-family:'Bricolage';src:url('assets/fonts/bricolage.woff2') format('woff2');font-weight:200 800;font-display:block}
@font-face{font-family:'Instrument';src:url('assets/fonts/instrument-sans.woff2') format('woff2');font-weight:400 700;font-display:block}
"""
# porta de aço da marca (mesmas lâminas do site da GuDev, em escala de vídeo)
LAMINAS = "repeating-linear-gradient(180deg,#FF8240 0 4px,#FF5B0A 4px 30px,#EC5003 30px 46px,#B23B00 46px 50px,#FF6C21 50px 56px)"
SULCOS = "repeating-linear-gradient(180deg,rgba(255,255,255,.10) 0 4px,transparent 4px 30px,rgba(0,0,0,.10) 30px 46px,rgba(0,0,0,.30) 46px 50px,transparent 50px 56px)"
PORTA_CSS = f"""
.porta{{position:absolute;left:0;top:0;width:{W}px;height:{H + 40}px;background:{LAMINAS};overflow:hidden}}
.porta .tinta{{position:absolute;left:0;top:0;width:{W}px;height:{H}px}}
.porta .sulcos{{position:absolute;left:0;top:0;width:{W}px;height:{H + 40}px;background:{SULCOS}}}
.porta .sombra{{position:absolute;left:0;top:0;width:{W}px;height:{H + 40}px;background:radial-gradient(120% 70% at 50% 42%,rgba(0,0,0,0) 40%,rgba(40,10,0,.45) 100%)}}
.porta .trilho{{position:absolute;left:0;bottom:0;width:{W}px;height:48px;background:linear-gradient(180deg,#7a2a00,#3a1300 60%,#1b0900)}}
.porta .puxador{{position:absolute;left:{W // 2 - 90}px;bottom:14px;width:180px;height:18px;border-radius:9px;background:linear-gradient(180deg,#d9d4cc,#77716a)}}
.porta .linha{{position:absolute;left:0;width:{W}px;text-align:center;font-family:'Bricolage';font-weight:800;color:#15110e;letter-spacing:-.02em;line-height:1;white-space:nowrap}}
"""


def tam(txt, larg=760, maxi=200, k=0.64):
    """tamanho da fonte pra linha caber na largura (Bricolage 800 em caixa alta ≈ 0,64 em por letra)."""
    return min(maxi, int(larg / (len(txt) * k)))


def linhas(prefixo, textos, topo, maxi=190, gap=0.04):
    """empilha linhas centradas; devolve html e a altura total."""
    out, y = [], topo
    for i, t in enumerate(textos):
        fs = tam(t, maxi=maxi)
        out.append(f'<div id="{prefixo}{i}" class="linha" style="top:{y}px;font-size:{fs}px">{t}</div>')
        y += int(fs * (0.92 + gap))
    return "\n".join(out), y - topo


def cena(cid, css, corpo, js):
    return f"""<template>
<style>
{FONTES}
#root{{position:absolute;inset:0;overflow:hidden}}
{css}
</style>
<div id="root" data-composition-id="{cid}" data-width="{W}" data-height="{H}">
{corpo}
</div>
<script>
(function(){{
const tl = gsap.timeline({{ paused: true }});
{js}
window.__timelines["{cid}"] = tl;
}})();
</script>
</template>
"""


# ---------- 1 · PORTA (0 → 4 s) ----------
def porta():
    l1, h1 = linhas("p-a", PORTA_1, 0, maxi=200)
    l2, h2 = linhas("p-b", PORTA_2, 0, maxi=210)
    t1 = 768 - h1 // 2 - 20
    t2 = 768 - h2 // 2 - 20
    corpo = f"""
<div id="p-porta" class="porta">
  <div id="p-zoom" class="tinta">
    <div id="p-g1" class="tinta" style="top:{t1}px">{l1}</div>
    <div id="p-g2" class="tinta" style="top:{t2}px">{l2}
      <div id="p-risco" style="position:absolute;left:{W // 2 - 230}px;top:{h2 + 4}px;width:460px;height:22px;background:#15110e"></div>
    </div>
  </div>
  <div class="sulcos"></div><div class="sombra"></div>
  <div id="p-farol" style="position:absolute;left:0;top:0;width:520px;height:{H + 40}px;background:linear-gradient(90deg,rgba(255,236,210,0),rgba(255,236,210,.55) 50%,rgba(255,236,210,0));mix-blend-mode:screen"></div>
  <div class="trilho"></div><div class="puxador"></div>
</div>"""
    js = f"""
gsap.set("#p-zoom",{{scale:1,transformOrigin:"50% 40%"}});
gsap.set("#p-farol",{{x:-560,opacity:0}});
gsap.set("#p-g2 .linha",{{opacity:0,scale:1.5}});
gsap.set("#p-risco",{{scaleX:0,transformOrigin:"0% 50%"}});
gsap.set("#p-porta",{{y:0}});
// leve aproximação: a rua parada
tl.to("#p-zoom",{{scale:1.045,duration:1.25,ease:"none"}},0);
// o farol de um carro passa na porta (o cliente passando reto)
tl.to("#p-farol",{{opacity:1,duration:.08}},.42).to("#p-farol",{{x:{W + 40},duration:.62,ease:"power1.in"}},.42);
// "passa reto": as palavras vão embora pra direita
tl.to("#p-g1 .linha",{{x:1250,skewX:-18,duration:.26,ease:"power3.in",stagger:.035}},1.12);
// a resposta, uma palavra por batida
tl.to("#p-zoom",{{scale:1,duration:.01}},1.49);
tl.to("#p-b0",{{opacity:1,scale:1,duration:.16,ease:"power4.out"}},1.5);
tl.to("#p-b1",{{opacity:1,scale:1,duration:.16,ease:"power4.out"}},2.0);
tl.to("#p-b2",{{opacity:1,scale:1,duration:.16,ease:"power4.out"}},2.5);
tl.to("#p-risco",{{scaleX:1,duration:.22,ease:"power3.out"}},3.0);
// a porta treme e sobe de uma vez
tl.to("#p-porta",{{y:-10,duration:.06,ease:"power1.out"}},3.2).to("#p-porta",{{y:0,duration:.08,ease:"power1.in"}},3.26);
tl.to("#p-porta",{{y:-{H + 80},duration:.5,ease:"power2.in"}},3.45);
"""
    return cena("porta", PORTA_CSS, corpo, js)


# ---------- 2-4 · SITES ----------
FAIXA_CSS = f"""
.faixa{{position:absolute;left:0;top:296px;width:{W}px;height:164px;background:{LAMINAS};overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.45)}}
.faixa .sulcos{{position:absolute;left:0;top:0;width:{W}px;height:164px;background:{SULCOS}}}
.faixa .palavra{{position:absolute;left:0;top:14px;width:{W}px;height:100px;line-height:100px;text-align:center;font-family:'Bricolage';font-weight:800;color:#15110e;letter-spacing:-.02em;white-space:nowrap}}
.faixa .credito{{position:absolute;left:0;top:116px;width:{W}px;text-align:center;font-family:'Instrument';font-weight:600;font-size:30px;color:#15110e;letter-spacing:.02em}}
.cartao{{position:absolute;left:{CX}px;top:{CY}px;width:{CW}px;height:{CH}px;border-radius:40px;overflow:hidden;background:#000;box-shadow:0 0 0 3px rgba(255,255,255,.08),0 40px 90px rgba(0,0,0,.6)}}
.cartao video{{position:absolute;left:0;top:0;width:{CW}px;height:{CH}px;object-fit:cover}}
.toque{{position:absolute;width:120px;height:120px;border-radius:60px;border:5px solid #fff;box-shadow:0 0 18px rgba(255,255,255,.6)}}
.dedo{{position:absolute;width:56px;height:56px;border-radius:28px;background:rgba(255,255,255,.55)}}
"""


def site(nome, d):
    p = nome[:2] + "-"
    pal = "\n".join(
        f'<div id="{p}w{i}" class="palavra" style="font-size:{tam(t, 740, 96)}px">{t}</div>' for i, (_, t) in enumerate(d["palavras"]))
    vids = [f'<video id="{p}v1" class="clip" src="assets/sites/{d["vid"][0]}" data-start="{d["vid"][1]}" data-duration="{d["vid"][2]}" data-track-index="1" muted playsinline></video>']
    if d.get("vid2"):
        vids.append(f'<video id="{p}v2" class="clip" src="assets/sites/{d["vid2"][0]}" data-start="{d["vid2"][1]}" data-duration="{d["vid2"][2]}" data-track-index="1" muted playsinline></video>')
    toques = ""
    for i, (t, x, y) in enumerate(d.get("toques", [])):
        px, py = CX + x * CW, CY + y * CH
        toques += f'<div id="{p}r{i}" class="toque" style="left:{px - 60:.0f}px;top:{py - 60:.0f}px"></div><div id="{p}d{i}" class="dedo" style="left:{px - 28:.0f}px;top:{py - 28:.0f}px"></div>\n'
    corpo = f"""
<div id="{p}cartao" class="cartao">{''.join(vids)}</div>
{toques}
<div id="{p}faixa" class="faixa">{pal}<div class="sulcos"></div><div id="{p}cred" class="credito">{d["credito"]}</div></div>"""
    js = [f'gsap.set("#{p}faixa .palavra",{{rotationX:-90,transformOrigin:"50% 50% -50px",opacity:0}});',
          f'gsap.set("#{p}cartao",{{y:0,x:0,scale:1,opacity:1,transformOrigin:"50% 40%"}});',
          f'gsap.set("#{p}faixa",{{x:0}});',
          f'gsap.set("#{p}cred",{{opacity:0}});']
    if d["entrada"] == "baixo":
        js.append(f'gsap.set("#{p}cartao",{{y:1500}}); gsap.set("#{p}faixa",{{x:{W + 40}}});')
        js.append(f'tl.to("#{p}cartao",{{y:0,duration:.28,ease:"power3.out"}},{d["vid"][1]});')
        js.append(f'tl.to("#{p}faixa",{{x:0,duration:.25,ease:"power3.out"}},.3);')
    elif d["entrada"] == "soco":
        js.append(f'gsap.set("#{p}cartao",{{scale:1.14}});')
        js.append(f'tl.to("#{p}cartao",{{scale:1,duration:.3,ease:"power3.out"}},0);')
    else:  # katraka: a porta sobe revelando; a faixa entra pela esquerda
        js.append(f'gsap.set("#{p}faixa",{{x:-{W + 40}}});')
        js.append(f'tl.to("#{p}faixa",{{x:0,duration:.25,ease:"power3.out"}},.45);')
    # empurrãozinho lento no cartão enquanto o site trabalha
    t_ini = d["vid"][1] + .3
    js.append(f'tl.to("#{p}cartao",{{scale:"+=0.035",duration:{d["dur"] - t_ini - .4:.2f},ease:"none"}},{t_ini:.2f});')
    pals = d["palavras"]
    for i, (t, _) in enumerate(pals):
        js.append(f'tl.to("#{p}w{i}",{{rotationX:0,opacity:1,duration:.2,ease:"back.out(1.6)"}},{t});')
        if i + 1 < len(pals):
            js.append(f'tl.to("#{p}w{i}",{{rotationX:90,opacity:0,duration:.16,ease:"power2.in"}},{pals[i + 1][0] - .14:.2f});')
    js.append(f'tl.to("#{p}cred",{{opacity:.85,duration:.2}},{pals[0][0] + .15:.2f});')
    for i, (t, _, _) in enumerate(d.get("toques", [])):
        js.append(f'gsap.set("#{p}r{i}",{{scale:.3,opacity:0}}); gsap.set("#{p}d{i}",{{scale:.6,opacity:0}});')
        js.append(f'tl.to("#{p}d{i}",{{scale:1,opacity:1,duration:.08}},{t - .12:.2f}).to("#{p}d{i}",{{scale:.7,opacity:0,duration:.18}},{t + .06:.2f});')
        js.append(f'tl.to("#{p}r{i}",{{opacity:1,duration:.04}},{t:.2f}).to("#{p}r{i}",{{scale:1.5,opacity:0,duration:.42,ease:"power2.out"}},{t + .05:.2f});')
    if d["saida"] == "cima":  # chicote pra cima; a Andrade sobe por baixo
        js.append(f'tl.to("#{p}cartao",{{y:-1700,duration:.28,ease:"power3.in"}},{d["dur"] - .32:.2f});')
        js.append(f'tl.to("#{p}faixa",{{x:{W + 40},duration:.24,ease:"power3.in"}},{d["dur"] - .32:.2f});')
        fim_v = d["vid"][1] + d["vid"][2]  # quando o vídeo do site acaba, o cartão some (sem quadro preto)
        js.append(f'tl.set("#{p}cartao",{{opacity:0}},{fim_v - 1/30:.3f});')
    return cena(nome, FAIXA_CSS, corpo, "\n".join(js))


# ---------- 5 · CLAIM (15,6 → 22,5 s) ----------
def claim():
    l1, h1 = linhas("c-a", CLAIM, 0, maxi=200)
    l2, h2 = linhas("c-b", VENDEM, 0, maxi=196)
    t1, t2 = 768 - h1 // 2 - 20, 768 - h2 // 2 - 20
    VW, VH = round(W * .55), round(H * .55)
    VX, VY = (W - VW) // 2, 330
    vids = "\n".join(
        f'<video id="c-m{i}" class="clip" src="assets/sites/{f}" data-start="{2.4 + i * .5:.2f}" data-duration="0.5" data-media-start="{ms}" data-track-index="1" muted playsinline style="position:absolute;left:0;top:0;width:{VW}px;height:{VH}px;object-fit:cover"></video>'
        for i, (f, ms) in enumerate(MONTAGEM))
    corpo = f"""
<div id="c-porta" class="porta" data-layout-allow-overflow>
  <div id="c-zoom" class="tinta">
    <div id="c-g1" class="tinta" style="top:{t1}px">{l1}</div>
    <div id="c-g2" class="tinta" style="top:{t2}px">{l2}
      <div id="c-risco" style="position:absolute;left:{W // 2 - 320}px;top:{h2 + 6}px;width:640px;height:26px;background:#15110e"></div>
    </div>
  </div>
  <div class="sulcos"></div><div class="sombra"></div>
  <div id="c-vitrine" style="position:absolute;left:{VX}px;top:{VY}px;width:{VW}px;height:{VH}px;border-radius:30px;overflow:hidden;background:#0D0D0D;box-shadow:0 0 0 14px #15110e,0 30px 80px rgba(0,0,0,.5)">{vids}</div>
  <div class="trilho"></div><div class="puxador"></div>
</div>"""
    js = f"""
gsap.set("#c-porta",{{y:-{H + 80}}});
gsap.set("#c-zoom",{{scale:1,transformOrigin:"50% 40%"}});
gsap.set("#c-g1 .linha, #c-g2 .linha",{{opacity:0,scale:1.5}});
gsap.set("#c-risco",{{scaleX:0,transformOrigin:"0% 50%"}});
gsap.set("#c-vitrine",{{scale:0,opacity:0}});
// a porta desce por cima da Péçaí
tl.to("#c-porta",{{y:0,duration:.4,ease:"power2.in"}},.1).to("#c-porta",{{y:-22,duration:.07,ease:"power1.out"}},.5).to("#c-porta",{{y:0,duration:.09,ease:"power1.in"}},.57);
tl.to("#c-a0",{{opacity:1,scale:1,duration:.16,ease:"power4.out"}},.9);
tl.to("#c-a1",{{opacity:1,scale:1,duration:.16,ease:"power4.out"}},1.15);
tl.to("#c-a2",{{opacity:1,scale:1,duration:.16,ease:"power4.out"}},1.4);
tl.to("#c-a3",{{opacity:1,scale:1,duration:.16,ease:"power4.out"}},1.9);
// abre uma vitrine na porta: os três sites, um por batida
tl.to("#c-g1",{{y:-1400,duration:.24,ease:"power3.in"}},2.2);
tl.to("#c-vitrine",{{scale:1,opacity:1,duration:.22,ease:"back.out(1.4)"}},2.36);
tl.to("#c-vitrine",{{scale:0,opacity:0,duration:.18,ease:"power3.in"}},4.22);
// SITES QUE VENDEM.
tl.to("#c-b0",{{opacity:1,scale:1,duration:.16,ease:"power4.out"}},4.4);
tl.to("#c-b1",{{opacity:1,scale:1,duration:.16,ease:"power4.out"}},4.9);
tl.to("#c-risco",{{scaleX:1,duration:.24,ease:"power3.out"}},5.4);
tl.to("#c-zoom",{{scale:1.06,duration:1.0,ease:"power1.in"}},5.4);
tl.to("#c-porta",{{y:-8,duration:.05}},5.9).to("#c-porta",{{y:0,duration:.05}},5.95).to("#c-porta",{{y:-14,duration:.05}},6.15).to("#c-porta",{{y:0,duration:.05}},6.2);
// a porta sobe pro logo
tl.to("#c-porta",{{y:-{H + 80},duration:.45,ease:"power2.in"}},6.38);
"""
    return cena("claim", PORTA_CSS, corpo, js)


# ---------- 6 · LOGO + CHAMADA (21,9 → 30 s) ----------
def final():
    svg = (AQUI / "assets/logo-paths.svg").read_text()
    paths = "".join(re.findall(r"<path[^>]*/>", svg, re.S))
    LW = 760
    LH = round(LW * 488 / 2104)
    LY = 700
    css = f"""
#f-fundo{{position:absolute;left:0;top:0;width:{W}px;height:{H}px;background:radial-gradient(70% 40% at 50% 34%,#2a1a10 0%,#141110 45%,#0b0a09 100%)}}
#f-chao{{position:absolute;left:0;top:{H - 520}px;width:{W}px;height:520px;background:linear-gradient(180deg,rgba(255,91,10,0),rgba(255,91,10,.07))}}
#f-mask{{position:absolute;left:{(W - LW) // 2}px;top:{LY}px;width:{LW}px;height:{LH + 20}px;overflow:hidden}}
#f-logo{{position:absolute;left:0;top:10px;width:{LW}px;height:{LH}px}}
#f-luz{{position:absolute;left:{(W - LW) // 2 + LW - 4}px;top:{LY - 30}px;width:8px;height:{LH + 80}px;background:#FF5B0A;box-shadow:0 0 30px 10px rgba(255,91,10,.65)}}
.f-txt{{position:absolute;left:0;width:{W}px;text-align:center;white-space:nowrap}}
"""
    corpo = f"""
<div id="f-fundo"></div><div id="f-chao"></div>
<div id="f-bloco" style="position:absolute;left:0;top:0;width:{W}px;height:{H}px">
  <div id="f-mask"><div id="f-in" style="position:absolute;left:0;top:0;width:{LW}px;height:{LH + 20}px"><svg id="f-logo" viewBox="0 0 2104 488">{paths}</svg></div></div>
  <div id="f-luz"></div>
  <div id="f-slogan" class="f-txt" style="top:{LY + LH + 60}px;font-family:'Instrument';font-weight:500;font-size:52px;color:#F5F3F0">Sites que vendem.</div>
</div>
<div id="f-arroba" class="f-txt" style="top:800px;font-family:'Bricolage';font-weight:800;font-size:{tam(ARROBA, 780, 130, .6)}px;color:#F5F3F0;letter-spacing:-.02em">{ARROBA}</div>
<div id="f-chama" class="f-txt" style="top:960px;font-family:'Instrument';font-weight:600;font-size:48px;color:#FF7A33">{CHAMADA}</div>
<div id="f-seta" class="f-txt" style="top:1030px;font-family:'Instrument';font-weight:600;font-size:64px;color:#FF7A33">↓</div>
<div id="f-proj" class="f-txt" style="top:1190px;font-family:'Instrument';font-weight:500;font-size:30px;color:#b9b2aa">{PROJETOS}</div>
"""
    js = f"""
gsap.set("#f-mask",{{x:-{LW}}}); gsap.set("#f-in",{{x:{LW}}});
gsap.set("#f-luz",{{x:-{LW},opacity:0}});
gsap.set("#f-slogan",{{opacity:0,y:30}});
gsap.set("#f-bloco",{{y:0}});
gsap.set("#f-arroba, #f-chama, #f-proj",{{opacity:0,y:40}});
gsap.set("#f-seta",{{opacity:0,y:0}});
// risco de luz laranja revela o logo
tl.to("#f-luz",{{opacity:1,duration:.06}},.42);
tl.to("#f-mask",{{x:0,duration:.75,ease:"power2.inOut"}},.45).to("#f-in",{{x:0,duration:.75,ease:"power2.inOut"}},.45).to("#f-luz",{{x:0,duration:.75,ease:"power2.inOut"}},.45);
tl.to("#f-luz",{{opacity:0,scaleY:1.4,duration:.3}},1.22);
tl.to("#f-slogan",{{opacity:1,y:0,duration:.35,ease:"power3.out"}},1.6);
// sobe e abre a chamada
tl.to("#f-bloco",{{y:-330,duration:.45,ease:"power3.inOut"}},3.4);
tl.to("#f-arroba",{{opacity:1,y:0,duration:.3,ease:"power3.out"}},3.6);
tl.to("#f-chama",{{opacity:1,y:0,duration:.3,ease:"power3.out"}},4.1);
tl.to("#f-seta",{{opacity:1,duration:.2}},4.4);
tl.to("#f-seta",{{y:22,duration:.25,ease:"sine.inOut",yoyo:true,repeat:11}},4.6);
tl.to("#f-proj",{{opacity:1,y:0,duration:.3,ease:"power3.out"}},4.9);
"""
    return cena("final", css, corpo, js)


# ---------- som: cada efeito com o pico 1 quadro depois da imagem ----------
PICO = {"whoosh": .162, "whoosh-short": .16, "whoosh-cinematic": 2.503, "impact-bass-1": .073, "impact-bass-2": .073,
        "pop": .12, "click-soft": .03, "riser": 3.472}
LEN = {"whoosh": .57, "whoosh-short": .57, "whoosh-cinematic": 5.5, "impact-bass-1": 2.1, "impact-bass-2": 2.59,
       "pop": .72, "click-soft": .36, "riser": 10.0}
SONS = [  # (tempo da imagem no Reels, arquivo, volume, duração)
    (0.55, "whoosh-short", .55, None),      # farol passando
    (1.20, "whoosh", .6, None),             # palavras vão embora
    (1.50, "impact-bass-1", .5, 1.2),
    (2.00, "pop", .55, None), (2.50, "pop", .55, None),
    (3.60, "whoosh-cinematic", .7, 3.0),    # vento da porta subindo
    (4.50, "click-soft", .7, None), (5.50, "pop", .45, None), (6.50, "click-soft", .7, None),
    (7.85, "whoosh", .6, None),
    (9.00, "pop", .45, None), (10.00, "click-soft", .7, None), (11.00, "pop", .45, None),
    (12.00, "whoosh-short", .5, None),
    (12.50, "click-soft", .8, None), (13.00, "click-soft", .8, None), (13.50, "click-soft", .8, None), (14.00, "click-soft", .8, None),
    (14.50, "pop", .5, None),
    (16.00, "whoosh-cinematic", .7, 3.0),   # vento da porta descendo
    (16.50, "pop", .4, None), (17.00, "pop", .4, None), (17.50, "pop", .4, None),
    (18.00, "whoosh-short", .5, None),
    (20.00, "impact-bass-2", .5, 1.4), (20.50, "pop", .45, None),
    (22.00, "riser", .45, None),            # riser até o logo
    (22.05, "impact-bass-1", .7, 2.0),
    (22.25, "whoosh-cinematic", .75, 3.0),  # vento da porta subindo
    (25.40, "whoosh", .45, None),
]


def index():
    hosts = [("porta", 0, 4.0, 5), ("katraka", 3.4, 4.7, 2), ("andrade", 7.75, 4.25, 3), ("pecai", 12.0, 4.2, 4),
             ("claim", 15.6, 6.9, 6), ("final", 21.9, 8.1, 1)]
    hh = "\n".join(
        f'<div id="{c}" data-composition-id="{c}" data-composition-src="compositions/{c}.html" data-start="{s}" data-duration="{d}" data-track-index="{1 if i % 2 == 0 else 2}" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:{z}"></div>'
        for i, (c, s, d, z) in enumerate(hosts))
    aa, faixas = [], []
    for i, (t, f, v, dur) in enumerate(SONS):
        st = t + 1 / 30 - PICO[f]
        ms = 0
        if st < 0:
            ms, st = -st, 0
        dd = dur or LEN[f]
        if f == "riser":
            st, ms, dd = t - PICO[f], 0, PICO[f] + .3
        fim = st + dd
        lane = next(k for k in range(len(faixas) + 1) if k == len(faixas) or faixas[k] <= st)
        if lane == len(faixas): faixas.append(0)
        faixas[lane] = fim
        lane += 4
        aa.append(f'<audio id="sfx{i:02d}" class="clip" src="assets/sfx/{f}.mp3" data-start="{st:.3f}" data-duration="{dd:.2f}"'
                  + (f' data-media-start="{ms:.3f}"' if ms else "") + f' data-volume="{v}" data-track-index="{lane}"></audio>')
    return f"""<!doctype html>
<html lang="pt-BR" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width={W}, height={H}" />
<script src="assets/gsap.min.js"></script>
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{margin:0;width:{W}px;height:{H}px;overflow:hidden;background:#0D0D0D}}
#fundo{{position:absolute;inset:0;background:radial-gradient(80% 50% at 50% 45%,#22180f 0%,#0D0D0D 70%)}}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="{W}" data-height="{H}">
<div id="fundo"></div>
{hh}
<audio id="musica" class="clip" src="assets/musica.m4a" data-start="0" data-duration="{DUR}" data-volume="0.8" data-track-index="3"></audio>
{chr(10).join(aa)}
</div>
<script>
window.__timelines = window.__timelines || {{}};
window.__timelines["main"] = gsap.timeline({{ paused: true }});
</script>
</body>
</html>
"""


if __name__ == "__main__":
    (AQUI / "compositions").mkdir(exist_ok=True)
    (AQUI / "compositions/porta.html").write_text(porta())
    for n, d in SITES.items():
        (AQUI / f"compositions/{n}.html").write_text(site(n, d))
    (AQUI / "compositions/claim.html").write_text(claim())
    (AQUI / "compositions/final.html").write_text(final())
    (AQUI / "index.html").write_text(index())
    print("ok")
