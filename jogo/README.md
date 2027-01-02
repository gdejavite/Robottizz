# Giro da Mata

Jogo de ação de um dedo só: lâminas giram em volta do Curupira, que protege a mata: expulsa invasores, apaga fogo e replanta.
HTML, CSS e JavaScript puros, sem build e sem imagens ou áudios externos (só a fonte vem do Google Fonts).

Abra `jogo/index.html` no navegador para jogar. No PC: WASD ou setas, espaço = Fúria, P = pausa, 1-3 = carta.

| Arquivo | O que tem |
| --- | --- |
| `js/dados.js` | **Todo o balanceamento**: inimigos, chefes, cartas, amuletos, custos, save |
| `js/jogo.js` | Regras e simulação, sem desenho |
| `js/segredos.js` | Névoa, lugares secretos, caverna, perigo e armas lendárias |
| `js/arte.js` | Personagens, árvores, lâminas e ícones em vetor |
| `js/desenho.js` | Câmera, luz e desenho de cada quadro |
| `js/ui.js` | Toque, teclado, mapa de fases, menus e HUD |
| `js/nuvem.js` | Progresso na conta de quem joga (banco da página do Claude); sem ele, só no aparelho |
| `js/som.js` | Música e efeitos sintetizados |

Exemplos: tudo mais fácil → `CFG.campanha.vida`, `.dano` e `.max`; chefe mais fraco → `CFG.campanha.chefe`; trocar o objetivo de uma fase → `ROTEIRO`; mais corações → `CFG.vidas`; carta nova → uma linha em `CARTA`.

## Testes

```bash
node jogo/tests/toque.cjs                 # toque, pausa, cartas, compra, save
node jogo/tests/fases.cjs                 # mapa, objetivos, ajuda, progresso na conta
node jogo/tests/mata.cjs                  # corte, fogo, replantio, frentes, guardião, derrota
node jogo/tests/segredos.cjs              # segredos, pactos, missões, loja, álbum
node jogo/tests/bot.cjs 5 1 0.3           # bot joga 5x a fase 1 com habilidade 0.3 (0 = não desvia)
node jogo/tests/bot.cjs 1 - 1 /tmp/fotos  # só tira fotos das telas
```

Rode o bot depois de mexer em `dados.js`. Ele supõe um progresso plausível em cada fase (`META` em `bot.cjs`).
Alvo com habilidade 0: fases 1 a 9 sem perder corações; 10 a 50 vence perdendo até 4; 55 e 60 perde cerca de metade. Pessoas jogam pior que o bot.

## Sistemas

- **Vida da mata**: `vidaMata()` cai a cada toco e sobe ao replantar; em 0 a partida acaba. `CFG.mata` é quantos tocos ela aguenta.
- **Árvores**: o giro não as fere e o herói passa por elas. Invasores com `corta` derrubam, máquinas atropelam, incendiários acendem; o giro apaga o fogo.
- **Sementes**: caem dos invasores. Passar num toco replanta (1 semente); o resto alimenta a Árvore-mãe ou a oca.
- **Frentes**: uma equipe por onda, longe do herói, com seta laranja (`nasceFrente`).
- **Guardião**: `GUARDIAO` socorre uma vez por partida, 20 s, com a mata abaixo de 40%.
- **Corações**: 5 por partida (`CFG.vidas`), cada um revive com 60% da vida. Mais um fica escondido na mata, máximo 6.
- **Fases**: 60, em 12 regiões (`FASES`) de 5. Cada uma dura de 20 a 80 s e tem um objetivo (`ROTEIRO`, `ALVO`); a 5ª é o chefe. Máquinas comuns só a partir da 6.
- **Estrelas**: vencer, perder no máximo 1 coração, mata em 70% (`estrelasDe`).
- **Ajuda da mata**: cada derrota na fase atual deixa os invasores 12% mais fracos, até 48% (`SAVE.ajuda`).
- **Progresso**: `salvar()` grava no aparelho e agenda a conta. Conflito entre aparelhos: regra no topo de `nuvem.js`. Sem leitura confirmada, nunca grava por cima.
- **Companheiros**: `BICHO`; evoluem com pegadas (baú) e moedas. IA em `iaBicho`.
- **Acampamento**: `CAMP`; pago com mudas (`SAVE.toras`, nome antigo mantido pelos saves) e moedas, age em `acampa`.
- **Segredos**: `LOCAL`, 4 por partida; o mascate vem nas fases de lugares secretos e de chefe. O baú dá a chave; a caverna (40 s) dá uma arma.
- **Perigo**: `perigo()` vai de 0 na base a 1 na mata funda; sobe inimigos, gigantes e moedas.
- **Pactos e missões**: `PACTO` e `MIS_FASE`; missão paga uma vez por região, as três dão um Baú da Mata.
- **Loja**: `BAU`, `SKIN`, `DECOR`, só com moedas do jogo. Se mudar as chances em `abreBauLoja`, mude o texto em `BAU`.
- **Armas e álbum**: `ARMA` e `PAGINA`; cada página completa dá um bônus permanente.

## Capa e ícone

`node jogo/marca/gera.cjs` redesenha todas as imagens de `marca/` com a arte do jogo em alta resolução.
