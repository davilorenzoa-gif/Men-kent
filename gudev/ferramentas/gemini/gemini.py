#!/usr/bin/env python3
"""Gemini pro Claude: assistir vídeo/imagem (`ver`) e gerar vídeo (`gerar`). Só biblioteca padrão.

Usado pelo servidor MCP (servidor_mcp.py) ou direto no terminal:
  python3 gudev/ferramentas/gemini/gemini.py ver "tem ghost? em que segundo?" --midia clipe.mp4 --fps 8
  python3 gudev/ferramentas/gemini/gemini.py gerar "prompt" --imagem frente.jpg --segundos 5   # só mostra o custo
  ... --confirmar                                                                              # gera e COBRA

CHAVE: nunca fica aqui. É segredo de rede do ambiente (cabeçalho x-goog-api-key, host
generativelanguage.googleapis.com). Fora da nuvem usa GEMINI_API_KEY. Doc: gudev/27-INTEGRACAO-GEMINI.md
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import re
import ssl
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

HOST = "generativelanguage.googleapis.com"
BASE = f"https://{HOST}/v1beta"
MODELO_VER = "gemini-helium"            # tem plano grátis (docs de 12/2026)
MODELO_RESERVA = "gemini-4-hydrogen"    # também tem plano grátis; entra se o padrão estiver lotado
MODELO_VIDEO = "gemini-omni-1.2-flash"  # só no plano pago
US_POR_SEGUNDO = {"360p": 0.023, "720p": 0.07, "1080p": 0.104, "4k": 0.209}
FORMATOS = ("9:16", "16:9")
MAX_INLINE = 14_000_000
MAX_ARQUIVO = 500_000_000
TIPOS = {".mp4": "video/mp4", ".mov": "video/quicktime", ".webm": "video/webm",
         ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}
RAIZ = Path(__file__).resolve().parents[3]
PASTAS_OK = (RAIZ, Path("/tmp").resolve(), Path("/root/.claude/uploads"))
YOUTUBE = re.compile(r"^https://(www\.youtube\.com/(watch\?v=|shorts/)|youtu\.be/)[\w\-?=&]+$")
CHAVE = re.compile(r"(AIza[\w\-]{10,}|AQ\.[\w\-.]{10,}|key=[^&\s\"]+)")

# A documentação pede "single continuous shot" (sem isso o modelo corta em vários planos) e inglês.
SEM_GHOST = (
    "\n\nSingle continuous unbroken shot, no scene cuts. Every object and person stays solid, unique and fully "
    "opaque in every frame, with constant shape, color and details. No ghosting, no crossfade, no dissolve, "
    "no double exposure, no duplicated or transparent objects, no trails, no morphing. The camera moves in one "
    "direction only. If the move does not fit the duration, make a smaller move; never blend two views."
)


class ErroGemini(Exception):
    """Mensagem já limpa pra mostrar."""


def limpar(t: str) -> str:
    return CHAVE.sub("[oculto]", t)


class _Redir(urllib.request.HTTPRedirectHandler):
    """Segue redirecionamento só por https e nunca leva a chave pra outro host."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        u = urllib.parse.urlparse(newurl)
        if u.scheme != "https":
            raise ErroGemini("redirecionamento sem https recusado")
        novo = super().redirect_request(req, fp, code, msg, headers, newurl)
        if novo is not None and u.hostname != HOST:
            novo.headers = {k: v for k, v in novo.headers.items() if k.lower() != "x-goog-api-key"}
        return novo


def _http(url: str, dados=None, cab=None, metodo=None, limite=600):
    if urllib.parse.urlparse(url).hostname != HOST or not url.startswith("https://"):
        raise ErroGemini("endereço fora da API do Gemini; recusado")
    if isinstance(dados, dict):
        dados = json.dumps(dados).encode()
    h = {"x-goog-api-key": os.environ.get("GEMINI_API_KEY") or "proxy-injected",
         "Content-Type": "application/json", **(cab or {})}
    req = urllib.request.Request(url, data=dados, headers=h, method=metodo)
    ab = urllib.request.build_opener(urllib.request.HTTPSHandler(context=ssl.create_default_context()), _Redir)
    try:
        with ab.open(req, timeout=limite) as r:
            return r.read(), r.headers
    except urllib.error.HTTPError as e:
        try:
            d = json.loads(e.read().decode("utf-8", "replace"))
            d = d[0] if isinstance(d, list) else d
            msg = (d.get("error") or {}).get("message", "")
        except Exception:
            msg = str(e.reason)
        dica = {400: "pedido inválido ou chave errada", 401: "falta a chave no ambiente",
                403: "chave ausente ou sem permissão", 404: "modelo não existe nesta conta",
                429: "limite do plano grátis ou falta de saldo", 503: "Google lotado; tentar depois"}.get(e.code, "")
        raise ErroGemini(limpar(f"Gemini respondeu {e.code}: {msg} ({dica})"))
    except TimeoutError:
        raise ErroGemini(f"o Gemini não respondeu em {limite} s; não repetir geração sem conferir o gasto")
    except urllib.error.URLError as e:
        raise ErroGemini(limpar(f"sem conexão com o Gemini: {e.reason}"))


def _json(*a, **k) -> dict:
    return json.loads(_http(*a, **k)[0])


def _caminho(c: str) -> Path:
    if not c or "\x00" in c:
        raise ErroGemini("caminho vazio ou inválido")
    p = Path(c)
    p = (p if p.is_absolute() else RAIZ / p).resolve()
    if not any(p.is_relative_to(b) for b in PASTAS_OK):
        raise ErroGemini(f"'{c}': só arquivos do repo, de /tmp ou enviados na conversa")
    return p


def _enviar(p: Path, tipo: str) -> str:
    n = p.stat().st_size
    _, h = _http(f"https://{HOST}/upload/v1beta/files", {"file": {"display_name": "midia"}}, {
        "X-Goog-Upload-Protocol": "resumable", "X-Goog-Upload-Command": "start",
        "X-Goog-Upload-Header-Content-Length": str(n), "X-Goog-Upload-Header-Content-Type": tipo})
    url = h.get("x-goog-upload-url")
    if not url:
        raise ErroGemini("o Gemini não devolveu o endereço de envio")
    f = _json(url, p.read_bytes(), {"X-Goog-Upload-Offset": "0", "Content-Type": tipo,
                                    "X-Goog-Upload-Command": "upload, finalize"}, "POST")["file"]
    _esperar(f["name"])
    return f["uri"]


def _esperar(nome: str, limite=600) -> None:
    fim = time.monotonic() + limite
    while time.monotonic() < fim:
        s = _json(f"{BASE}/{nome}").get("state")
        if s == "ACTIVE":
            return
        if s == "FAILED":
            raise ErroGemini("o Gemini não conseguiu processar o arquivo")
        time.sleep(4)
    raise ErroGemini(f"o arquivo {nome} não ficou pronto a tempo; não gerar de novo sem conferir")


def _midia(c: str, fps=None) -> dict:
    if YOUTUBE.match(c):
        b = {"type": "video", "uri": c}
    else:
        p = _caminho(c)
        tipo = TIPOS.get(p.suffix.lower())
        if not tipo:
            raise ErroGemini(f"'{p.name}': só {', '.join(TIPOS)} ou link do YouTube")
        if not p.is_file():
            raise ErroGemini(f"'{p.name}' não existe")
        if p.stat().st_size > MAX_ARQUIVO:
            raise ErroGemini(f"'{p.name}' passa de {MAX_ARQUIVO // 10**6} MB")
        b = {"type": tipo.split("/")[0], "mime_type": tipo}
        if p.stat().st_size <= MAX_INLINE:
            b["data"] = base64.b64encode(p.read_bytes()).decode()
        else:
            b["uri"] = _enviar(p, tipo)
    if b["type"] == "video" and "youtu" not in b.get("uri", ""):
        # Só os quadros: em 29/12/2026 os pedidos com o som dentro do MP4 travaram (o servidor também estava lotado). O som vai à parte.
        b["processing"] = {"type": "static", "fps": float(fps or 2), "content_layers": ["frames"]}
    elif b["type"] == "video" and fps:
        b["processing"] = {"type": "static", "fps": float(fps)}
    return b


def _som(c: str) -> dict:
    """Som do vídeo em WAV mono 16 kHz (até 5 min)."""
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / "som.wav"
        try:
            p = subprocess.run(["ffmpeg", "-v", "error", "-i", str(_caminho(c)), "-vn", "-t", "300", "-ac", "1",
                                "-ar", "16000", str(w)], capture_output=True, timeout=120)
        except FileNotFoundError:
            raise ErroGemini("falta o ffmpeg pra separar o som")
        if p.returncode or not w.is_file():
            raise ErroGemini(f"'{Path(c).name}' não tem som ou o ffmpeg não abriu")
        return {"type": "audio", "mime_type": "audio/wav", "data": base64.b64encode(w.read_bytes()).decode()}


def _saida(r: dict, tipo: str) -> list[dict]:
    return [c for s in r.get("steps") or [] if s.get("type") == "model_output"
            for c in s.get("content") or [] if c.get("type") == tipo]


def ver(pergunta: str, midias: list[str], fps=None, modelo=None, som=False) -> str:
    if not (pergunta or "").strip():
        raise ErroGemini("a pergunta está vazia")
    if len(midias) > 8:
        raise ErroGemini("no máximo 8 mídias")
    if fps is not None and not 0 < float(fps) <= 24:
        raise ErroGemini("fps entre 0 e 24")
    if sum(_caminho(m).stat().st_size for m in midias if not YOUTUBE.match(m) and _caminho(m).is_file()
           and _caminho(m).stat().st_size <= MAX_INLINE) > MAX_INLINE:
        raise ErroGemini("mídias pequenas somam mais de 14 MB; mande menos por vez")
    blocos = [_midia(m, fps) for m in midias]
    if som:
        blocos += [_som(m) for m, b in zip(midias, blocos) if b["type"] == "video" and not YOUTUBE.match(m)]
    corpo = {"store": False, "input": blocos + [{"type": "text", "text": pergunta.strip()}]}
    # Só aqui repete (não gera vídeo): 503 do Google é passageiro.
    fila = [modelo] * 2 if modelo else [MODELO_VER, MODELO_RESERVA, MODELO_VER]
    for i, m in enumerate(fila):
        try:
            r = _json(f"{BASE}/interactions", {"model": m, **corpo}, limite=120)
            break
        except ErroGemini as e:
            cota = "respondeu 429" in str(e)  # grátis: 20 pedidos/dia por modelo; o reserva tem cota própria
            if not (cota or "respondeu 503" in str(e)) or i == len(fila) - 1 or (cota and fila[i + 1] == m):
                raise
            time.sleep(0 if cota else 4)
    t = "\n".join(c.get("text", "") for c in _saida(r, "text")).strip()
    if not t:
        raise ErroGemini(f"resposta vazia ({r.get('status')})")
    return f"{t}\n\n— {r.get('model') or m}"


def gerar(prompt: str, saida: str = "", imagens=None, segundos=5, formato="9:16", resolucao="720p",
          confirmar=False, livre=False) -> str:
    imagens = imagens or []
    if not (prompt or "").strip():
        raise ErroGemini("o prompt está vazio")
    segundos = int(segundos)
    if not 3 <= segundos <= 15:
        raise ErroGemini("duração entre 3 e 15 segundos")
    if formato not in FORMATOS or resolucao not in US_POR_SEGUNDO:
        raise ErroGemini(f"formato: {FORMATOS}; resolução: {tuple(US_POR_SEGUNDO)}")
    if len(imagens) > 6:
        raise ErroGemini("no máximo 6 imagens")
    custo = segundos * US_POR_SEGUNDO[resolucao]
    texto = prompt.strip() + ("" if livre else SEM_GHOST)
    if confirmar is not True:
        return (f"NADA FOI GERADO. Custo estimado: US$ {custo:.2f} ({segundos} s, {resolucao}, {formato}, "
                f"{len(imagens)} imagem(ns)). Peça o ok do Davi e repita com confirmar=true.\n\nPrompt final:\n{texto}")
    destino = _caminho(saida or f"/tmp/gemini-{int(time.time())}.mp4")
    if destino.suffix.lower() != ".mp4":
        raise ErroGemini("a saída precisa terminar em .mp4")
    if destino.exists():
        raise ErroGemini(f"'{destino}' já existe; escolha outro nome")
    destino.parent.mkdir(parents=True, exist_ok=True)
    blocos = [_midia(i) for i in imagens]
    if any(b["type"] != "image" for b in blocos):
        raise ErroGemini("em 'imagens' só entra imagem")
    r = _json(f"{BASE}/interactions", {
        "model": MODELO_VIDEO, "input": blocos + [{"type": "text", "text": texto}],
        "response_format": {"type": "video", "aspect_ratio": formato, "resolution": resolucao,
                            "duration": f"{segundos}s", "delivery": "uri"}})
    v = _saida(r, "video")
    if not v:
        fala = " ".join(c.get("text", "") for c in _saida(r, "text"))
        raise ErroGemini(limpar(f"o Gemini não devolveu vídeo ({r.get('status')}): {fala}"))
    if v[0].get("data"):
        dados = base64.b64decode(v[0]["data"])
    else:
        m = re.search(r"files/([\w\-]+)", v[0].get("uri", ""))
        if not m:
            raise ErroGemini("resposta sem arquivo de vídeo")
        try:
            _esperar(f"files/{m[1]}")
            dados, _ = _http(f"{BASE}/files/{m[1]}:download?alt=media")
        except ErroGemini as e:
            raise ErroGemini(f"{e}. O vídeo JÁ FOI GERADO e cobrado: files/{m[1]}; baixar de novo, não gerar outro")
    destino.write_bytes(dados)
    return (f"Vídeo salvo em {destino} ({len(dados) / 1e6:.1f} MB). Custo estimado: US$ {custo:.2f}. "
            "Conferir quadro a quadro antes de entregar.")


def main() -> int:
    ap = argparse.ArgumentParser(description="Gemini: ver mídia ou gerar vídeo")
    sp = ap.add_subparsers(dest="acao", required=True)
    a = sp.add_parser("ver")
    a.add_argument("pergunta"); a.add_argument("--midia", action="append", default=[])
    a.add_argument("--som", action="store_true", help="manda também o som do vídeo"); a.add_argument("--fps", type=float); a.add_argument("--modelo")
    g = sp.add_parser("gerar")
    g.add_argument("prompt"); g.add_argument("--imagem", action="append", default=[])
    g.add_argument("--segundos", type=int, default=5); g.add_argument("--formato", default="9:16", choices=FORMATOS)
    g.add_argument("--resolucao", default="720p", choices=list(US_POR_SEGUNDO)); g.add_argument("--saida", default="")
    g.add_argument("--livre", action="store_true", help="sem a regra anti-ghost (pra vídeo com cortes)")
    g.add_argument("--confirmar", action="store_true", help="gera de verdade e COBRA")
    o = ap.parse_args()
    try:
        print(ver(o.pergunta, o.midia, o.fps, o.modelo, o.som) if o.acao == "ver" else
              gerar(o.prompt, o.saida, o.imagem, o.segundos, o.formato, o.resolucao, o.confirmar, o.livre))
    except ErroGemini as e:
        print(f"erro: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
