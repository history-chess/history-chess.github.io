// Проверка музыки на айфоне: страница сама проходит шаги и отсылает, что играет. Первое нажатие делает палец (sound.sh), остальное — без нажатий
(() => {
  const W = ms => new Promise(r => setTimeout(r, ms)), er = [];
  addEventListener('error', e => er.push(e.message));
  addEventListener('unhandledrejection', e => er.push('promise ' + e.reason));
  const say = n => fetch('/log', {method: 'POST', body: n + ' ' + JSON.stringify({fixed: Sound.fixed, id: Music.id, on: Music.playing, el: Music.el && {t: +Music.el.currentTime.toFixed(2), d: Math.round(Music.el.duration), paused: Music.el.paused, vol: Music.el.volume, muted: Music.el.muted, src: Music.el.src.slice(0, 4), err: Music.el.error && Music.el.error.message}, deck: (Music.deck || []).map(a => (a.paused ? 0 : 1)), fx: Fx.ac && Fx.ac.state, er})});
  const go = async () => {
    await W(300); await say('сразу после нажатия'); await W(3000); await say('через 3 с'); await W(3000); await say('через 6 с');
    Music.play('canon'); await W(3000); await say('другая мелодия без нажатия');
    Music.loud(80); await W(1500); await say('громкость 80');
    Music.loud(0); await W(700); await say('громкость 0'); Music.loud(30); await W(900);
    // звуки на доске поверх музыки: музыка не должна запнуться
    Fx.wake(); await W(1500); await say('звуки готовы ' + JSON.stringify([Fx.ac && Fx.ac.state, Fx.ac && Fx.ac.sampleRate, !!Fx.buf, Fx.at0]));
    { const t0 = performance.now(), m0 = Music.el.currentTime; let n = 0; const mk = Fx.ac.createBufferSource.bind(Fx.ac); Fx.ac.createBufferSource = () => (n++, mk());
      for (const k of ['m0', 'm1', 'm2', 'm3', 'c0', 'c1', 'o', 'k', 'p', 'ok', 'good', 'win', 'end', 'bad']) { Fx.play(k); await W(450); }
      await say('сыграно звуков ' + n + ', музыка отстала на ' + Math.round(performance.now() - t0 - (Music.el.currentTime - m0) * 1000) + ' мс'); }
    if (Music.el) Music.el.currentTime = Music.el.duration - 2; await W(6000); await say('мелодия кончилась, следующая');
    location.hash = 'trainer'; await W(3000); await say('другая страница'); await say('звук без музыки: ' + JSON.stringify([Fx.ac.state, !!Fx.buf]));
    Music.turn(false); await W(900); await say('выключили'); Music.turn(true); await W(2500); await say('включили'); await say('КОНЕЦ');
  };
  addEventListener('click', e => { Fx.wake(); e.preventDefault(); e.stopImmediatePropagation(); document.querySelector('.mp-b').click(); go(); }, {capture: true, once: true});
  addEventListener('load', () => setTimeout(() => say('страница открыта ' + innerWidth + 'x' + innerHeight), 1500));
})();
