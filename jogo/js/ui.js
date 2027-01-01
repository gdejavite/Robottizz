'use strict';
const $ = i => document.getElementById(i), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const joy = { on: false, id: null, x: 0, y: 0 }, tecla = {};
let rodando = false, faseSel = SAVE.fase, avisoT = 0, dica = 0, abaAtual = 'abaJogar';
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
    if (e.k === 'onda') aviso(e.n > 1 ? 'Onda ' + e.n : !SAVE.viu ? 'Arraste para andar. As lâminas cortam sozinhas' : G.inf ? 'Noite sem fim' : G.F.txt, e.n > 1 ? 1.6 : 3.5);
    if (e.k === 'chefe') { aviso(e.nome + ' chegou', 2.2); SOM.toca('estrondo'); SOM.intenso = true; }
    if (e.k === 'chefeMorto') { if (!e.mais) { SOM.intenso = false; aviso('Chefe derrotado', 2); } SOM.toca('vitoria'); if (G.inf) G.premios = [...(G.premios || []), daAmuleto()]; }
    if (e.k === 'fogueira') aviso(FOG[e.n], 2.4); if (e.k === 'furiaPronta') aviso('Fúria pronta', 1.2); if (e.k === 'renasceu') aviso(G.vidas > 1 ? `Restam ${G.vidas} corações` : G.vidas ? 'Último coração' : 'Sem corações: cuidado', 2.2); if (e.k === 'coracao') aviso('Você achou um coração', 2.2);
    if (e.k === 'lamina') { slots(); if (e.fundiu) aviso(`${ELEM[e.el].nome} subiu para o nível ${e.t}`, 1.5); }
    if (e.k === 'cartas' && rodando) abreCartas(); if (e.k === 'fim') fim(e.venceu);
  }
}
function slots() { const p = G.p; $('slots').innerHTML = Array.from({ length: p.slots }, (_, i) => { const l = p.lam[i]; return `<div>${l ? `<img alt="${ELEM[l.el].nome}" src="${lamUrl(l.el, l.t)}"><b>${l.t}</b>` : ''}</div>`; }).join(''); }
const cache = {}; const poe = (id, v, f) => { if (cache[id] !== v) { cache[id] = v; f($(id), v); } };
function hud(dt) {
  const n = ondaLocal(), ch = ehChefe(), esc = (e, v) => e.style.transform = `scaleX(${v})`, q = v => Math.round(v * 200) / 200;
  poe('ondaBar', q(ch ? 1 : Math.min(1, G.tOnda / CFG.durOnda)), esc); poe('ondaTxt', ch ? 'Chefe' : G.inf ? 'Onda ' + G.onda : `Onda ${n} de ${CFG.ondas + 1}`, (e, v) => e.textContent = v);
  poe('vidas', G.vidas, (e, v) => e.innerHTML = Array.from({ length: Math.max(CFG.vidas, v) }, (_, i) => mi('coracao').replace('"ic"', i < v ? '"ic"' : '"ic foi"')).join(''));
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
  $('bTrocar').textContent = G.trocas ? `Trocar cartas (restam ${G.trocas})` : 'Sem trocas'; $('bTrocar').disabled = !G.trocas; mostra('cartas', 1);
}
$('bTrocar').onclick = () => { if (G.trocas) { G.trocas--; abreCartas(); } };
function daAmuleto() { const ids = Object.keys(AMULETO), novos = ids.filter(i => !SAVE.amu[i]), id = novos.length && Math.random() < .75 ? escolhe(novos) : escolhe(ids); SAVE.amu[id] = (SAVE.amu[id] || 0) + 1; if (SAVE.amu[id] === 1 && SAVE.eq.length < 3) SAVE.eq.push(id); salvar(); return id; }
function guarda(venceu) { const g = Math.round(G.moedas + (venceu ? 50 + 25 * G.fase : 0)); SAVE.moedas += g; G.ganhoT = Math.round(G.toras * .1 * (venceu ? 1.5 : 1)); SAVE.toras += G.ganhoT; if (G.inf) SAVE.recInf = Math.max(SAVE.recInf, G.onda); salvar(); return g; }
function fim(venceu) {
  rodando = false; solta(); mostra('hud', 0); SOM.intenso = false; const rec = G.inf && G.onda > SAVE.recInf, g = guarda(venceu), prem = venceu ? [] : G.premios || [], bau = venceu ? abreBau() : prem.map(i => ({ h: ic(i), c: 'ouro', q: 1, t: AMULETO[i].nome }));
  if (venceu && G.fase === SAVE.fase) { SAVE.fase++; salvar(); }
  $('fimTit').textContent = venceu ? 'A mata agradece' : rec ? 'Novo recorde' : 'A mata te engoliu'; const s = Math.round(G.t);
  const L = [['Onda', G.inf ? G.onda : ehChefe() ? 'Chefe' : ondaLocal()], ['Tempo', `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`], ['Inimigos', G.mortes], ['Árvores', G.arvores], ['Moedas', g], ['Toras', G.ganhoT]]; if (venceu) L.splice(0, 1, ['Corações perdidos', G.perdidos]);
  $('fimCorpo').innerHTML = L.map(l => `<div><span>${l[0]}</span><span>${l[1]}</span></div>`).join('') + (venceu ? `<div class="est" style="justify-content:center;border:0;order:-1">${est(estrelas(G.perdidos))}</div>` + mi('bau').replace('ic', 'bau') : '') + (bau.length ? `<div class="bauG">${bau.map((t, i) => `<div class="tile ${t.c}" style="animation-delay:${.5 + i * .18}s;border:3px solid var(--tinta);padding:0">${t.h}<b>x${t.q}</b></div>`).join('')}</div><p style="margin:4px 0">${bau.map(t => t.t).join(', ')}</p>` : '');
  $('bDeNovo').textContent = venceu ? 'Próxima fase' : 'Tentar de novo'; $('bDeNovo').onclick = () => comeca(venceu ? { fase: G.fase + 1 } : G.op); faseSel = Math.min(SAVE.fase, venceu ? G.fase + 1 : G.fase); mostra('fim', 1);
}
$('bFuria').addEventListener('pointerdown', e => { e.preventDefault(); if (rodando) IN.furia = true; });
$('bPausa').onclick = pausa; $('bVoltar').onclick = volta; $('bSair').onclick = () => { guarda(false); menu(); }; $('bMenu').onclick = menu;

// ---------- menu ----------
function menu() { rodando = false; EV.length = 0; for (const i of ['hud', 'fim', 'pausa', 'cartas', 'mapa']) mostra(i, 0); mostra('menu', 1); aba('abaJogar'); }
function aba(a) { verCamp = a === 'abaCamp'; for (const i of ['abaJogar', 'abaForja', 'abaAmu', 'abaBichos', 'abaCamp']) mostra(i, i === a); abaAtual = a; pinta(); }
function pinta() {
  $('mMoedas').innerHTML = ic('moeda') + ' ' + SAVE.moedas; $('mToras').innerHTML = ic('tora') + ' ' + SAVE.toras; rotSom(); faseSel = Math.max(1, Math.min(SAVE.fase, faseSel)); const F = fase(faseSel);
  $('faseNome').textContent = `${faseSel}. ${nomeFase(faseSel)}`; $('faseSub').textContent = F.txt; $('faseEst').className = 'est'; $('faseEst').innerHTML = est(SAVE.estrelas[faseSel] || 0); $('tesouros').innerHTML = F.tes.map(i => `<div class="tile raro ${SAVE.amu[i] ? 'tem' : ''}" title="${AMULETO[i].nome}">${ic(i)}</div>`).join('') + `<div class="tile" title="${CHEFE[F.chefe].nome}">${mi(F.chefe)}</div>`; $('bAnt').disabled = faseSel < 2; $('bProx').disabled = faseSel >= SAVE.fase;
  $('bInf').disabled = SAVE.fase < 2; $('bInf').textContent = SAVE.fase < 2 ? 'Noite sem fim: vença a fase 1' : 'Noite sem fim' + (SAVE.recInf ? ` (recorde: onda ${SAVE.recInf})` : '');
  if (!G || !G.vitrine || G.fase !== faseSel) { novoJogo({ fase: faseSel, vitrine: true }); G.p.lam = ['aco', 'fogo', 'gelo', 'raio'].map(el => ({ el, t: 3 })); G.p.y = 112; }
  $('listaMeta').innerHTML = Object.entries(META).map(([k, m]) => { const n = SAVE.meta[k] || 0, c = custoMeta(n); return `<div class="linha">${ic(m.ic)}<span><strong>${m.nome} ${n}</strong><small>${n ? m.txt(n) : 'Ainda sem bônus'}. Próximo: ${m.txt(n + 1)}</small></span><button data-m="${k}" ${SAVE.moedas < c ? 'disabled' : ''}>${ic('moeda')} ${c}</button></div>`; }).join('');
  $('listaAmu').innerHTML = Object.entries(AMULETO).map(([k, a]) => { const n = SAVE.amu[k] || 0, eq = SAVE.eq.includes(k); return `<div class="linha ${n ? '' : 'nao'} ${eq ? 'eq' : ''}">${ic(k)}<span><strong>${a.nome}${n ? ' ' + n : ''}</strong><small>${a.txt(valorAmu(k, n || 1))}</small></span><button data-a="${k}" ${!n || (!eq && SAVE.eq.length >= 3) ? 'disabled' : ''}>${!n ? 'Falta' : eq ? 'Tirar' : 'Equipar'}</button></div>`; }).join('');
  pintaExtra();
}
$('listaMeta').onclick = e => { const k = e.target.closest('[data-m]')?.dataset.m; if (!k) return; const c = custoMeta(SAVE.meta[k] || 0); if (SAVE.moedas < c) return; SAVE.moedas -= c; SAVE.meta[k] = (SAVE.meta[k] || 0) + 1; salvar(); SOM.toca('nivel'); pinta(); };
const ABAS = [['abaAmu', 'Amuletos', () => ic('figa')], ['abaBichos', 'Bichos', () => ic('pata')], ['abaJogar', 'Jogar', () => ic('punho')], ['abaCamp', 'Base', () => mi('oca')], ['abaForja', 'Melhorias', () => ic('vida')]];
const est = n => [1, 2, 3].map(i => ic('estrela').replace('"ic"', i <= n ? '"ic"' : '"ic falta"')).join('');
const podeBicho = k => { const b = SAVE.bichos[k]; if (!b) return false; const c = custoBicho(b.n); return b.p >= c.p && SAVE.moedas >= c.m; };
const podeCamp = k => { const n = SAVE.camp[k] || 0, c = custoCamp(n); return n < CAMP[k].max && SAVE.toras >= c.t && SAVE.moedas >= c.m; };
const maxComp = () => SAVE.camp.toca >= 3 ? 2 : 1;
function pintaExtra() {
  const novo = { abaBichos: Object.keys(BICHO).some(podeBicho), abaCamp: Object.keys(CAMP).some(podeCamp), abaForja: Object.keys(META).some(k => SAVE.moedas >= custoMeta(SAVE.meta[k] || 0)), abaAmu: SAVE.eq.length < 3 && Object.keys(SAVE.amu).some(k => !SAVE.eq.includes(k)) };
  document.querySelector('nav').innerHTML = ABAS.map(([a, t, i]) => `<button data-aba="${a}" class="${a === abaAtual ? 'on' : novo[a] ? 'novo' : ''}">${i()}<span>${t}</span></button>`).join('');
  $('txtBichos').textContent = maxComp() > 1 ? 'Dois lutam ao seu lado. Pegadas vêm dos baús das fases.' : 'Um luta ao seu lado. Com a Toca no nível 3, são dois. Pegadas vêm dos baús das fases.';
  $('listaBichos').innerHTML = Object.entries(BICHO).map(([k, B]) => { const b = SAVE.bichos[k], eq = SAVE.comp.includes(k), c = b && custoBicho(b.n);
    return `<div class="linha ${b ? '' : 'nao'} ${eq ? 'eq' : ''}">${mi(k)}<span><strong>${B.nome}${b ? ' ' + b.n : ''}</strong><small>${B.txt}. ${b ? `Dano ${Math.round(B.dano * danoBicho(b.n))}. Pegadas ${b.p} de ${c.p}` : `Vença a fase ${B.abre}`}</small></span><div style="display:grid;gap:6px">${b ? `<button data-e="${k}">${eq ? 'Comigo' : 'Levar'}</button><button data-s="${k}" ${podeBicho(k) ? '' : 'disabled'}>${ic('moeda')} ${c.m}</button>` : ic('cadeado')}</div></div>`; }).join('');
  $('listaCamp').innerHTML = Object.entries(CAMP).map(([k, B]) => { const n = SAVE.camp[k] || 0, c = custoCamp(n), top = n >= B.max;
    return `<div class="linha">${mi(k === 'cerca' ? 'estaca' : k)}<span><strong>${B.nome} ${n || ''}</strong><small>${(top ? '' : n ? `Nível ${n + 1}: ` : 'Construir: ') + B.txt(top ? n : n + 1)}</small></span><button data-c="${k}" ${podeCamp(k) ? '' : 'disabled'}>${top ? 'Máximo' : `<span class="custo"><span>${ic('tora')} ${c.t}</span><span>${ic('moeda')} ${c.m}</span></span>`}</button></div>`; }).join('');
}
$('listaBichos').onclick = e => { const d = e.target.closest('button')?.dataset; if (!d) return;
  if (d.s && podeBicho(d.s)) { const b = SAVE.bichos[d.s], c = custoBicho(b.n); b.p -= c.p; SAVE.moedas -= c.m; b.n++; SOM.toca('nivel'); }
  if (d.e && !SAVE.comp.includes(d.e)) SAVE.comp = [d.e, ...SAVE.comp].slice(0, maxComp()); else if (d.e && SAVE.comp.length > 1) SAVE.comp = SAVE.comp.filter(k => k !== d.e);
  salvar(); G = null; pinta(); };
$('listaCamp').onclick = e => { const k = e.target.closest('[data-c]')?.dataset.c; if (!k || !podeCamp(k)) return; const c = custoCamp(SAVE.camp[k] || 0); SAVE.toras -= c.t; SAVE.moedas -= c.m; SAVE.camp[k] = (SAVE.camp[k] || 0) + 1; salvar(); SOM.toca('nivel'); const [x, y] = LOTE[k] || [0, 210]; if (k === 'toca') { G = null; } pinta(); aneis(x, y - 20, '#ffc928', 120); part(x, y, '#dcae5c', 16, 200, 7); };
$('bMapa').onclick = () => { const n = Math.max(FASES.length, Math.ceil(SAVE.fase / 3) * 3); $('mapaLista').innerHTML = Array.from({ length: n }, (_, i) => i + 1).map(i => `<button ${i > SAVE.fase ? 'disabled' : ''} data-f="${i}" class="${i === faseSel ? 'sel' : ''}" style="background:${['#1f6b4a', '#a8417f', '#2f7f86'][fase(i).b]}">${i}<small>${nomeFase(i)}</small><span class="est">${i > SAVE.fase ? ic('cadeado') : est(SAVE.estrelas[i] || 0)}</span></button>`).join(''); mostra('mapa', 1); };
$('mapaLista').onclick = e => { const f = e.target.closest('[data-f]')?.dataset.f; if (f) { faseSel = +f; mostra('mapa', 0); pinta(); } }; $('bFecha').onclick = () => mostra('mapa', 0);
// Baú da vitória: um tesouro da fase (o que falta vem primeiro) e pegadas
function abreBau() {
  const T = [], F = G.F, e = estrelas(G.perdidos), a = F.tes.find(i => !SAVE.amu[i]) || escolhe(F.tes); SAVE.estrelas[G.fase] = Math.max(SAVE.estrelas[G.fase] || 0, e);
  SAVE.amu[a] = (SAVE.amu[a] || 0) + 1; if (SAVE.amu[a] === 1 && SAVE.eq.length < 3) SAVE.eq.push(a); T.push({ h: ic(a), c: 'raro', q: 1, t: `${AMULETO[a].nome} (${AMULETO[a].txt(valorAmu(a, SAVE.amu[a]))})` });
  for (const k in BICHO) if (!SAVE.bichos[k] && G.fase >= BICHO[k].abre) { SAVE.bichos[k] = { n: 1, p: 0 }; T.push({ h: mi(k), c: 'ouro', q: 1, t: 'novo companheiro: ' + BICHO[k].nome }); }
  const meus = Object.keys(SAVE.bichos), q = {}; for (let i = 0; i < 2 + e; i++) { const k = i < 2 && SAVE.comp[0] ? SAVE.comp[0] : escolhe(meus); q[k] = (q[k] || 0) + 1; }
  for (const k in q) { SAVE.bichos[k].p += q[k]; T.push({ h: mi(k), c: '', q: q[k], t: `${q[k]} pegada${q[k] > 1 ? 's' : ''} de ${BICHO[k].nome}` }); } salvar(); return T;
}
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
