"""Compara quem estourou com quem foi normal e situa os vídeos do usuário."""

from collections import Counter
from datetime import date

CAMPOS = {
    "Tipo de abertura": ("abertura", "tipo"),
    "Foco da história": ("historia", "foco"),
    "Estrutura": ("historia", "estrutura"),
    "Estilo visual": ("visual", "estilo"),
    "Ritmo de imagem": ("visual", "ritmo"),
    "Texto na tela": ("visual", "texto_na_tela"),
    "Narração": ("audio", "narracao"),
    "Trilha": ("audio", "trilha"),
}
AMOSTRA_MINIMA = 10  # por grupo


def _valor(video, caminho):
    return video["ficha"][caminho[0]][caminho[1]]


def _pct(n, total):
    return f"{n}/{total} ({100 * n / total:.0f}%)" if total else "sem dados"


def _limpo(texto):
    return str(texto).replace("|", "/").replace("\n", " ").replace("_", " ")


def _ficha_md(v, estouraram):
    f = v["ficha"]
    if v.get("multiplo") is not None:
        desempenho = f"{v['multiplo']}x a mediana do canal ({v['views']:,} views)"
    else:
        desempenho = "sem comparação com o canal"
    linhas = [
        f"### {_limpo(v.get('titulo') or v['id'])}",
        f"{v['url']} · {desempenho}",
        "",
        f["resumo"],
        "",
        f"- **Abertura:** {f['abertura']['descricao']}",
        f"- **Pergunta central:** {f['abertura']['pergunta_central']}",
    ]
    if v.get("nota"):
        linhas.append(f"- **Sua observação:** {v['nota']} → {f['resposta_ao_pedido']}")
    for nome, chave in (("Pontos fortes", "pontos_fortes"), ("Pontos fracos", "pontos_fracos"),
                        ("Insights", "insights")):
        if f[chave]:
            linhas.append(f"- **{nome}:** " + "; ".join(f[chave]))
    if f["publico"]["pedidos"]:
        linhas.append("- **O público pede:** " + "; ".join(f["publico"]["pedidos"]))
    linhas.append(f"- **Teste sugerido:** {f['teste_sugerido']}")
    if v.get("tempos_suspeitos"):
        linhas.append(f"- ⚠️ Tempos a conferir: {', '.join(v['tempos_suspeitos'])}")
    outros = [e for e in estouraram if e["id"] != v["id"]]
    if v["origem"] == "voce" and outros:
        linhas += ["", "| Característica | Neste vídeo | Nos outros que estouraram |", "|---|---|---|"]
        for nome, caminho in CAMPOS.items():
            valor = _valor(v, caminho)
            n = sum(_valor(e, caminho) == valor for e in outros)
            linhas.append(f"| {nome} | {_limpo(valor)} | {_pct(n, len(outros))} |")
    return linhas + [""]


def gerar(videos: list[dict]) -> str:
    vistos = [v for v in videos if v.get("ficha")]
    est = [v for v in vistos if v["grupo"] == "estourou"]
    nor = [v for v in vistos if v["grupo"] == "normal"]
    seus = [v for v in vistos if v["origem"] == "voce"]
    robo = [v for v in vistos if v["origem"] == "robo"]
    linhas = [
        f"# Insights do laboratório: {date.today():%d/%m/%Y}",
        "",
        f"{len(vistos)} vídeos assistidos: {len(robo)} garimpados pelo robô e {len(seus)} enviados "
        f"por você. {len(est)} estouraram (3x ou mais a mediana do canal) e {len(nor)} são normais.",
        "",
        "## O que aparece mais em quem estourou",
        "",
    ]
    if est and nor:
        if min(len(est), len(nor)) < AMOSTRA_MINIMA:
            linhas += [f"> Amostra pequena (menos de {AMOSTRA_MINIMA} por grupo): trate como pista.", ""]
        diferencas = []
        for nome, caminho in CAMPOS.items():
            a = Counter(_valor(v, caminho) for v in est)
            b = Counter(_valor(v, caminho) for v in nor)
            for valor in a.keys() | b.keys():
                delta = 100 * (a[valor] / len(est) - b[valor] / len(nor))
                diferencas.append((delta, nome, valor, a[valor], b[valor]))
        diferencas.sort(key=lambda d: (-abs(d[0]), d[1], d[2]))
        linhas += ["| Característica | Estouraram | Normais | Diferença |", "|---|---|---|---|"]
        for delta, nome, valor, na, nb in diferencas[:12]:
            linhas.append(f"| {nome}: {_limpo(valor)} | {_pct(na, len(est))} | "
                          f"{_pct(nb, len(nor))} | {delta:+.0f} p.p. |")
        linhas += ["", "Isto mostra associação, não causa. Confirme com um teste de uma variável.", ""]
    else:
        linhas += ["Ainda faltam vídeos nos dois grupos para comparar.", ""]
    for titulo, grupo in (("Vídeos que você enviou", seus), ("Vídeos garimpados pelo robô", robo)):
        if grupo:
            linhas += [f"## {titulo}", ""]
            for v in sorted(grupo, key=lambda v: -(v.get("multiplo") or 0)):
                linhas += _ficha_md(v, est)
    return "\n".join(linhas)
