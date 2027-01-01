// Confere a regra central: proteger a mata. uso: node jogo/tests/mata.cjs
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 360, height: 740 } }), erros = []; p.on('pageerror', e => erros.push(e.stack));
  await p.addInitScript(() => { if (!localStorage.length) localStorage.setItem('giro-da-mata-v1', JSON.stringify({ fase: 4, toras: 33, mis: { 2: ['lenha', 'cava'] }, visto: { seco: 5, mula: 1 } })); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); const ev = (f, a) => p.evaluate(f, a);
  // save antigo: missões, álbum e mudas sobrevivem à troca de nomes
  assert.deepEqual(await ev(() => [SAVE.mis[2], SAVE.visto.lenhador, SAVE.visto.jamanta, SAVE.visto.seco, SAVE.toras]), [['planta', 'cava'], 5, 1, undefined, 33]);
  await ev(() => { SAVE.guia = true; window.TESTE = 1; window.tNovo = () => { comeca({ fase: 1, livre: true }); G.p.vida = G.p.vidaMax = 1e6; G.p.inv = 1e6; G.locais = []; G.comp = []; G.itens = []; G.tFrente = 1e9; }; window.tAnda = (s, calma = 1) => { for (let i = 0; i < s * 60; i++) { if (calma) G.aSpawn = -99; rodando = true; G.filaCartas = 0; passo(1 / 60); EV.length = 0; } };
    window.perto = () => achaArv({ x: 500, y: 0 }); });
  // o giro não fere árvore e o herói atravessa a mata
  assert.deepEqual(await ev(() => { tNovo(); const a = perto(), n = G.arv.filter(Boolean).length; G.p.x = a.x - 90; G.p.y = a.y; IN.x = 1; tAnda(1); IN.x = 0; tAnda(3); return [G.p.x > a.x + 40, G.arv.filter(Boolean).length === n, G.derrubadas]; }), [true, true, 0]);
  // mas a borda do mapa segura
  assert(await ev(() => { G.p.x = (MEIO - 2) * C; IN.x = 1; tAnda(3); IN.x = 0; return G.p.x < MEIO * C; }), 'borda');
  // lenhador derruba longe do herói; toco tira vida da mata; semente replanta e devolve
  assert.deepEqual(await ev(() => { tNovo(); const a = perto(); G.sementes = 0; spawn('lenhador', a.x + 20, a.y); tAnda(50); const caiu = G.derrubadas > 0, m = vidaMata(); G.ini = []; const t = G.tocos[0]; G.p.x = t.x; G.p.y = t.y; tAnda(1); const semSemente = G.tocos.includes(t); G.sementes = 50; tAnda(1); const s = G.sementes < 50, pl = !G.tocos.includes(t) && !!arv(t.i, t.j); return [caiu, m < 1, semSemente, s, pl, vidaMata() > m]; }), [true, true, true, true, true, true]);
  // fogo queima, espalha no máximo até o limite e o giro apaga
  assert.deepEqual(await ev(() => { tNovo(); const a = perto(); acende(a.i, a.j); G.p.x = a.x + 60; G.p.y = a.y; tAnda(.3); const ap = G.apagados, viva = !!arv(a.i, a.j); G.p.x = -900; const c = perto(); acende(c.i, c.j); let mx = 0; for (let i = 0; i < 20; i++) { tAnda(1); mx = Math.max(mx, G.fogo.length); } return [ap, viva, !arv(c.i, c.j), mx <= CFG.fogo.max]; }), [1, true, true, true]);
  // ipê em flor dá uma lâmina, uma vez só, e continua em pé
  assert.deepEqual(await ev(() => { tNovo(); const a = perto(); G.arv[a.j * N + a.i] = novaArv(true); G.p.x = a.x; G.p.y = a.y; tAnda(2); const n = G.p.lam.length; tAnda(2); return [n, G.p.lam.length, !!arv(a.i, a.j)]; }), [3, 3, true]);
  // frente aparece, vence e dá sementes
  assert.deepEqual(await ev(() => { tNovo(); nasceFrente(); const f = G.frentes[0], n = G.ini.length; for (const e of [...G.ini]) fere(e, 1e9); tAnda(.1); return [n >= 2, G.frentes.length, G.nFr, G.itens.filter(i => i.k === 'semente').length >= 8, G.fuga.length > 0]; }), [true, 0, 1, true, true]);
  // guardião socorre uma vez e vai embora; mata zerada = derrota mesmo com corações
  assert.deepEqual(await ev(() => { tNovo(); const derr = n => { for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) if (vidaMata() > n && arv(i, j)) cai(i, j); }; derr(.35); tAnda(1); const g = G.comp.map(b => b.k).join(); tAnda(21); const foi = G.comp.length; derr(0); for (let i = 0; i < 200; i++) { passo(1 / 60); eventos(); } return [g, foi, G.vidas, $('fimTit').textContent, $('fim').hidden]; }), ['mapinguari', 0, 5, 'A mata caiu', false]);
  // trator e chefes derrubam por onde passam
  assert(await ev(() => { tNovo(); const a = perto(); derruba(a.x, a.y, 120, 2); return G.derrubadas === 2; }), 'limite por impacto');
  for (const id of ['escavadeira', 'jamanta', 'comboio']) assert(await ev(id => { tNovo(); G.lv = 15; nasceChefe(id); tAnda(12); desenha(.016); return G.chefe && isFinite(G.chefe.x) && G.estado === 'joga'; }, id), id);
  // fruta no instante da morte não reergue o herói
  assert.equal(await ev(() => { tNovo(); G.vidas = 0; G.p.inv = 0; G.p.vida = 1; danoHeroi(99); item('cura', G.p.x, G.p.y); tAnda(.8); return G.p.vida; }), 0);
  assert.deepEqual(erros, []); console.log('mata ok'); await b.close();
})().catch(e => { console.error(String(e.stack).slice(0, 900)); process.exit(1); });
