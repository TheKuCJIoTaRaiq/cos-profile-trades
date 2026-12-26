(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const CAT = window.CATALOG;
  const key = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');

  // ---------- small DOM helper ----------
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'value') e.value = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...kids.flat(Infinity).filter(x => x != null && x !== false && x !== ''));
    return e;
  }

  // ---------- data ----------
  const blankCreature = () => ({ name: '', img: '', fit: 'contain', file: '' });
  const newSkin = name => ({ name, abbr: '', label: '', tag: '', desc: '', palettes: [], material: '', mutations: [], mutMode: 'any', creatures: [blankCreature()] });
  const getPalette = name => [...state.custom.palettes, ...CAT.palettes].find(p => key(p.name) === key(name));
  function firstRun() {
    const pal = n => ({ name: n, colors: [...(CAT.palettes.find(p => p.name === n)?.colors || [])] });
    return {
      skins: [{
        ...newSkin('Zane'), desc: 'Based off my OC Zane', palettes: [pal('Demon'), pal('Heartless')],
        mutations: ['Glow Tail', 'Glimmer'], creatures: Array.from({ length: 4 }, blankCreature)
      }]
    };
  }

  let state, mode = 'edit', tab = 'info', timer, dirty = false, storageOk = true;
  let kept = null; // the real page while the guide shows its demo page
  const skin = () => state.skins[state.active];

  let statusText = '';
  function status(text, bad) { statusText = text; $('status').textContent = T(text); $('status').className = bad ? 'bad' : ''; }
  async function flush() {
    clearTimeout(timer);
    if (!dirty || !storageOk) return;
    dirty = false;
    try { await Store.save(kept ? kept.state : state); if (!dirty) status('Saved'); }
    catch (e) { console.error(e); dirty = true; status('NOT SAVED', true); toast(T('Could not save in this browser. Use "Export backup" to keep your work.'), 'error'); }
  }
  function touch() {
    if (kept) return; // nothing from the demo page is saved
    dirty = true;
    if (!storageOk) return;
    status('Saving...');
    clearTimeout(timer);
    timer = setTimeout(flush, 250);
  }
  const change = fn => { fn(); touch(); render(); };

  let toastTimer;
  // kind picks the sound: 'good', 'error' or 'saved'
  function toast(text, kind = 'good') { $('toast').dataset.kind = kind; $('toast').textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').textContent = '', 5000); }

  // ---------- pictures ----------
  async function readImage(file, max) {
    const url = URL.createObjectURL(file);
    try {
      const i = new Image(); i.src = url; await i.decode();
      const s = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(i.naturalWidth * s)); c.height = Math.max(1, Math.round(i.naturalHeight * s));
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height);
      return { img: c.toDataURL('image/webp', .92), fit: 'contain' };
    } finally { URL.revokeObjectURL(url); }
  }

  // Species are the same names as creatures, so names typed by hand are shared.
  const customOf = kind => state.custom[kind === 'species' ? 'creatures' : kind];
  const nameOf = x => typeof x === 'string' ? x : x.name;
  const allNames = kind => [...customOf(kind), ...CAT[kind]].map(nameOf);
  function nameFromFile(file, kind = 'creatures') {
    const base = file.name.replace(/\.[^.]+$/, '');
    const hit = allNames(kind).find(n => key(n) === key(base));
    if (hit) return hit;
    if (/^(image|img|screenshot|roblox|unknown|photo|\d)/i.test(base)) return '';
    return base.replace(/[_-]+/g, ' ').trim();
  }

  const failed = (bad, good) => bad.length
    ? toast((good ? T('{0} added. ', good) : '') + T('Could not read: {0}. Use PNG, JPG or WEBP.', bad.join(', ')), 'error')
    : good && toast(good === 1 ? T('Picture added') : T('{0} pictures added', good));

  // list: skin creatures or trade slots. Slots may repeat a creature, so there only the file name counts as the same one.
  async function addPictures(files, list, blank, byName, kind) {
    const bad = []; let good = 0;
    for (const f of files) {
      let pic; try { pic = await readImage(f, 1000); } catch { bad.push(f.name); continue; }
      const name = nameFromFile(f, kind);
      const known = byName && name ? list.find(c => key(c.name) === key(name)) : list.find(c => c.img && c.file === f.name);
      let c = known || list.find(c => !c.name && !c.img);
      if (!c) list.push(c = blank());
      Object.assign(c, pic, { file: f.name, name: c.name || name });
      good++;
    }
    return { bad, good };
  }
  const addCreatures = (files, target = skin()) => addPictures(files, target.creatures, blankCreature, true);
  const openKind = () => Store.GOODS.includes(state.trades.kind) ? state.trades.kind : 'slots';
  const addSlots = (files, side = state.trades.side, kind = openKind()) => kind === 'slots'
    ? addPictures(files, state.trades[side], Store.slot, false)
    : addPictures(files, state.trades.goods[kind][side], Store.item, false, kind);
  const dropped = add => async files => { const r = await add(files); touch(); render(); failed(r.bad, r.good); };
  const dropOnGallery = dropped(f => addCreatures(f)), dropOnSlots = dropped(f => addSlots(f));
  async function setPicture(c, files, more = dropOnGallery, kind) {
    const f = files[0]; if (!f) return;
    try { const pic = await readImage(f, 1000); change(() => Object.assign(c, pic, { file: f.name, name: c.name || nameFromFile(f, kind) })); }
    catch { return failed([f.name]); }
    if (files.length > 1) more(files.slice(1));
  }
  async function setAvatar(files) {
    const f = files[0]; if (!f) return;
    try { const pic = await readImage(f, 600); change(() => state.profile.avatar = pic.img); } catch { failed([f.name]); }
  }

  const isImage = f => /\.(png|jpe?g|webp|gif|bmp|avif|svg)$/i.test(f.name);
  async function importFolder(files) {
    let list = files.filter(isImage).map(f => ({ f, dirs: (f.webkitRelativePath || '').split('/').slice(0, -1).map(d => d.toLowerCase()) }));
    // If the whole website folder was picked, take only our own folders.
    const ours = x => ['avatar', 'skins', 'selling', 'buying'].some(d => x.dirs.includes(d));
    if (list.some(ours)) list = list.filter(ours);
    if (!list.length) return toast(T('No pictures in this folder'), 'error');
    list.sort((a, b) => a.f.name.localeCompare(b.f.name, undefined, { numeric: true }));
    const bad = []; let good = 0;
    const av = list.find(x => x.dirs.includes('avatar'));
    if (av) try { state.profile.avatar = (await readImage(av.f, 600)).img; good++; } catch { bad.push(av.f.name); }
    for (const x of list.filter(x => !x.dirs.includes('avatar'))) {
      const side = ['selling', 'buying'].find(d => x.dirs.includes(d)) || (tab === 'trades' && !x.dirs.includes('skins') && state.trades.side);
      if (side) { const r = await addSlots([x.f], side, Store.GOODS.find(k => x.dirs.includes(k)) || (x.dirs.includes(side) ? 'slots' : openKind())); bad.push(...r.bad); good += r.good; continue; }
      // skins/Zane/... goes to the skin called Zane, everything else to the open skin.
      const target = state.skins.find(s => s.name && x.dirs.some(d => key(d) === key(s.name))) || skin();
      const r = await addCreatures([x.f], target); bad.push(...r.bad); good += r.good;
    }
    touch(); render(); failed(bad, good);
  }

  function chooseFiles(opts, done) {
    const i = h('input', { type: 'file', accept: opts.accept, multiple: opts.multiple, webkitdirectory: opts.folder, style: 'display:none', id: 'file-input' });
    $('file-input')?.remove();
    i.addEventListener('change', () => { const f = [...i.files]; i.remove(); if (f.length) done(f); });
    document.body.append(i); i.click();
  }
  const pictures = done => chooseFiles({ accept: 'image/*', multiple: true }, done);

  function dropZone(el, done) {
    el.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); e.stopPropagation(); el.classList.add('drop'); } });
    el.addEventListener('dragleave', () => el.classList.remove('drop'));
    el.addEventListener('drop', e => {
      e.preventDefault(); e.stopPropagation(); el.classList.remove('drop');
      const f = [...e.dataTransfer.files];
      if (f.length) done(f); else toast(T('Save the picture to your PC first, then drop the file here'), 'error');
    });
    return el;
  }
  // A file dropped past a target must not replace the page.
  for (const t of ['dragover', 'drop']) window.addEventListener(t, e => e.preventDefault());

  // ---------- dialogs ----------
  const dlg = $('dlg');
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  function openDialog(...kids) { dlg.replaceChildren(...kids); dlg.classList.toggle('demo', !!kept); if (!dlg.open) kept ? dlg.show() : dlg.showModal(); }

  const KINDS = { creatures: 'creature', palettes: 'palette', materials: 'material', mutations: 'mutation', species: 'species', tokens: 'token', plushies: 'plushie', traits: 'trait' };
  // skip: names that are already taken. Lists without own names (traits) have no "+ Add".
  function pick(kind, done, extra, skip = []) {
    const input = h('input', { type: 'text', placeholder: T('Type a name...'), 'aria-label': T('Search'), autocomplete: 'off' });
    const box = h('div', { class: 'list' });
    const own = customOf(kind) || [], fixed = !customOf(kind);
    // Creatures are plain names; their pictures are in the species list.
    const source = kind === 'creatures' ? CAT.creatures.map(n => CAT.species.find(x => x.name === n) || n) : CAT[kind].filter(x => !skip.includes(x.name));
    const choose = item => { dlg.close(); done(kind === 'creatures' ? nameOf(item) : item); };
    const addNew = text => {
      dlg.close();
      if (kind === 'palettes') { const p = { name: text, colors: [] }; state.custom.palettes.push(p); done(p); }
      else { customOf(kind).push(text); done(text); }
    };
    function draw() {
      const q = key(input.value), text = input.value.trim();
      const all = [...own.map(x => [x, true]), ...source.map(x => [x, false])];
      const found = all.filter(([x]) => key(nameOf(x)).includes(q))
        .sort(([a], [b]) => q ? key(nameOf(b)).startsWith(q) - key(nameOf(a)).startsWith(q) : 0);
      const rows = found.map(([x, mine]) => h('div', { class: 'opt' },
        h('button', { type: 'button', onclick: () => choose(x) },
          x.icon && h('img', { src: x.icon, alt: '', loading: 'lazy' }), nameOf(x),
          x.colors && h('span', { class: 'strip' }, x.colors.map(c => h('i', { style: 'background:' + c })))),
        mine && h('button', { type: 'button', class: 'mini', 'data-sfx': 'remove', title: T('Remove from the list'), 'aria-label': T('Remove {0} from the list', nameOf(x)), onclick: () => { own.splice(own.indexOf(x), 1); touch(); draw(); } }, '×')));
      if (extra && !q) rows.unshift(h('div', { class: 'opt' }, h('button', { type: 'button', onclick: () => choose('') }, extra)));
      if (!fixed && text && !all.some(([x]) => nameOf(x).toLowerCase() === text.toLowerCase()))
        rows.push(h('div', { class: 'opt' }, h('button', { type: 'button', class: 'own', onclick: () => addNew(text) }, T('+ Add "{0}"', text))));
      box.replaceChildren(...rows); box.scrollTop = 0;
    }
    input.addEventListener('input', draw);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (input.value.trim()) box.querySelector('button')?.click(); } });
    openDialog(h('h2', {}, T('Choose a ' + KINDS[kind])), input, box,
      h('div', { class: 'row' }, !fixed && h('span', { class: 'label' }, T('Not in the list? Type it.')), h('span', { class: 'space' }),
        h('button', { type: 'button', class: 'btn', onclick: () => dlg.close() }, T('Cancel'))));
    draw(); input.focus();
  }

  function editColors(p) {
    const work = [...p.colors], box = h('div', { class: 'colors' });
    function draw() {
      box.replaceChildren(...work.map((c, i) => {
        const col = h('input', { type: 'color', value: c, 'aria-label': T('Color {0}', i + 1) });
        const hex = h('input', { type: 'text', value: c, maxlength: 7, 'aria-label': T('Color code {0}', i + 1) });
        col.addEventListener('input', () => { work[i] = hex.value = col.value; });
        hex.addEventListener('input', () => {
          const v = (hex.value.trim().startsWith('#') ? '' : '#') + hex.value.trim();
          if (/^#[0-9a-f]{6}$/i.test(v)) work[i] = col.value = v.toLowerCase();
        });
        return h('div', { class: 'row' }, col, hex, h('button', { type: 'button', class: 'mini', 'data-sfx': 'remove', 'aria-label': T('Remove color {0}', i + 1), onclick: () => { work.splice(i, 1); draw(); } }, '×'));
      }));
    }
    draw();
    openDialog(h('h2', {}, T('Colors: {0}', p.name)), box,
      h('button', { type: 'button', class: 'btn', onclick: () => { work.push(work.at(-1) || '#900011'); draw(); box.scrollTop = 1e5; } }, T('+ Color')),
      h('div', { class: 'row end' },
        h('button', { type: 'button', class: 'btn', onclick: () => dlg.close() }, T('Cancel')),
        h('button', { type: 'button', class: 'btn main', onclick: () => {
          dlg.close();
          change(() => {
            p.colors = [...work];
            const own = state.custom.palettes.find(x => key(x.name) === key(p.name));
            if (own) own.colors = [...work];
          });
        } }, T('Done'))));
  }

  // ---------- pieces used by both modes ----------
  function dna() {
    const t = document.createElement('template');
    t.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 54" fill="none" stroke="#bdbdbd" stroke-width="4"><path d="M6 2c0 14 22 12 22 25S6 38 6 52M28 2c0 14-22 12-22 25s22 11 22 25"/><path stroke-width="3" d="M9 8h16M9 46h16M12 14h10M12 40h10"/></svg>';
    return t.content.firstChild;
  }
  const mutIcon = (name, small) => {
    const icon = CAT.mutations.find(m => key(m.name) === key(name))?.icon;
    return h('div', { class: 'ico' + (small ? ' small' : '') }, icon ? h('img', { src: icon, alt: '' }) : dna());
  };
  const ball = bg => h('div', { class: 'ball', style: 'background:' + bg });
  // Bright colors on top, dark ones at the bottom, like the palette spheres in the game.
  function sphereOrder(colors) {
    const info = colors.map(c => {
      const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
      return { c, band: Math.round(Math.max(r, g, b) / 16), lum: .21 * r + .72 * g + .07 * b };
    });
    return info.sort((x, y) => y.band - x.band || y.lum - x.lum).map(x => x.c);
  }
  function paletteIcon(p) {
    if (!p.colors.length) return h('div', { class: 'ico none' }, '?');
    return h('div', { class: 'ico' }, ball(p.colors.length === 1 ? p.colors[0]
      : `linear-gradient(${sphereOrder(p.colors).map((c, i, a) => `${c} ${(i + .5) / a.length * 100}%`).join(',')})`));
  }
  function materialIcon(name) {
    if (!name) return h('div', { class: 'ico none' });
    const m = CAT.materials.find(m => key(m.name) === key(name));
    return h('div', { class: 'ico' + (m?.fill ? ' fill' : '') }, m?.icon ? h('img', { src: m.icon, alt: '' }) : ball('linear-gradient(#ddd,#777)'));
  }
  const skinTexts = s => [
    s.label && h('div', { class: 'label' }, s.label),
    h('div', { class: 'big' }, s.abbr || s.name || T('Untitled')),
    s.abbr && s.name && h('div', { class: 'full' }, s.name),
    s.tag && h('div', { class: 'tag' }, s.tag)
  ];
  const at = s => s && '@' + s.replace(/^@/, '');

  // ---------- controls for edit mode ----------
  // Texts of buttons and fields are translated here. A title can bring a value: ['Remove {0}', name].
  const mini = (text, title, onclick, disabled) => {
    const [t, ...values] = [].concat(title), label = T(t, ...values);
    const sfx = t.startsWith('Remove') ? 'remove' : t.startsWith('Copy') ? 'add' : null;
    return h('button', { type: 'button', class: 'mini', title: label, 'aria-label': label, 'data-sfx': sfx, onclick, disabled }, T(text));
  };
  function mover(list, i, what) {
    const swap = j => change(() => { [list[i], list[j]] = [list[j], list[i]]; });
    return [
      mini('←', ['Move {0} back', what], () => swap(i - 1), i === 0),
      mini('→', ['Move {0} forward', what], () => swap(i + 1), i === list.length - 1),
      mini('×', ['Remove {0}', what], () => change(() => list.splice(i, 1)))
    ];
  }
  function field(label, obj, prop, placeholder, opts = {}) {
    const el = h(opts.area ? 'textarea' : 'input', { placeholder: T(placeholder), value: obj[prop], rows: opts.area && 2, spellcheck: 'false' });
    el.addEventListener('input', () => { obj[prop] = el.value; touch(); opts.after?.(); });
    return h('label', { class: 'field' + (opts.wide ? ' wide' : '') }, T(label), el);
  }
  const pickBtn = (text, blank, onclick) => h('button', { type: 'button', class: 'pick' + (text ? '' : ' blank'), onclick }, text || T(blank));

  // ---------- profile ----------
  function profileView() {
    const p = state.profile;
    const contacts = [
      (p.robloxUser || p.robloxDisplay) && h('div', {}, h('div', { class: 'label' }, 'Roblox'),
        h('div', { class: 'value' }, p.robloxDisplay || at(p.robloxUser)),
        p.robloxDisplay && p.robloxUser && h('div', { class: 'sub' }, at(p.robloxUser))),
      p.discord && h('div', {}, h('div', { class: 'label' }, 'Discord'), h('div', { class: 'value' }, p.discord))
    ].filter(Boolean);
    if (!p.avatar && !p.nick && !contacts.length && !p.about) return null;
    return h('section', { class: 'profile' },
      p.avatar && h('div', { class: 'avatar' }, h('img', { src: p.avatar, alt: '' })),
      h('div', { class: 'who' }, p.nick && h('div', { class: 'nick' }, p.nick),
        contacts.length > 0 && h('div', { class: 'contacts' }, contacts),
        p.about && h('div', { class: 'desc' }, p.about)));
  }
  function profileEdit() {
    const p = state.profile;
    return h('section', { class: 'profile' },
      h('div', {},
        dropZone(h('button', { type: 'button', class: 'avatar', 'aria-label': T('Choose avatar'), onclick: () => pictures(setAvatar) },
          p.avatar ? h('img', { src: p.avatar, alt: '' }) : h('div', { class: 'hint' }, T('Avatar: click or drop a picture'))), setAvatar),
        p.avatar && h('div', { class: 'row' }, mini('Remove', 'Remove avatar', () => change(() => p.avatar = '')))),
      h('div', { class: 'who' }, h('div', { class: 'fields' },
        field('Nickname', p, 'nick', 'Your nickname', { wide: true }),
        field('Roblox username', p, 'robloxUser', '@username'),
        field('Roblox display name', p, 'robloxDisplay', 'Display name'),
        field('Discord', p, 'discord', 'Discord username'),
        field('About (optional)', p, 'about', 'A few words about you', { area: true, wide: true }))));
  }

  // ---------- skins ----------
  function switcher(edit) {
    if (state.skins.length < 2) return null;
    return h('div', { class: 'switch' }, state.skins.map((s, i) => h(edit === 'export' ? 'div' : 'button', {
      type: edit === 'export' ? null : 'button', class: 'skin-card' + (i === state.active ? ' on' : ''),
      'aria-pressed': edit === 'export' ? null : String(i === state.active),
      onclick: () => change(() => state.active = i)
    }, skinTexts(s))));
  }
  function skinEdit(s) {
    const after = () => { const old = document.querySelector('#app .switch'); if (old) old.replaceWith(switcher(true)); };
    const i = state.active;
    const go = j => change(() => { [state.skins[i], state.skins[j]] = [state.skins[j], state.skins[i]]; state.active = j; });
    return h('section', { class: 'body', style: 'padding:0;gap:12px' },
      h('div', { class: 'row' }, h('span', { class: 'label' }, T('Skin {0} of {1}', i + 1, state.skins.length)), h('span', { class: 'space' }),
        state.skins.length > 1 && [
          mini('←', 'Move skin back', () => go(i - 1), i === 0),
          mini('→', 'Move skin forward', () => go(i + 1), i === state.skins.length - 1),
          mini('Remove skin', 'Remove skin', () => {
            if (confirm(T('Remove the skin "{0}" with all its pictures?', s.name || T('Untitled')))) change(() => { state.skins.splice(i, 1); state.active = Math.max(0, i - 1); });
          })],
        mini('+ Add skin', 'Add skin', () => change(() => { state.skins.push(newSkin(T('New skin'))); state.active = state.skins.length - 1; }))),
      h('div', { class: 'fields four' },
        field('Skin name', s, 'name', 'Skin name', { after }),
        field('Short name (optional)', s, 'abbr', 'For example EoG', { after }),
        field('Label (optional)', s, 'label', 'For example Main skin', { after }),
        field('Tag (optional)', s, 'tag', 'For example Paired skin', { after }),
        field('Description (optional)', s, 'desc', 'What is this skin about?', { area: true, wide: true })));
  }
  function skinView(s, exporting) {
    if (state.skins.length < 2) return h('section', { class: 'hero' }, skinTexts(s), s.desc && h('div', { class: 'desc', style: 'margin-top:8px' }, s.desc));
    return [switcher(exporting ? 'export' : false),
      h('div', { class: 'title' }, [s.label, [s.abbr, s.name].filter(Boolean).join(' — ') || T('Untitled')].filter(Boolean).join(' · ')),
      s.desc && h('div', { class: 'desc' }, s.desc)];
  }

  function gallery(s, edit) {
    if (!edit && !s.creatures.length) return null;
    const tiles = s.creatures.map((c, i) => {
      const inner = c.img ? h('img', { src: c.img, alt: c.name, class: c.fit === 'cover' && 'cover' }) : h('span', { class: 'q' }, '?');
      const cls = 'tile' + (c.img ? '' : ' empty');
      if (!edit) return h('div', { class: cls }, h('div', { class: 'pic' }, inner), c.name && h('div', { class: 'name' }, c.name));
      const set = f => setPicture(c, f);
      return dropZone(h('div', { class: cls },
        h('button', { type: 'button', class: 'pic', 'aria-label': T('Choose picture'), title: T('Click or drop a picture'), onclick: () => pictures(set) }, inner),
        h('div', { style: 'height:8px' }),
        pickBtn(c.name, 'Choose creature', () => pick('creatures', n => change(() => c.name = n), T('No name'))),
        h('div', { class: 'row' }, mover(s.creatures, i, 'creature'),
          c.img && mini(c.fit === 'cover' ? 'Fit' : 'Fill', c.fit === 'cover' ? 'Show the whole picture' : 'Fill the square', () => change(() => c.fit = c.fit === 'cover' ? 'contain' : 'cover')))), set);
    });
    if (edit) tiles.push(dropZone(h('div', { class: 'add', style: 'display:grid;gap:8px;align-content:center' },
      h('button', { type: 'button', class: 'btn', onclick: () => pictures(dropOnGallery) }, T('+ Pictures')),
      h('button', { type: 'button', class: 'btn', onclick: () => change(() => s.creatures.push(blankCreature())) }, T('+ Empty slot')),
      h('div', { class: 'hint' }, T('or drop files here'))), dropOnGallery));
    return h('section', { class: 'gallery' }, tiles);
  }

  function cards(s, edit) {
    const out = s.palettes.map((p, i) => h('div', { class: 'card' }, paletteIcon(p), h('div', { class: 'info' },
      h('div', { class: 'label' }, T('Palette')),
      edit ? pickBtn(p.name, 'Choose palette', () => pick('palettes', x => change(() => s.palettes[i] = { name: x.name, colors: [...x.colors] })))
        : h('div', { class: 'value' }, p.name),
      p.colors.length > 0 && h('div', { class: 'dots' }, p.colors.map(c => h('div', { class: 'dot', style: 'background:' + c }))),
      edit && h('div', { class: 'row' }, mini('Colors', 'Edit colors', () => editColors(p)), mover(s.palettes, i, 'palette')))));
    if (edit) out.push(h('button', { type: 'button', class: 'add', onclick: () => pick('palettes', x => {
      change(() => s.palettes.push({ name: x.name, colors: [...x.colors] }));
      if (!x.colors.length) editColors(s.palettes.at(-1));
    }) }, T('+ Palette')));

    out.push(h('div', { class: 'card' + (s.material ? '' : ' dashed') }, materialIcon(s.material), h('div', { class: 'info' },
      h('div', { class: 'label' }, T('Material')),
      edit ? pickBtn(s.material || T('None'), '', () => pick('materials', x => change(() => s.material = x.name || x), T('None')))
        : h('div', { class: 'value' }, s.material || T('None')))));

    const many = s.mutations.length > 1;
    if (edit || s.mutations.length) out.push(h('div', { class: 'card' },
      !edit && !many && mutIcon(s.mutations[0]),
      h('div', { class: 'info' },
        h('div', { class: 'label' }, T(many ? 'Required mutations' : 'Required mutation'), many && !edit && [' · ', h('span', { class: 'mode' }, T(s.mutMode === 'all' ? 'all of' : 'any of'))]),
        !edit && !many ? h('div', { class: 'value' }, s.mutations[0]) : h('div', { class: 'muts' }, s.mutations.map((m, i) => h('div', {},
          h('div', { class: 'mut' }, mutIcon(m, true), edit
            ? h('div', { class: 'value' }, pickBtn(m, '', () => pick('mutations', x => change(() => s.mutations[i] = x.name || x))))
            : h('div', { class: 'value' }, m)),
          edit && h('div', { class: 'row' }, mover(s.mutations, i, 'mutation'))))),
        edit && h('div', { class: 'row' },
          mini('+ Mutation', 'Add mutation', () => pick('mutations', x => change(() => s.mutations.push(x.name || x)))),
          many && mini(s.mutMode === 'all' ? 'Mode: all of' : 'Mode: any of', 'Switch between any of and all of', () => change(() => s.mutMode = s.mutMode === 'all' ? 'any' : 'all'))))));

    const fav = state.profile.fav;
    if (edit || fav) out.push(h('div', { class: 'card dashed' }, fav ? mutIcon(fav) : h('div', { class: 'ico none' }, '?'), h('div', { class: 'info' },
      h('div', { class: 'label' }, T('Favorite mutation')),
      edit ? pickBtn(fav, 'Choose (optional)', () => pick('mutations', x => change(() => state.profile.fav = x.name || x), T('None')))
        : h('div', { class: 'value' }, fav),
      h('div', { class: 'label', style: 'letter-spacing:0;margin-top:3px' }, T('Not part of the skin')))));
    return h('section', { class: 'cards' }, out);
  }

  // how: 'edit' | 'preview' | 'export'
  function infoSheet(how) {
    const edit = how === 'edit', s = skin();
    return h('div', { class: 'sheet' + (edit ? ' edit' : '') }, h('div', { class: 'frame' },
      h('div', { class: 'head' }, T('[ INFO ]')),
      h('div', { class: 'body' },
        edit ? profileEdit() : profileView(),
        edit ? [switcher(true), skinEdit(s)] : skinView(s, how === 'export'),
        gallery(s, edit), cards(s, edit))));
  }

  // ---------- trades: the section itself lives in trades.js ----------
  const tradesSheet = (how, only) => window.Trades.sheet({
    h, how, only, state, change, touch, pick, pictures, dropZone, setPicture, dropOnSlots, mini, mover, field, pickBtn, mutIcon, at, saveImage, paletteIcon, materialIcon, editColors, same: (a, b) => key(a) === key(b)
  });

  // ---------- page ----------
  const fileName = parts => parts.filter(Boolean).join('-').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  async function saveImage(e, only) {
    const b = e.currentTarget, text = b.textContent; b.disabled = true; b.textContent = T('Saving...');
    try {
      const blob = await sheetToPng(tab === 'info' ? infoSheet('export') : tradesSheet('export', only));
      const name = fileName(tab === 'info' ? [state.profile.nick, skin().name] : [state.profile.nick, state.trades.side, state.trades.kind !== 'slots' && state.trades.kind, only?.name]) || 'info';
      Store.download(blob, name + '.png');
      toast(T('Picture saved to your Downloads folder'), 'saved');
    } catch (err) { console.error(err); toast(T('Could not make the picture: {0}', T(err.message)), 'error'); }
    b.disabled = false; b.textContent = text;
  }
  async function importBackup([f]) {
    let next;
    try { next = await Store.readBackup(f); } catch (e) { return toast(T('This file is not a working backup'), 'error'); }
    if (!confirm(T('Replace everything on this page with the backup?'))) return;
    state = next; touch(); render(); toast(T('Backup restored'));
  }

  // ---------- the guide (guide.js) plays on a demo page; the real one waits in "kept" ----------
  const guide = {
    get state() { return state; },
    render: () => render(),
    tools,
    closeList: () => dlg.close(),
    snap: () => structuredClone({ state, tab, mode }),
    restore(s) { ({ state, tab, mode } = structuredClone(s)); bar(); render(); },
    enter() {
      flush();
      kept = { state, tab, mode, y: scrollY };
      guide.restore({ state: Store.clean({ skins: [newSkin('')] }), tab: 'info', mode: 'edit' }); scrollTo(0, 0);
    },
    leave() { const k = kept; kept = null; ({ state, tab, mode } = k); bar(); render(); scrollTo(0, k.y); }
  };

  // Music, sounds, language. The same buttons stand in the corner and in the guide; "after" is called there after a click.
  const LANGS = { en: 'English', ru: 'Русский', ko: '한국어', es: 'Español' };
  function tools(after) {
    const btn = (key, text, onclick, attrs) => h('button', { type: 'button', class: 'btn', 'data-tool': key, onclick: () => { onclick(); after?.(key); }, ...attrs }, text);
    const sw = (key, text, what, title) => what && btn(key, T(text), () => { what.toggle(); bar(); }, { id: !after && key, title: T(title), 'aria-pressed': String(what.on) });
    const lang = l => btn(l, after ? LANGS[l] : l.toUpperCase(), () => { Lang.set(l); if (statusText) $('status').textContent = T(statusText); bar(); render(); },
      { lang: l, title: LANGS[l], 'aria-label': LANGS[l], 'aria-pressed': String(Lang.now === l), 'data-sfx': 'tab' });
    return [sw('music', 'Music', window.Music, 'Turn background music on or off'), sw('sound', 'Sound', window.Sounds, 'Turn interface sounds on or off'),
      h('div', { class: 'seg langs' }, ...Object.keys(LANGS).map(lang))].filter(Boolean);
  }

  function bar() {
    const b = (text, onclick, attrs) => h('button', { type: 'button', class: 'btn', onclick, ...attrs }, T(text));
    const setTab = t => () => { tab = t; bar(); render(); };
    const setMode = m => () => { mode = m; bar(); render(); };
    const old = $('status');
    $('bar').replaceChildren(...[
      b('Info', setTab('info'), { 'aria-current': tab === 'info' && 'page', 'data-sfx': 'tab' }),
      b('Trades', setTab('trades'), { 'aria-current': tab === 'trades' && 'page', 'data-sfx': 'tab' }),
      window.Guide && b('? Guide', () => Guide.start(guide), { id: 'guide', title: T('Show how to fill everything in'), 'data-sfx': 'open' }),
      h('span', { class: 'space' }), old || h('span', { id: 'status' }),
      b('Import folder', () => chooseFiles({ folder: true, multiple: true }, importFolder)),
      b('Export backup', () => { Store.exportBackup(state); toast(T('Backup saved to your Downloads folder')); }),
      b('Import backup', () => chooseFiles({ accept: '.json' }, importBackup)),
      h('div', { class: 'seg' }, b('Edit', setMode('edit'), { 'aria-pressed': String(mode === 'edit') }), b('Preview', setMode('preview'), { 'aria-pressed': String(mode === 'preview') })),
      b('Save as image', e => saveImage(e), { class: 'btn main' })].filter(Boolean));
    $('tools').replaceChildren(...tools());
  }
  function render() {
    const y = scrollY;
    $('app').replaceChildren(tab === 'info' ? infoSheet(mode) : tradesSheet(mode));
    window.Trades.fit($('app'));
    scrollTo(0, y);
  }

  async function start() {
    let saved;
    bar();
    try { saved = await Store.load(); } catch (e) { console.error(e); storageOk = false; }
    try { state = Store.clean(saved || firstRun()); }
    catch (e) { console.error(e); state = Store.clean(firstRun()); }
    render();
    if (storageOk) navigator.storage?.persist?.().catch(() => {});
    else { status('NOT SAVED', true); toast(T('This browser does not allow saving. Use "Export backup" to keep your work.'), 'error'); }
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
    window.addEventListener('pagehide', flush);
    window.Guide?.welcome(guide); // only on the first visit
  }
  start();
})();
