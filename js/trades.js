// The Trades section. Every kind of goods has two separate lists, Selling and Buying, and one picture for each.
// "All" puts the lists together into one picture.
window.Trades = (() => {
  const SIDES = {
    selling: { title: 'Selling', sub: 'I have', pay: 'Price', done: 'Sold' },
    buying: { title: 'Buying', sub: 'I want', pay: 'Paying', done: 'Bought' }
  };
  const TAGS = ['Swap', 'Slots', 'Species', 'Tokens', 'Plushies', 'Palettes', 'Materials'];
  const KINDS = { slots: 'Slots', species: 'Species', palettes: 'Palettes', materials: 'Materials', tokens: 'Tokens', plushies: 'Plushies' };
  const ONE = { species: 'species', palettes: 'palette', materials: 'material', tokens: 'token', plushies: 'plushie' };
  // Young stages go by age, the later ones by veneration level.
  const STAGES = [
    { name: 'Baby', from: 1, to: 32 }, { name: 'Teen', from: 33, to: 65 }, { name: 'Adult', from: 66, to: 100 }, { name: 'Elder', from: 101, to: 200 },
    { name: 'Full elder', ven: 1 }, { name: 'Sage', ven: 2 }, { name: 'Master', ven: 3 }, { name: 'Venerated', ven: 4 }, { name: 'Ancient', ven: 5 }
  ];
  const stageOf = s => STAGES.find(x => x.name === s.stage);
  const ageIn = (x, age) => Number(age) >= x.from && Number(age) <= x.to;

  // Stage, veneration and age describe the same thing, so changing one keeps the others in step.
  function setStage(s, name) {
    s.stage = name;
    const x = stageOf(s);
    if (!x) return;
    s.ven = x.ven || 0;
    if (!x.ven && /^\d+$/.test(s.age.trim()) && !ageIn(x, s.age)) s.age = '';
  }
  function setVen(s, ven) {
    s.ven = ven;
    if (ven > 0) s.stage = STAGES.find(x => x.ven === ven).name;
    else if (stageOf(s)?.ven) s.stage = '';
  }
  function ageTyped(s) {
    if (s.ven > 0 || (s.stage && !stageOf(s))) return;
    const x = STAGES.find(x => x.from && ageIn(x, s.age));
    if (x) s.stage = x.name;
  }
  const isBlank = s => !s.name && !s.img && !s.ven && !s.gender && !s.stage && !s.age && !s.traits.length && !s.mutations.length && !s.mutAny && !s.price && !s.nyp && !s.tags.length && !s.offer && !s.note;

  const isBlankItem = s => !s.name && !s.img && !s.qty && !s.price && !s.nyp && !s.tags.length && !s.offer && !s.note;

  // 1500 -> 1,500; anything that is not a plain number stays as typed.
  const money = t => /^\d+$/.test(t.trim()) ? t.trim().replace(/\B(?=(\d{3})+$)/g, ',') : t.trim();
  const number = t => /^\d[\d,\s]*(\.\d+)?$/.test(t.trim()) ? Number(t.replace(/[,\s]/g, '')) : NaN;

  // A bulk price is either a new price or a discount such as 20%.
  function bulkPrice(s, b) {
    const base = s.nyp || !s.each ? NaN : number(s.price), percent = b.price.trim().match(/^-?\s*(\d+(?:\.\d+)?)\s*%$/);
    if (percent) return { old: base, now: base * (1 - percent[1] / 100), off: Number(percent[1]) };
    const now = number(b.price);
    return { old: base, now, off: now < base ? Math.round((1 - now / base) * 100) : 0 };
  }

  // Small groups share a row, so the common picture has no big empty places.
  // Tries every order of the groups: fewest rows first, then the order closest to the usual one. Slots stay first.
  function pack(groups, columns) {
    let best;
    const measure = order => {
      const rows = []; let free = 0, height = 0, moved = 0;
      order.forEach((g, i) => {
        const n = g.cards.length;
        if (n <= free) { rows.at(-1).push(g); free -= n; }
        else { rows.push([g]); free = n > columns ? 0 : columns - n; height += Math.ceil(n / columns); }
        for (let j = 0; j < i; j++) if (groups.indexOf(order[j]) > groups.indexOf(g)) moved++;
      });
      if (!best || height < best.height || (height === best.height && moved < best.moved)) best = { rows, height, moved };
    };
    const walk = (done, left) => left.length ? left.forEach(g => walk([...done, g], left.filter(x => x !== g))) : measure(done);
    const first = groups.filter(g => g.kind === 'slots');
    walk(first, groups.filter(g => g.kind !== 'slots'));
    return best.rows;
  }

  function sheet(api) {
    const { h, how, only, state, change, touch, pick, pictures, dropZone, setPicture, dropOnSlots, mini, mover, field, pickBtn, mutIcon, at, saveImage, paletteIcon, materialIcon, editColors, same } = api;
    const t = state.trades, side = t.side, S = SIDES[side], kind = t.kind, all = kind === 'all', edit = how === 'edit' && !all;
    const listOf = k => k === 'slots' ? t[side] : t.goods[k][side];
    // Untouched slots stay out of the picture.
    const shownOf = k => listOf(k).filter(s => !(k === 'slots' ? isBlank : isBlankItem)(s));
    const list = all ? [] : listOf(kind);

    const iconOf = (k, s) => (window.CATALOG[k] || []).find(x => same(x.name, s.name))?.icon;
    const frame = s => s.ven > 0 && h('div', { class: 'ven ven' + s.ven }, h('i'), h('i'), h('i'), h('i'));
    const picture = s => s.img ? h('img', { src: s.img, alt: s.name, class: s.fit === 'cover' && 'cover' }) : h('span', { class: 'q' }, '?');

    // A slot shows its own picture, or the picture of the chosen creature.
    function slotPicture(s) {
      const icon = !s.img && s.name && iconOf('species', s);
      return icon ? [h('img', { src: icon, alt: s.name }), ' wiki'] : [picture(s), ''];
    }
    // x3 on the icon: the trait was upgraded three times.
    const traitLine = (x, ...more) => h('div', { class: 'mutline' }, h('div', { class: 'trait' }, h('div', { class: 'ico small' }, h('img', { src: iconOf('traits', x), alt: '' })), x.up > 0 && h('b', {}, 'x' + x.up)), h('span', { style: 'flex:1;min-width:0;color:#fff' }, x.name), more);

    // ---------- parts shared by slots and items ----------
    const withCurrency = (s, text) => [text, s.currency.trim()].filter(Boolean).join(' ');
    function payView(s) {
      const sum = s.nyp ? 'NYP' : s.price.trim() && withCurrency(s, money(s.price));
      const chips = [...s.tags.map(x => TAGS.includes(x) ? T(x) : x), s.offer.trim()].filter(Boolean);
      const bulk = (s.bulk || []).filter(b => b.from.trim() && b.price.trim());
      if (!sum && !chips.length && !bulk.length) return null;
      return h('div', { class: 'pay' }, h('div', { class: 'label' }, T(S.pay)),
        sum && h('div', { class: 'sum' }, sum, s.each && !s.nyp && [' ', h('small', {}, T(' each').trim())]),
        bulk.map(b => {
          const p = bulkPrice(s, b), now = Number.isNaN(p.now) ? '' : money(String(Math.round(p.now * 100) / 100));
          const from = b.from.trim(), showOld = now && !Number.isNaN(p.old) && p.off > 0;
          return h('div', { class: 'bulk' }, h('div', { class: 'from' }, h('span', {}, T(/^\d+$/.test(from) ? 'Bulk {0}+ pcs' : 'Bulk {0}', from)), p.off > 0 && h('span', { class: 'off' }, '-' + p.off + '%')),
            showOld && [h('s', {}, money(s.price)), '→'],
            (now || !p.off) && h('span', {}, withCurrency(s, now || b.price.trim()) + (showOld ? '' : T(' each'))));
        }),
        chips.length > 0 && h('div', { class: 'chips' }, chips.map(c => h('span', { class: 'chip' }, c.replace('/', '/\u200b')))));
    }
    const doneText = T(S.done).toUpperCase();
    const doneView = s => s.status === 'done' && h('div', { class: 'over' }, h('div', { class: 'stamp' + (doneText.length > 6 || /[가-힣]/.test(doneText) ? ' long' : '') }, doneText));
    const reservedView = s => s.status === 'reserved' && h('div', { class: 'reserved' }, T('RESERVED'));

    // ---------- finished card ----------
    function view(s) {
      const muts = s.mutAny ? [] : s.mutations, [pic, look] = slotPicture(s), elder = s.ven !== 0 && s.elder;
      return h('div', { class: 'slot' + (s.status === 'done' ? ' done' : '') }, frame(s),
        h('div', { class: 'slot-in' },
          h('div', { class: 'pic' + look }, pic, reservedView(s)),
          s.name && h('div', { class: 'name' }, s.name),
          (s.gender || s.stage || s.ven < 0 || elder || s.age || s.mutAny) && h('div', { class: 'facts' },
            s.gender && h('div', {}, h('span', {}, T('Gender')), h('b', { class: s.gender.toLowerCase() }, T(s.gender === 'Any' ? 'Any|m' : s.gender))),
            s.stage && h('div', {}, h('span', {}, T('Stage')), h('b', {}, s.stage === 'Any' ? T('Any') : s.stage)),
            s.ven < 0 && h('div', {}, h('span', {}, T('Veneration')), h('b', {}, T('Any'))),
            elder && h('div', {}, h('span', {}, T('Elder')), h('b', {}, elder === 'Any' ? T('Any|m') : elder)),
            s.age && h('div', {}, h('span', {}, T('Age')), h('b', {}, s.age)),
            s.mutAny && h('div', {}, h('span', {}, T('Mutation')), h('b', {}, T('Any')))),
          s.traits.map(x => traitLine(x)),
          muts.map(m => h('div', { class: 'mutline' }, mutIcon(m, true), h('span', { style: 'min-width:0' }, m))),
          s.note.trim() && h('div', { class: 'note' }, s.note.trim()),
          payView(s)),
        doneView(s));
    }

    // ---------- finished item: species, palette, material, token, plushie ----------
    function itemPicture(k, s) {
      if (s.img) return [picture(s), ''];
      if (k === 'palettes' && s.name) return [paletteIcon(s), ''];
      if (k === 'materials' && s.name) return [materialIcon(s.name), ''];
      const icon = iconOf(k, s);
      return icon ? [h('img', { src: icon, alt: s.name }), ' wiki'] : [h('span', { class: 'q' }, '?'), ''];
    }
    const dots = s => s.colors.length > 0 && h('div', { class: 'dots' }, s.colors.map(c => h('div', { class: 'dot', style: 'background:' + c })));
    function itemView(k, s) {
      const [pic, look] = itemPicture(k, s), qty = s.qty.trim();
      return h('div', { class: 'slot item' + (s.status === 'done' ? ' done' : '') },
        h('div', { class: 'slot-in' },
          h('div', { class: 'pic' + look }, pic, reservedView(s)),
          qty && h('div', { class: 'qty' }, /^\d+$/.test(qty) ? 'x' + money(qty) : qty),
          s.name && h('div', { class: 'name' }, s.name),
          k === 'palettes' && dots(s),
          s.note.trim() && h('div', { class: 'note' }, s.note.trim()),
          payView(s)),
        doneView(s));
    }

    // ---------- card with fields ----------
    const select = (label, value, options, set) => {
      const el = h('select', { 'data-field': label, onchange: () => change(() => set(el.value)) }, options.map(([v, text]) => h('option', { value: v, selected: String(v) === String(value) }, T(text))));
      return h('label', { class: 'field' }, T(label), el);
    };
    const toggle = (text, on, title, fn) => { const b = mini(text, title, () => change(fn)); b.setAttribute('aria-pressed', String(on)); return b; };
    function priceFields(s) {
      const price = field(S.pay, s, 'price', '1500'), currency = field('Currency', s, 'currency', 'none');
      if (s.nyp) price.querySelector('input').disabled = true;
      if (s.nyp && !s.bulk?.length) currency.querySelector('input').disabled = true;
      return h('div', { class: 'two' }, price, currency);
    }
    const statusField = s => select('Status', s.status, [['available', 'Available'], ['reserved', 'Reserved'], ['done', S.done]], v => s.status = v);
    const nypButton = s => toggle('NYP', s.nyp, 'Name your price', () => s.nyp = !s.nyp);
    const tagButtons = s => TAGS.map(g => toggle(g, s.tags.includes(g), g, () => s.tags = s.tags.includes(g) ? s.tags.filter(x => x !== g) : TAGS.filter(x => x === g || s.tags.includes(x))));
    const fitButton = s => s.img && mini(s.fit === 'cover' ? 'Fit' : 'Fill', s.fit === 'cover' ? 'Show the whole picture' : 'Fill the square', () => change(() => s.fit = s.fit === 'cover' ? 'contain' : 'cover'));
    const copyButton = (s, i, what) => mini('Copy', ['Copy {0}', what], () => change(() => list.splice(i + 1, 0, structuredClone(s))));

    const pickItem = done => pick(kind, x => done(typeof x === 'string' ? { name: x, colors: [] } : { name: x.name, colors: [...(x.colors || [])] }));
    function itemForm(s, i) {
      const one = ONE[kind], [pic, look] = itemPicture(kind, s), set = f => setPicture(s, f, dropOnSlots, kind);
      return dropZone(h('div', { class: 'slot item' }, h('div', { class: 'slot-in' },
        h('button', { type: 'button', class: 'pic' + look, 'aria-label': T('Choose picture'), title: T('Click or drop your own picture'), onclick: () => pictures(set) }, pic),
        h('div', { class: 'row' }, mover(list, i, one), fitButton(s), copyButton(s, i, one),
          s.img && mini('Remove picture', 'Remove your own picture', () => change(() => Object.assign(s, { img: '', file: '' }))),
          kind === 'palettes' && s.name && mini('Colors', 'Edit colors', () => editColors(s))),
        pickBtn(s.name, 'Choose ' + one, () => pickItem(x => change(() => Object.assign(s, x)))),
        statusField(s),
        field('Quantity', s, 'qty', '5'),
        priceFields(s),
        h('div', { class: 'row', style: 'margin-top:0' }, toggle('Each', s.each, 'The price is for one piece', () => s.each = !s.each), nypButton(s)),
        s.bulk.map((b, k) => h('div', { class: 'bulk-row' }, field('Bulk from', b, 'from', '10'), field('Price or %', b, 'price', '20%'),
          mini('×', 'Remove bulk price', () => change(() => s.bulk.splice(k, 1))))),
        h('div', { class: 'row', style: 'margin-top:0' }, mini('+ Bulk price', 'Cheaper when they take many', () => change(() => s.bulk.push({ from: '', price: '' })))),
        h('div', { class: 'field' }, T('Also takes'), h('div', { class: 'row', style: 'margin-top:0' }, tagButtons(s))),
        field('Your own tag', s, 'offer', 'Anything else you take'),
        field('Note', s, 'note', 'For example: no lowballs', { area: true }),
        h('button', { type: 'button', class: 'btn', onclick: e => saveImage(e, s) }, T('Save this ' + one)))), set);
    }

    function form(s, i) {
      const any = side === 'buying', [pic, look] = slotPicture(s);
      // Every veneration upgrades one trait, so there are five upgrades for both traits together.
      const upgrades = s.traits.reduce((n, x) => n + x.up, 0);
      const set = f => setPicture(s, f, dropOnSlots);
      const stages = [['', 'Not shown'], ...(any || s.stage === 'Any' ? [['Any', 'Any']] : []),
        ...STAGES.map(x => [x.name, x.name + (x.ven ? ` (Ven ${x.ven})` : ` (${x.from}-${x.to})`)])];
      if (!stages.some(x => x[0] === s.stage)) stages.push([s.stage, s.stage]); // typed by hand in an older version
      const age = field('Age', s, 'age', '200');
      age.querySelector('input').addEventListener('change', () => change(() => ageTyped(s)));
      return dropZone(h('div', { class: 'slot' }, frame(s), h('div', { class: 'slot-in' },
        h('button', { type: 'button', class: 'pic' + look, 'aria-label': T('Choose picture'), title: T('Click or drop your own picture'), onclick: () => pictures(set) }, pic),
        h('div', { class: 'row' }, mover(list, i, 'slot'),
          fitButton(s), copyButton(s, i, 'slot'),
          s.img && mini('Remove picture', 'Remove your own picture', () => change(() => Object.assign(s, { img: '', file: '' })))),
        pickBtn(s.name, 'Choose creature', () => pick('creatures', n => change(() => s.name = n), T('No name'))),
        statusField(s),
        select('Veneration', s.ven, [[0, 'None'], ...[1, 2, 3, 4, 5].map(n => [n, 'Ven ' + n]), ...(any || s.ven < 0 ? [[-1, 'Any']] : [])], v => setVen(s, Number(v))),
        select('Gender', s.gender, [['', 'Not shown'], ['Female', 'Female'], ['Male', 'Male'], ...(any || s.gender === 'Any' ? [['Any', 'Any|m']] : [])], v => s.gender = v),
        select(any ? 'Stage (or Any)' : 'Stage', s.stage, stages, v => setStage(s, v)),
        s.ven !== 0 && select('Elder type', s.elder, [['', 'Not shown'], ...['Powerful', 'Gentle', 'Devious'].map(x => [x, x]), ...(any || s.elder === 'Any' ? [['Any', 'Any|m']] : [])], v => s.elder = v),
        age,
        h('div', { class: 'field' }, T('Traits'), s.traits.map((x, k) => [
          traitLine(x, mini('×', ['Remove {0}', x.name], () => change(() => s.traits.splice(k, 1)))),
          h('div', { class: 'row', style: 'margin-top:0' }, T('Upgraded'), mini('−', ['Fewer upgrades: {0}', x.name], () => change(() => x.up--), x.up === 0), h('b', {}, 'x' + x.up), mini('+', ['More upgrades: {0}', x.name], () => change(() => x.up++), upgrades >= 5))]),
          s.traits.length < 2 && h('div', { class: 'row', style: 'margin-top:0' }, mini('+ Trait', 'Add trait', () => pick('traits', x => change(() => s.traits.push({ name: x.name, up: 0 })), null, s.traits.map(x => x.name))))),
        h('div', { class: 'field' }, T('Mutations'), !s.mutAny && s.mutations.map((m, k) => h('div', { class: 'mutline' }, mutIcon(m, true), h('span', { style: 'flex:1;min-width:0;color:#fff' }, m),
          mini('×', ['Remove {0}', m], () => change(() => s.mutations.splice(k, 1))))),
          h('div', { class: 'row', style: 'margin-top:0' }, !s.mutAny && mini('+ Mutation', 'Add mutation', () => pick('mutations', x => change(() => s.mutations.push(x.name || x)))),
            (any || s.mutAny) && toggle('Any', s.mutAny, 'Any mutation is fine', () => s.mutAny = !s.mutAny))),
        priceFields(s),
        h('div', { class: 'row', style: 'margin-top:0' }, nypButton(s), tagButtons(s)),
        field('Your own tag', s, 'offer', 'Anything else you take'),
        field('Note', s, 'note', 'For example: no lowballs', { area: true }),
        h('button', { type: 'button', class: 'btn', onclick: e => saveImage(e, s) }, T('Save this slot')))), set);
    }

    function sign() {
      const p = state.profile, roblox = at(p.robloxUser) || p.robloxDisplay;
      if (!roblox && !p.discord) return edit && h('div', { class: 'hint' }, T('Fill in Roblox and Discord on the Info tab: they appear at the bottom of the picture.'));
      return h('div', { class: 'sign' }, [['Roblox', roblox], ['Discord', p.discord]].filter(x => x[1])
        .map(([k, v]) => h('div', {}, h('span', { class: 'label' }, k), h('span', { class: 'value' }, v))));
    }
    const cardOf = k => k === 'slots' ? view : s => itemView(k, s);
    const banner = h('div', { class: 'banner ' + side }, h('b', {}, T(S.title) + (only || all || kind === 'slots' ? '' : ' ' + T(KINDS[kind]))), h('span', {}, T(S.sub)));

    if (only) return h('div', { class: 'sheet single' }, h('div', { class: 'frame' }, banner,
      h('div', { class: 'body' }, h('div', { class: 'slots' }, cardOf(kind)(only)), sign())));

    const nothing = h('div', { class: 'desc' }, T('Nothing here right now.'));
    // The free places at the end of the last row get a dim pattern (see background.js).
    let pieces = 0; // every free place shows another part of the pattern
    const filler = place => h('div', { class: 'spare', style: 'grid-column:' + place }, h('i', { style: `background-position:calc(var(--cell) * ${-17 * pieces}) calc(var(--cell) * ${-23 * pieces++})` }));
    const spare = (n, long) => n % t.columns > 0 && !(long && n < t.columns) && filler(`span ${t.columns - n % t.columns}`);
    function together() {
      const groups = Object.keys(KINDS).filter(k => !t.hidden.includes(k) && shownOf(k).length).map(k => ({ kind: k, cards: shownOf(k) }));
      if (!groups.length) return nothing;
      return pack(groups, t.columns).map(row => {
        const used = row.reduce((n, g) => n + Math.min(g.cards.length, t.columns), 0);
        // Slot cards are taller, so items next to them stand in a block of their own with the pattern below.
        const beside = row.length > 1 && row[0].kind === 'slots' ? row.slice(1) : [], n = beside.reduce((n, g) => n + g.cards.length, 0);
        return h('div', { class: 'slots packed c' + t.columns },
          row.map(g => h('div', { class: 'group', style: `grid-column:span ${Math.min(g.cards.length, t.columns)}` }, T(KINDS[g.kind]))),
          used < t.columns && filler(`${used + 1}/-1;grid-row:1/3`),
          (n ? row.slice(0, 1) : row).map(g => g.cards.map(cardOf(g.kind))),
          n > 0 && h('div', { class: 'beside', style: `grid-column:span ${n};--n:${n}` }, h('div', { class: 'cards' }, beside.map(g => g.cards.map(cardOf(g.kind)))), filler('auto')),
          row.length === 1 && spare(row[0].cards.length, true));
      });
    }
    const addTile = () => dropZone(h('div', { class: 'add', style: 'display:grid;gap:8px;align-content:center' },
      kind === 'slots' && h('button', { type: 'button', class: 'btn main', onclick: () => pick('creatures', name => change(() => { const s = list.find(isBlank); if (s) s.name = name; else list.push(Store.slot({ name })); })) }, T('+ Add creature')),
      kind !== 'slots' && h('button', { type: 'button', class: 'btn main', onclick: () => pickItem(x => change(() => list.push(Store.item(x)))) }, T('+ Add ' + ONE[kind])),
      h('button', { type: 'button', class: 'btn', onclick: () => pictures(dropOnSlots) }, T('+ Pictures')),
      kind === 'slots' && h('button', { type: 'button', class: 'btn', onclick: () => change(() => list.push(Store.slot())) }, T('+ Empty slot')),
      h('div', { class: 'hint' }, T('or drop files here'))), dropOnSlots);

    return h('div', { class: 'sheet' + (edit ? ' edit' : '') }, h('div', { class: 'frame' },
      how !== 'export' && h('div', { class: 'body', style: 'padding-bottom:18px;gap:12px;border-bottom:3px solid #fff' },
        h('div', { class: 'sides' }, Object.entries(SIDES).map(([k, v]) => h('button', { type: 'button', class: k, 'aria-pressed': String(k === side), onclick: () => change(() => t.side = k) }, T(v.title + ' list')))),
        h('div', { class: 'kinds' }, Object.entries({ ...KINDS, all: 'All in one' }).map(([k, name]) => h('button', { type: 'button', 'aria-pressed': String(k === kind), onclick: () => change(() => t.kind = k) }, T(name)))),
        h('div', { class: 'row' }, h('span', { class: 'label' }, T('Cards in a row (in the picture)')),
          [4, 5, 6].map(n => toggle(String(n), t.columns === n, ['{0} cards in a row', n], () => t.columns = n))),
        all && h('div', { class: 'row' }, h('span', { class: 'label' }, T('Show')),
          Object.entries(KINDS).map(([k, name]) => toggle(name, !t.hidden.includes(k), ['Show or hide: {0}', T(name)], () => t.hidden = t.hidden.includes(k) ? t.hidden.filter(x => x !== k) : [...t.hidden, k])),
          h('span', { class: 'hint' }, T('To change a card, open its own tab.')))),
      banner,
      h('div', { class: 'body' },
        // The form needs room, so editing always shows four in a row.
        all ? together() : edit ? h('div', { class: 'slots c4' }, list.map(kind === 'slots' ? form : itemForm), addTile())
          : shownOf(kind).length ? h('div', { class: 'slots c' + t.columns }, shownOf(kind).map(cardOf(kind)), spare(shownOf(kind).length)) : nothing,
        sign())));
  }
  // Called when the sheet is on the page: if there is almost no place under the cards, they grow instead.
  function fit(sheet) {
    for (const b of sheet.querySelectorAll('.beside')) if (b.lastChild.offsetHeight < 110) b.classList.add('full');
  }
  return { sheet, fit };
})();
