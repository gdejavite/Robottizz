'use strict';
// Arte 100% vetorial, desenhada uma vez em sprites. Luz vem de cima, à esquerda.
const INK = '#15110e';
function forma(c, d, cor, sombra, dx = -4, dy = -5, lw = 4) {
  const p = new Path2D(d);
  c.save(); c.fillStyle = sombra || cor; c.fill(p);
  if (sombra) { c.clip(p); c.translate(dx, dy); c.fillStyle = cor; c.fill(p); }
  c.restore();
  if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
}
const circ = (x, y, r, q = r) => `M${x - r} ${y}a${r} ${q} 0 1 0 ${r * 2} 0a${r} ${q} 0 1 0 ${-r * 2} 0Z`;
// sprite: origem (ox,oy) fica no pé da figura
function sprite(w, h, ox, oy, f, flash = true) {
  const k = 2, mk = () => { const a = document.createElement('canvas'); a.width = w * k; a.height = h * k; return a; };
  const a = mk(), c = a.getContext('2d'); c.scale(k, k); c.translate(ox, oy); f(c);
  let b = null;
  if (flash) { b = mk(); const g = b.getContext('2d'); g.drawImage(a, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, w * k, h * k); }
  return { a, b, w, h, ox, oy };
}
const por = (c, s, x = 0, y = 0, flash) => c.drawImage(flash ? s.b : s.a, x - s.ox, y - s.oy, s.w, s.h);
const olho = (c, x, y, r, cor = '#fff', px = 1) => { forma(c, circ(x, y, r), cor, null, 0, 0, 3); c.fillStyle = INK; c.beginPath(); c.arc(x + px, y + 1, r * .48, 0, 7); c.fill(); };

const escuro = (h, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * f).toString(16).padStart(2, '0')).join('');

function arvore(copa, tipo) {
  return sprite(120, 150, 60, 138, c => {
    const s = escuro(copa, .62), l = escuro(copa, 1) ;
    c.fillStyle = '#0005'; c.beginPath(); c.ellipse(6, 0, 34, 10, 0, 0, 7); c.fill();
    if (tipo === 2) { // palmeira
      forma(c, 'M-8 2C-4-30-10-60 0-86L10-84C4-58 12-28 12 2Z', '#8a5f42', '#5e3d2c');
      for (const [a, k] of [[-2.9, 1], [-.25, 1], [-2.3, .95], [-.85, .95], [-1.57, .8]]) {
        c.save(); c.translate(4, -86); c.rotate(a);
        forma(c, `M0-5C20-20 42-18 ${54 * k} 6C40 2 34 8 28 4C22 10 14 6 0 7Z`, l, s, 0, -4); c.restore();
      }
      forma(c, circ(-3, -78, 6), '#e08a2e', '#a85a17'); forma(c, circ(10, -77, 6), '#e08a2e', '#a85a17');
      return;
    }
    forma(c, 'M-13 2C-7-12-8-28-9-44L11-44C10-28 10-12 19 2C10-3 6 3 2 3C-2 3-6-3-13 2Z', '#7d5138', '#54331f');
    if (tipo === 1) { // copa em camadas
      forma(c, 'M-44-34C-50-50-34-60-24-58C-20-70 20-70 26-58C40-60 50-46 42-34C32-26 20-34 14-28C4-22-6-30-14-27C-26-24-36-26-44-34Z', s, escuro(copa, .48));
      forma(c, 'M-36-62C-44-84-22-92-18-96C-12-118 16-118 20-96C34-94 44-78 34-62C22-52 12-62 2-56C-10-52-24-54-36-62Z', l, s, -5, -8);
    } else forma(c, 'M-42-44C-58-62-42-82-34-84C-34-108-8-122 6-114C28-120 40-100 38-86C54-78 52-52 38-44C26-34 14-44 4-36C-10-30-28-34-42-44Z', l, s, -7, -9);
    c.strokeStyle = s; c.lineWidth = 3.5; c.lineCap = 'round';
    for (const [x, y] of [[-20, -80], [2, -98], [14, -72], [-6, -62]]) { c.beginPath(); c.arc(x, y, 7, .5, 2.6); c.stroke(); }
  }, false);
}
function ipe() {
  return sprite(130, 160, 65, 146, c => {
    c.fillStyle = '#0005'; c.beginPath(); c.ellipse(6, 0, 36, 10, 0, 0, 7); c.fill();
    forma(c, 'M-14 2C-6-16-10-34-24-52L-14-58L0-40L14-60L24-54C10-34 10-14 20 2C10-3-4-3-14 2Z', '#8b5a3c', '#5b3623');
    forma(c, 'M-46-50C-62-68-46-90-36-90C-36-116-8-130 8-122C32-128 46-106 42-92C60-84 56-58 42-50C30-38 16-50 4-42C-12-36-32-38-46-50Z', '#ffc928', '#dc8a12', -7, -9);
    c.fillStyle = '#fff3a8'; for (const [x, y] of [[-30, -84], [-12, -106], [10, -100], [26, -84], [-4, -76], [-26, -62], [18, -62]]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
  }, false);
}
const TOCO = sprite(50, 30, 25, 20, c => { forma(c, 'M-16 4C-12-2-12-6-12-10L12-10C12-6 13-2 18 4C8 1-6 1-16 4Z', '#7d5138', '#54331f', 0, -4, 3); forma(c, circ(0, -10, 12, 5), '#d6a36f', null, 0, 0, 3); }, false);

const SPR = {
  seco: sprite(70, 84, 35, 76, c => { // corpo-seco: gente feita de galho
    forma(c, 'M-9-20L-12 0L-4 0L-2-16L3-16L6 0L14 0L9-22Z', '#8c8467', '#5d573f');
    forma(c, 'M-14-44L-28-28L-24-22L-10-34ZM14-44L29-34L26-27L11-35Z', '#9c9474', '#5d573f');
    forma(c, 'M-15-46C-12-50 12-50 15-46L11-16L-11-16Z', '#9c9474', '#6a6349');
    c.strokeStyle = '#5d573f'; c.lineWidth = 3; for (const y of [-38, -31, -24]) { c.beginPath(); c.moveTo(-8, y); c.lineTo(8, y + 1); c.stroke(); }
    forma(c, 'M-10-66L-18-74M8-66L12-76L18-72', '#0000', null, 0, 0, 5);
    forma(c, 'M-17-58C-17-72 17-72 17-58C17-50 12-44 8-44L-8-44C-12-44-17-50-17-58Z', '#b4ab86', '#7c7455');
    olho(c, -7, -57, 5, '#ffd34a'); olho(c, 8, -57, 5, '#ffd34a');
  }),
  papao: sprite(60, 60, 30, 52, c => { // bicho-papão miúdo
    forma(c, 'M-12-4L-14 2L-4 2L-3-4ZM4-4L5 2L15 2L12-4Z', '#4d2a78', null);
    forma(c, 'M-20-34L-22-48L-10-40L-4-46L2-40L12-47L14-38L22-46L20-32C26-16 16 0 0 0C-16 0-26-16-20-34Z', '#8a52c9', '#5a3190');
    olho(c, -7, -26, 6.5, '#fff', 2); olho(c, 9, -26, 6.5, '#fff', 2);
    forma(c, 'M-10-14C-4-8 8-8 13-14L9-5L5-10L1-5L-3-10L-6-6Z', '#fff', null, 0, 0, 2.5);
  }),
  fatuo: sprite(60, 76, 30, 66, c => { // fogo-fátuo
    forma(c, 'M0-60C4-44 22-38 20-18C19-2 8 2 0-4C-8 4-20-2-20-18C-20-32-10-34-10-46C-6-42-4-50 0-60Z', '#4fe0d0', '#1d8fa3', -4, -4);
    forma(c, 'M0-38C4-30 12-26 11-16C10-8-10-8-11-16C-11-24-4-28 0-38Z', '#d9fff4', null, 0, 0, 0);
    olho(c, -6, -18, 4, INK); olho(c, 6, -18, 4, INK);
  }),
  porco: sprite(92, 70, 46, 62, c => { // queixada
    forma(c, 'M-26-12L-26 1L-17 1L-16-10ZM14-12L14 1L23 1L24-12Z', '#4a332b', null);
    forma(c, 'M-36-26C-36-48-12-54 6-48C26-52 40-38 38-22C36-8 16-4-4-6C-24-4-36-10-36-26Z', '#86604d', '#5a3d31');
    forma(c, 'M-28-44L-22-56L-14-48L-6-58L0-49L8-57L12-47Z', '#33231d', null);
    forma(c, 'M22-44L26-56L34-46Z', '#86604d', null);
    forma(c, circ(36, -20, 9, 8), '#d99a86', '#a86a58', -2, -2); c.fillStyle = INK; c.fillRect(33, -22, 3, 4); c.fillRect(38, -22, 3, 4);
    forma(c, 'M24-12C26-4 34-4 36-10', '#0000', null, 0, 0, 6); c.strokeStyle = '#fff6dc'; c.lineWidth = 3; c.stroke(new Path2D('M25-12C27-5 33-5 35-10'));
    olho(c, 20, -32, 5, '#ffdd55', 2);
  }),
  jacare: sprite(110, 80, 55, 70, c => {
    forma(c, 'M-22-10L-26 1L-12 1L-10-8ZM8-8L8 1L22 1L20-10Z', '#33652f', null);
    forma(c, 'M-24-14C-40-14-50-22-50-34C-40-28-34-34-26-38C-16-58 16-58 24-40L24-10C8-2-14-4-24-14Z', '#5fae47', '#387a33');
    forma(c, 'M-34-34L-32-46L-24-42L-18-58L-8-51L2-62L10-50Z', '#e8b93a', null, 0, 0, 3.5);
    forma(c, 'M4-40C18-52 30-44 50-34C54-26 50-18 44-18L10-16C0-20-2-32 4-40Z', '#74c455', '#468d3b');
    forma(c, 'M16-22L20-15L24-22L29-15L33-22L38-15L42-22Z', '#fff', null, 0, 0, 2.5);
    olho(c, 14, -44, 7, '#ffdd55', 2);
  }),
  mapinguari: sprite(190, 200, 95, 184, c => {
    forma(c, 'M-40-30L-46 2L-12 2L-8-26ZM8-26L12 2L46 2L40-30Z', '#6e2f1d', '#4a1d12');
    forma(c, 'M-52-120C-84-110-88-60-76-34L-52-36C-56-64-50-80-40-92ZM52-120C84-110 88-60 76-34L52-36C56-64 50-80 40-92Z', '#a4492b', '#6e2f1d');
    forma(c, 'M-76-36L-82-22L-70-28L-66-18L-60-28L-50-24L-54-38ZM76-36L82-22L70-28L66-18L60-28L50-24L54-38Z', '#fff1d0', null);
    forma(c, 'M-60-116C-50-134-30-130-24-136L24-136C30-130 50-134 60-116C74-70 60-20 0-18C-60-20-74-70-60-116Z', '#b9552f', '#7c361f', -7, -8);
    forma(c, 'M-36-78C-20-90 20-90 36-78C34-42 16-34 0-34C-16-34-34-42-36-78Z', '#3c0d14', null);
    forma(c, 'M-34-78L-26-62L-18-82L-8-62L0-84L8-62L18-82L26-62L34-78C18-90-18-90-34-78ZM-22-42L-14-54L-7-38L0-52L7-38L14-54L22-42C10-32-10-32-22-42Z', '#fff1d0', null, 0, 0, 3);
    forma(c, 'M-34-140L-42-168L-24-162L-14-178L0-164L16-178L24-162L42-168L34-140C30-116-30-116-34-140Z', '#b9552f', '#7c361f');
    olho(c, 0, -142, 15, '#ffe15a', 0);
  }),
  mula: sprite(180, 150, 86, 134, c => { // o fogo do pescoço é animado no desenho.js
    for (const x of [-46, -30, 22, 38]) { forma(c, `M${x}-44L${x - 3}-4L${x + 11}-4L${x + 12}-44Z`, '#4b2c52', '#2d1a35'); forma(c, `M${x - 4}-8L${x - 6} 2L${x + 13} 2L${x + 11}-8Z`, '#e8b93a', null, 0, 0, 3.5); }
    forma(c, 'M-56-74C-78-70-82-46-74-28C-68-42-62-52-52-58Z', '#ff7a2b', '#d23c17');
    forma(c, 'M-58-62C-60-90-20-92 10-84C22-90 30-110 36-118L62-104C60-84 62-50 42-42C10-32-50-34-58-62Z', '#744680', '#4b2c52', -5, -8);
    forma(c, 'M-18-88C-20-64-12-58 2-58C14-58 16-72 14-85C4-88-8-90-18-88Z', '#c8352b', '#8b1f1c');
  }),
  boitata: sprite(110, 100, 46, 50, c => { // cabeça, virada para a direita
    forma(c, 'M-36-22C-10-46 30-34 52-12C58-2 56 8 50 14C24 38-14 40-36 22C-44 8-44-8-36-22Z', '#ff9b2e', '#d8431a', -4, -7);
    forma(c, 'M54 4C40 14 16 14 2 8L10 20L18 13L26 22L33 13L42 20Z', '#fff1d0', null, 0, 0, 3);
    olho(c, 12, -18, 11, '#eaffea', 3); olho(c, 30, -12, 8, '#eaffea', 3);
  }),
  oca: sprite(150, 130, 75, 112, c => {
    c.fillStyle = '#0005'; c.beginPath(); c.ellipse(4, 2, 66, 13, 0, 0, 7); c.fill();
    forma(c, 'M-60 0C-64-50-36-92 0-98C36-92 64-50 60 0C30 8-30 8-60 0Z', '#dcae5c', '#a87632', -8, -8);
    c.strokeStyle = '#8f6229'; c.lineWidth = 3.5; for (const y of [-74, -50, -26]) { const w = y === -74 ? 34 : y === -50 ? 50 : 56; c.beginPath(); c.moveTo(-w, y + 6); c.quadraticCurveTo(0, y + 18, w, y + 6); c.stroke(); }
    forma(c, 'M-18 4C-20-30-10-44 0-46C10-44 20-30 18 4Z', '#2b1a14', null);
    forma(c, 'M-5-98L-10-108M5-98L10-108', '#0000', null, 0, 0, 5);
    c.fillStyle = '#c8352b'; for (let i = -3; i < 4; i++) { c.beginPath(); c.arc(i * 15, -14 + Math.abs(i) * -1, 3.5, 0, 7); if (Math.abs(i) > 1) c.fill(); }
  }, false),
  lenha: sprite(90, 50, 45, 36, c => {
    for (const a of [-.35, .35]) { c.save(); c.translate(0, -5); c.rotate(a); forma(c, 'M-28-6L28-6L28 6L-28 6Z', '#8a5f42', '#5e3d2c', 0, -4); forma(c, circ(a < 0 ? 28 : -28, 0, 5, 6), '#e0b27c', null, 0, 0, 3); c.restore(); }
    for (const [x, y] of [[-34, 2], [-20, 9], [0, 11], [20, 9], [34, 2]]) forma(c, circ(x, y, 7, 5), '#a9a59b', '#6c6a66', -1, -2, 3);
  }, false),
  // itens soltos
  madeira: sprite(40, 30, 20, 20, c => { forma(c, 'M-12-6L10-6L10 6L-12 6Z', '#a06b45', '#6e4630', 0, -4, 3); forma(c, circ(11, 0, 4.5, 6), '#edc08a', null, 0, 0, 3); }, false),
  xp: sprite(28, 32, 14, 20, c => forma(c, 'M0-12C8-6 9 2 0 9C-9 2-8-6 0-12Z', '#5df0c0', '#1f9f85', -2, -3, 3), false),
  moeda: sprite(32, 32, 16, 16, c => { forma(c, circ(0, 0, 10), '#ffd23f', '#d9930d', -2, -2, 3); forma(c, 'M0-5L0 5', '#0000', null, 0, 0, 3); }, false),
  cura: sprite(40, 40, 20, 22, c => { forma(c, 'M-3-8C-4-14 2-17 5-16', '#0000', null, 0, 0, 4); forma(c, circ(-4, 0, 9), '#e2382f', '#9c1d1f', -2, -3, 3); forma(c, circ(6, 2, 8), '#e2382f', '#9c1d1f', -2, -3, 3); }, false),
};

// lâmina apontando para a direita; cabo em x=-22
function desLamina(c, el, t) {
  const E = ELEM[el], k = 1 + Math.min(t - 1, 6) * .07;
  c.save(); c.scale(k, k);
  forma(c, 'M-28-4L-8-4L-8 4L-28 4C-32 4-32-4-28-4Z', '#a0673f', '#6b3f26', 0, -3, 3);
  const d = el === 'aco' ? 'M-8-8L22-9C32-8 34 2 28 9C16 6 4 7-8 6Z'
    : el === 'fogo' ? 'M-8-7C0-14 8-8 14-14C18-8 26-12 34-4C26 0 24 8 16 6C8 12 2 6-8 6Z'
    : el === 'gelo' ? 'M-8-6L6-12L12-7L24-11L36 0L24 8L14 6L6 10L-8 5Z'
    : 'M-8-6L12-12L10-5L30-9L22-1L36 2L8 10L12 4L-8 6Z';
  forma(c, d, E.cor, E.som, 0, -5, 3);
  if (t >= 3) forma(c, circ(-9, 0, 5), t >= 5 ? '#ff5db1' : '#ffc928', null, 0, 0, 3);
  c.restore();
}
const LAM = {}; const lamSpr = (el, t) => LAM[el + t] || (LAM[el + t] = sprite(104, 44, 42, 22, c => desLamina(c, el, t), false));
const LAMURL = {}; const lamUrl = (el, t = 1) => LAMURL[el + t] || (LAMURL[el + t] = (() => {
  const a = document.createElement('canvas'); a.width = a.height = 128; const c = a.getContext('2d'); c.translate(64, 64); c.scale(1.65, 1.65); c.rotate(-.75); desLamina(c, el, t); return a.toDataURL(); })());

// chama animada
function chama(c, x, y, s, t, cores = ['#e8391c', '#ff8a2b', '#ffe15a']) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cores.forEach((cor, i) => {
    const k = 1 - i * .3, w = Math.sin(t * 9 + i * 2) * 5, v = Math.sin(t * 13 + i) * 4;
    const p = new Path2D(`M${-18 * k} 0C${-24 * k} ${-20 * k} ${-8 * k + w} ${-24 * k} ${w} ${(-52 + v) * k}C${8 * k + w} ${-34 * k} ${26 * k} ${-22 * k} ${18 * k} 0C${10 * k} ${8 * k} ${-10 * k} ${8 * k} ${-18 * k} 0Z`);
    c.fillStyle = cor; c.fill(p); if (!i) { c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(p); }
  });
  c.restore();
}
// Curupira: cabelo de fogo e pés virados para trás
function curupira(c, t, and, lado, dor) {
  const p = and ? Math.sin(t * 15) : 0, b = and ? Math.abs(p) * 3 : Math.sin(t * 3) * 1;
  c.save(); c.scale(lado, 1);
  c.fillStyle = '#0006'; c.beginPath(); c.ellipse(0, 0, 20, 6, 0, 0, 7); c.fill();
  for (const s of [-1, 1]) { const y = Math.max(0, p * s) * -5; forma(c, `M${s * 7 - 4} ${-14 + y}L${s * 7 + 4} ${-14 + y}L${s * 7 + 4} ${y}L${s * 7 - 10} ${y}C${s * 7 - 11} ${y - 5} ${s * 7 - 5} ${y - 6} ${s * 7 - 4} ${y - 7}Z`, '#b9703f', null, 0, 0, 3); }
  c.translate(0, -b);
  chama(c, -2, -42, .98, t, dor ? ['#fff', '#fff', '#fff'] : undefined);
  forma(c, 'M-13-28L13-28L12-12L-12-12Z', '#c97e49', '#9a5730', -3, -3, 3.5);
  forma(c, 'M-15-17L15-17L17-7L11-10L7-5L1-10L-5-5L-9-10L-16-7Z', '#4fa84d', '#2f7436', 0, -3, 3);
  forma(c, 'M-13-27L-20-17L-15-14L-9-20ZM13-27L20-17L15-14L9-20Z', '#c97e49', null, 0, 0, 3);
  forma(c, 'M-20-44C-30-50-32-44-29-40C-27-36-22-35-19-37ZM20-44C30-50 32-44 29-40C27-36 22-35 19-37Z', '#c97e49', null, 0, 0, 3);
  forma(c, 'M-21-42C-21-60 21-60 21-42C21-30 12-26 0-26C-12-26-21-30-21-42Z', dor ? '#fff' : '#d98d54', dor ? '#fff' : '#ae6637', -4, -4, 3.5);
  forma(c, 'M-22-46C-20-60-8-62-2-58C4-64 20-60 22-46C16-52 12-50 8-53C2-48-4-53-8-50C-14-52-18-50-22-46Z', '#f0482b', '#b8290f', 0, -3, 3);
  c.fillStyle = INK; for (const x of [-5, 10]) { c.beginPath(); c.ellipse(x, -40, 3.4, 5, 0, 0, 7); c.fill(); }
  c.fillStyle = '#fff'; c.fillRect(-5, -44, 2.5, 2.5); c.fillRect(10, -44, 2.5, 2.5);
  c.strokeStyle = '#c8352b'; c.lineWidth = 2.5; for (const x of [-15, 15]) { c.beginPath(); c.moveTo(x, -38); c.lineTo(x + 3, -33); c.stroke(); }
  c.strokeStyle = INK; c.beginPath(); c.arc(3, -34, 4, .3, 2.7); c.stroke();
  c.restore();
}

// ícones das cartas, melhorias e amuletos (64x64)
const P = (d, f, w = 4) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ICONE = {
  punho: P('M14 50L40 14C52 8 58 18 52 26L26 56Z', '#dfe9ee') + P('M8 46L26 60L18 62L6 54Z', '#a0673f'),
  giro: P('M32 8A24 24 0 1 1 9 26L18 29A15 15 0 1 0 32 17L32 26L16 12L32 0Z', '#43c9a5'),
  alcance: P('M4 32L18 18L18 27L46 27L46 18L60 32L46 46L46 37L18 37L18 46Z', '#ff8a2b'),
  pe: P('M40 6C52 10 50 30 46 42C44 54 30 60 16 58C6 56 8 46 18 44C28 40 26 26 28 14C30 6 34 4 40 6Z', '#d98d54'),
  vida: P('M32 58C4 38 2 14 18 8C26 6 32 14 32 18C32 14 38 6 46 8C62 14 60 38 32 58Z', '#f0482b'),
  folha: P('M8 56C4 24 24 6 58 6C60 40 42 58 14 50Z', '#4fa84d') + P('M10 56L40 24', 'none'),
  apito: P('M6 26L46 10L54 24L16 44Z', '#e8c26a') + P('M6 26L16 44L12 52L2 34Z', '#a87632') + P('M30 22L36 20', 'none', 6),
  dente: P('M14 12C26 4 42 4 52 12C52 34 42 52 26 60C32 44 20 32 14 12Z', '#fff1d0') + P('M14 12C26 18 42 18 52 12', 'none'),
  lume: P('M20 30C4 22 6 8 16 8C26 10 30 20 32 28C34 20 38 10 48 8C58 8 60 22 44 30Z', '#bfeee6') + P('M22 34C22 26 42 26 42 34C44 52 38 60 32 60C26 60 20 52 22 34Z', '#ffe15a'),
  figa: P('M18 28C18 16 26 10 32 12C36 4 46 8 44 16C52 18 52 34 48 42L44 60L22 60L20 44C14 40 16 32 18 28Z', '#7a4a2e') + P('M24 30L44 30M28 18L28 38', 'none'),
  boi: P('M6 32C6 10 58 10 58 32C58 54 6 54 6 32Z', '#8a4a26') + P('M10 32C14 26 50 26 54 32C50 38 14 38 10 32Z', '#15110e', 2),
  pena: P('M12 60C10 30 24 6 54 4C58 30 44 48 18 50Z', '#2f8fe0') + P('M30 24C38 12 46 8 54 4C56 16 52 28 44 36Z', '#ffc928') + P('M12 60L40 22', 'none'),
  fita: P('M22 4L42 4L36 34L50 58L38 60L31 42L22 60L12 56L28 32Z', '#ff5db1') + P('M24 30L42 30L40 40L24 40Z', '#c8307c'),
  cuia: P('M4 28L60 28C60 48 48 58 32 58C16 58 4 48 4 28Z', '#8a5f42') + P('M4 28C10 16 54 16 60 28C50 36 14 36 4 28Z', '#5a2a78'),
  cesto: P('M14 26C14 2 50 2 50 26', 'none', 6) + P('M6 26L58 26L50 58L14 58Z', '#dcae5c') + P('M10 40L54 40M24 27L26 57M40 27L38 57', 'none', 3),
  moeda: P('M6 32A26 26 0 1 1 58 32A26 26 0 1 1 6 32Z', '#ffd23f') + P('M18 36C22 22 40 20 46 30L52 26L50 40C40 44 28 44 18 36Z', '#e0559a', 3),
  madeira: P('M6 22L48 22L48 46L6 46Z', '#a06b45') + P('M40 34A8 12 0 1 1 56 34A8 12 0 1 1 40 34Z', '#edc08a'),
  som: P('M8 24L20 24L36 10L36 54L20 40L8 40Z', INK) + P('M44 22C50 28 50 36 44 42', 'none', 6),
  mudo: P('M8 24L20 24L36 10L36 54L20 40L8 40Z', INK) + P('M44 24L58 40M58 24L44 40', 'none', 6),
};
const ic = n => `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true">${ICONE[n]}</svg>`;
