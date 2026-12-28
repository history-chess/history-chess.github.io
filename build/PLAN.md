# План работ (28 дек 2026, ночь; Анатолий спит, готово к утру)
Сделано в исходниках: тексты позиций (new10/base, 6 языков), camp.js (порядок открытия, S.cp.o), баннер ниже кампаний (home.js), duReal + T.du.md0 (duels.js), js/film.js (кисти для мультиков).
Осталось:
1. new10/pf.js: тексты T.cp.{shut,peek,keep,free}, T.du.md0, T.fm (мультики: подписи), T.pf (профиль), T.ms (рукопись) -> подключить в inject.js
2. js/film.js: сцены 12 кампаний + общая; проигрыватель; постеры img/film/<id>.webp; кнопка на странице кампании, автопоказ при «Начать кампанию»; build.py: film.js отдельно (не в app.js) + FV
3. рукопись Альфонсо: страница alfonso (миниатюры с Commons, задачи по средневековым правилам); источник: диссертация Musser Golladay 2007 http://fortuna.ludicum.org/HJT2k9/AlfonsoX.pdf ; нумерация: Musser 63 (л. 42v) = у других 64
4. профиль: js/profile.js (статистика, награды, поделиться, перенос)
5. inject, fonts, проверка 6 языков, сборка (python3 site/build.py), push main+source, живая проверка, отчёт

## Уточнения Анатолия (04:16–04:25)
- Мультики: в стиле портретов на сайте (Цезарь, философы: плоские цвета, тёмный контур #241c16), эти же персонажи в ролях (img/<id>.svg без круга), коротко (~12 с), запуск только по кнопке play, просмотр по желанию.
- Сове добавить шутки (иногда шутит сама + ответ на «пошути»).
- Больше исторических партий/задач с подлинными картинками.
## Рукопись: источник IIIF https://imagenes.patrimonionacional.es/iiif/2/T-I-6%2FFOL-00NNR.jpg/pct:x,y,w,h/1400,/0/default.jpg (облачный браузер, скриншоты в /tmp/claude-tool-results/…)
Условия: свободно до 20 % страниц, без искажений, подпись «Patrimonio Nacional. Real Biblioteca del Monasterio de El Escorial, T-I-6» + ссылка https://rbme.patrimonionacional.es/s/rbme/item/13125
Чтение доски: основание фигуры к своему краю. Белые слева: rank=c, file a=верх. Белые справа: rank=9-c, file h=верх.
Решено (правила europe, шахами, единственные ходы):
 42V(№63 по Мюссер, 64 у других) 2r1r3/8/2n5/3p4/3P4/NR1K4/R7/2k5 b: c6b4 b3b4 c8c3 d3c3 e8e3
 43R(№64) 2r1r3/8/b1n5/8/3P4/2PK4/6RR/2k5 b (мат в 2, решить)
 22R 1bnq4/2k2pp1/2p1p3/N3q3/1RP1prr1/1Q1PB3/4K2n/5B2 w: b4b7 c7d6 c4c5 d6d5 b3c4 d5d4 a5c6 d4c3 b7b3 c3c2 c6b4
 лютня (Moorish women, Commons) kn1QN1r1/p1p5/1p5b/p2N1B2/1P5n/pp4q1/5pr1/2BR3K w: d5c7 a8b7 e8d6 b7c6 b4b5 c6c5 c1e3 c5b4 c7d5 b4a4 d1d4
 №88 (55R) 6Qr/7P/8/1p6/1p6/1pk1P3/3n4/K1B5 b: b3b2 a1a2 b4b3 a2a3 d2b1|d2c4
 IMG_5404 (картинка от Анатолия, лист не определён) 4k3/1R6/R7/4N3/5ppp/5rq1/6K1/8 b: h4h3 g2g1 h3h2 g1g2 f3f2 g2h1 f2f1 h1g2 f1g1

## 28 дек, утро: сделано
film.js + cine.js (мультики), leaf.js (рукопись, страница alfonso), profile.js, pf_*.js + pf.js (тексты), film.css; new_t.py, lay12.py — проверки, шесть языков без ошибок. Сборка запущена, дальше: коммит main и source, живая проверка, отчёт.
