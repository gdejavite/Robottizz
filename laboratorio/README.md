# Laboratório: robô que assiste ao YouTube

Duas entradas, uma base só:

| Quem escolhe | Comando |
|---|---|
| O robô garimpa um tema | `python -m laboratorio.robo garimpar "engineering disasters"` e depois `assistir` |
| Você manda links | `python -m laboratorio.robo ver LINK1 LINK2 --nota "veja a abertura"` |
| Você manda uma lista | `python -m laboratorio.robo ver --arquivo links.txt` |
| Juntar tudo | `python -m laboratorio.robo relatorio` |

O garimpo traz pares do mesmo canal: um vídeo com 3x ou mais a mediana e um
normal (0,5x a 1,5x). O relatório compara os dois grupos e situa cada vídeo seu
em relação aos que estouraram.

## Chaves

`GEMINI_API_KEY` (Google AI Studio) e `YOUTUBE_API_KEY` (Google Cloud, com a
YouTube Data API v3 ativada), no `.env` ou como segredos do ambiente em nuvem.
Só com a do Gemini, `ver` funciona, mas sem métricas nem comparação com o canal.
`GEMINI_MODEL` troca o modelo (padrão: `gemini-3.5-flash-lite`).

## Limites

- Só vídeos públicos. Retenção e CTR de terceiros não são públicos.
- Tempos e ritmo de edição são aproximados; o relatório avisa quando um tempo
  passa do fim do vídeo. Confira uma amostra antes de decidir.
- O relatório mostra associação, não causa.
- Um vídeo que falhou sai da fila; mande o link em `ver` para tentar de novo.

As fichas ficam em `laboratorio/base/`. Testes: `python -m pytest laboratorio`.
