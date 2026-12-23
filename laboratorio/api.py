"""Chamadas HTTP ao Google (YouTube Data API e Gemini)."""

import os
import time

import requests
from dotenv import load_dotenv

load_dotenv()

YOUTUBE = "https://youtube.googleapis.com/youtube/v3"
GEMINI = "https://generativelanguage.googleapis.com/v1beta"
MODELO = os.environ.get("GEMINI_MODEL") or "gemini-3.5-flash-lite"

# No ambiente em nuvem o proxy troca este valor pela chave real; fora dele,
# as chaves vêm do .env.
_CHAVE_DO_AMBIENTE = "fornecida-pelo-ambiente"
_TENTATIVAS = 3


class ErroApi(Exception):
    """Falha que atinge só o item atual (ex.: vídeo privado)."""


class ErroFatal(ErroApi):
    """Falha que atinge todas as chamadas: chave inválida ou cota esgotada."""


def _motivos(corpo: dict) -> set[str]:
    erro = corpo.get("error", {})
    itens = erro.get("details", []) + erro.get("errors", [])
    return {i["reason"] for i in itens if isinstance(i, dict) and i.get("reason")}


def _chamar(metodo: str, url: str, chave: str, timeout: int, **kwargs) -> dict:
    cabecalho = {"x-goog-api-key": os.environ.get(chave) or _CHAVE_DO_AMBIENTE}
    for tentativa in range(1, _TENTATIVAS + 1):
        try:
            resp = requests.request(metodo, url, headers=cabecalho, timeout=timeout, **kwargs)
        except requests.RequestException as exc:
            if tentativa == _TENTATIVAS:
                raise ErroApi(f"Falha de rede: {exc}") from exc
        else:
            if resp.status_code < 500 or tentativa == _TENTATIVAS:
                break
        time.sleep(5 * tentativa)

    try:
        corpo = resp.json()
    except ValueError:
        corpo = {}
    if resp.ok:
        return corpo

    motivos = _motivos(corpo)
    texto = corpo.get("error", {}).get("message") or resp.text[:200]
    mensagem = f"HTTP {resp.status_code}: {texto}"
    if resp.status_code == 429 or motivos & {"quotaExceeded", "rateLimitExceeded"}:
        raise ErroFatal(f"Cota do Google esgotada. {mensagem}")
    if resp.status_code == 401 or any(
        m.startswith("API_KEY") or m in {"ACCESS_DENIED", "SERVICE_DISABLED", "accessNotConfigured"}
        for m in motivos
    ):
        raise ErroFatal(f"Chave {chave} ausente, inválida ou sem permissão. {mensagem}")
    if resp.status_code == 404 and url.startswith(GEMINI):
        raise ErroFatal(f"Modelo {MODELO} indisponível; ajuste GEMINI_MODEL. {mensagem}")
    raise ErroApi(mensagem)


def youtube(recurso: str, **params) -> dict:
    return _chamar("GET", f"{YOUTUBE}/{recurso}", "YOUTUBE_API_KEY", 30, params=params)


def gemini(corpo: dict) -> dict:
    url = f"{GEMINI}/models/{MODELO}:generateContent"
    return _chamar("POST", url, "GEMINI_API_KEY", 600, json=corpo)
