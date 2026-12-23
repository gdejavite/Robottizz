"""Robô que assiste a vídeos do YouTube. Uso: python -m laboratorio.robo --help"""

import argparse
import json
import sys
from datetime import date
from pathlib import Path

from laboratorio import canais, ficha, relatorio
from laboratorio.api import ErroApi, ErroFatal

PASTA = Path(__file__).parent
BASE = PASTA / "base"


def carregar() -> list[dict]:
    return [json.loads(p.read_text(encoding="utf-8")) for p in sorted(BASE.glob("*.json"))]


def ler(video_id: str) -> dict | None:
    caminho = BASE / f"{video_id}.json"
    return json.loads(caminho.read_text(encoding="utf-8")) if caminho.exists() else None


def salvar(video: dict) -> None:
    texto = json.dumps(video, ensure_ascii=False, indent=2) + "\n"
    (BASE / f"{video['id']}.json").write_text(texto, encoding="utf-8")


def processar(videos: list[dict]) -> int:
    """Assiste e salva um a um; o que falhar continua pendente. Devolve as falhas."""
    falhas = 0
    for i, v in enumerate(videos, 1):
        print(f"[{i}/{len(videos)}] {v.get('titulo') or v['url']}", flush=True)
        try:
            textos = canais.comentarios(v["id"]) if v.get("canal_id") else []
            v.update(ficha.assistir(v, textos))
            v.pop("erro", None)
            v["assistido_em"] = date.today().isoformat()
        except ErroFatal:
            raise
        except ErroApi as exc:
            falhas += 1
            v["erro"] = str(exc)
            print(f"    falhou: {exc}", file=sys.stderr)
        salvar(v)
    return falhas


def cmd_garimpar(args) -> int:
    novos = 0
    for v in canais.garimpar(args.tema, args.pares, args.max_inscritos, args.meses, args.idioma):
        marca = "já estava na base"
        if not ler(v["id"]):
            salvar({**v, "origem": "robo", "tema": args.tema})
            novos += 1
            marca = "novo"
        print(f"{v['multiplo']:>7}x  {v['grupo']:<9} {marca:<18} {v['titulo']}  {v['url']}")
    print(f"{novos} vídeo(s) na fila. Próximo passo: assistir")
    return 0


def cmd_assistir(args) -> int:
    fila = [v for v in carregar() if not v.get("ficha") and not v.get("erro")]
    fila = fila[: args.limite]
    if not fila:
        print("Nada na fila. Use garimpar, ou ver com os seus links.")
        return 0
    minutos = sum(v.get("duracao_s") or 0 for v in fila) / 60
    print(f"{len(fila)} vídeo(s), cerca de {minutos:.0f} min de conteúdo.")
    return 1 if processar(fila) else 0


def cmd_ver(args) -> int:
    entradas = list(args.links)
    if args.arquivo:
        linhas = Path(args.arquivo).read_text(encoding="utf-8").splitlines()
        entradas += [x for x in linhas if x.strip() and not x.lstrip().startswith("#")]
    if not entradas:
        print("Envie ao menos um link.", file=sys.stderr)
        return 2
    fila, invalidos = {}, 0
    for entrada in entradas:
        video_id = canais.extrair_id(entrada)
        if not video_id:
            print(f"Link não reconhecido: {entrada}", file=sys.stderr)
            invalidos += 1
            continue
        if video_id in fila:
            continue
        v = ler(video_id) or {
            "id": video_id,
            "url": f"https://www.youtube.com/watch?v={video_id}",
            "grupo": "sem_dados",
        }
        if v.get("ficha") and not args.refazer and not args.nota:
            print(f"Já assistido: {v.get('titulo') or v['url']}")
            continue
        if not v.get("canal_id"):
            try:
                v.update(canais.medir_avulso(video_id))
            except ErroApi as exc:
                # Sem métricas o Gemini ainda consegue assistir pelo link.
                print(f"Sem métricas para {video_id}: {exc}", file=sys.stderr)
        # Um vídeo do garimpo continua no garimpo: só os seus links novos são "voce".
        v.setdefault("origem", "voce")
        if args.nota:
            v["nota"] = args.nota
        salvar(v)
        fila[video_id] = v
    falhas = processar(list(fila.values()))
    return 1 if falhas or invalidos else 0


def cmd_relatorio(args) -> int:
    videos = carregar()
    if not any(v.get("ficha") for v in videos):
        print("Nenhum vídeo assistido ainda.", file=sys.stderr)
        return 1
    destino = Path(args.saida)
    destino.write_text(relatorio.gerar(videos), encoding="utf-8")
    print(f"Relatório salvo em {destino}")
    return 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="python -m laboratorio.robo", description=__doc__)
    sub = p.add_subparsers(required=True)

    g = sub.add_parser("garimpar", help="o robô escolhe os vídeos de um tema")
    g.add_argument("tema")
    g.add_argument("--pares", type=int, default=5, help="1 que estourou + 1 normal por par")
    g.add_argument("--max-inscritos", type=int, default=50_000)
    g.add_argument("--meses", type=int, default=12)
    g.add_argument("--idioma", default="en")
    g.set_defaults(func=cmd_garimpar)

    a = sub.add_parser("assistir", help="assiste à fila do garimpo")
    a.add_argument("--limite", type=int, default=10)
    a.set_defaults(func=cmd_assistir)

    v = sub.add_parser("ver", help="assiste aos links que você mandar")
    v.add_argument("links", nargs="*")
    v.add_argument("--arquivo", help="arquivo de texto com um link por linha")
    v.add_argument("--nota", help="o que você quer que ele observe")
    v.add_argument("--refazer", action="store_true", help="assiste de novo")
    v.set_defaults(func=cmd_ver)

    r = sub.add_parser("relatorio", help="gera o relatório de insights")
    r.add_argument("--saida", default=str(PASTA / "relatorio.md"))
    r.set_defaults(func=cmd_relatorio)

    args = p.parse_args(argv)
    try:
        return args.func(args)
    except ErroApi as exc:
        print(f"Parado: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
