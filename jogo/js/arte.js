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
    if (tipo > 2) { // rochas da caverna
      forma(c, ['M-34 2C-40-30-26-62-8-70C12-74 30-44 34 2C16 10-18 10-34 2Z', 'M-36 2C-34-24-28-34-18-36L-12-92L2-58L12-104L20-40C32-34 36-18 36 2C16 10-18 10-36 2Z', 'M-38 2C-42-26-28-46-10-44C4-58 34-40 38 2C18 10-20 10-38 2Z'][tipo - 3], l, s, -6, -7);
      c.strokeStyle = s; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-10, -30); c.lineTo(-2, -18); c.lineTo(-8, -6); c.stroke(); return;
    }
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

// invasor: boneco cabeçudo virado para a direita; chapeu e maos desenham o resto
const gente = (pele, roupa, sombra, chapeu, maos) => sprite(104, 100, 42, 90, c => {
  forma(c, 'M-12-17L-13 0L-2 0L0-13L4-13L5 0L16 0L13-17Z', '#3f4a63', '#2a3247', -2, -2);
  forma(c, 'M-15-35C-12-40 13-40 16-35L15-12L-14-12Z', roupa, sombra, -4, -4);
  forma(c, circ(2, -50, 17, 16), pele, escuro(pele, .72), -3, -3);
  c.fillStyle = INK; for (const x of [5, 15]) { c.beginPath(); c.ellipse(x, -49, 2.8, 4, 0, 0, 7); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -57); c.lineTo(8, -54); c.moveTo(19, -57); c.lineTo(13, -54); c.moveTo(6, -40); c.lineTo(14, -41); c.stroke();
  chapeu(c); maos(c, (x, y) => forma(c, circ(x, y, 5), pele, null, 0, 0, 3));
});
const capacete = (cor, som) => c => forma(c, 'M-17-54C-18-77 21-77 22-56L30-53L-17-52Z', cor, som, -3, -3);
const tronco = (c, x, y, w) => { forma(c, `M${x} ${y - 7}L${x + w} ${y - 7}L${x + w} ${y + 7}L${x} ${y + 7}Z`, '#a06b45', '#6e4630', 0, -4, 3); forma(c, circ(x + w, y, 5, 7), '#edc08a', null, 0, 0, 3); };
const roda = (c, x, y, r) => { forma(c, circ(x, y, r), '#33302e', '#1d1b1a', -2, -2); forma(c, circ(x, y, r * .42), '#cfc6b4', null, 0, 0, 2.5); };
const farol = (c, x, y, r) => { forma(c, circ(x, y, r), '#fff3a8', null, 0, 0, 3); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x - r - 2, y - r - 2); c.lineTo(x + r, y - r * .35); c.stroke(); };
const SPR = {
  lenhador: gente('#e0a47e', '#d8402b', '#96261a', c => { forma(c, 'M-10-44C-4-34 14-34 19-45C18-26 2-24-4-30C-8-34-10-38-10-44Z', '#6b3f26', null, 0, 0, 3); capacete('#ffb02e', '#c97a10')(c); }, (c, m) => {
    forma(c, 'M12-20L32-62L38-59L18-18Z', '#a0673f', null, 0, 0, 3); forma(c, 'M28-64L36-72C48-72 54-62 52-52L40-50L34-54Z', '#dfe9ee', '#8fa6b2', -2, -3, 3.5); m(18, -24); }),
  cacador: gente('#c98a63', '#8b8a4a', '#5e5d2f', c => { forma(c, 'M-26-56C-14-64 22-64 36-55C26-49-14-49-26-56ZM-13-58C-13-82 20-82 20-58Z', '#b39a5c', '#7a6637', -3, -3); forma(c, 'M-13-60L20-60L20-65L-13-65Z', '#5e3d2c', null, 0, 0, 2); }, (c, m) => {
    forma(c, 'M10-16L36-46L40-43L14-12Z', '#a0673f', null, 0, 0, 3); forma(c, 'M34-46C24-66 48-82 56-62C60-48 46-38 34-46Z', '#fff1d099', null, 0, 0, 4); c.strokeStyle = '#15110e88'; c.lineWidth = 1.8; c.beginPath(); for (const k of [0, 8, 16]) { c.moveTo(34 + k, -66); c.lineTo(38 + k, -46); c.moveTo(33, -62 + k * .8); c.lineTo(55, -64 + k * .8); } c.stroke(); m(17, -20); }),
  motosserra: gente('#f0bd95', '#ff8a2b', '#c2560f', c => { capacete('#3fb4ff', '#1d6fb8')(c); forma(c, circ(-10, -50, 7, 8), '#c8352b', '#8b1f1c', -2, -2, 3.5); forma(c, 'M-15-28L16-28L16-22L-15-22Z', '#fff3a8', null, 0, 0, 2); }, (c, m) => {
    forma(c, 'M26-28L56-26C60-24 60-18 56-16L26-15Z', '#dfe9ee', '#8fa6b2', 0, -4, 3); c.strokeStyle = INK; c.lineWidth = 2.5; for (let x = 32; x < 56; x += 6) { c.beginPath(); c.moveTo(x, -29); c.lineTo(x + 2, -25); c.moveTo(x, -13); c.lineTo(x + 2, -17); c.stroke(); } forma(c, 'M4-34L24-34L30-12L6-12Z', '#e8391c', '#9c1d0f', -2, -3, 3.5); m(14, -33); }),
  incendiario: gente('#d99a72', '#4a4458', '#2d2938', c => { forma(c, 'M-18-44C-24-78 26-78 22-56C10-62-6-60-8-40Z', '#5d5670', '#3a3448', -3, -3); forma(c, 'M-4-46L20-46C20-36 12-32 6-32C0-34-4-38-4-46Z', '#c8352b', null, 0, 0, 3); }, (c, m) => {
    forma(c, 'M16-16L30-50L36-48L22-13Z', '#a0673f', null, 0, 0, 3); chama(c, 34, -48, .62, .7); m(21, -24); }),
  picape: sprite(120, 84, 60, 74, c => {
    tronco(c, -52, -38, 44); tronco(c, -48, -50, 38); forma(c, 'M-56-32L-8-32L2-54C10-58 24-58 30-54L38-36L52-32L54-12L-56-12Z', '#4f9bd6', '#2c6699', -4, -5); forma(c, 'M6-50L24-50L30-36L2-36Z', '#d9f7ff', null, 0, 0, 3);
    forma(c, 'M44-18L60-18L60-8L44-8Z', '#cfc6b4', null, 0, 0, 3.5); farol(c, 48, -26, 5); roda(c, -36, -10, 11); roda(c, 32, -10, 11); }),
  trator: sprite(130, 104, 62, 92, c => {
    forma(c, 'M-50-22C-52 4 30 4 30-18L30-26L-50-26Z', '#4a4640', '#2b2825', 0, -5); for (const x of [-36, -12, 12]) forma(c, circ(x, -12, 7), '#cfc6b4', null, 0, 0, 3);
    forma(c, 'M-48-24L-48-46L-2-46L4-40L30-40L32-24Z', '#ffc928', '#d08a10', -4, -6); forma(c, 'M-42-46L-40-80L0-80L2-46Z', '#ffc928', '#d08a10', -4, -5); forma(c, 'M-33-50L-32-72L-7-72L-5-50Z', '#d9f7ff', null, 0, 0, 3);
    forma(c, 'M12-40L12-60L19-60L19-40Z', '#4a4640', null, 0, 0, 3.5); farol(c, 23, -33, 5.5); forma(c, 'M36-16L30-22L46-26L46-14Z', '#4a4640', null); forma(c, 'M44-50C56-36 56-14 48 0L62 2C70-16 68-40 56-52Z', '#cfc6b4', '#847d70', -4, -2); }),
  escavadeira: sprite(230, 210, 96, 192, c => {
    forma(c, 'M-76-44C-94-30-92 2-70 4L56 4C76 2 78-30 62-44Z', '#4a4640', '#2b2825', 0, -8); for (const x of [-60, -30, 0, 30, 52]) forma(c, circ(x, -18, 11), '#cfc6b4', '#847d70', -2, -2, 3.5);
    forma(c, 'M36-96L70-168L92-160L62-84Z', '#ffc928', '#d08a10', -4, -4); forma(c, 'M72-172L94-164L112-92L96-88Z', '#ffc928', '#d08a10', -4, -4); forma(c, circ(82, -164, 10), '#4a4640', null);
    forma(c, 'M84-96L122-96C130-76 124-56 104-48L96-38L90-52L80-44L78-60L68-58C66-76 72-90 84-96Z', '#cfc6b4', '#847d70', -5, -6);
    forma(c, 'M-82-46L-82-96C-80-106-60-110-46-108L42-108L54-46Z', '#ffc928', '#d08a10', -6, -8); forma(c, 'M-34-106L-30-166L28-166L38-106Z', '#ffc928', '#d08a10', -5, -6); forma(c, 'M-22-112L-19-154L20-154L27-112Z', '#d9f7ff', '#7fc4dc', 5, -5);
    forma(c, 'M-60-106L-60-140L-48-140L-48-106Z', '#4a4640', null); farol(c, 8, -84, 11); farol(c, 36, -84, 11); forma(c, 'M-4-66L48-66L46-52L40-60L34-52L28-60L22-52L16-60L10-52L4-60L0-52Z', '#15110e', null, 0, 0, 3); c.fillStyle = INK; for (let x = -76; x < -14; x += 18) { c.beginPath(); c.moveTo(x, -50); c.lineTo(x + 9, -50); c.lineTo(x + 17, -62); c.lineTo(x + 8, -62); c.fill(); } }),
  jamanta: sprite(220, 150, 112, 134, c => {
    for (const [x, y, w] of [[-98, -44, 104], [-94, -60, 98], [-98, -76, 104], [-84, -92, 82]]) tronco(c, x, y, w); forma(c, 'M-104-36L60-36L60-22L-104-22Z', '#4a4640', null); for (const x of [-96, -46, 4]) forma(c, `M${x}-36L${x}-100L${x + 6}-100L${x + 6}-36Z`, '#4a4640', null, 0, 0, 3);
    forma(c, 'M22-22L22-108C30-116 62-116 70-108L76-74L96-68L98-22Z', '#d8402b', '#96261a', -5, -7); forma(c, 'M34-102L62-102L68-76L34-76Z', '#d9f7ff', '#7fc4dc', 4, -5); forma(c, 'M10-36L10-124L18-124L18-36Z', '#cfc6b4', '#847d70', -3, 0);
    forma(c, 'M70-46L102-46L102-36L70-36Z', '#cfc6b4', null, 0, 0, 3); forma(c, 'M74-30L106-30L106-14L74-14Z', '#cfc6b4', '#847d70', 0, -5); farol(c, 86, -56, 8); for (const x of [-86, -58, -2, 62]) roda(c, x, -14, 15); }),
  comboio: sprite(120, 100, 52, 50, c => { // locomotiva vista de cima/lado, gira para onde vai
    forma(c, 'M-48-26L-4-26L-4-22L34-22C44-20 46 20 34 22L-4 22L-4 26L-48 26Z', '#c8352b', '#8b1f1c', -4, -7); forma(c, 'M-42-18L-12-18L-12 18L-42 18Z', '#4a4640', '#2b2825', -3, -4); forma(c, circ(14, 0, 11), '#4a4640', '#2b2825', -2, -3); forma(c, circ(14, 0, 5), '#ff8a2b', null, 0, 0, 2);
    forma(c, 'M36-26L62 0L36 26L40 0Z', '#cfc6b4', '#847d70', -3, -4); forma(c, circ(32, -12, 6), '#fff3a8', null, 0, 0, 3); forma(c, circ(32, 12, 6), '#fff3a8', null, 0, 0, 3); }),
  vagao: sprite(56, 56, 28, 28, c => { forma(c, 'M-20-20L20-20L20 20L-20 20Z', '#4a4640', null); for (const y of [-12, 0, 12]) tronco(c, -18, y, 32); }, false),
  mae: sprite(150, 190, 75, 176, c => { // Árvore-mãe
    c.fillStyle = '#0005'; c.beginPath(); c.ellipse(6, 0, 52, 13, 0, 0, 7); c.fill();
    forma(c, 'M-40 5C-22-8-22-40-26-70L28-70C24-40 24-8 44 5C26 2 18 8 8 5C0 10-10 10-16 5C-24 8-32 4-40 5Z', '#9a6744', '#63402a', -6, -4);
    forma(c, 'M-58-66C-78-84-66-112-54-116C-60-146-22-166 2-160C34-168 62-142 56-118C76-106 74-78 56-66C40-52 24-64 6-56C-16-48-40-52-58-66Z', '#4fb35a', '#2a7a45', -8, -11);
    c.strokeStyle = '#2a7a45'; c.lineWidth = 4; c.lineCap = 'round'; for (const [x, y] of [[-34, -112], [0, -134], [30, -112], [-10, -92], [22, -84]]) { c.beginPath(); c.arc(x, y, 9, .5, 2.6); c.stroke(); }
    for (const [x, y, k] of [[-44, -92, '#ffc928'], [-20, -140, '#ff7ac0'], [26, -138, '#ffc928'], [48, -90, '#ff7ac0'], [6, -106, '#fff1d0']]) { for (let i = 0; i < 5; i++) { const a = i * 1.257; forma(c, circ(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.6), k, null, 0, 0, 2); } c.fillStyle = '#d9930d'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 3.5; for (const x of [-11, 13]) { c.beginPath(); c.arc(x, -40, 5.5, .3, 2.85); c.stroke(); } c.beginPath(); c.arc(1, -30, 7, .5, 2.65); c.stroke(); c.fillStyle = '#ff7a5c88'; for (const x of [-18, 20]) { c.beginPath(); c.arc(x, -30, 4, 0, 7); c.fill(); } }, false),
  broto: sprite(40, 44, 20, 36, c => { forma(c, 'M-14 2C-10-5 10-5 14 2C8 6-8 6-14 2Z', '#6e4630', null, 0, 0, 3); forma(c, 'M-2 0L-1-18L2-18L2 0Z', '#4fa84d', null, 0, 0, 2.5); forma(c, 'M0-16C-4-28-16-26-16-22C-14-14-6-12 0-16ZM1-17C4-32 16-30 17-25C14-16 6-13 1-17Z', '#7be08a', '#3f9a50', -2, -3, 3); }, false),
  semente: sprite(34, 38, 17, 26, c => { forma(c, 'M0 8C-12 6-12-8 0-12C12-8 12 6 0 8Z', '#c98a4b', '#8a5a2b', -3, -3, 3); forma(c, 'M0-11C-2-20 8-24 13-20C12-12 6-9 0-11Z', '#7be08a', null, 0, 0, 2.5); }, false),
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
  // lugares secretos e enfeites
  jaula: sprite(120, 120, 60, 104, c => { c.fillStyle = '#0005'; c.beginPath(); c.ellipse(4, 2, 50, 11, 0, 0, 7); c.fill(); forma(c, 'M-46-84C-40-98 40-98 46-84L46-74L-46-74Z', '#a87450', '#6e4630', 0, -5); forma(c, 'M-48-8L48-8L48 4L-48 4Z', '#a87450', '#6e4630', 0, -4); for (const x of [-42, -21, 0, 21, 42]) forma(c, `M${x - 3}-76L${x + 3}-76L${x + 3}-6L${x - 3}-6Z`, '#c98e62', null, 0, 0, 3); }, false),
  altar: sprite(130, 140, 65, 122, c => { c.fillStyle = '#0005'; c.beginPath(); c.ellipse(4, 2, 56, 12, 0, 0, 7); c.fill(); forma(c, 'M-50 2L-44-16L44-16L50 2Z', '#a9a59b', '#6c6a66', -3, -4); forma(c, 'M-34-16L-28-50L28-50L34-16Z', '#bdb9ae', '#7b7872', -5, 0); forma(c, 'M-42-50L42-50L42-62L-42-62Z', '#a9a59b', '#6c6a66', 0, -4); forma(c, 'M0-22C-16-32-12-46-4-44C-1-43 0-41 0-39C0-41 1-43 4-44C12-46 16-32 0-22Z', '#ff3b4e', null, 0, 0, 3); forma(c, 'M-26-62C-22-74 22-74 26-62Z', '#5d2c70', null); for (const x of [-34, 34]) { forma(c, `M${x - 5}-62L${x - 5}-80L${x + 5}-80L${x + 5}-62Z`, '#fff1d0', null, 0, 0, 3); chama(c, x, -81, .34, x); } chama(c, 0, -70, .8, 1, ['#8a2fc0', '#d86bff', '#ffe0ff']); }, false),
  caverna: sprite(170, 140, 85, 120, c => { c.fillStyle = '#0005'; c.beginPath(); c.ellipse(4, 2, 78, 14, 0, 0, 7); c.fill(); forma(c, 'M-76 2C-84-40-62-58-50-60C-44-96-4-112 16-98C44-104 66-76 64-58C82-44 82-20 76 2C40 12-40 12-76 2Z', '#7b7186', '#4c4558', -8, -9); forma(c, 'M-36 6C-42-40-22-66 2-66C28-66 42-38 36 6Z', '#15101c', null); forma(c, 'M-22-58L-15-36L-8-62ZM6-64L12-42L20-58Z', '#7b7186', null, 0, 0, 3); c.fillStyle = '#ffe15a'; for (const [x, y] of [[-10, -24], [8, -24]]) { c.beginPath(); c.ellipse(x, y, 4, 5.5, 0, 0, 7); c.fill(); } }, false),
  mascate: sprite(120, 130, 60, 116, c => { c.fillStyle = '#0005'; c.beginPath(); c.ellipse(4, 2, 46, 11, 0, 0, 7); c.fill(); forma(c, 'M-44-12C-52-60-34-84-10-80C4-76 6-40 2-10Z', '#b9825b', '#7a4f36', -4, -5); forma(c, 'M-40-84L-10-86L-8-72L-42-70Z', '#c8352b', '#8b1f1c', 0, -4); forma(c, 'M-34-50L-10-52L-10-34L-34-32Z', '#dcae5c', null, 0, 0, 3); forma(c, 'M-6-14L-6 0L6 0L6-14ZM12-14L12 0L24 0L24-14Z', '#3a2b4a', null); forma(c, 'M-10-46C-10-54 28-54 28-46L26-12L-8-12Z', '#2f7f86', '#1d5960', -4, -4); forma(c, 'M-12-62C-12-82 30-82 30-62C30-48 20-44 9-44C-2-44-12-48-12-62Z', '#b9703f', '#8b4f2a', -3, -4); forma(c, 'M-30-72C-12-80 30-80 48-72C36-66-18-66-30-72ZM-10-76C-10-100 28-100 28-76Z', '#e8c26a', '#b58a34', -3, -3); c.fillStyle = INK; for (const x of [6, 20]) { c.beginPath(); c.ellipse(x, -60, 3, 4.4, 0, 0, 7); c.fill(); } forma(c, 'M2-52C8-58 18-58 24-52C18-48 8-48 2-52Z', INK, null, 0, 0, 1); }, false),
  totem: sprite(80, 150, 40, 136, c => { c.fillStyle = '#0005'; c.beginPath(); c.ellipse(3, 0, 26, 8, 0, 0, 7); c.fill(); forma(c, 'M-20 2L-20-112L20-112L20 2Z', '#a87450', '#6e4630', -7, 0); forma(c, 'M-24-112C-26-130-10-132 0-124C10-132 26-130 24-112C22-88-22-88-24-112Z', '#f6bd4e', '#c98a28', -3, -4); olho(c, -9, -110, 5); olho(c, 9, -110, 5); forma(c, 'M-20-70L20-70L20-60L-20-60Z', '#c8352b', null, 0, 0, 3); forma(c, 'M-20-34L0-50L20-34L20-24L0-40L-20-24Z', '#43c9a5', null, 0, 0, 3); forma(c, 'M-20-78L-38-90L-36-74L-20-66ZM20-78L38-90L36-74L20-66Z', '#2f8fe0', null, 0, 0, 3); }, false),
  rede: sprite(150, 90, 75, 78, c => { for (const x of [-60, 60]) forma(c, `M${x - 5} 2L${x - 4}-66L${x + 4}-66L${x + 5} 2Z`, '#8a5f42', '#5e3d2c', -3, 0, 3.5); forma(c, 'M-58-58C-30-8 30-8 58-58C40-34-40-34-58-58Z', '#ff7ac0', '#c8307c', 0, -5); c.strokeStyle = '#fff1d0'; c.lineWidth = 3; for (const x of [-24, 0, 24]) { c.beginPath(); c.moveTo(x, -38); c.lineTo(x * .9, -25); c.stroke(); } }, false),
  lanterna: sprite(50, 100, 25, 88, c => { forma(c, 'M-4 2L-3-74L3-74L4 2Z', '#8a5f42', null, 0, 0, 3.5); forma(c, 'M-12-52C-14-72 14-72 12-52C12-40-12-40-12-52Z', '#ffe15a', '#ff8a2b', -3, -4); forma(c, 'M-9-66L9-66L6-74L-6-74Z', '#c8352b', null, 0, 0, 3); }, false),
  chave: sprite(44, 44, 22, 30, c => { forma(c, 'M-2-6L14 10L10 14L6 10L3 13L-1 9L2 6L-6-2Z', '#ffd23f', '#d9930d', -2, -2, 3); forma(c, circ(-8, -10, 8), '#ffd23f', '#d9930d', -2, -2, 3); forma(c, circ(-9, -11, 3), INK, null, 0, 0, 1); }, false),
  // itens soltos
  xp: sprite(28, 32, 14, 20, c => forma(c, 'M0-12C8-6 9 2 0 9C-9 2-8-6 0-12Z', '#5df0c0', '#1f9f85', -2, -3, 3), false),
  moeda: sprite(32, 32, 16, 16, c => { forma(c, circ(0, 0, 10), '#ffd23f', '#d9930d', -2, -2, 3); forma(c, 'M0-5L0 5', '#0000', null, 0, 0, 3); }, false),
  cura: sprite(40, 40, 20, 22, c => { forma(c, 'M-3-8C-4-14 2-17 5-16', '#0000', null, 0, 0, 4); forma(c, circ(-4, 0, 9), '#e2382f', '#9c1d1f', -2, -3, 3); forma(c, circ(6, 2, 8), '#e2382f', '#9c1d1f', -2, -3, 3); }, false),
};

Object.assign(SPR, {
  // companheiros, virados para a direita
  lobo: sprite(96, 92, 46, 80, c => {
    forma(c, 'M-30-34C-46-34-48-20-44-12C-36-14-28-20-24-26Z', '#fff1d0', '#c9a878');
    for (const x of [-22, -12, 10, 19]) forma(c, `M${x}-26L${x - 1} 0L${x + 7} 0L${x + 8}-26Z`, '#2c1d1a', null, 0, 0, 3);
    forma(c, 'M-30-38C-28-48 14-50 24-44L26-24C10-18-20-18-28-24Z', '#d9642c', '#a3431c', -3, -5);
    forma(c, 'M4-54L2-76L16-66L22-66L32-78L34-54Z', '#a3431c', null);
    forma(c, 'M2-50C2-68 32-70 36-56L46-46C44-38 34-36 24-34C10-32 2-38 2-50Z', '#e5733a', '#b04d22', -3, -4);
    forma(c, 'M22-36C26-44 38-46 46-46C44-38 34-34 22-36Z', '#fff1d0', null, 0, 0, 2.5); c.fillStyle = INK; c.beginPath(); c.arc(45, -47, 3.6, 0, 7); c.fill();
    c.beginPath(); c.ellipse(24, -52, 3, 4.2, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(24, -55, 2, 2);
  }, false),
  arara: sprite(90, 80, 42, 56, c => {
    forma(c, 'M-14-8L-40 10L-34 14L-28 12L-24 18L-6 2Z', '#2f8fe0', '#1d62a8');
    forma(c, 'M-18-14C-16-34 14-40 22-26C26-10 10 8-8 6C-16 4-20-4-18-14Z', '#e8391c', '#aa2312', -3, -4);
    forma(c, 'M6-32C6-48 34-50 36-32C34-20 10-18 6-32Z', '#e8391c', '#aa2312', -2, -3);
    forma(c, 'M18-38C24-42 34-38 33-30C28-26 18-28 18-38Z', '#fff1d0', null, 0, 0, 2.5);
    forma(c, 'M32-38C44-38 46-26 38-20C38-26 34-28 31-28Z', '#33302e', null, 0, 0, 3); c.fillStyle = INK; c.beginPath(); c.arc(25, -34, 3, 0, 7); c.fill();
  }, false),
  asa: sprite(60, 60, 44, 34, c => { forma(c, 'M4 4C-4-22-24-30-40-28C-36-20-40-16-34-12C-34-4-26-2-24 4C-14 12 0 12 4 4Z', '#ffc928', '#2f8fe0', 8, -7); }, false),
  tatu: sprite(90, 64, 44, 54, c => {
    forma(c, 'M-28-12C-40-10-44-2-42 0C-34 0-26-2-22-6Z', '#c99a78', null, 0, 0, 3);
    for (const x of [-18, 10]) forma(c, `M${x}-10L${x - 2} 1L${x + 9} 1L${x + 9}-10Z`, '#a87458', null, 0, 0, 3);
    forma(c, 'M16-26C22-36 40-26 43-12C38-4 22-4 14-10Z', '#d9a988', '#ad7a5c', -2, -3); forma(c, 'M18-28L16-42L26-32Z', '#d9a988', null, 0, 0, 3);
    forma(c, 'M-32-10C-36-52 24-54 24-10C10-4-20-4-32-10Z', '#b98560', '#85573c', -4, -6);
    c.strokeStyle = INK; c.lineWidth = 2.5; for (const x of [-14, -3, 8]) { c.beginPath(); c.moveTo(x, -42); c.quadraticCurveTo(x + 7, -24, x, -8); c.stroke(); }
    c.fillStyle = INK; c.beginPath(); c.arc(30, -18, 3, 0, 7); c.arc(43, -12, 3, 0, 7); c.fill();
  }, false),
  bola: sprite(60, 60, 30, 30, c => { forma(c, circ(0, 0, 22), '#b98560', '#85573c', -4, -5); c.strokeStyle = INK; c.lineWidth = 2.5; for (const x of [-10, 0, 10]) { c.beginPath(); c.moveTo(x, -20); c.quadraticCurveTo(x + 8, 0, x, 20); c.stroke(); } forma(c, 'M6 8C14 4 20 8 18 14C12 18 6 14 6 8Z', '#d9a988', null, 0, 0, 2.5); }, false),
  onca: sprite(116, 92, 54, 80, c => {
    forma(c, 'M-34-36C-54-38-54-58-46-62C-42-54-38-50-28-46Z', '#f0b040', '#b97a20');
    for (const x of [-28, -16, 14, 25]) forma(c, `M${x}-24L${x - 1} 0L${x + 10} 0L${x + 10}-24Z`, '#e0a034', null, 0, 0, 3);
    forma(c, 'M-36-36C-34-52 18-54 30-46L32-22C12-14-24-14-34-22Z', '#f6bd4e', '#c98a28', -3, -6);
    forma(c, circ(12, -66, 7), '#c98a28', null); forma(c, circ(40, -66, 7), '#c98a28', null);
    forma(c, 'M6-50C6-70 46-70 46-50C48-34 38-28 26-28C14-28 4-34 6-50Z', '#f6bd4e', '#c98a28', -3, -4);
    forma(c, circ(30, -38, 10, 7), '#fff1d0', null, 0, 0, 2.5); forma(c, 'M26-42L34-42L30-37Z', INK, null, 0, 0, 1);
    c.fillStyle = INK; for (const x of [18, 36]) { c.beginPath(); c.ellipse(x, -51, 3.2, 4.4, 0, 0, 7); c.fill(); }
    c.strokeStyle = '#4a2a12'; c.lineWidth = 3; for (const [x, y] of [[-24, -38], [-12, -44], [-14, -30], [-2, -36], [-28, -27], [12, -62 + 22]]) { c.beginPath(); c.arc(x, y, 3.6, .4, 5.4); c.stroke(); } for (const x of [22, 27, 32]) { c.beginPath(); c.moveTo(x, -64); c.lineTo(x, -60); c.stroke(); }
  }, false),
  // acampamento
  torre: sprite(110, 170, 55, 156, c => {
    c.fillStyle = '#0005'; c.beginPath(); c.ellipse(4, 0, 42, 11, 0, 0, 7); c.fill();
    forma(c, 'M-34 2L-22-86L-14-86L-24 2ZM34 2L22-86L14-86L24 2Z', '#8a5f42', '#5e3d2c', -2, 0); forma(c, 'M-30-26L26-60L28-54L-28-20Z', '#a87450', null, 0, 0, 3); forma(c, 'M30-26L-26-60L-28-54L28-20Z', '#a87450', null, 0, 0, 3);
    forma(c, 'M-36-92L36-92L36-82L-36-82Z', '#a87450', '#6e4630', 0, -4); forma(c, 'M-34-110L34-110L34-92L-34-92Z', '#8a5f42', '#5e3d2c', 0, -5); for (const x of [-20, 0, 20]) forma(c, `M${x}-110L${x}-92`, '#0000', null, 0, 0, 3);
    forma(c, 'M-28-132L-28-110M28-132L28-110', '#0000', null, 0, 0, 6); forma(c, 'M-46-126C-30-136-14-150 0-154C14-150 30-136 46-126C30-120-30-120-46-126Z', '#dcae5c', '#a87632', -4, -5);
  }, false),
  horta: sprite(130, 90, 65, 66, c => {
    forma(c, 'M-56-20C-30-30 30-30 56-20L58 6C30 16-30 16-58 6Z', '#5e3d2c', '#402819', -2, -4);
    for (const [x, y] of [[-38, -12], [-12, -16], [14, -16], [40, -12], [-26, 2], [2, 2], [30, 2]]) { forma(c, `M${x} ${y}C${x - 14} ${y - 6} ${x - 12} ${y - 20} ${x - 4} ${y - 18}C${x} ${y - 28} ${x + 10} ${y - 22} ${x + 8} ${y - 14}C${x + 14} ${y - 8} ${x + 8} ${y} ${x} ${y}Z`, '#5fae47', '#387a33', -2, -3, 3); forma(c, circ(x + 2, y - 8, 4.5), '#e2382f', null, 0, 0, 2.5); }
  }, false),
  toca: sprite(130, 100, 65, 84, c => {
    c.fillStyle = '#0005'; c.beginPath(); c.ellipse(4, 2, 58, 12, 0, 0, 7); c.fill();
    forma(c, 'M-56 2C-60-26-44-40-34-42C-28-66 10-74 20-58C42-62 60-34 56 2C30 10-30 10-56 2Z', '#a9a59b', '#6c6a66', -6, -7); forma(c, 'M-24 5C-26-22-12-34 2-34C18-34 28-20 26 5Z', '#1d1512', null);
    forma(c, 'M-40-44C-30-56-16-54-12-62C-4-56 6-62 14-58C6-48-4-52-10-44C-20-38-30-44-40-44Z', '#4fa84d', null, 0, 0, 3);
    c.fillStyle = '#fff1d0'; for (const [x, y] of [[38, -16], [-42, -14]]) { c.beginPath(); c.ellipse(x, y, 5, 4, 0, 0, 7); c.fill(); for (const d of [-5, 0, 5]) { c.beginPath(); c.arc(x + d, y - 7, 2, 0, 7); c.fill(); } }
  }, false),
  estaca: sprite(44, 60, 22, 50, c => { forma(c, 'M-15 2L-15-26L-9-38L-3-26L-3 2Z', '#a87450', '#6e4630', -3, 0, 3); forma(c, 'M3 2L3-30L9-43L15-30L15 2Z', '#b9825b', '#7a4f36', -3, 0, 3); forma(c, 'M-18-16L18-19L18-13L-18-10Z', '#dcae5c', null, 0, 0, 2.5); }, false),
  coracao: sprite(64, 64, 32, 40, c => { forma(c, 'M0 18C-34-4-28-30-10-26C-4-25 0-20 0-16C0-20 4-25 10-26C28-30 34-4 0 18Z', '#ff3b4e', '#b3152c', -4, -5); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-12, -15, 4, 6, .6, 0, 7); c.fill(); }, false),
  bau: sprite(150, 130, 75, 112, c => {
    forma(c, 'M-54-46L54-46L50 2L-50 2Z', '#8a4a9e', '#5d2c70', -5, -6); forma(c, 'M-56-46C-56-84-34-92 0-92C34-92 56-84 56-46Z', '#a65cbc', '#713a86', -6, -8);
    for (const x of [-44, 30]) forma(c, `M${x}-88L${x + 14}-90L${x + 14} 2L${x} 2Z`, '#ffc928', '#d9930d', -3, 0); forma(c, 'M-60-52L60-52L60-38L-60-38Z', '#ffc928', '#d9930d', 0, -4); forma(c, 'M-12-58L12-58L12-28C4-22-4-22-12-28Z', '#ffe98a', '#d9930d', -3, -3); c.fillStyle = INK; c.beginPath(); c.arc(0, -44, 4, 0, 7); c.fill(); c.fillRect(-1.5, -44, 3, 10);
  }, false),
});
SPR.fogueira = SPR.mae; // chave antiga do acampamento
// miniatura quadrada de qualquer sprite, para os menus
const MINI = {}; const mini = n => MINI[n] || (MINI[n] = (() => { const s = SPR[n], k = 2 * 60 / Math.max(s.w, s.h), a = document.createElement('canvas'); a.width = a.height = 128; a.getContext('2d').drawImage(s.a, 64 - s.w * k / 2, 64 - s.h * k / 2, s.w * k, s.h * k); return a.toDataURL(); })());
const mi = n => `<img class="ic" alt="" src="${mini(n)}">`;

// lâmina apontando para a direita; cabo em x=-22
function desLamina(c, el, t) {
  const E = ELEM[el], k = 1 + Math.min(t - 1, 6) * .07;
  c.save(); c.scale(k, k);
  forma(c, 'M-28-4L-8-4L-8 4L-28 4C-32 4-32-4-28-4Z', '#a0673f', '#6b3f26', 0, -3, 3);
  const d = el === 'aco' ? 'M-9 0C-2-13 20-15 36-1C20 12-2 12-9 0Z'
    : el === 'fogo' ? 'M-8-7C0-14 8-8 14-14C18-8 26-12 34-4C26 0 24 8 16 6C8 12 2 6-8 6Z'
    : el === 'gelo' ? 'M-8-6L6-12L12-7L24-11L36 0L24 8L14 6L6 10L-8 5Z'
    : 'M-8-6L12-12L10-5L30-9L22-1L36 2L8 10L12 4L-8 6Z';
  forma(c, d, E.cor, E.som, 0, -5, 3);
  if (el === 'aco') { c.strokeStyle = '#4f8a2c'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-5, 0); c.lineTo(28, -1); c.moveTo(5, 0); c.lineTo(11, -6); c.moveTo(14, 0); c.lineTo(20, -5); c.stroke(); }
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
  const K = SKIN[SAVE.skin] || SKIN.padrao; c.save(); c.scale(lado, 1);
  c.fillStyle = '#0006'; c.beginPath(); c.ellipse(0, 0, 20, 6, 0, 0, 7); c.fill();
  for (const s of [-1, 1]) { const y = Math.max(0, p * s) * -5; forma(c, `M${s * 7 - 4} ${-14 + y}L${s * 7 + 4} ${-14 + y}L${s * 7 + 4} ${y}L${s * 7 - 10} ${y}C${s * 7 - 11} ${y - 5} ${s * 7 - 5} ${y - 6} ${s * 7 - 4} ${y - 7}Z`, '#b9703f', null, 0, 0, 3); }
  c.translate(0, -b);
  chama(c, -2, -42, .98, t, dor ? ['#fff', '#fff', '#fff'] : K.cab);
  forma(c, 'M-13-28L13-28L12-12L-12-12Z', '#c97e49', '#9a5730', -3, -3, 3.5);
  forma(c, 'M-15-17L15-17L17-7L11-10L7-5L1-10L-5-5L-9-10L-16-7Z', K.saia[0], K.saia[1], 0, -3, 3);
  forma(c, 'M-13-27L-20-17L-15-14L-9-20ZM13-27L20-17L15-14L9-20Z', '#c97e49', null, 0, 0, 3);
  forma(c, 'M-20-44C-30-50-32-44-29-40C-27-36-22-35-19-37ZM20-44C30-50 32-44 29-40C27-36 22-35 19-37Z', '#c97e49', null, 0, 0, 3);
  forma(c, 'M-21-42C-21-60 21-60 21-42C21-30 12-26 0-26C-12-26-21-30-21-42Z', dor ? '#fff' : '#d98d54', dor ? '#fff' : '#ae6637', -4, -4, 3.5);
  forma(c, 'M-22-46C-20-60-8-62-2-58C4-64 20-60 22-46C16-52 12-50 8-53C2-48-4-53-8-50C-14-52-18-50-22-46Z', K.fr[0], K.fr[1], 0, -3, 3);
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
semente: P('M30 58C8 54 8 28 30 20C52 28 52 54 30 58Z', '#c98a4b') + P('M30 22C26 6 44 0 56 6C54 20 42 26 30 22Z', '#7be08a'),
  pata: P('M32 30C44 30 52 42 48 52C44 60 36 54 32 54C28 54 20 60 16 52C12 42 20 30 32 30Z', '#d9642c') + [[10, 28], [23, 14], [41, 14], [54, 28]].map(([x, y]) => P(`M${x - 6} ${y}a6 8 0 1 0 12 0a6 8 0 1 0-12 0Z`, '#d9642c', 3.5)).join(''),
  muda: P('M12 42L52 42L46 62L18 62Z', '#c86a3a') + P('M32 42L32 24', 'none') + P('M32 28C28 8 8 10 6 16C8 30 22 34 32 28Z', '#7be08a') + P('M32 24C36 4 54 2 59 9C56 24 42 30 32 24Z', '#4fb35a'),
  fruta: P('M4 32L60 32L52 60L12 60Z', '#b9825b') + P('M8 30A11 11 0 1 1 30 30ZM34 30A11 11 0 1 1 56 30Z', '#e2382f') + P('M20 26A12 12 0 1 1 44 26A12 12 0 1 1 20 26Z', '#ff8a2b') + P('M32 14C34 4 44 2 48 6C46 14 40 16 32 14Z', '#4fa84d'),
  chave: P('M26 30L54 52L48 60L42 55L37 61L30 55L35 49L20 37Z', '#ffd23f') + P('M4 20A16 16 0 1 1 36 20A16 16 0 1 1 4 20Z', '#ffd23f') + P('M14 20A6 6 0 1 1 26 20A6 6 0 1 1 14 20Z', INK, 1),
  coracao: P('M32 58C4 38 2 14 18 8C26 6 32 14 32 18C32 14 38 6 46 8C62 14 60 38 32 58Z', '#ff3b4e'),
  foice: P('M10 60L30 26L38 30L18 62Z', '#a0673f') + P('M26 30C22 4 50 0 60 22C50 14 42 18 40 34Z', '#dfe9ee'),
  bume: P('M8 54C2 20 24 2 58 8C62 14 60 20 54 22C32 18 22 30 22 54C18 60 12 60 8 54Z', '#ff8a2b') + P('M10 42L22 42M44 8L44 20', 'none'),
  machado: P('M14 60L34 16L42 20L22 62Z', '#a0673f') + P('M30 8C44 0 58 8 62 24C54 22 48 26 44 34L26 26Z', '#ffe95c'),
  espelho: P('M28 42L36 42L38 62L26 62Z', '#ffd23f') + P('M10 24C10 0 54 0 54 24C54 48 10 48 10 24Z', '#ffd23f') + P('M17 24C17 8 47 8 47 24C47 40 17 40 17 24Z', '#9fe9ff') + P('M24 24L32 15', 'none'),
  loja: P('M8 26L56 26L52 60L12 60Z', '#fff1d0') + P('M4 28L10 6L54 6L60 28C56 36 46 36 42 28C38 36 26 36 22 28C18 36 8 36 4 28Z', '#f0482b'),
  livro: P('M8 10C18 4 28 6 32 12C36 6 46 4 56 10L56 54C46 50 36 50 32 56C28 50 18 50 8 54Z', '#43c9a5') + P('M32 12L32 56', 'none'),
  estrela: P('M32 4L41 23L61 26L46 40L50 60L32 50L14 60L18 40L3 26L23 23Z', '#ffc928'),
  cadeado: P('M18 30L18 18C18 2 46 2 46 18L46 30', 'none', 7) + P('M10 28L54 28L54 60L10 60Z', '#a9a59b'),
  som: P('M8 24L20 24L36 10L36 54L20 40L8 40Z', INK) + P('M44 22C50 28 50 36 44 42', 'none', 6),
  mudo: P('M8 24L20 24L36 10L36 54L20 40L8 40Z', INK) + P('M44 24L58 40M58 24L44 40', 'none', 6),
};
const ic = n => `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true">${ICONE[n]}</svg>`;
