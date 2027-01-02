// Gera capa e ícone com a arte do próprio jogo, em alta resolução. uso: node jogo/marca/gera.cjs
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const cena = () => {
  SAVE.skin = 'padrao';
  const novo = (w, h) => { const a = document.createElement('canvas'); a.width = w; a.height = h; return [a, a.getContext('2d')]; };
  const brilho = (c, x, y, r, cor, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, cor + '00'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
  const bota = (c, s, x, y, k, vira, gira = 0) => { c.save(); c.translate(x, y); c.rotate(gira); c.scale(vira ? -k : k, k); c.imageSmoothingQuality = 'high'; por(c, s); c.restore(); };
  const sombra = (s, cor) => { const [a, c] = novo(s.a.width, s.a.height); c.drawImage(s.a, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .82; c.fillStyle = cor; c.fillRect(0, 0, a.width, a.height); return { ...s, a }; };
  // Curupira de capa: mesma figura do jogo, com cara de quem vai defender a mata
  const FOGO = 'M-23-42C-30-50-33-60-29-71C-26-65-23-62-19-62C-24-72-22-82-14-90C-14-82-11-77-6-75C-8-88-2-98 8-106C7-94 10-86 13-78C17-80 19-85 19-92C26-84 26-74 21-64C25-64 28-67 30-72C34-60 30-50 23-42Z';
  const cabeca = (c, alto = 1) => {
    for (const [k, cor] of [[1, '#e8391c'], [.76, '#ff8a2b'], [.5, '#ffe15a']]) { c.save(); c.translate(0, -44); c.scale(k, k * alto); c.translate(0, 44); const p = new Path2D(FOGO); c.fillStyle = cor; if (k === 1) { c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(p); } c.fill(p); c.restore(); }
    forma(c, 'M-20-44C-30-50-32-44-29-40C-27-36-22-35-19-37ZM20-44C30-50 32-44 29-40C27-36 22-35 19-37Z', '#c97e49', '#9a5730', -1, -2, 2.6);
    forma(c, 'M-21-42C-21-60 21-60 21-42C21-30 12-25 0-25C-12-25-21-30-21-42Z', '#d98d54', '#ae6637', -3, -3, 2.8);
    for (const x of [-7, 9]) { forma(c, circ(x, -40, 5.2, 6), '#fff', null, 0, 0, 2); c.fillStyle = INK; c.beginPath(); c.ellipse(x + 1, -39.4, 3, 4, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 2, -41, 1.1, 0, 7); c.fill(); }
    c.fillStyle = '#d98d54'; c.beginPath(); c.moveTo(-14, -48); c.lineTo(0, -48); c.lineTo(-1, -42.5); c.lineTo(-13, -45.6); c.fill(); c.beginPath(); c.moveTo(16, -48); c.lineTo(2, -48); c.lineTo(3, -42.5); c.lineTo(15, -45.6); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-13, -46); c.lineTo(-2, -42.6); c.moveTo(15, -46); c.lineTo(4, -42.6); c.stroke();
    c.strokeStyle = '#c8352b'; c.lineWidth = 2.2; for (const x of [-16.5, -12.5, 15, 18.5]) { c.beginPath(); c.moveTo(x, -35.5); c.lineTo(x + 1.6, -31.5); c.stroke(); }
    forma(c, 'M-6-32.5C-1-31 6-31.5 10-34C10-28 5-26.6 1-27C-3-27.4-5.5-29.5-6-32.5Z', '#fff', null, 0, 0, 2);
    forma(c, 'M-22-46C-20-60-8-62-2-58C4-64 20-60 22-46C16-52 12-50 8-53C2-48-4-53-8-50C-14-52-18-50-22-46Z', '#f0482b', '#b8290f', 0, -3, 2.6);
  };
  const heroi = (c, x, y, k, tomba = 0) => {
    c.save(); c.translate(x, y); c.scale(k, k); c.rotate(tomba);
    forma(c, 'M-10-14L-3-14L-5-3L-9 2L-19 0C-20-5-14-6-11-7Z', '#b9703f', '#8a4d28', -1, -1, 2.6); forma(c, 'M4-14L11-14L15-6L12 0L1 1C0-4 4-5 7-7Z', '#b9703f', '#8a4d28', -1, -1, 2.6);
    forma(c, 'M-11-27L-25-34L-29-29L-26-26L-12-19Z', '#c97e49', '#9a5730', -1, -2, 2.6); forma(c, 'M11-27L25-37L30-33L27-29L12-19Z', '#c97e49', '#9a5730', -1, -2, 2.6);
    forma(c, 'M-13-28L13-28L12-12L-12-12Z', '#c97e49', '#9a5730', -3, -3, 2.8);
    forma(c, 'M-15-17L15-17L18-7L11-10L7-4L1-10L-5-4L-9-10L-17-7Z', '#4fa84d', '#2f7436', 0, -3, 2.6);
    cabeca(c); c.restore();
  };
  // anel de lâminas em perspectiva; parte = -1 atrás, 1 na frente
  const anel = (c, x, y, rx, ry, k, n, fase, parte) => {
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const a = fase + i * 6.283 / n, sy = Math.sin(a); if ((sy >= 0 ? 1 : -1) !== parte) continue;
      for (let j = 14; j > 0; j--) { const b = a - j * .035 - .1; c.globalAlpha = .045 * (15 - j); c.strokeStyle = '#eaff9a'; c.lineWidth = k * (15 - j) * .85; c.beginPath(); c.ellipse(x, y, rx, ry, 0, b - .03, b + .03); c.stroke(); } c.globalAlpha = 1;
      c.save(); c.translate(x + Math.cos(a) * rx, y + sy * ry); c.rotate(Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx)); c.scale(k * (1 + sy * .18), k * (1 + sy * .18)); desLamina(c, 'aco', 1); c.restore(); }
    c.restore();
  };
  const titulo = (c, x, y, t, linha) => {
    if (linha) { c.save(); c.textAlign = 'left'; c.lineJoin = 'round'; const P = [['Giro', t, 1], ['da', t * .5, 0], ['Mata', t, 1]], esp = t * .16; let w = -esp; for (const q of P) { c.font = `400 ${q[1]}px "Lilita One"`; q[3] = c.measureText(q[0]).width; w += q[3] + esp; }
      c.translate(x, y); c.rotate(-.025); for (const passo of [0, 1]) { let px = -w / 2; for (const [tx, fs, am, lw] of P) { c.font = `400 ${fs}px "Lilita One"`; if (!passo) { c.strokeStyle = INK; c.lineWidth = t * .25; c.strokeText(tx, px, t * .07); c.strokeText(tx, px, 0); } else { c.fillStyle = '#c97a0c'; if (am) c.fillText(tx, px, t * .045); const g = c.createLinearGradient(0, -t * .7, 0, 0); g.addColorStop(0, '#ffe98a'); g.addColorStop(.55, '#ffc928'); g.addColorStop(1, '#ff9f1c'); c.fillStyle = am ? g : '#fff1d0'; c.fillText(tx, px, 0); } px += lw + esp; } } c.restore(); return; }
    const al = 'center';
    c.textAlign = al; c.lineJoin = 'round'; c.textBaseline = 'alphabetic';
    for (const [tx, px, py, f] of [['Giro', 0, 0, 1], ['da', al === 'left' ? 0 : 0, 0, 0], ['Mata', 0, .86, 1.12]]) { if (!f) continue;
      const fs = t * f; c.font = `400 ${fs}px "Lilita One"`; c.save(); c.translate(x + px * t, y + py * t); c.rotate(-.035);
      c.strokeStyle = c.fillStyle = INK; c.lineWidth = t * .25; c.strokeText(tx, 0, t * .07); c.strokeText(tx, 0, 0);
      c.fillStyle = '#c97a0c'; c.fillText(tx, 0, t * .045); const g = c.createLinearGradient(0, -fs * .7, 0, 0); g.addColorStop(0, '#ffe98a'); g.addColorStop(.55, '#ffc928'); g.addColorStop(1, '#ff9f1c'); c.fillStyle = g; c.fillText(tx, 0, 0);
      if (tx === 'Giro') { const w = c.measureText(tx).width, e = al === 'center' ? w / 2 : w; c.font = `400 ${t * .46}px "Lilita One"`; c.textAlign = 'left'; c.lineWidth = t * .17; c.strokeText('da', e + t * .1, 0); c.fillStyle = '#fff1d0'; c.fillText('da', e + t * .1, 0); c.textAlign = al; }
      c.restore(); }
  };
  const mato = (c, W, H, chao, u, rnd) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#071f26'); g.addColorStop(.6, '#0f4a45'); g.addColorStop(1, '#0a2624'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  };
  const faixa = (c, W, y, k, passo, cor, sem) => { const L = [...ARV[0], ...ARV[2]]; for (let i = -1, x = -passo; x < W + passo * 1.5; i++, x += passo) { const h = hash(i + 9, sem), s = L[(h * L.length) | 0]; bota(c, cor ? sombra(s, cor) : s, x + h * passo * .5, y + (h - .5) * k * 14, k * (.9 + h * .3), i % 2); } };
  window.capa = (W, H, L) => {
    const [a, c] = novo(W, H), u = L.u; mato(c, W, H);
    brilho(c, L.maq[0], L.maq[1] - 90 * u, 420 * u, '#ff7a2b', .75); brilho(c, L.her[0], L.her[1] - 40 * u, 300 * u, '#5df0c0', .28);
    faixa(c, W, L.chao - 62 * u, u * 1.25, 74 * u, '#0d3b3c', 3); faixa(c, W, L.chao - 22 * u, u * 1.35, 92 * u, '#12504a', 7);
    brilho(c, L.maq[0], L.maq[1] - 60 * u, 300 * u, '#ff8a2b', .5);
    c.fillStyle = '#1d3a2b'; c.beginPath(); c.moveTo(0, L.chao - 8 * u); c.quadraticCurveTo(W / 2, L.chao - 30 * u, W, L.chao - 8 * u); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    for (const [x, y, k] of L.fogo) { brilho(c, x, y - 20 * k, 90 * k, '#ff8a2b', .6); chama(c, x, y, k, x); }
    for (const [n, x, y, k, v] of L.atras || []) bota(c, SPR[n], x, y, k, v);
    bota(c, SPR[L.maq[3] || 'escavadeira'], L.maq[0], L.maq[1], L.maq[2], true);
    for (const [n, x, y, k, v] of L.gente) bota(c, SPR[n], x, y, k, v);
    const [hx, hy, hk] = L.her, r = 51; brilho(c, hx, hy - 28 * hk, 75 * hk, '#eaff9a', .35);
    anel(c, hx, hy - 20 * hk, r * hk, r * .42 * hk, hk * .62, 6, .35, -1); heroi(c, hx, hy, hk, -.05); anel(c, hx, hy - 20 * hk, r * hk, r * .42 * hk, hk * .62, 6, .35, 1);
    for (const [n, x, y, k, v] of L.bichos) bota(c, SPR[n], x, y, k, v);
    for (const [b, i, x, y, k, v] of L.frente) bota(c, i === 9 ? IPE : ARV[b][i], x, y, k, v);
    for (let i = 0; i < 46; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H, q = (1 + hash(i, 3) * 2.2) * u; c.fillStyle = x > W * .55 ? '#ffb45a' : '#d9ff8a'; c.globalAlpha = .35 + hash(i, 4) * .5; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } c.globalAlpha = 1;
    if (L.tit) titulo(c, ...L.tit); return a.toDataURL();
  };
  // ícone: rosto grande, anel de folhas e nada de texto. folga = margem para máscaras redondas do Android
  window.icone = (T, folga = 1, parte = 3) => {
    const [a, c] = novo(T, T), m = T / 2; c.translate(m, m); const u = T / 100;
    if (parte & 1) { const g = c.createRadialGradient(0, 4 * u, 0, 0, 0, 72 * u); g.addColorStop(0, '#2fa58a'); g.addColorStop(.55, '#146057'); g.addColorStop(1, '#082c30'); c.fillStyle = g; c.fillRect(-m, -m, T, T);
      for (let i = 0; i < 12; i++) { c.fillStyle = '#ffffff0d'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, T, i * .5236, i * .5236 + .26); c.fill(); } }
    if (parte & 2) { c.scale(folga, folga); const k = 1.27 * u, ax = 0, ay = 12 * u; anel(c, ax, ay, 37 * u, 31 * u, .58 * u, 6, .26, -1);
      c.save(); c.translate(0, 69 * u); c.scale(k, k); c.rotate(-.04); cabeca(c, .72); c.restore(); anel(c, ax, ay, 37 * u, 31 * u, .58 * u, 6, .26, 1); }
    return a.toDataURL();
  };
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log(e.stack));
  await p.route('**/js/arte.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(__dirname, '../js/arte.js'), 'utf8').replace('const k = 2, mk', 'const k = 7, mk') }));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.evaluate(() => document.fonts.load('400 40px "Lilita One"')); await p.evaluate(cena);
  const salva = async (n, f, ...a) => fs.writeFileSync(path.join(__dirname, n), Buffer.from((await p.evaluate(([f, a]) => window[f](...a), [f, a])).split(',')[1], 'base64'));
  const larga = (W, H, mais = {}) => { const u = H / 340; return { u, chao: H * .8, her: [W * .475, H * .89, u * 2.45], maq: [W * .82, H * .86, u * 1.2], fogo: [[W * .645, H * .8, u * .9], [W * .97, H * .88, u * 1.1]], gente: [['motosserra', W * .735, H * .96, u * 1.05, true], ['lenhador', W * .915, H * .97, u * 1.05, true]], bichos: [['onca', W * .17, H * .93, u * 1.35]], frente: [[0, 0, W * .02, H * 1.12, u * 1.35]], tit: [W * .2, H * .29, H * .19], ...mais }; };
  await salva('capa-1920x1080.png', 'capa', 1920, 1080, larga(1920, 1080));
  await salva('capa-google-play-1024x500.png', 'capa', 1024, 500, larga(1024, 500));
  await salva('capa-link-1200x630.png', 'capa', 1200, 630, larga(1200, 630));
  await salva('capa-itch-630x500.png', 'capa', 630, 500, larga(630, 500, { u: 1.25, her: [205, 455, 3.1], maq: [480, 430, 1.35], fogo: [[350, 405, 1], [610, 410, 1.2]], gente: [['motosserra', 455, 488, 1.35, true]], bichos: [], frente: [], tit: [315, 92, 96, true] }));
  await salva('capa-vertical-800x1200.png', 'capa', 800, 1200, { u: 2.6, chao: 880, her: [330, 1085, 5.2], maq: [580, 800, 2.5], fogo: [[90, 850, 2], [760, 850, 2.2]], gente: [['motosserra', 715, 1010, 2.3, true]], bichos: [], frente: [], tit: [385, 180, 185] });
  await salva('icone-1024.png', 'icone', 1024); await salva('icone-512.png', 'icone', 512); await salva('icone-192.png', 'icone', 192);
  await salva('icone-android-fundo-432.png', 'icone', 432, 1, 1); await salva('icone-android-frente-432.png', 'icone', 432, .68, 2);
  await b.close();
})();
