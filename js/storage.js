// Keeps everything in the browser (IndexedDB) and reads / writes backup files.
window.Store = (() => {
  const DB = 'cos-profile-template', TABLE = 'data', KEY = 'state';
  let dbp;

  function open() {
    return dbp ||= new Promise((ok, bad) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(TABLE);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => bad(r.error);
    });
  }

  async function load() {
    const db = await open();
    return new Promise((ok, bad) => {
      const r = db.transaction(TABLE).objectStore(TABLE).get(KEY);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => bad(r.error);
    });
  }

  async function save(state) {
    const db = await open();
    return new Promise((ok, bad) => {
      const t = db.transaction(TABLE, 'readwrite');
      t.objectStore(TABLE).put(state, KEY);
      t.oncomplete = () => ok();
      t.onerror = t.onabort = () => bad(t.error);
    });
  }

  const str = v => typeof v === 'string' ? v : '';
  const arr = v => Array.isArray(v) ? v : [];
  const img = v => /^data:image\//.test(str(v)) ? v : '';
  const colors = v => arr(v).filter(c => /^#[0-9a-f]{6}$/i.test(c));
  const palette = p => ({ name: str(p?.name), colors: colors(p?.colors) });
  const names = v => arr(v).map(str).filter(Boolean);
  // "Palette/Material" was one tag before; now it is two.
  const tags = v => [...new Set(names(v).flatMap(t => t === 'Palette/Material' ? ['Palettes', 'Materials'] : t))];

  const VEN = [0, 1, 2, 3, 4, 5, -1];
  // Up to two different traits; up = how many times the trait was upgraded.
  const traits = v => arr(v).filter((t, i, all) => str(t?.name) && all.findIndex(o => o?.name === t.name) === i).slice(0, 2)
    .map(t => ({ name: t.name, up: [1, 2, 3, 4, 5].includes(t.up) ? t.up : 0 }));
  const slot = x => ({
    name: str(x?.name), img: img(x?.img), fit: x?.fit === 'cover' ? 'cover' : 'contain', file: str(x?.file),
    ven: VEN.includes(x?.ven) ? x.ven : 0, gender: str(x?.gender), stage: str(x?.stage), elder: str(x?.elder), age: str(x?.age), traits: traits(x?.traits),
    mutations: names(x?.mutations), mutAny: x?.mutAny === true, note: str(x?.note),
    price: str(x?.price), currency: typeof x?.currency === 'string' ? x.currency : 'Mush', nyp: x?.nyp === true,
    tags: tags(x?.tags), offer: str(x?.offer), status: ['reserved', 'done'].includes(x?.status) ? x.status : 'available'
  });
  // Everything that is not a slot: species, palettes, materials, tokens, plushies.
  const GOODS = ['species', 'palettes', 'materials', 'tokens', 'plushies'];
  const item = x => ({
    name: str(x?.name), colors: colors(x?.colors), img: img(x?.img), fit: x?.fit === 'cover' ? 'cover' : 'contain', file: str(x?.file),
    qty: str(x?.qty), price: str(x?.price), currency: typeof x?.currency === 'string' ? x.currency : 'Mush', nyp: x?.nyp === true, each: x?.each !== false,
    bulk: arr(x?.bulk).map(b => ({ from: str(b?.from), price: str(b?.price) })),
    tags: tags(x?.tags), offer: str(x?.offer), note: str(x?.note), status: ['reserved', 'done'].includes(x?.status) ? x.status : 'available'
  });
  function trades(t) {
    // A save made before Trades existed has no lists yet: start with one empty slot in each.
    const list = v => Array.isArray(v) ? v.map(slot) : [slot()];
    const goods = Object.fromEntries(GOODS.map(k => [k, { selling: arr(t?.goods?.[k]?.selling).map(item), buying: arr(t?.goods?.[k]?.buying).map(item) }]));
    return { goods, kind: [...GOODS, 'all'].includes(t?.kind) ? t.kind : 'slots', hidden: names(t?.hidden), side: t?.side === 'buying' ? 'buying' : 'selling', columns: [4, 5, 6].includes(t?.columns) ? t.columns : 4, selling: list(t?.selling), buying: list(t?.buying) };
  }

  // Makes any loaded data safe and complete, so an old or damaged backup cannot break the page.
  function clean(s) {
    const p = s?.profile || {}, c = s?.custom || {};
    const skins = arr(s?.skins).map(k => ({
      name: str(k?.name), abbr: str(k?.abbr), label: str(k?.label), tag: str(k?.tag), desc: str(k?.desc),
      palettes: arr(k?.palettes).map(palette),
      material: str(k?.material),
      mutations: names(k?.mutations),
      mutMode: k?.mutMode === 'all' ? 'all' : 'any',
      creatures: arr(k?.creatures).map(x => ({ name: str(x?.name), img: img(x?.img), fit: x?.fit === 'cover' ? 'cover' : 'contain', file: str(x?.file) }))
    }));
    if (!skins.length) throw new Error('No skins in this file');
    return {
      app: 'cos-profile', version: 1,
      profile: {
        avatar: img(p.avatar), nick: str(p.nick), robloxUser: str(p.robloxUser), robloxDisplay: str(p.robloxDisplay),
        discord: str(p.discord), about: str(p.about), fav: str(p.fav)
      },
      skins,
      trades: trades(s.trades),
      active: Math.min(Math.max(0, s.active | 0), skins.length - 1),
      custom: { creatures: names(c.creatures), materials: names(c.materials), mutations: names(c.mutations), tokens: names(c.tokens), plushies: names(c.plushies), palettes: arr(c.palettes).map(palette) }
    };
  }

  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  function exportBackup(state) {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    download(new Blob([JSON.stringify(state)], { type: 'application/json' }),
      `cos-backup-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`);
  }

  async function readBackup(file) {
    const data = JSON.parse(await file.text());
    if (data?.app !== 'cos-profile') throw new Error('Not a backup of this page');
    return clean(data);
  }

  return { load, save, clean, slot, item, GOODS, download, exportBackup, readBackup };
})();
