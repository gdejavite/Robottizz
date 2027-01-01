// Confere segredos, caverna, mascate, pactos, missões, loja, armas e álbum. uso: node jogo/tests/segredos.cjs
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true }), erros = []; p.on('pageerror', e => erros.push(e.stack));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); const ev = (f, a) => p.evaluate(f, a);
  // passos manuais: o laço da tela não interfere
  await ev(() => { window.tAnda = s => { for (let i = 0; i < s * 60 && rodando; i++) { passo(1 / 60); eventos(); } }; window.tVai = k => { const l = G.locais.find(l => l.k === k); G.p.x = l.x; G.p.y = l.y + 35; G.p.inv = 99; return l; }; window.limpa = l => { for (const e of [...G.ini]) if (e.de === l) { e.vida = .01; fere(e, 1e6); } };
    window.tNovo = o => { comeca({ lv: 4, livre: true, ...o }); G.p.vida = G.p.vidaMax = 1e6; G.p.inv = 99; G.cor.x = -1e3; G.cor.y = -1e3; }; SAVE.guia = true; SAVE.lv = 21; window.tSo = k => { G.locais = []; poeLocal(k, 1, 11); }; });
  const r = {};
  // baú -> guardião -> chave -> caverna -> arma -> volta
  r.bau = await ev(() => { tNovo(); tSo('bau'); const l = tVai('bau'); tAnda(1); const g = G.ini.some(e => e.de === l && e.elite); limpa(l); tAnda(.1); const n = l.modo; for (const i of G.itens) if (i.k === 'chave') { i.x = G.p.x; i.y = G.p.y; } tAnda(1); return [g, n, G.chaves, G.nSeg]; }); assert.deepEqual(r.bau, [true, 'feito', 1, 1]);
  r.cav = await ev(() => { tSo('caverna'); const arv = G.arv, c = G.cor; tVai('caverna'); tAnda(1.3); const dentro = !!G.cav, t0 = G.tOnda; tAnda(5); const parado = G.tOnda === t0 || G.cav; G.cav.t = .01; G.filaCartas = 0; tAnda(.1); return [dentro, !!parado, !G.cav, G.arv === arv, G.itens.includes(c), G.nCav, $('premio').hidden, Object.keys(SAVE.armas).length]; }); assert.deepEqual(r.cav, [true, true, true, true, true, 1, false, 2]);
  r.fila = await ev(() => { G.filaCartas = 1; $('bPremio').click(); tAnda(.3); return [$('premio').hidden, $('cartas').hidden]; }); assert.deepEqual(r.fila, [true, false], 'carta não se perde depois do prêmio');
  r.morre = await ev(() => { tNovo(); tSo('caverna'); G.chaves = 1; tVai('caverna'); tAnda(1.3); G.vidas = 0; G.p.vida = 1; G.p.inv = 0; danoHeroi(99); tAnda(4); return [!$('fim').hidden, G.p.vida <= 0]; }); assert.deepEqual(r.morre, [true, true]);
  r.altar = await ev(() => { tNovo(); tSo('altar'); tVai('altar'); tAnda(2.2); const n = G.vidas, t = $('cartasLista').textContent; $('cartasLista').children[0].click(); return [n, /Sangue|Arsenal|ancestral|Pele|Visão/.test(t), G.altar, rodando]; }); assert.deepEqual(r.altar, [4, true, false, true]);
  r.preso = await ev(() => { tNovo(); tSo('preso'); const l = tVai('preso'), n = G.comp.length; tAnda(1); const k = G.ini.filter(e => e.de === l).length; limpa(l); tAnda(.1); return [k > 4, G.comp.length - n]; }); assert.deepEqual(r.preso, [true, 1]);
  r.masc = await ev(() => { tNovo(); tSo('mascate'); const l = tVai('mascate'); l.ate = 55; l.comprados = []; G.moedas = 500; tAnda(.8); const ab = !$('mascate').hidden; const n = $('mascLista').children.length; $('mascLista').querySelector('button:not(:disabled)').click(); const g = G.moedas; $('bFechaMasc').click(); G.p.inv = 9; tAnda(1); return [ab, n, g < 500, G.comprou, $('mascate').hidden]; }); assert.deepEqual(r.masc, [true, 4, true, true, true]);
  // pactos e missões
  await ev(() => { rodando = false; for (const k of ['cartas', 'premio', 'fim', 'hud']) mostra(k, 0); mostra('menu', 1); aba('abaJogar'); });
  await ev(() => abreFicha(4)); await p.tap('#bPrep'); await p.tap('[data-p=fragil]'); await p.tap('[data-p=fome]'); await p.tap('#bFechaPrep'); await p.tap('#bFechaFicha');
  r.pacto = await ev(() => { tNovo(); const v = G.vidas; G.moedas = 100; G.toras = 100; G.nSeg = 3; G.comprou = true; const m = SAVE.moedas, t = SAVE.toras, bx = SAVE.baus; fim(true); return [v, SAVE.moedas - m >= 200 + 3 * 55, SAVE.toras - t, SAVE.mis[1].length, SAVE.baus - bx]; }); assert.deepEqual(r.pacto, [2, true, 75, 3, 1]);
  r.repete = await ev(() => { tNovo(); G.nSeg = 3; G.comprou = true; fim(true); return [SAVE.mis[1].length, $('fimCorpo').textContent.includes('Ache 3 segredos')]; }); assert.deepEqual(r.repete, [3, false], 'missão não paga duas vezes');
  // loja: compra, grátis, sem dinheiro, equipa
  await ev(() => { SAVE.pactos = []; SAVE.moedas = 1000; SAVE.baus = 1; salvar(); }); await p.tap('#bMenu'); await p.tap('nav [data-aba=abaLoja]');
  await p.tap('[data-bau=mata]'); assert.equal(await ev(() => SAVE.moedas), 1000); await p.tap('#bPremio'); await p.tap('[data-skin=azul]'); await p.tap('[data-decor=bandeira]'); assert.deepEqual(await ev(() => [SAVE.moedas, SAVE.skin, SAVE.decor[0]]), [450, 'azul', 'bandeira']); assert(await p.isDisabled('[data-bau=lenda]'));
  await p.tap('nav [data-aba=abaAmu]'); await p.tap('#abaAmu [data-aba=abaArmas]'); await p.tap('#listaArmas [data-arma]:not(:disabled):not([data-arma=facao])'); assert.notEqual(await ev(() => SAVE.arma), 'facao');
  for (const a of ['abaAlbum', 'abaLoja', 'abaArmas']) assert(await ev(a => { aba(a); return document.documentElement.scrollWidth <= innerWidth && $(a).scrollWidth <= $(a).clientWidth + 1; }, a), a + ' cabe');
  r.armas = await ev(() => { const o = []; for (const k in ARMA) { SAVE.armas[k] = 1; SAVE.arma = k; tNovo(); tAnda(3); for (let i = 0; i < 9; i++) cai(cel(G.p.x) + 6, cel(G.p.y) + i - 4); for (const t of [...G.tocos]) planta(t, 1); tAnda(1); desenha(.016); o.push(G.p.lam[0].el); rodando = false; } return o.length; }); assert.equal(r.armas, 8);
  r.album = await ev(() => { SAVE.arma = 'facao'; const a = completa('armas'); tNovo(); const g = G.p.giro; delete SAVE.armas.foice; tNovo(); rodando = false; return [a, g > G.p.giro]; }); assert.deepEqual(r.album, [true, true]);
  await p.reload(); assert.equal(await ev(() => SAVE.skin), 'azul', 'salva'); assert.deepEqual(erros, []); console.log('segredos ok'); await b.close();
})().catch(e => { console.error(String(e.stack).slice(0, 900)); process.exit(1); });
