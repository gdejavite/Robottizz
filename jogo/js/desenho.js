'use strict';
const tela = document.getElementById('tela'), X = tela.getContext('2d', { alpha: false });
let verCamp = false, nitidez = 2, W = 0, Hh = 0, S = 1, DPR = 1; const cam = { x: 0, y: 0 };
const ARV = BIOMA.map((b, n) => b.copa.map((c, i) => arvore(c, n === 3 ? i + 3 : i))), IPE = ipe();
const luz = (cor, r = 128) => { const a = document.createElement('canvas'); a.width = a.height = r * 2; const c = a.getContext('2d'), g = c.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, cor); g.addColorStop(1, cor.slice(0, 7) + '00'); c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2); return a; };
const LUZF = luz('#ff8a2b66'), LUZG = luz('#ffe15a77'), LUZC = luz('#4fe0d066'), LUZR = luz('#ff3b4e88');
const NOITE = BIOMA.map(b => { const a = document.createElement('canvas'); a.width = a.height = 256; const c = a.getContext('2d'), g = c.createRadialGradient(128, 128, 34, 128, 128, 128); g.addColorStop(0, b.noite + '00'); g.addColorStop(.55, b.noite + '77'); g.addColorStop(1, b.noite + 'f2'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); return a; });
function tamanho() {
  DPR = Math.min(nitidez, devicePixelRatio || 1); W = innerWidth; Hh = innerHeight; tela.width = W * DPR; tela.height = Hh * DPR; S = Math.min(W / 540, Hh / 800);
}
addEventListener('resize', tamanho); tamanho();

function txt(s, x, y, g, cor, lw = 5) { X.font = `${g}px "Lilita One",Nunito,sans-serif`; X.lineWidth = lw; X.strokeStyle = INK; X.lineJoin = 'round'; X.strokeText(s, x, y); X.fillStyle = cor; X.fillText(s, x, y); }
function desenha(dt) {
  const p = G.p, B = BIOMA[G.bioma], k = G.vitrine ? 1 : Math.min(1, dt * 7);
  const ax = G.vitrine ? 0 : p.x, ay = G.vitrine ? (verCamp ? Hh / S * .2 - 15 : 75) : p.y - 10; cam.x += (ax - cam.x) * k; cam.y += (ay - cam.y) * k;
  const z = S, tr = calmo ? 0 : G.tremor, sx = rnd(-tr, tr), sy = rnd(-tr, tr);
  X.setTransform(DPR, 0, 0, DPR, 0, 0); X.fillStyle = B.chao; X.fillRect(0, 0, W, Hh);
  X.setTransform(DPR * z, 0, 0, DPR * z, DPR * (W / 2 + (-cam.x + sx) * z), DPR * (Hh / 2 + (-cam.y + sy) * z));
  const vw = W / z / 2 + 10, vh = Hh / z / 2 + 10, x0 = cam.x - vw, x1 = cam.x + vw, y0 = cam.y - vh, y1 = cam.y + vh;
  const ve = (o, m = 60) => o.x > x0 - m && o.x < x1 + m && o.y > y0 - m && o.y < y1 + m * 2.4;
  // chão
  const i0 = Math.floor(x0 / C), i1 = Math.ceil(x1 / C), j0 = Math.floor(y0 / C), j1 = Math.ceil(y1 / C);
  X.fillStyle = B.chao2; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const h = hash(i + 7, j - 3); if (h < .3) { X.beginPath(); X.ellipse((i + h * 2) * C, (j + .5) * C, 10 + h * 40, 6 + h * 18, h * 6, 0, 7); X.fill(); } else if (h > .9) { const gx = (i + .4) * C, gy = (j + .6) * C; X.strokeStyle = B.copa[2]; X.lineWidth = 3; X.lineCap = 'round'; X.beginPath(); for (const a of [-7, 0, 7]) { X.moveTo(gx + a * .4, gy); X.lineTo(gx + a, gy - 11 + Math.abs(a) * .4); } X.stroke(); } }
  for (const t of G.tocos) if (ve(t)) { por(X, TOCO, t.x, t.y); if (G.sementes > 0 && dist(t, p) < 260) { X.globalAlpha = .55 + Math.sin(G.t * 6) * .3; X.strokeStyle = '#7be08a'; X.lineWidth = 3.5; X.beginPath(); X.ellipse(t.x, t.y - 2, 26, 15, 0, 0, 7); X.stroke(); X.globalAlpha = 1; } }
  // zonas no chão
  for (const q of G.zonas) {
    if (q.k === 'impacto') { X.fillStyle = '#f0482b44'; X.beginPath(); X.ellipse(q.x, q.y, q.r, q.r * .82, 0, 0, 7); X.fill(); X.fillStyle = '#f0482b77'; X.beginPath(); X.ellipse(q.x, q.y, q.r * q.t / q.d, q.r * .82 * q.t / q.d, 0, 0, 7); X.fill(); X.strokeStyle = '#ffd9a0'; X.lineWidth = 4; X.beginPath(); X.ellipse(q.x, q.y, q.r, q.r * .82, 0, 0, 7); X.stroke(); }
    if (q.k === 'linha') { X.save(); X.translate(q.x, q.y); X.rotate(Math.atan2(q.uy, q.ux)); X.fillStyle = '#f0482b55'; X.fillRect(0, -q.r, q.L, q.r * 2); X.fillStyle = '#f0482b88'; X.fillRect(0, -q.r, q.L * q.t / q.d, q.r * 2); X.restore(); }
  }
  const cav = !!G.cav; if (!cav) { base(G.mae, CFG.mae, 'Árvore-mãe', 64); base(G.oca, CFG.oca, 'Oca', 62); for (const l of G.locais) if (ve(l, 90)) { X.strokeStyle = l.modo === 'espera' ? '#fff1d0aa' : '#fff1d033'; X.lineWidth = 4; X.setLineDash([12, 10]); X.beginPath(); X.ellipse(l.x, l.y, 62, 46, 0, 0, 7); X.stroke(); X.setLineDash([]); if (l.v > 0) { X.strokeStyle = '#ffc928'; X.lineWidth = 9; X.beginPath(); X.ellipse(l.x, l.y, 62, 46, 0, -1.57, -1.57 + 6.283 * l.v); X.stroke(); } } }
  // luzes
  X.globalCompositeOperation = 'lighter'; const gl = (im, x, y, r) => X.drawImage(im, x - r, y - r, r * 2, r * 2);
  const K = G.vitrine ? SAVE.camp : G.K, nv = G.vitrine ? 1 + (K.fogueira || 0) * .7 : G.mae.nv; if (nv && !cav) gl(LUZG, G.mae.x, G.mae.y - 50, 150 + nv * 26 + Math.sin(G.t * 2) * 6); for (const f of G.fogo) if (ve(f)) gl(LUZF, f.x, f.y - 50, 105 + Math.sin(G.t * 9 + f.i) * 10); gl(LUZF, p.x, p.y - 30, G.furiaT > 0 ? 230 : 130);
  for (const i of G.itens) if (i.k === 'lam' && ve(i)) gl(LUZG, i.x, i.y, 62 + Math.sin(G.t * 5) * 6); else if (i.k === 'coracao' && ve(i)) gl(LUZR, i.x, i.y - 10, 95 + Math.sin(G.t * 6) * 12); for (const t of G.tiros) gl(t.meu ? LUZG : LUZC, t.x, t.y, 34);
  X.globalCompositeOperation = 'source-over';
  // tudo que tem altura, ordenado por y e intercalado com as árvores
  const L = []; const add = (y, f) => L.push({ y, f });
  const predio = (s, x, y, n) => add(y, () => { X.save(); X.translate(x, y); const e = .8 + n * .07; X.scale(e, e); if (!G.vitrine && Math.abs(p.x - x) < 55 && p.y < y && y - p.y < SPR[s].oy * e) X.globalAlpha = .4; por(X, SPR[s]); X.restore(); if (n >= 3) bandeira(x + 26, y - SPR[s].oy * e * .55, n); });
  const DEC = SAVE.decor; if (!cav) { predio('oca', G.oca.x, G.oca.y, 2 + (K.oca || 0) * .5); for (const s of ['torre', 'horta', 'toca']) { const [x, y] = LOTE[s]; if (K[s]) predio(s, x, y, K[s]); else if (G.vitrine && verCamp) lote(x, y, CAMP[s].nome); }
  if (K.cerca) for (const q of ESTACAS) if (ve(q)) add(q.y, () => { X.save(); X.translate(q.x, q.y); const e = .75 + K.cerca * .08; X.scale(e, e); por(X, SPR.estaca); X.restore(); });
  if (DEC.includes('totem')) add(-60, () => por(X, SPR.totem, 92, -60)); if (DEC.includes('rede')) add(95, () => por(X, SPR.rede, -165, 95)); if (DEC.includes('lanterna')) for (const [x, y] of [[-95, -60], [-85, 150], [95, 155], [90, -20]]) { add(y, () => por(X, SPR.lanterna, x, y)); X.globalCompositeOperation = 'lighter'; gl(LUZG, x, y - 55, 60 + Math.sin(G.t * 6 + x) * 4); X.globalCompositeOperation = 'source-over'; }
  for (const l of G.locais) if (ve(l, 110)) add(l.y - 1, () => desLocal(l)); }
  for (const b of G.comp) add(b.y, () => desBicho(b)); if (!cav) add(G.mae.y, () => { const e = .46 + nv * .12, b = Math.sin(G.t * 1.6) * .012; X.save(); X.translate(G.mae.x, G.mae.y + 14); X.scale(e * (1 - b), e * (1 + b)); if (!G.vitrine && Math.abs(p.x) < 60 && p.y < G.mae.y + 14 && p.y > G.mae.y - 150 * e) X.globalAlpha = .42; por(X, SPR.mae); X.restore(); });
  for (const i of G.itens) if (ve(i)) add(i.y, () => desItem(i));
  if (cav) for (const a of [.8, 2.4, 3.9, 5.5]) add(Math.sin(a) * 250, () => chama(X, Math.cos(a) * 250, Math.sin(a) * 250, .7, G.t + a, ['#8a2fc0', '#d86bff', '#ffe0ff']));
  for (const e of G.ini) if (ve(e, 120)) { add(e.y, () => desIni(e)); if (e.seg) e.seg.forEach((q, n) => add(q.y - 1, () => { const k = n ? e.seg[n - 1] : e; X.save(); X.translate(q.x, q.y - 22); X.rotate(Math.atan2(k.y - q.y, k.x - q.x)); por(X, SPR.vagao); X.restore(); })); }
  for (const q of G.zonas) if (q.k === 'fogo') add(q.y, () => chama(X, q.x, q.y, .75 * Math.min(1, (q.d - q.t) * 2, q.t * 6 + .2), G.t + q.x));
  if (p.vida > 0) add(p.y, () => { X.save(); X.translate(p.x, p.y); if (p.inv > 0 && p.dor <= 0) X.globalAlpha = .55 + Math.sin(G.t * 40) * .3; curupira(X, G.t, p.and, p.lado, p.dor > 0); X.restore(); });
  for (const q of G.fuga) if (ve(q)) add(q.y, () => { X.save(); X.globalAlpha = Math.min(1, (1.1 - q.t) * 3); X.translate(q.x, q.y - Math.abs(Math.sin(q.t * 16)) * 9); X.scale(q.e * (q.ux > 0 ? 1 : -1), q.e); X.rotate(.16); por(X, SPR[q.tipo]); X.restore(); });
  // copa na frente de alguém fica transparente
  const oculta = new Set(); for (const e of G.ini) { const i = cel(e.x), j = cel(e.y), t = e.chefe ? 2 : 1; for (let b = 0; b <= t; b++) for (let a = 1 - t; a < t; a++) oculta.add((j + b) * N + i + a); }
  L.sort((a, b) => a.y - b.y); let n = 0; const sp = ARV[G.bioma];
  for (let j = Math.floor(y0 / C); j <= Math.ceil((y1 + 110) / C); j++) {
    const fila = (j + .75) * C; while (n < L.length && L[n].y < fila) L[n++].f();
    for (let i = i0 - 1; i <= i1; i++) {
      const gi = i + MEIO, gj = j + MEIO, a = arv(gi, gj); if (!a) continue; const q = arvPos(gi, gj), s = a.k === 9 ? IPE : sp[a.borda ? hash(gi, gj) * 3 | 0 : a.k];
      const bx = a.sh > 0 ? Math.sin(a.sh * 70) * 5 : 0; if (a.sh > 0) a.sh -= dt; if (a.borda) a.sh = 0;
      const ve1 = !G.vitrine && !a.borda && ((Math.abs(q.x - p.x) < 62 && q.y > p.y - 8 && q.y - p.y < 125) || oculta.has(gj * N + gi)); if (ve1) X.globalAlpha = .24;
      const id = a.borda ? 9 : G.t - a.nasce; if (id < 5) { if (id < 2.5) { const e = Math.min(1, id * 4); X.save(); X.translate(q.x, q.y); X.scale(e, e); por(X, SPR.broto); X.restore(); } else { const e = .3 + (id - 2.5) * .28; X.save(); X.translate(q.x, q.y + 8); X.scale(e, e); por(X, s); X.restore(); } } else por(X, s, q.x + bx, q.y + 8);
      if (a.fogo) { X.globalAlpha = Math.max(.75, X.globalAlpha); chama(X, q.x - 16, q.y - 46, .85, G.t + gi); chama(X, q.x + 15, q.y - 66, 1, G.t * 1.1 + gj); } X.globalAlpha = 1; if (a.flor && !G.vitrine) { X.globalCompositeOperation = 'lighter'; gl(LUZG, q.x, q.y - 70, 78 + Math.sin(G.t * 4 + gi) * 8); X.globalCompositeOperation = 'source-over'; }
    }
  }
  while (n < L.length) L[n++].f();
  // lâminas
  if (p.vida > 0) {
    const r = p.rv || p.raio, al = Math.min(1.1, .35 + p.giro * .12); X.lineCap = 'butt';
    p.lam.forEach((l, i) => {
      const a = p.ang + i * 6.283 / p.lam.length, cx = p.x, cy = p.y - 18;
      for (let q = 0; q < 4; q++) { X.strokeStyle = ELEM[l.el].cor; X.globalAlpha = .3 - q * .065; X.lineWidth = 20 - q * 3.5; X.beginPath(); X.arc(cx, cy, r + 4, a - al * (q + 1) / 4, a - al * q / 4); X.stroke(); } X.globalAlpha = 1;
      X.save(); X.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); X.rotate(a + .5); por(X, lamSpr(l.el, l.t)); X.restore();
    });
    for (let i = 0; i < p.lume; i++) { const a = p.ang * .5 + i * 6.283 / p.lume, x = p.x + Math.cos(a) * 42, y = p.y - 45 + Math.sin(a) * 20; X.drawImage(LUZG, x - 22, y - 22, 44, 44); forma(X, circ(x, y, 5), '#eaff6b', null, 0, 0, 2.5); }
  }
  for (const t of G.tiros) { forma(X, circ(t.x, t.y, 8), t.cor, '#fff', 3, 3, 3); }
  for (const r of G.raios) { for (const [c, w] of [[INK, 8], ['#ffe95c', 4]]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.moveTo(r.a.x, r.a.y); for (let i = 1; i < 4; i++) X.lineTo(r.a.x + (r.b.x - r.a.x) * i / 4 + Math.sin(i * 9 + r.b.x) * 13, r.a.y + (r.b.y - r.a.y) * i / 4 + Math.cos(i * 7 + r.a.y) * 13); X.lineTo(r.b.x, r.b.y); X.stroke(); } }
  for (const q of G.part) { X.globalAlpha = 1 - q.t / q.d; X.fillStyle = q.cor; X.beginPath(); X.arc(q.x, q.y - q.z, q.r, 0, 7); X.fill(); } X.globalAlpha = 1;
  for (const q of G.zonas) if (q.k === 'anel') { const f = q.t / q.d; X.globalAlpha = 1 - f; X.strokeStyle = q.cor; X.lineWidth = 14 * (1 - f) + 2; X.beginPath(); X.arc(q.x, q.y - 10, q.r * (.3 + .7 * Math.sqrt(f)), 0, 7); X.stroke(); } X.globalAlpha = 1;
  if (DEC.includes('bandeira') && !cav) bandeirinhas();
  // névoa e brilho dos segredos
  if (!G.vitrine && !cav) { X.globalAlpha = .8; X.drawImage(NEVOA, -MEIO * C, -MEIO * C, N * C, N * C); X.globalAlpha = 1; X.globalCompositeOperation = 'lighter'; for (const l of G.locais) if (l.modo === 'espera' && ve(l, 90)) gl(l.k === 'altar' ? LUZR : LUZG, l.x, l.y - 30, 105 + Math.sin(G.t * 4) * 14); X.globalCompositeOperation = 'source-over'; }
  // noite
  const nz = Math.max(vw, vh) * ((G.F.escuro || (tem('noite') && !G.vitrine)) && !G.vitrine ? .8 : 1.5); if ((G.F.escuro || tem('noite')) && !G.vitrine) { X.fillStyle = B.noite; const a = nz - 1; X.fillRect(x0 - 40, y0 - 40, vw * 2 + 80, cam.y - a - y0 + 40); X.fillRect(x0 - 40, cam.y + a, vw * 2 + 80, vh + 40); X.fillRect(x0 - 40, y0 - 40, cam.x - a - x0 + 40, vh * 2 + 80); X.fillRect(cam.x + a, y0 - 40, vw + 40, vh * 2 + 80); }
  X.drawImage(NOITE[G.bioma], cam.x - nz, cam.y - nz, nz * 2, nz * 2);
  X.textAlign = 'center'; if (!cav) { rotulo(G.mae, CFG.mae, 'Árvore-mãe', 66); rotulo(G.oca, CFG.oca, 'Oca', 84); for (const l of G.locais) if (ve(l, 90) && l.achado && l.modo === 'espera') { txt(LOCAL[l.k].nome, l.x, l.y + 70, 19, '#ffc928'); txt(l.k === 'caverna' ? (G.chefe ? 'Fechada até vencer o chefe' : G.chaves ? 'Entrar: 40 s de luta' : LOCAL.caverna.acao) : l.k === 'mascate' ? `Vai embora em ${Math.ceil(l.ate)} s` : l.k === 'altar' && !G.vidas ? 'Você não tem corações' : LOCAL[l.k].acao, l.x, l.y + 90, 15, '#fff1d0', 4); } } for (const q of G.txt) { X.globalAlpha = Math.min(1, (0.7 - q.t) * 4); txt(q.s, q.x, q.y - 40 * Math.sqrt(q.t), q.g * (q.t < .08 ? 1.35 : 1), q.cor); } X.globalAlpha = 1;
  if (!G.vitrine && p.vida > 0) { const w = 58, y = p.y + 13; X.fillStyle = INK; X.fillRect(p.x - w / 2 - 3, y - 3, w + 6, 13); X.fillStyle = '#5a2b25'; X.fillRect(p.x - w / 2, y, w, 7); X.fillStyle = p.vida / p.vidaMax < .3 ? '#ff4a33' : '#7be08a'; X.fillRect(p.x - w / 2, y, w * p.vida / p.vidaMax, 7); }
  if (!G.vitrine && !cav) for (const f of G.frentes) { const e = G.ini.find(e => e.fr === f && !e.morto); if (e && !ve(e, -30)) seta(e, '#ff8a2b', x0, x1, y0, y1); }
  if (G.alvo && !cav && 'pga'.includes(G.alvo.k)) { // leva ao objetivo quando não há nenhum na tela
    const L = G.alvo.k === 'p' ? G.sementes ? G.tocos : [] : G.alvo.k === 'g' ? G.fogo : G.locais.filter(l => l.modo !== 'feito' && ['bau', 'preso'].includes(l.k));
    if (L.length && !L.some(o => ve(o, -30))) seta(L.reduce((m, o) => dist(o, p) < dist(m, p) ? o : m), { p: '#7be08a', g: '#ffb02e', a: '#d86bff' }[G.alvo.k], x0, x1, y0, y1);
  }
  const masc = !cav && G.locais.find(l => l.k === 'mascate'); if (masc && !ve(masc, -30) && !masc.comprados.length) seta(masc, '#43c9a5', x0, x1, y0, y1);
  if (!G.vitrine && !cav && G.vidas <= 3 && G.itens.includes(G.cor) && !ve(G.cor, -30)) seta(G.cor, '#ff3b4e', x0, x1, y0, y1);
  if (G.chefe && !ve(G.chefe, -40)) seta(G.chefe, '#f0482b', x0, x1, y0, y1);
  else if (!G.vitrine && !cav && G.sementes >= (CFG.mae[G.mae.nv] ?? 1e9) - G.mae.pago && dist(p, G.mae) > 260) seta(G.mae, '#ffc928', x0, x1, y0, y1);
  if (joy.on) { X.setTransform(DPR, 0, 0, DPR, 0, 0); X.globalAlpha = .4; X.fillStyle = INK; X.beginPath(); X.arc(joy.x, joy.y, 52, 0, 7); X.fill(); X.globalAlpha = .85; X.fillStyle = '#fff1d0'; X.beginPath(); X.arc(joy.x + IN.x * 42, joy.y + IN.y * 42, 23, 0, 7); X.fill(); X.globalAlpha = 1; }
}
function seta(o, cor, x0, x1, y0, y1) { const a = Math.atan2(o.y - cam.y, o.x - cam.x), R = Math.min(x1 - x0, y1 - y0) * .42; X.save(); X.translate(cam.x + Math.cos(a) * R, cam.y + Math.sin(a) * R); X.rotate(a); forma(X, 'M20 0L-10-16L-4 0L-10 16Z', cor, null); X.restore(); }
function base(b, T, nome, r) {
  const y = b.y + (b === G.oca ? 26 : 0), c = T[b.nv]; if (G.vitrine) return;
  X.strokeStyle = '#fff1d0aa'; X.lineWidth = 4; X.setLineDash([14, 10]); X.beginPath(); X.ellipse(b.x, y, r, r * .72, 0, 0, 7); X.stroke(); X.setLineDash([]);
  if (c !== undefined) { X.strokeStyle = '#ffc928'; X.lineWidth = 8; if (b.pago) { X.beginPath(); X.ellipse(b.x, y, r, r * .72, 0, -1.57, -1.57 + 6.283 * b.pago / c); X.stroke(); } }
  }
function rotulo(b, T, nome, y) { if (!G.vitrine) { const c = T[b.nv]; txt(c === undefined ? nome + ' no máximo' : `${nome} ${b.pago}/${c}`, b.x, b.y + y, 18, '#fff1d0'); } }
function desItem(i) {
  if (i.k === 'voa') return por(X, SPR.semente, i.x, i.y); const y = i.y - Math.abs(Math.sin(i.t * 4)) * 5;
  if (i.k === 'coracao') { const e = 1 + Math.max(0, Math.sin(i.t * 6)) * .18; X.save(); X.translate(i.x, y - 8); X.scale(e, e); por(X, SPR.coracao); return X.restore(); }
  if (i.k === 'lam') { X.save(); X.translate(i.x, y - 14); X.rotate(-.9); X.scale(1.15, 1.15); por(X, lamSpr(i.el, i.v)); X.restore(); } else { if (i.k === 'xp' && i.v > 1) { X.save(); X.translate(i.x, y); X.scale(1.5, 1.5); por(X, SPR.xp); X.restore(); } else por(X, SPR[i.k], i.x, y - 4); }
}
function bandeira(x, y, n) { const o = Math.sin(G.t * 4 + x) * 3; forma(X, `M${x} ${y}L${x} ${y - 34}`, '#0000', null, 0, 0, 4); forma(X, `M${x} ${y - 34}C${x + 9} ${y - 38 + o} ${x + 14} ${y - 28 + o} ${x + 24} ${y - 33 + o}L${x + 22} ${y - 18 + o}C${x + 14} ${y - 15 + o} ${x + 8} ${y - 22} ${x} ${y - 18}Z`, n >= 5 ? '#ffc928' : '#f0482b', null, 0, 0, 3); }
function desLocal(l) {
  const f = l.modo === 'feito'; X.save(); X.translate(l.x, l.y); if (f) X.globalAlpha = .45;
  if (l.k === 'bau') { X.scale(.72, .72); por(X, SPR.bau); } else if (l.k === 'preso') { if (!f) { X.save(); X.translate(0, -8); X.scale(.72, .72); por(X, SPR[l.bicho]); X.restore(); } por(X, SPR.jaula); } else por(X, SPR[l.k], 0, l.k === 'mascate' ? -Math.abs(Math.sin(G.t * 3)) * 3 : 0); X.restore();
}
function bandeirinhas() {
  const P = [[-168, -175], [0, -215], [150, -150], [170, 20]]; const cor = ['#f0482b', '#ffc928', '#43c9a5', '#ff7ac0', '#3fb4ff'];
  for (let i = 0; i < 3; i++) { const [a, b] = P[i], [c, d] = P[i + 1], at = t => [a + (c - a) * t, b + (d - b) * t + Math.sin(t * 3.1416) * 34]; X.strokeStyle = INK; X.lineWidth = 2.5; X.beginPath(); for (let t = 0; t <= 1.01; t += .1) X.lineTo(...at(t)); X.stroke(); for (let k = 0; k < 7; k++) { const [x, y] = at((k + .5) / 7), o = Math.sin(G.t * 3 + k + i) * 2; forma(X, `M${x - 7} ${y}L${x + 7} ${y}L${x + 7 + o} ${y + 17}L${x + o} ${y + 11}L${x - 7 + o} ${y + 17}Z`, cor[(k + i * 2) % 5], null, 0, 0, 2.5); } }
}
const mm = document.getElementById('mini'), MC = mm.getContext('2d');
function minimapa() {
  const k = mm.width / N, c = MC, pt = (x, y, r, cor) => { c.fillStyle = INK; c.beginPath(); c.arc((x / C + MEIO) * k, (y / C + MEIO) * k, r + 2.5, 0, 7); c.fill(); c.fillStyle = cor; c.beginPath(); c.arc((x / C + MEIO) * k, (y / C + MEIO) * k, r, 0, 7); c.fill(); };
  c.fillStyle = BIOMA[G.bioma % 3].copa[1]; c.fillRect(0, 0, mm.width, mm.width); const v = G.cav ? G.cav.fora.arv : G.arv; c.fillStyle = BIOMA[G.cav ? G.cav.fora.bioma : G.bioma].chao2; for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) if (!v[j * N + i]) c.fillRect(i * k, j * k, k + .5, k + .5);
  if (!G.cav) { c.fillStyle = '#d8643a'; for (const t of G.tocos) c.fillRect(t.i * k, t.j * k, k, k); }
  c.globalAlpha = .85; c.imageSmoothingEnabled = false; c.drawImage(NEVOA, 0, 0, mm.width, mm.width); c.globalAlpha = 1; pt(0, 0, 5, '#7be08a'); if (!G.cav) { c.fillStyle = '#ffb02e'; for (const f of G.fogo) c.fillRect(f.i * k - 1, f.j * k - 1, k + 2, k + 2); c.fillStyle = '#ff4a33'; for (const e of G.ini) if (e.corta) c.fillRect((e.x / C + MEIO) * k - 2, (e.y / C + MEIO) * k - 2, 4, 4); for (const f of G.frentes) pt(f.ux, f.uy, 5 + Math.sin(G.t * 7) * 2, '#ff8a2b'); }
  c.font = '26px "Lilita One",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = INK;
  for (const l of G.locais) if (l.modo !== 'feito') { if (l.achado) pt(l.x, l.y, 7, { bau: '#c77be0', altar: '#ff3b4e', caverna: '#cfc6dd', preso: '#7be08a', mascate: '#43c9a5' }[l.k]); else { const x = (l.x / C + MEIO) * k, y = (l.y / C + MEIO) * k; c.strokeText('?', x, y); c.fillStyle = '#ffc928'; c.fillText('?', x, y); } }
  if (G.chefe) pt(G.chefe.x, G.chefe.y, 7, '#f0482b'); if (!G.cav) pt(G.p.x, G.p.y, 6, '#fff');
}
function lote(x, y, nome) { X.strokeStyle = '#fff1d099'; X.lineWidth = 3; X.setLineDash([10, 8]); X.beginPath(); X.ellipse(x, y - 8, 48, 30, 0, 0, 7); X.stroke(); X.setLineDash([]); forma(X, `M${x - 9} ${y - 8}L${x + 9} ${y - 8}M${x} ${y - 17}L${x} ${y + 1}`, '#0000', null, 0, 0, 5); }
function gl2() { X.globalCompositeOperation = 'lighter'; X.drawImage(LUZG, -95, -125, 190, 190); X.globalCompositeOperation = 'source-over'; }
function desBicho(b) {
  const q = b.and ? Math.sin(b.t * 16) : Math.sin(b.t * 3) * .3; X.save(); X.translate(b.x, b.y); X.fillStyle = '#0005'; X.beginPath(); X.ellipse(0, 0, 22, 7, 0, 0, 7); X.fill(); X.translate(0, -(b.z || 0));
  if (b.modo === 'rola') { X.translate(0, -20); X.rotate(b.t * 22 * b.lado); por(X, SPR.bola); return X.restore(); }
  if (b.ia) { X.globalAlpha = b.ate < 2 ? .5 : 1; gl2(b); X.scale(b.lado * .62, .62); X.translate(0, -Math.abs(q) * 6); if (b.k === 'mula') chama(X, 52, -106, 1.15, b.t); por(X, SPR[b.k]); return X.restore(); }
  X.scale(b.lado * .82, .82); if (b.k === 'arara') { por(X, SPR.arara); X.translate(-2, -16); X.scale(1, .35 + Math.sin(b.t * 14) * .75); por(X, SPR.asa); return X.restore(); }
  X.translate(0, -Math.abs(q) * 4); X.rotate(q * .07 + (b.modo === 'salta' ? -.3 : 0)); por(X, SPR[b.k]); X.restore();
}
function desIni(e) {
  const s = SPR[e.tipo], f = e.fl > 0, q = Math.sin(e.t * (e.vel / 9)); X.save(); X.translate(e.x, e.y);
  X.fillStyle = '#0005'; X.beginPath(); X.ellipse(0, 0, e.raio * 1.1, e.raio * .35, 0, 0, 7); X.fill();
  if (e.tipo === 'comboio') { X.translate(0, -24); X.scale(1, e.lado); X.rotate(e.ang * e.lado); por(X, s, 0, 0, f); return X.restore(); }
  if (e.z) X.translate(0, -e.z); if (e.elite) X.scale(1.4, 1.4);
  if (e.modo === 'mira' || e.modo === 'berra') X.translate(Math.sin(e.t * 60) * 3, 0);
  if (e.maquina) { X.translate(0, -Math.abs(Math.sin(e.t * 26)) * 1.6); X.scale(e.lado, 1); } else { X.scale(e.lado * (1 + q * .04), 1 - q * .05); X.rotate(e.corte > 0 ? Math.sin(e.t * 22) * .13 : q * .06); }
  por(X, s, 0, 0, f);
  X.restore();
  if (e.slow > 0) { X.fillStyle = '#9fe9ff88'; X.beginPath(); X.ellipse(e.x, e.y, e.raio * 1.2, e.raio * .5, 0, 0, 7); X.fill(); } if (e.burn > 0) chama(X, e.x + e.raio * .4, e.y - e.raio, .38, e.t);
  if (e.elite) { const w = 46; X.fillStyle = INK; X.fillRect(e.x - w / 2 - 2, e.y + 6, w + 4, 9); X.fillStyle = '#ffc928'; X.fillRect(e.x - w / 2, e.y + 8, w * e.vida / e.max, 5); }
}
