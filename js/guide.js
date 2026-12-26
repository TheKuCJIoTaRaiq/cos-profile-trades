// The guide: a cursor fills in a demo page and explains every part.
// It works on a separate demo page, so the real data is not touched (see "guide" in app.js).
// To remove the guide, delete the line with guide.js in index.html.
window.Guide = (() => {
  Object.assign(Lang.all.ru, { // Korean and Spanish: lang-ko.js, lang-es.js
    '? Guide': '? Гайд', 'Show how to fill everything in': 'Показать, как всё заполнять', 'Next': 'Дальше', 'Back': 'Назад', 'Finish': 'Готово', 'Close the guide': 'Закрыть гайд',
    'New here?': 'Ты тут впервые?',
    'I can show you how everything works: a cursor fills in a demo page step by step. It takes a couple of minutes.': 'Могу показать, как тут всё устроено: курсор по шагам заполнит пример. Это займёт пару минут.',
    'You can also open the guide later with the "? Guide" button at the top.': 'Гайд можно открыть и потом: кнопка «? Гайд» наверху.',
    'Yes, show me': 'Да, покажи', 'No, thanks': 'Нет, спасибо',
    'Set it up first': 'Сначала настрой под себя',
    'Choose your language and turn the music and sounds on or off. These buttons are always here, so you can change it later.': 'Выбери язык, включи или выключи музыку и звуки. Эти кнопки всегда здесь, так что потом всё можно поменять.',
    'How this works': 'Как это работает',
    'This cursor will fill in a demo page, just watch and click "Next". Your own data is safe: it comes back when the guide closes.': 'Курсор сам заполнит пример, а ты смотри и жми «Дальше». Твои данные не тронутся: они вернутся, когда гайд закроется.',
    'Your profile': 'Твой профиль',
    'Click the square to choose an avatar and type your names. Everything saves by itself.': 'Нажми на квадрат, чтобы выбрать аватар, и впиши свои ники. Всё сохраняется само.',
    'Your skin': 'Твой скин',
    'Give the skin a name and say a few words about it. Empty fields do not show in the picture.': 'Назови скин и напиши о нём пару слов. Пустые поля на картинку не попадут.',
    'Creatures in this skin': 'Существа в этом скине',
    'Click the "?" to choose a picture from your PC, or drop the file on it. Click the line below to choose the name.': 'Нажми на «?» и выбери картинку на компьютере или просто перетащи её сюда. Строчка ниже: имя существа.',
    'Colors and mutations': 'Цвета и мутации',
    'Click the buttons and choose from the list. You can type to search.': 'Нажимай на кнопки и выбирай из списка. Чтобы найти быстрее, начни печатать.',
    'Now the trades': 'Теперь трейды',
    'Profile and trades are two tabs. Click "Trades" at the top.': 'Профиль и трейды: это две вкладки. Нажми «Трейды» наверху.',
    'Selling or buying?': 'Продаёшь или покупаешь?',
    'These are two separate lists. Each one makes its own picture.': 'Это два отдельных списка. У каждого своя картинка.',
    'What are you trading?': 'Чем торгуешь?',
    'Every kind has its own tab. "All in one" puts everything into one picture.': 'Для каждого вида товара своя вкладка. «Всё вместе» собирает всё в одну картинку.',
    'Add a slot': 'Добавь слот',
    'Click "+ Add creature" and find yours. The picture appears by itself.': 'Нажми «+ Добавить существо» и найди своё. Картинка появится сама.',
    'Describe the slot': 'Опиши слот',
    'Choose the gender and stage, add traits and mutations. The plus shows how many times a trait was upgraded.': 'Выбери пол и стадию, добавь трейты и мутации. Плюсиком отметь, сколько раз улучшен трейт.',
    'Set the price': 'Поставь цену',
    'Type the price, or click NYP if buyers should name it. The other buttons show what else you take.': 'Впиши цену или нажми NYP, если её называет покупатель. Остальные кнопки: что ещё возьмёшь в обмен.',
    'Sold it?': 'Уже продал?',
    'Change the status: "Reserved" adds a yellow line, "Sold" adds a stamp.': 'Поменяй статус: «Бронь» добавит жёлтую полосу, «Продано» поставит штамп.',
    'Tokens, plushies and the rest': 'Токены, плюши и остальное',
    'It works the same way, but you also type how many you have. "+ Bulk price" makes it cheaper for those who take many.': 'Всё так же, только ещё пишешь количество. «+ Оптовая цена» делает дешевле тем, кто берёт много.',
    'See the result': 'Посмотри, что вышло',
    '"Preview" shows the page the way it will look in the picture. "Edit" takes you back.': '«Просмотр» показывает всё так, как будет на картинке. «Правка» вернёт обратно.',
    'Save the picture': 'Сохрани картинку',
    'This button puts a PNG into your Downloads folder. Drop it into Discord and you are done!': 'Эта кнопка сохранит PNG в папку «Загрузки». Кидай его в Discord, и готово!',
    'Keep a backup': 'Сделай бэкап',
    'Your data is stored only in this browser. Save a backup file from time to time: the button next to it brings everything back.': 'Данные хранятся только в этом браузере. Иногда сохраняй файл с бэкапом: соседняя кнопка вернёт всё обратно.',
    'That is all!': 'Вот и всё!',
    'Now try it yourself. If you forget something, click this button again.': 'Теперь попробуй сам. Если что-то забудешь, нажми эту кнопку ещё раз.'
  });

  const style = document.createElement('style');
  style.textContent = `
html { scroll-padding-top: 96px; } /* the top bar must not cover what the guide scrolls to */
.guide-spot { position: fixed; z-index: 40; pointer-events: none; border: 2px solid var(--accent); border-radius: 8px; box-shadow: 0 0 0 200vmax rgba(0,0,0,.62); }
.guide-spot.none { border-color: transparent; }
.guide-cursor { position: fixed; left: 0; top: 0; z-index: 42; pointer-events: none; width: 34px; height: 34px; filter: drop-shadow(0 2px 3px rgba(0,0,0,.8)); }
.guide-cursor svg { display: block; width: 100%; height: 100%; transition: transform .12s; transform-origin: 4px 3px; }
.guide-cursor.press svg { transform: scale(.78); }
.guide-cursor::before { content: ""; position: absolute; left: -16px; top: -17px; width: 40px; height: 40px; border: 3px solid var(--accent); border-radius: 50%; opacity: 0; }
.guide-cursor.press::before { animation: guide-ring .45s ease-out; }
@keyframes guide-ring { from { opacity: 1; transform: scale(.2); } to { opacity: 0; transform: scale(1.3); } }
.guide-box { position: fixed; left: 0; top: 0; z-index: 41; width: 340px; background: #0b0b0b; color: #fff; border: 2px solid #fff; border-radius: 6px; padding: 16px 18px; font-size: 15px; line-height: 1.45; display: grid; gap: 10px; box-shadow: 0 8px 30px #000; }
.guide-box h2 { margin: 0; padding-right: 30px; font-size: 18px; line-height: 1.25; }
.guide-box p { margin: 0; color: #dcdcdc; }
.guide-box .row { display: flex; align-items: center; gap: 8px; }
.guide-box .count { flex: 1; color: #a3a3a3; font-size: 13px; }
.guide-box:lang(ko), .guide-hello:lang(ko) { word-break: keep-all; }
.guide-set[hidden] { display: none; }
.guide-set:not([hidden]) { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.guide-set .langs { grid-column: 1 / -1; order: -1; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.guide-set .langs .btn { margin: 0; border-radius: 4px; }
.guide-hello { width: 460px; padding: 24px; border-color: var(--accent); }
.guide-hello[open] { display: grid; gap: 16px; }
.guide-hello::backdrop { background: rgba(0,0,0,.8); }
.guide-hello h2 { margin: 0; font-size: 22px; }
.guide-hello p { margin: 0; font-size: 15px; line-height: 1.5; color: #dcdcdc; }
.guide-hello .small { font-size: 13px; color: #a3a3a3; }
.guide-hello .row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.guide-hello .row .btn { padding: 12px; font-size: 15px; white-space: normal; }
.guide-box .shut { position: absolute; right: 8px; top: 8px; width: 30px; height: 30px; background: none; border: 0; font-size: 20px; line-height: 1; }
.guide-box .shut:hover { color: var(--accent); }
.guide-box .ready { animation: guide-ready 1.2s ease-in-out infinite; }
@keyframes guide-ready { 50% { box-shadow: 0 0 0 5px rgba(255,67,88,.35); } }
/* During the guide the choice list is a plain window, so that the guide stays clickable. */
#dlg.demo { position: fixed; inset: 0; margin: auto; z-index: 30; }
@media (prefers-reduced-motion: reduce) { .guide-box .ready, .guide-cursor.press::before { animation: none; } }`;
  document.head.append(style);

  // ---------- finding things on the page ----------
  const all = s => [...document.querySelectorAll(s)];
  const one = s => document.querySelector(s);
  const button = (text, root = '#app') => all(root + ' button').find(b => b.textContent.trim() === T(text));
  const named = (...title) => all('#app button').find(b => b.getAttribute('aria-label') === T(...title));
  const field = label => all('#app .field').find(f => f.firstChild?.nodeValue === T(label));
  const input = label => field(label)?.querySelector('input, textarea, select');
  const card = label => all('#app .cards .card').find(c => c.querySelector('.label')?.textContent === T(label));

  // ---------- steps: at = the bright part of the page, run = what the cursor does ----------
  const STEPS = [
    { title: 'Set it up first', text: 'Choose your language and turn the music and sounds on or off. These buttons are always here, so you can change it later.', tools: true, at: () => one('#tools'), run: c => c.move(() => one('#tools .btn')) },
    { title: 'How this works', text: 'This cursor will fill in a demo page, just watch and click "Next". Your own data is safe: it comes back when the guide closes.' },
    {
      title: 'Your profile', text: 'Click the square to choose an avatar and type your names. Everything saves by itself.', at: () => one('#app .profile'),
      async run(c) {
        await c.point(() => one('#app .avatar'));
        await c.type(() => input('Nickname'), 'Your nickname');
        await c.type(() => input('Roblox username'), 'your_roblox');
        await c.type(() => input('Discord'), 'your_discord');
      }
    },
    {
      title: 'Your skin', text: 'Give the skin a name and say a few words about it. Empty fields do not show in the picture.', at: () => one('#app .fields.four'),
      async run(c) {
        await c.type(() => input('Skin name'), 'Zane');
        await c.type(() => input('Description (optional)'), 'Based off my OC');
      }
    },
    {
      title: 'Creatures in this skin', text: 'Click the "?" to choose a picture from your PC, or drop the file on it. Click the line below to choose the name.', at: () => one('#app .tile'),
      async run(c) {
        await c.point(() => one('#app .tile .pic'));
        c.edit(s => s.skins[0].creatures[0].img = CATALOG.species.find(x => x.name === 'Kyiki').icon);
        await c.wait(500);
        await c.choose(() => one('#app .tile .pick'), 'Kyiki');
      }
    },
    {
      title: 'Colors and mutations', text: 'Click the buttons and choose from the list. You can type to search.', at: () => one('#app .cards'),
      async run(c) {
        await c.choose(() => button('+ Palette'), 'Wraith');
        await c.choose(() => card('Material').querySelector('.pick'), 'Glacier');
        await c.choose(() => button('+ Mutation'), 'Glimmer');
      }
    },
    {
      title: 'Now the trades', text: 'Profile and trades are two tabs. Click "Trades" at the top.', at: () => button('Trades', '#bar'),
      run: c => c.click(() => button('Trades', '#bar'), 'tab')
    },
    {
      title: 'Selling or buying?', text: 'These are two separate lists. Each one makes its own picture.', at: () => one('#app .sides'),
      async run(c) {
        await c.click(() => one('#app .sides .buying'), 'tab'); await c.wait(700);
        await c.click(() => one('#app .sides .selling'), 'tab');
      }
    },
    {
      title: 'What are you trading?', text: 'Every kind has its own tab. "All in one" puts everything into one picture.', at: () => one('#app .kinds'),
      async run(c) {
        await c.move(() => one('#app .kinds button:last-child')); await c.wait(500);
        await c.click(() => one('#app .kinds button'), 'tab');
      }
    },
    {
      title: 'Add a slot', text: 'Click "+ Add creature" and find yours. The picture appears by itself.', at: () => one('#app .slots .add'),
      async run(c) {
        await c.choose(() => button('+ Add creature'), 'Boreal Warden', () => one('#app .slot .pic'));
      }
    },
    {
      title: 'Describe the slot', text: 'Choose the gender and stage, add traits and mutations. The plus shows how many times a trait was upgraded.', at: () => field('Gender'),
      async run(c) {
        await c.select('Gender', 'Female');
        await c.select('Stage', 'Ancient');
        await c.select('Elder type', 'Powerful');
        c.look(() => field('Traits'));
        await c.choose(() => button('+ Trait'), 'Damage', () => field('Traits'));
        for (let i = 0; i < 3; i++) await c.click(() => named('More upgrades: {0}', 'Damage'), 'add');
        c.look(() => field('Mutations'));
        await c.choose(() => button('+ Mutation'), 'Glimmer', () => field('Mutations'));
      }
    },
    {
      title: 'Set the price', text: 'Type the price, or click NYP if buyers should name it. The other buttons show what else you take.', at: () => field('Price')?.parentNode,
      async run(c) {
        await c.type(() => input('Price'), '1500');
        c.look(() => button('NYP').parentNode);
        await c.click(() => button('Swap'), 'on');
      }
    },
    {
      title: 'Sold it?', text: 'Change the status: "Reserved" adds a yellow line, "Sold" adds a stamp.', at: () => field('Status'),
      async run(c) { await c.select('Status', 'reserved', 'reserved'); await c.wait(600); await c.select('Status', 'available'); }
    },
    {
      title: 'Tokens, plushies and the rest', text: 'It works the same way, but you also type how many you have. "+ Bulk price" makes it cheaper for those who take many.', at: () => one('#app .kinds'),
      async run(c) {
        await c.click(() => button('Tokens'), 'tab');
        c.look(() => one('#app .slots .add'));
        await c.choose(() => button('+ Add token'), 'Revive Token', () => one('#app .slot .pic'));
        c.look(() => field('Quantity')); await c.type(() => input('Quantity'), '50');
        c.look(() => field('Price').parentNode); await c.type(() => input('Price'), '2000');
      }
    },
    {
      title: 'See the result', text: '"Preview" shows the page the way it will look in the picture. "Edit" takes you back.', at: () => one('#bar .seg'),
      async run(c) {
        await c.click(() => button('Preview', '#bar'), 'tab'); await c.wait(500);
        c.look(() => one('#app .kinds')); await c.click(() => one('#app .kinds button:last-child'), 'tab');
        c.look(() => one('#app .slots')); await c.move(() => one('#app .slots .slot .pic'));
      }
    },
    { title: 'Save the picture', text: 'This button puts a PNG into your Downloads folder. Drop it into Discord and you are done!', at: () => one('#bar .btn.main'), run: c => c.point(() => one('#bar .btn.main')) },
    {
      title: 'Keep a backup', text: 'Your data is stored only in this browser. Save a backup file from time to time: the button next to it brings everything back.', at: () => button('Export backup', '#bar'),
      run: c => c.point(() => button('Export backup', '#bar'))
    },
    { title: 'That is all!', text: 'Now try it yourself. If you forget something, click this button again.', at: () => one('#guide'), run: c => c.move(() => one('#guide')) }
  ];

  // ---------- the show ----------
  const STOP = Symbol('stop');
  let live = null; // the running guide

  const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };
  // The language buttons are made anew after every click: keep the keyboard on the same one.
  const refocus = (where, key) => where.querySelector('[data-tool="' + key + '"]')?.focus({ preventScroll: true });

  // The window on the first visit. It is shown once, whatever the answer is.
  const SEEN = 'cos-welcome';
  function welcome(app) {
    try { if (localStorage.getItem(SEEN)) return; } catch { /* storage is blocked: ask every time */ }
    const box = make('dialog', 'guide-hello');
    let yes = false;
    const act = (label, cls, fn) => { const b = make('button', cls, T(label)); b.type = 'button'; b.addEventListener('click', fn); return b; };
    const fill = key => {
      const set = make('div', 'guide-set'), row = make('div', 'row'), title = make('h2', '', T('New here?'));
      set.append(app.tools(fill).at(-1)); // only the languages; music and sounds are in the first step
      const go = act('Yes, show me', 'btn main', () => { yes = true; box.close(); });
      row.append(go, act('No, thanks', 'btn', () => box.close()));
      title.id = 'guide-hello'; box.setAttribute('aria-labelledby', title.id);
      box.replaceChildren(set, title, make('p', '', T('I can show you how everything works: a cursor fills in a demo page step by step. It takes a couple of minutes.')), row,
        make('p', 'small', T('You can also open the guide later with the "? Guide" button at the top.')));
      if (key) refocus(box, key); else go.autofocus = true;
    };
    box.addEventListener('close', () => {
      try { localStorage.setItem(SEEN, '1'); } catch { /* it will ask again */ }
      box.remove();
      if (yes) start(app);
    });
    fill(); document.body.append(box); box.showModal();
  }

  function start(app) {
    if (live) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const spot = make('div', 'guide-spot none'), cursor = make('div', 'guide-cursor'), box = make('div', 'guide-box');
    cursor.innerHTML = '<svg viewBox="0 0 34 34"><path d="M4 3v24l6.500-5.700 4 9 4.800-2.100-4-8.900h8.700z" fill="#fff" stroke="#000" stroke-width="2" stroke-linejoin="round"/></svg>';
    const count = make('span', 'count'), title = make('h2', ''), text = make('p', '');
    const act = (cls, fn) => { const b = make('button', cls); b.type = 'button'; b.addEventListener('click', fn); return b; };
    const back = act('btn', () => go(at - 1)), next = act('btn main', () => forward());
    const shut = act('shut', () => end());
    const set = make('div', 'guide-set'); // language, music, sounds: only in the first step
    shut.textContent = '×';
    const row = make('div', 'row'); row.append(count, back, next);
    title.id = 'guide-title'; text.id = 'guide-text';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', title.id); box.setAttribute('aria-describedby', text.id);
    box.append(title, text, set, row, shut);
    function words(key) {
      const s = STEPS[at];
      title.textContent = T(s.title); text.textContent = T(s.text); count.textContent = `${at + 1} / ${STEPS.length}`;
      back.textContent = T('Back'); next.textContent = T(at === STEPS.length - 1 ? 'Finish' : 'Next');
      shut.title = T('Close the guide'); shut.setAttribute('aria-label', shut.title);
      set.hidden = !s.tools; set.replaceChildren(...(s.tools ? app.tools(words) : []));
      if (key) refocus(set, key);
    }
    // The page under the guide cannot be clicked, so nobody presses a real button by accident.
    const page = ['app', 'bar', 'tools', 'dlg'].map(id => document.getElementById(id));

    const pos = { x: innerWidth / 2, y: innerHeight / 2 }, goal = { ...pos }, frame = { x: innerWidth / 2, y: innerHeight / 2, w: 0, h: 0 }, place = { x: innerWidth / 2 - 170, y: innerHeight / 2 + 40 };
    let bright = { x: innerWidth / 2, y: innerHeight / 2, w: 0, h: 0 }; // where the frame goes
    let at = -1, run = null, region = null, aim = null, raf = 0, last = 0;
    const snaps = [];
    // Elements are redrawn after every change, so they are looked up again when they are gone.
    const seen = new Map();
    const get = find => { let e = seen.get(find); if (!e?.isConnected) seen.set(find, e = find?.() || null); return e; };

    function draw(now) {
      raf = requestAnimationFrame(draw);
      const k = calm ? 1 : 1 - Math.exp(-Math.min(50, now - last) / 90); last = now;
      const ease = (o, to) => { for (const p in to) o[p] += (to[p] - o[p]) * k; };
      const a = aim && get(aim), r0 = a?.getBoundingClientRect();
      // (a closed list has no size: the cursor waits where it is)
      if (r0?.width) { goal.x = r0.left + Math.min(r0.width / 2, 120); goal.y = r0.top + Math.min(r0.height / 2, 120); }
      ease(pos, goal);
      cursor.style.transform = `translate(${pos.x - 4}px,${pos.y - 3}px)`;

      const e = region && get(region), W = innerWidth, H = innerHeight;
      if (!region) bright = { x: W / 2, y: H / 2, w: 0, h: 0 };
      if (e) {
        const b = e.getBoundingClientRect(), x = Math.max(4, b.left - 10), y = Math.max(e.closest('#app') ? 60 : 4, b.top - 10); // 60: the top bar
        const w = Math.min(W - 4, b.right + 10) - x, h = Math.min(H - 4, b.bottom + 10) - y;
        // A closed list has no size, and a part may be out of view for a moment: the frame waits instead of flying to the edge.
        if (b.width && w > 24 && h > 24) bright = { x, y, w, h };
      }
      const r = bright;
      ease(frame, r);
      spot.classList.toggle('none', !region);
      Object.assign(spot.style, { left: frame.x + 'px', top: frame.y + 'px', width: frame.w + 'px', height: frame.h + 'px' });

      // The text stands where it does not cover the bright part.
      const w = box.offsetWidth, h = box.offsetHeight, m = 16, fit = (v, max) => Math.max(m, Math.min(v, max - m));
      const to = !region ? { x: (W - w) / 2, y: (H - h) / 2 }
        : r.x + r.w + m + w + m <= W ? { x: r.x + r.w + m, y: fit(r.y, H - h) }
        : r.x - m - w - m >= 0 ? { x: r.x - m - w, y: fit(r.y, H - h) }
        : r.y + r.h + m + h + m <= H ? { x: fit(r.x, W - w), y: r.y + r.h + m }
        : r.y - m - h - m >= 0 ? { x: fit(r.x, W - w), y: r.y - m - h }
        : { x: W - w - m, y: H - h - m };
      ease(place, to);
      box.style.transform = `translate(${Math.round(place.x)}px,${Math.round(place.y)}px)`;
    }

    // What a step can do. "Next" in the middle of a step finishes it at once.
    function actor() {
      const c = { hurry: false, stopped: false, wake: null };
      const check = () => { if (c.stopped) throw STOP; };
      c.wait = async ms => { check(); if (!c.hurry) await new Promise(ok => { c.wake = ok; setTimeout(ok, ms); }); check(); };
      c.look = find => { region = find; };
      c.edit = fn => { check(); fn(app.state); app.render(); };
      const need = find => { const e = find(); if (!e) throw new Error('Guide: nothing to show'); return e; };
      c.move = async find => {
        check(); const e = need(find), r = e.getBoundingClientRect(); aim = find;
        if (r.top < 90 || r.bottom > innerHeight - 40) e.scrollIntoView({ block: 'center', behavior: calm || c.hurry ? 'instant' : 'smooth' });
        const until = Date.now() + 1500;
        do await c.wait(40); while (!c.hurry && Date.now() < until && (Math.hypot(pos.x - goal.x, pos.y - goal.y) > 3 || get(aim) !== need(find)));
      };
      c.point = async (find, sound = 'tap') => {
        await c.move(find);
        if (!c.hurry) { cursor.classList.add('press'); window.Sounds?.play(sound); }
        try { await c.wait(220); } finally { cursor.classList.remove('press'); }
      };
      c.click = async (find, sound) => { await c.point(find, sound); need(find).click(); await c.wait(250); };
      const put = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
      c.type = async (find, value) => {
        await c.point(find);
        for (let i = 1; i <= value.length && !c.hurry; i++) { put(need(find), value.slice(0, i)); await c.wait(45); }
        put(need(find), value); await c.wait(250);
      };
      c.select = async (label, value, sound) => {
        const find = () => input(label);
        c.look(() => field(label)); await c.point(find, sound);
        const e = need(find); e.value = value; e.dispatchEvent(new Event('change', { bubbles: true })); await c.wait(500);
      };
      // Opens a list, types a part of the name, takes the line.
      c.choose = async (find, name, after = region) => {
        await c.click(find, 'open');
        c.look(() => one('#dlg'));
        const line = () => all('#dlg .opt button').find(b => b.textContent === name);
        await c.type(() => one('#dlg input'), name.slice(0, 4).toLowerCase());
        await c.point(line); need(line).click(); c.look(after); await c.wait(300); await c.move(after); await c.wait(200);
      };
      return c;
    }

    async function go(i) {
      stop();
      if (i < at) app.restore(snaps[i]);
      else snaps[i] = app.snap();
      at = i;
      const s = STEPS[i], c = run = actor();
      seen.clear();
      words(); back.disabled = i === 0; next.classList.remove('ready');
      region = s.at || null; if (!s.run) aim = null;
      const e = region && get(region);
      if (e) {
        const r = e.getBoundingClientRect(), w = box.offsetWidth + 42, h = box.offsetHeight + 42;
        // Scroll when the part is not in view, or when there is no room for the text around it.
        const away = r.top < 80 || r.bottom > innerHeight, room = r.right + w <= innerWidth || r.left >= w || r.bottom + h <= innerHeight || r.top >= h;
        if (away || !room) e.scrollIntoView({ block: !room || r.height > innerHeight - 160 ? 'start' : 'center', behavior: calm ? 'instant' : 'smooth' });
      }
      c.done = (async () => {
        try { if (s.run) { await c.wait(900); await s.run(c); } }
        catch (err) { if (err !== STOP) console.error(err); }
        if (run === c && !c.stopped) next.classList.add('ready');
      })();
    }
    function stop() {
      if (run) { run.stopped = true; run.wake?.(); run = null; }
      app.closeList();
    }
    async function forward() {
      const c = run;
      if (!c || c.hurry) return;
      c.hurry = true; c.wake?.(); await c.done;
      if (run !== c) return; // closed or moved back meanwhile
      at === STEPS.length - 1 ? end() : go(at + 1);
    }
    function end() {
      if (!live) return;
      stop(); live = null;
      cancelAnimationFrame(raf); removeEventListener('keydown', keys, true);
      for (const e of [spot, cursor, box]) e.remove();
      for (const e of page) e.inert = false;
      app.leave(); document.getElementById('guide')?.focus({ preventScroll: true });
    }
    function keys(e) {
      const f = { Escape: end, ArrowRight: forward, ArrowLeft: () => at > 0 && go(at - 1) }[e.key];
      if (f) { e.preventDefault(); e.stopPropagation(); f(); }
    }

    live = { end };
    app.enter();
    for (const e of page) e.inert = true;
    document.body.append(spot, box, cursor);
    addEventListener('keydown', keys, true);
    raf = requestAnimationFrame(t => { last = t; draw(t); });
    go(0); next.focus({ preventScroll: true });
  }

  return { start, welcome, get on() { return !!live; }, steps: STEPS.length };
})();
