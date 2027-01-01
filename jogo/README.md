# Giro da Mata

Jogo de ação de um dedo só: lâminas giram em volta do Curupira, cortam mato e inimigos.
HTML, CSS e JavaScript puros, sem build e sem imagens ou áudios externos (só a fonte vem do Google Fonts).

Abra `jogo/index.html` no navegador para jogar. No PC: WASD ou setas, espaço = Fúria, P = pausa, 1-3 = carta.

| Arquivo | O que tem |
| --- | --- |
| `js/dados.js` | **Todo o balanceamento**: inimigos, chefes, cartas, amuletos, custos, save |
| `js/jogo.js` | Regras e simulação, sem desenho |
| `js/segredos.js` | Névoa, lugares secretos, caverna, perigo e armas lendárias |
| `js/arte.js` | Personagens, árvores, lâminas e ícones em vetor |
| `js/desenho.js` | Câmera, luz e desenho de cada quadro |
| `js/ui.js` | Toque, teclado, menus e HUD |
| `js/som.js` | Música e efeitos sintetizados |

Exemplos: mais corações → `CFG.vidas`; chefe mais fraco → `CHEFE.mapinguari.vida`; onda mais curta → `CFG.durOnda`; carta nova → uma linha em `CARTA`.

## Testes

```bash
node jogo/tests/toque.cjs                 # toque, pausa, cartas, compra, save
node jogo/tests/segredos.cjs              # segredos, pactos, missões, loja, álbum
node jogo/tests/bot.cjs 5 1 0.3           # bot joga 5x a fase 1 com habilidade 0.3
node jogo/tests/bot.cjs 1 - 1 /tmp/fotos  # só tira fotos das telas
```

Rode o bot depois de mexer em `dados.js`. Ele supõe um progresso plausível em cada fase (`METAS` em `bot.cjs`).
Alvo: fase 1 vence até quem não desvia, gastando corações; fase 3 custa 0 a 3 corações; da 6 em diante é preciso desviar ou evoluir.

## Sistemas

- **Corações**: 5 por partida (`CFG.vidas`), cada um revive com 60% da vida. Mais um fica escondido na mata, máximo 6.
- **Fases**: 12 em `FASES`, cada uma com regra e dois tesouros; 6 ondas e chefe. Estrelas pelos corações perdidos.
- **Companheiros**: `BICHO`; evoluem com pegadas (baú) e moedas. IA em `iaBicho`.
- **Acampamento**: `CAMP`; pago com toras e moedas, age em `acampa`.
- **Segredos**: `LOCAL`, 4 por partida mais o mascate na onda 3. O baú dá a chave; a caverna (40 s) dá uma arma.
- **Perigo**: `perigo()` vai de 0 na base a 1 na mata funda; sobe inimigos, gigantes e moedas.
- **Pactos e missões**: `PACTO` e `MIS_FASE`; missão paga uma vez por fase, as três dão um Baú da Mata.
- **Loja**: `BAU`, `SKIN`, `DECOR`, só com moedas do jogo. Se mudar as chances em `abreBauLoja`, mude o texto em `BAU`.
- **Armas e álbum**: `ARMA` e `PAGINA`; cada página completa dá um bônus permanente.
