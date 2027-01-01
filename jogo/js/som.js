'use strict';
// Sons e um baião de fundo, tudo sintetizado: nenhum arquivo para baixar.
const SOM = (() => {
  let a, g, ruido, prox = 0, passo = 0, timer, intenso = false; const ult = {};
  function ligar() {
    if (a) { if (a.state !== 'running') a.resume().catch(() => {}); return; }
    try {
      a = new (window.AudioContext || window.webkitAudioContext)(); g = a.createGain(); g.gain.value = SAVE.mudo ? 0 : .5; g.connect(a.destination);
      ruido = a.createBuffer(1, a.sampleRate * .4, a.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      prox = a.currentTime + .1; timer = setInterval(musica, 60);
    } catch { a = null; }
  }
  function tom(f0, f1, dur, vol, tipo = 'triangle', t = a.currentTime) {
    const o = a.createOscillator(), v = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(v).connect(g); o.start(t); o.stop(t + dur);
  }
  function chi(dur, vol, freq, tipo = 'bandpass', t = a.currentTime) {
    const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.value = freq;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(v).connect(g); s.start(t); s.stop(t + dur);
  }
  const BAIXO = [110, 0, 0, 110, 0, 0, 165, 0, 98, 0, 0, 98, 0, 0, 147, 0], MEL = [440, 0, 523, 0, 587, 523, 0, 440, 392, 0, 440, 0, 330, 0, 392, 0, 440, 0, 523, 0, 659, 587, 0, 523, 440, 0, 392, 0, 440, 0, 0, 0];
  function musica() {
    if (!a || a.state !== 'running') return;
    if (prox < a.currentTime - .5) prox = a.currentTime + .05;
    while (prox < a.currentTime + .15) {
      const s = passo % 16, dt = intenso ? .115 : .135;
      if (!SAVE.mudo) {
        if (s % 8 === 0 || s % 8 === 3) tom(120, 42, .2, .42, 'sine', prox);           // zabumba
        if (s % 8 === 6) chi(.06, .12, 900, 'bandpass', prox);
        chi(s % 4 === 2 ? .12 : .03, s % 4 === 2 ? .045 : .025, 7500, 'highpass', prox); // triângulo
        if (BAIXO[s]) tom(BAIXO[s] / 2, BAIXO[s] / 2, .22, .2, 'triangle', prox);
        const m = MEL[passo % 32]; if (m && (passo >> 6) % 2 === 0) tom(m, m, .16, .045, 'square', prox);
      }
      prox += dt; passo++;
    }
  }
  const FX = {
    corte: () => { chi(.07, .18, 500 + Math.random() * 300); tom(190, 90, .06, .12); },
    queda: () => { chi(.25, .28, 350); tom(130, 50, .2, .25); },
    golpe: () => { chi(.05, .14, 1800 + Math.random() * 900); tom(320, 140, .05, .1, 'square'); },
    morte: () => tom(260 + Math.random() * 80, 60, .16, .14, 'sawtooth'),
    xp: () => tom(880 + Math.random() * 200, 1300, .06, .05, 'sine'),
    moeda: () => { tom(988, 988, .06, .07, 'square'); tom(1319, 1319, .14, .07, 'square', a.currentTime + .06); },
    dor: () => tom(180, 60, .25, .3, 'sawtooth'),
    nivel: () => [523, 659, 784, 1047].forEach((f, i) => tom(f, f, .2, .13, 'square', a.currentTime + i * .07)),
    furia: () => { tom(90, 500, .5, .3, 'sawtooth'); chi(.4, .3, 900); },
    vapor: () => chi(.3, .25, 2600, 'highpass'),
    raio: () => { chi(.09, .16, 4000); tom(1400, 200, .08, .08, 'sawtooth'); },
    estrondo: () => { tom(110, 28, .5, .5, 'sine'); chi(.35, .35, 260, 'lowpass'); },
    rebate: () => tom(700, 1500, .09, .14, 'square'),
    vitoria: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tom(f, f, .25, .14, 'square', a.currentTime + i * .12)),
    fim: () => [392, 330, 262, 196].forEach((f, i) => tom(f, f * .97, .35, .16, 'triangle', a.currentTime + i * .2)),
    botao: () => tom(420, 620, .07, .12),
  };
  return {
    ligar, toca(n) { if (!a || SAVE.mudo || a.state !== 'running') return; const t = a.currentTime; if (t - (ult[n] || 0) < .045) return; ult[n] = t; FX[n](); },
    mudo(m) { SAVE.mudo = m; salvar(); if (g) g.gain.value = m ? 0 : .5; }, set intenso(v) { intenso = v; },
    pausa(p) { if (a) (p ? a.suspend() : a.resume()).catch(() => {}); },
  };
})();
