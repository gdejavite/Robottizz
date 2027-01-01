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
  await p.evaluate(() => {
    window.TESTE = true;
    window.bot = (seg, habil) => { // foge de quem está perto, corta mato e leva madeira à fogueira
      for (let k = 0; k < seg * 60; k++) {
        if (!$('cartas').hidden) { const c = [...$('cartasLista').children]; c[Math.random() * c.length | 0].click(); continue; }
        if (!rodando) return 'parou'; const P = G.p; let x = 0, y = 0;
        if (k % 6 === 0) {
          const alvo = G.madeira >= 12 && G.fog.nv < 4 ? G.fog : G.madeira >= 20 && G.oca.nv < 6 ? { x: 0, y: G.oca.y + 30 } : (() => { const it = G.itens.filter(i => i.k !== 'voa').sort((a, b) => dist(a, P) - dist(b, P))[0]; return it && dist(it, P) < 260 ? it : { x: Math.cos(G.t * .25) * 270, y: Math.sin(G.t * .25) * 270 }; })();
          const d = dist(alvo, P) || 1; if (d > 15) { x = (alvo.x - P.x) / d; y = (alvo.y - P.y) / d; }
          const foge = (o, r, f) => { const q = dist(o, P) || 1; if (q < r) { x += (P.x - o.x) / q * f * (1 - q / r) * habil; y += (P.y - o.y) / q * f * (1 - q / r) * habil; } };
          for (const e of G.ini) foge(e, e.chefe ? 190 : 85, e.chefe ? 6 : 3); for (const z of G.zonas) if (z.k === 'fogo' || z.k === 'impacto') foge(z, z.r + 40, 7); for (const t of G.tiros) if (!t.meu) foge(t, 60, 2);
          const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } IN.x = x; IN.y = y; if (G.furia >= 100 && G.ini.length > 8) IN.furia = true;
        }
        passo(1 / 60); eventos(); if (rodando) hud(1 / 60);
      } return 'ok';
    };
  });
  const roda = async (fase, habil, meta, inf) => { await p.evaluate(([f, m, i]) => { SAVE.fase = Math.max(SAVE.fase, f); SAVE.viu = true; SAVE.meta = m; SAVE.eq = []; comeca({ fase: f, inf: i }); }, [fase, meta, inf]); for (let s = 0; s < 60; s++) if (await p.evaluate(h => bot(10, h), habil) === 'parou') break; return p.evaluate(() => ({ venceu: G.estado === 'fim' && G.p.vida > 0, t: G.t | 0, onda: G.onda, nivel: G.nivel, mortes: G.mortes, moedas: Math.round(G.moedas), lam: G.p.lam.map(l => l.el[0] + l.t).join(' '), fog: G.fog.nv, oca: G.oca.nv })); };
  const METAS = { 1: {}, 2: { forca: 2, vida: 2, giro: 1 }, 3: { forca: 5, vida: 5, giro: 2 }, 6: { forca: 11, vida: 11, giro: 6 }, inf: { forca: 5, vida: 5 } };
  for (const f of fases) if (METAS[f]) { const R = []; for (let i = 0; i < n; i++) R.push(await roda(+f || 1, hab, METAS[f], f === 'inf')); console.log(`fase ${f} hab ${hab}: venceu ${R.filter(r => r.venceu).length}/${n}`); R.forEach(r => console.log('  ', JSON.stringify(r))); }
  if (dir) {
    for (const f of [1, 2, 3]) { await p.evaluate(f => comeca({ fase: f }), f); await p.evaluate(() => { G.p.vida = G.p.vidaMax = 9e3; }); for (const [s, seg] of [['a', 20], ['b', 60], ['chefe', 57]]) { await p.evaluate(s => bot(s, 1), seg); await p.evaluate(() => { cam.x = G.p.x; cam.y = G.p.y; desenha(.016); }); await foto(`f${f}${s}`); } }
    await p.evaluate(() => { abreCartas(); }); await foto('cartas'); await p.evaluate(() => { rodando = true; mostra('cartas', 0); G.p.vida = 1; fim(true); }); await foto('fim');
    await p.evaluate(() => { TESTE = false; menu(); aba('abaAmu'); }); await foto('amuletos'); await p.evaluate(() => aba('abaForja')); await foto('melhorias');
    await p.setViewportSize({ width: 1280, height: 720 }); await p.evaluate(() => comeca({ fase: 1 })); await p.waitForTimeout(3000); await foto('pc');
    console.log('fps', await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t > 2000 ? r(n / 2) : requestAnimationFrame(f); }; f(); })));
  }
  console.log(erros.length ? 'ERROS:\n' + [...new Set(erros)].join('\n') : 'sem erros'); await b.close(); process.exit(erros.length ? 1 : 0);
})();
