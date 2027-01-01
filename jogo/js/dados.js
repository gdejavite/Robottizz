'use strict';
// Todo o balanceamento do jogo mora aqui: mexa nos números sem tocar no motor.
const CFG = {
  cel: 56, mapa: 44, clareira: 4.3,
  ondas: 6, durOnda: 22, // 6 ondas + chefe = 7
  vidas: 5, vidasMax: 6, renasceCom: .6, maxInimigos: 75,
  heroi: { vida: 100, vel: 190, raio: 80, giro: 3.1, ima: 75, slots: 6 },
  laminaDano: 10, laminaFator: 1.9, tierMax: 7,
  mae: [12, 30, 60, 100], // sementes para a Árvore-mãe crescer
  mata: fase => 120 + 12 * Math.min(fase - 1, 6), // tocos sem replantar que derrubam a mata (vida da mata = 0)
  corte: fase => .24 + .014 * Math.min(fase, 10), soltos: fase => 5 + Math.min(fase, 10) * .3, // ritmo do corte e cortadores fora das frentes
  arvoreVida: 100, fogo: { dano: 11, pula: 1.7, chance: .15, max: 10 },
  oca: [20, 32, 46, 62, 80, 100],
  furiaDur: 5,
  xp: n => 6 + n * 5,
  // começo leve, fim apertado: a fase pesa mais nas últimas ondas
  escalaVida: (onda, ciclo) => (1 + .3 * (onda - 1) + .2 * (onda - 1) ** 2) * Math.pow(1.5, ciclo * Math.min(1, .2 + .16 * onda)),
  escalaDano: (onda, ciclo) => (1.3 + .24 * (onda - 1)) * Math.pow(1.17, ciclo),
  laminasIniciais: fase => 2 + Math.min(3, Math.floor((fase - 1) / 2)),
  porOnda: (onda, ciclo) => 15 + 8 * onda + Math.min(30, 4 * ciclo),
  // Fases do mapa: curtas e leves no começo. w = tempo na fase em blocos de durOnda (1 a 4), lv = número da fase
  campanha: {
    porOnda: (w, lv) => 11 + 3 * w + Math.min(40, .8 * lv),
    max: lv => Math.min(60, 14 + lv),
    vida: (w, lv) => (.55 + .25 * w) * (1 + .06 * (lv - 1) + .0035 * (lv - 1) ** 2),
    dano: (w, lv) => (.5 + .1 * w) * (1 + .085 * (lv - 1)),
    chefe: lv => .14 * (1 + .1 * (lv - 5) + .008 * (lv - 5) ** 2),
    ajuda: .12, ajudaMax: 4, // cada derrota na mesma fase deixa os invasores 12% mais fracos, até 48%
  },
};

const ELEM = {
  aco:  { nome: 'Folha afiada', cor: '#d6f7a0', som: '#6fae3f', txt: 'Golpe puro: 30% mais dano' },
  fogo: { nome: 'Chama do Boitatá', cor: '#ff8a2b', som: '#d23c17', txt: 'Queima o alvo por 3 s' },
  gelo: { nome: 'Lâmina de orvalho', cor: '#9fe9ff', som: '#3a9fd0', txt: 'Deixa o alvo lento. Com fogo, explode em vapor' },
  raio: { nome: 'Lâmina de raio', cor: '#ffe95c', som: '#d9a400', txt: 'Salta entre inimigos. Alcança o dobro em alvos lentos' },
};

// de = primeira fase do mapa em que aparece; corta = dano por segundo nas árvores; passa = derruba o que estiver no caminho; gente foge, máquina quebra
const INIMIGO = {
  lenhador:    { vida: 22,  vel: 62,  dano: 8,  raio: 17, xp: 1, min: 1, de: 1, corta: 15 },
  cacador:     { vida: 20,  vel: 72,  dano: 7,  raio: 16, xp: 1, min: 1, de: 1 },
  motosserra:  { vida: 15,  vel: 104, dano: 6,  raio: 15, xp: 1, min: 2, de: 3, corta: 30 },
  incendiario: { vida: 26,  vel: 60,  dano: 9,  raio: 16, xp: 2, min: 3, de: 11, atira: 1 },
  picape:      { vida: 46,  vel: 62,  dano: 11, raio: 24, xp: 3, min: 3, de: 6, investe: 1, maquina: 1 },
  trator:      { vida: 110, vel: 42,  dano: 14, raio: 28, xp: 6, min: 4, de: 26, passa: 1, maquina: 1 },
};
const CHEFE = {
  escavadeira: { nome: 'Escavadeira gigante', vida: 8200, vel: 58, dano: 22, raio: 50, maquina: 1 },
  jamanta:     { nome: 'Jamanta de toras', vida: 7200, vel: 72, dano: 22, raio: 44, maquina: 1 },
  comboio:     { nome: 'Comboio madeireiro', vida: 8400, vel: 125, dano: 18, raio: 34, maquina: 1 },
};
// Guardiões: aparecem uma vez, quando a mata está quase caindo. ia = companheiro que eles imitam
const GUARDIAO = {
  mapinguari: { nome: 'Mapinguari', ia: 'onca' },
  mula:       { nome: 'Mula sem cabeça', ia: 'tatu' },
  boitata:    { nome: 'Boitatá', ia: 'arara' },
};
const BIOMA = [
 { chao: '#4b4630', chao2: '#575036', copa: ['#1f6b4a', '#175a45', '#2b7d4c'], noite: '#06201f' },
 { chao: '#6b4334', chao2: '#7a4e3c', copa: ['#a8417f', '#8a3377', '#2a6a55'], noite: '#1d0d22' },
 { chao: '#33474a', chao2: '#3c5356', copa: ['#2f7f86', '#25666f', '#4b8f63'], noite: '#07182a' },
  { chao: '#3a3440', chao2: '#443d4b', copa: ['#6d6678', '#5c5668', '#7b7186'], noite: '#0c0812' }, // caverna
];

// Regiões do mapa: 5 fases cada, com regra própria e dois tesouros. Depois da última, o ciclo recomeça mais forte.
// Regras: tipo = inimigo frequente, qtd/vel/seca/ipes/elite = multiplicadores, seq = chefes em sequência
const FASES = [
  { nome: 'Mata fechada',       b: 0, chefe: 'escavadeira', txt: 'Expulse os lenhadores e replante',      tes: ['figa', 'cuia'] },
  { nome: 'Serra dos ipês',     b: 1, chefe: 'jamanta',       txt: 'Picapes atropelam as árvores',        tes: ['pena', 'moeda'], tipo: 'picape' },
  { nome: 'Brejo aceso',        b: 2, chefe: 'comboio',    txt: 'Incendiários: apague o fogo com o giro', tes: ['apito', 'boi'], tipo: 'incendiario' },
  { nome: 'Noite das motosserras', b: 0, chefe: 'escavadeira', txt: 'Elas são rápidas, e são muitas',              tes: ['dente', 'fita'], tipo: 'motosserra', qtd: 1.5 },
  { nome: 'Serra seca',         b: 1, chefe: 'jamanta',       txt: 'O fogo corre mais. Há o triplo de ipês',    tes: ['cesto', 'moeda'], seca: 2, ipes: 3 },
  { nome: 'Estrada dos tratores', b: 2, chefe: 'comboio',    txt: 'Tratores passam por cima de tudo',        tes: ['boi', 'figa'], tipo: 'trator', qtd: .7 },
  { nome: 'Mata sem lua',       b: 0, chefe: 'escavadeira', txt: 'Você enxerga pouco. Siga o mapa',        tes: ['dente', 'pena'], escuro: 1 },
  { nome: 'Serra em chamas',    b: 1, chefe: 'jamanta',       txt: 'Brasas caem do céu e acendem a mata',    tes: ['cuia', 'apito'], brasas: 1 },
  { nome: 'Brejo dos gigantes', b: 2, chefe: 'comboio',    txt: 'Invasores gigantes que largam lâminas',   tes: ['figa', 'fita'], elite: 4, qtd: .8 },
  { nome: 'Mata com pressa',    b: 0, chefe: 'escavadeira', txt: 'Todo mundo corre mais, menos você',      tes: ['pena', 'boi'], vel: 1.25 },
  { nome: 'Serra da caçada',    b: 1, chefe: 'jamanta',       txt: 'Picapes e brasas ao mesmo tempo',         tes: ['cesto', 'dente'], tipo: 'picape', brasas: 1 },
  { nome: 'Coração da mata',    b: 2, chefe: 'escavadeira', txt: 'Os três chefes, um atrás do outro',      tes: ['fita', 'figa'], seq: ['jamanta', 'comboio'] },
];
const fase = n => FASES[(n - 1) % FASES.length];
const nomeFase = n => fase(n).nome + (n > FASES.length ? ' ' + (Math.floor((n - 1) / FASES.length) + 1) : '');
// Objetivo das 4 primeiras fases de cada região; a 5ª é sempre o chefe. Letra = tipo em ALVO, número = quanto
const ROTEIRO = ['e15 p9 f2 a1', 'e35 a2 p16 r50', 'e45 g10 f3 p18', 'r60 e60 a2 f3', 'p22 g14 e65 r65', 'e70 f3 a3 p24', 'r70 a3 g18 e80', 'g20 p28 f4 e85', 'e90 r75 a3 f4', 'f4 e95 p32 r80', 'g24 a3 e100 f4', 'r90 p36 e110 f5'].map(s => s.split(' '));
const ALVO = {
  e: { ic: 'punho',  txt: n => `Expulse ${n} invasores`,          cur: 'Expulse',  v: () => G.mortes },
  p: { ic: 'muda',   txt: n => `Replante ${n} árvores`,           cur: 'Replante', v: () => G.plantadas, dica: 'Passe por cima dos tocos' },
  f: { ic: 'machado', txt: n => n > 1 ? `Expulse ${n} equipes de desmate` : 'Expulse a equipe de desmate', cur: 'Equipes', v: () => G.nFr, dica: 'Siga a seta laranja' },
  a: { ic: 'chave',  txt: n => n > 1 ? `Conquiste ${n} lugares secretos` : 'Conquiste um lugar secreto', cur: 'Lugares', v: () => G.nConq, dica: 'Siga a seta roxa: abra baús e solte bichos' },
  g: { ic: 'giro',   txt: n => `Apague ${n} árvores em chamas`,   cur: 'Apague',   v: () => G.apagados, dica: 'O giro das lâminas apaga o fogo' },
  r: { ic: 'vida',   txt: n => `Resista por ${n} segundos`,       cur: 'Resista',  v: () => Math.floor(G.t) },
  c: { ic: 'estrela', txt: () => 'Derrote o chefe',               cur: 'Chefe',    v: () => 0 },
};
const POR_REGIAO = 5, TOTAL = FASES.length * POR_REGIAO;
const regiao = lv => Math.ceil(lv / POR_REGIAO), casa = lv => (lv - 1) % POR_REGIAO + 1;
const alvoDe = lv => { const c = casa(lv); if (c === POR_REGIAO) return { k: 'c', n: 1 }; const s = ROTEIRO[(regiao(lv) - 1) % ROTEIRO.length][c - 1]; return { k: s[0], n: +s.slice(1) }; };
const txtAlvo = lv => { const a = alvoDe(lv), F = fase(regiao(lv)); return a.k === 'c' ? (F.seq ? 'Derrote os três chefes' : `Derrote: ${CHEFE[F.chefe].nome}`) : ALVO[a.k].txt(a.n); };
// três estrelas: vencer, perder no máximo 1 coração, mata com 70% ou mais
const estrelasDe = () => [true, G.perdidos <= 1, vidaMata() >= .7];

// Companheiros. Sobem de nível com pegadas (baús) e moedas.
const BICHO = {
  lobo:  { nome: 'Lobo-guará', txt: 'Morde sem parar e atrasa a presa', dano: 13, abre: 1 },
  arara: { nome: 'Arara',      txt: 'Atira penas em dois inimigos',     dano: 12, abre: 4 },
  tatu:  { nome: 'Tatu-bola',  txt: 'Rola, empurra e planta por onde passa', dano: 26, abre: 10 },
  onca:  { nome: 'Onça-pintada', txt: 'Salta no mais forte e fere em volta', dano: 52, abre: 20 },
};
const danoBicho = n => 1 + .25 * (n - 1);
const custoBicho = n => ({ p: 2 + n * 2, m: Math.round(40 * Math.pow(1.4, n - 1)) });

// Acampamento permanente, pago com mudas (SAVE.toras) e moedas. A chave fogueira é a Árvore-mãe: nome antigo, mantido pelos saves. Aparece no menu e dentro da partida.
const CAMP = {
  fogueira: { nome: 'Árvore-mãe', max: 5, txt: n => `Cura +${n} por segundo` + (n >= 2 ? ' e já começa crescida' : '') },
  toca:     { nome: 'Toca dos bichos', max: 5, txt: n => `Companheiro +${n * 15}% de dano` + (n >= 3 ? ' e leve dois juntos' : '') },
  torre:    { nome: 'Torre de vigia', max: 5, txt: n => `Flechas de ${12 * n} de dano perto da base` },
  cerca:    { nome: 'Cerca de espinhos', max: 5, txt: n => `Fura e segura quem entra: ${8 * n} de dano` },
  horta:    { nome: 'Horta', max: 5, txt: n => `Dá uma fruta a cada ${34 - n * 4} s` },
  oca:      { nome: 'Oca', max: 5, txt: n => `+${n} troca${n > 1 ? 's' : ''} de cartas` + (n >= 3 ? ' e uma carta ao começar' : '') },
};
const custoCamp = n => ({ t: Math.round(14 * Math.pow(1.75, n)), m: Math.round(25 * Math.pow(1.7, n)) });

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
  laco:   { nome: 'Laço de amizade', txt: 'Companheiro causa +40% de dano', ic: 'pata', max: 4, f: p => p.laco *= 1.4 },
  verde:  { nome: 'Mão verde',      txt: 'Cada árvore plantada cura 3 e dá Fúria', ic: 'muda', max: 3, f: p => p.verde++ },
  slot:   { nome: 'Cinto de cipó',  txt: 'Carregue mais uma lâmina',   ic: 'cesto', max: 2, rara: 1, f: p => p.slots++ },
  rebate: { nome: 'Rebatida',       txt: 'Tiros rebatidos causam o triplo', ic: 'figa', max: 1, f: p => p.rebate = 3 },
};

// Melhorias permanentes
const META = {
  forca:    { nome: 'Força',    txt: n => `+${n * 6}% de dano`, ic: 'punho' },
  vida:     { nome: 'Vida',     txt: n => `+${n * 8} de vida`, ic: 'vida' },
  giro:     { nome: 'Giro',     txt: n => `+${n * 3}% de giro`, ic: 'giro' },
  colheita: { nome: 'Colheita', txt: n => `+${n * 8}% de sementes e moedas`, ic: 'cesto' },
};
const custoMeta = n => Math.round(30 * Math.pow(1.32, n));

// v(n) = força do amuleto no nível n
const AMULETO = {
  figa:   { nome: 'Figa de guiné',    base: 15, txt: v => `+${v}% de dano` },
  boi:    { nome: 'Olho-de-boi',      base: 12, txt: v => `-${v}% de dano recebido`, teto: 45 },
  pena:   { nome: 'Pena de arara',    base: 10, txt: v => `+${v}% de velocidade`, teto: 40 },
  dente:  { nome: 'Dente de onça',    base: 8,  txt: v => `+${v}% de crítico`, teto: 50 },
  fita:   { nome: 'Fita dos pedidos', base: 15, txt: v => `Renasce com +${v}% de vida`, teto: 40 },
  cuia:   { nome: 'Cuia de açaí',     base: 20, txt: v => `+${v} de vida máxima` },
  apito:  { nome: 'Apito de bambu',   base: 30, txt: v => `Fúria enche ${v}% mais rápido` },
  cesto:  { nome: 'Cesto de palha',   base: 40, txt: v => `+${v}% de sementes` },
  moeda:  { nome: 'Moeda do boto',    base: 25, txt: v => `+${v}% de moedas` },
};
const valorAmu = (id, n) => n ? Math.min(AMULETO[id].teto || 1e9, Math.round(AMULETO[id].base * (1 + .4 * (n - 1)))) : 0;

// Armas: definem as lâminas iniciais; as lendárias mudam o jeito de jogar. Repetida sobe de nível (+8% de dano).
const ARMA = {
  facao:  { nome: 'Folha afiada',      r: 'comum', el: 'aco',  txt: 'Simples e confiável' },
  foice:  { nome: 'Meia-lua de pedra', r: 'comum', el: 'aco',  txt: 'Gira 12% mais longe', raio: 1.12 },
  tocha:  { nome: 'Chama do Boitatá',  r: 'rara',  el: 'fogo', txt: 'Começa com lâminas de fogo' },
  cabaca: { nome: 'Cabaça de orvalho', r: 'rara',  el: 'gelo', txt: 'Começa com lâminas de orvalho' },
  farpa:  { nome: 'Farpa de raio',     r: 'rara',  el: 'raio', txt: 'Começa com lâminas de raio' },
  bume:   { nome: 'Bumerangue do Curupira', r: 'lendaria', el: 'aco', txt: 'As lâminas vão longe e voltam' },
  machado:{ nome: 'Galho de trovão', r: 'lendaria', el: 'raio', txt: 'Cada árvore plantada chama raios' },
  espelho:{ nome: 'Espelho da Iara',   r: 'lendaria', el: 'gelo', txt: 'As lâminas disparam estilhaços' },
};
const COR_R = { comum: '', rara: 'raro', lendaria: 'ouro' }, NOME_R = { comum: 'Comum', rara: 'Rara', lendaria: 'Lendária' };

// Segredos espalhados pela mata a cada partida
const LOCAL = {
  bau:     { nome: 'Baú guardado',  acao: 'Acorda um gigante',     t: .7 },
  preso:   { nome: 'Bicho preso',   acao: 'É uma emboscada',       t: .7 },
  altar:   { nome: 'Altar antigo',  acao: 'Custa 1 coração',       t: 1.8 },
  caverna: { nome: 'Caverna',       acao: 'Precisa de uma chave',  t: 1 },
  mascate: { nome: 'Mascate',       acao: 'Compre antes que vá',   t: .5 },
};
// Cartas que só o altar oferece
const CARTA_ALTAR = {
  sangue: { nome: 'Sangue da terra', txt: 'Cada invasor expulso cura 1,5',   ic: 'vida', f: p => p.sangue = 1.5 },
  arsenal:{ nome: 'Arsenal perdido', txt: '+2 espaços e duas lâminas nível 3', ic: 'machado', f: p => { p.slots += 2; for (let i = 0; i < 2; i++) ganhaLamina(escolhe(Object.keys(ELEM)), 3); } },
  eterna: { nome: 'Fúria ancestral', txt: 'A Fúria dura 4 s a mais',           ic: 'giro', f: p => p.furiaMais = 4 },
  pedra:  { nome: 'Pele de pedra',   txt: '-30% de dano recebido',             ic: 'boi',  f: p => p.pele = .7 },
  visao:  { nome: 'Visão da mata',   txt: '+25% de crítico e revela o mapa',   ic: 'dente', f: p => { p.crit += .25; revelaTudo(); } },
};
// Mascate: preços em moedas da partida
const VENDA = [
  { id: 'fruta',   nome: 'Cesta de frutas',  txt: 'Vida cheia',              p: 10, ic: 'fruta',   f: () => { G.p.vida = G.p.vidaMax; } },
  { id: 'chave',   nome: 'Chave da caverna', txt: 'Abre uma caverna',        p: 15, ic: 'chave',   f: () => { G.chaves++; } },
  { id: 'lamina',  nome: 'Lâmina afiada',    txt: 'Uma lâmina nível 3',      p: 20, ic: 'punho',   f: () => ganhaLamina(escolhe(Object.keys(ELEM)), 3) },
  { id: 'carta',   nome: 'Carta da sorte',   txt: 'Escolha uma carta',       p: 25, ic: 'estrela', f: () => { G.filaCartas++; } },
  { id: 'coracao', nome: 'Coração',          txt: 'Mais uma chance',         p: 40, ic: 'coracao', f: () => { G.vidas = Math.min(CFG.vidasMax, G.vidas + 1); } },
];
// Pactos: mais difícil, mais prêmio
const PACTO = {
  fragil:  { nome: 'Por um fio',     txt: 'Só 2 corações',                      da: 'o dobro de moedas', moedas: 1 },
  noite:   { nome: 'Breu',           txt: 'A névoa fecha e você vê pouco',      da: '+50% de moedas', moedas: .5 },
  fome:    { nome: 'Jejum',          txt: 'Nada na mata cura você',             da: 'o dobro de mudas' },
  pressa:  { nome: 'Mata com fome',  txt: 'Invasores 25% mais rápidos',         da: '1 Baú da Mata se vencer' },
  chefao:  { nome: 'Chefe ancestral', txt: 'Chefe com 60% mais vida',           da: '+4 pegadas se vencer' },
};
const MISSAO = {
  semfuria: { txt: 'Não use a Fúria',                 ok: () => !G.usouFuria },
  segredos: { txt: 'Ache 3 segredos',                 ok: () => G.nSeg >= 3 },
  firme:    { txt: 'Perca no máximo 1 coração',       ok: () => G.perdidos <= 1 },
  planta:   { txt: 'Replante 15 árvores',             ok: () => G.plantadas >= 15 },
  compra:   { txt: 'Compre algo do mascate',          ok: () => G.comprou },
  cava:     { txt: 'Vença uma caverna',               ok: () => G.nCav >= 1 },
  gigante:  { txt: 'Expulse 1 gigante',               ok: () => G.nGig >= 1 },
  rebate:   { txt: 'Rebata 5 tiros com as lâminas',   ok: () => G.nReb >= 5 },
  pacto:    { txt: 'Vença com um pacto ativo',        ok: () => G.pactos.length > 0 },
};
const MIS_FASE = [['segredos', 'compra', 'firme'], ['planta', 'cava', 'firme'], ['rebate', 'segredos', 'pacto'], ['gigante', 'semfuria', 'compra'], ['cava', 'segredos', 'firme'], ['planta', 'pacto', 'semfuria'], ['segredos', 'compra', 'cava'], ['gigante', 'firme', 'pacto'], ['gigante', 'rebate', 'cava'], ['semfuria', 'planta', 'firme'], ['segredos', 'gigante', 'pacto'], ['cava', 'rebate', 'firme']];
const missoes = n => MIS_FASE[(n - 1) % MIS_FASE.length];
const premioMissao = n => 40 + 15 * n;

const SKIN = {
  padrao: { nome: 'Curupira',        p: 0,    cab: ['#e8391c', '#ff8a2b', '#ffe15a'], fr: ['#f0482b', '#b8290f'], saia: ['#4fa84d', '#2f7436'] },
  azul:   { nome: 'Fogo azul',       p: 300,  cab: ['#1d62d8', '#3fb4ff', '#d9f7ff'], fr: ['#2f7fe8', '#1a4fa8'], saia: ['#e8b93a', '#b07f18'] },
  boto:   { nome: 'Noite do boto',   p: 600,  cab: ['#d82a86', '#ff7ac0', '#ffe0f0'], fr: ['#ee4a9e', '#a81f66'], saia: ['#fff1d0', '#c9b38a'] },
  brejo:  { nome: 'Espírito do brejo', p: 900, cab: ['#178a5a', '#4fe08a', '#eaffb0'], fr: ['#25a86c', '#12693f'], saia: ['#7a4fc0', '#4d2a88'] },
  ouro:   { nome: 'Rei da mata',     p: 2000, cab: ['#d9930d', '#ffd23f', '#fffbe0'], fr: ['#ffc928', '#c98a10'], saia: ['#c8352b', '#8b1f1c'] },
};
const DECOR = {
  bandeira: { nome: 'Bandeirinhas',  p: 250, txt: 'Festa junina no acampamento' },
  lanterna: { nome: 'Lanternas',     p: 350, txt: 'Luz quente nos quatro cantos' },
  totem:    { nome: 'Totem da onça', p: 500, txt: 'Guarda a entrada da base' },
  rede:     { nome: 'Rede de descanso', p: 400, txt: 'Para depois da batalha' },
};
// Baús da loja. Só moedas do jogo; as chances aparecem na tela.
const BAU = {
  mata:  { nome: 'Baú da Mata',   p: 120, txt: '3 itens: pegadas, mudas ou arma. Cada item tem 20% de ser arma: 15% comum, 4% rara, 1% lendária' },
  lenda: { nome: 'Baú ancestral', p: 600, txt: '6 pegadas e uma arma garantida: 80% rara, 20% lendária' },
};
// Álbum: cada página completa dá um bônus permanente
const NOME_INI = { lenhador: 'Lenhador', cacador: 'Caçador', motosserra: 'Motosserra', incendiario: 'Incendiário', picape: 'Picape', trator: 'Trator', escavadeira: 'Escavadeira gigante', jamanta: 'Jamanta de toras', comboio: 'Comboio madeireiro' };
const PAGINA = {
  criaturas: { nome: 'Invasores', bonus: '+6% de dano',              ids: Object.keys(NOME_INI), tem: k => SAVE.visto[k] },
  lugares:   { nome: 'Lugares',   bonus: '+15% de moedas',           ids: Object.keys(LOCAL),    tem: k => SAVE.visto[k] },
  tesouros:  { nome: 'Amuletos',  bonus: '+20 de vida',              ids: Object.keys(AMULETO),  tem: k => SAVE.amu[k] },
  armas:     { nome: 'Armas',     bonus: '+8% de velocidade do giro', ids: Object.keys(ARMA),    tem: k => SAVE.armas[k] },
  bichos:    { nome: 'Companheiros', bonus: '+15% de dano dos bichos', ids: Object.keys(BICHO),  tem: k => SAVE.bichos[k] },
};
const completa = k => PAGINA[k].ids.every(PAGINA[k].tem);

// Progresso. Fica no aparelho e, quando a página tem banco de dados, também na conta (js/nuvem.js).
const SAVE_KEY = 'giro-da-mata-v1';
const saveNovo = () => ({ moedas: 0, lv: 1, est: {}, ajuda: {}, recInf: 0, meta: {}, amu: {}, eq: [], mudo: false, guia: false, toras: 0, plantadas: 0, camp: {}, bichos: { lobo: { n: 1, p: 0 } }, comp: ['lobo'], armas: { facao: 1 }, arma: 'facao', skins: ['padrao'], skin: 'padrao', decor: [], pactos: [], mis: {}, visto: {}, baus: 1, em: 0, base: 0 });
const SAVE = {};
function carrega(d) {
  for (const k in SAVE) delete SAVE[k]; Object.assign(SAVE, saveNovo(), d);
  // saves antigos: nomes de antes da virada "proteger a mata" e fases longas (1 a 12), que viraram regiões de 5 fases
  for (const [a, n] of Object.entries({ seco: 'lenhador', papao: 'motosserra', fatuo: 'incendiario', porco: 'picape', jacare: 'trator', mapinguari: 'escavadeira', mula: 'jamanta', boitata: 'comboio' })) if (SAVE.visto[a]) { SAVE.visto[n] = (SAVE.visto[n] || 0) + SAVE.visto[a]; delete SAVE.visto[a]; }
  for (const f in SAVE.mis) SAVE.mis[f] = SAVE.mis[f].map(k => k === 'lenha' ? 'planta' : k);
  if (SAVE.fase) { SAVE.lv = Math.max(SAVE.lv, (SAVE.fase - 1) * POR_REGIAO + 1); for (const r in SAVE.estrelas || {}) for (let c = 1; c <= POR_REGIAO; c++) SAVE.est[(r - 1) * POR_REGIAO + c] = SAVE.estrelas[r]; delete SAVE.fase; delete SAVE.estrelas; }
}
let localOk = true; // false quando o navegador não guarda nada
carrega((() => { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch { return {}; } })());
const guardaLocal = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); localOk = true; } catch { localOk = false; } };
const salvar = () => { SAVE.em = Date.now(); guardaLocal(); if (window.NUVEM) NUVEM.agenda(); };
const amu = id => SAVE.eq.includes(id) ? valorAmu(id, SAVE.amu[id] || 0) : 0;
