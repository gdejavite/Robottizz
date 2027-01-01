'use strict';
// Motor: só regras, sem desenho e sem DOM. Fala com a UI por EV (fila de eventos).
const C = CFG.cel, N = CFG.mapa, MEIO = N / 2;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const escolhe = a => a[Math.random() * a.length | 0];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const EV = [];
const IN = { x: 0, y: 0, furia: false };
let G = null;

const cel = v => Math.floor(v / C) + MEIO;
const arvPos = (i, j) => ({ x: (i - MEIO + .5) * C + (hash(i, j) - .5) * 14, y: (j - MEIO + .5) * C + (hash(j, i + 99) - .5) * 12 });
const dentro = (i, j) => i >= 1 && j >= 1 && i < N - 1 && j < N - 1;
const arv = (i, j) => dentro(i, j) ? G.arv[j * N + i] : BORDA;
const BORDA = { borda: 1, sh: 0 };

const novaArv = (ipe, nasce = -99) => ({ vida: CFG.arvoreVida, k: ipe ? 9 : Math.random() * 3 | 0, sh: 0, flor: ipe ? 1 : 0, nasce });
function novoJogo({ lv, fase = lv ? regiao(lv) : 1, inf = false, vitrine = false, livre = false } = {}) { // livre = sem objetivo (testes)
  lv = lv || (fase - 1) * POR_REGIAO + 1;
  const m = SAVE.meta, H = CFG.heroi;
  const col = 1 + (m.colheita || 0) * .08;
  const F = inf ? {} : FASES[(fase - 1) % FASES.length], K = { ...SAVE.camp };
  const vidaMax = H.vida + (m.vida || 0) * 8 + amu('cuia') + (completa('tesouros') ? 20 : 0);
  G = {
    fase, lv, inf, vitrine, alvo: inf || livre || vitrine ? null : alvoDe(lv), ajuda: inf ? 1 : 1 - CFG.campanha.ajuda * (SAVE.ajuda[lv] || 0), veioChefe: false, tFg: 3, t: 0, estado: 'joga', bioma: F.b || 0, F, K, pactos: [...SAVE.pactos], chaves: 0, locais: [], cav: null, nSeg: 0, nConq: 0, nCav: 0, nGig: 0, nReb: 0, usouFuria: false, comprou: false, visto: new Uint8Array(N * N), vidas: SAVE.pactos.includes('fragil') ? 2 : CFG.vidas, perdidos: 0, seq: [...(F.seq || [])], comp: [], tTorre: 0, tHorta: 12, tBrasa: 4, toras: 0, arv: new Array(N * N),
    onda: 0, tOnda: 0, aSpawn: 0, chefe: null, ini: [], tiros: [], itens: [], part: [], txt: [], raios: [], zonas: [], tocos: [],
    sementes: 3, moedas: 0, mortes: 0, plantadas: 0, derrubadas: 0, apagados: 0, nFr: 0, fogo: [], frentes: [], fuga: [], socorro: false, tPla: 0, nivel: 1, xp: 0, filaCartas: 0, cartas: {}, trocas: 1 + (K.oca || 0),
    mae: { x: 0, y: 30, nv: K.fogueira >= 2 ? 1 : 0, pago: 0, tiro: 0 }, oca: { x: 0, y: -125, nv: 0, pago: 0 }, tDep: 0,
    tremor: 0, parada: 0, furia: 0, furiaT: 0,
    mSem: col * (1 + amu('cesto') / 100), mMoe: col * (1 + amu('moeda') / 100) * (completa('lugares') ? 1.15 : 1),
    p: {
      x: 0, y: 95, vx: 0, vy: 0, lado: 1, and: false, vida: vidaMax, vidaMax, vel: H.vel * (1 + amu('pena') / 100), raio: H.raio * (ARMA[SAVE.arma].raio || 1), verde: 0, sangue: 0, furiaMais: 0, pele: 1, giro: H.giro * (1 + (m.giro || 0) * .03) * (completa('armas') ? 1.08 : 1),
      dano: (1 + (m.forca || 0) * .06) * (1 + amu('figa') / 100) * (1 + .08 * (SAVE.armas[SAVE.arma] - 1)) * (completa('criaturas') ? 1.06 : 1), ima: H.ima, regen: 0, crit: .05 + amu('dente') / 100, lume: 0, lumeT: 0, slots: H.slots, rebate: 1, inv: 0, dor: 0, ang: 0, laco: 1,
      lam: Array.from({ length: CFG.laminasIniciais(fase) }, () => ({ el: ARMA[SAVE.arma].el, t: 1 })),
    },
  };
  const sem = Math.random() * 999 | 0, ru = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, h = (a, b) => hash(i + a + sem, j + b); return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { // bosques densos separados por trilhas
    const r = Math.hypot(i - MEIO + .5, (j - MEIO + .5) * .9);
    if (r < CFG.clareira || Math.random() > (ru(i / 3.2, j / 3.2) > .42 ? .84 : .16)) continue;
    G.arv[j * N + i] = novaArv(r > CFG.clareira + 1 && Math.random() < .03 * (F.ipes || 1));
  }
  G.comp = SAVE.comp.filter(k => SAVE.bichos[k]).slice(0, K.toca >= 3 ? 2 : 1).map((k, i) => ({ k, nv: SAVE.bichos[k].n, x: i ? -70 : 72, y: 118, z: 0, lado: i ? 1 : -1, cd: .5 + i * .4, modo: 'segue', t: i, i }));
  if (!vitrine) { poeLocais(); poeCoracao(); revela(true); if (K.oca >= 3) G.filaCartas = 1; if (G.alvo?.k === 'p') jaCaidas(G.alvo.n); proxOnda(); }
}
// fase de replantio começa com clareiras abertas pelos invasores
function jaCaidas(n) {
  G.sementes = 4; const a = rnd(6.283);
  for (let g = 0; g < 3; g++) { const o = { x: Math.cos(a + g * 2.1) * 6.8 * C, y: Math.sin(a + g * 2.1) * 6.8 * C }; for (let k = 0; k < Math.ceil((n + 8) / 3); k++) { const q = achaArv(o); if (!q) break; G.tocos.push({ ...q, k: arv(q.i, q.j).k, t: -9 }); G.arv[q.j * N + q.i] = undefined; } }
}
// um coração extra fica num vão no meio da mata
function poeCoracao() {
  let a = rnd(6.283), v = 0; const r = rnd(10.5, 13.5); while (v++ < 30 && G.locais.some(l => Math.hypot(l.x - Math.cos(a) * r * C, l.y - Math.sin(a) * r * C) < 250)) a = rnd(6.283);
  const i = Math.round(MEIO + Math.cos(a) * r), j = Math.round(MEIO + Math.sin(a) * r), q = arvPos(i, j);
  for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const n = (j + y) * N + i + x; if (x || y) G.arv[n] = G.arv[n] || novaArv(); else G.arv[n] = undefined; }
  G.cor = { k: 'coracao', x: q.x, y: q.y, v: 1, vx: 0, vy: 0, t: 0 }; G.itens.push(G.cor);
}
function nasceChefe(id) {
  const D = CHEFE[id], v = D.vida * (G.inf ? Math.pow(1.66, ciclo()) : CFG.campanha.chefe(G.lv) * G.ajuda) * (G.F.seq ? .6 : 1) * (tem('chefao') ? 1.6 : 1), s = pontoSpawn(300);
  G.chefe = { ...D, id, tipo: id, chefe: 1, x: s.x, y: s.y, vida: v, max: v, dano: D.dano * danoInv(3), cd: [], t: 0, fl: 0, modo: 'anda', mt: 2, ang: 0, rastro: [], kx: 0, ky: 0 };
  G.ini.push(G.chefe); EV.push({ k: 'chefe', nome: D.nome });
}
const ciclo = () => G.inf ? Math.floor((G.onda - 1) / (CFG.ondas + 1)) * 2.6 : Math.min(G.fase - 1, 5) * .9 + Math.max(0, G.fase - 6) * .45;
const ondaLocal = () => G.inf ? (G.onda - 1) % (CFG.ondas + 1) + 1 : Math.min(4, G.onda);
const ehChefe = () => G.inf ? ondaLocal() > CFG.ondas : G.veioChefe;
const vidaInv = w => G.inf ? CFG.escalaVida(w, ciclo()) : CFG.campanha.vida(w, G.lv) * G.ajuda;
const danoInv = w => G.inf ? CFG.escalaDano(w, ciclo()) : CFG.campanha.dano(w, G.lv) * G.ajuda;
// quem pode aparecer agora; mais = adianta um pouco a noite sem fim
const tiposAgora = (mais = 0) => Object.keys(INIMIGO).filter(k => G.inf ? INIMIGO[k].min <= ondaLocal() + mais : INIMIGO[k].de <= G.lv || k === G.F.tipo);
function vence() { G.estado = 'vencendo'; G.tFim = 2; SOM.toca('vitoria'); for (const o of G.ini) if (!o.chefe) { o.morto = 1; part(o.x, o.y, '#efe2bd', 6); } }

function proxOnda() {
  G.onda++; G.tOnda = 0; G.aSpawn = 0; if (!G.inf && G.alvo?.k === 'c' && G.onda === 2) G.veioChefe = true;
  if (ehChefe()) { if (!G.chefe) nasceChefe(G.inf ? Object.keys(CHEFE)[(Math.floor(G.onda / (CFG.ondas + 1)) - 1) % 3] : G.F.chefe); }
  else { EV.push({ k: 'onda', n: G.onda }); G.tFrente = !G.inf && G.lv < 3 ? 0 : ondaLocal() > 1 ? 4 : 9; }
}
function pontoSpawn(r) {
  if (G.cav) { const a = rnd(6.283); return { x: Math.cos(a) * 290, y: Math.sin(a) * 290 }; }
  const a = rnd(6.283), L = (MEIO - 2) * C, lim = v => Math.max(-L, Math.min(L, v));
  return { x: lim(G.p.x + Math.cos(a) * r), y: lim(G.p.y + Math.sin(a) * r) };
}
function spawn(tipo, x, y, gig) {
  const D = INIMIGO[tipo], elite = gig || (ondaLocal() > 2 && Math.random() < (.025 + .03 * perigo()) * (G.F.elite || 1)), v = D.vida * vidaInv(ondaLocal()) * (elite ? 5 : 1) * (gig ? Math.min(2, .6 + G.fase * .2) : 1);
  G.ini.push({ ...D, tp: G.t + rnd(5, 16), vel: D.vel * (G.F.vel || 1) * (tem('pressa') ? 1.25 : 1), tipo, x, y, vida: v, max: v, dano: D.dano * danoInv(ondaLocal()), elite, raio: D.raio * (elite ? 1.4 : 1), cd: [], t: rnd(9), fl: 0, modo: 'anda', mt: rnd(1, 3), kx: 0, ky: 0, burn: 0, slow: 0, lado: 1 });
}

// ---------- lâminas ----------
function ganhaLamina(el, t = 1) {
  const L = G.p.lam; L.push({ el, t }); let fundiu = null;
  while (L.length > G.p.slots) {
    let par = null; // funde o par igual mais fraco; sem par, sai a lâmina mais fraca
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (L[i].el === L[j].el && L[i].t === L[j].t && L[i].t < CFG.tierMax && (!par || L[i].t < L[par[0]].t)) par = [i, j];
    if (par) { L[par[0]].t++; fundiu = L[par[0]]; L.splice(par[1], 1); }
    else L.splice(L.reduce((m, l, i) => l.t < L[m].t ? i : m, 0), 1);
  }
  EV.push({ k: 'lamina', el: (fundiu || { el }).el, t: (fundiu || { t }).t, fundiu: !!fundiu });
  aneis(G.p.x, G.p.y, ELEM[el].cor);
}
const danoLam = l => CFG.laminaDano * Math.pow(CFG.laminaFator, l.t - 1) * G.p.dano * (l.el === 'aco' ? 1.3 : 1) * (G.furiaT > 0 ? 1.5 : 1);
const raioAtual = () => G.p.raio * (SAVE.arma === 'bume' ? .9 + 1.15 * Math.max(0, Math.sin(G.t * 2.6)) ** 2 : 1) * (G.furiaT > 0 ? 1.55 : 1);

// ---------- efeitos ----------
function part(x, y, cor, n, v = 120, r = 5, g = 260) {
  for (let i = 0; i < n && G.part.length < 260; i++) { const a = rnd(6.283), s = rnd(.3, 1) * v; G.part.push({ x, y, z: 12, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7, vz: rnd(40, 150), g, r: rnd(.5, 1) * r, cor, t: 0, d: rnd(.3, .7) }); }
}
const aneis = (x, y, cor, r = 90) => G.zonas.push({ k: 'anel', x, y, r, cor, t: 0, d: .4 });
const texto = (x, y, s, cor = '#fff', g = 17) => { if (G.txt.length < 45) G.txt.push({ x: x + rnd(-8, 8), y, s, cor, g, t: 0 }); };
const item = (k, x, y, v = 1, ex) => { const a = rnd(6.283), s = rnd(30, 110); G.itens.push({ k, x, y, v, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, ...ex }); };
const fura = n => { if (G.furiaT <= 0) { const a = G.furia; G.furia = Math.min(100, G.furia + n * (1 + amu('apito') / 100)); if (a < 100 && G.furia >= 100) EV.push({ k: 'furiaPronta' }); } };

function fere(e, d, cor, sem) {
  if (e.morto) return;
  const cr = !sem && Math.random() < G.p.crit; if (cr) d *= 2.4;
  e.vida -= d; if (!sem) e.fl = .09;
  if (!sem || d >= 1) texto(e.x, e.y - e.raio * 2, Math.max(1, Math.round(d)), cr ? '#ffc928' : cor || '#fff', cr ? 25 : 17);
  if (e.vida <= 0) mata(e);
}
function mata(e) {
  e.morto = 1; G.mortes++; if (!e.maquina && G.fuga.length < 30) { const a = Math.atan2(e.y - G.p.y, e.x - G.p.x); G.fuga.push({ tipo: e.tipo, x: e.x, y: e.y, ux: Math.cos(a), uy: Math.sin(a), e: e.elite ? 1.4 : 1, t: 0 }); } if (e.fr) { e.fr.ux = e.x; e.fr.uy = e.y; } SAVE.visto[e.tipo] = (SAVE.visto[e.tipo] || 0) + 1; if (e.elite) G.nGig++; if (G.p.sangue && G.p.vida > 0) G.p.vida = Math.min(G.p.vidaMax, G.p.vida + G.p.sangue); SOM.toca('morte'); fura(e.chefe ? 0 : 2.2);
  part(e.x, e.y, e.chefe ? '#ffc928' : e.maquina ? '#6c6a66' : '#efe2bd', e.chefe ? 60 : 9, e.chefe ? 320 : 140, e.chefe ? 9 : 6);
  if (e.chefe) {
    G.chefe = null; const mais = G.seq.shift(); G.tremor = 18; G.parada = .15; SOM.toca('estrondo'); aneis(e.x, e.y, '#ffc928', 260); EV.push({ k: 'chefeMorto', mais });
    for (let i = 0; i < 14; i++) item('moeda', e.x, e.y, 2 + G.fase);
    G.zonas = G.zonas.filter(z => z.k === 'anel'); G.tiros = G.tiros.filter(t => t.meu);
    if (mais) { nasceChefe(mais); return; }
    if (!G.inf) vence();
    else { ganhaLamina(escolhe(Object.keys(ELEM)), 2); G.p.vida = Math.min(G.p.vidaMax, G.p.vida + G.p.vidaMax * .4); if (!G.itens.includes(G.cor)) poeCoracao(); proxOnda(); }
    return;
  }
  for (let v = e.xp * (e.elite ? 4 : 1); v > 0;) { const q = v >= 5 ? 5 : 1; item('xp', e.x, e.y, q); v -= q; }
  if (Math.random() < (e.elite ? 1 : .22 * (1 + 1.8 * perigo()))) item('moeda', e.x, e.y, e.elite ? 5 : 1);
  { let w = G.mSem * (e.elite ? 5 : .8); w = Math.floor(w) + (Math.random() < w % 1 ? 1 : 0); G.toras += w; for (let k = 0; k < Math.min(w, 8); k++) item('semente', e.x, e.y); }
  if (e.elite) item('lam', e.x, e.y, 1, { el: escolhe(Object.keys(ELEM)) });
  else if (Math.random() < .018) item('cura', e.x, e.y);
}
function danoHeroi(d) {
  const p = G.p; if (p.inv > 0 || G.estado !== 'joga' || G.vitrine) return;
  d *= (1 - amu('boi') / 100) * p.pele; if (G.furiaT > 0) d *= .5;
  p.vida -= d; p.inv = .5; p.dor = .15; G.tremor = Math.max(G.tremor, 7); SOM.toca('dor'); texto(p.x, p.y - 60, '-' + Math.round(d), '#ff6b57', 21); fura(3);
  if (p.vida <= 0) {
    if (G.vidas > 0) { G.vidas--; G.perdidos++; p.vida = p.vidaMax * Math.min(1, CFG.renasceCom + amu('fita') / 100); p.inv = 2.5; G.parada = .35; G.furia = Math.min(100, G.furia + 40); G.tiros = G.tiros.filter(t => t.meu); aneis(p.x, p.y, '#ff3b4e', 260); part(p.x, p.y, '#ff3b4e', 30, 260, 8); SOM.toca('furia'); EV.push({ k: 'renasceu' }); for (const e of G.ini) if (!e.chefe && dist(e, p) < 260) { const a = Math.atan2(e.y - p.y, e.x - p.x); e.kx = Math.cos(a) * 500; e.ky = Math.sin(a) * 500; } }
    else { p.vida = 0; G.estado = 'perdendo'; G.tFim = 1.3; part(p.x, p.y, '#f0482b', 40, 240, 8); SOM.toca('fim'); }
  }
}
function golpeia(e, l) {
  const d = danoLam(l); e.slow = e.slow || 0; e.burn = e.burn || 0;
  SOM.toca('golpe'); part(e.x, e.y - e.raio, ELEM[l.el].cor, 3, 130, 4);
  if ((l.el === 'fogo' && e.slow > 0) || (l.el === 'gelo' && e.burn > 0)) { // reação: vapor
    e.slow = e.burn = 0; SOM.toca('vapor'); aneis(e.x, e.y, '#eafcff', 85); part(e.x, e.y, '#eafcff', 10, 180, 9, -60);
    for (const o of G.ini) if (!o.morto && o !== e && dist(o, e) < 85 + o.raio) fere(o, d * 1.1, '#d9f7ff');
    fere(e, d * 1.1, '#d9f7ff');
  } else if (l.el === 'fogo') { e.burn = 3; e.bd = d * .3; } else if (l.el === 'gelo') e.slow = 2;
  if (l.el === 'raio') {
    let de = e, n = 2 + (l.t >> 1); if (e.slow > 0) n *= 2; const ja = new Set([e]); SOM.toca('raio');
    while (n--) { let m = null, md = 140; for (const o of G.ini) if (!o.morto && !ja.has(o)) { const q = dist(o, de); if (q < md) { md = q; m = o; } } if (!m) break; ja.add(m); G.raios.push({ a: { x: de.x, y: de.y - 20 }, b: { x: m.x, y: m.y - 20 }, t: .14 }); fere(m, d * .5, '#ffe95c'); de = m; }
  }
  fere(e, d, ELEM[l.el].cor);
}
// ---------- a mata: cai, queima, rebrota ----------
const vidaMata = () => Math.max(0, 1 - G.tocos.length / CFG.mata(G.inf ? 4 : G.fase));
const adulta = a => a && !a.borda && G.t - a.nasce > 5;
function cai(i, j) {
  const a = arv(i, j); if (!a || a.borda) return; const q = arvPos(i, j); G.arv[j * N + i] = undefined; G.derrubadas++; G.tocos.push({ i, j, x: q.x, y: q.y, k: a.k, t: G.t });
  if (dist(q, G.p) < 600) { SOM.toca('queda'); G.tremor = Math.max(G.tremor, 2); } part(q.x, q.y - 60, a.fogo ? '#4a3b33' : BIOMA[G.bioma].copa[a.k % 3], 10, 170, 9);
}
function acende(i, j) { const a = arv(i, j); if (!adulta(a) || a.fogo || G.fogo.length >= CFG.fogo.max) return; a.fogo = 1; G.fogo.push({ i, j, t: rnd(1), ...arvPos(i, j) }); }
function planta(t, gratis) { // t = toco
  if (t.fim) return; t.fim = 1; G.tocos.splice(G.tocos.indexOf(t), 1); if (!gratis) G.sementes--; G.arv[t.j * N + t.i] = novaArv(t.k === 9, G.t); G.plantadas++;
  SOM.toca('xp'); part(t.x, t.y, '#7be08a', 7, 120, 6); texto(t.x, t.y - 20, 'Plantou', '#7be08a', 16); fura(1.5 + G.p.verde * 1.5); item('xp', t.x, t.y, 2); if (G.p.verde && !tem('fome')) G.p.vida = Math.min(G.p.vidaMax, G.p.vida + 3 * G.p.verde); if (SAVE.arma === 'machado') trovao(t);
}
function mataPasso(dt, vivo) {
  const p = G.p; if (G.estado !== 'joga') return;
  // fogo anda de copa em copa; o vento das lâminas apaga
  for (const f of G.fogo) {
    const a = arv(f.i, f.j); if (!a || !a.fogo) { f.fim = 1; continue; } a.vida -= CFG.fogo.dano * dt; f.t += dt;
    if (vivo && dist(f, p) < p.rv + 34) { a.fogo = 0; f.fim = 1; G.apagados++; SOM.toca('vapor'); part(f.x, f.y - 50, '#eafcff', 8, 130, 8, -60); item('xp', f.x, f.y, 1); fura(1); continue; }
    if (a.vida <= 0) { cai(f.i, f.j); f.fim = 1; continue; }
    if (f.t > CFG.fogo.pula) { f.t = 0; if (Math.random() < CFG.fogo.chance * (G.F.seca || 1)) acende(f.i + (Math.random() * 3 | 0) - 1, f.j + (Math.random() * 3 | 0) - 1); }
  }
  G.fogo = G.fogo.filter(f => !f.fim);
  // plantar: basta passar pelo toco com semente
  if (vivo && (G.tPla -= dt) <= 0 && G.sementes > 0) { const t = G.tocos.find(t => G.t - t.t > .6 && dist(t, p) < 58); if (t) { G.tPla = .1; planta(t); } }
  // ipê em flor dá uma lâmina; mata em pé cura
  let n = 0; if (vivo) for (let j = cel(p.y) - 1; j <= cel(p.y) + 1; j++) for (let i = cel(p.x) - 1; i <= cel(p.x) + 1; i++) { const a = arv(i, j); if (!adulta(a)) continue; n++; if (a.flor && dist(arvPos(i, j), p) < 52) { a.flor = 0; a.sh = .3; const q = arvPos(i, j); item('lam', q.x, q.y + 20, 1, { el: escolhe(Object.keys(ELEM)) }); for (let k = 0; k < 4; k++) item('moeda', q.x, q.y); part(q.x, q.y - 60, '#ffc928', 14, 180, 7); SOM.toca('nivel'); } }
  if (n > 2 && !tem('fome')) p.vida = Math.min(p.vidaMax, p.vida + 1.2 * dt);
  // guardião: último socorro, uma vez por partida
  const m = vidaMata(); if (m < .4 && !G.socorro) { G.socorro = true; const k = Object.keys(GUARDIAO)[G.bioma % 3]; G.comp.push({ k, ia: GUARDIAO[k].ia, nv: 2 + G.fase, ate: 20, x: p.x + 60, y: p.y, z: 0, lado: 1, cd: .3, modo: 'segue', t: 0, i: G.comp.length }); aneis(p.x, p.y, '#7be08a', 260); SOM.toca('furia'); EV.push({ k: 'guardiao', nome: GUARDIAO[k].nome }); }
  for (const b of G.comp) if (b.ate !== undefined && (b.ate -= dt) <= 0) { b.fim = 1; aneis(b.x, b.y, '#7be08a', 110); } G.comp = G.comp.filter(b => !b.fim);
  // frentes de desmatamento expulsas
  for (const f of G.frentes) { const L = G.ini.filter(e => e.fr === f && !e.morto); if (L.length) continue; f.fim = 1; G.nFr++; aneis(f.x, f.y, '#7be08a', 170); SOM.toca('nivel'); for (let i = 0; i < 8; i++) item('semente', f.ux, f.uy); for (let i = 0; i < 4; i++) item('moeda', f.ux, f.uy, 2); item('xp', f.ux, f.uy, 5); EV.push({ k: 'msg', t: 'Frente expulsa: replante os tocos' }); }
  G.frentes = G.frentes.filter(f => !f.fim);
  if (m <= 0) { G.estado = 'perdendo'; G.motivo = 'mata'; G.tFim = 1.6; SOM.toca('fim'); G.tremor = 16; }
}
function nasceFrente() {
  let f, v = 0; do { const a = rnd(6.283), r = rnd(8.5, 14.5) * C; f = { x: Math.cos(a) * r, y: Math.sin(a) * r }; } while (v++ < 30 && (G.locais.some(l => dist(l, f) < 220) || !achaArv(f, 2)));
  f.ux = f.x; f.uy = f.y; G.frentes.push(f); const w = ondaLocal(), n = (!G.inf && G.lv < 11 ? 2 : 3) + Math.min(3, G.fase >> 1) + (w >> 1), pode = tiposAgora(1);
  for (let i = 0; i < n; i++) { const a = i * 6.283 / n; const t = i === 0 && w > 2 ? 'incendiario' : w > 1 && i % 3 === 1 ? 'motosserra' : 'lenhador'; spawn(pode.includes(t) ? t : 'lenhador', f.x + Math.cos(a) * 60, f.y + Math.sin(a) * 60); G.ini[G.ini.length - 1].fr = f; }
  EV.push({ k: 'msg', t: 'Desmatamento: siga a seta laranja' });
}
// árvore adulta mais próxima, procurando em anéis de até r células
function achaArv(o, r = 7) {
  const ci = cel(o.x), cj = cel(o.y); let m = null, md = 1e9;
  for (let k = 0; k <= r && !m; k++) for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i += Math.abs(j) === k ? 1 : 2 * k || 1) { const a = arv(ci + i, cj + j); if (!adulta(a)) continue; const q = arvPos(ci + i, cj + j), d = dist(q, o); if (d < md) { md = d; m = { i: ci + i, j: cj + j, x: q.x, y: q.y }; } }
  return m;
}

// ---------- cartas ----------
function sorteiaCartas() {
  if (G.altar) return Object.keys(CARTA_ALTAR).filter(k => !G.cartas[k]).sort(() => Math.random() - .5).slice(0, 3).map(k => ({ id: k, rara: 1, ...CARTA_ALTAR[k] }));
  const P = []; const els = Object.keys(ELEM).sort(() => Math.random() - .5), t = 1 + Math.min(2, Math.floor(G.nivel / 9));
  P.push({ id: 'L' + els[0], el: els[0], t, nome: ELEM[els[0]].nome + (t > 1 ? ' nível ' + t : ''), txt: ELEM[els[0]].txt });
  const ids = Object.keys(CARTA).filter(k => (G.cartas[k] || 0) < CARTA[k].max && (!CARTA[k].rara || Math.random() < .45) && (k !== 'laco' || G.comp.length)).sort(() => Math.random() - .5);
  for (const k of ids.slice(0, 2)) P.push({ id: k, ...CARTA[k] });
  return P;
}
function usaCarta(c) { if (c.el) ganhaLamina(c.el, c.t); else { G.cartas[c.id] = (G.cartas[c.id] || 0) + 1; c.f(G.p); } G.altar = false; G.filaCartas--; G.p.inv = Math.max(G.p.inv, .8); }

// ---------- passo ----------
function passo(dt) {
  if (G.parada > 0) { G.parada -= dt; return; }
  G.t += dt; const p = G.p; G.tremor = Math.max(0, G.tremor - dt * 30);
  if (G.vitrine) { for (const b of G.comp) { b.t += dt; if (b.k === 'arara') b.z = 50 + Math.sin(b.t * 4) * 6; } p.ang += p.giro * dt * .7; return; }
  if (G.estado !== 'joga') { G.tFim -= dt; if (G.tFim <= 0 && G.estado !== 'fim') { const v = G.estado === 'vencendo'; G.estado = 'fim'; EV.push({ k: 'fim', venceu: v }); } }
  // herói
  const vivo = p.vida > 0; let m = Math.hypot(IN.x, IN.y); const k = m > 1 ? 1 / m : 1; p.and = vivo && m > .12;
  if (p.and) { p.x += IN.x * k * p.vel * dt; p.y += IN.y * k * p.vel * dt; if (Math.abs(IN.x) > .1) p.lado = IN.x > 0 ? 1 : -1; }
  for (let vez = 0; vez < 2; vez++) for (let j = cel(p.y) - 1; j <= cel(p.y) + 1; j++) for (let i = cel(p.x) - 1; i <= cel(p.x) + 1; i++) if (arv(i, j)?.borda) { const q = arvPos(i, j), d = dist(p, q) || 1, R = 35; if (d < R) { p.x = q.x + (p.x - q.x) / d * R; p.y = q.y + (p.y - q.y) / d * R; } }
  p.inv -= dt; p.dor -= dt; if (vivo) p.vida = Math.min(p.vidaMax, p.vida + p.regen * dt);
  if (IN.furia) { IN.furia = false; if (G.furia >= 100 && vivo) { G.furia = 0; G.usouFuria = true; G.furiaT = CFG.furiaDur + p.furiaMais; SOM.toca('furia'); aneis(p.x, p.y, '#f0482b', 200); G.tremor = 9; EV.push({ k: 'furia' }); } }
  if (G.furiaT > 0) G.furiaT -= dt;
  p.ang += p.giro * (G.furiaT > 0 ? 2.1 : 1) * dt;
  // lâminas
  const R = raioAtual(); p.rv = (p.rv || R) + (R - (p.rv || R)) * Math.min(1, dt * 9);
  if (vivo) p.lam.forEach((l, n) => {
    const a = p.ang + n * 6.283 / p.lam.length; l.a = a; l.x = p.x + Math.cos(a) * p.rv; l.y = p.y - 18 + Math.sin(a) * p.rv;
    for (const e of G.ini) if (!e.morto && (e.cd[n] || 0) < G.t) {
      const ey = e.y - e.raio * .8; let q = Math.hypot(e.x - l.x, ey - l.y); if (q > e.raio + 20) q = Math.hypot(e.x - (l.x * .6 + p.x * .4), ey - (l.y * .6 + (p.y - 18) * .4));
      if (q < e.raio + 20) { e.cd[n] = G.t + (e.chefe ? .3 : .26); const an = Math.atan2(e.y - p.y, e.x - p.x), f = e.chefe ? 0 : 240 / (1 + e.raio / 30); e.kx = Math.cos(an) * f; e.ky = Math.sin(an) * f; golpeia(e, l); }
    }
    for (const t of G.tiros) if (!t.meu && Math.hypot(t.x - l.x, t.y - 18 - l.y) < 26) { t.meu = 1; t.vx *= -1.7; t.vy *= -1.7; t.d = 1.6; t.dano = Math.max(t.dano * 2, danoLam(l)) * p.rebate; t.cor = '#ffc928'; SOM.toca('rebate'); G.nReb++; fura(1.5); }
  });
  // vaga-lumes
  if (p.lume && vivo && (p.lumeT -= dt) <= 0) { const e = maisPerto(p, 330); if (e) { p.lumeT = 1.1 / p.lume; const a = p.ang * .5; tiro(p.x + Math.cos(a) * 40, p.y - 40, e, 430, 9 * p.dano * (1 + G.nivel * .09), 1, '#eaff6b'); } }
  if (G.cav) cavernaPasso(dt); else { mataPasso(dt, vivo); bases(dt, vivo); acampa(dt); locaisPasso(dt, vivo); } armaPasso(dt, vivo); revela(); for (const b of G.comp) iaBicho(b, dt);
  if (!G.cav) ondas(dt);
  for (const e of G.ini) if (!e.morto) iaInimigo(e, dt);
  separa();
  for (const t of G.tiros) { t.x += t.vx * dt; t.y += t.vy * dt; t.d -= dt; if (t.meu) { for (const e of G.ini) if (!e.morto && Math.hypot(e.x - t.x, e.y - e.raio * .6 - t.y) < e.raio + 9) { fere(e, t.dano, t.cor); t.d = 0; break; } } else if (Math.hypot(p.x - t.x, p.y - 12 - t.y) < 19) { danoHeroi(t.dano); t.d = 0; } }
  for (const z of G.zonas) { z.t += dt; if (z.k === 'fogo' && dist(z, p) < z.r) danoHeroi(z.dano); if (z.k === 'impacto' && z.t >= z.d && !z.ok) { z.ok = 1; G.tremor = 13; SOM.toca('estrondo'); aneis(z.x, z.y, '#ffb26b', z.r); part(z.x, z.y, '#b08b62', 24, 260, 9); if (dist(z, p) < z.r + 8) danoHeroi(z.dano); derruba(z.x, z.y, z.r, z.brasa ? 0 : 2); if (z.brasa) { const q = achaArv(z, 1); if (q) acende(q.i, q.j); } } }
  // itens
  for (const i of G.itens) {
    i.t += dt; i.x += i.vx * dt; i.y += i.vy * dt; i.vx *= 1 - 5 * dt; i.vy *= 1 - 5 * dt; if (p.vida <= 0 || i.t < .3) continue;
    const d = dist(i, p); if (i.puxa || d < (i.k === 'coracao' ? 60 : p.ima) || G.estado === 'vencendo') { i.puxa = 1; const v = 260 + i.t * 260; i.x += (p.x - i.x) / (d || 1) * Math.min(d, v * dt); i.y += (p.y - i.y) / (d || 1) * Math.min(d, v * dt); }
    if (d < 20) { i.fim = 1; pega(i); }
  }
  if (G.itens.length > 350) { const q = G.itens.find(i => i.k === 'xp' && !i.puxa); if (q) { q.fim = 1; const o = G.itens.find(i => i.k === 'xp' && i !== q); if (o) o.v += q.v; } }
  for (const q of G.part) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z = Math.max(0, q.z + q.vz * dt); q.vz -= q.g * dt; }
  for (const q of G.fuga) { q.t += dt; q.x += q.ux * 210 * dt; q.y += q.uy * 210 * dt; } G.fuga = G.fuga.filter(q => q.t < 1.1); 
  for (const q of G.txt) q.t += dt; for (const q of G.raios) q.t -= dt;
  G.ini = G.ini.filter(e => !e.morto); G.tiros = G.tiros.filter(t => t.d > 0); G.itens = G.itens.filter(i => !i.fim); G.part = G.part.filter(q => q.t < q.d); G.txt = G.txt.filter(q => q.t < .7); G.raios = G.raios.filter(q => q.t > 0); G.zonas = G.zonas.filter(z => z.t < z.d);
  if (G.filaCartas > 0 && G.estado === 'joga') EV.push({ k: 'cartas' });
}
function maisPerto(o, r) { let m = null; for (const e of G.ini) if (!e.morto) { const d = dist(e, o); if (d < r) { r = d; m = e; } } return m; }
function tiro(x, y, alvo, v, dano, meu, cor, a = Math.atan2(alvo.y - (alvo.raio || 12) * .6 - y, alvo.x - x)) { G.tiros.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dano, meu, cor, d: 3.2 }); }
function pega(i) {
  const p = G.p;
  if (i.k === 'xp') { SOM.toca('xp'); G.xp += i.v; while (G.xp >= CFG.xp(G.nivel)) { G.xp -= CFG.xp(G.nivel); G.nivel++; G.filaCartas++; SOM.toca('nivel'); aneis(p.x, p.y, '#5df0c0', 130); } }
  else if (i.k === 'semente') { G.sementes++; SOM.toca('xp'); }
  else if (i.k === 'moeda') { G.moedas += i.v * G.mMoe; SOM.toca('moeda'); }
  else if (i.k === 'chave') { G.chaves++; SOM.toca('nivel'); EV.push({ k: 'chave' }); }
  else if (i.k === 'cura' && tem('fome')) SOM.toca('xp');
  else if (i.k === 'cura') { const c = p.vidaMax * .25; p.vida = Math.min(p.vidaMax, p.vida + c); texto(p.x, p.y - 60, '+' + Math.round(c), '#7be08a', 22); SOM.toca('nivel'); }
  else if (i.k === 'coracao') { G.vidas = Math.min(CFG.vidasMax, G.vidas + 1); p.vida = p.vidaMax; aneis(p.x, p.y, '#ff3b4e', 200); SOM.toca('vitoria'); EV.push({ k: 'coracao' }); }
  else if (i.k === 'lam') { ganhaLamina(i.el, i.v); SOM.toca('nivel'); }
}
function bases(dt, vivo) {
  const p = G.p, f = G.mae, o = G.oca; G.tDep -= dt;
  if (vivo && G.tDep <= 0 && G.sementes > 0 && G.estado === 'joga') for (const [b, T] of [[f, CFG.mae], [o, CFG.oca]]) {
    const custo = T[b.nv]; if (custo === undefined || dist(p, { x: b.x, y: b.y + (b === o ? 22 : 0) }) > 62) continue;
    const q = Math.min(G.sementes, custo - b.pago, Math.ceil(custo / 25)); G.sementes -= q; b.pago += q; G.tDep = .045; SOM.toca('xp'); G.itens.push({ k: 'voa', x: p.x, y: p.y - 30, vx: (b.x - p.x) * 5, vy: (b.y - p.y) * 5, t: 0, fimT: .25 });
    if (b.pago >= custo) { b.pago = 0; b.nv++; SOM.toca('nivel'); aneis(b.x, b.y, '#ffc928', 170); G.tremor = 6; if (b === f) { EV.push({ k: 'fogueira', n: b.nv }); if (b.nv > 1) ganhaLamina(escolhe(Object.keys(ELEM)), Math.min(3, b.nv - 1)); } else { G.filaCartas++; EV.push({ k: 'oca' }); } }
    break;
  }
  for (const i of G.itens) if (i.fimT && i.t > i.fimT) i.fim = 1;
  if (f.nv) {
    if (vivo && !tem('fome') && dist(p, f) < 120 + f.nv * 12) p.vida = Math.min(p.vidaMax, p.vida + (1.5 + f.nv + (G.K.fogueira || 0)) * dt);
    if (f.nv > 1 && (f.tiro -= dt) <= 0) { const e = maisPerto(f, 300); if (e) { f.tiro = 1.3 / (f.nv - 1); tiro(f.x, f.y - 40, e, 360, 16 * f.nv * p.dano * (1 + ciclo() * .3), 1, '#ff8a2b'); } }
  }
}
function ondas(dt) {
  if (G.estado !== 'joga') return; G.tOnda += dt; const w = ondaLocal(), c = ciclo(), ch = ehChefe();
  if (G.alvo && G.alvo.k !== 'c' && ALVO[G.alvo.k].v() >= G.alvo.n) { if (G.cav) return; vence(); return; }
  const qtd = (ch ? G.inf ? 14 : Math.min(14, 6 + G.lv * .15) : G.inf ? CFG.porOnda(w, c) : CFG.campanha.porOnda(w, G.lv) * (G.alvo?.k === 'r' ? 1.25 : 1)) * (G.F.qtd || 1), teto = G.inf ? CFG.maxInimigos : CFG.campanha.max(G.lv); G.aSpawn += dt * qtd / CFG.durOnda * (G.tOnda < 2 ? .4 : 1.07) * (1 + Math.min(.6, .15 + .06 * G.fase) * perigo());
  const tipos = tiposAgora(Math.min(2, Math.floor(c)));
  while (G.aSpawn >= 1) { G.aSpawn--; if (G.ini.length >= teto) continue; let t = G.F.tipo && Math.random() < (INIMIGO[G.F.tipo].corta ? .45 : .32) ? G.F.tipo : escolhe(tipos); if (t === 'trator' && G.F.tipo !== t && Math.random() < .6) t = 'lenhador'; if (INIMIGO[t].corta && G.ini.reduce((n, e) => n + (e.corta && !e.fr ? 1 : 0), 0) >= CFG.soltos(G.fase)) t = 'cacador'; const s = pontoSpawn(rnd(390, 470)); spawn(t, s.x, s.y); }
  if (G.alvo?.k === 'f' && !G.frentes.length && G.tFrente <= 0) G.tFrente = 4;
  if (G.alvo?.k === 'g' && (G.tFg -= dt) <= 0) { G.tFg = 3.2; if (G.fogo.length < 3) { const a = rnd(6.283), r = rnd(4, 8) * C, q = achaArv({ x: G.p.x + Math.cos(a) * r, y: G.p.y + Math.sin(a) * r }); if (q) acende(q.i, q.j); } }
  if (G.tFrente > 0 && (G.tFrente -= dt) <= 0 && G.frentes.length < 2) nasceFrente();
  if (!ch && G.tOnda >= CFG.durOnda) proxOnda();
}
function separa() {
  const g = new Map(); for (const e of G.ini) { const k = (e.x / 50 | 0) * 1e4 + (e.y / 50 | 0); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const o of g.get(k + a * 1e4 + b) || []) { const dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy) || 1, m = (e.raio + o.raio) * .85; if (d < m) { const f = (m - d) * .25; if (!e.chefe) { e.x += dx / d * f; e.y += dy / d * f; } if (!o.chefe) { o.x -= dx / d * f; o.y -= dy / d * f; } } } (g.get(k) || g.set(k, []).get(k)).push(e); }
}
function iaInimigo(e, dt) {
  const p = G.p; e.t += dt; e.fl -= dt; e.mt -= dt;
  if (e.burn > 0) { const a = Math.ceil(e.burn * 2); e.burn -= dt; if (Math.ceil(e.burn * 2) < a) fere(e, e.bd * .5, '#ff8a2b', 1); if (e.morto) return; }
  if (e.slow > 0) e.slow -= dt;
  const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; if (e.modo !== 'corre') e.lado = dx > 0 ? 1 : -1;
  let v = e.vel * (e.slow > 0 ? (e.chefe ? .75 : .5) : 1) * (e.preso > G.t ? .4 : 1), ux = dx / d, uy = dy / d;
  if (e.chefe) return iaChefe(e, dt, v, ux, uy, d);
  // quem veio derrubar só larga a árvore se o Curupira chegar perto
  if ((e.corta || e.atira) && !G.cav && d > (e.atira ? 300 : 115)) {
    if (!e.arv || !adulta(arv(e.arv.i, e.arv.j))) { e.arv = e.busca > G.t ? null : achaArv(e); e.busca = G.t + .5; }
    if (e.arv) { const q = e.arv, r = dist(q, e) || 1, a = arv(q.i, q.j), lim = e.atira ? 85 : e.raio + 15; ux = (q.x - e.x) / r; uy = (q.y - e.y) / r; e.lado = ux > 0 ? 1 : -1;
      if (r < lim) { v = 0; if (e.atira) { if (e.mt <= 0) { e.mt = 8; acende(q.i, q.j); e.arv = null; part(q.x, q.y - 40, '#ff8a2b', 6, 110, 6); } } else { e.corte = .12; a.vida -= e.corta * CFG.corte(G.fase) * (e.slow > 0 ? .5 : 1) * (e.elite ? 2 : 1) * dt; if (Math.random() < dt * 5) { a.sh = .18; part(q.x, q.y - 14, '#d6a36f', 2, 100, 4); if (d < 480) SOM.toca('corte'); } if (a.vida <= 0) { cai(q.i, q.j); e.arv = null; } } } }
  } else if (e.atira) { if (d < 210) v *= d < 150 ? -.6 : 0; if (e.mt <= 0 && d < 330) { e.mt = 2.6; tiro(e.x, e.y - 20, { x: p.x, y: p.y - 5, raio: 12 }, 175, e.dano, 0, '#4fe0d0'); } }
  if (e.investe) {
    if (e.modo === 'anda' && e.mt <= 0 && d < 260) { e.modo = 'mira'; e.mt = .65; e.ux = ux; e.uy = uy; }
    else if (e.modo === 'mira') { v = 0; if (e.mt <= 0) { e.modo = 'corre'; e.mt = .7; } }
    else if (e.modo === 'corre') { v *= 5; ux = e.ux; uy = e.uy; if (e.mt <= 0) { e.modo = 'anda'; e.mt = 2.5; } }
  }
  e.corte = (e.corte || 0) - dt; if ((e.passa || e.modo === 'corre') && !G.cav && (e.tp || 0) < G.t && adulta(arv(cel(e.x), cel(e.y)))) { e.tp = G.t + (e.passa ? 16 : 11); cai(cel(e.x), cel(e.y)); }
  e.x += (ux * v + e.kx) * dt; e.y += (uy * v + e.ky) * dt; const a = Math.exp(-7 * dt); e.kx *= a; e.ky *= a;
  if (d < e.raio + 15) danoHeroi(e.dano);
}
function derruba(x, y, r, max) { for (let j = cel(y - r); j <= cel(y + r); j++) for (let i = cel(x - r); i <= cel(x + r); i++) { const a = arv(i, j); if (max > 0 && a && !a.borda && dist(arvPos(i, j), { x, y }) < r) { cai(i, j); max--; } } }
function iaChefe(e, dt, v, ux, uy, d) {
  const p = G.p, bravo = e.vida < e.max * .5;
  if (e.id === 'escavadeira') {
    if (e.modo === 'anda' && e.mt <= 0) {
      if (Math.random() < .6) { e.modo = 'pula'; e.mt = e.md = .95; e.ox = e.x; e.oy = e.y; e.ax = p.x + p.lado * 0; e.ay = p.y; G.zonas.push({ k: 'impacto', x: e.ax, y: e.ay, r: bravo ? 125 : 105, t: 0, d: .95, dano: e.dano }); }
      else { e.modo = 'berra'; e.mt = .6; }
    } else if (e.modo === 'pula') { v = 0; const k = 1 - Math.max(0, e.mt) / e.md; e.x = e.ox + (e.ax - e.ox) * k; e.y = e.oy + (e.ay - e.oy) * k; e.z = Math.sin(k * 3.1416) * 150; if (e.mt <= 0) { e.z = 0; e.modo = 'anda'; e.mt = bravo ? 1.3 : 2.1; } }
    else if (e.modo === 'berra') { v = 0; if (e.mt <= 0) { const n = bravo ? 14 : 10; for (let i = 0; i < n; i++) tiro(e.x, e.y - 30, p, 165, e.dano * .6, 0, '#ff6b57', i * 6.283 / n + e.t); SOM.toca('estrondo'); e.modo = 'anda'; e.mt = bravo ? 1.2 : 2; } }
  } else if (e.id === 'jamanta') {
    if (e.modo === 'anda' && e.mt <= 0) { e.modo = 'mira'; e.mt = bravo ? .5 : .75; e.ux = ux; e.uy = uy; e.seq = e.seq || (bravo ? 4 : 3); G.zonas.push({ k: 'linha', x: e.x, y: e.y, ux, uy, L: 480, r: 40, t: 0, d: e.mt }); }
    else if (e.modo === 'mira') { v = 0; if (e.mt <= 0) { e.modo = 'corre'; e.mt = .6; e.pf = 0; } }
    else if (e.modo === 'corre') { v = 800; ux = e.ux; uy = e.uy; e.lado = ux > 0 ? 1 : -1; if ((e.pf -= dt) <= 0) { e.pf = .07; G.zonas.push({ k: 'fogo', x: e.x, y: e.y, r: 26, t: 0, d: 2.6, dano: e.dano * .5 }); derruba(e.x, e.y, 50, Math.random() < .3 ? 1 : 0); } if (e.mt <= 0) { e.modo = 'anda'; e.seq--; e.mt = e.seq > 0 ? .2 : bravo ? 1.8 : 2.6; } }
  } else { // o comboio serpenteia e larga brasas
    let alvo = Math.atan2(uy, ux); if (e.modo === 'anda') alvo += Math.sin(e.t * 2.4) * 1.1; let df = ((alvo - e.ang + 9.4248) % 6.2832) - 3.1416; e.ang += df * Math.min(1, dt * (e.modo === 'corre' ? .8 : 2.6));
    if (e.modo === 'anda' && e.mt <= 0) { e.modo = 'mira'; e.mt = .6; } else if (e.modo === 'mira') { v *= .3; if (e.mt <= 0) { e.modo = 'corre'; e.mt = 1.3; } } else if (e.modo === 'corre') { v *= bravo ? 3.2 : 2.7; if (e.mt <= 0) { e.modo = 'anda'; e.mt = bravo ? 1.8 : 3; if (bravo) for (let i = 0; i < 8; i++) tiro(e.x, e.y - 20, p, 170, e.dano * .6, 0, '#ff8a2b', i * .785); } }
    ux = Math.cos(e.ang); uy = Math.sin(e.ang); e.lado = ux > 0 ? 1 : -1;
    e.rastro.unshift({ x: e.x, y: e.y }); if (e.rastro.length > 400) e.rastro.pop();
    e.pf = (e.pf || 0) - dt; if (e.pf <= 0) { e.pf = .55; const q = e.seg && e.seg[e.seg.length - 1]; if (q) G.zonas.push({ k: 'fogo', x: q.x, y: q.y, r: 24, t: 0, d: 3, dano: e.dano * .5 }); }
    e.seg = []; let ac = 0, ul = e.rastro[0]; for (const q of e.rastro) { ac += dist(q, ul); ul = q; if (ac >= 30) { ac = 0; e.seg.push(q); if (e.seg.length >= 11) break; } }
    for (const q of e.seg) if (dist(q, p) < 34) danoHeroi(e.dano * .6);
  }
  const L = (MEIO - 1.5) * C; e.x = Math.max(-L, Math.min(L, e.x + ux * v * dt)); e.y = Math.max(-L, Math.min(L, e.y + uy * v * dt));
  if (!(e.z > 30) && dist(e, p) < e.raio + 14) danoHeroi(e.dano);
}

// ---------- acampamento dentro da partida ----------
const LOTE = { torre: [-168, -75], horta: [168, -70], toca: [165, 85], fogueira: [0, 30], oca: [0, -125] };
const ESTACAS = Array.from({ length: 32 }, (_, i) => (i + .5) * 6.283 / 32).filter(a => Math.abs(Math.sin(a * 2)) > .3).map(a => ({ x: Math.cos(a) * 232, y: -8 + Math.sin(a) * 222 }));
const fCiclo = () => 1 + ciclo() * .35;
function acampa(dt) {
  const K = G.K, p = G.p; if (G.estado !== 'joga') return;
  if (K.torre && (G.tTorre -= dt) <= 0) { const o = { x: LOTE.torre[0], y: LOTE.torre[1] }, e = maisPerto(o, 380); if (e) { G.tTorre = 1; tiro(o.x, o.y - 110, e, 520, 12 * K.torre * p.dano * fCiclo(), 1, '#fff1d0'); } }
  if (K.horta && (G.tHorta -= dt) <= 0) { G.tHorta = 34 - K.horta * 4; if (G.itens.filter(i => i.k === 'cura').length < 4) item('cura', LOTE.horta[0], LOTE.horta[1] + 25); }
  if (K.cerca) for (const e of G.ini) if (!e.morto && !e.chefe) { const r = Math.hypot(e.x / 232, (e.y + 8) / 222); if (r > .9 && r < 1.1) { e.preso = G.t + .1; if ((e.tc || 0) < G.t) { e.tc = G.t + .5; fere(e, 8 * K.cerca * p.dano * fCiclo(), '#dcae5c', 1); } } }
  if (G.F.brasas && (G.tBrasa -= dt) <= 0) { G.tBrasa = ehChefe() ? 3.2 : 2; G.zonas.push({ k: 'impacto', x: p.x + rnd(-130, 130), y: p.y + rnd(-130, 130), r: 62, t: 0, d: 1.15, brasa: 1, dano: 12 * danoInv(3) }); }
}

// ---------- companheiros ----------
function iaBicho(b, dt) {
  const p = G.p, tipo = b.ia || b.k, B = BICHO[tipo]; b.t += dt; b.cd -= dt; b.and = false;
  const d = B.dano * danoBicho(b.nv) * (1 + (G.K.toca || 0) * .15) * p.dano * p.laco * (1 + (G.nivel - 1) * .1) * (completa('bichos') ? 1.15 : 1) * (b.ia ? 2 : 1);
  const anda = (x, y, v) => { const q = Math.hypot(x - b.x, y - b.y) || 1, m = Math.min(q, v * dt); b.x += (x - b.x) / q * m; b.y += (y - b.y) / q * m; if (q > 6) { b.and = true; if (Math.abs(x - b.x) > 4) b.lado = x > b.x ? 1 : -1; } return q; };
  const a = b.i * 2.4 + 2.5, cx = p.x + Math.cos(a) * 62, cy = p.y + Math.sin(a) * 40, perto = dist(b, p) < 420;
  if (!perto) { b.modo = 'segue'; anda(cx, cy, 700); return; }
  const acerta = (e, v, k = 0) => { const n = Math.atan2(e.y - b.y, e.x - b.x); if (!e.chefe) { e.kx = Math.cos(n) * k; e.ky = Math.sin(n) * k; } SOM.toca('golpe'); fere(e, v, '#ffd9a0'); };
  if (tipo === 'lobo') {
    const e = maisPerto(p, 270); if (!e) { anda(cx, cy, 300); return; }
    if (anda(e.x - b.lado * e.raio, e.y + 2, 340) < e.raio + 14 && b.cd <= 0) { b.cd = .5; b.bote = .15; e.slow = Math.max(e.slow || 0, .7); acerta(e, d, 60); }
  } else if (tipo === 'arara') {
    b.z = 52 + Math.sin(b.t * 5) * 6; anda(p.x + Math.sin(b.t * .9) * 75, p.y + Math.cos(b.t * .7) * 30, 260);
    if (b.cd <= 0) { const L = G.ini.filter(e => !e.morto && dist(e, p) < 340).sort((x, y) => dist(x, p) - dist(y, p)).slice(0, 2); if (L.length) { b.cd = .85; for (const e of L) tiro(b.x, b.y - b.z, e, 480, d, 1, '#ffc928'); } }
  } else if (tipo === 'tatu') {
    if (b.modo === 'rola') { b.x += b.ux * 620 * dt; b.y += b.uy * 620 * dt; b.and = true; if (!G.cav) { const t = G.tocos.find(t => dist(t, b) < 45); if (t) planta(t, 1); } for (const e of G.ini) if (!e.morto && !b.ja.has(e) && dist(e, b) < e.raio + 26) { b.ja.add(e); acerta(e, d, 380); } if ((b.dur -= dt) <= 0) { b.modo = 'segue'; b.cd = 1.7; } return; }
    anda(cx, cy, 280); const e = maisPerto(b, 290); if (e && b.cd <= 0) { const q = dist(e, b) || 1; b.modo = 'rola'; b.dur = .62; b.ux = (e.x - b.x) / q; b.uy = (e.y - b.y) / q; b.lado = b.ux > 0 ? 1 : -1; b.ja = new Set(); }
  } else {
    if (b.modo === 'salta') { b.dur += dt / .32; const k = Math.min(1, b.dur); b.x = b.ox + (b.ax - b.ox) * k; b.y = b.oy + (b.ay - b.oy) * k; b.z = Math.sin(k * 3.1416) * 60; if (k >= 1) { b.z = 0; b.modo = 'segue'; b.cd = 1.25; aneis(b.x, b.y, '#f6bd4e', 78); part(b.x, b.y, '#d6a36f', 8, 170, 6); for (const e of G.ini) if (!e.morto && dist(e, b) < 72 + e.raio) acerta(e, d, 220); } return; }
    anda(cx, cy, 300); if (b.cd <= 0) { let m = null; for (const e of G.ini) if (!e.morto && dist(e, p) < 300 && (!m || e.vida > m.vida)) m = e; if (m) { b.modo = 'salta'; b.dur = 0; b.ox = b.x; b.oy = b.y; b.ax = m.x; b.ay = m.y; b.lado = m.x > b.x ? 1 : -1; } }
  }
}
