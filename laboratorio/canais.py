"""Dados públicos do YouTube: métricas, mediana do canal e garimpo."""

import re
from datetime import datetime, timedelta, timezone
from statistics import median

from laboratorio.api import ErroApi, ErroFatal, youtube

DURACAO_MINIMA = 180  # descarta Shorts e vídeos muito curtos
IDADE_MINIMA_DIAS = 7  # vídeo recém-publicado ainda não tem views comparáveis
MINIMO_PARA_MEDIANA = 5
ESTOUROU = 3.0
NORMAL = (0.5, 1.5)

_ID = r"([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])"
_LINK = re.compile(
    rf"(?:youtu\.be/|youtube\.com/(?:shorts/|embed/|live/|watch\?(?:[^\s#]*&)?v=)){_ID}"
)


def extrair_id(texto: str) -> str | None:
    texto = texto.strip()
    if re.fullmatch(r"[A-Za-z0-9_-]{11}", texto):
        return texto
    achado = _LINK.search(texto)
    return achado.group(1) if achado else None


def segundos(iso: str) -> int:
    m = re.fullmatch(r"P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?", iso or "")
    if not m:
        return 0
    d, h, mi, s = (int(x or 0) for x in m.groups())
    return d * 86400 + h * 3600 + mi * 60 + s


def _lotes(itens: list, n: int = 50):
    for i in range(0, len(itens), n):
        yield itens[i : i + n]


def buscar_videos(ids: list[str]) -> list[dict]:
    videos = []
    for lote in _lotes(ids):
        resp = youtube("videos", part="snippet,contentDetails,statistics", id=",".join(lote))
        for v in resp.get("items", []):
            views = v.get("statistics", {}).get("viewCount")
            videos.append(
                {
                    "id": v["id"],
                    "url": f"https://www.youtube.com/watch?v={v['id']}",
                    "titulo": v["snippet"]["title"],
                    "canal": v["snippet"]["channelTitle"],
                    "canal_id": v["snippet"]["channelId"],
                    "publicado": v["snippet"]["publishedAt"],
                    "duracao_s": segundos(v.get("contentDetails", {}).get("duration", "")),
                    "views": int(views) if views is not None else None,
                }
            )
    return videos


def buscar_inscritos(canal_ids: list[str]) -> dict[str, int | None]:
    saida = {}
    for lote in _lotes(sorted(set(canal_ids))):
        resp = youtube("channels", part="statistics", id=",".join(lote), maxResults=50)
        for c in resp.get("items", []):
            est = c["statistics"]
            oculto = est.get("hiddenSubscriberCount") or "subscriberCount" not in est
            saida[c["id"]] = None if oculto else int(est["subscriberCount"])
    return saida


def videos_recentes(canal_id: str) -> list[dict]:
    """Últimos 50 envios do canal (a lista de envios é o id com UU no lugar de UC)."""
    resp = youtube(
        "playlistItems", part="contentDetails", playlistId="UU" + canal_id[2:], maxResults=50
    )
    return buscar_videos([i["contentDetails"]["videoId"] for i in resp.get("items", [])])


def comparavel(video: dict, agora: datetime | None = None) -> bool:
    agora = agora or datetime.now(timezone.utc)
    publicado = datetime.fromisoformat(video["publicado"].replace("Z", "+00:00"))
    return (
        video["views"] is not None
        and video["duracao_s"] >= DURACAO_MINIMA
        and agora - publicado >= timedelta(days=IDADE_MINIMA_DIAS)
    )


def medir(video: dict, recentes: list[dict]) -> dict:
    """Compara o vídeo com a mediana dos OUTROS vídeos longos do canal."""
    base = [v["views"] for v in recentes if v["id"] != video["id"] and comparavel(v)]
    mediana = median(base) if len(base) >= MINIMO_PARA_MEDIANA else None
    multiplo = None
    if mediana and comparavel(video):
        multiplo = round(video["views"] / mediana, 2)
    if multiplo is None:
        grupo = "sem_dados"
    elif multiplo >= ESTOUROU:
        grupo = "estourou"
    elif NORMAL[0] <= multiplo <= NORMAL[1]:
        grupo = "normal"
    else:
        grupo = "outro"
    return {**video, "mediana_canal": mediana, "multiplo": multiplo, "grupo": grupo}


def garimpar(tema: str, pares: int, max_inscritos: int, meses: int, idioma: str) -> list[dict]:
    """Um vídeo que estourou + um normal por canal, para comparar em igualdade."""
    desde = datetime.now(timezone.utc) - timedelta(days=30 * meses)
    achados = []
    for duracao in ("medium", "long"):  # 4 a 20 min; acima de 20 min
        resp = youtube(
            "search", part="id", q=tema, type="video", videoDuration=duracao,
            order="viewCount", relevanceLanguage=idioma, maxResults=50,
            publishedAfter=desde.strftime("%Y-%m-%dT%H:%M:%SZ"),
        )
        achados += [i["id"]["videoId"] for i in resp.get("items", [])]
    videos = [v for v in buscar_videos(list(dict.fromkeys(achados))) if comparavel(v)]
    inscritos = buscar_inscritos([v["canal_id"] for v in videos])

    candidatos: dict[str, dict] = {}  # melhor vídeo de cada canal pequeno
    for v in sorted(videos, key=lambda v: -v["views"]):
        total = inscritos.get(v["canal_id"])
        if total is not None and total <= max_inscritos:
            candidatos.setdefault(v["canal_id"], v)

    duplas = []
    for canal_id, v in candidatos.items():
        try:
            recentes = videos_recentes(canal_id)
        except ErroFatal:
            raise
        except ErroApi:
            continue
        topo = medir(v, recentes)
        if topo["grupo"] != "estourou":
            continue
        normais = [medir(r, recentes) for r in recentes if r["id"] != v["id"]]
        normais = [n for n in normais if n["grupo"] == "normal"]
        if not normais:
            continue
        par = min(normais, key=lambda n: abs(n["duracao_s"] - v["duracao_s"]))
        for item in (topo, par):
            item["inscritos"] = inscritos[canal_id]
        duplas.append((topo, par))
    duplas.sort(key=lambda d: -d[0]["multiplo"])
    return [v for dupla in duplas[:pares] for v in dupla]


def medir_avulso(video_id: str) -> dict:
    """Métricas de um link enviado pelo usuário."""
    achados = buscar_videos([video_id])
    if not achados:
        raise ErroApi("Vídeo não encontrado, privado ou removido.")
    v = achados[0]
    medido = medir(v, videos_recentes(v["canal_id"]))
    medido["inscritos"] = buscar_inscritos([v["canal_id"]]).get(v["canal_id"])
    return medido


def comentarios(video_id: str, limite: int = 50) -> list[str]:
    """Só o texto, sem autor. Comentários desativados não são erro."""
    try:
        resp = youtube(
            "commentThreads", part="snippet", videoId=video_id, order="relevance",
            maxResults=limite, textFormat="plainText",
        )
    except ErroFatal:
        raise
    except ErroApi:
        return []
    return [
        i["snippet"]["topLevelComment"]["snippet"]["textDisplay"][:500]
        for i in resp.get("items", [])
    ]
