// Mapa de fases, objetivos, ajuda e progresso na conta. uso: node jogo/tests/fases.cjs
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch(), url = 'file://' + path.resolve(__dirname, '../index.html'), erros = [];
  // ---- objetivos: as 60 fases têm alvo, e cada tipo termina a fase quando é cumprido
  let p = await b.newPage({ viewport: { width: 390, height: 800 }, hasTouch: true }); p.on('pageerror', e => erros.push(e.stack)); await p.goto(url); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { window.TESTE = 1; SAVE.guia = true; window.tAnda = s => { for (let i = 0; i < s * 60; i++) { G.p.vida = G.p.vidaMax; G.filaCartas = 0; if (!rodando) return; passo(1 / 60); eventos(); if (rodando) hud(.016); } }; });
  assert.deepEqual(await ev(() => [TOTAL, Array.from({ length: TOTAL }, (_, i) => alvoDe(i + 1)).every(a => ALVO[a.k] && a.n > 0), txtAlvo(5)]), [60, true, 'Derrote: Escavadeira gigante']);
  for (const [lv, faz] of [[1, 'G.mortes = 99'], [2, 'G.sementes = 99; for (const t of [...G.tocos]) planta(t)'], [3, 'G.nFr = 2'], [4, 'G.nConq = 2'], [9, 'G.t = 50'], [12, 'G.apagados = 99'], [5, 'G.veioChefe = true; nasceChefe("escavadeira"); mata(G.chefe)']])
    assert.deepEqual(await ev(([lv, f]) => { SAVE.lv = lv; comeca({ lv }); tAnda(.2); const antes = G.estado; eval(f); tAnda(3); const r = [antes, $('fim').hidden, $('fimTit').textContent, SAVE.lv]; return r; }, [lv, faz]), ['joga', false, `Fase ${lv} vencida`, lv + 1], 'fase ' + lv);
  // fases de fogo e de equipes sempre dão o que o objetivo pede; replantio começa com tocos de sobra
  assert.deepEqual(await ev(() => { comeca({ lv: 2 }); const a = G.tocos.length >= G.alvo.n; comeca({ lv: 12 }); tAnda(8); const f = G.fogo.length > 0 || G.apagados > 0; comeca({ lv: 3 }); tAnda(14); return [a, f, G.frentes.length + G.nFr > 0]; }), [true, true, true]);
  // começo leve: sem máquina antes da fase 6 (fora o chefe), e poucos inimigos juntos
  assert.deepEqual(await ev(() => { let mx = 0, maq = 0; for (const lv of [1, 2, 3, 4]) { comeca({ lv }); G.alvo = null; for (let k = 0; k < 40; k++) { tAnda(1); mx = Math.max(mx, G.ini.length); maq += G.ini.filter(e => e.maquina).length; } } return [mx <= 26, maq]; }), [true, 0]);
  // perder não tira nada e liga a ajuda; vencer desliga
  assert.deepEqual(await ev(() => { SAVE.lv = 7; SAVE.moedas = 100; SAVE.meta.forca = 2; comeca({ lv: 7 }); G.moedas = 9; fim(false); const r = [SAVE.lv, SAVE.moedas, SAVE.meta.forca, SAVE.ajuda[7]]; comeca({ lv: 7 }); r.push(G.ajuda); for (let i = 0; i < 6; i++) fim(false); r.push(SAVE.ajuda[7]); comeca({ lv: 7 }); fim(true); r.push(SAVE.ajuda[7], SAVE.lv); return r; }), [7, 109, 2, 1, .88, 4, undefined, 8]);
  // repetir fase antiga não avança nem baixa estrelas
  assert.deepEqual(await ev(() => { SAVE.est[1] = 3; comeca({ lv: 1 }); G.perdidos = 3; fim(true); return [SAVE.lv, SAVE.est[1]]; }), [8, 3]);
  await p.close();
  // ---- conta: o navegador não guarda nada (como num app que limpa tudo ao fechar)
  const banco = {}; let falha = false, demora = 0;
  const abre = async local => { const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true }), q = await c.newPage(); q.on('pageerror', e => erros.push(e.stack));
    await q.exposeFunction('bdLe', async k => { await new Promise(r => setTimeout(r, demora)); if (falha) throw new Error('unavailable'); return banco[k] ?? null; }); await q.exposeFunction('bdGrava', async (k, v) => { if (falha) throw new Error('unavailable'); banco[k] = v; });
    await q.addInitScript(l => { if (l) localStorage.setItem('giro-da-mata-v1', l); else if (l === null) Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } });
      const doc = k => ({ get: async () => { const v = await bdLe(k); return { exists: v !== null, data: () => Object.freeze(v === null ? undefined : JSON.parse(v)), metadata: { fromCache: false } }; }, set: async d => bdGrava(k, JSON.stringify(d)) });
      window.claude = { use: async n => n === 'db' ? { doc } : n === 'user' ? { id: async () => 'eu' } : null }; }, local); await q.goto(url); return q; };
  const pronta = q => q.waitForFunction(() => NUVEM.estado === 'ok');
  let q = await abre(null); await pronta(q); assert.equal(Object.keys(banco).length, 0, 'não grava save vazio ao abrir');
  await q.evaluate(() => { comeca({ lv: 1 }); fim(true); }); await q.waitForFunction(() => !NUVEM.suja && !NUVEM.gravando); const m = await q.evaluate(() => SAVE.moedas); await q.context().close();
  q = await abre(null); await pronta(q); assert.deepEqual(await q.evaluate(() => [SAVE.lv, SAVE.moedas, $('bJogar').textContent, $('salvo').textContent]), [2, m, 'Jogar fase 2', 'Progresso salvo na sua conta'], 'fechou, abriu, continua');
  await q.context().close();
  // aparelho novo com save próprio atrasado: vale a conta; aparelho mais adiantado: vale o aparelho
  q = await abre(JSON.stringify({ lv: 1, moedas: 5, em: 9e15 })); await pronta(q); assert.equal(await q.evaluate(() => SAVE.lv), 2); await q.context().close();
  q = await abre(JSON.stringify({ lv: 9, moedas: 5, em: 1 })); await pronta(q); await q.waitForFunction(() => !NUVEM.suja && !NUVEM.gravando); assert.equal(JSON.parse(JSON.parse(Object.values(banco)[0]).save).lv, 9); await q.context().close();
  // enquanto lê, não deixa começar do zero; conta fora do ar não apaga nada
  demora = 1200; q = await abre(null); assert(await q.isDisabled('#bJogar')); await pronta(q); assert(!await q.isDisabled('#bJogar')); await q.context().close(); demora = 0;
  falha = true; const antes = JSON.stringify(banco); q = await abre(null); await q.waitForFunction(() => NUVEM.estado === 'erro', null, { timeout: 15000 }); await q.evaluate(() => { comeca({ lv: 1 }); fim(true); }); falha = false; await q.waitForTimeout(900); assert.equal(JSON.stringify(banco), antes); assert(/Sem conexão/.test(await q.textContent('#salvo'))); 
  assert.deepEqual(erros, []); console.log('fases ok'); await b.close();
})().catch(e => { console.error(String(e.stack).slice(0, 1100)); process.exit(1); });
