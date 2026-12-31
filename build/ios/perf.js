// Скорость в Safari на айфоне: сколько страница думает после касания. Касания здесь ненастоящие, поэтому меряется работа самой страницы
(() => {
  const W = ms => new Promise(r => setTimeout(r, ms)), er = [], fr = n => new Promise(r => { const g = () => n-- ? requestAnimationFrame(g) : r(); g(); });
  addEventListener('error', e => er.push(e.message));
  const say = (n, o) => fetch('/log', {method: 'POST', body: n + ' ' + JSON.stringify(o)});
  const gaps = async ms => { const G = []; let p = performance.now(); const e = p + ms; while (performance.now() < e) { await fr(1); const n = performance.now(); G.push(n - p); p = n; } G.sort((a, b) => b - a); return {кадров: G.length, худшие: G.slice(0, 4).map(Math.round)}; };
  const act = async (n, f, ok) => {
    const t0 = performance.now(); f(); const t1 = performance.now(); await fr(2); const t2 = performance.now(); let t3 = 0;
    if (ok) { while (!ok() && performance.now() - t0 < 5000) await fr(1); t3 = performance.now(); }
    while (performance.now() - t0 < 4000 && document.getAnimations().some(a => a.playState === 'running' && a.effect.getComputedTiming().iterations < 9)) await fr(1);
    await say(n, {код: Math.round(t1 - t0), кадр: Math.round(t2 - t0), готово: t3 && Math.round(t3 - t0), движениеКончилось: Math.round(performance.now() - t0)});
    await W(700);
  };
  const imgs = () => { const L = [...document.querySelectorAll('.play .bd .pc')]; if (!L.length) return false; const U = [...new Set(L.map(e => getComputedStyle(e).backgroundImage.slice(5, -2)))]; act.c = act.c || {}; return U.every(u => (act.c[u] = act.c[u] || Object.assign(new Image(), {src: u})).complete); };
  const at = (e, s) => { const r = e.getBoundingClientRect(), [x, y] = e.bd.xy(s); return {clientX: r.x + (x + .5) * r.width / e.bd.nc, clientY: r.y + (y + .5) * r.height / e.bd.nr, pointerId: 7, bubbles: true, button: 0, isPrimary: true, pointerType: 'touch'}; };
  const tap = s => { const e = document.querySelector('.play .bd'), o = at(e, s); for (const k of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(k, o)); };
  const go = async () => {
    await say('страница открыта', {w: innerWidth, h: innerHeight, dpr: devicePixelRatio, ua: navigator.userAgent.slice(-60)});
    let t = performance.now(); const a = new (window.AudioContext || webkitAudioContext)(); const t1 = performance.now(); a.resume().catch(() => {}); await say('звук', {создать: +(t1 - t).toFixed(1), разбудить: +(performance.now() - t1).toFixed(1), состояние: a.state});
    t = performance.now(); const a2 = new (window.AudioContext || webkitAudioContext)(); await say('звук второй раз', {создать: +(performance.now() - t).toFixed(1)}); a.close(); a2.close();
    await say('главная в покое', await gaps(2000));
    for (const f of ['plato', 'caesar', 'kant']) await act('портрет ' + f, () => document.querySelector('#h-foes [data-f=' + f + ']').click(), () => document.querySelector('.hero .gilt').dataset.set === setOf('d-' + f));
    for (const k of ['campaigns', 'c-alfonso' in SLUGS ? 'c-alfonso' : 'c-spain', 'history', 'players' in SLUGS ? 'players' : 'duels', 'openings', 'trainer']) if (SLUGS[k]) await act('раздел ' + k, () => nav.go(k));
    for (const k of ['d-napoleon', 'd-caesar', 'cl-alf64']) await act('доска ' + k, () => nav.go(k), imgs);
    document.querySelectorAll('dialog[open]').forEach(d => d.close()); await W(500);
    for (const s of ['c6', 'e8', 'c1']) await act('выбор фигуры ' + s, () => tap(s));
    await act('ход', () => { tap('c6'); tap('b4'); }); await W(1500); await say('кадры на доске', await gaps(1500));
    nav.go('trainer'); await W(2500); for (const s of ['e2', 'd2', 'g1']) await act('тренер: выбор ' + s, () => tap(s)); await act('тренер: ход', () => { tap('e2'); tap('e4'); }); await W(2500);
    await say('ошибки', er); await say('КОНЕЦ', 0);
  };
  addEventListener('load', () => setTimeout(go, 6000));
})();
