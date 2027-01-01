// Joga sozinho em velocidade máxima para pegar erros e medir a dificuldade.
// uso: node jogo/tests/bot.cjs [partidas] [fases: 1,2,3,6,inf ou -] [habilidade 0..1] [pastaDasImagens]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const n = +process.argv[2] || 6, fases = (process.argv[3] || '1,2,3,6,inf').split(','), hab = +(process.argv[4] || 1), dir = process.argv[5], erros = [];
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dir ? 2 : 1 });
  p.on('pageerror', e => erros.push(e.stack)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && erros.push(m.text()));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(800);
  const foto = async s => { if (dir) await p.screenshot({ path: `${dir}/${s}.png` }); };
  await foto('menu');
  await p.evaluate(d => { window.COM_FOTO = d; }, !!dir); await p.evaluate(() => {
    window.TESTE = true; if (!window.COM_FOTO) window.minimapa = () => {};
    window.bot = (seg, habil) => { // foge de quem está perto, caça quem derruba, apaga fogo, replanta e leva sementes à Árvore-mãe
      for (let k = 0; k < seg * 60; k++) {
        if (!$('cartas').hidden) { const c = [...$('cartasLista').children]; c[Math.random() * c.length | 0].click(); continue; }
        if (!$('premio').hidden) { $('bPremio').click(); continue; } if (!$('mascate').hidden) { const c = [...$('mascLista').querySelectorAll('button:not(:disabled)')]; if (c.length) c[Math.random() * c.length | 0].click(); $('bFechaMasc').click(); continue; }
        if (!rodando) return 'parou'; const P = G.p; let x = 0, y = 0;
        if (k % 6 === 0) {
          const perto = (L, r) => { let m = null; for (const o of L) { const d = dist(o, P); if (d < r) { r = d; m = o; } } return m; }; const seg = !G.cav && G.locais.filter(l => l.modo === 'espera' && l.saiu !== false && (l.k === 'altar' ? G.vidas > 2 : l.k === 'caverna' ? G.chaves && !G.chefe : true)).sort((a, b) => dist(a, P) - dist(b, P))[0]; const alvo = G.cav ? { x: Math.cos(G.t) * 120, y: Math.sin(G.t) * 120 } : perto(G.fogo, 420) || (G.sementes > 0 && perto(G.tocos, 260)) || perto(G.ini.filter(e => e.corta), vidaMata() < .8 ? 900 : 420) || (G.frentes[0] && vidaMata() < .85) ? perto(G.fogo, 420) || (G.sementes > 0 && perto(G.tocos, 260)) || perto(G.ini.filter(e => e.corta), 2000) || P : seg && G.nivel > 3 && G.p.vida > G.p.vidaMax * .4 ? seg : G.vidas < 3 && G.itens.includes(G.cor) ? G.cor : G.sementes >= 12 && G.mae.nv < 4 ? G.mae : G.sementes >= 20 && G.oca.nv < 6 ? { x: 0, y: G.oca.y + 30 } : (() => { const it = G.itens.filter(i => i.k !== 'voa').sort((a, b) => dist(a, P) - dist(b, P))[0]; return it && dist(it, P) < 260 ? it : { x: Math.cos(G.t * .25) * 270, y: Math.sin(G.t * .25) * 270 }; })();
          const d = dist(alvo, P) || 1; if (d > 15) { x = (alvo.x - P.x) / d; y = (alvo.y - P.y) / d; }
          const foge = (o, r, f) => { const q = dist(o, P) || 1; if (q < r) { x += (P.x - o.x) / q * f * (1 - q / r) * habil; y += (P.y - o.y) / q * f * (1 - q / r) * habil; } };
          for (const e of G.ini) foge(e, e.chefe ? 190 : 85, e.chefe ? 6 : 3); for (const z of G.zonas) if (z.k === 'fogo' || z.k === 'impacto') foge(z, z.r + 40, 7); for (const t of G.tiros) if (!t.meu) foge(t, 60, 2);
          const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } IN.x = x; IN.y = y; if (G.furia >= 100 && G.ini.length > 8) IN.furia = true;
        }
        passo(1 / 60); eventos(); if (rodando) hud(1 / 60);
      } return 'ok';
    };
  });
  const roda = async (fase, habil, meta, inf) => { await p.evaluate(([f, m, i]) => { SAVE.fase = Math.max(SAVE.fase, f); SAVE.guia = true; SAVE.pactos = []; SAVE.meta = m; SAVE.camp = m.camp || {}; SAVE.eq = m.eq || []; for (const k of SAVE.eq) SAVE.amu[k] = m.an; SAVE.comp = m.comp || ['lobo']; for (const k of SAVE.comp) SAVE.bichos[k] = { n: m.bn || 1, p: 0 }; comeca({ fase: f, inf: i }); }, [fase, meta, inf]); for (let s = 0; s < 60; s++) if (await p.evaluate(h => bot(10, h), habil) === 'parou') break; return p.evaluate(() => ({ venceu: G.estado === 'fim' && G.p.vida > 0 && !G.motivo, perdeu: G.perdidos, mata: +vidaMata().toFixed(2), plant: G.plantadas, caiu: G.derrubadas, apag: G.apagados, fr: G.nFr, soc: G.socorro, mot: G.motivo, seg: G.nSeg, cav: G.nCav, gig: G.nGig, comprou: G.comprou, vidas: G.vidas, t: G.t | 0, onda: G.onda, nivel: G.nivel, mortes: G.mortes, moedas: Math.round(G.moedas), toras: G.ganhoT, lam: G.p.lam.map(l => l.el[0] + l.t).join(' '), fog: G.mae.nv, oca: G.oca.nv })); };
  // progresso plausível ao chegar em cada fase
  const M = (v, c, an, bn, comp, eq) => ({ forca: v, vida: v, giro: v >> 1, colheita: v >> 1, camp: { fogueira: c, toca: c, torre: c, cerca: c - 1, horta: c - 1, oca: 1 }, an, bn, comp, eq });
  const METAS = { 1: {}, 2: M(1, 1, 1, 1, ['lobo'], ['figa']), 3: M(3, 1, 1, 2, ['lobo'], ['figa', 'pena']), 6: M(7, 2, 2, 3, ['onca'], ['figa', 'boi', 'dente']), 9: M(10, 3, 2, 5, ['onca', 'arara'], ['figa', 'boi', 'dente']), 12: M(13, 4, 3, 6, ['onca', 'tatu'], ['figa', 'boi', 'dente']), inf: M(5, 2, 1, 3, ['lobo'], ['figa']) };
  for (const f of fases) if (METAS[f]) { const R = []; for (let i = 0; i < n; i++) R.push(await roda(+f || 1, hab, METAS[f], f === 'inf')); console.log(`fase ${f} hab ${hab}: venceu ${R.filter(r => r.venceu).length}/${n}`); R.forEach(r => console.log('  ', JSON.stringify(r))); }
  if (dir) {
    await p.evaluate(m => { CFG.mata = () => 400; Object.assign(SAVE, { guia: true, fase: 5, estrelas: { 1: 3, 2: 2, 3: 3, 4: 1 }, toras: 90, moedas: 400, decor: ['bandeira', 'totem', 'lanterna', 'rede'], skin: 'azul', skins: ['padrao', 'azul'], armas: { facao: 2, tocha: 1 }, camp: { fogueira: 3, toca: 3, torre: 2, cerca: 2, horta: 1 }, comp: ['onca', 'arara'], bichos: { lobo: { n: 2, p: 9 }, arara: { n: 1, p: 2 }, tatu: { n: 1, p: 0 }, onca: { n: 3, p: 1 } } }); });
    for (const f of [1, 2, 3]) { await p.evaluate(f => comeca({ fase: f }), f); await p.evaluate(() => { G.p.vida = G.p.vidaMax = 9e3; }); for (const [s, seg] of [['a', 20], ['b', 60], ['chefe', 60]]) { await p.evaluate(s => bot(s, 1), seg); await p.evaluate(() => { cam.x = G.p.x; cam.y = G.p.y; desenha(.016); }); await foto(`f${f}${s}`); } }
    await p.evaluate(() => { comeca({ fase: 1 }); bot(30, 1); G.p.vida = G.p.vidaMax = 9e3; const l = G.locais.find(l => l.k === 'caverna'); G.p.x = l.x + 20; G.p.y = l.y + 50; revela(); passo(.016); cam.x = G.p.x; cam.y = G.p.y; eventos(); hud(.1); minimapa(); desenha(.016); }); await foto('local');
    await p.evaluate(() => { entraCaverna(G.locais.find(l => l.k === 'caverna')); bot(10, 1); cam.x = G.p.x; cam.y = G.p.y; desenha(.016); }); await foto('caverna');
    await p.evaluate(() => { G.cav.t = .01; bot(.2, 1); G.moedas = 60; rodando = true; for (const i of ['premio', 'cartas']) mostra(i, 0); abreMascate({ k: 'mascate', comprados: [] }); }); await foto('mascate'); await p.evaluate(() => mostra('mascate', 0));
    await p.evaluate(() => { abreCartas(); }); await foto('cartas'); await p.evaluate(() => { rodando = true; mostra('cartas', 0); G.p.vida = 1; fim(true); }); await foto('fim');
    await p.evaluate(() => { TESTE = false; menu(); aba('abaAmu'); }); await foto('amuletos'); for (const [a, n] of [['abaForja', 'melhorias'], ['abaBichos', 'bichos'], ['abaCamp', 'camp'], ['abaArmas', 'armas'], ['abaAlbum', 'album'], ['abaLoja', 'loja']]) { await p.evaluate(a => { aba(a); }, a); await p.waitForTimeout(700); await foto(n); } await p.evaluate(() => $('bPrep').click()); await foto('prep'); await p.evaluate(() => { mostra('prep', 0); mostraPremio('Baú ancestral', [daArma('bume'), daPegadas('onca', 6)]); }); await p.waitForTimeout(1200); await foto('premio'); await p.evaluate(() => mostra('premio', 0)); await p.evaluate(() => { mostra('mapa', 0); aba('abaJogar'); }); await p.waitForTimeout(700); await foto('menu2');
    await p.setViewportSize({ width: 1280, height: 720 }); await p.evaluate(() => comeca({ fase: 1 })); await p.waitForTimeout(3000); await foto('pc');
    console.log('fps', await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t > 2000 ? r(n / 2) : requestAnimationFrame(f); }; f(); })));
  }
  console.log(erros.length ? 'ERROS:\n' + [...new Set(erros)].join('\n') : 'sem erros'); await b.close(); process.exit(erros.length ? 1 : 0);
})();
