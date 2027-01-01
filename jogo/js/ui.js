'use strict';
const $ = i => document.getElementById(i), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const joy = { on: false, id: null, x: 0, y: 0 }, tecla = {};
let rodando = false, lvSel = SAVE.lv, faseSel = regiao(lvSel), avisoT = 0, dica = 0, abaAtual = 'abaJogar', qMini = 0;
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
const MAE = ['', 'A Árvore-mãe cresceu: fique perto para curar', 'A Árvore-mãe agora atira sementes', 'Sementes mais fortes', 'Árvore-mãe no máximo'];
function eventos() {
  while (EV.length) {
    const e = EV.shift();
    if (e.k === 'onda') { if (G.inf || !G.alvo) aviso(e.n > 1 ? 'Onda ' + e.n : 'Noite sem fim', 1.8); else if (e.n === 1) aviso(txtAlvo(G.lv) + (!SAVE.guia ? '. Arraste para andar' : ALVO[G.alvo.k].dica && G.lv < 16 ? '. ' + ALVO[G.alvo.k].dica : ''), 3.8); else aviso('Chegam mais invasores', 1.5); }
    if (e.k === 'chefe') { aviso(e.nome + ' chegou', 2.2); SOM.toca('estrondo'); SOM.intenso = true; }
    if (e.k === 'chefeMorto') { if (!e.mais) { SOM.intenso = false; aviso('Chefe derrotado', 2); } SOM.toca('vitoria'); if (G.inf) G.premios = [...(G.premios || []), daAmuleto()]; }
    if (e.k === 'fogueira') aviso(MAE[e.n], 2.4); if (e.k === 'furiaPronta') aviso('Fúria pronta', 1.2); if (e.k === 'renasceu') aviso(G.vidas > 1 ? `Restam ${G.vidas} corações` : G.vidas ? 'Último coração' : 'Sem corações: cuidado', 2.2); if (e.k === 'coracao') aviso('Você achou um coração', 2.2);
    if (e.k === 'lamina') { slots(); if (e.fundiu) aviso(`${ELEM[e.el].nome} subiu para o nível ${e.t}`, 1.5); }
    if (e.k === 'achou') aviso('Você achou: ' + e.nome, 2); if (e.k === 'msg') aviso(e.t, 2); if (e.k === 'chave') aviso('Chave da caverna', 2); if (e.k === 'mascateChegou') aviso('O mascate chegou: siga a seta verde', 2.6);
    if (e.k === 'guardiao') aviso(e.nome + ' veio socorrer a mata', 2.8);
    if (e.k === 'solto') aviso(e.nome + ' luta com você até o fim', 2.4); if (e.k === 'caverna') aviso('Sobreviva 40 segundos', 2.4);
    if (e.k === 'mascate' && rodando) abreMascate(e.l); if (e.k === 'relíquia') { const a = sorteiaArma(Math.random() < .3 ? 'lendaria' : 'rara'); mostraPremio('Tesouro da caverna', [daArma(a)]); }
    if (e.k === 'cartas' && rodando) abreCartas(); if (e.k === 'fim') fim(e.venceu);
  }
}
function slots() { const p = G.p; $('slots').innerHTML = Array.from({ length: p.slots }, (_, i) => { const l = p.lam[i]; return `<div>${l ? `<img alt="${ELEM[l.el].nome}" src="${lamUrl(l.el, l.t)}"><b>${l.t}</b>` : ''}</div>`; }).join(''); }
const cache = {}; const poe = (id, v, f) => { if (cache[id] !== v) { cache[id] = v; f($(id), v); } };
function hud(dt) {
  const ch = ehChefe(), esc = (e, v) => e.style.transform = `scaleX(${v})`, q = v => Math.round(v * 200) / 200;
  poe('ondaBar', q(G.cav ? G.cav.t / 40 : ch ? 1 : G.alvo && G.alvo.k !== 'c' ? Math.min(1, ALVO[G.alvo.k].v() / G.alvo.n) : Math.min(1, G.tOnda / CFG.durOnda)), esc); if ((qMini = (qMini + 1) % 12) === 0) minimapa(); const pg = perigo(); poe('perigo', G.cav || pg < .15 ? '' : 'Moedas x' + (1 + 1.8 * pg).toFixed(1).replace('.', ','), (e, v) => e.textContent = v); poe('chaves', G.chaves, (e, v) => e.innerHTML = v ? ic('chave') + ' ' + v : '');
  poe('ondaTxt', G.cav ? `Caverna: ${Math.ceil(G.cav.t)} s` : ch ? 'Chefe' : !G.alvo ? 'Onda ' + G.onda : G.alvo.k === 'c' ? `Chefe em ${Math.ceil(CFG.durOnda - G.tOnda)} s` : `${ALVO[G.alvo.k].cur} ${Math.min(G.alvo.n, ALVO[G.alvo.k].v())}/${G.alvo.n}${G.alvo.k === 'r' ? ' s' : ''}`, (e, v) => e.textContent = v);
  poe('vidas', G.vidas, (e, v) => e.innerHTML = Array.from({ length: Math.max(tem('fragil') ? 2 : CFG.vidas, v) }, (_, i) => mi('coracao').replace('"ic"', i < v ? '"ic"' : '"ic foi"')).join(''));
  const vm = vidaMata(); poe('mataBar', q(vm), esc); poe('mataTxt', `Mata ${Math.ceil(vm * 100)}%`, (e, v) => e.textContent = v); poe('mataV', vm < .4 ? 'ruim' : vm < .7 ? 'meio' : 'boa', (e, v) => e.className = v);
  poe('xpBar', q(G.xp / CFG.xp(G.nivel)), esc); poe('xpTxt', 'Nível ' + G.nivel, (e, v) => e.textContent = v);
  poe('hSemente', G.sementes, (e, v) => e.innerHTML = ic('semente') + ' ' + v); poe('hMoeda', Math.floor(G.moedas), (e, v) => e.innerHTML = ic('moeda') + ' ' + v);
  poe('furiaBar', q(G.furiaT > 0 ? G.furiaT / CFG.furiaDur : G.furia / 100), (e, v) => e.style.transform = `scaleY(${v})`); poe('bFuria', G.furia >= 100, (e, v) => e.classList.toggle('pronta', v));
  poe('chefe', !!G.chefe, (e, v) => e.hidden = !v); if (G.chefe) { poe('chefeNome', G.chefe.nome, (e, v) => e.textContent = v); poe('chefeBar', q(Math.max(0, G.chefe.vida / G.chefe.max)), esc); }
  if (avisoT > 0 && (avisoT -= dt) <= 0) $('aviso').classList.remove('on');
  if (!SAVE.guia) { if (dica === 0 && G.tocos.length && G.sementes > 0 && G.t > 6) { dica = 1; aviso('Passe por um toco para replantar', 3.2); } else if (dica === 1 && G.sementes >= 10) { dica = 2; aviso('Sementes de sobra? Leve à Árvore-mãe', 3.2); } else if (dica === 2 && G.lv > 1 && G.t > 20) { dica = 3; aviso('Toque nos ipês em flor: eles dão lâminas', 3.5); SAVE.guia = true; salvar(); } }
}

// ---------- partida ----------
function comeca(o) { mostra('menu', 0); mostra('fim', 0); mostra('pausa', 0); mostra('cartas', 0); mostra('hud', 1); EV.length = 0; IN.furia = false; solta(); SOM.intenso = false; novoJogo(o); G.op = o; cam.x = G.p.x; cam.y = G.p.y; slots(); rodando = true; }
function pausa() { rodando = false; solta(); mostra('pausa', 1); rotSom(); }
function volta() { mostra('pausa', 0); rodando = true; }
function abreCartas() {
  rodando = false; solta(); const L = sorteiaCartas(); $('cartasTit').textContent = G.altar ? 'O altar oferece' : 'Escolha uma carta';
  $('cartasLista').innerHTML = L.map(c => `<button class="carta ${c.rara ? 'rara' : ''}">${c.el ? `<img alt="" src="${lamUrl(c.el, c.t)}">` : ic(c.ic)}<span><strong>${c.nome}</strong><small>${c.txt}</small></span></button>`).join('');
  [...$('cartasLista').children].forEach((b, i) => b.onclick = () => { usaCarta(L[i]); slots(); if (G.filaCartas > 0) abreCartas(); else { mostra('cartas', 0); rodando = true; } });
  $('bTrocar').textContent = G.trocas ? `Trocar cartas (restam ${G.trocas})` : 'Sem trocas'; $('bTrocar').disabled = !G.trocas; mostra('cartas', 1);
}
$('bTrocar').onclick = () => { if (G.trocas) { G.trocas--; abreCartas(); } };
function daAmuleto() { const ids = Object.keys(AMULETO), novos = ids.filter(i => !SAVE.amu[i]), id = novos.length && Math.random() < .75 ? escolhe(novos) : escolhe(ids); SAVE.amu[id] = (SAVE.amu[id] || 0) + 1; if (SAVE.amu[id] === 1 && SAVE.eq.length < 3) SAVE.eq.push(id); salvar(); return id; }
const premioFase = lv => Math.round((18 + 7 * regiao(lv)) * (casa(lv) === POR_REGIAO ? 2.5 : 1));
function guarda(venceu) { const mult = 1 + G.pactos.reduce((s, k) => s + (PACTO[k].moedas || 0), 0), g = Math.round((G.moedas + (venceu && !G.inf ? premioFase(G.lv) * (G.lv < SAVE.lv ? .3 : 1) : 0)) * mult); SAVE.moedas += g; G.ganhoT = Math.round(G.toras * .25 * (venceu ? 1.5 : 1) * (tem('fome') ? 2 : 1)); SAVE.toras += G.ganhoT; SAVE.plantadas += G.plantadas; if (G.inf) SAVE.recInf = Math.max(SAVE.recInf, G.onda); salvar(); return g; }
function fim(venceu) {
  rodando = false; solta(); mostra('hud', 0); SOM.intenso = false; const rec = G.inf && G.onda > SAVE.recInf, g = guarda(venceu), feitas = venceu && !G.inf ? fazMissoes() : [], prem = venceu ? [] : G.premios || [], bau = venceu ? abreBau() : prem.map(i => ({ h: ic(i), c: 'ouro', q: 1, t: AMULETO[i].nome }));
  const E = venceu ? estrelasDe() : [], ne = E.filter(Boolean).length, lv = G.lv, A = G.alvo && ALVO[G.alvo.k];
  if (venceu) { SAVE.est[lv] = Math.max(SAVE.est[lv] || 0, ne); delete SAVE.ajuda[lv]; if (lv === SAVE.lv) SAVE.lv++; }
  else if (!G.inf && lv === SAVE.lv) SAVE.ajuda[lv] = Math.min(CFG.campanha.ajudaMax, (SAVE.ajuda[lv] || 0) + 1);
  salvar();
  $('fimTit').textContent = venceu ? `Fase ${lv} vencida` : rec ? 'Novo recorde' : G.motivo === 'mata' ? 'A mata caiu' : 'Não foi desta vez'; const s = Math.round(G.t);
  const L = [['Vida da mata', Math.ceil(vidaMata() * 100) + '%'], ['Moedas', '+' + g], ['Mudas', '+' + G.ganhoT]]; if (G.inf) L.unshift(['Onda', G.onda], ['Tempo', `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`]);
  const pr = !venceu && A ? `<p class="quase">${G.alvo.k === 'c' ? (G.chefe ? `O chefe ficou com ${Math.ceil(G.chefe.vida / G.chefe.max * 100)}% da vida` : 'O chefe ainda não tinha chegado') : `${A.cur}: ${Math.min(G.alvo.n, A.v())} de ${G.alvo.n}`}</p><p class="calma">Nada se perdeu: suas fases, moedas e melhorias estão guardadas.${SAVE.ajuda[lv] ? ` A mata vai ajudar: invasores ${Math.round(SAVE.ajuda[lv] * CFG.campanha.ajuda * 100)}% mais fracos.` : ''}</p>` : '';
  $('fimCorpo').innerHTML = (venceu ? `<div class="estG">${E.map((v, i) => `<i style="animation-delay:${.2 + i * .25}s">${ic('estrela').replace('"ic"', v ? '"ic"' : '"ic falta"')}<small>${['Venceu', 'Até 1 coração perdido', 'Mata com 70%'][i]}</small></i>`).join('')}</div>` : '') + pr + L.map(l => `<div><span>${l[0]}</span><span>${l[1]}</span></div>`).join('') + feitas.map(k => `<div class="mis" style="border:0">${ic('estrela')}<span>${MISSAO[k].txt}</span><span>+${premioMissao(G.fase)} ${ic('moeda')}</span></div>`).join('') + (bau.length ? `<div class="bauG">${bau.map((t, i) => `<div class="tile ${t.c}" style="animation-delay:${.9 + i * .18}s;border:3px solid var(--tinta);padding:0">${t.h}<b>x${t.q}</b></div>`).join('')}</div><p style="margin:4px 0">${bau.map(t => t.t).join(', ')}</p>` : '');
  $('bDeNovo').textContent = venceu ? 'Próxima fase' : 'Tentar de novo'; $('bDeNovo').onclick = () => { if (!venceu) return comeca(G.op); menu(); abreFicha(lv + 1); }; lvSel = venceu ? Math.min(SAVE.lv, lv + 1) : lv; mostra('fim', 1);
}
$('bFuria').addEventListener('pointerdown', e => { e.preventDefault(); if (rodando) IN.furia = true; });
$('bPausa').onclick = pausa; $('bVoltar').onclick = volta; $('bSair').onclick = () => { guarda(false); menu(); }; $('bMenu').onclick = menu;

// ---------- menu ----------
function menu() { rodando = false; EV.length = 0; for (const i of ['hud', 'fim', 'pausa', 'cartas', 'ficha', 'prep', 'mascate', 'premio']) mostra(i, 0); mostra('menu', 1); window.NUVEM?.assenta(); aba('abaJogar'); }
function aba(a) { verCamp = a === 'abaCamp'; for (const i of ['abaJogar', 'abaForja', 'abaAmu', 'abaBichos', 'abaCamp', 'abaArmas', 'abaAlbum', 'abaLoja']) mostra(i, i === a); abaAtual = a; pinta(); if (a === 'abaJogar') centra(); }
function pinta() {
  $('mMoedas').innerHTML = ic('moeda') + ' ' + SAVE.moedas; $('mToras').innerHTML = ic('muda') + ' ' + SAVE.toras; rotSom(); lvSel = Math.max(1, Math.min(SAVE.lv, lvSel)); faseSel = regiao(lvSel);
  pintaMapa(); pintaSalvo(); mostra('bInf', SAVE.lv > POR_REGIAO); $('bInf').innerHTML = `Noite sem fim${SAVE.recInf ? `<small>recorde: onda ${SAVE.recInf}</small>` : ''}`;
  if (!G || !G.vitrine || G.fase !== faseSel) { novoJogo({ fase: faseSel, vitrine: true }); G.p.lam = ['aco', 'fogo', 'gelo', 'raio'].map(el => ({ el, t: 3 })); G.p.y = 112; }
  $('listaMeta').innerHTML = Object.entries(META).map(([k, m]) => { const n = SAVE.meta[k] || 0, c = custoMeta(n); return `<div class="linha">${ic(m.ic)}<span><strong>${m.nome} ${n}</strong><small>${n ? m.txt(n) : 'Ainda sem bônus'}. Próximo: ${m.txt(n + 1)}</small></span><button data-m="${k}" ${SAVE.moedas < c ? 'disabled' : ''}>${ic('moeda')} ${c}</button></div>`; }).join('');
  $('listaAmu').innerHTML = Object.entries(AMULETO).map(([k, a]) => { const n = SAVE.amu[k] || 0, eq = SAVE.eq.includes(k); return `<div class="linha ${n ? '' : 'nao'} ${eq ? 'eq' : ''}">${ic(k)}<span><strong>${a.nome}${n ? ' ' + n : ''}</strong><small>${a.txt(valorAmu(k, n || 1))}</small></span><button data-a="${k}" ${!n || (!eq && SAVE.eq.length >= 3) ? 'disabled' : ''}>${!n ? 'Falta' : eq ? 'Tirar' : 'Equipar'}</button></div>`; }).join('');
  pintaExtra();
}
$('listaMeta').onclick = e => { const k = e.target.closest('[data-m]')?.dataset.m; if (!k) return; const c = custoMeta(SAVE.meta[k] || 0); if (SAVE.moedas < c) return; SAVE.moedas -= c; SAVE.meta[k] = (SAVE.meta[k] || 0) + 1; salvar(); SOM.toca('nivel'); pinta(); };
const ABAS = [['abaAmu', 'Coleção', () => ic('livro')], ['abaBichos', 'Bichos', () => ic('pata')], ['abaJogar', 'Jogar', () => ic('punho')], ['abaCamp', 'Base', () => mi('oca')], ['abaLoja', 'Loja', () => ic('loja')]], SUB = { col: [['abaAmu', 'Amuletos'], ['abaArmas', 'Armas'], ['abaAlbum', 'Álbum']], base: [['abaCamp', 'Construir'], ['abaForja', 'Melhorias']] }, PAI = { abaArmas: 'abaAmu', abaAlbum: 'abaAmu', abaForja: 'abaCamp' };
const est = n => [1, 2, 3].map(i => ic('estrela').replace('"ic"', i <= n ? '"ic"' : '"ic falta"')).join('');
const podeBicho = k => { const b = SAVE.bichos[k]; if (!b) return false; const c = custoBicho(b.n); return b.p >= c.p && SAVE.moedas >= c.m; };
const podeCamp = k => { const n = SAVE.camp[k] || 0, c = custoCamp(n); return n < CAMP[k].max && SAVE.toras >= c.t && SAVE.moedas >= c.m; };
const maxComp = () => SAVE.camp.toca >= 3 ? 2 : 1;
// ---------- armas, baús, loja, álbum ----------
const icArma = k => ICONE[k] ? ic(k) : `<img class="ic" alt="" src="${lamUrl(ARMA[k].el, 1)}">`;
const sorteiaArma = r => { const L = Object.keys(ARMA).filter(k => ARMA[k].r === r), n = L.filter(k => !SAVE.armas[k]); return escolhe(n.length ? n : L); };
function daArma(k) { SAVE.armas[k] = (SAVE.armas[k] || 0) + 1; salvar(); return { h: icArma(k), c: COR_R[ARMA[k].r], q: 1, t: `${ARMA[k].nome} (${NOME_R[ARMA[k].r].toLowerCase()}): ${SAVE.armas[k] > 1 ? 'subiu para o nível ' + SAVE.armas[k] : ARMA[k].txt}` }; }
const daPegadas = (k, n) => { SAVE.bichos[k].p += n; return { h: mi(k), c: '', q: n, t: `${n} pegadas de ${BICHO[k].nome}` }; };
function abreBauLoja(t) {
  const T = [], meus = Object.keys(SAVE.bichos);
  if (t === 'lenda') T.push(daArma(sorteiaArma(Math.random() < .2 ? 'lendaria' : 'rara')), daPegadas(escolhe(meus), 6));
  else for (let i = 0; i < 3; i++) { const r = Math.random(); if (r < .01) T.push(daArma(sorteiaArma('lendaria'))); else if (r < .05) T.push(daArma(sorteiaArma('rara'))); else if (r < .2) T.push(daArma(sorteiaArma('comum'))); else if (r < .65) T.push(daPegadas(escolhe(meus), 3)); else { const n = 12 + (Math.random() * 9 | 0); SAVE.toras += n; T.push({ h: ic('muda'), c: '', q: n, t: n + ' mudas' }); } }
  salvar(); mostraPremio(BAU[t].nome, T);
}
let voltaPremio = false;
const tiles = T => `<div class="bauG">${T.map((t, i) => `<div class="tile ${t.c}" style="animation-delay:${.4 + i * .18}s">${t.h}<b>x${t.q}</b></div>`).join('')}</div><p>${T.map(t => t.t).join('<br>')}</p>`;
function mostraPremio(tit, T) { voltaPremio = rodando; rodando = false; solta(); $('premioTit').textContent = tit; $('premioCorpo').innerHTML = mi('bau').replace('ic', 'bau') + tiles(T); SOM.toca('vitoria'); mostra('premio', 1); }
$('bPremio').onclick = () => { mostra('premio', 0); if (voltaPremio) rodando = true; else pinta(); };
function fazMissoes() { const f = G.fase, ja = SAVE.mis[f] = SAVE.mis[f] || [], n = missoes(f).filter(k => !ja.includes(k) && MISSAO[k].ok()); ja.push(...n); SAVE.moedas += n.length * premioMissao(f); if (n.length && ja.length === 3) SAVE.baus++; salvar(); return n; }
function abreMascate(l) {
  rodando = false; solta(); const oferta = l.oferta = l.oferta || [...VENDA].sort(() => Math.random() - .5).slice(0, 4), preco = v => Math.round(v.p * (1 + .12 * ciclo()));
  const pintaM = () => { $('mascTxt').innerHTML = `Suas moedas nesta partida: ${ic('moeda')} ${Math.floor(G.moedas)}`; $('mascLista').innerHTML = oferta.map((v, i) => `<button class="venda" data-v="${i}" ${l.comprados.includes(v.id) || G.moedas < preco(v) ? 'disabled' : ''}>${ic(v.ic)}<span><strong>${v.nome}</strong><small>${v.txt}</small></span><b>${l.comprados.includes(v.id) ? 'Levou' : ic('moeda') + ' ' + preco(v)}</b></button>`).join(''); };
  $('mascLista').onclick = e => { const v = oferta[e.target.closest('[data-v]')?.dataset.v]; if (!v || l.comprados.includes(v.id) || G.moedas < preco(v)) return; G.moedas -= preco(v); l.comprados.push(v.id); G.comprou = true; v.f(); SOM.toca('moeda'); slots(); pintaM(); };
  pintaM(); mostra('mascate', 1);
}
$('bFechaMasc').onclick = () => { mostra('mascate', 0); G.p.inv = Math.max(G.p.inv, .8); rodando = true; };
function pintaPrep() {
  const ja = SAVE.mis[faseSel] || []; $('prepTit').textContent = nomeFase(faseSel);
  $('prepMis').innerHTML = missoes(faseSel).map(k => `<div class="mis ${ja.includes(k) ? '' : 'nao'}">${ic('estrela')}<span>${MISSAO[k].txt}</span><span>${ja.includes(k) ? 'Feita' : `${ic('moeda')} ${premioMissao(faseSel)}`}</span></div>`).join('') + `<p class="peq">${ja.length === 3 ? 'Todas feitas' : 'As três juntas dão um Baú da Mata'}</p>`;
  $('prepPac').innerHTML = Object.entries(PACTO).map(([k, P]) => `<button class="pac ${SAVE.pactos.includes(k) ? 'on' : ''}" aria-pressed="${SAVE.pactos.includes(k)}" data-p="${k}"><span><strong>${P.nome}</strong><small>${P.txt}</small><small>Ganhe ${P.da}</small></span><i></i></button>`).join('');
}
$('bPrep').onclick = () => { pintaPrep(); mostra('prep', 1); }; $('bFechaPrep').onclick = () => { mostra('prep', 0); pintaColecao(); };
$('prepPac').onclick = e => { const k = e.target.closest('[data-p]')?.dataset.p; if (!k) return; SAVE.pactos = SAVE.pactos.includes(k) ? SAVE.pactos.filter(i => i !== k) : [...SAVE.pactos, k]; salvar(); pintaPrep(); };
const SKURL = {}; const skinUrl = k => SKURL[k] || (SKURL[k] = (() => { const s = SAVE.skin; SAVE.skin = k; const a = document.createElement('canvas'); a.width = a.height = 128; const c = a.getContext('2d'); c.translate(64, 116); c.scale(1.15, 1.15); curupira(c, .4, false, 1, false); SAVE.skin = s; return a.toDataURL(); })());
function pintaColecao() {
  $('bPrep').textContent = SAVE.pactos.length ? `${SAVE.pactos.length} pacto${SAVE.pactos.length > 1 ? 's' : ''} e missões` : 'Pactos e missões';
  const tile = (h, c, o = '') => `<div class="tile ${c} ${o}">${h}</div>`, m = p => `${ic('moeda')} ${p}`;
  $('listaArmas').innerHTML = Object.entries(ARMA).map(([k, A]) => { const n = SAVE.armas[k]; return `<div class="linha ${n ? '' : 'nao'}">${tile(icArma(k), COR_R[A.r])}<span><strong>${A.nome}${n > 1 ? ' ' + n : ''}</strong><small>${NOME_R[A.r]}. ${A.txt}</small></span><button data-arma="${k}" ${n ? '' : 'disabled'} ${SAVE.arma === k ? 'style="background:#7be08a"' : ''}>${!n ? 'Falta' : SAVE.arma === k ? 'Em uso' : 'Usar'}</button></div>`; }).join('');
  const arte = { criaturas: mi, lugares: k => mi(k === 'preso' ? 'jaula' : k), tesouros: ic, armas: icArma, bichos: mi }, nome = { criaturas: k => NOME_INI[k], lugares: k => LOCAL[k].nome, tesouros: k => AMULETO[k].nome, armas: k => ARMA[k].nome, bichos: k => BICHO[k].nome };
  $('listaAlbum').innerHTML = Object.entries(PAGINA).map(([k, P]) => { const n = P.ids.filter(P.tem).length, ok = n === P.ids.length; return `<div class="pag ${ok ? 'ok' : ''}"><strong>${P.nome} ${n}/${P.ids.length}</strong><p>${ok ? 'Bônus ativo' : 'Bônus'}: ${P.bonus}</p><div>${P.ids.map(i => `<div>${tile(arte[k](i), P.tem(i) ? 'raro' : '', P.tem(i) ? '' : 'falta')}${P.tem(i) ? nome[k](i) : '???'}</div>`).join('')}</div></div>`; }).join('');
  $('listaLoja').innerHTML = '<h3>Baús</h3>' + Object.entries(BAU).map(([k, B]) => { const gr = k === 'mata' && SAVE.baus > 0; return `<div class="linha">${mi('bau')}<span><strong>${B.nome}${gr ? ` (${SAVE.baus} grátis)` : ''}</strong><small>${B.txt}</small></span><button data-bau="${k}" ${gr || SAVE.moedas >= B.p ? '' : 'disabled'}>${gr ? 'Abrir' : m(B.p)}</button></div>`; }).join('')
    + '<h3>Visuais</h3>' + Object.entries(SKIN).map(([k, K]) => { const t = SAVE.skins.includes(k); return `<div class="linha"><img class="ic" alt="" src="${skinUrl(k)}"><span><strong>${K.nome}</strong></span><button data-skin="${k}" ${t || SAVE.moedas >= K.p ? '' : 'disabled'} ${SAVE.skin === k ? 'style="background:#7be08a"' : ''}>${SAVE.skin === k ? 'Em uso' : t ? 'Usar' : m(K.p)}</button></div>`; }).join('')
    + '<h3>Enfeites da base</h3>' + Object.entries(DECOR).map(([k, K]) => { const t = SAVE.decor.includes(k); return `<div class="linha">${k === 'bandeira' ? ic('fita') : mi(k)}<span><strong>${K.nome}</strong><small>${K.txt}</small></span><button data-decor="${k}" ${t || SAVE.moedas < K.p ? 'disabled' : ''}>${t ? 'Na base' : m(K.p)}</button></div>`; }).join('');
}
$('listaArmas').onclick = e => { const k = e.target.closest('[data-arma]')?.dataset.arma; if (k && SAVE.armas[k]) { SAVE.arma = k; salvar(); pinta(); } };
$('listaLoja').onclick = e => { const d = e.target.closest('button')?.dataset; if (!d) return; const paga = p => SAVE.moedas >= p && (SAVE.moedas -= p, true);
  if (d.bau) { if (d.bau === 'mata' && SAVE.baus > 0) SAVE.baus--; else if (!paga(BAU[d.bau].p)) return; abreBauLoja(d.bau); }
  if (d.skin) { if (!SAVE.skins.includes(d.skin)) { if (!paga(SKIN[d.skin].p)) return; SAVE.skins.push(d.skin); SOM.toca('nivel'); } SAVE.skin = d.skin; }
  if (d.decor && !SAVE.decor.includes(d.decor) && paga(DECOR[d.decor].p)) { SAVE.decor.push(d.decor); SOM.toca('nivel'); } salvar(); pinta(); };
function pintaExtra() {
  const novo = { abaBichos: Object.keys(BICHO).some(podeBicho), abaLoja: SAVE.baus > 0, abaCamp: Object.keys(CAMP).some(podeCamp) || Object.keys(META).some(k => SAVE.moedas >= custoMeta(SAVE.meta[k] || 0)), abaForja: Object.keys(META).some(k => SAVE.moedas >= custoMeta(SAVE.meta[k] || 0)), abaAmu: SAVE.eq.length < 3 && Object.keys(SAVE.amu).some(k => !SAVE.eq.includes(k)) };
  document.querySelector('nav').innerHTML = ABAS.map(([a, t, i]) => `<button data-aba="${a}" class="${a === (PAI[abaAtual] || abaAtual) ? 'on' : novo[a] ? 'novo' : ''}">${i()}<span>${t}</span></button>`).join('');
  document.querySelectorAll('.sub').forEach(s => s.innerHTML = SUB[s.dataset.g].map(([a, t]) => `<button data-aba="${a}" class="${a === abaAtual ? 'on' : ''}">${t}</button>`).join(''));
  pintaColecao();
  $('txtCamp').textContent = 'Cada partida rende mudas. Com elas a base cresce e ajuda na luta.' + (SAVE.plantadas ? ` Você já replantou ${SAVE.plantadas} árvores.` : '');
  $('txtBichos').textContent = maxComp() > 1 ? 'Dois lutam ao seu lado. Pegadas vêm dos baús das fases.' : 'Um luta ao seu lado. Com a Toca no nível 3, são dois. Pegadas vêm dos baús das fases.';
  $('listaBichos').innerHTML = Object.entries(BICHO).map(([k, B]) => { const b = SAVE.bichos[k], eq = SAVE.comp.includes(k), c = b && custoBicho(b.n);
    return `<div class="linha ${b ? '' : 'nao'} ${eq ? 'eq' : ''}">${mi(k)}<span><strong>${B.nome}${b ? ' ' + b.n : ''}</strong><small>${B.txt}. ${b ? `Dano ${Math.round(B.dano * danoBicho(b.n))}. Pegadas ${b.p} de ${c.p}` : `Vença a fase ${B.abre}`}</small></span><div style="display:grid;gap:6px">${b ? `<button data-e="${k}">${eq ? 'Comigo' : 'Levar'}</button><button data-s="${k}" ${podeBicho(k) ? '' : 'disabled'}>${ic('moeda')} ${c.m}</button>` : ic('cadeado')}</div></div>`; }).join('');
  $('listaCamp').innerHTML = Object.entries(CAMP).map(([k, B]) => { const n = SAVE.camp[k] || 0, c = custoCamp(n), top = n >= B.max;
    return `<div class="linha">${mi(k === 'cerca' ? 'estaca' : k)}<span><strong>${B.nome} ${n || ''}</strong><small>${(top ? '' : n ? `Nível ${n + 1}: ` : 'Construir: ') + B.txt(top ? n : n + 1)}</small></span><button data-c="${k}" ${podeCamp(k) ? '' : 'disabled'}>${top ? 'Máximo' : `<span class="custo"><span>${ic('muda')} ${c.t}</span><span>${ic('moeda')} ${c.m}</span></span>`}</button></div>`; }).join('');
}
$('listaBichos').onclick = e => { const d = e.target.closest('button')?.dataset; if (!d) return;
  if (d.s && podeBicho(d.s)) { const b = SAVE.bichos[d.s], c = custoBicho(b.n); b.p -= c.p; SAVE.moedas -= c.m; b.n++; SOM.toca('nivel'); }
  if (d.e && !SAVE.comp.includes(d.e)) SAVE.comp = [d.e, ...SAVE.comp].slice(0, maxComp()); else if (d.e && SAVE.comp.length > 1) SAVE.comp = SAVE.comp.filter(k => k !== d.e);
  salvar(); G = null; pinta(); };
$('listaCamp').onclick = e => { const k = e.target.closest('[data-c]')?.dataset.c; if (!k || !podeCamp(k)) return; const c = custoCamp(SAVE.camp[k] || 0); SAVE.toras -= c.t; SAVE.moedas -= c.m; SAVE.camp[k] = (SAVE.camp[k] || 0) + 1; salvar(); SOM.toca('nivel'); const [x, y] = LOTE[k] || [0, 210]; if (k === 'toca') { G = null; } pinta(); aneis(x, y - 20, '#ffc928', 120); part(x, y, '#dcae5c', 16, 200, 7); };

// ---------- mapa de fases ----------
const ALT = 104, TOPO = 190, PE = 330, LARG = 360; let mapaFeito = '';
const casaX = lv => LARG / 2 + Math.sin(lv * .95) * 104, totalMapa = () => Math.max(TOTAL, regiao(SAVE.lv) * POR_REGIAO), casaY = lv => TOPO + (totalMapa() - lv) * ALT + (regiao(totalMapa()) - regiao(lv)) * 70;
const ARVURL = {}; const arvUrl = (b, i) => ARVURL[b + '' + i] || (ARVURL[b + '' + i] = (() => { const s = i === 9 ? IPE : ARV[b][i], a = document.createElement('canvas'); a.width = s.w; a.height = s.h; a.getContext('2d').drawImage(s.a, 0, 0, s.w, s.h); return a.toDataURL(); })());
function pintaMapa() {
  const chave = SAVE.lv + JSON.stringify(SAVE.est) + SAVE.skin; if (chave === mapaFeito) return; mapaFeito = chave;
  const T = totalMapa(), H = casaY(1) + PE, cam = a => a.map((lv, i) => { const x = casaX(lv), y = casaY(lv); if (!i) return `M${x} ${y}`; const x0 = casaX(a[i - 1]), y0 = casaY(a[i - 1]), m = (y + y0) / 2; return `C${x0} ${m} ${x} ${m} ${x} ${y}`; }).join(''), todos = Array.from({ length: T }, (_, i) => i + 1), h = [];
  for (let R = 1; R <= regiao(T); R++) {
    const b = fase(R).b, a = (R - 1) * POR_REGIAO + 1, y1 = R === 1 ? H : casaY(a) + 105, y0 = R === regiao(T) ? 0 : casaY(a + POR_REGIAO) + 105, off = a > SAVE.lv;
    h.push(`<section class="faixa ${off ? 'off' : ''}" style="top:${y0}px;height:${y1 - y0}px;background:${BIOMA[b].chao}">`);
    for (let k = 0; k < 26; k++) { const y = 80 + k * (y1 - y0 - 80) / 26, r = hash(R * 31 + k, 5), lado = k % 2 ? 1 : -1, yy = y0 + y, lp = todos.reduce((m, l) => Math.abs(casaY(l) - yy) < Math.abs(casaY(m) - yy) ? l : m, a), cx = casaX(lp) - LARG / 2, x = lado * (cx * lado + 92 + r * 90); h.push(`<img alt="" src="${arvUrl(b, fase(R).ipes && k % 4 === 0 ? 9 : hash(k, R) * 3 | 0)}" style="left:calc(50% + ${Math.round(x)}px);top:${Math.round(y)}px;z-index:${k}">`); }
    h.push('</section>');
  }
  h.push(`<div class="meio"><svg width="${LARG}" height="${H}" aria-hidden="true"><path d="${cam(todos)}" class="t1"/><path d="${cam(todos)}" class="t2"/><path d="${cam(todos.slice(0, Math.min(T, SAVE.lv)))}" class="t3"/></svg>`);
  for (let R = 1; R <= regiao(T); R++) h.push(`<h2 class="placa" style="top:${casaY((R - 1) * POR_REGIAO + 1) + 56}px">${nomeFase(R)}</h2>`);
  for (const lv of todos) { const chefe = casa(lv) === POR_REGIAO, F = fase(regiao(lv)), at = lv === SAVE.lv, off = lv > SAVE.lv; h.push(`<button class="casa ${chefe ? 'chefao' : ''} ${at ? 'atual' : off ? 'off' : 'feita'}" data-lv="${lv}" ${off ? 'disabled' : ''} aria-label="Fase ${lv}${off ? ', bloqueada' : ''}" style="left:${casaX(lv)}px;top:${casaY(lv)}px">${at ? `<img class="eu" alt="" src="${skinUrl(SAVE.skin)}">` : ''}${chefe ? mi(F.chefe) : ''}<b>${lv}</b>${off || at ? '' : `<span class="est">${est(SAVE.est[lv] || 0)}</span>`}</button>`); }
  h.push('</div>'); $('trilha').style.height = H + 'px'; $('trilha').innerHTML = h.join('');
}
function centra() { $('mapa').scrollTop = casaY(Math.min(SAVE.lv, lvSel)) - $('mapa').clientHeight * .56; }
function pintaSalvo() {
  const e = NUVEM.estado, lendo = e === 'lendo'; $('bJogar').disabled = lendo; $('bJogar').textContent = lendo ? 'Buscando progresso' : `Jogar fase ${SAVE.lv}`;
  const t = e === 'ok' ? 'Progresso salvo na sua conta' : lendo ? '' : e === 'erro' || e === 'lento' ? 'Sem conexão com a conta. Salvo só neste aparelho' : localOk ? 'Progresso salvo neste aparelho' : 'Este navegador não guarda o progresso'; $('salvo').textContent = t; $('salvo').className = e === 'ok' || (e === 'sem' && localOk) ? '' : 'alerta';
}
function voltaDaNuvem() { lvSel = SAVE.lv; mapaFeito = ''; G = null; menu(); }
function abreFicha(lv) {
  lvSel = lv; faseSel = regiao(lv); const F = fase(faseSel), a = alvoDe(lv), n = SAVE.est[lv] || 0, aj = SAVE.ajuda[lv] || 0;
  $('fichaTit').textContent = 'Fase ' + lv; $('fichaReg').textContent = nomeFase(faseSel) + (faseSel > 1 ? '. ' + F.txt : '');
  $('fichaAlvo').innerHTML = (a.k === 'c' ? mi(F.chefe) : a.k === 'f' ? mi('motosserra') : a.k === 'e' ? mi('lenhador') : a.k === 'a' ? mi('bau') : ic(ALVO[a.k].ic)) + `<strong>${txtAlvo(lv)}</strong>${ALVO[a.k].dica ? `<small>${ALVO[a.k].dica}</small>` : ''}`;
  $('fichaEst').innerHTML = ['Vença a fase', 'Perca no máximo 1 coração', 'Termine com a mata em 70% ou mais'].map((t, i) => `<div class="mis ${i < n ? '' : 'nao'}">${ic('estrela')}<span>${t}</span><span></span></div>`).join('');
  $('fichaPre').innerHTML = `Prêmio: ${ic('moeda')} ${Math.round(premioFase(lv) * (lv < SAVE.lv ? .3 : 1))}` + (a.k === 'c' ? F.tes.map(i => ` ${ic(i)}`).join('') : '') + (aj ? `<br>Ajuda da mata: invasores ${Math.round(aj * CFG.campanha.ajuda * 100)}% mais fracos` : '');
  pintaColecao(); mostra('ficha', 1);
}
$('mapa').onclick = e => { const b = e.target.closest('[data-lv]'); if (b && !b.disabled && NUVEM.pronta()) abreFicha(+b.dataset.lv); };
$('bFechaFicha').onclick = () => mostra('ficha', 0); $('bComeca').onclick = () => { mostra('ficha', 0); comeca({ lv: lvSel }); };
// Baú da vitória: um tesouro da fase (o que falta vem primeiro) e pegadas
function abreBau() {
  const T = [], F = G.F, e = estrelasDe().filter(Boolean).length, chefe = G.alvo?.k === 'c', nova = G.lv === SAVE.lv;
  if (chefe) { const a = F.tes.find(i => !SAVE.amu[i]) || escolhe(F.tes); SAVE.amu[a] = (SAVE.amu[a] || 0) + 1; if (SAVE.amu[a] === 1 && SAVE.eq.length < 3) SAVE.eq.push(a); T.push({ h: ic(a), c: 'raro', q: 1, t: `${AMULETO[a].nome} (${AMULETO[a].txt(valorAmu(a, SAVE.amu[a]))})` }); }
  if (chefe && nova) { SAVE.baus++; T.push({ h: mi('bau'), c: 'ouro', q: 1, t: 'um Baú da Mata para abrir na loja' }); }
  for (const k in BICHO) if (!SAVE.bichos[k] && G.lv >= BICHO[k].abre) { SAVE.bichos[k] = { n: 1, p: 0 }; T.push({ h: mi(k), c: 'ouro', q: 1, t: 'novo companheiro: ' + BICHO[k].nome }); }
  const meus = Object.keys(SAVE.bichos), q = {}; for (let i = 0; i < (chefe ? 2 + e : nova ? 1 : 0); i++) { const k = i < 2 && SAVE.comp[0] ? SAVE.comp[0] : escolhe(meus); q[k] = (q[k] || 0) + 1; }
  if (tem('chefao')) { const k = SAVE.comp[0]; q[k] = (q[k] || 0) + 4; } if (tem('pressa') && chefe) { SAVE.baus++; T.push({ h: mi('bau'), c: 'ouro', q: 1, t: 'mais um Baú da Mata, pelo pacto' }); }
  for (const k in q) { SAVE.bichos[k].p += q[k]; T.push({ h: mi(k), c: '', q: q[k], t: `${q[k]} pegada${q[k] > 1 ? 's' : ''} de ${BICHO[k].nome}` }); } salvar(); return T;
}
$('listaAmu').onclick = e => { const k = e.target.closest('[data-a]')?.dataset.a; if (!k || !SAVE.amu[k]) return; if (SAVE.eq.includes(k)) SAVE.eq = SAVE.eq.filter(i => i !== k); else if (SAVE.eq.length < 3) SAVE.eq.push(k); salvar(); pinta(); };
$('menu').onclick = e => { const a = e.target.closest('[data-aba]')?.dataset.aba; if (a) aba(a); };
$('bJogar').onclick = () => abreFicha(SAVE.lv); $('bInf').onclick = () => comeca({ fase: 1, inf: true });
function rotSom() { $('bSom').innerHTML = ic(SAVE.mudo ? 'mudo' : 'som'); $('bSom2').textContent = SAVE.mudo ? 'Ligar som' : 'Desligar som'; }
$('bSom').onclick = $('bSom2').onclick = () => { SOM.mudo(!SAVE.mudo); rotSom(); };

// ---------- laço ----------
let ant = performance.now(), lento = 0;
function laco(t) {
  requestAnimationFrame(laco); const dt = Math.min(.05, Math.max(0, (t - ant) / 1000)); ant = t; if (window.TESTE) return;
  // celular fraco: baixa a resolução em vez de travar
  lento = Math.max(0, lento + (dt > .024 ? 1 : -.5)); if (lento > 50 && nitidez > 1) { nitidez -= .5; lento = 0; tamanho(); }
  if (abaAtual === 'abaJogar' && !$('menu').hidden) return; // o mapa cobre a tela
  if (rodando || G.vitrine) { const n = dt > .025 ? 2 : 1; for (let i = 0; i < n && (rodando || G.vitrine); i++) { passo(dt / n); eventos(); } if (rodando) hud(dt); }
  desenha(dt);
}
menu(); requestAnimationFrame(laco); NUVEM.inicia();
