// Stockfish 19 lite в отдельном потоке, общение по протоколу UCI.
const Engine = (() => {
  let w = null,
    boot = null,
    cur = null,
    q = [],
    mpv = 0,
    elo = 0,
    dog = 0;
  const start = src =>
    new Promise((ok, no) => {
      let t = setTimeout(() => no(Error('timeout')), 30000),
        x;
      try {
        x = new Worker(src);
      } catch (e) {
        clearTimeout(t);
        return no(e);
      }
      x.onerror = e => {
        e.preventDefault && e.preventDefault();
        clearTimeout(t);
        x.terminate();
        no(Error('worker'));
      };
      x.onmessage = e => {
        if (String(e.data).startsWith('uciok')) {
          clearTimeout(t);
          x.onmessage = m => line(String(m.data));
          x.onerror = e => {
            e.preventDefault && e.preventDefault();
            if (x === w) reset();
          };
          ok(x);
        }
      };
      x.postMessage('uci');
    });
  // Поток упал или замолчал: ожидающие получают отказ, следующий запрос поднимает движок заново
  const reset = () => {
    clearTimeout(dog);
    if (w) w.terminate();
    w = boot = null;
    mpv = elo = 0;
    const L = cur ? [cur, ...q] : q;
    cur = null;
    q = [];
    L.forEach(j => j.no(Error('worker')));
  };
  const ready = () =>
    boot ||
    (boot = start(ROOT + 'engine/stockfish.js')
      .catch(() => start(ROOT + 'engine/stockfish-asm.js'))
      .then(x => {
        w = x;
        w.postMessage('setoption name Hash value 16');
        return w;
      })
      .catch(e => {
        boot = null;
        throw e;
      }));
  function line(s) {
    if (!cur) return;
    let m;
    if (
      s.startsWith('info') &&
      (m = s.match(/ depth (\d+).*? multipv (\d+) score (cp|mate) (-?\d+)\b(?! \w*bound).*? pv (.+)/))
    )
      cur.lines[m[2] - 1] = {
        depth: +m[1],
        cp: m[3] === 'cp' ? +m[4] : null,
        mate: m[3] === 'mate' ? +m[4] : null,
        pv: m[5].trim().split(' ')
      };
    else if (s.startsWith('bestmove')) {
      const j = cur;
      cur = null;
      clearTimeout(dog);
      j.ok({best: s.split(' ')[1], lines: j.lines.filter(Boolean)});
      next();
    }
  }
  function next() {
    if (cur || !q.length || !w) return;
    cur = q.shift();
    const j = cur;
    if (mpv !== j.mpv) w.postMessage('setoption name MultiPV value ' + (mpv = j.mpv));
    if (elo !== j.elo) {
      elo = j.elo;
      w.postMessage('setoption name UCI_LimitStrength value ' + (elo ? 'true' : 'false'));
      if (elo) w.postMessage('setoption name UCI_Elo value ' + elo);
    }
    w.postMessage('position fen ' + j.fen);
    w.postMessage('go ' + j.go);
    clearTimeout(dog);
    dog = setTimeout(reset, 25e3);
  }
  const ask = (fen, {go = 'movetime 350', mpv = 1, elo = 0, tag = ''} = {}) =>
    ready().then(
      () =>
        new Promise((ok, no) => {
          q.push({fen, go, mpv, elo, tag, ok, no, lines: []});
          next();
        })
    );
  // после падения потока вопрос задаётся ещё раз
  const search = (fen, o) =>
    ask(fen, o).catch(e => {
      if (e.message !== 'worker') throw e;
      return ask(fen, o);
    });
  // Отменяет поиски с меткой: стоящие в очереди снимаются, текущий завершается досрочно.
  const cancel = tag => {
    q = q.filter(j => {
      if (j.tag === tag) {
        j.no(Error('cancel'));
        return false;
      }
      return true;
    });
    if (cur && cur.tag === tag) w.postMessage('stop');
  };
  // Сила игры. Ниже 1400 движок видит все ходы, но «ошибается» в оценке: шум и доля случайных ходов
  // подобраны матчами между уровнями (523 партии). Выше работает собственная шкала Stockfish.
  const WEAK = [
    [200, 700, 0.35, 2],
    [380, 450, 0.22, 3],
    [695, 320, 0.14, 3],
    [945, 230, 0.09, 4],
    [1175, 160, 0.05, 4],
    [1412, 110, 0.03, 5]
  ];
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  async function bot(fen, level, tag = 'bot') {
    if (level >= 3000) return (await search(fen, {go: 'movetime 700', tag})).best;
    if (level >= 1400)
      return (
        await search(fen, {
          go: 'nodes ' + (level < 2200 ? 40000 : level < 2400 ? 90000 : 200000),
          elo: Math.min(3190, level),
          tag
        })
      ).best;
    let i = 0;
    while (i < WEAK.length - 2 && WEAK[i + 1][0] < level) i++;
    const a = WEAK[i],
      b = WEAK[i + 1],
      k = Math.max(0, Math.min(1, (level - a[0]) / (b[0] - a[0]))),
      mix = n => a[n] + (b[n] - a[n]) * k;
    const r = await search(fen, {go: 'depth ' + (k < 0.5 ? a[3] : b[3]), mpv: 100, tag});
    if (!r.lines.length) return r.best;
    if (Math.random() < mix(2)) return r.lines[Math.floor(Math.random() * r.lines.length)].pv[0];
    let best = r.best,
      top = -1e9;
    for (const l of r.lines) {
      const v = Math.max(-1200, Math.min(1200, score(l))) + (l.mate ? Math.sign(l.mate) * 400 : 0) + gauss() * mix(1);
      if (v > top) {
        top = v;
        best = l.pv[0];
      }
    }
    return best;
  }
  const score = l => (l.mate != null ? (l.mate > 0 ? 10000 - l.mate * 10 : -10000 - l.mate * 10) : l.cp);
  const win = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, cp)))) - 1);
  return {ready, search, cancel, bot, score, win};
})();
