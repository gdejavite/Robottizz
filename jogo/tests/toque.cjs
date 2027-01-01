// Testa como jogador: toque, pausa, compra, save e um save corrompido.
const { chromium, devices } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ ...devices['iPhone 13'] }), p = await c.newPage(), erros = []; p.on('pageerror', e => erros.push(e.message));
  const url = 'file://' + path.resolve(__dirname, '../index.html'); await p.goto(url);
  await p.evaluate(() => localStorage.setItem(SAVE_KEY, '{quebrado')); await p.reload(); await p.tap('#bJogar'); await p.tap('#bComeca');
  const cdp = await c.newCDPSession(p), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const x0 = await p.evaluate(() => G.p.x); await t('touchStart', 190, 560); await t('touchMove', 250, 560); await p.waitForTimeout(1200);
  assert(await p.evaluate(() => G.p.x) > x0 + 30, 'joystick move'); await t('touchEnd'); await p.waitForTimeout(100); assert.equal(await p.evaluate(() => IN.x), 0);
  await p.evaluate(() => { G.furia = 100; }); await p.tap('#bFuria', { force: true }); await p.waitForTimeout(300); assert(await p.evaluate(() => G.furiaT > 0), 'fúria');
  await p.tap('#bPausa'); const g = await p.evaluate(() => G.t); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => G.t), g, 'pausa congela'); await p.tap('#bVoltar');
  await p.evaluate(() => { G.xp = 999; item('xp', G.p.x, G.p.y); }); await p.waitForSelector('.carta', { state: 'visible' });
  while (await p.isVisible('#cartas')) await p.tap('.carta'); assert(await p.evaluate(() => rodando), 'volta depois das cartas');
  await p.evaluate(() => { G.moedas = 500; }); await p.tap('#bPausa'); await p.tap('#bSair'); await p.tap('nav [data-aba=abaCamp]'); await p.tap('#abaCamp [data-aba=abaForja]'); await p.tap('[data-m=forca]');
  await p.reload(); const s = await p.evaluate(() => [SAVE.meta.forca, SAVE.moedas]); assert.equal(s[0], 1); assert(s[1] >= 470);
  // save da primeira versão continua valendo e ganha os campos novos
  await p.evaluate(() => localStorage.setItem(SAVE_KEY, JSON.stringify({ moedas: 900, fase: 3, recInf: 0, meta: { forca: 2 }, amu: { fita: 1 }, eq: ['fita'], mudo: false, guia: true }))); await p.reload();
  assert.deepEqual(await p.evaluate(() => [SAVE.lv, SAVE.toras, SAVE.comp[0], G.comp.length]), [11, 0, 'lobo', 1]);
  assert(await p.isVisible('[data-lv="11"]')); assert(await p.isDisabled('[data-lv="12"]')); await p.evaluate(() => { $('mapa').scrollTop = 1e6; }); await p.tap('[data-lv="1"]'); assert.equal(await p.textContent('#fichaTit'), 'Fase 1'); await p.tap('#bComeca');
  // reviver gasta coração; coração da mata devolve; sem corações acaba
  const mata1 = () => p.evaluate(() => { rodando = false; G.p.inv = 0; danoHeroi(1e9); const r = [G.vidas, G.p.vida > 0]; rodando = true; return r; });
  assert.deepEqual(await mata1(), [4, true]); await p.evaluate(() => { G.p.x = G.cor.x; G.p.y = G.cor.y; G.p.inv = 9; }); await p.waitForFunction(() => G.vidas === 5); await p.evaluate(() => { G.p.x = 0; G.p.y = 95; });
  for (let i = 4; i >= 0; i--) assert.deepEqual(await mata1(), [i, true]); assert.deepEqual(await mata1(), [0, false]); await p.waitForSelector('#fim', { state: 'visible' });
  // vitória: estrelas, baú e novo companheiro; depois constrói
  await p.tap('#bMenu'); await p.evaluate(() => { comeca({ lv: 15 }); SAVE.lv = 15; mata(Object.assign(nasceChefe('comboio') || G.chefe)); }); await p.waitForSelector('.bauG', { state: 'visible' });
  const v = await p.evaluate(() => [SAVE.lv, SAVE.est[15], Object.keys(SAVE.bichos).length, Object.keys(SAVE.amu).length]); assert.deepEqual(v, [16, 3, 3, 2]);
  await p.tap('#bMenu'); await p.evaluate(() => { SAVE.toras = 500; SAVE.moedas = 5000; pinta(); }); await p.tap('nav [data-aba=abaCamp]'); for (let i = 0; i < 3; i++) await p.tap('[data-c=toca]'); assert.equal(await p.evaluate(() => SAVE.camp.toca), 3);
  await p.tap('nav [data-aba=abaBichos]'); await p.tap('[data-e=tatu]'); await p.reload(); assert.deepEqual(await p.evaluate(() => [SAVE.comp, G.comp.length]), [['tatu', 'lobo'], 2]);
for (const w of [390, 360]) { await p.setViewportSize({ width: w, height: 740 }); assert(await p.evaluate(() => document.fonts.ready.then(() => [...document.querySelectorAll('nav button')].every(b => b.firstElementChild.nextElementSibling.getBoundingClientRect().width <= b.clientWidth))), 'menu cabe em ' + w); }
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem rolagem lateral');
  assert.deepEqual(erros, []); console.log('toque ok', s); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
