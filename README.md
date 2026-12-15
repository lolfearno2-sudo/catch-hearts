# Лови сердечки 💗

[Открыть игру](https://lolfearno2-sudo.github.io/catch-hearts/)

Помоги героине собрать сердечки в корзинку. Розовое даёт одно очко, золотое — три. С каждым пропуском теряется одна из трёх жизней. Сердечки постепенно ускоряются. На экране результатов тебя ждёт одна из семи фраз. Прежде чем повториться, они пройдут полный круг.

## Управление

- На телефоне веди пальцем по полю, касайся нужного места или удерживай стрелки по краям.
- На компьютере двигай мышь или используй клавиши ← и → либо A и D.
- Пробел запускает игру и ставит её на паузу. Для паузы и продолжения также подходит P.
- При переключении вкладки игра останавливается. Значок динамика включает и выключает звук.

Рекорд, настройка звука и номера показанных фраз остаются в браузере на этом устройстве. Сервер, регистрация и доступ к Telegram игре не нужны.

## Разработка

Статический сайт на HTML, CSS и JavaScript. Игровое поле рисуется на Canvas 2D, звуки создаются через Web Audio. Физика раунда и набор фраз находятся в [round.js](round.js), управление и отрисовка — в [game.js](game.js). Публикация через GitHub Pages из корня ветки main.

Чтобы открыть игру локально, запусти `python3 -m http.server 8080` в корне проекта и открой в браузере `http://localhost:8080`. Для запуска тестов нужен Node.js 20 или новее и команда `npm test`. Устанавливать пакеты не требуется.

## Графика

[Героиня](assets/lily.webp) · [Пейзаж для компьютера](assets/dusk.webp) · [Пейзаж для телефона](assets/dawn.webp) · [Логотип](assets/title.svg) · [Розовое сердце](assets/heart.svg) · [Золотое сердце](assets/gold.svg)

Шрифт Pixelify Sans распространяется по [SIL Open Font License](assets/OFL.txt). Пиксельные буквы названия и иконки игры нарисованы отдельно в SVG.

<details>
<summary>Как создавались пейзажи и героиня</summary>

Три иллюстрации созданы встроенным генератором изображений и оптимизированы для сайта в формате WebP. Портретная версия использует горизонтальный пейзаж как образец.

**Пейзаж**

A single glorious original 16:9 panoramic pixel-art BACKGROUND ONLY for a cozy, fairytale romantic indie arcade game, viewed directly from the side, wide horizontal composition. True hand placed 16-bit game pixel art, like a gorgeous limited-palette 480x270 game environment enlarged by nearest neighbor, clearly visible clean square chunky pixels, hard stair-step edges. Gorgeous art direction and depth, charming and dreamy. A vast luminous sunset sky fills the top 65 percent. At the top vivid periwinkle, indigo lilac transitioning through luminous pink and apricot to soft golden peach near the horizon, a few tiny pixel sparkles. Gorgeous large tiered cotton candy cumulus clouds lit coral pink and pale buttery yellow along their billowing edges drift in from far left and right, framing a broad CLEAN center of open sky for game typography. At about two thirds height, very distant layers of dusky lavender and dusty plum hills, soft low mountains receding into sunset haze, a glimmering lake reflecting the sunset in tiny peach highlights. On BOTH FAR SIDES beautiful lush full flowering pink cherry trees on the banks, arching dark plum branches with pink petal clusters and interesting silhouettes framing the left and right borders, tiny cozy cottages with glowing windows nestled among the trees in the middle distance. A grassy green meadow spans the whole foreground, playable flat horizontal lawn from 80% to 100% of the height, with a few little patches of pink, white and yellow wildflowers and tufts of sage grass. Clusters of lovely detailed daisies and pink cosmos among dark teal leaves at the two bottom corners. Only low grass in center of foreground where character will stand, open unobstructed vista in the middle third. Rich color, warm rimlight, exquisite happy atmosphere, romantic, nostalgic, premium game pixel art. No people, no character, no hearts, no signs, no writing, NO words, NO HUD, NO frame, no UI, no buttons, no collage, no blur, no gradient brush strokes. Edge to edge full bleed landscape.

**Героиня**

Make a single gorgeous charming pixel art GAME CHARACTER cutout. One original adorable blonde young woman heroine facing directly towards viewer, full body standing still, carrying a large open oblong wicker catching basket with BOTH hands in front at waist level. Sprite on completely transparent background. Classic crisp 16-bit premium cozy fantasy indie game PIXEL ART, hand-placed square chunky pixels, clearly visible consistent large pixel clusters, clean nearest neighbor, no antialiasing. Compact 2.6 heads tall cute super-deformed proportions. Entire figure fills almost the square canvas with a little clear margin. Long lovely flowing, voluminous honey blonde golden hair, curling out at the sides, sunlight on her bangs, a big strawberry pink bow tied on top of her head. Sweet open happy smile, tiny blushing cheeks, big adorable sparkling blue pixel eyes. White puff sleeves, charming rose pink cottagecore dress with ruffled cream hem, little chest bow, white socks, brown short boots fully visible. Both hands holding either side of a LARGE shallow open woven golden brown basket at her waist in front of her, wide enough to catch falling things, a tiny pink heart patch at the middle of its front. No handle over the opening. Strong uniform bold deep mulberry outline around her whole silhouette, detailed light warm highlights. Lovely and immediately readable at small size. Full-body front view, centered, no crop. One single isolated character. No background, no floating hearts, no particles, no floor, no shadow, no text, no other poses, no sprite sheet. Real transparent background.

**Портретная композиция**

Recompose this same pixel art landscape for a tall mobile phone screen, vertical 9:19 portrait composition, full bleed. Keep the exact same style, lighting and rich sunset colors of the referenced landscape. A brand new VERTICAL layout with the distinctive pink flower cherry trees framing only the far left and right edges, two cozy cottages on the banks of a shimmering sunset lake, distant lavender mountains, cream and pink clouds at both sides of the sky, colorful meadow with flowers along the bottom corners. The top 63 percent must be mostly wide open space of luminous purple to pink to peach sunset sky for placing game elements later. Keep center of sky very clear, large cloud formations low on the sides. Low horizon of distant mountains at 64 percent, lake from 72% to 80%, then a perfectly flat lawn platform at the bottom 20 percent. Corners with lovely meadow flowers. True pixel clusters, sharp square edges like a delightful hand drawn 16-bit pixel art game. Do not include ANY game UI, no text, no people, no sprites, no hearts, no boxes or icons. Just one gorgeous unobstructed portrait pixel art background for a phone.

</details>
