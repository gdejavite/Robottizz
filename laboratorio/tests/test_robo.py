import json

import pytest

from laboratorio import api, canais, ficha, relatorio, robo


def preencher(esquema):
    if esquema["type"] == "object":
        return {k: preencher(s) for k, s in esquema["properties"].items()}
    if esquema["type"] == "array":
        return []
    return esquema.get("enum", [""])[0]


def video(vid, views, canal="UCaaa", dur="PT10M", pub="2026-01-01T00:00:00Z"):
    return {
        "id": vid,
        "snippet": {"title": f"T {vid}", "channelTitle": "C", "channelId": canal, "publishedAt": pub},
        "contentDetails": {"duration": dur},
        "statistics": {"viewCount": str(views)},
    }


CANAL = {f"normal{i:05d}": 1000 + i for i in range(8)}
VIRAL = "viral000001"
CATALOGO = {**CANAL, VIRAL: 20000}


@pytest.fixture
def google(monkeypatch, tmp_path):
    """Simula só a fronteira HTTP com o Google."""
    monkeypatch.setattr(robo, "BASE", tmp_path)
    estado = {"gemini": [], "falhar": set()}

    def youtube(recurso, **p):
        if recurso == "search":
            return {"items": [{"id": {"videoId": VIRAL}}]}
        if recurso == "videos":
            return {"items": [video(i, CATALOGO[i]) for i in p["id"].split(",") if i in CATALOGO]}
        if recurso == "channels":
            return {"items": [{"id": "UCaaa", "statistics": {"subscriberCount": "9000"}}]}
        if recurso == "playlistItems":
            assert p["playlistId"] == "UUaaa"
            return {"items": [{"contentDetails": {"videoId": i}} for i in CATALOGO]}
        raise api.ErroApi("comentários desativados")

    def gemini(corpo):
        estado["gemini"].append(corpo)
        url = corpo["contents"][0]["parts"][0]["fileData"]["fileUri"]
        if any(i in url for i in estado["falhar"]):
            raise api.ErroApi("vídeo indisponível")
        texto = json.dumps(preencher(ficha.ESQUEMA))
        return {"candidates": [{"finishReason": "STOP", "content": {"parts": [{"text": texto}]}}]}

    monkeypatch.setattr(canais, "youtube", youtube)
    monkeypatch.setattr(ficha, "gemini", gemini)
    return estado


@pytest.mark.parametrize("texto", [
    "dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ?si=abc",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s",
    "https://m.youtube.com/watch?app=desktop&v=dQw4w9WgXcQ",
    "olha esse https://youtube.com/shorts/dQw4w9WgXcQ",
])
def test_extrair_id(texto):
    assert canais.extrair_id(texto) == "dQw4w9WgXcQ"


@pytest.mark.parametrize("texto", ["https://youtube.com/@canal", "oi", "https://youtu.be/dQw4w9WgXcQxx"])
def test_extrair_id_invalido(texto):
    assert canais.extrair_id(texto) is None


def test_segundos():
    assert canais.segundos("PT1H2M3S") == 3723
    assert canais.segundos("P1DT1S") == 86401
    assert canais.segundos("P0D") == 0


def test_mediana_exclui_o_proprio_video_e_shorts():
    def v(i, views, dur=600):
        return {"id": i, "views": views, "duracao_s": dur, "publicado": "2026-01-01T00:00:00Z"}
    outros = [v(str(i), 100) for i in range(5)] + [v("short", 10**6, 30)]
    r = canais.medir(v("x", 1000), outros + [v("x", 1000)])
    assert (r["mediana_canal"], r["multiplo"], r["grupo"]) == (100, 10.0, "estourou")
    assert canais.medir(v("x", 1000), outros[:4])["grupo"] == "sem_dados"


def test_fluxo_robo_e_usuario(google, tmp_path):
    assert robo.main(["garimpar", "bridges", "--pares", "1"]) == 0
    assert {v["grupo"] for v in robo.carregar()} == {"estourou", "normal"}
    assert robo.main(["assistir"]) == 0
    assert robo.main(["ver", "https://youtu.be/normal00007", "--nota", "veja a abertura"]) == 0
    enviado = robo.ler("normal00007")
    assert enviado["origem"] == "voce" and enviado["grupo"] == "normal"
    assert "veja a abertura" in google["gemini"][-1]["contents"][0]["parts"][1]["text"]
    saida = tmp_path / "r.md"
    assert robo.main(["relatorio", "--saida", str(saida)]) == 0
    texto = saida.read_text()
    assert "2 garimpados pelo robô e 1 enviados" in texto and "Amostra pequena" in texto


def test_nao_reassiste_o_que_ja_viu(google):
    robo.main(["ver", VIRAL])
    robo.main(["ver", VIRAL])
    assert len(google["gemini"]) == 1
    robo.main(["ver", VIRAL, "--refazer"])
    assert len(google["gemini"]) == 2


def test_falha_em_um_video_nao_para_os_outros(google):
    google["falhar"].add(VIRAL)
    assert robo.main(["ver", VIRAL, "normal00001"]) == 1
    assert "erro" in robo.ler(VIRAL) and "ficha" in robo.ler("normal00001")
    google["falhar"].clear()
    assert robo.main(["ver", VIRAL]) == 0
    assert "erro" not in robo.ler(VIRAL)


def test_assiste_mesmo_sem_chave_do_youtube(google, monkeypatch):
    def sem_chave(*a, **k):
        raise api.ErroFatal("sem chave")
    monkeypatch.setattr(canais, "youtube", sem_chave)
    assert robo.main(["ver", VIRAL]) == 0
    v = robo.ler(VIRAL)
    assert v["grupo"] == "sem_dados" and v["ficha"]
    assert "sem comparação" in relatorio.gerar([v])


def test_tempos_invalidos():
    f = preencher(ficha.ESQUEMA)
    f["abertura"]["pergunta_central_aos"] = "00:20"
    f["historia"]["viradas"] = [{"aos": "12:00", "o_que": "x"}, {"aos": "meio", "o_que": "y"}]
    assert ficha.tempos_invalidos(f, 600) == ["12:00", "meio"]


@pytest.mark.parametrize("status,motivo,classe", [
    (429, "", api.ErroFatal),
    (400, "API_KEY_INVALID", api.ErroFatal),
    (403, "ACCESS_DENIED", api.ErroFatal),
    (403, "commentsDisabled", api.ErroApi),
])
def test_classifica_erros(monkeypatch, status, motivo, classe):
    class Resp:
        status_code, ok, text = status, False, ""

        def json(self):
            return {"error": {"message": "m", "details": [{"reason": motivo}]}}
    monkeypatch.setattr(api.requests, "request", lambda *a, **k: Resp())
    with pytest.raises(api.ErroApi) as e:
        api.gemini({})
    assert type(e.value) is classe
