'use strict';
// Exploração: névoa, lugares secretos, caverna, perigo pela distância e poderes das armas lendárias.
const tem = k => G.pactos.includes(k);
// 0 perto da base, 1 na mata funda: mais inimigos, mais gigantes, mais moedas
const perigo = () => G.cav ? .5 : Math.max(0, Math.min(1, (Math.hypot(G.p.x, G.p.y) - 420) / 560));

// ---------- névoa (1 pixel por célula; serve também de minimapa) ----------
const NEVOA = document.createElement('canvas'); NEVOA.width = NEVOA.height = N; const NC = NEVOA.getContext('2d');
let ultCel = -1;
function abre(ci, cj, rx, ry) { for (let j = Math.max(0, cj - ry); j <= Math.min(N - 1, cj + ry); j++) for (let i = Math.max(0, ci - rx); i <= Math.min(N - 1, ci + rx); i++) if (((i - ci) / rx) ** 2 + ((j - cj) / ry) ** 2 <= 1.05 && !G.visto[j * N + i]) { G.visto[j * N + i] = 1; NC.clearRect(i, j, 1, 1); } }
function revela(zera) {
  if (G.cav) return; if (zera) { NC.clearRect(0, 0, N, N); NC.fillStyle = BIOMA[G.bioma].noite; NC.fillRect(0, 0, N, N); ultCel = -1; abre(MEIO, MEIO, 7, 7); }
  const i = cel(G.p.x), j = cel(G.p.y); if (ultCel === j * N + i) return; ultCel = j * N + i; const b = tem('noite'); abre(i, j, b ? 3 : 6, b ? 4 : 8);
  for (const l of G.locais) if (!l.achado && G.visto[cel(l.y) * N + cel(l.x)]) { l.achado = true; if (l.k !== 'mascate') G.nSeg++; SAVE.visto[l.k] = (SAVE.visto[l.k] || 0) + 1; EV.push({ k: 'achou', nome: LOCAL[l.k].nome }); }
}
function revelaTudo() { abre(MEIO, MEIO, N, N); ultCel = -1; }

// ---------- lugares ----------
function vao(x, y, r = 1.8) { for (let j = cel(y) - 2; j <= cel(y) + 2; j++) for (let i = cel(x) - 2; i <= cel(x) + 2; i++) if (Math.hypot(i - cel(x), j - cel(y)) < r) G.arv[j * N + i] = undefined; }
function poeLocal(k, a, r) { const i = Math.round(MEIO + Math.cos(a) * r), j = Math.round(MEIO + Math.sin(a) * r), l = { k, x: (i - MEIO + .5) * C, y: (j - MEIO + .5) * C, v: 0, modo: 'espera' }; vao(l.x, l.y); if (k === 'preso') l.bicho = escolhe(Object.keys(BICHO).filter(b => !G.comp.some(c => c.k === b))); G.locais.push(l); return l; }
function poeLocais() {
  const L = G.alvo?.k === 'a' ? ['bau', 'preso', 'bau', 'caverna'] : ['bau', 'caverna', ...['bau', 'preso', 'altar'].sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5), a = rnd(6.283);
  L.forEach((k, i) => poeLocal(k, a + i * 6.283 / L.length + rnd(-.3, .3), rnd(9.5, 15)));
}
const multidao = (n, x, y, l, r = 150) => { const T = tiposAgora(1).filter(k => k !== 'trator'); for (let i = 0; i < n; i++) { const a = i * 6.283 / n; spawn(escolhe(T), x + Math.cos(a) * r, y + Math.sin(a) * r); G.ini[G.ini.length - 1].de = l; } };
function locaisPasso(dt, vivo) {
  const p = G.p; if (G.estado !== 'joga') return;
  if (G.inf ? ondaLocal() === 3 && G.tOnda > 1 && G.mascOnda !== G.onda : !G.mascOnda && G.t > 12 && G.lv > 3 && 'ac'.includes(G.alvo?.k || '-')) { G.mascOnda = G.onda; G.locais = G.locais.filter(l => l.k !== 'mascate'); const l = poeLocal('mascate', rnd(6.283), rnd(6.5, 9)); l.ate = 55; l.comprados = []; ultCel = -1; EV.push({ k: 'mascateChegou' }); }
  for (const l of G.locais) {
    if (l.ate !== undefined && (l.ate -= dt) <= 0) { l.fim = 1; continue; }
    if (l.modo === 'luta' && !G.ini.some(e => e.de === l && !e.morto)) { l.modo = 'feito'; G.nConq++; SOM.toca('nivel'); aneis(l.x, l.y, '#ffc928', 150); G.tremor = 6;
      if (l.k === 'bau') { item('chave', l.x, l.y + 20); item('lam', l.x, l.y + 20, 2 + (Math.random() < .4 ? 1 : 0), { el: escolhe(Object.keys(ELEM)) }); for (let i = 0; i < 8; i++) item('moeda', l.x, l.y, 2); EV.push({ k: 'bauAberto' }); }
      else { const nv = Math.max((SAVE.bichos[l.bicho] || { n: 1 }).n, 1 + Math.floor(G.fase / 3)); G.comp.push({ k: l.bicho, nv, x: l.x, y: l.y, z: 0, lado: 1, cd: .5, modo: 'segue', t: 0, i: G.comp.length }); EV.push({ k: 'solto', nome: BICHO[l.bicho].nome }); }
    }
    const d = dist(l, p), L = LOCAL[l.k]; if (d > 62) { l.v = 0; l.saiu = true; continue; } if (!vivo || l.modo !== 'espera' || (l.k === 'mascate' && l.saiu === false)) continue;
    const pode = l.k === 'altar' ? G.vidas > 0 : l.k === 'caverna' ? G.chaves > 0 && !G.chefe : true; if (!pode) continue;
    l.v += dt / L.t; if (l.v < 1) continue; l.v = 0;
    if (l.k === 'bau') { l.modo = 'luta'; spawn(escolhe(tiposAgora(3).filter(k => ['trator', 'picape', 'lenhador'].includes(k))), l.x, l.y - 130, true); G.ini[G.ini.length - 1].de = l; G.tremor = 10; SOM.toca('estrondo'); EV.push({ k: 'msg', t: 'O guardião acordou' }); }
    if (l.k === 'preso') { l.modo = 'luta'; multidao(G.inf ? 6 + ondaLocal() : 4 + Math.min(6, G.fase) + (ondaLocal() >> 1), l.x, l.y, l); SOM.toca('estrondo'); EV.push({ k: 'msg', t: 'Emboscada!' }); }
    if (l.k === 'altar') { l.modo = 'feito'; G.nConq++; G.vidas--; G.altar = true; G.filaCartas++; SOM.toca('furia'); aneis(l.x, l.y, '#d86bff', 200); }
    if (l.k === 'caverna') { G.chaves--; l.modo = 'feito'; entraCaverna(l); return; }
    if (l.k === 'mascate') { l.saiu = false; EV.push({ k: 'mascate', l }); }
  }
  G.locais = G.locais.filter(l => !l.fim);
}

// ---------- caverna: 40 s de luta fechada por uma arma ----------
function entraCaverna(l) {
  const k = ['arv', 'ini', 'tiros', 'itens', 'zonas', 'tocos', 'fogo', 'bioma'], f = { l }; for (const q of k) f[q] = G[q];
  Object.assign(G, { cav: { t: 40, a: 2, fora: f, k }, ini: [], tiros: [], itens: [], zonas: [], tocos: [], fogo: [], bioma: 3, arv: new Array(N * N).fill(BORDA) });
  for (let j = MEIO - 6; j < MEIO + 6; j++) for (let i = MEIO - 6; i < MEIO + 6; i++) if (Math.hypot(i - MEIO + .5, j - MEIO + .5) < 5.6) G.arv[j * N + i] = undefined;
  G.p.x = G.p.y = 0; for (const b of G.comp) { b.x = 40; b.y = 20; b.modo = 'segue'; b.z = 0; } SOM.toca('estrondo'); EV.push({ k: 'caverna' });
}
function cavernaPasso(dt) {
  const v = G.cav; if (G.estado !== 'joga') return; v.t -= dt;
  if (v.t > 0) { v.a += dt * (1 + Math.min(.8, G.fase * .12) + ondaLocal() * .2); while (v.a >= 1) { v.a--; if (G.ini.length > 45) continue; const T = tiposAgora(1), s = pontoSpawn(0); spawn(escolhe(T), s.x, s.y); } return; }
  for (const i of G.itens) pega(i); const f = v.fora; for (const q of v.k) G[q] = f[q]; G.cav = null; G.nCav++; G.nConq++; G.p.x = f.l.x; G.p.y = f.l.y + 40; G.p.inv = 2; ultCel = -1;
  for (const b of G.comp) { b.x = G.p.x + 40; b.y = G.p.y; b.modo = 'segue'; b.z = 0; } for (let i = 0; i < 10; i++) item('moeda', G.p.x, G.p.y, 2); EV.push({ k: 'relíquia' });
}

// ---------- armas lendárias ----------
function trovao(q) { const L = G.ini.filter(e => !e.morto && dist(e, q) < 300).sort((a, b) => dist(a, q) - dist(b, q)).slice(0, 3); for (const e of L) { G.raios.push({ a: { x: e.x + 30, y: e.y - 420 }, b: { x: e.x, y: e.y - 15 }, t: .18 }); SOM.toca('raio'); fere(e, 16 * G.p.dano * (1 + G.nivel * .14), '#ffe95c'); } }
function armaPasso(dt, vivo) {
  if (SAVE.arma !== 'espelho' || !vivo || (G.tEsp = (G.tEsp || 0) - dt) > 0) return; G.tEsp = .7;
  if (G.ini.some(e => dist(e, G.p) < 380)) for (const l of G.p.lam) if (l.x !== undefined) { tiro(l.x, l.y, G.p, 380, danoLam(l) * .45, 1, '#9fe9ff', l.a); G.tiros[G.tiros.length - 1].d = .9; }
}
