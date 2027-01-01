# Giro da Mata

Jogo de ação de um dedo só: lâminas giram em volta do Curupira, cortam mato e inimigos.
HTML, CSS e JavaScript puros, sem build e sem imagens ou áudios externos (só a fonte vem do Google Fonts).

Abra `jogo/index.html` no navegador para jogar. No PC: WASD ou setas, espaço = Fúria, P = pausa, 1-3 = carta.

| Arquivo | O que tem |
| --- | --- |
| `js/dados.js` | **Todo o balanceamento**: inimigos, chefes, cartas, amuletos, custos, save |
| `js/jogo.js` | Regras e simulação, sem desenho |
| `js/arte.js` | Personagens, árvores, lâminas e ícones em vetor |
| `js/desenho.js` | Câmera, luz e desenho de cada quadro |
| `js/ui.js` | Toque, teclado, menus e HUD |
| `js/som.js` | Música e efeitos sintetizados |

Exemplos: chefe mais fraco → `CHEFE.mapinguari.vida`; onda mais curta → `CFG.durOnda`; carta nova → uma linha em `CARTA`.

## Testes

```bash
node jogo/tests/toque.cjs                 # toque, pausa, cartas, compra, save
node jogo/tests/bot.cjs 5 1 0.3           # bot joga 5x a fase 1 com habilidade 0.3
node jogo/tests/bot.cjs 1 - 1 /tmp/fotos  # só tira fotos das telas
```

Rode o bot depois de mexer em `dados.js`. Referência atual (5 partidas cada, sem amuletos):
fase 1 sem desviar 2/5, com pouca habilidade 5/5; fase 3 com pouca habilidade 2/5; fase 6 jogando bem 3/5.
