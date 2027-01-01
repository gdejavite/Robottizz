'use strict';
const $ = i => document.getElementById(i), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const joy = { on: false, id: null, x: 0, y: 0 }, tecla = {};
let rodando = false, faseSel = SAVE.fase, avisoT = 0, dica = 0;
const mostra = (i, v) => { $(i).hidden = !v; };

// ---------- entrada ----------
tela.addEventListener('pointerdown', e => { SOM.ligar(); if (!rodando) return; if (joy.on) { IN.furia = true; return; } joy.on = true; joy.id = e.pointerId; joy.x = e.clientX; joy.y = e.clientY; try { tela.setPointerCapture(e.pointerId); } catch {} });
tela.addEventListener('pointermove', e => { if (!joy.on || e.pointerId !== joy.id) return; let x = e.clientX - joy.x, y = e.clientY - joy.y; const d = Math.hypot(x, y), R = 46; if (d > R * 1.6) { const q = d - R * 1.6; joy.x += x / d * q; joy.y += y / d * q; } const k = Math.max(d, R); IN.x = x / k; IN.y = y / k; });
const solta = e => { if (e && e.pointerId !== joy.id) return; joy.on = false; joy.id = null; IN.x = IN.y = 0; };
for (const k of ['pointerup', 'pointercancel']) tela.addEventListener(k, solta);
const eixo = () => { if (joy.on) return; IN.x = (tecla.d || tecla.arrowright ? 1 : 0) - (tecla.a || tecla.arrowleft ? 1 : 0); IN.y = (tecla.s || tecla.arrowdown ? 1 : 0) - (tecla.w || tecla.arrowup ? 1 : 0); };
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (!G.vitrine && (k.startsWith('arrow') || k === ' ')) e.preventDefault(); if (e.repeat) return; tecla[k] = 1; eixo(); if (k === ' ' && rodando) IN.furia = true; if ((k === 'escape' || k === 'p') && !G.vitrine) { if (rodando) pausa(); else if (!$('pausa').hidden) volta(); } if (!$('cartas').hidden && '123'.includes(k)) $('cartasLista').children[k - 1]?.click(); });
addEventListener('keyup', e => { tecla[e.key.toLowerCase()] = 0; eixo(); });
addEventListener('blur', () => { for (const k in tecla) tecla[k] = 0; solta(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && rodando) pausa(); SOM.pausa(document.hidden); });
document.addEventListener('click', e => { if (e.target.closest('button')) { SOM.ligar(); SOM.toca('botao'); } });
document.addEventListener('contextmenu', e => e.preventDefault());

// ---------- avisos ----------
function aviso(s, t = 1.8) { $('aviso').textContent = s; $('aviso').classList.add('on'); avisoT = t; }
const FOG = ['', 'Fogueira acesa: fique perto para curar', 'A fogueira agora atira brasas', 'Brasas mais fortes', 'Fogueira no máximo'];
function eventos() {
  while (EV.length) {
    const e = EV.shift();
    if (e.k === 'onda') aviso(e.n === 1 && !SAVE.viu ? 'Arraste para andar. As lâminas cortam sozinhas' : 'Onda ' + e.n, e.n === 1 && !SAVE.viu ? 4 : 1.6);
    if (e.k === 'chefe') { aviso(e.nome + ' chegou', 2.2); SOM.toca('estrondo'); SOM.intenso = true; }
    if (e.k === 'chefeMorto') { SOM.intenso = false; aviso('Chefe derrotado', 2); SOM.toca('vitoria'); if (G.inf) G.premios = [...(G.premios || []), daAmuleto()]; }
    if (e.k === 'fogueira') aviso(FOG[e.n], 2.4); if (e.k === 'furiaPronta') aviso('Fúria pronta', 1.2); if (e.k === 'renasceu') aviso('A fita te salvou', 2);
    if (e.k === 'lamina') { slots(); if (e.fundiu) aviso(`${ELEM[e.el].nome} subiu para o nível ${e.t}`, 1.5); }
    if (e.k === 'cartas' && rodando) abreCartas(); if (e.k === 'fim') fim(e.venceu);
  }
}
function slots() { const p = G.p; $('slots').innerHTML = Array.from({ length: p.slots }, (_, i) => { const l = p.lam[i]; return `<div>${l ? `<img alt="${ELEM[l.el].nome}" src="${lamUrl(l.el, l.t)}"><b>${l.t}</b>` : ''}</div>`; }).join(''); }
const cache = {}; const poe = (id, v, f) => { if (cache[id] !== v) { cache[id] = v; f($(id), v); } };
function hud(dt) {
  const n = ondaLocal(), ch = ehChefe(), esc = (e, v) => e.style.transform = `scaleX(${v})`, q = v => Math.round(v * 200) / 200;
  poe('ondaBar', q(ch ? 1 : Math.min(1, G.tOnda / CFG.durOnda)), esc); poe('ondaTxt', ch ? 'Chefe' : G.inf ? 'Onda ' + G.onda : `Onda ${n} de ${CFG.ondas}`, (e, v) => e.textContent = v);
  poe('xpBar', q(G.xp / CFG.xp(G.nivel)), esc); poe('xpTxt', 'Nível ' + G.nivel, (e, v) => e.textContent = v);
  poe('hMadeira', G.madeira, (e, v) => e.innerHTML = ic('madeira') + ' ' + v); poe('hMoeda', Math.floor(G.moedas), (e, v) => e.innerHTML = ic('moeda') + ' ' + v);
  poe('furiaBar', q(G.furiaT > 0 ? G.furiaT / CFG.furiaDur : G.furia / 100), (e, v) => e.style.transform = `scaleY(${v})`); poe('bFuria', G.furia >= 100, (e, v) => e.classList.toggle('pronta', v));
  poe('chefe', !!G.chefe, (e, v) => e.hidden = !v); if (G.chefe) { poe('chefeNome', G.chefe.nome, (e, v) => e.textContent = v); poe('chefeBar', q(Math.max(0, G.chefe.vida / G.chefe.max)), esc); }
  if (avisoT > 0 && (avisoT -= dt) <= 0) $('aviso').classList.remove('on');
  if (!SAVE.viu) { if (dica === 0 && G.madeira >= 8) { dica = 1; aviso('Leve a madeira até a fogueira', 3); } else if (dica === 1 && G.fog.nv) { dica = 2; } else if (dica === 2 && G.t > 45) { dica = 3; aviso('Corte ipês amarelos: eles guardam lâminas', 3.5); SAVE.viu = true; salvar(); } }
}

// ---------- partida ----------
function comeca(o) { mostra('menu', 0); mostra('fim', 0); mostra('pausa', 0); mostra('cartas', 0); mostra('hud', 1); EV.length = 0; IN.furia = false; solta(); SOM.intenso = false; novoJogo(o); G.op = o; cam.x = G.p.x; cam.y = G.p.y; slots(); rodando = true; }
function pausa() { rodando = false; solta(); mostra('pausa', 1); rotSom(); }
function volta() { mostra('pausa', 0); rodando = true; }
function abreCartas() {
  rodando = false; solta(); const L = sorteiaCartas(); $('cartasTit').textContent = 'Escolha uma carta';
  $('cartasLista').innerHTML = L.map(c => `<button class="carta ${c.rara ? 'rara' : ''}">${c.el ? `<img alt="" src="${lamUrl(c.el, c.t)}">` : ic(c.ic)}<span><strong>${c.nome}</strong><small>${c.txt}</small></span></button>`).join('');
  [...$('cartasLista').children].forEach((b, i) => b.onclick = () => { usaCarta(L[i]); slots(); if (G.filaCartas > 0) abreCartas(); else { mostra('cartas', 0); rodando = true; } });
  $('bTrocar').textContent = G.trocas ? 'Trocar cartas (1 por partida)' : 'Troca já usada'; $('bTrocar').disabled = !G.trocas; mostra('cartas', 1);
}
$('bTrocar').onclick = () => { if (G.trocas) { G.trocas--; abreCartas(); } };
function daAmuleto() { const ids = Object.keys(AMULETO), novos = ids.filter(i => !SAVE.amu[i]), id = novos.length && Math.random() < .75 ? escolhe(novos) : escolhe(ids); SAVE.amu[id] = (SAVE.amu[id] || 0) + 1; if (SAVE.amu[id] === 1 && SAVE.eq.length < 3) SAVE.eq.push(id); salvar(); return id; }
function guarda(venceu) { const g = Math.round(G.moedas + (venceu ? 50 + 25 * G.fase : 0)); SAVE.moedas += g; if (G.inf) SAVE.recInf = Math.max(SAVE.recInf, G.onda); salvar(); return g; }
function fim(venceu) {
  rodando = false; solta(); mostra('hud', 0); SOM.intenso = false; const rec = G.inf && G.onda > SAVE.recInf, g = guarda(venceu), prem = venceu ? [daAmuleto()] : G.premios || [];
  if (venceu && G.fase === SAVE.fase) { SAVE.fase++; salvar(); }
  $('fimTit').textContent = venceu ? 'A mata agradece' : rec ? 'Novo recorde' : 'A mata te engoliu'; const s = Math.round(G.t);
  const L = [['Onda', G.inf ? G.onda : ehChefe() ? 'Chefe' : ondaLocal()], ['Tempo', `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`], ['Inimigos', G.mortes], ['Árvores', G.arvores], ['Moedas ganhas', g]];
  $('fimCorpo').innerHTML = L.map(l => `<div><span>${l[0]}</span><span>${l[1]}</span></div>`).join('') + prem.map(i => `<div class="premio">${ic(i)}<strong>${AMULETO[i].nome}</strong><br>${AMULETO[i].txt(valorAmu(i, SAVE.amu[i]))}</div>`).join('');
  $('bDeNovo').textContent = venceu ? 'Próxima fase' : 'Tentar de novo'; $('bDeNovo').onclick = () => comeca(venceu ? { fase: G.fase + 1 } : G.op); faseSel = Math.min(SAVE.fase, venceu ? G.fase + 1 : G.fase); mostra('fim', 1);
}
$('bFuria').addEventListener('pointerdown', e => { e.preventDefault(); if (rodando) IN.furia = true; });
$('bPausa').onclick = pausa; $('bVoltar').onclick = volta; $('bSair').onclick = () => { guarda(false); menu(); }; $('bMenu').onclick = menu;

// ---------- menu ----------
function menu() { rodando = false; EV.length = 0; for (const i of ['hud', 'fim', 'pausa', 'cartas']) mostra(i, 0); mostra('menu', 1); aba('abaJogar'); }
function aba(a) { for (const i of ['abaJogar', 'abaForja', 'abaAmu']) mostra(i, i === a); document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.aba === a)); pinta(); }
function pinta() {
  $('mMoedas').innerHTML = ic('moeda') + ' ' + SAVE.moedas; rotSom(); faseSel = Math.max(1, Math.min(SAVE.fase, faseSel)); const b = BIOMA[(faseSel - 1) % 3];
  $('faseNome').textContent = `${faseSel}. ${b.nome}`; $('faseSub').textContent = 'Chefe: ' + CHEFE[b.chefe].nome; $('bAnt').disabled = faseSel < 2; $('bProx').disabled = faseSel >= SAVE.fase;
  $('bInf').disabled = SAVE.fase < 2; $('bInf').textContent = SAVE.fase < 2 ? 'Noite sem fim: vença a fase 1' : 'Noite sem fim' + (SAVE.recInf ? ` (recorde: onda ${SAVE.recInf})` : '');
  if (!G || !G.vitrine || G.fase !== faseSel) { novoJogo({ fase: faseSel, vitrine: true }); G.p.lam = ['aco', 'fogo', 'gelo', 'raio'].map(el => ({ el, t: 3 })); G.p.y = 75; G.fog.y = -35; G.fog.x = 105; G.oca.x = -95; G.oca.y = -40; }
  $('listaMeta').innerHTML = Object.entries(META).map(([k, m]) => { const n = SAVE.meta[k] || 0, c = custoMeta(n); return `<div class="linha">${ic(m.ic)}<span><strong>${m.nome} ${n}</strong><small>${n ? m.txt(n) : 'Ainda sem bônus'}. Próximo: ${m.txt(n + 1)}</small></span><button data-m="${k}" ${SAVE.moedas < c ? 'disabled' : ''}>${ic('moeda')} ${c}</button></div>`; }).join('');
  $('listaAmu').innerHTML = Object.entries(AMULETO).map(([k, a]) => { const n = SAVE.amu[k] || 0, eq = SAVE.eq.includes(k); return `<div class="linha ${n ? '' : 'nao'} ${eq ? 'eq' : ''}">${ic(k)}<span><strong>${a.nome}${n ? ' ' + n : ''}</strong><small>${a.txt(valorAmu(k, n || 1))}</small></span><button data-a="${k}" ${!n || (!eq && SAVE.eq.length >= 3) ? 'disabled' : ''}>${!n ? 'Falta' : eq ? 'Tirar' : 'Equipar'}</button></div>`; }).join('');
}
$('listaMeta').onclick = e => { const k = e.target.closest('[data-m]')?.dataset.m; if (!k) return; const c = custoMeta(SAVE.meta[k] || 0); if (SAVE.moedas < c) return; SAVE.moedas -= c; SAVE.meta[k] = (SAVE.meta[k] || 0) + 1; salvar(); SOM.toca('nivel'); pinta(); };
$('listaAmu').onclick = e => { const k = e.target.closest('[data-a]')?.dataset.a; if (!k || !SAVE.amu[k]) return; if (SAVE.eq.includes(k)) SAVE.eq = SAVE.eq.filter(i => i !== k); else if (SAVE.eq.length < 3) SAVE.eq.push(k); salvar(); pinta(); };
document.querySelector('nav').onclick = e => { const a = e.target.closest('[data-aba]')?.dataset.aba; if (a) aba(a); };
$('bAnt').onclick = () => { faseSel--; pinta(); }; $('bProx').onclick = () => { faseSel++; pinta(); };
$('bJogar').onclick = () => comeca({ fase: faseSel }); $('bInf').onclick = () => comeca({ fase: 1, inf: true });
function rotSom() { $('bSom').innerHTML = ic(SAVE.mudo ? 'mudo' : 'som'); $('bSom2').textContent = SAVE.mudo ? 'Ligar som' : 'Desligar som'; }
$('bSom').onclick = $('bSom2').onclick = () => { SOM.mudo(!SAVE.mudo); rotSom(); };

// ---------- laço ----------
let ant = performance.now(), lento = 0;
function laco(t) {
  requestAnimationFrame(laco); const dt = Math.min(.05, Math.max(0, (t - ant) / 1000)); ant = t; if (window.TESTE) return;
  // celular fraco: baixa a resolução em vez de travar
  lento = Math.max(0, lento + (dt > .024 ? 1 : -.5)); if (lento > 50 && nitidez > 1) { nitidez -= .5; lento = 0; tamanho(); }
  if (rodando || G.vitrine) { const n = dt > .025 ? 2 : 1; for (let i = 0; i < n && (rodando || G.vitrine); i++) { passo(dt / n); eventos(); } if (rodando) hud(dt); }
  desenha(dt);
}
menu(); requestAnimationFrame(laco);
