'use strict';
// Todo o balanceamento do jogo mora aqui: mexa nos números sem tocar no motor.
const CFG = {
  cel: 56, mapa: 38, clareira: 4.3,
  ondas: 5, durOnda: 26, maxInimigos: 75,
  heroi: { vida: 100, vel: 190, raio: 80, giro: 3.1, ima: 75, slots: 6 },
  laminaDano: 10, laminaFator: 1.9, tierMax: 7,
  fogueira: [12, 30, 60, 100], oca: [20, 32, 46, 62, 80, 100],
  furiaDur: 5,
  xp: n => 6 + n * 5,
  // começo leve, fim apertado: a fase pesa mais nas últimas ondas
  escalaVida: (onda, ciclo) => (1 + .25 * (onda - 1) + .13 * (onda - 1) ** 2) * Math.pow(1.55, ciclo * Math.min(1, .2 + .16 * onda)),
  escalaDano: (onda, ciclo) => (1 + .16 * (onda - 1)) * Math.pow(1.15, ciclo),
  laminasIniciais: fase => 2 + Math.min(3, Math.floor((fase - 1) / 2)),
  porOnda: (onda, ciclo) => 15 + 8 * onda + Math.min(30, 4 * ciclo),
};

const ELEM = {
  aco:  { nome: 'Facão',       cor: '#dfe9ee', som: '#8fa6b2', txt: 'Golpe puro: 30% mais dano' },
  fogo: { nome: 'Lâmina de brasa', cor: '#ff8a2b', som: '#d23c17', txt: 'Queima o alvo por 3 s' },
  gelo: { nome: 'Lâmina de orvalho', cor: '#9fe9ff', som: '#3a9fd0', txt: 'Deixa o alvo lento. Com fogo, explode em vapor' },
  raio: { nome: 'Lâmina de raio', cor: '#ffe95c', som: '#d9a400', txt: 'Salta entre inimigos. Alcança o dobro em alvos lentos' },
};

const INIMIGO = {
  seco:   { vida: 22,  vel: 60,  dano: 8,  raio: 17, xp: 1, min: 1 },
  papao:  { vida: 13,  vel: 112, dano: 6,  raio: 14, xp: 1, min: 2 },
  fatuo:  { vida: 26,  vel: 58,  dano: 9,  raio: 15, xp: 2, min: 3, atira: 1 },
  porco:  { vida: 62,  vel: 66,  dano: 14, raio: 22, xp: 3, min: 3, investe: 1 },
  jacare: { vida: 150, vel: 44,  dano: 18, raio: 27, xp: 6, min: 4 },
};
const CHEFE = {
  mapinguari: { nome: 'Mapinguari', vida: 5200, vel: 58, dano: 22, raio: 50 },
  mula:       { nome: 'Mula sem cabeça', vida: 4600, vel: 72, dano: 22, raio: 42 },
  boitata:    { nome: 'Boitatá', vida: 5600, vel: 125, dano: 18, raio: 34 },
};
const BIOMA = [
  { nome: 'Mata fechada',  chefe: 'mapinguari', chao: '#4b4630', chao2: '#575036', copa: ['#1f6b4a', '#175a45', '#2b7d4c'], noite: '#06201f' },
  { nome: 'Serra dos ipês', chefe: 'mula',      chao: '#6b4334', chao2: '#7a4e3c', copa: ['#a8417f', '#8a3377', '#2a6a55'], noite: '#1d0d22' },
  { nome: 'Brejo aceso',   chefe: 'boitata',    chao: '#33474a', chao2: '#3c5356', copa: ['#2f7f86', '#25666f', '#4b8f63'], noite: '#07182a' },
];

// Cartas da partida. max = quantas vezes pode sair.
const CARTA = {
  dano:   { nome: 'Fio de pedra',   txt: '+18% de dano',               ic: 'punho', max: 8, f: p => p.dano *= 1.18 },
  giro:   { nome: 'Redemoinho',     txt: '+14% de velocidade do giro', ic: 'giro',  max: 6, f: p => p.giro *= 1.14 },
  raio:   { nome: 'Braço comprido', txt: '+12% de alcance',            ic: 'alcance', max: 4, f: p => p.raio *= 1.12 },
  vel:    { nome: 'Pé virado',      txt: '+10% de velocidade',         ic: 'pe',    max: 4, f: p => p.vel *= 1.1 },
  vida:   { nome: 'Casca grossa',   txt: '+25 de vida e cura 40',      ic: 'vida',  max: 6, f: p => { p.vidaMax += 25; p.vida = Math.min(p.vidaMax, p.vida + 40); } },
  regen:  { nome: 'Chá de folha',   txt: 'Recupera 1 de vida por segundo', ic: 'folha', max: 3, f: p => p.regen += 1 },
  ima:    { nome: 'Assobio',        txt: '+50% de alcance da coleta',  ic: 'apito', max: 3, f: p => p.ima *= 1.5 },
  crit:   { nome: 'Olho de onça',   txt: '+10% de chance de crítico',  ic: 'dente', max: 4, f: p => p.crit += .1 },
  lume:   { nome: 'Vaga-lume',      txt: 'Um vaga-lume atira por você', ic: 'lume', max: 4, rara: 1, f: p => p.lume++ },
  slot:   { nome: 'Cinto de cipó',  txt: 'Carregue mais uma lâmina',   ic: 'cesto', max: 2, rara: 1, f: p => p.slots++ },
  rebate: { nome: 'Rebatida',       txt: 'Tiros rebatidos causam o triplo', ic: 'figa', max: 1, f: p => p.rebate = 3 },
};

// Melhorias permanentes
const META = {
  forca:    { nome: 'Força',    txt: n => `+${n * 6}% de dano`, ic: 'punho' },
  vida:     { nome: 'Vida',     txt: n => `+${n * 8} de vida`, ic: 'vida' },
  giro:     { nome: 'Giro',     txt: n => `+${n * 3}% de giro`, ic: 'giro' },
  colheita: { nome: 'Colheita', txt: n => `+${n * 8}% de madeira e moedas`, ic: 'cesto' },
};
const custoMeta = n => Math.round(30 * Math.pow(1.32, n));

// v(n) = força do amuleto no nível n
const AMULETO = {
  figa:   { nome: 'Figa de guiné',    base: 15, txt: v => `+${v}% de dano` },
  boi:    { nome: 'Olho-de-boi',      base: 12, txt: v => `-${v}% de dano recebido`, teto: 45 },
  pena:   { nome: 'Pena de arara',    base: 10, txt: v => `+${v}% de velocidade`, teto: 40 },
  dente:  { nome: 'Dente de onça',    base: 8,  txt: v => `+${v}% de crítico`, teto: 50 },
  fita:   { nome: 'Fita dos pedidos', base: 40, txt: v => `Renasce 1 vez com ${v}% da vida`, teto: 100 },
  cuia:   { nome: 'Cuia de açaí',     base: 20, txt: v => `+${v} de vida máxima` },
  apito:  { nome: 'Apito de bambu',   base: 30, txt: v => `Fúria enche ${v}% mais rápido` },
  cesto:  { nome: 'Cesto de palha',   base: 40, txt: v => `+${v}% de madeira` },
  moeda:  { nome: 'Moeda do boto',    base: 25, txt: v => `+${v}% de moedas` },
};
const valorAmu = (id, n) => n ? Math.min(AMULETO[id].teto || 1e9, Math.round(AMULETO[id].base * (1 + .4 * (n - 1)))) : 0;

// Progresso salvo no aparelho
const SAVE_KEY = 'giro-da-mata-v1';
const SAVE = Object.assign({ moedas: 0, fase: 1, recInf: 0, meta: {}, amu: {}, eq: [], mudo: false, viu: false },
  (() => { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch { return {}; } })());
const salvar = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch {} };
const amu = id => SAVE.eq.includes(id) ? valorAmu(id, SAVE.amu[id] || 0) : 0;
