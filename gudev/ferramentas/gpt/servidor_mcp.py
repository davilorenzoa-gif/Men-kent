#!/usr/bin/env python3
"""Servidor MCP (stdio) que expõe a ferramenta `consultar_gpt` ao Claude Code.

Só biblioteca padrão, de propósito: o SDK `mcp` do Python mudou de API entre a 1.x e a 2.x
e a imagem do container pode trazer qualquer uma. O protocolo aqui é o básico do MCP:
JSON-RPC 2.0, uma mensagem por linha no stdin/stdout. Nada pode ser impresso no stdout
além das respostas; avisos vão pro stderr.

Configurado em `.mcp.json` (raiz do repo). Documentação: gudev/13-INTEGRACAO-GPT.md
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from consultar_gpt import (  # noqa: E402
    ESFORCOS,
    INSTRUCOES_MODO,
    MODELO_PADRAO,
    ErroConsulta,
    consultar,
    limpar,
    rodape,
)

NOME = "gudev-gpt"
VERSAO = "1.0.0"
VERSOES_PROTOCOLO = ("2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05")

FERRAMENTA = {
    "name": "consultar_gpt",
    "title": "Consultar GPT (segunda opinião)",
    "description": (
        "Envia uma pergunta, um trecho de código ou um pedido de revisão para um modelo GPT da OpenAI "
        f"(padrão {MODELO_PADRAO}) e devolve a resposta em texto. Use como segunda opinião: analise a "
        "resposta com senso crítico antes de aplicar; as regras do CLAUDE.md e de gudev/ valem mais. "
        "Tudo que for enviado sai para a OpenAI: não mande dados de cliente sem necessidade. "
        "Arquivos: só de texto, dentro do repo, até 200 KB cada; segredos e .env são recusados."
    ),
    "inputSchema": {
        "type": "object",
        "properties": {
            "pergunta": {"type": "string", "description": "O que você quer saber ou pedir."},
            "modo": {
                "type": "string",
                "enum": list(INSTRUCOES_MODO),
                "default": "pergunta",
                "description": "pergunta: resposta direta; codigo: escrever/corrigir código; revisao: revisão de código por gravidade; design: crítica de diretor de arte sobre as imagens.",
            },
            "trecho": {"type": "string", "description": "Texto ou código que vai junto (opcional)."},
            "arquivos": {
                "type": "array",
                "items": {"type": "string"},
                "description": "Caminhos de arquivos de texto do repo, relativos à raiz (opcional).",
            },
            "imagens": {
                "type": "array",
                "items": {"type": "string"},
                "description": "Prints/imagens (png, jpg, webp) do repo ou de /tmp, até 8, pra o GPT ver (opcional). Use com modo design.",
            },
            "modelo": {"type": "string", "description": f"Outro modelo GPT (opcional; padrão {MODELO_PADRAO})."},
            "esforco": {
                "type": "string",
                "enum": list(ESFORCOS),
                "description": "Esforço de raciocínio (opcional): low, medium ou high.",
            },
        },
        "required": ["pergunta"],
        "additionalProperties": False,
    },
    "annotations": {"readOnlyHint": True, "openWorldHint": True},
}


def aviso(msg: str) -> None:
    print(f"[{NOME}] {limpar(msg)}", file=sys.stderr, flush=True)


def responder(id_, resultado=None, erro=None) -> None:
    msg = {"jsonrpc": "2.0", "id": id_}
    if erro is not None:
        msg["error"] = erro
    else:
        msg["result"] = resultado
    sys.stdout.write(json.dumps(msg, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def chamar_ferramenta(params: dict) -> dict:
    if params.get("name") != FERRAMENTA["name"]:
        raise KeyError(params.get("name"))
    args = params.get("arguments") or {}
    arquivos = args.get("arquivos") or []
    if isinstance(arquivos, str):
        arquivos = [arquivos]
    try:
        r = consultar(
            pergunta=str(args.get("pergunta") or ""),
            modo=str(args.get("modo") or "pergunta"),
            trecho=str(args.get("trecho") or ""),
            arquivos=[str(a) for a in arquivos],
            modelo=args.get("modelo") or None,
            esforco=args.get("esforco") or None,
            imagens=[str(i) for i in (args.get("imagens") or [])],
        )
    except ErroConsulta as e:
        return {"content": [{"type": "text", "text": f"Erro: {e}"}], "isError": True}
    except Exception as e:  # nunca derrubar o servidor
        aviso(f"erro inesperado: {type(e).__name__}: {e}")
        return {"content": [{"type": "text", "text": f"Erro inesperado: {limpar(str(e))}"}], "isError": True}
    return {"content": [{"type": "text", "text": r["texto"] + "\n\n" + rodape(r)}], "isError": False}


def tratar(msg: dict) -> None:
    metodo = msg.get("method")
    id_ = msg.get("id")
    params = msg.get("params") or {}
    if id_ is None:  # notificação (initialized, cancelled...): não responde
        return
    if metodo == "initialize":
        pedida = params.get("protocolVersion")
        versao = pedida if pedida in VERSOES_PROTOCOLO else VERSOES_PROTOCOLO[0]
        responder(id_, {
            "protocolVersion": versao,
            "capabilities": {"tools": {"listChanged": False}},
            "serverInfo": {"name": NOME, "version": VERSAO},
            "instructions": "Ferramenta consultar_gpt: segunda opinião de um modelo GPT. Analise antes de aplicar.",
        })
    elif metodo == "ping":
        responder(id_, {})
    elif metodo == "tools/list":
        responder(id_, {"tools": [FERRAMENTA]})
    elif metodo == "tools/call":
        try:
            responder(id_, chamar_ferramenta(params))
        except KeyError as e:
            responder(id_, erro={"code": -32602, "message": f"ferramenta desconhecida: {e}"})
    elif metodo in ("resources/list", "prompts/list"):
        responder(id_, {metodo.split("/")[0]: []})
    else:
        responder(id_, erro={"code": -32601, "message": f"método não suportado: {metodo}"})


def main() -> None:
    aviso(f"pronto (modelo padrão {MODELO_PADRAO})")
    for linha in sys.stdin:
        linha = linha.strip()
        if not linha:
            continue
        try:
            msg = json.loads(linha)
        except json.JSONDecodeError:
            responder(None, erro={"code": -32700, "message": "JSON inválido"})
            continue
        for item in msg if isinstance(msg, list) else [msg]:
            if not isinstance(item, dict):
                continue
            try:
                tratar(item)
            except Exception as e:  # uma mensagem estranha não derruba o servidor
                aviso(f"erro ao tratar mensagem: {type(e).__name__}")
                if item.get("id") is not None:
                    responder(item.get("id"), erro={"code": -32603, "message": "erro interno"})


if __name__ == "__main__":
    main()
