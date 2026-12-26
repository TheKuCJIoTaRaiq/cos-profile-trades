// Languages. The English text in the code is the key; Russian is looked up here,
// Korean and Spanish are in lang-ko.js and lang-es.js.
// {0} is replaced with a value. Names from the game (creatures, stages, Ven, Mush) stay as they are in the game.
window.Lang = (() => {
  const KEY = 'cos-lang';
  const RU = {
    // top bar and corner
    'Info': 'Инфо', 'Trades': 'Трейды', 'Import folder': 'Из папки', 'Export backup': 'Скачать бэкап', 'Import backup': 'Загрузить бэкап',
    'Edit': 'Правка', 'Preview': 'Просмотр', 'Save as image': 'Сохранить картинку', 'Music': 'Музыка', 'Sound': 'Звук',
    'Turn background music on or off': 'Включить или выключить фоновую музыку', 'Turn interface sounds on or off': 'Включить или выключить звуки кнопок',
    'Saved': 'Сохранено', 'Saving...': 'Сохраняю...', 'NOT SAVED': 'НЕ СОХРАНЕНО',

    // messages
    'Could not save in this browser. Use "Export backup" to keep your work.': 'Браузер не смог сохранить данные. Нажмите «Скачать бэкап», чтобы ничего не потерять.',
    'This browser does not allow saving. Use "Export backup" to keep your work.': 'Этот браузер не разрешает сохранять данные. Нажмите «Скачать бэкап», чтобы ничего не потерять.',
    '{0} added. ': 'Добавлено: {0}. ', 'Could not read: {0}. Use PNG, JPG or WEBP.': 'Не удалось открыть: {0}. Подойдут PNG, JPG или WEBP.',
    'Picture added': 'Картинка добавлена', '{0} pictures added': 'Добавлено картинок: {0}', 'No pictures in this folder': 'В этой папке нет картинок',
    'Save the picture to your PC first, then drop the file here': 'Сначала сохраните картинку на компьютер, потом перетащите сюда файл',
    'Picture saved to your Downloads folder': 'Картинка сохранена в папку «Загрузки»', 'Could not make the picture: {0}': 'Не удалось сделать картинку: {0}',
    'The browser could not create the picture': 'браузер не смог её создать', 'This file is not a working backup': 'Этот файл не похож на рабочий бэкап',
    'Replace everything on this page with the backup?': 'Заменить всё на странице данными из бэкапа?', 'Backup restored': 'Бэкап загружен', 'Backup saved to your Downloads folder': 'Бэкап сохранён в папку «Загрузки»',

    // choosing from a list
    'Type a name...': 'Введите название...', 'Search': 'Поиск', 'Not in the list? Type it.': 'Нет в списке? Впишите.', 'Cancel': 'Отмена', 'Done': 'Готово',
    '+ Add "{0}"': '+ Добавить «{0}»', 'Remove from the list': 'Удалить из списка', 'Remove {0} from the list': 'Удалить {0} из списка',
    'Choose a creature': 'Выберите существо', 'Choose a palette': 'Выберите палитру', 'Choose a material': 'Выберите материал', 'Choose a mutation': 'Выберите мутацию',
    'Choose a species': 'Выберите вид', 'Choose a token': 'Выберите токен', 'Choose a plushie': 'Выберите плюш',
    'Color {0}': 'Цвет {0}', 'Color code {0}': 'Код цвета {0}', 'Remove color {0}': 'Удалить цвет {0}', 'Colors: {0}': 'Цвета: {0}', '+ Color': '+ Цвет', 'Colors': 'Цвета', 'Edit colors': 'Изменить цвета',

    // profile and skins
    '[ INFO ]': '[ ИНФО ]', 'Choose avatar': 'Выбрать аватар', 'Avatar: click or drop a picture': 'Аватар: нажмите или перетащите картинку', 'Remove': 'Удалить', 'Remove avatar': 'Удалить аватар',
    'Nickname': 'Ник', 'Your nickname': 'Ваш ник', 'Roblox username': 'Юзернейм в Roblox', '@username': '@username', 'Roblox display name': 'Имя в Roblox', 'Display name': 'Отображаемое имя',
    'Discord username': 'Ник в Discord', 'About (optional)': 'О себе (по желанию)', 'A few words about you': 'Пара слов о себе',
    'Skin {0} of {1}': 'Скин {0} из {1}', 'Move skin back': 'Сдвинуть скин назад', 'Move skin forward': 'Сдвинуть скин вперёд', 'Remove skin': 'Удалить скин', '+ Add skin': '+ Добавить скин', 'Add skin': 'Добавить скин',
    'Remove the skin "{0}" with all its pictures?': 'Удалить скин «{0}» вместе со всеми картинками?', 'New skin': 'Новый скин', 'Untitled': 'Без названия',
    'Skin name': 'Название скина', 'Short name (optional)': 'Коротко (по желанию)', 'For example EoG': 'Например EoG', 'Label (optional)': 'Подпись (по желанию)', 'For example Main skin': 'Например Основной скин',
    'Tag (optional)': 'Метка (по желанию)', 'For example Paired skin': 'Например Парный скин', 'Description (optional)': 'Описание (по желанию)', 'What is this skin about?': 'О чём этот скин?',
    'Choose picture': 'Выбрать картинку', 'Click or drop a picture': 'Нажмите или перетащите картинку', 'Click or drop your own picture': 'Нажмите или перетащите свою картинку',
    'Choose creature': 'Выбрать существо', 'No name': 'Без имени', 'Fit': 'Вписать', 'Fill': 'Заполнить', 'Show the whole picture': 'Показать картинку целиком', 'Fill the square': 'Заполнить весь квадрат',
    '+ Pictures': '+ Картинки', '+ Empty slot': '+ Пустой слот', 'or drop files here': 'или перетащите файлы сюда',
    'Palette': 'Палитра', 'Choose palette': 'Выбрать палитру', '+ Palette': '+ Палитра', 'Material': 'Материал', 'None': 'Нет',
    'Required mutation': 'Нужная мутация', 'Required mutations': 'Нужные мутации', 'all of': 'все', 'any of': 'любая из', '+ Mutation': '+ Мутация', 'Add mutation': 'Добавить мутацию',
    'Mode: all of': 'Режим: все', 'Mode: any of': 'Режим: любая из', 'Switch between any of and all of': 'Переключить: любая из них или все сразу',
    'Favorite mutation': 'Любимая мутация', 'Choose (optional)': 'Выбрать (по желанию)', 'Not part of the skin': 'Не относится к скину',
    'Move {0} back': 'Сдвинуть назад', 'Move {0} forward': 'Сдвинуть вперёд', 'Remove {0}': 'Удалить', 'Copy {0}': 'Сделать копию', 'Copy': 'Копия',

    // trades: these words also appear in the pictures
    'Selling': 'Продаю', 'Buying': 'Покупаю', 'Selling list': 'Продажа', 'Buying list': 'Покупка', 'I have': 'Есть', 'I want': 'Ищу', 'Price': 'Цена', 'Paying': 'Плачу', 'Sold': 'Продано', 'Bought': 'Куплено',
    'Slots': 'Слоты', 'Species': 'Виды', 'Palettes': 'Палитры', 'Materials': 'Материалы', 'Tokens': 'Токены', 'Plushies': 'Плюши', 'All in one': 'Всё вместе', 'Swap': 'Обмен',
    ' each': ' за\u00a0шт.', 'Bulk {0}+ pcs': 'Опт от {0}', 'Bulk {0}': 'Опт {0}', 'RESERVED': 'БРОНЬ',
    'Gender': 'Пол', 'Female': 'Самка', 'Male': 'Самец', 'Stage': 'Стадия', 'Age': 'Возраст', 'Mutation': 'Мутация', 'Any': 'Любая', 'Any|m': 'Любой', 'Nothing here right now.': 'Сейчас здесь пусто.',

    // trades: fields
    'Elder': 'Элдер', 'Elder type': 'Тип старейшины', 'Traits': 'Трейты', '+ Trait': '+ Трейт', 'Add trait': 'Добавить трейт', 'Choose a trait': 'Выберите трейт', 'Upgraded': 'Улучшен',
    'Fewer upgrades: {0}': 'Меньше улучшений: {0}', 'More upgrades: {0}': 'Больше улучшений: {0}', '+ Add creature': '+ Добавить существо',
    'Status': 'Статус', 'Available': 'Актуально', 'Reserved': 'Бронь', 'Currency': 'Валюта', 'none': 'нет', 'Name your price': 'Покупатель называет свою цену', 'Quantity': 'Количество',
    'Each': 'За штуку', 'The price is for one piece': 'Цена указана за одну штуку', 'Bulk from': 'Опт от', 'Price or %': 'Цена или %', 'Remove bulk price': 'Удалить оптовую цену', '+ Bulk price': '+ Оптовая цена', 'Cheaper when they take many': 'Дешевле, если берут много',
    'Also takes': 'Также беру', 'Your own tag': 'Своя пометка', 'Anything else you take': 'Что ещё берёте', 'Note': 'Заметка', 'For example: no lowballs': 'Например: без лоуболов',
    'Remove picture': 'Удалить картинку', 'Remove your own picture': 'Удалить свою картинку', 'Not shown': 'Не показывать', 'Veneration': 'Венерация', 'Stage (or Any)': 'Стадия (или любая)', 'Mutations': 'Мутации', 'Any mutation is fine': 'Подойдёт любая мутация',
    'Choose species': 'Выбрать вид', 'Choose material': 'Выбрать материал', 'Choose token': 'Выбрать токен', 'Choose plushie': 'Выбрать плюш',
    '+ Add species': '+ Добавить вид', '+ Add palette': '+ Добавить палитру', '+ Add material': '+ Добавить материал', '+ Add token': '+ Добавить токен', '+ Add plushie': '+ Добавить плюш',
    'Save this slot': 'Сохранить этот слот', 'Save this species': 'Сохранить этот вид', 'Save this palette': 'Сохранить эту палитру', 'Save this material': 'Сохранить этот материал', 'Save this token': 'Сохранить этот токен', 'Save this plushie': 'Сохранить этот плюш',
    'Fill in Roblox and Discord on the Info tab: they appear at the bottom of the picture.': 'Заполните Roblox и Discord на вкладке «Инфо»: они появятся внизу картинки.',
    'Cards in a row (in the picture)': 'Карточек в ряду (на картинке)', '{0} cards in a row': 'Карточек в ряду: {0}', 'Show': 'Показать', 'Show or hide: {0}': 'Показать или скрыть: {0}', 'To change a card, open its own tab.': 'Чтобы изменить карточку, откройте её вкладку.'
  };

  const all = { en: {}, ru: RU, ko: {}, es: {} };
  let lang = 'en';
  try { lang = all[localStorage.getItem(KEY)] ? localStorage.getItem(KEY) : 'en'; } catch { /* storage is blocked: English */ }
  document.documentElement.lang = lang;

  // "Any|m" is the English "Any" with a note for the translation; the note is never shown.
  window.T = (text, ...values) => (all[lang][text] || text.replace(/\|[a-z]$/, '')).replace(/\{(\d)\}/g, (m, i) => values[i] ?? m);
  return {
    all,
    get now() { return lang; },
    set(l) {
      lang = l; document.documentElement.lang = l;
      try { localStorage.setItem(KEY, l); } catch { /* works until the page is closed */ }
    }
  };
})();
