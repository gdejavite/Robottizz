// Testa como jogador: toque, pausa, compra, save e um save corrompido.
const { chromium, devices } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ ...devices['iPhone 13'] }), p = await c.newPage(), erros = []; p.on('pageerror', e => erros.push(e.message));
  const url = 'file://' + path.resolve(__dirname, '../index.html'); await p.goto(url);
  await p.evaluate(() => localStorage.setItem(SAVE_KEY, '{quebrado')); await p.reload(); await p.tap('#bJogar');
  const cdp = await c.newCDPSession(p), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const x0 = await p.evaluate(() => G.p.x); await t('touchStart', 190, 560); await t('touchMove', 250, 560); await p.waitForTimeout(1200);
  assert(await p.evaluate(() => G.p.x) > x0 + 30, 'joystick move'); await t('touchEnd'); await p.waitForTimeout(100); assert.equal(await p.evaluate(() => IN.x), 0);
  await p.evaluate(() => { G.furia = 100; }); await p.tap('#bFuria', { force: true }); await p.waitForTimeout(300); assert(await p.evaluate(() => G.furiaT > 0), 'fúria');
  await p.tap('#bPausa'); const g = await p.evaluate(() => G.t); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => G.t), g, 'pausa congela'); await p.tap('#bVoltar');
  await p.evaluate(() => { G.xp = 999; item('xp', G.p.x, G.p.y); }); await p.waitForSelector('.carta', { state: 'visible' });
  while (await p.isVisible('#cartas')) await p.tap('.carta'); assert(await p.evaluate(() => rodando), 'volta depois das cartas');
  await p.evaluate(() => { G.moedas = 500; }); await p.tap('#bPausa'); await p.tap('#bSair'); await p.tap('[data-aba=abaForja]'); await p.tap('[data-m=forca]');
  await p.reload(); const s = await p.evaluate(() => [SAVE.meta.forca, SAVE.moedas]); assert.equal(s[0], 1); assert(s[1] >= 470);
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem rolagem lateral');
  assert.deepEqual(erros, []); console.log('toque ok', s); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
