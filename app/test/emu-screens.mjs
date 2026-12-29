// То же приложение на экранах разных телефонов: виртуальному телефону меняют размер и плотность экрана.
// Точки уменьшены вдвое вместе с плотностью, поэтому разметка та же, что на самой модели. Запуск: node test/emu-screens.mjs <debug.apk> <папка>
import {adb, sh, soft, wait, score, say, ok, log, shot, errs, ev, till, start, stop, go, resized, turn, OUT} from './phone.mjs';
import fs from 'node:fs';

const CHECK = fs.readFileSync(new URL('./check.js', import.meta.url), 'utf8').split('\n').slice(1).join('\n').trim();
// имя, ширина, высота, плотность, лёжа, шрифт
const PHONES = [
  ['s25-meizu21', 540, 1170, 240],
  ['redmi-note-pro-4g', 540, 1200, 220],
  ['xiaomi-14-15', 600, 1335, 240],
  ['xiaomi-15-pro-meizu-21-pro', 720, 1600, 280],
  ['pixel-10-pro-xl', 672, 1496, 240],
  ['z-flip7', 540, 1260, 240],
  ['z-fold7-open', 984, 1092, 210],
  ['tablet', 800, 1280, 160],
  ['small-16x9', 540, 960, 240],
  ['tiny', 480, 852, 240],
  ['s25-flat', 540, 1170, 240, 1],
  ['xiaomi-15-pro-flat', 720, 1600, 280, 1],
  ['s25-big-font', 540, 1170, 240, 0, 1.3],
  ['small-huge-font', 540, 960, 240, 0, 1.8]
];
const PAGES = ['', 'trainer', 'd-caesar', 'online', 'tasks', 'campaigns', 'history', 'profile'];
try {
  adb('install', '-r', process.argv[2]);
  sh('settings put system accelerometer_rotation 0');
  for (const [name, w, h, d, flat = 0, font = 1] of PHONES) {
    stop();
    sh(`wm size ${w}x${h}`);
    sh(`wm density ${d}`);
    sh(`settings put system font_scale ${font}`);
    sh('settings put system user_rotation 0');
    await wait(2500);
    resized();
    if (!(await start())) {
      ok(false, name + ' opens');
      continue;
    }
    await ev("S.lang='ru',S.set.mus=false,S.set.nt={on:0},save(),nav.lang('ru')");
    if (!(await turn(flat ? 1 : 0))) say('  did not turn: ' + name);
    await wait(900);
    const bad = [];
    let fit = '';
    for (const k of PAGES) {
      await go(k);
      await ev("document.querySelectorAll('dialog[open]').forEach(d=>d.close())");
      await wait(500);
      const [R, v] = await ev(`(${CHECK})()`);
      if (R.length) bad.push(`${k || 'home'}: ${R.slice(0, 5).join('; ')}`);
      if (k === 'trainer') fit = v;
      if (k === 'trainer' || (k === 'd-caesar' && name.startsWith('x')) || (k === '' && font > 1)) shot(`${name}-${k || 'home'}`);
    }
    ok(!bad.length, `${name} ${(await ev('[innerWidth,innerHeight].join("x")'))}`, (bad.join(' | ') + ' ' + JSON.stringify(fit)).slice(0, 700));
  }
  const js = errs.filter(e => !/net::ERR_|Failed to load|WebSocket/.test(e));
  ok(!js.length, 'no errors in the code', js.slice(0, 3).join('\n'));
} catch (e) {
  score.bad++;
  say('BAD  stopped: ' + e.stack);
}
soft('settings put system font_scale 1');
soft('settings put system user_rotation 0');
soft('wm size reset');
soft('wm density reset');
say(`${score.n - score.bad} of ${score.n}, bad: ${score.bad}`);
fs.writeFileSync(`${OUT}/screens.txt`, log.join('\n') + '\n');
process.exit(score.bad ? 1 : 0);
