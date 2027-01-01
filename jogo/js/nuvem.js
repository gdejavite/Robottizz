'use strict';
// Guarda o progresso na conta de quem joga (banco de dados da página). Sem banco, vale só o aparelho.
// Regra de conflito: se este aparelho continuou da última versão da conta, ele manda; senão vale a conta, a não ser que aqui se tenha chegado a uma fase mais alta.
window.NUVEM = {
  estado: window.claude?.use ? 'lendo' : 'sem', doc: null, suja: false, gravando: false, timer: 0, falhas: 0,
  pronta() { return this.estado !== 'lendo'; },
  muda(e) { this.estado = e; if (typeof pintaSalvo === 'function') pintaSalvo(); },
  async inicia() {
    if (this.estado !== 'lendo') return;
    setTimeout(() => { if (this.estado === 'lendo') this.muda('lento'); }, 9000); // não prende quem quer jogar
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = db && user && await user.id();
      if (!id) return this.muda('sem');
      this.doc = db.doc(`data/users/${id}/save`); await this.le();
    } catch { this.muda('erro'); }
  },
  async le() {
    let s; for (let i = 0; i < 4; i++) { try { s = await this.doc.get(); if (!s.metadata?.fromCache) break; } catch (e) { if (i === 3) throw e; } s = null; await new Promise(r => setTimeout(r, 700 * (i + 1))); }
    if (!s) return this.muda('erro'); // sem resposta confirmada: nunca grava por cima
    let c = null; if (s.exists) try { c = JSON.parse(s.data().save); } catch {}
    this.lida = true;
    if (c && SAVE.base !== c.em && !(SAVE.lv > c.lv)) {
      if (typeof rodando !== 'undefined' && (rodando || !$('pausa').hidden || !$('cartas').hidden)) { this.espera = c; this.muda('ok'); return; } // troca quando a partida acabar
      this.aplica(c);
    } else if (SAVE.em && (!c || SAVE.em !== c.em)) this.agenda();
    this.muda('ok');
  },
  aplica(c) { this.espera = null; c.base = c.em; carrega(c); guardaLocal(); if (typeof voltaDaNuvem === 'function') voltaDaNuvem(); },
  // chamada ao voltar para o menu
  assenta() { const c = this.espera; if (!c) return; if (SAVE.lv > c.lv) { this.espera = null; this.agenda(); } else this.aplica(c); },
  agenda() { this.suja = true; if (!this.lida || this.espera) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.grava(), 500); },
  async grava() {
    if (!this.lida || this.espera || this.gravando || !this.suja) return; clearTimeout(this.timer); this.gravando = true; this.suja = false; const em = SAVE.em = SAVE.em || Date.now();
    try { await this.doc.set({ save: JSON.stringify({ ...SAVE, base: em }), em }); SAVE.base = em; guardaLocal(); this.falhas = 0; this.muda('ok'); }
    catch { this.suja = true; this.falhas++; this.muda('erro'); if (this.falhas < 6) this.timer = setTimeout(() => this.grava(), 2000 * this.falhas); }
    this.gravando = false; if (this.suja && !this.falhas) this.grava();
  },
};
addEventListener('pagehide', () => NUVEM.grava());
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (rodando) pausa(); NUVEM.grava(); });
