#!/usr/bin/env python3
"""consultar_gpt: manda pergunta, trecho de código ou pedido de revisão pra um modelo GPT.

Só biblioteca padrão. Usado de 2 jeitos:
  - pelo servidor MCP (servidor_mcp.py), que expõe a ferramenta `consultar_gpt` ao Claude;
  - direto no terminal (plano B, se o MCP não carregar):
      python3 gudev/ferramentas/gpt/consultar_gpt.py "pergunta" --modo revisao --arquivo sites/x/index.html
      git diff | python3 gudev/ferramentas/gpt/consultar_gpt.py "revisa esse diff" --modo revisao --trecho -

CHAVE: nunca fica aqui. Na nuvem do Claude Code ela é um "segredo de rede" do ambiente:
o proxy coloca o cabeçalho Authorization nas chamadas pra api.openai.com. Por isso o código
manda um valor falso ("proxy-injected") quando não existe OPENAI_API_KEY. Detalhes: gudev/13-INTEGRACAO-GPT.md
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import re
import ssl
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

API_URL = "https://api.openai.com/v1/responses"
MODELO_PADRAO = "gpt-5.4-mini"
TIMEOUT_S = 180
MAX_SAIDA_TOKENS = 6000
MAX_BYTES_ARQUIVO = 200_000      # por arquivo
MAX_CHARS_ENTRADA = 400_000      # tudo junto (pergunta + trecho + arquivos)
ESFORCOS = ("low", "medium", "high")
MAX_IMAGENS = 8
MAX_BYTES_IMAGEM = 5_000_000
TIPOS_IMAGEM = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}

RAIZ_REPO = Path(__file__).resolve().parents[3]

INSTRUCOES_BASE = (
    "Você é um consultor técnico sênior ajudando outro assistente de IA (Claude) que trabalha "
    "no repositório da GuDev, uma empresa de sites para comércios locais. Responda em português do Brasil, "
    "direto e concreto. Não invente APIs, bibliotecas, preços ou fatos: se não tiver certeza, diga. "
    "Quando citar código, diga o arquivo e a linha ou o trecho exato. Sua resposta será analisada "
    "criticamente antes de ser aplicada."
)
INSTRUCOES_MODO = {
    "pergunta": "Responda à pergunta. Se houver mais de um caminho, recomende um e diga por quê.",
    "codigo": (
        "Escreva ou corrija o código pedido. Entregue o código completo do trecho alterado, "
        "sem reticências, e explique em poucas linhas o que mudou e por quê."
    ),
    "revisao": (
        "Faça uma revisão de código. Liste os problemas do mais grave ao menos grave, cada um com: "
        "gravidade (alta/média/baixa), onde está, por que é um problema, um cenário concreto que quebra "
        "e a correção sugerida. Cubra bugs, segurança, desempenho (inclusive em celular) e acessibilidade. "
        "Não liste gosto pessoal como problema. Se não achar nada sério, diga isso."
    ),
    "design": (
        "Você é diretor de arte e artista de 3D/render sênior (nível estúdio premiado). Olhe as imagens com "
        "rigor: diga o que denuncia amadorismo, do mais grave ao menos grave (material, luz, reflexo, "
        "composição, tipografia, cor), por que cada ponto pesa e a correção técnica concreta (valores, "
        "técnica, referência de estúdio). Separe o que é limite do modelo/asset do que é limite de "
        "shader/luz/câmera. Termine com as 3 mudanças de maior impacto, em ordem. Sem elogio vazio."
    ),
}

# Arquivos que nunca saem daqui, mesmo se pedirem.
PASTAS_BLOQUEADAS = re.compile(r"(^|/)\.git(/|$)")
NOMES_BLOQUEADOS = re.compile(
    r"^(\.env(\..*)?|settings\.local\.json|\.netrc|\.npmrc|\.pypirc|id_rsa.*|id_ed25519.*)$"
    r"|credential|secret|segredo|senha|password|\.pem$|\.key$|\.p12$|\.pfx$",
    re.IGNORECASE,
)
PADRAO_CHAVE = re.compile(r"(sk-[A-Za-z0-9_\-*]{6,}|Bearer\s+[A-Za-z0-9_\-.]{8,})")


# Preço do gpt-5.4-mini em US$ por 1 milhão de tokens (sites de terceiros em 12/2026;
# conferir em developers.openai.com/pricing). Só pra estimativa do modo seco.
PRECO_US_POR_MILHAO = {"gpt-5.4-mini": (0.75, 4.50), "gpt-5.4-nano": (0.20, 1.25)}


class _SemRedirecionar(urllib.request.HTTPRedirectHandler):
    """Nunca segue redirecionamento: o cabeçalho Authorization iria junto pra outro endereço."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise ErroConsulta(f"a OpenAI pediu redirecionamento ({code}); recusado por segurança")


class ErroConsulta(Exception):
    """Erro com mensagem já limpa (sem chave) pra mostrar ao usuário."""


def limpar(texto: str) -> str:
    """Tira qualquer coisa com cara de chave antes de mostrar uma mensagem."""
    return PADRAO_CHAVE.sub("[oculto]", texto)


def ler_arquivo(caminho: str) -> tuple[str, str]:
    """Lê um arquivo de texto do repo. Recusa o que estiver fora do repo, segredo ou binário."""
    if not caminho or "\x00" in caminho:
        raise ErroConsulta("caminho de arquivo vazio ou inválido")
    p = Path(caminho)
    p = (p if p.is_absolute() else RAIZ_REPO / p).resolve()
    try:
        rel = p.relative_to(RAIZ_REPO).as_posix()
    except ValueError:
        raise ErroConsulta(f"'{caminho}' está fora do repositório; só arquivos do repo podem ser enviados")
    if PASTAS_BLOQUEADAS.search(rel) or NOMES_BLOQUEADOS.search(p.name):
        raise ErroConsulta(f"'{rel}' parece conter segredo ou credencial; não é enviado")
    if not p.is_file():
        raise ErroConsulta(f"'{rel}' não existe ou não é um arquivo")
    tamanho = p.stat().st_size
    if tamanho > MAX_BYTES_ARQUIVO:
        raise ErroConsulta(
            f"'{rel}' tem {tamanho // 1000} KB (limite {MAX_BYTES_ARQUIVO // 1000} KB); mande só o trecho que importa"
        )
    dados = p.read_bytes()
    if b"\x00" in dados[:8000]:
        raise ErroConsulta(f"'{rel}' é binário; só arquivos de texto")
    return rel, dados.decode("utf-8", errors="replace")


def montar_entrada(pergunta: str, trecho: str = "", arquivos: list[str] | None = None) -> str:
    partes = [pergunta.strip()]
    if trecho and trecho.strip():
        partes.append("### Trecho\n```\n" + trecho.rstrip() + "\n```")
    for caminho in arquivos or []:
        rel, conteudo = ler_arquivo(caminho)
        partes.append(f"### Arquivo: {rel}\n```\n{conteudo.rstrip()}\n```")
    entrada = "\n\n".join(partes)
    if len(entrada) > MAX_CHARS_ENTRADA:
        raise ErroConsulta(
            f"entrada com {len(entrada)} caracteres (limite {MAX_CHARS_ENTRADA}); mande menos arquivos ou só trechos"
        )
    return entrada


def ler_imagem(caminho: str) -> dict:
    """Imagem do repo ou de /tmp (prints da sessão) vira data URL pra visão do GPT."""
    if not caminho or "\x00" in caminho:
        raise ErroConsulta("caminho de imagem vazio ou inválido")
    p = Path(caminho)
    p = (p if p.is_absolute() else RAIZ_REPO / p).resolve()
    dentro = False
    for base in (RAIZ_REPO, Path("/tmp").resolve()):
        try:
            p.relative_to(base); dentro = True
        except ValueError:
            pass
    if not dentro:
        raise ErroConsulta(f"'{caminho}': só imagens do repo ou de /tmp")
    if PASTAS_BLOQUEADAS.search(p.as_posix()) or NOMES_BLOQUEADOS.search(p.name):
        raise ErroConsulta(f"'{p.name}' parece conter segredo; não é enviado")
    tipo = TIPOS_IMAGEM.get(p.suffix.lower())
    if not tipo:
        raise ErroConsulta(f"'{p.name}': só png, jpg ou webp")
    if not p.is_file():
        raise ErroConsulta(f"'{p.name}' não existe")
    if p.stat().st_size > MAX_BYTES_IMAGEM:
        raise ErroConsulta(f"'{p.name}' passa de {MAX_BYTES_IMAGEM // 1_000_000} MB; reduza")
    dados = base64.b64encode(p.read_bytes()).decode("ascii")
    return {"type": "input_image", "image_url": f"data:{tipo};base64,{dados}", "detail": "high"}


def _extrair_texto(resposta: dict) -> str:
    textos = []
    for item in resposta.get("output") or []:
        if item.get("type") != "message":
            continue
        for bloco in item.get("content") or []:
            if bloco.get("type") == "output_text" and bloco.get("text"):
                textos.append(bloco["text"])
            elif bloco.get("type") == "refusal" and bloco.get("refusal"):
                textos.append("[recusa do modelo] " + bloco["refusal"])
    return "\n\n".join(textos).strip()


def consultar(
    pergunta: str,
    modo: str = "pergunta",
    trecho: str = "",
    arquivos: list[str] | None = None,
    modelo: str | None = None,
    esforco: str | None = None,
    max_saida: int = MAX_SAIDA_TOKENS,
    seco: bool = False,
    imagens: list[str] | None = None,
) -> dict:
    """Faz a consulta e devolve {texto, modelo, tokens_entrada, tokens_saida, segundos}.

    seco=True: não chama a rede; devolve o corpo da requisição (sem o cabeçalho da chave)
    e o custo máximo estimado.
    """
    if not pergunta or not pergunta.strip():
        raise ErroConsulta("a pergunta está vazia")
    if modo not in INSTRUCOES_MODO:
        raise ErroConsulta(f"modo '{modo}' não existe; use: {', '.join(INSTRUCOES_MODO)}")
    if esforco and esforco not in ESFORCOS:
        raise ErroConsulta(f"esforço '{esforco}' não existe; use: {', '.join(ESFORCOS)}")
    if not 16 <= int(max_saida) <= MAX_SAIDA_TOKENS:
        raise ErroConsulta(f"max_saida precisa estar entre 16 e {MAX_SAIDA_TOKENS}")

    modelo = (modelo or os.environ.get("OPENAI_MODEL") or MODELO_PADRAO).strip()
    corpo = {
        "model": modelo,
        "instructions": INSTRUCOES_BASE + "\n\n" + INSTRUCOES_MODO[modo],
        "input": montar_entrada(pergunta, trecho, arquivos),
        "max_output_tokens": int(max_saida),
        "store": False,
    }
    if esforco:
        corpo["reasoning"] = {"effort": esforco}
    imagens = imagens or []
    if len(imagens) > MAX_IMAGENS:
        raise ErroConsulta(f"no máximo {MAX_IMAGENS} imagens por consulta")
    if imagens:
        corpo["input"] = [{"role": "user", "content": [{"type": "input_text", "text": corpo["input"]}]
                           + [ler_imagem(i) for i in imagens]}]

    if seco:
        texto_in = corpo["input"] if isinstance(corpo["input"], str) else corpo["input"][0]["content"][0]["text"]
        texto_total = corpo["instructions"] + texto_in
        tokens_entrada = len(texto_total) // 3 + 20 + 1500 * len(imagens)  # ~1500 tokens por imagem em detail high  # estimativa folgada (~3 caracteres por token em PT)
        preco = PRECO_US_POR_MILHAO.get(modelo)
        custo = (
            round((tokens_entrada * preco[0] + corpo["max_output_tokens"] * preco[1]) / 1e6, 5) if preco else None
        )
        mostrar = json.loads(json.dumps(corpo))
        if imagens:
            for b in mostrar["input"][0]["content"]:
                if b.get("type") == "input_image":
                    b["image_url"] = b["image_url"][:40] + "...(imagem)"
        return {
            "texto": json.dumps({"url": API_URL, "corpo": mostrar}, ensure_ascii=False, indent=2),
            "modelo": modelo,
            "tokens_entrada": f"~{tokens_entrada} (estimado)",
            "tokens_saida": f"até {corpo['max_output_tokens']}",
            "segundos": 0,
            "custo_maximo_us": custo,
        }

    # Na nuvem o proxy troca esse valor pela chave de verdade. Fora dela, usa OPENAI_API_KEY.
    chave = os.environ.get("OPENAI_API_KEY") or "proxy-injected"
    req = urllib.request.Request(
        API_URL,
        data=json.dumps(corpo).encode("utf-8"),
        headers={"Authorization": f"Bearer {chave}", "Content-Type": "application/json"},
        method="POST",
    )
    del chave
    contexto = ssl.create_default_context()  # usa SSL_CERT_FILE (certificado do proxy) quando existe

    inicio = time.monotonic()
    try:
        abridor = urllib.request.build_opener(urllib.request.HTTPSHandler(context=contexto), _SemRedirecionar)
        with abridor.open(req, timeout=TIMEOUT_S) as r:
            resposta = json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        try:
            detalhe = json.loads(e.read().decode("utf-8", errors="replace")).get("error") or {}
        except Exception:
            detalhe = {}
        msg = detalhe.get("message") or e.reason or ""
        codigo = detalhe.get("code") or detalhe.get("type") or ""
        dica = {
            401: "chave inválida ou revogada; confira o segredo de rede do ambiente",
            403: "acesso negado (host bloqueado no ambiente ou chave sem permissão)",
            404: f"modelo '{modelo}' não encontrado nesta conta",
            429: "limite atingido (rate limit, saldo ou teto de gasto do projeto)",
        }.get(e.code, "")
        raise ErroConsulta(limpar(f"OpenAI respondeu {e.code} {codigo}: {msg}" + (f" ({dica})" if dica else "")))
    except urllib.error.URLError as e:
        raise ErroConsulta(limpar(f"sem conexão com a OpenAI: {e.reason}"))
    except TimeoutError:
        raise ErroConsulta(f"a OpenAI não respondeu em {TIMEOUT_S} s")

    texto = _extrair_texto(resposta)
    status = resposta.get("status")
    if not texto:
        motivo = (resposta.get("incomplete_details") or {}).get("reason") or status or "sem texto"
        raise ErroConsulta(f"resposta vazia da OpenAI ({motivo})")
    if status == "incomplete":
        motivo = (resposta.get("incomplete_details") or {}).get("reason") or "?"
        texto += f"\n\n[resposta cortada: {motivo}]"

    uso = resposta.get("usage") or {}
    return {
        "texto": texto,
        "modelo": resposta.get("model") or modelo,
        "tokens_entrada": uso.get("input_tokens"),
        "tokens_saida": uso.get("output_tokens"),
        "segundos": round(time.monotonic() - inicio, 1),
    }


def rodape(r: dict) -> str:
    return (
        f"— {r['modelo']} · {r['tokens_entrada']} tokens de entrada, "
        f"{r['tokens_saida']} de saída · {r['segundos']} s"
    )


def main() -> int:
    ap = argparse.ArgumentParser(description="Consulta um modelo GPT (segunda opinião pro Claude).")
    ap.add_argument("pergunta")
    ap.add_argument("--modo", choices=list(INSTRUCOES_MODO), default="pergunta")
    ap.add_argument("--trecho", default="", help="texto/código junto; '-' lê da entrada padrão")
    ap.add_argument("--arquivo", action="append", default=[], help="arquivo de texto do repo (pode repetir)")
    ap.add_argument("--imagem", action="append", default=[], help="png/jpg/webp do repo ou de /tmp (pode repetir)")
    ap.add_argument("--modelo", default=None, help=f"padrão: $OPENAI_MODEL ou {MODELO_PADRAO}")
    ap.add_argument("--esforco", choices=ESFORCOS, default=None, help="esforço de raciocínio")
    ap.add_argument("--max-saida", type=int, default=MAX_SAIDA_TOKENS, help="teto de tokens de saída")
    ap.add_argument("--seco", action="store_true", help="não chama a rede: mostra a requisição e o custo máximo")
    a = ap.parse_args()
    trecho = sys.stdin.read() if a.trecho == "-" else a.trecho
    try:
        r = consultar(a.pergunta, a.modo, trecho, a.arquivo, a.modelo, a.esforco, a.max_saida, a.seco, a.imagem)
    except ErroConsulta as e:
        print(f"erro: {e}", file=sys.stderr)
        return 1
    print(r["texto"])
    print("\n" + rodape(r), file=sys.stderr)
    if a.seco:
        custo = r.get("custo_maximo_us")
        print(
            "modo seco: nada foi enviado. Custo máximo estimado: "
            + (f"US$ {custo}" if custo is not None else "sem preço cadastrado pra esse modelo"),
            file=sys.stderr,
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
