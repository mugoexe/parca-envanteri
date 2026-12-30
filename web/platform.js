// Yerel kayıt ve eşitleme. Arayüz bu dosyayı window.Kayit.use('db' | 'assets') üzerinden kullanır.
// Telefonda kayıtlar IndexedDB'de durur, bilgisayarda yerel sunucunun SQLite dosyasında.
// Her belgenin ve her alanının bir damgası vardır. İki cihaz aynı parçanın farklı alanlarını değiştirirse ikisi de
// kalır; aynı alanı değiştirirse yeni olan kalır. Aynı kural sunucu.py içindeki merge ile birebir aynı olmalı.
(() => {
  const DESK = window.__DESK ?? null,
    NATIVE = window.Native ?? null;
  const docs = new Map(),
    blobs = new Map(),
    urls = new Map(),
    subs = new Set(),
    watchers = new Set();
  let idb = null,
    meta = { dev: '', clock: 0, since: 0, hub: '' },
    state = { paired: !!DESK, ok: null, at: 0, error: '' };
  const rnd = n =>
    [...crypto.getRandomValues(new Uint8Array(n))]
      .map(x => 'abcdefghijklmnopqrstuvwxyz234567'[x & 31])
      .join('');
  const stamp = () => {
    meta.clock = Math.max(Date.now(), meta.clock + 1);
    return String(meta.clock).padStart(15, '0') + '-' + meta.dev;
  };
  const tell = () => watchers.forEach(f => f(state));

  /* Birleştirme. Belge: {k, v, s: son damga, f: {alan: damga}}. Projelerin items alanı parça parça izlenir. */
  const isMap = x => x && typeof x === 'object' && !Array.isArray(x);
  const flat = v => {
    const o = new Map();
    for (const [k, x] of Object.entries(v ?? {}))
      if (k === 'items' && isMap(x)) {
        o.set('items', {});
        for (const [i, n] of Object.entries(x)) o.set('items/' + i, n);
      } else o.set(k, x);
    return o;
  };
  const stamps = d => {
    const f = {};
    for (const k of flat(d.v).keys()) f[k] = d.s;
    return Object.assign(f, d.f);
  };
  function build(k, vals, f, s) {
    const v = {};
    for (const [n, x] of vals) if (!n.startsWith('items/')) v[n] = n === 'items' && isMap(x) ? {} : x;
    for (const [n, x] of vals) if (n.startsWith('items/') && isMap(v.items)) v.items[n.slice(6)] = x;
    return { k, v, s, f };
  }
  function merge(a, b) {
    if (!a) return { ...b, f: b.v ? stamps(b) : null };
    if (!a.v || !b.v) {
      const w = b.s > a.s ? b : a;
      return { ...w, f: w.v ? stamps(w) : null };
    }
    const fa = stamps(a),
      fb = stamps(b),
      va = flat(a.v),
      vb = flat(b.v),
      f = {},
      vals = new Map();
    for (const k of new Set([...Object.keys(fa), ...Object.keys(fb)])) {
      const second = (fb[k] ?? '') > (fa[k] ?? ''),
        src = second ? vb : va;
      f[k] = second ? fb[k] : fa[k];
      if (src.has(k)) vals.set(k, src.get(k));
    }
    return build(a.k, vals, f, a.s > b.s ? a.s : b.s);
  }
  const same = (a, b) => {
    if (!a || a.s !== b.s || !a.v !== !b.v) return false;
    if (!a.v) return true;
    const x = stamps(a),
      y = stamps(b),
      n = Object.keys(x);
    return n.length === Object.keys(y).length && n.every(k => x[k] === y[k]);
  };
  // Yeni yazılan belge: yalnız değeri değişen (ya da silinen) alanlar yeni damga alır.
  function edit(k, v, old, whole) {
    const s = stamp();
    if (!v) return { k, v: null, s, f: null, dirty: true };
    const f = old?.v ? stamps(old) : {},
      a = flat(old?.v),
      b = flat(v);
    for (const n of new Set([...Object.keys(f), ...b.keys()]))
      if (whole || a.has(n) !== b.has(n) || JSON.stringify(a.get(n)) !== JSON.stringify(b.get(n))) f[n] = s;
    return { k, v, s, f, dirty: true };
  }

  /* IndexedDB (yalnız telefon) */
  const openIdb = () =>
    new Promise((ok, no) => {
      const r = indexedDB.open('parca', 1);
      r.onupgradeneeded = () => {
        r.result.createObjectStore('docs', { keyPath: 'k' });
        r.result.createObjectStore('blobs', { keyPath: 'id' });
        r.result.createObjectStore('meta');
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
  const tx = (names, fn) =>
    idb
      ? new Promise((ok, no) => {
          const t = idb.transaction(names, 'readwrite');
          fn(t);
          t.oncomplete = () => ok();
          t.onerror = t.onabort = () => no(t.error);
        })
      : Promise.resolve();
  const all = s =>
    new Promise((ok, no) => {
      const r = idb.transaction(s).objectStore(s).getAll();
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
  const saveMeta = t => t.objectStore('meta').put({ ...meta }, 'meta');

  /* Sunucuya istek: bilgisayarda fetch, telefonda sertifikayı doğrulayan yerel kod */
  const waiting = new Map();
  let reqNo = 0;
  window.__reply = (id, status, b64) => {
    waiting.get(id)?.({ status, b64 });
    waiting.delete(id);
  };
  const toB64 = buf => {
    const u = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return btoa(s);
  };
  const fromB64 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer;
  async function http(method, path, body) {
    if (DESK) {
      const r = await fetch(path, { method, body, headers: { Authorization: 'Bearer ' + DESK.token } });
      if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status });
      return r.arrayBuffer();
    }
    const raw =
        body === undefined ? '' : toB64(typeof body === 'string' ? new TextEncoder().encode(body) : body),
      id = ++reqNo;
    const r = await new Promise(ok => {
      waiting.set(id, ok);
      NATIVE.http(id, method, path, raw);
    });
    if (r.status !== 200) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status });
    return fromB64(r.b64);
  }
  const json = async (m, p, b) =>
    JSON.parse(new TextDecoder().decode(await http(m, p, b === undefined ? undefined : JSON.stringify(b))));

  /* Görseller */
  const setBlob = (id, buf, up) => {
    blobs.set(id, { id, buf, up });
    if (!urls.has(id)) urls.set(id, URL.createObjectURL(new Blob([buf], { type: 'image/jpeg' })));
  };
  const dropBlob = id => {
    blobs.delete(id);
    if (urls.has(id)) {
      URL.revokeObjectURL(urls.get(id));
      urls.delete(id);
    }
  };
  window.blobURL = id => urls.get(id) ?? 'data:,';

  /* Eşitleme */
  let running = null,
    again = false,
    timer = 0;
  function sync() {
    if (!state.paired) return Promise.resolve(false);
    if (running) {
      again = true;
      return running;
    }
    running = (async () => {
      try {
        do {
          again = false;
          await round();
        } while (again);
        state = { ...state, ok: true, at: Date.now(), error: '' };
        return true;
      } catch (e) {
        state = { ...state, ok: false, error: e.status === 403 ? 'token' : 'yok' };
        throw e;
      } finally {
        running = null;
        tell();
      }
    })();
    return running;
  }
  async function round() {
    const out = [...docs.values()]
      .filter(d => d.dirty)
      .map(({ k, v, s, f }) => ({ k, v, s, f: f ?? undefined }));
    const r = await json('POST', '/sync', { since: meta.since, hub: meta.hub, docs: out });
    if (r.reset) {
      meta.since = 0;
      meta.hub = r.hub;
      docs.forEach(d => (d.dirty = true));
      blobs.forEach(b => (b.up = false));
      again = true;
      return;
    }
    const touched = [],
      gone = [];
    let news = false;
    for (const o of out) {
      const d = docs.get(o.k);
      if (d && d.s === o.s) {
        d.dirty = false;
        touched.push(d);
      }
    }
    for (const n of r.docs) {
      meta.clock = Math.max(meta.clock, parseInt(n.s, 10) || 0);
      const cur = docs.get(n.k);
      if (same(cur, n)) continue;
      const d = merge(cur, n);
      d.dirty = !same(d, n);
      if (d.dirty) again = true;
      if (!same(cur, d)) news = true;
      docs.set(n.k, d);
      touched.push(d);
      if (n.k.startsWith('_gone/')) gone.push(n.k.slice(6));
    }
    meta.since = r.seq;
    meta.hub = r.hub;
    gone.forEach(dropBlob);
    await tx(['docs', 'blobs', 'meta'], t => {
      touched.forEach(d => t.objectStore('docs').put(d));
      gone.forEach(i => t.objectStore('blobs').delete(i));
      saveMeta(t);
    });
    if (news) fire();
    const want = new Set([...docs.values()].map(d => d.v?.photo).filter(Boolean));
    let got = false;
    for (const b of [...blobs.values()])
      if (!b.up) {
        await http('PUT', '/blob/' + b.id, b.buf);
        b.up = true;
        await tx(['blobs'], t => t.objectStore('blobs').put(b));
      }
    for (const id of want)
      if (!blobs.has(id) && !docs.has('_gone/' + id)) {
        try {
          const buf = await http('GET', '/blob/' + id);
          setBlob(id, buf, true);
          await tx(['blobs'], t => t.objectStore('blobs').put(blobs.get(id)));
          got = true;
        } catch (e) {
          if (e.status !== 404) throw e;
        }
      }
    if (got) fire();
  }
  const soon = () => {
    clearTimeout(timer);
    timer = setTimeout(() => sync().catch(() => {}), 700);
  };

  /* Belgeler */
  const fire = () => subs.forEach(f => f());
  async function put(list, whole) {
    const before = list.map(([k]) => [k, docs.get(k)]);
    const recs = list.map(([k, v]) => edit(k, v, docs.get(k), whole));
    recs.forEach(d => docs.set(d.k, d));
    try {
      await tx(['docs', 'meta'], t => {
        recs.forEach(d => t.objectStore('docs').put(d));
        saveMeta(t);
      });
      if (DESK) await sync();
    } catch (e) {
      recs.forEach((d, i) => {
        if (docs.get(d.k) === d) before[i][1] ? docs.set(d.k, before[i][1]) : docs.delete(d.k);
      });
      fire();
      throw e;
    }
    fire();
    if (!DESK) soon();
  }
  const freeze = v => Object.freeze({ ...v });
  const db = {
    // Çok belgeyi tek kayıtta yazar: [[yol, değer | null], ...]
    many: list => put(list.map(([k, v]) => [k, v && JSON.parse(JSON.stringify(v))])),
    collection: c => ({
      limit() {
        return this;
      },
      onSnapshot(f) {
        const g = () =>
          f({
            docs: [...docs.values()]
              .filter(d => d.v && d.k.startsWith(c + '/'))
              .map(d => ({ id: d.k.slice(c.length + 1), data: () => freeze(d.v) })),
          });
        subs.add(g);
        g();
        return () => subs.delete(g);
      },
    }),
    doc: k => ({
      set: v => put([[k, JSON.parse(JSON.stringify(v))]]),
      update: v => {
        const d = docs.get(k);
        return d?.v
          ? put([[k, JSON.parse(JSON.stringify({ ...d.v, ...v }))]])
          : Promise.reject(new Error('Belge yok: ' + k));
      },
      delete: () => (docs.get(k)?.v ? put([[k, null]]) : Promise.resolve()),
    }),
  };
  const assets = {
    async upload(blob) {
      const id = crypto.randomUUID(),
        buf = await blob.arrayBuffer();
      setBlob(id, buf, false);
      try {
        if (DESK) {
          await http('PUT', '/blob/' + id, buf);
          blobs.get(id).up = true;
        } else await tx(['blobs'], t => t.objectStore('blobs').put(blobs.get(id)));
      } catch (e) {
        dropBlob(id);
        throw e;
      }
      return { id };
    },
    async delete(id) {
      dropBlob(id);
      await tx(['blobs'], t => t.objectStore('blobs').delete(id));
      await put([['_gone/' + id, {}]]);
      return { deleted: true };
    },
  };

  /* Yedek */
  const backup = () =>
    JSON.stringify({
      tur: 'parca-envanteri',
      surum: 1,
      tarih: new Date().toISOString(),
      belgeler: Object.fromEntries(
        [...docs.values()].filter(d => d.v && !d.k.startsWith('_')).map(d => [d.k, d.v]),
      ),
      gorseller: Object.fromEntries(
        [...new Set([...docs.values()].map(d => d.v?.photo).filter(i => blobs.has(i)))].map(i => [
          i,
          toB64(blobs.get(i).buf),
        ]),
      ),
    });
  async function restore(text) {
    const d = JSON.parse(text);
    if (d?.tur !== 'parca-envanteri' || typeof d.belgeler !== 'object')
      throw new Error('Bu dosya bir envanter yedeği değil.');
    const ok = /^(parts|boxes|projects|graves|shop)\/[\w-]{1,64}$/,
      list = Object.entries(d.belgeler).filter(([k, v]) => ok.test(k) && v && typeof v === 'object'),
      ids = {};
    for (const [i, b] of Object.entries(d.gorseller ?? {}))
      ids[i] = (await assets.upload(new Blob([fromB64(b)], { type: 'image/jpeg' }))).id;
    const now = new Set(list.map(([k]) => k));
    const drop = [...docs.values()].filter(x => x.v && ok.test(x.k) && !now.has(x.k)).map(x => [x.k, null]);
    await put(
      [
        ...drop,
        ...list.map(([k, v]) => {
          const c = { ...v };
          if (c.photo) {
            if (ids[c.photo]) c.photo = ids[c.photo];
            else delete c.photo;
          }
          return [k, c];
        }),
      ],
      true,
    );
    return list.length;
  }

  const ready = (async () => {
    if (!DESK) {
      idb = await openIdb();
      navigator.storage?.persist?.();
      const m = await new Promise((ok, no) => {
        const r = idb.transaction('meta').objectStore('meta').get('meta');
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
      });
      if (m) meta = m;
      (await all('docs')).forEach(d => docs.set(d.k, d));
      (await all('blobs')).forEach(b => setBlob(b.id, b.buf, b.up));
      state.paired = !!NATIVE?.paired?.();
    }
    meta.dev ||= rnd(6);
    if (DESK) await sync();
    // İlk açılış: her cihazda aynı kimlikli üç kutu. En eski damgayı taşır, her düzenleme onu geçer.
    const seed = [1, 2, 3]
      .filter(
        i =>
          !docs.has('boxes/k' + i) && ![...docs.keys()].some(k => /^boxes\//.test(k) && !/k[123]$/.test(k)),
      )
      .map(i => ({
        k: 'boxes/k' + i,
        v: { name: 'Kutu ' + i, place: '', order: i },
        s: '000000000000000-aaaaaa',
        dirty: true,
      }));
    if (seed.length === 3) {
      seed.forEach(d => docs.set(d.k, d));
      await tx(['docs', 'meta'], t => {
        seed.forEach(d => t.objectStore('docs').put(d));
        saveMeta(t);
      });
    }
    sync().catch(() => {});
    setInterval(
      () => {
        if (!document.hidden) sync().catch(() => {});
      },
      DESK ? 2500 : 15000,
    );
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) sync().catch(() => {});
    });
  })();
  window.Kayit = {
    use: async n => {
      await ready;
      return n === 'db' ? db : n === 'assets' ? assets : null;
    },
  };
  window.Store = {
    DESK,
    NATIVE,
    sync,
    json,
    backup,
    restore,
    get state() {
      return state;
    },
    watch(f) {
      watchers.add(f);
      f(state);
    },
    setPaired(v) {
      state = { ...state, paired: v, ok: null, error: '' };
      tell();
      if (v) sync().catch(() => {});
    },
  };
})();
