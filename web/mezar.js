// Piksel mezarlık. Her şey küçük tuvallere tek tek piksel çizilir, sonra büyütülür.
window.Mezar = (() => {
  const cv = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  const R = (c, x, y, w, h, f) => {
    c.fillStyle = f;
    c.fillRect(x, y, w, h);
  };
  const rnd = (a, b = 0) => {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const seedOf = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);

  /* 3x5 yazı. Her rakam bir satırın bitleridir. */
  const G = {
    A: '25755',
    B: '65656',
    C: '34443',
    D: '65556',
    E: '74647',
    F: '74644',
    G: '34553',
    H: '55755',
    I: '72227',
    J: '11152',
    K: '55655',
    L: '44447',
    O: '25552',
    P: '65644',
    Q: '25563',
    R: '65655',
    S: '34216',
    T: '72222',
    U: '55557',
    V: '55552',
    X: '55255',
    Y: '55222',
    Z: '71247',
    0: '75557',
    1: '26227',
    2: '61247',
    3: '61216',
    4: '55711',
    5: '74616',
    6: '34652',
    7: '71222',
    8: '25252',
    9: '25316',
    '-': '00700',
    '+': '02720',
    '.': '00002',
    ',': '00024',
    ':': '02020',
    '/': '11244',
    '(': '12221',
    ')': '42224',
    '×': '00525',
    '?': '61202',
    "'": '22000',
    '…': '00005',
  };
  const WIDE = {
    '~': [5, 0, 8, 21, 2, 0],
    M: [5, 17, 27, 21, 17, 17],
    W: [5, 17, 17, 21, 27, 17],
    N: [4, 9, 13, 11, 9, 9],
  };
  const MARK = {
    Ç: ['C', 0, 2],
    Ş: ['S', 0, 2],
    Ğ: ['G', 7, 0],
    Ö: ['O', 5, 0],
    Ü: ['U', 5, 0],
    İ: ['I', 2, 0],
    Â: ['A', 2, 0],
  };
  const glyph = ch => {
    const [b, up, down] = MARK[ch] ?? [ch, 0, 0],
      w = WIDE[b];
    return ch === ' '
      ? { w: 2, r: [] }
      : w
        ? { w: w[0], r: w.slice(1), up, down }
        : { w: 3, r: [...(G[b] ?? '00000')].map(Number), up, down };
  };
  const big = s => String(s).toLocaleUpperCase('tr-TR');
  const width = s => [...s].reduce((a, c) => a + glyph(c).w + 1, -1);
  function text(c, s, x, y, col) {
    c.fillStyle = col;
    for (const ch of s) {
      const g = glyph(ch),
        row = (v, yy) => {
          for (let i = 0; i < g.w; i++) if ((v >> (g.w - 1 - i)) & 1) c.fillRect(x + i, yy, 1, 1);
        };
      g.r.forEach((v, i) => row(v, y + i));
      if (g.up) row(g.up, y - 2);
      if (g.down) row(g.down, y + 5);
      x += g.w + 1;
    }
  }
  function wrap(s, max, lines) {
    const out = [];
    let cur = '';
    for (let w of big(s).split(/\s+/).filter(Boolean)) {
      if (cur && width(cur + ' ' + w) <= max - 4) {
        cur += ' ' + w;
        continue;
      }
      if (cur) out.push(cur);
      while (width(w) > max) {
        let n = w.length;
        while (width(w.slice(0, n)) > max) n--;
        out.push(w.slice(0, n));
        w = w.slice(n);
      }
      cur = w;
    }
    if (cur) out.push(cur);
    const cut = out.length > lines;
    if (cut) {
      out.length = lines;
      let l = out[lines - 1];
      while (width(l + '…') > max) l = l.slice(0, -1);
      out[lines - 1] = l + '…';
    }
    return { out, cut };
  }

  /* Hayaletler: gövde parçanın türü, altı bildiğin hayalet */
  const PAL = {
    W: '#eef6ff',
    L: '#b9d3f2',
    K: '#171a33',
    E: '#ffffff',
    N: '#2d3566',
    S: '#c3cbd9',
    R: '#ff4d5e',
    P: '#ffb3ba',
    O: '#ff8a3c',
    Y: '#ffd84d',
    G: '#35b27a',
    B: '#4a8dff',
    C: '#8fdcff',
    T: '#e8c48f',
    V: '#b06cff',
  };
  const GHOST = [
    [
      'BBBBBBBBBBBB',
      'BSSSSBBSSSSB',
      'BSKKSBBSKKSB',
      'BSKKSBBSKKSB',
      'BSSSSBBSSSSB',
      'BBBBBBBBBBBB',
      'BBBSBSSBSBBB',
      '.WWWWWWWWWW.',
      'WWWWWWWWWWWW',
    ],
    [
      '.TTTTTTTTTT.',
      'TTRRTYYTBBTT',
      'TTRRTYYTBBTT',
      'TTTTTTTTTTTT',
      'STKKTTTTKKTS',
      '.TKKTTTTKKT.',
      'TTTTTTTTTTTT',
      '.TTTTTTTTTT.',
      'WWWWWWWWWWWW',
    ],
    [
      '..SSSSSSSS..',
      '.SSSSSSSSSS.',
      '.NNNNNNNNLL.',
      '.NNNNNNNNLL.',
      '.NEENNEENLL.',
      '.NEENNEENLL.',
      '.NNNNNNNNLL.',
      '.NNNNNNNNLL.',
      'WWWWWWWWWWWW',
    ],
    [
      '...RRRRRR...',
      '..RPPRRRRR..',
      '.RPPRRRRRRR.',
      '.RPRRRRRRRR.',
      '.RRKKRRKKRR.',
      '.RRKKRRKKRR.',
      '.RRRRRRRRRR.',
      'RRRRRRRRRRRR',
      '.WWWWWWWWWW.',
    ],
    [
      '.....WW.....',
      '..WWWWWWWW..',
      '.....WW.....',
      '.BBBBBBBBBB.',
      'BBBKKBBKKBBB',
      'BBBKKBBKKBBB',
      '.BBBBBBBBBB.',
      '.BBBBBBBBBB.',
      'WWWWWWWWWWWW',
    ],
    [
      'NNNNNNNNNNNN',
      'NNNNNNNNNNNN',
      'RROOYYGGBBVV',
      'RROOYYGGBBVV',
      'RKKOYYGGKKVV',
      'RKKOYYGGKKVV',
      'RROOYYGGBBVV',
      'RROOYYGGBBVV',
      'WWWWWWWWWWWW',
    ],
    [
      'WRRRRRRRRRRW',
      'WWWWWWWWWWWW',
      'WLWLWLWLWLWW',
      'WWWWWWWWWWWW',
      'WWKKWWWWKKWW',
      'WWKKWWWWKKWW',
      'WLWLWLWLWLWW',
      'WBBBBBBBBBBW',
      'WWWWWWWWWWWW',
    ],
    [
      '....SSSS....',
      '.OOOOOOOOOO.',
      '.OOOOOOOOOO.',
      '.NNNNNNNNNN.',
      '.NEENNNNEEN.',
      '.NEENNNNEEN.',
      '.NNNNNNNNNN.',
      '.NNNNNNNNNN.',
      'WWWWWWWWWWWW',
    ],
    [
      'GGGGGGGGGGGG',
      'GNNNNNNNNNNG',
      'GNNCNNNNCNNG',
      'GNNCNNNNCNNG',
      'GNNNNNNNNNNG',
      'GNNNCCCCNNNG',
      'GNNNNNNNNNNG',
      'GGGGGGGGGGGG',
      'WWWWWWWWWWWW',
    ],
    [
      '.CCCCCCCCCC.',
      '.CNCNCCNCNC.',
      '.CCCCCCCCCC.',
      '.CNCNCCNCNC.',
      '.CKKCCCCKKC.',
      '.CKKCCCCKKC.',
      '.CCCCCCCCCC.',
      '.CCCCCCCCCC.',
      'WWWWWWWWWWWW',
    ],
    [
      '....SSSS....',
      'YGGGSSSSGGGY',
      '.GGGGGGGGGG.',
      'YGNNNNNNNNGY',
      '.GNEENNEENG.',
      'YGNEENNEENGY',
      '.GNNNNNNNNG.',
      'YGGRGGGGYGGY',
      'WWWWWWWWWWWW',
    ],
    [
      '.NNNNSSNNNN.',
      'SNNNNNNNNNNS',
      '.NNNNNNNNNN.',
      'SNEENNNNEENS',
      '.NEENNNNEEN.',
      'SNNNNNNNNNNS',
      '.NNNNNNNNNN.',
      'SNNNNNNNNNNS',
      'WWWWWWWWWWWW',
    ],
  ];
  const PLAIN = [
    '...WWWWWW...',
    '..WWWWWWWW..',
    '.WWWWWWWWWW.',
    '.WKKWWWKKWW.',
    'WWKKWWWKKWWW',
    'WWWWWWWWWWWW',
    'WWWWKKKWWWWW',
    'WWWWWWWWWWWW',
    'WWWWWWWWWWWW',
  ];
  const TAIL = [
    ['WWWWWWWWWWWW', 'WW.WWW.WWW.W', 'L...L...L...'],
    ['WWWWWWWWWWWW', 'W.WWW.WWW.WW', '...L...L...L'],
  ];
  const cache = new Map();
  function sprite(rows, line, flip) {
    const c = cv(rows[0].length + 2, rows.length + 2),
      x = c.getContext('2d'),
      at = (i, j) => (rows[j]?.[i] ?? '.') !== '.';
    for (let j = -1; j <= rows.length; j++)
      for (let i = -1; i <= rows[0].length; i++) {
        const col = at(i, j)
          ? PAL[rows[j][i]]
          : line && (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))
            ? line
            : null;
        if (col) R(x, i + 1, (flip ? rows.length - 1 - j : j) + 1, 1, 1, col);
      }
    return c;
  }

  /* Ölüm sebebi simgeleri, 9x9 */
  const EMB = {
    'Ters polarite': [
      '....R....',
      '....R....',
      '..RRRRR..',
      '....R....',
      '....R....',
      '.........',
      '..BBBBB..',
      '..BBBBB..',
      '.........',
    ],
    'Fazla voltaj': [
      '.....YY..',
      '....YY...',
      '...YY....',
      '..YYYYY..',
      '....YY...',
      '...YY....',
      '..YY.....',
      '..Y......',
      '.........',
    ],
    'Kısa devre': [
      '....Y....',
      '.Y..Y..Y.',
      '..Y.Y.Y..',
      '...OOO...',
      'YYYOEOYYY',
      '...OOO...',
      '..Y.Y.Y..',
      '.Y..Y..Y.',
      '....Y....',
    ],
    'Aşırı ısı': [
      '....R....',
      '...RR....',
      '...ROR...',
      '..ROORR..',
      '.RROOORR.',
      '.ROOYOOR.',
      '.ROYYYOR.',
      '..ROYOR..',
      '...RRR...',
    ],
    'Statik elektrik': [
      'C.......C',
      '.CC...CC.',
      '..CC.CC..',
      '.CC...CC.',
      '..C...C..',
      '...C.C...',
      '....C....',
      '....C....',
      '.........',
    ],
    'Düştü, kırıldı': [
      '.RR...RR.',
      'RRR.RRRRR',
      'RRRR.RRRR',
      'RRR.RRRRR',
      '.RRR.RRR.',
      '..R.RRR..',
      '...R.R...',
      '....R....',
      '.........',
    ],
    'Gizemli ölüm': [
      '..VVVVV..',
      '.VV...VV.',
      '......VV.',
      '....VVV..',
      '...VV....',
      '...VV....',
      '.........',
      '...VV....',
      '...VV....',
    ],
  };

  /* ---- Çizim yardımcıları. Sahne ve mezarlar 2 kat büyür; büyütmeyi tuvalin içinde kendimiz yaparız,
   çünkü bazı WebKit sürümleri CSS'teki image-rendering ayarını tuvalde uygulamayıp pikselleri bulandırıyor. */
  const S = 2,
    GW = 81,
    GH = 106,
    SH = 172,
    HY = 118,
    still = matchMedia('(prefers-reduced-motion:reduce)');
  function blit(c, buf, k = S) {
    const d = window.devicePixelRatio || 1,
      W = Math.round(buf.width * k * d),
      H = Math.round(buf.height * k * d);
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, W, H);
    x.drawImage(buf, 0, 0, W, H);
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const dz = (pal, v, x, y) =>
    pal[Math.max(0, Math.min(pal.length - 1, Math.floor(v + BY[(y & 3) * 4 + (x & 3)])))];
  const nz = (v, sd) => {
    const i = Math.floor(v),
      f = v - i,
      s = f * f * (3 - 2 * f);
    return rnd(i, sd) * (1 - s) + rnd(i + 1, sd) * s;
  };
  const nz2 = (u, v, sd) => {
    const j = Math.floor(v),
      f = v - j,
      s = f * f * (3 - 2 * f);
    return nz(u, sd + j * 57) * (1 - s) + nz(u, sd + (j + 1) * 57) * s;
  };
  function glow(x, cx, cy, r, rgb, a) {
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        const v = 1 - Math.hypot(i, j) / r;
        if (v <= 0) continue;
        const q = Math.floor(v * 5 + BY[((cy + j) & 3) * 4 + ((cx + i) & 3)] * 0.9) / 5;
        if (q > 0) R(x, cx + i, cy + j, 1, 1, `rgba(${rgb},${(a * q * q).toFixed(3)})`);
      }
  }
  /* Dolu piksellere dokunur: f(x, y, dolu mu) rengi döndürürse o piksel boyanır. */
  function touch(c, f) {
    const x = c.getContext('2d'),
      w = c.width,
      h = c.height,
      d = x.getImageData(0, 0, w, h).data,
      on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 60;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const q = f(i, j, on);
        if (q) R(x, i, j, 1, 1, q);
      }
    return c;
  }
  const rimmed = (c, lit, line) =>
    touch(c, (i, j, on) =>
      on(i, j)
        ? !on(i + 1, j) && lit
        : line && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) && line,
    );

  /* 5x7 yazı: her satır 32 tabanında bir rakam */
  const F7 = {
    A: 'ehhvhhh',
    B: 'uhhuhhu',
    C: 'ehggghe',
    D: 'uhhhhhu',
    E: 'vgguggv',
    F: 'vgguggg',
    G: 'ehgnhhf',
    H: 'hhhvhhh',
    J: '11111he',
    K: 'hikokih',
    L: 'ggggggv',
    M: 'hrllhhh',
    N: 'hhpljhh',
    O: 'ehhhhhe',
    P: 'uhhuggg',
    Q: 'ehhhlid',
    R: 'uhhukih',
    S: 'fgge11u',
    T: 'v444444',
    U: 'hhhhhhe',
    V: 'hhhhha4',
    W: 'hhhllla',
    X: 'hha4ahh',
    Y: 'hhha444',
    Z: 'v1248gv',
    0: 'ehjlphe',
    2: 'eh1248v',
    3: 'v2421he',
    4: '26aiv22',
    5: 'vgu11he',
    6: '68guhhe',
    7: 'v124888',
    8: 'ehhehhe',
    9: 'ehhf12c',
    '+': '044v440',
    '/': '11248gg',
    '×': '00ha4ah',
    '?': 'eh12404',
    '…': '000000l',
    '~': '008l200',
    Ω: 'ehhhaar',
  };
  const T7 = {
    I: [3, '7222227'],
    1: [3, '2622227'],
    '-': [3, '0007000'],
    '.': [1, '0000001'],
    ',': [2, '0000112'],
    ':': [1, '0010100'],
    '(': [2, '1222221'],
    ')': [2, '2111112'],
    "'": [1, '1100000'],
  };
  const M7 = {
    Ç: ['C', { 7: 4, 8: 12 }],
    Ş: ['S', { 7: 4, 8: 12 }],
    Ğ: ['G', { '-3': 17, '-2': 14 }],
    Ö: ['O', { '-2': 10 }],
    Ü: ['U', { '-2': 10 }],
    İ: ['I', { '-2': 2 }],
    Â: ['A', { '-3': 4, '-2': 10 }],
  };
  const g7 = ch => {
    const [b, m] = M7[ch] ?? [ch, {}],
      t = T7[b];
    return ch === ' ' ? [3, '', {}] : t ? [t[0], t[1], m] : [5, F7[b] ?? 'vhhhhhv', m];
  };
  const w7 = s => [...s].reduce((a, c) => a + g7(c)[0] + 1, -1);
  function text7(c, s, x, y, col) {
    for (const ch of s) {
      const [w, r, m] = g7(ch),
        row = (v, j) => {
          for (let i = 0; i < w; i++) if ((v >> (w - 1 - i)) & 1) R(c, x + i, y + j, 1, 1, col);
        };
      [...r].forEach((q, j) => row(parseInt(q, 32), j));
      for (const j in m) row(m[j], +j);
      x += w + 1;
    }
  }
  /* Ad taşa sığarsa büyük, sığmazsa küçük yazıyla kazınır. */
  function carve(s) {
    const W = 50,
      out = [];
    let cur = '',
      bad = false;
    for (const w of big(s).split(/\s+/).filter(Boolean)) {
      if (w7(w) > W) bad = true;
      if (cur && w7(cur + ' ' + w) <= W) cur += ' ' + w;
      else {
        if (cur) out.push(cur);
        cur = w;
      }
    }
    if (cur) out.push(cur);
    if (!bad && out.length < 4) return { out, w: w7, t: text7, lh: 12, h: 7, cut: false };
    const q = wrap(s, W, 4),
      split = big(s)
        .split(/\s+/)
        .some(w => width(w) > W);
    return { out: q.out, cut: q.cut || split, w: width, t: text, lh: 8, h: 5 };
  }

  /* Simgeleri iki kat ince çizer (Scale2x) */
  function twice(rows) {
    const at = (j, i) => rows[j]?.[i] ?? '.',
      o = [];
    rows.forEach((r, j) => {
      let a = '',
        b = '';
      for (let i = 0; i < r.length; i++) {
        const E = r[i],
          B = at(j - 1, i),
          D = at(j, i - 1),
          F = at(j, i + 1),
          H = at(j + 1, i),
          ok = B !== H && D !== F;
        a += (ok && D === B ? D : E) + (ok && B === F ? F : E);
        b += (ok && D === H ? D : E) + (ok && H === F ? F : E);
      }
      o.push(a, b);
    });
    return o;
  }
  const ghost = (t, f, flip) => {
    const k = ['g', t, f, flip].join();
    if (cache.has(k)) return cache.get(k);
    const c = sprite([...(GHOST[t] ?? PLAIN), ...TAIL[f]], null, flip);
    touch(c, (i, j, on) =>
      on(i, j)
        ? !on(i + 1, j) || !on(i, j - 1)
          ? 'rgba(255,255,255,.45)'
          : !on(i - 1, j)
            ? 'rgba(40,50,130,.28)'
            : null
        : on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)
          ? '#5f78c9'
          : null,
    );
    cache.set(k, c);
    return c;
  };
  const emblem = (cause, line) => {
    const k = 'e' + cause + line;
    if (!cache.has(k))
      cache.set(
        k,
        touch(sprite(twice(EMB[cause] ?? EMB['Gizemli ölüm']), line), (i, j, on) => null),
      );
    return cache.get(k);
  };

  /* Taşlar: malzeme ve biçim parçanın değerinden gelir. [çizgi, koyu, gölge, ana, ışık, parlak, yazı] */
  const MAT = [
    ['#2b160e', '#4a2a19', '#7a4a2b', '#9c6437', '#c08a52', '#e0b17a', '#2b160e'],
    ['#1d2138', '#3a4160', '#646d8a', '#8790a8', '#aab3c8', '#dfe6f2', '#1d2138'],
    ['#0f2338', '#1f4560', '#38708c', '#5394ab', '#7fbfcd', '#c5edf0', '#0c1f30'],
    ['#1e0d3a', '#3b2370', '#5b3a96', '#7a52bd', '#a27ce0', '#dcc6ff', '#ffffff'],
    ['#4a3212', '#a3762a', '#cbbfa6', '#ebe3d0', '#fbf7ec', '#ffffff', '#6b430a'],
  ];
  const C0 = 31.5,
    arc = (x, y, rx, ry, top = 0) =>
      y >= top + ry || (y >= top && ((x - C0) / rx) ** 2 + ((y - top - ry) / ry) ** 2 <= 1);
  const side = (x, m) => x >= m && x <= 63 - m;
  const FORM = [
    (x, y) =>
      (y >= 6 && y <= 62 && side(x, y % 19 > 16 ? 6 : 4) && !(y === 6 && rnd(x >> 1, 5) > 0.6)) ||
      side(x, 26),
    (x, y) => (y >= 67 ? side(x, 1) : side(x, 5) && arc(x, y, 27, 25)),
    (x, y) =>
      y >= 67
        ? side(x, 1)
        : side(x, 5) &&
          ((y >= 13 && !(y < 17 && !side(x, 5 + 17 - y))) || (arc(x, y, 17, 17) && side(x, 15))),
    (x, y) => (y >= 67 ? side(x, 1) : Math.abs(x - C0) <= 27 * Math.min(1, ((y + 1) / 34) ** 0.58)),
    (x, y) =>
      y >= 68
        ? side(x, 0)
        : y >= 63
          ? side(x, 2)
          : (side(x, 5) && arc(x, y, 27, 22, 3)) || (side(x, 28) && y < 5),
  ];
  function stone(g) {
    const W = 64,
      H = 74,
      ox = 5,
      c = cv(W + 8, H),
      x = c.getContext('2d'),
      t = Math.max(0, Math.min(4, g.tier)),
      [ln, dk, sh, ba, li, hi, ink] = MAT[t],
      sd = seedOf(g.id),
      broke = g.cause === 'Düştü, kırıldı';
    const inn = (i, j) =>
      i >= 0 &&
      j >= 0 &&
      i < W &&
      j < H &&
      FORM[t](i, j) &&
      !(broke && j < 34 && i - 40 > j * 0.75 + nz(j / 3, sd) * 6 - 3);
    const deep = (i, j, d) =>
      inn(i - d, j) &&
      inn(i + d, j) &&
      inn(i, j - d) &&
      inn(i, j + d) &&
      inn((i - d * 0.7) | 0, (j - d * 0.7) | 0) &&
      inn((i + d * 0.7) | 0, (j - d * 0.7) | 0);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++)
        if (inn(i, j)) for (let q = 1; q <= 4; q++) R(x, i + ox - q, j, 1, 1, q === 4 ? ln : dk);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++)
        if (inn(i, j)) {
          const base = t && j >= (t === 4 ? 63 : 67),
            n = nz2(i / 7, j / 7, sd & 255) * 0.7 + rnd(sd + i, j) * 0.3;
          let q;
          if (!inn(i + 1, j) || !inn(i, j - 1)) q = hi;
          else if (!inn(i - 1, j)) q = dk;
          else if (!inn(i + 2, j) || !inn(i, j - 2)) q = li;
          else if (!inn(i - 2, j) || !inn(i - 3, j)) q = sh;
          else if (!t) {
            const pl = j % 19;
            q =
              pl === 17
                ? ln
                : pl === 18
                  ? li
                  : Math.sin((i + nz(j / 2, sd) * 9) / 3 + j * 2.2) > 0.72
                    ? sh
                    : n > 0.72
                      ? li
                      : ba;
          } else if (!base && !deep(i, j, 6) && deep(i, j, 5))
            q = i < C0 && j > 20 ? sh : t === 4 ? '#d9971c' : sh;
          else if (!base && !deep(i, j, 7) && deep(i, j, 6)) q = t === 4 ? '#ffd36b' : li;
          else q = dz([sh, ba, ba, li], n * 2.6 + (i / W - 0.5) * 1.1 + 0.3, i, j);
          if (base && (j === 67 || (t === 4 && j === 68))) q = ln;
          R(x, i + ox, j, 1, 1, q);
          if (t === 2 && Math.abs(i - j * 0.8 - 6 - nz(j / 5, 3) * 8) < 0.8 && deep(i, j, 7))
            R(x, i + ox, j, 1, 1, li);
          if (t === 3 && deep(i, j, 7) && (i + j * 2 + (sd & 7)) % 29 === 0) R(x, i + ox, j, 1, 1, hi);
          if (t && t < 4) {
            const m = nz(i / 5, sd & 63),
              top = !inn(i, j - 2 - ((m * 5) | 0));
            if ((j > 73 - m * 13 && rnd(i, j) > 0.25) || (top && m > 0.62 && j < 40))
              R(
                x,
                i + ox,
                j,
                1,
                1,
                rnd(i, j + 9) > 0.6 ? '#5fae5f' : rnd(j, i) > 0.4 ? '#3b8353' : '#285f45',
              );
          }
        }
    if (!t)
      for (const [i, j] of [
        [8, 11],
        [55, 11],
        [8, 52],
        [55, 52],
      ])
        if (inn(i + 2, j) && inn(i, j - 2)) {
          R(x, i + ox, j, 2, 2, '#c3cbd9');
          R(x, i + ox + 1, j, 1, 1, '#ffffff');
        }
    const crack = (i, j, n, s) => {
      while (n--) {
        if (inn(i, j)) {
          R(x, i + ox, j, 1, 1, ln);
          if (inn(i + 1, j)) R(x, i + ox + 1, j, 1, 1, li);
        }
        j++;
        i += rnd(s, j) > 0.5 ? 1 : rnd(s, j) > 0.2 ? -1 : 0;
      }
    };
    if (broke) {
      crack(39, 6, 24, sd);
      crack(12, 44, 20, sd + 3);
    } else if (t && t < 3 && rnd(sd, 1) > 0.4) crack(rnd(sd, 2) > 0.5 ? 14 : 48, 54, 14, sd);
    const L = carve(g.n > 1 ? g.name + ' ×' + g.n : g.name),
      two = L.out.length * L.lh > 30,
      th = L.out.length * L.lh - (L.lh - L.h),
      y0 = two ? (t ? 27 : 29) : Math.round((t ? 47 : 45) - th / 2);
    if (!t) {
      const pw = Math.max(...L.out.map(L.w)) + 7,
        px = ox + Math.round(C0 + 0.5 - pw / 2),
        py = y0 - 3,
        ph = th + 8;
      R(x, px - 1, py + 1, pw, ph, '#4a2a19');
      R(x, px, py, pw, ph, '#e6cd9c');
      R(x, px, py, pw, 1, '#fff0cb');
      R(x, px + pw - 1, py, 1, ph, '#fff0cb');
      R(x, px, py + ph - 1, pw, 1, '#b8945f');
      for (let i = 0; i < pw; i++)
        if (rnd(i, sd) > 0.7) R(x, px + i, py + 2 + ((rnd(sd, i) * (ph - 4)) | 0), 2, 1, '#d9bb85');
    }
    x.drawImage(
      emblem(g.cause, t === 3 ? '#1a0c33' : ln),
      ox + (broke ? 13 : 22),
      t === 3 ? 12 : t === 0 ? (two ? 7 : 11) : two ? 6 : 9,
    );
    L.out.forEach((s, i) => {
      const xx = ox + Math.round(C0 + 0.5 - L.w(s) / 2),
        yy = y0 + i * L.lh + 1;
      if (t !== 3) {
        if (t) L.t(x, s, xx + 1, yy + 1, hi);
      } else L.t(x, s, xx + 1, yy + 1, ln);
      L.t(x, s, xx, yy, ink);
    });
    return c;
  }

  /* Mezarların arkası: sarmaşıklı taş duvar, çim, toprağın altında kalmış devreler */
  const SOIL = '#1c1526',
    TW = 144;
  function tile() {
    const h = 136,
      g0 = 88,
      c = cv(TW, h),
      x = c.getContext('2d'),
      wr = i => ((i % TW) + TW) % TW;
    R(x, 0, 0, TW, g0, '#17193a');
    for (let r = 0; r * 9 < g0; r++) {
      let i = r % 2 ? -8 : 0,
        n = 0;
      while (i < TW) {
        let w = 13 + ((rnd(r, n) * 8) | 0);
        if (TW - i - w < 9) w = TW - i + (r % 2 ? -8 : 0);
        if (w < 4) break;
        const y = 7 + r * 9,
          v = rnd(n, r + 40),
          a = ['#23264f', '#282b58', '#2d3163'][(v * 3) | 0];
        for (let q = 0; q < w - 1; q++) {
          const X = wr(i + q);
          R(x, X, y, 1, 8, a);
          R(x, X, y, 1, 1, '#3b4080');
          R(x, X, y + 7, 1, 1, '#1d2044');
          if (rnd(i + q, y) > 0.9) R(x, X, y + 2 + ((v * 4) | 0), 1, 1, '#1d2044');
        }
        R(x, wr(i + w - 2), y + 1, 1, 6, '#363a75');
        i += w;
        n++;
      }
    }
    R(x, 0, 0, TW, 7, '#3b4080');
    R(x, 0, 0, TW, 1, '#6a70bd');
    R(x, 0, 5, TW, 1, '#2a2e5e');
    R(x, 0, 6, TW, 2, '#10112b');
    for (let i = 0; i < TW; i += 24) R(x, i, 1, 1, 5, '#2a2e5e');
    for (let y = 46; y < g0; y++) R(x, 0, y, TW, 1, `rgba(12,14,38,${((y - 46) / 90).toFixed(2)})`);
    for (let i = 0; i < TW; i++) {
      const n = nz2((i / 12) * (12 / 12), 0, 9),
        e = Math.min(1, Math.min(i, TW - i) / 16),
        len = Math.max(0, (nz(i / 9, 31) - 0.45) * 70 * e) | 0;
      for (let y = 0; y < len; y++)
        if (rnd(i, y) > 0.3 + (y / len) * 0.4)
          R(x, i, y + 1, 1, 1, ['#1f5a45', '#2c7350', '#3f9160'][(rnd(y, i + 5) * 3) | 0]);
      if (len > 8 && rnd(i, 77) > 0.8) R(x, i, len >> 1, 2, 2, n > 0.5 ? '#d08bff' : '#ff8fb0');
    }
    for (let i = 0; i < TW; i++)
      for (let y = g0; y < h; y++) {
        const d = y - g0,
          lip = 13 + ((nz((i / 4) * 1, 8) * 3) | 0);
        R(
          x,
          i,
          y,
          1,
          1,
          d < lip
            ? dz(['#46a066', '#358a58', '#2a704c', '#205641', '#184237'], d / 3.2, i, y)
            : d < lip + 2
              ? '#120d1c'
              : dz(['#33243a', '#291d33', '#221a2d', SOIL], (d - lip) / 7, i, y),
        );
      }
    for (let i = 0; i < TW; i++) {
      const b = rnd(i, 3);
      if (b > 0.45) {
        const q = 1 + ((b * 5) | 0);
        R(x, i, g0 - q, 1, q + 1, b > 0.8 ? '#2f7d55' : '#358a58');
        R(x, i, g0 - q, 1, 1, '#7fd68a');
      }
    }
    for (let i = 0; i < 26; i++) {
      const X = (rnd(i, 61) * TW) | 0,
        y = (g0 + 21 + rnd(i, 62) * 24) | 0;
      R(x, X, y, 2, 1, '#2f2338');
      R(x, X, y + 1, 2, 1, '#150f1e');
    }
    const tr = '#281d33',
      dot = (i, j) => {
        R(x, i, j, 3, 3, tr);
        R(x, i + 1, j + 1, 1, 1, SOIL);
      };
    R(x, 8, 114, 20, 1, tr);
    R(x, 28, 114, 1, 9, tr);
    R(x, 28, 123, 14, 1, tr);
    dot(5, 113);
    dot(42, 122);
    R(x, 104, 111, 1, 12, tr);
    R(x, 104, 123, 22, 1, tr);
    dot(103, 108);
    dot(126, 122);
    R(x, 64, 112, 15, 9, '#2f2340');
    R(x, 65, 113, 13, 7, '#241a30');
    R(x, 66, 114, 2, 2, '#3a2c4c');
    for (let i = 66; i < 78; i += 3) {
      R(x, i, 110, 1, 2, '#3a2c4c');
      R(x, i, 121, 1, 2, '#3a2c4c');
    }
    const o = cv(TW * S, h * S),
      z = o.getContext('2d');
    z.imageSmoothingEnabled = false;
    z.drawImage(c, 0, 0, TW * S, h * S);
    return o.toDataURL();
  }

  /* ---- Büyük sahne. Ay sağda; her şeyin sağ kenarı ışık alır. */
  let back = null,
    fog = null,
    info = { n: 0, loss: '' };
  const moonAt = w => [Math.round(w * 0.8), 38],
    gateAt = w => (w > 260 ? Math.round(w * 0.47) : Math.round(w * 0.66));
  function tree(h, sd, spread = 1) {
    const c = cv(110, h + 40),
      x = c.getContext('2d');
    const go = (px, py, a, len, r, d) => {
      for (let i = 0; i < len; i++) {
        const q = Math.max(1, r * (1 - (i / len) * 0.45));
        R(
          x,
          Math.round(px - q / 2),
          Math.round(py),
          Math.round(q),
          Math.max(1, Math.round(q * 0.7)),
          '#0d0e29',
        );
        a += (nz(i / 4 + sd, d * 7 + sd) - 0.5) * 0.28;
        px += Math.sin(a);
        py -= Math.cos(a);
      }
      if (d > 0) {
        const n = d > 3 ? 3 : 2;
        for (let k = 0; k < n; k++)
          go(
            px,
            py,
            a + (k - (n - 1) / 2) * (0.95 + rnd(sd, k + d) * 0.4) * spread + (rnd(sd + k, d) - 0.5) * 0.4,
            len * (0.6 + rnd(k, sd + d) * 0.2),
            r * 0.56,
            d - 1,
          );
      }
    };
    go(55, h + 38, 0.05, h * 0.42, 8, 4);
    for (let i = -9; i <= 9; i++) R(x, 55 + i, h + 39 - Math.max(0, 5 - Math.abs(i)), 1, 6, '#0d0e29');
    R(x, 53, h + 12, 4, 6, '#05061a');
    return rimmed(c, '#5b4a8f');
  }
  function pine(x, px, py, h, col, lit) {
    for (let y = 0; y < h; y++) {
      const l = (y % 7) / 7,
        w = Math.max(0.5, (y / h) * h * 0.24 * (0.55 + l * 0.6));
      R(x, Math.round(px - w), py - h + y, Math.round(w * 2), 1, col);
      if (lit && w > 1 && rnd(px, y) > 0.35) R(x, Math.round(px + w) - 1, py - h + y, 1, 1, lit);
    }
  }
  function chapel(x, hx, y) {
    const A = '#2b2658',
      B = '#3d3676',
      L = '#6f61b5',
      D = '#171338',
      br = (X, Y, w, h) => {
        R(x, X, Y, w, h, A);
        for (let j = 0; j < h; j += 4)
          for (let i = ((j >> 2) % 2) * 3; i < w; i += 7) R(x, X + i, Y + j, Math.min(5, w - i), 1, B);
        R(x, X + w - 1, Y, 1, h, L);
        R(x, X, Y, 2, h, D);
      };
    br(hx + 14, y - 30, 40, 30);
    for (let i = 0; i < 17; i++) {
      const w = (46 - i * 1.1) | 0;
      R(x, hx + 12, y - 30 - i, w, 1, i % 4 === 3 ? '#2a235a' : D);
      R(x, hx + 12 + w - 1, y - 30 - i, 2, 1, L);
    }
    br(hx, y - 52, 18, 52);
    R(x, hx - 2, y - 54, 22, 3, B);
    R(x, hx + 18, y - 54, 2, 3, L);
    for (let i = 0; i < 26; i++) {
      const w = Math.max(1, (20 - i * 0.78) | 0);
      R(x, hx + 9 - (w >> 1), y - 55 - i, w, 1, i % 5 === 4 ? '#2a235a' : D);
      R(x, hx + 9 + (w >> 1) - (w % 2 ? 0 : 1), y - 55 - i, 1, 1, L);
    }
    R(x, hx + 9, y - 91, 1, 12, '#8d83cf');
    for (const [q, w] of [
      [88, 7],
      [85, 5],
    ])
      R(x, hx + 9 - (w >> 1), y - q, w, 1, '#8d83cf');
    const win = (X, Y, w, h) => {
      glow(x, X + (w >> 1), Y + (h >> 1), h + 5, '255,176,80', 0.5);
      R(x, X - 1, Y, w + 2, h + 1, D);
      R(x, X, Y - 1, w, 1, D);
      R(x, X, Y, w, h, '#ffb443');
      R(x, X, Y + 1, w, h >> 1, '#ffd977');
      R(x, X + (w >> 1), Y, 1, h, D);
      R(x, X, Y + (h >> 1), w, 1, D);
    };
    win(hx + 6, y - 44, 5, 9);
    win(hx + 24, y - 23, 5, 10);
    win(hx + 34, y - 23, 5, 10);
    win(hx + 44, y - 23, 5, 10);
    R(x, hx + 5, y - 15, 9, 15, D);
    R(x, hx + 6, y - 16, 7, 1, D);
    R(x, hx + 6, y - 14, 7, 14, '#5a3420');
    R(x, hx + 9, y - 14, 1, 14, D);
    R(x, hx + 11, y - 7, 1, 1, '#ffd977');
  }
  function mini(x, X, y, t) {
    const w = t === 1 ? 9 : 12,
      h = [15, 17, 12][t];
    for (let i = -3; i < w + 1; i++) R(x, X + i - 2, y, 3, 2, 'rgba(8,16,30,.35)');
    if (t === 1) {
      R(x, X + 3, y - h, 3, h, '#6f7899');
      R(x, X, y - h + 4, 9, 3, '#6f7899');
      R(x, X + 5, y - h, 1, h, '#b4bdd6');
      R(x, X, y - h + 4, 9, 1, '#b4bdd6');
      R(x, X + 3, y - h + 7, 1, h - 7, '#3a4160');
    } else
      for (let j = 0; j < h; j++) {
        const m = t === 0 ? Math.max(0, 4 - j) : j === 0 ? 1 : 0;
        for (let i = m; i < w - m; i++)
          R(
            x,
            X + i,
            y - h + j,
            1,
            1,
            i === w - m - 1 || j === (t ? 0 : m ? -1 : 0) || (m && (i === m || i === w - m - 1))
              ? '#b4bdd6'
              : i === m
                ? '#3a4160'
                : rnd(X + i, j) > 0.85
                  ? '#646d8a'
                  : '#7d86a3',
          );
      }
    if (t !== 1) {
      R(x, X + 3, y - h + 6, w - 6, 1, '#444c6b');
      R(x, X + 4, y - h + 8, w - 8, 1, '#444c6b');
    }
    for (let i = -1; i < w + 1; i++)
      if (rnd(X, i) > 0.35) R(x, X + i, y - 1 - ((rnd(i, X) * 3) | 0), 1, 3, '#3a915c');
  }
  function backdrop(w) {
    const c = cv(w, SH),
      sky0 = cv(w, SH);
    let x = sky0.getContext('2d');
    const wide = w > 260,
      [mx, my] = moonAt(w),
      gx = gateAt(w);
    const sky = [
      '#0b0c26',
      '#10112f',
      '#15163c',
      '#1c1b4a',
      '#262158',
      '#342a69',
      '#463578',
      '#5d4287',
      '#795092',
      '#976098',
      '#b8759b',
      '#d48f9d',
    ];
    for (let y = 0; y < HY + 4; y++)
      for (let i = 0; i < w; i++)
        R(
          x,
          i,
          y,
          1,
          1,
          dz(
            sky,
            (y / HY) ** 1.5 * 10.2 + 3.6 * Math.exp(-Math.max(0, Math.hypot(i - mx, y - my) - 18) / 21),
            i,
            y,
          ),
        );
    for (let j = -18; j <= 18; j++)
      for (let i = -18; i <= 18; i++) {
        const d = Math.hypot(i, j);
        if (d > 18) continue;
        const cr = [
          [-6, -4, 5],
          [5, 5, 4],
          [4, -9, 3],
          [-7, 8, 3],
          [11, -2, 2],
        ].reduce((a, [p, q, r]) => {
          const e = Math.hypot(i - p, j - q);
          return e < r ? a - 1.15 : e < r + 1.1 && i - p + j - q > 0 ? a + 0.7 : a;
        }, 0);
        R(
          x,
          mx + i,
          my + j,
          1,
          1,
          dz(
            ['#b99a7c', '#dcc190', '#f2dda6', '#fff1c8', '#fffbe8'],
            3.1 + (i - j) / 17 + nz2((i + 30) / 5, (j + 30) / 5, 4) * 1.2 - 0.6 + cr - (d > 16.5 ? 0.7 : 0),
            i,
            j,
          ),
        );
      }
    x = c.getContext('2d');
    const hill = (base, amp, f, sd, pal, lit) => {
      for (let i = 0; i < w; i++) {
        const h =
            nz(i / f, sd) * amp +
            nz((i / f) * 3.1, sd + 1) * amp * 0.32 +
            nz((i / f) * 9, sd + 2) * amp * 0.1,
          y0 = Math.round(base - h);
        for (let y = y0; y < HY + 2; y++)
          R(x, i, y, 1, 1, dz(pal, ((y - y0) / (HY - y0 + 1)) * (pal.length - 0.4), i, y));
        if (nz(i / f + 0.06, sd) < nz(i / f, sd)) R(x, i, y0, 1, 1, lit);
      }
    };
    hill(104, 40, 38, 11, ['#4a3a7c', '#56427f', '#6b4d88', '#835b90'], '#a67fb0');
    hill(110, 26, 27, 23, ['#33296a', '#3a2e6e', '#4b3878', '#5c4482'], '#6f5a9c');
    for (let i = -3; i < w + 6; i += 5)
      pine(x, i + ((rnd(i, 1) * 3) | 0), HY, (16 + rnd(i, 2) * 17) | 0, '#231e52', '#3a3270');
    chapel(x, wide ? Math.round(w * 0.56) : Math.round(w * 0.4), HY);
    for (let i = -2; i < w + 6; i += 9)
      if (Math.abs(i - gx) > 26 && !(wide && i > w * 0.55 && i < w * 0.7))
        pine(x, i + ((rnd(i, 5) * 5) | 0), HY + 1, (10 + rnd(i, 6) * 15) | 0, '#161339', '#2b2559');
    /* demir parmaklık, taş direkler ve kapı */
    const pil = X => {
      R(x, X, HY - 24, 9, 27, '#454a6e');
      R(x, X + 7, HY - 24, 2, 27, '#8a90b8');
      R(x, X, HY - 24, 2, 27, '#262a48');
      for (let j = 5; j < 27; j += 6) R(x, X + 1, HY - 24 + j, 7, 1, '#2e3355');
      R(x, X - 1, HY - 27, 11, 3, '#6a7098');
      R(x, X - 1, HY - 27, 11, 1, '#b4bade');
      R(x, X + 2, HY - 30, 5, 3, '#5a608a');
      R(x, X + 5, HY - 30, 2, 3, '#b4bade');
    };
    const iron = '#0c0d26';
    for (let i = 1; i < w; i += 5)
      if (Math.abs(i - gx) > 17) {
        R(x, i, HY - 19, 1, 21, iron);
        R(x, i - 1, HY - 19, 3, 1, iron);
        R(x, i, HY - 22, 1, 3, iron);
        R(x, i + 1, HY - 18, 1, 19, '#3b3570');
      }
    for (const y of [HY - 15, HY - 4]) {
      R(x, 0, y, gx - 15, 1, iron);
      R(x, gx + 16, y, w, 1, iron);
      R(x, 0, y - 1, gx - 15, 1, '#3b3570');
      R(x, gx + 16, y - 1, w, 1, '#3b3570');
    }
    for (let i = gx - 17 - 68; i > -10; i -= 68) pil(i);
    for (let i = gx + 9 + 68; i < w; i += 68) pil(i);
    pil(gx - 22);
    pil(gx + 14);
    for (let i = -14; i <= 14; i++) {
      const y = HY - 31 - Math.round(Math.sqrt(Math.max(0, 196 - i * i)) * 0.55);
      R(x, gx + i, y, 1, 2, iron);
      if (i % 4 === 0) R(x, gx + i, y, 1, HY - 25 - y, iron);
    }
    R(x, gx - 14, HY - 26, 29, 1, iron);
    R(x, gx - 1, HY - 45, 3, 5, iron);
    R(x, gx - 3, HY - 43, 7, 1, iron);
    for (const q of [-1, 1])
      for (let i = 0; i < 7; i += 2) R(x, gx + q * (13 - i), HY - 22 + (i >> 1), 1, 24 - i, iron);
    /* çim ve yol */
    for (let y = HY; y < SH; y++) {
      const v = (y - HY) / (SH - HY),
        cx = gx + Math.sin(v * 2.6) * 16 * (gx > w / 2 ? -1 : 1),
        pw = 9 + v * v * 40 + v * 9;
      for (let i = 0; i < w; i++) {
        const n = nz2(i / 16, y / 5, 71),
          e = Math.abs(i - cx) - pw - (nz(y / 3, 5) - 0.5) * 5,
          near = Math.exp(-Math.abs(i - mx) / (w * 0.35));
        let q = dz(
          ['#58ad6c', '#3f9560', '#317d55', '#27664a', '#1e4f40', '#173c37'],
          v * 4.2 + 1.5 - near * 1.3 - n * 1.6,
          i,
          y,
        );
        if (e < 0) {
          q = dz(['#8a7488', '#6d5a75', '#574763', '#433752', '#352b45'], v * 2.4 + 1.6 - n * 2.2, i, y);
          const st = rnd(((i + (y >> 2) * 3) / 6) | 0, y >> 2);
          if (st > 0.7 && (y & 3) < 3) q = (y & 3) === 0 ? '#a08a9c' : '#776480';
        } else if (e < 1.5) q = '#1b4a3d';
        R(x, i, y, 1, 1, q);
      }
    }
    for (let i = 0; i < w * 1.6; i++) {
      const X = (rnd(i, 81) * w) | 0,
        y = (HY + 1 + rnd(i, 82) * (SH - HY - 4)) | 0,
        v = (y - HY) / (SH - HY),
        cx = gx + Math.sin(v * 2.6) * 16 * (gx > w / 2 ? -1 : 1);
      if (Math.abs(X - cx) < 11 + v * v * 40 + v * 9) continue;
      const h = (2 + v * 4) | 0;
      R(x, X, y - h, 1, h, '#2f8054');
      R(x, X + 1, y - h + 1, 1, h - 1, '#1c4d3d');
      R(x, X, y - h, 1, 1, i % 3 ? '#62b873' : '#9be39a');
      if (i % 19 === 0) {
        R(x, X - 1, y - h - 1, 3, 2, ['#ff8fb0', '#ffe07a', '#c9a6ff'][(i % 57) / 19]);
        R(x, X, y - h, 1, 1, '#fff');
      }
    }
    for (let i = 0; i < w / 27; i++) {
      const X = 6 + i * 27 + ((rnd(i, 91) * 9) | 0),
        y = HY + 9 + ((rnd(i, 92) * 9) | 0);
      if (Math.abs(X + 5 - gx) > 26 && X > 82 && X < w - 14) mini(x, X, y, (rnd(i, 93) * 3) | 0);
    }
    const T = (h, sd, X, y, s) => {
      const t = tree(h, sd, s);
      x.drawImage(t, X - 55, y - t.height + 3);
    };
    if (wide) {
      T(74, 5, w - 26, HY + 14, 1);
      T(62, 12, 108, HY + 8, 0.95);
    } else T(52, 12, w - 6, HY + 10, 0.9);
    return { width: w, sky: sky0, land: c };
  }
  const lampAt = w => [gateAt(w) + (w > 260 ? 44 : 30), HY + 26];
  function lamp(x, X, y, k) {
    const a = still.matches ? 0.5 : 0.42 + nz(k / 3, 5) * 0.2;
    glow(x, X, y - 40, 26, '255,190,90', a);
    for (let i = -20; i <= 20; i++) {
      const h = Math.round(Math.sqrt(400 - i * i) * 0.2);
      R(x, X + i, y - h, 1, h * 2, `rgba(255,205,110,${(0.2 * (1 - Math.abs(i) / 21)).toFixed(2)})`);
    }
    R(x, X - 1, y - 34, 3, 34, '#12132f');
    R(x, X + 1, y - 34, 1, 34, '#6a6fa8');
    R(x, X - 3, y - 2, 7, 3, '#12132f');
    R(x, X - 2, y - 24, 5, 2, '#23264f');
    R(x, X - 4, y - 46, 9, 12, '#12132f');
    R(x, X - 3, y - 45, 7, 10, '#ffc14f');
    R(x, X - 1, y - 43, 3, 6, '#fff3bf');
    R(x, X, y - 46, 1, 12, '#12132f');
    R(x, X - 5, y - 47, 11, 1, '#12132f');
    R(x, X - 3, y - 49, 7, 2, '#23264f');
    R(x, X, y - 51, 1, 2, '#12132f');
    R(x, X - 5, y - 34, 11, 1, '#23264f');
  }
  /* Mezarcı robot, 30x38: yırtık pelerin, kukuleta, kurukafa biçimli metal yüz. f: yürüyüş karesi, b: göz kırpma */
  function keeper(f, b) {
    const k = 'k' + f + b;
    if (cache.has(k)) return cache.get(k);
    const c = cv(30, 38),
      x = c.getContext('2d'),
      y = f & 1 ? 2 : 3,
      st = [0, 2, 0, -2][f],
      C = ['#15102e', '#231b47', '#33285f', '#4a3b80', '#8573c4'];
    for (const [X, d] of [
      [9, -st],
      [16, st],
    ]) {
      R(x, X + d, 30, 3, 4, '#5a627f');
      R(x, X + d - 1, 33, 6, 3, '#3a4160');
      R(x, X + d + 3, 33, 2, 1, '#a9b3cf');
    }
    /* pelerin: aşağı doğru açılır, etekleri yırtık ve adımla sallanır */
    for (let j = 15; j < 33; j++) {
      const q = (j - 15) / 18,
        a = Math.round(8 - q * 4 + (j > 25 ? -st * 0.4 : 0)),
        e = Math.round(21 + q * 3 + (j > 25 ? -st * 0.4 : 0));
      for (let i = a; i <= e; i++) {
        if (j > 28 && rnd(i >> 1, 3) * 5 < j - 28) continue;
        const fold = Math.sin(((i - a) / (e - a)) * 9 + q * 1.5),
          v = i === a ? 0 : i >= e - 1 ? 4 : fold > 0.55 ? 3 : fold < -0.5 ? 1 : 2;
        R(x, i, y + j - 1, 1, 1, C[v]);
      }
    }
    /* kukuleta: sivri ucu arkaya düşer */
    for (let j = 0; j < 17; j++) {
      const a = j < 4 ? 7 - j : j < 8 ? 5 - (j - 4) * 0.3 : 4 + Math.max(0, j - 12) * 0.8,
        e = j < 5 ? 11 + j * 2.4 : j < 13 ? 24 : 24 - (j - 12) * 1.1;
      for (let i = Math.round(a); i <= e; i++)
        R(
          x,
          i,
          y + j,
          1,
          1,
          i > e - 1 || (j < 5 && i > e - 2)
            ? C[4]
            : i > e - 2
              ? C[3]
              : i < a + 2
                ? C[0]
                : i < a + 4
                  ? C[1]
                  : j < 3
                    ? C[3]
                    : C[2],
        );
    }
    R(x, 2, y + 1, 5, 2, C[1]);
    R(x, 1, y + 2, 3, 3, C[0]);
    R(x, 11, y + 5, 11, 1, '#080718');
    R(x, 10, y + 6, 13, 8, '#080718');
    R(x, 12, y + 14, 9, 1, '#080718');
    R(x, 9, y + 7, 1, 7, '#080718');
    /* kurukafa yüz */
    R(x, 11, y + 6, 11, 6, '#cfc7b4');
    R(x, 13, y + 12, 8, 3, '#cfc7b4');
    R(x, 11, y + 6, 2, 5, '#8f8878');
    R(x, 13, y + 6, 9, 1, '#f3ecd9');
    R(x, 21, y + 7, 1, 4, '#fffaf0');
    R(x, 14, y + 6, 1, 2, '#6b6457');
    R(x, 15, y + 7, 1, 1, '#6b6457');
    for (const X of [12, 17]) {
      R(x, X, y + 8, 4, 3, '#0c1420');
      if (b) R(x, X, y + 10, 4, 1, '#3fae7c');
      else {
        R(x, X + 1, y + 8, 2, 3, '#4be39a');
        R(x, X + 2, y + 8, 1, 2, '#d9ffe9');
      }
    }
    R(x, 16, y + 11, 1, 1, '#0c1420');
    for (let i = 13; i < 21; i += 2) R(x, i, y + 13, 1, 2, '#4a4438');
    R(x, 13, y + 12, 8, 1, '#a79f8c');
    /* çatal anten kukuletadan çıkar */
    R(x, 15, y - 2, 1, 3, '#7d86a3');
    R(x, 14, y - 2, 3, 1, b ? '#a32a3c' : '#ff5d6c');
    /* pelerin tokası: küçük çip */
    R(x, 14, y + 17, 5, 4, '#d9971c');
    R(x, 15, y + 18, 3, 2, '#3a1d08');
    R(x, 13, y + 18, 1, 1, '#ffd36b');
    R(x, 19, y + 18, 1, 1, '#ffd36b');
    /* metal kol, fener tutar */
    R(x, 17, y + 21, 6, 3, C[3]);
    R(x, 17, y + 21, 6, 1, C[4]);
    R(x, 22, y + 21, 3, 2, '#a9b3cf');
    R(x, 24, y + 22, 2, 2, '#dfe6f2');
    cache.set(k, rimmed(c, null, '#070618'));
    return c;
  }
  /* Altın yazı: üstten alta koyulaşır, arada üstünden bir parıltı geçer */
  const GOLD = ['#fff6c4', '#ffeb94', '#ffdc5e', '#ffcb3a', '#f2b128', '#d9921c', '#bd7614'];
  function gilt(x, s, X, Y, shine) {
    for (const [a, b, c] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
      [1, 1],
    ].map(q => [...q, '#0d0716']))
      text7(x, s, X + a, Y + b, c);
    text7(
      {
        fillRect(i, j, w, h) {
          const d = i + j - shine;
          R(x, i, j, w, h, d >= 0 && d < 5 ? '#ffffff' : GOLD[Math.max(0, Math.min(6, j - Y))]);
        },
      },
      s,
      X,
      Y,
      '',
    );
  }
  /* Demir askıda zincirle sallanan levha */
  function sign(x, k) {
    const a = big(info.n + ' kayıp'),
      b = big(info.loss.replace(/\s*₺/, ' TL')),
      w = Math.max(w7(a), w7(b), 44) + 22,
      X = 6,
      T = 82,
      G = HY + 33,
      W = w + 14,
      sw = still.matches ? 0 : Math.round(Math.sin(k / 16) * 1.2),
      bx = X + 7 + sw,
      y = T + 12,
      h = 42;
    const I = '#0f1029',
      M = '#2c2f57',
      L = '#7c82bd';
    for (const p of [X, X + W - 5]) {
      R(x, p - 3, G - 1, 13, 3, 'rgba(6,14,26,.45)');
      R(x, p, T, 5, G - T, I);
      R(x, p + 1, T, 3, G - T, M);
      R(x, p + 3, T, 1, G - T, L);
      R(x, p - 1, G - 5, 7, 5, I);
      R(x, p, G - 4, 5, 3, M);
      R(x, p + 4, G - 4, 1, 3, L);
      R(x, p - 1, T - 2, 7, 3, I);
      R(x, p, T - 2, 5, 1, L);
      R(x, p + 1, T - 6, 3, 4, '#d9921c');
      R(x, p + 2, T - 7, 1, 1, '#ffeb94');
      R(x, p + 3, T - 6, 1, 3, '#ffdc5e');
    }
    R(x, X + 5, T + 2, W - 10, 4, I);
    R(x, X + 5, T + 3, W - 10, 2, M);
    R(x, X + 5, T + 2, W - 10, 1, L);
    for (const d of [1, -1]) {
      const o = d > 0 ? X + 5 : X + W - 6;
      for (let q = 0; q < 6; q++) R(x, o + d * q, T + 11 - q, 1, 2, I);
    }
    for (const c of [bx + 10, bx + w - 12])
      for (let q = 0; q < 6; q++) {
        const i = c - Math.round(sw * (1 - q / 6)),
          j = T + 6 + q;
        R(x, i - 1, j, 5, 1, '#0d0716');
        if (q % 3 === 2) R(x, i + 1, j, 1, 1, '#ffffff');
        else {
          R(x, i, j, 1, 1, '#9aa0c8');
          R(x, i + 2, j, 1, 1, '#dfe3f7');
        }
      }
    R(x, bx + 3, y + 3, w, h, 'rgba(6,8,24,.35)');
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const c = Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j);
        if (c < 3) continue;
        const e = Math.min(i, w - 1 - i, j, h - 1 - j, c - 3),
          gr = Math.sin((i + nz(i / 11, 4 + ((j / 13) | 0)) * 16) / 10 + j * 1.6);
        R(
          x,
          bx + i,
          y + j,
          1,
          1,
          e === 0
            ? '#0d0716'
            : e === 1
              ? j < h / 2 || i > w / 2
                ? '#f2b128'
                : '#a8640f'
              : e === 2
                ? '#5e340c'
                : j % 13 === 0
                  ? '#120b1e'
                  : gr > 0.78
                    ? '#1d1330'
                    : gr < -0.86
                      ? '#3a2a55'
                      : '#2a1d40',
        );
      }
    for (const i of [5, w - 7])
      for (const j of [5, h - 7]) {
        R(x, bx + i, y + j, 2, 2, '#d9921c');
        R(x, bx + i + 1, y + j, 1, 1, '#fff6c4');
      }
    const shine = bx - 20 + (k % 80) * 5,
      mid = bx + (w >> 1);
    gilt(x, a, mid - (w7(a) >> 1), y + 9, still.matches ? -99 : shine + y);
    gilt(x, b, mid - (w7(b) >> 1), y + 27, still.matches ? -99 : shine + y);
    for (let i = 5; i < w / 2 - 10; i++)
      for (const q of [-1, 1]) R(x, mid + q * i, y + 21, 1, 1, i % 6 === 5 ? '#ffdc5e' : '#a8640f');
    R(x, mid - 2, y + 20, 5, 3, '#d9921c');
    R(x, mid - 1, y + 19, 3, 5, '#ffcb3a');
    R(x, mid, y + 21, 1, 1, '#5e340c');
    /* üstteki kurukafa */
    R(x, mid - 5, y - 6, 11, 8, '#0d0716');
    R(x, mid - 3, y + 2, 7, 3, '#0d0716');
    R(x, mid - 4, y - 5, 9, 6, '#cfc7b4');
    R(x, mid - 2, y + 1, 5, 3, '#cfc7b4');
    R(x, mid - 3, y - 5, 8, 1, '#fffaf0');
    R(x, mid - 4, y - 4, 1, 5, '#8f8878');
    R(x, mid - 3, y - 2, 3, 2, '#0d0716');
    R(x, mid + 1, y - 2, 3, 2, '#0d0716');
    R(x, mid, y, 1, 1, '#0d0716');
    for (const i of [-1, 1]) R(x, mid + i, y + 2, 1, 2, '#6b6457');
    /* direk diplerinde mumlar */
    [
      [X + 9, 7],
      [X + 13, 4],
      [X + W - 11, 6],
    ].forEach(([q, n], i) => {
      const f = still.matches ? 0 : ((k >> 1) + i) & 1;
      glow(x, q + 1, G - n - 3, 9, '255,180,80', 0.55);
      R(x, q, G - n, 3, n, '#efe6d0');
      R(x, q, G - n, 1, n, '#b3a88f');
      R(x, q, G - n - 2 - f, 3, 2, '#ff9a2e');
      R(x, q + 1, G - n - 3 - f, 1, 3, '#fff0a0');
    });
    /* karga */
    const hop = k % 90 < 4 ? 2 : 0,
      cx = X + W - 20,
      cy = T - 5 - hop,
      up = k % 70 > 55;
    R(x, cx, cy, 8, 5, '#0b0c22');
    R(x, cx - 3, cy + 1, 3, 2, '#0b0c22');
    R(x, cx + 5, cy - 3 - up, 5, 5, '#0b0c22');
    R(x, cx + 10, cy - 1 - up, 2, 1, '#e8a33c');
    R(x, cx + 8, cy - 2 - up, 1, 1, k % 40 < 2 ? '#0b0c22' : '#ffffff');
    R(x, cx + 2, cy + 1, 4, 1, '#3a3f78');
    R(x, cx + 5, cy - 3 - up, 4, 1, '#3a3f78');
    R(x, cx + 3, cy + 5, 1, 2 + hop, '#e8a33c');
    R(x, cx + 6, cy + 5, 1, 2 + hop, '#e8a33c');
    for (const p of [X - 2, X + W - 8])
      for (let i = 0; i < 12; i++)
        if (rnd(i + p, 44) > 0.3) {
          const n = (2 + rnd(i, 4) * 4) | 0;
          R(x, p + i, G + 1 - n, 1, n, '#3a915c');
          R(x, p + i, G + 1 - n, 1, 1, '#7fd68a');
        }
  }
  const cloudOf = q => {
    const k = 'c' + q;
    if (cache.has(k)) return cache.get(k);
    const w = 74 + q * 18,
      c = cv(w, 24),
      x = c.getContext('2d');
    for (let n = 0; n < 11; n++) {
      const cx = 10 + ((w - 20) * n) / 10,
        r = 2.5 + Math.sin((n / 10) * Math.PI) * 10 * (0.35 + rnd(n, q + 3) * 0.65);
      for (let j = -r | 0; j <= r; j++)
        for (let i = (-r - 3) | 0; i <= r + 3; i++)
          if ((i / (r + 3)) ** 2 + (j / r) ** 2 <= 1 && 15 + j < 18)
            R(x, Math.round(cx + i), Math.round(15 + j), 1, 1, '#3c3470');
    }
    touch(
      c,
      (i, j, on) =>
        on(i, j) &&
        (!on(i, j - 1)
          ? '#8d7bbd'
          : !on(i, j - 2) || !on(i + 2, j)
            ? '#66589c'
            : !on(i, j - 5) && (i + j) % 2
              ? '#524689'
              : j > 14 && (i + j) % 2
                ? '#2c2759'
                : null),
    );
    cache.set(k, c);
    return c;
  };
  function mist() {
    const c = cv(256, 30),
      x = c.getContext('2d'),
      P = (Math.PI * 2) / 256;
    for (let j = 0; j < 30; j++)
      for (let i = 0; i < 256; i++) {
        const v =
          (Math.sin(i * P * 2 + j / 6) +
            Math.sin(i * P * 5 - j / 4 + 1) * 0.7 +
            Math.sin(i * P * 9 + j / 3) * 0.35 +
            0.7) *
          Math.sin((j / 29) * Math.PI);
        const q = Math.floor(v * 1.7 + BY[(j & 3) * 4 + (i & 3)]);
        if (q > 0) R(x, i, j, 1, 1, `rgba(176,172,226,${Math.min(3, q) * 0.075})`);
      }
    return c;
  }
  let sb = null;
  function scene(k) {
    const w = sb.width,
      x = sb.getContext('2d'),
      [mx, my] = moonAt(w);
    if (back?.width !== w) back = backdrop(w);
    fog ??= mist();
    x.drawImage(back.sky, 0, 0);
    for (let i = 0; i < w / 5; i++) {
      const sx = (rnd(i, 21) * w) | 0,
        sy = (rnd(i, 22) ** 1.4 * 62) | 0;
      if (Math.hypot(sx - mx, sy - my) < 27) continue;
      const b = Math.sin(k / 7 + i * 2.1);
      if (b > -0.7) R(x, sx, sy, 1, 1, b > 0.4 ? '#ffffff' : '#8f92d6');
      if (i % 9 === 0 && b > 0.2) {
        const c = b > 0.8 ? '#c9ccff' : '#5b5fa8';
        R(x, sx - 1, sy, 1, 1, c);
        R(x, sx + 1, sy, 1, 1, c);
        R(x, sx, sy - 1, 1, 1, c);
        R(x, sx, sy + 1, 1, 1, c);
      }
    }
    const m = k % 130;
    if (m > 118)
      for (let i = 0; i < 14; i++)
        R(
          x,
          (w * 0.3 + (m - 118) * 9 - i * 2) | 0,
          (10 + (m - 118) * 3 - i * 0.67) | 0,
          2,
          1,
          `rgba(255,255,255,${(1 - i / 14).toFixed(2)})`,
        );
    [
      [8, 0.16, 40, 1],
      [34, 0.1, 190, 2],
      [22, 0.13, 330, 0],
    ].forEach(([y, sp, o, q]) => {
      const c = cloudOf(q);
      x.drawImage(c, (((k * sp + o) % (w + c.width + 20)) - c.width) | 0, y);
    });
    x.drawImage(back.land, 0, 0);
    for (let i = 0; i < 3; i++) {
      const bx = (w + 10 - ((k * (1.6 + i * 0.5) + i * 157) % (w + 60))) | 0,
        y = (26 + i * 13 + Math.sin(k / 6 + i) * 6) | 0,
        p = [-3, -1, 2, 0][((k >> 1) + i) & 3],
        q = '#080919';
      R(x, bx - 1, y, 3, 3, q);
      R(x, bx - 1, y - 1, 1, 1, q);
      R(x, bx + 1, y - 1, 1, 1, q);
      for (const d of [-1, 1]) {
        R(x, bx + (d > 0 ? 2 : -4), y + (p >> 1), 3, 2, q);
        R(x, bx + (d > 0 ? 5 : -7), y + p, 3, 1, q);
        R(x, bx + (d > 0 ? 7 : -7), y + p + 1, 1, 1, q);
      }
    }
    const drift = (y, s, a) => {
      x.globalAlpha = a;
      const o = ((((k * s) | 0) % 256) + 256) % 256;
      for (let i = -o; i < w; i += 256) x.drawImage(fog, i, y);
      x.globalAlpha = 1;
    };
    drift(HY - 24, 0.35, 1);
    const [lx, ly] = lampAt(w);
    lamp(x, lx, ly, k);
    sign(x, k);
    const a = w > 260 ? 100 : 84,
      span = Math.max(24, w - a - 40),
      q = (k * 0.9) % (span * 2),
      lf = q >= span,
      bx = (a + (lf ? span * 2 - q : q)) | 0,
      by = HY + 3 + (w > 260 ? 2 : 0),
      f = (k >> 1) & 3,
      r = keeper(f, k % 47 < 2 ? 1 : 0),
      u = f & 1 ? 0 : 1;
    x.save();
    if (lf) {
      x.translate(bx * 2 + 30, 0);
      x.scale(-1, 1);
    }
    for (let i = 3; i < 27; i++) R(x, bx + i, by + 36, 1, 2, 'rgba(6,14,26,.4)');
    for (let i = 0; i < 26; i++)
      R(x, bx + 9 - Math.round(i * 0.5), by + 23 + u - i, 2, 1, i % 6 ? '#a06a3c' : '#c08a52');
    R(x, bx - 9, by - 11 + u, 7, 9, '#0a0b24');
    R(x, bx - 8, by - 10 + u, 5, 7, '#8f99b8');
    R(x, bx - 4, by - 10 + u, 1, 7, '#eef3ff');
    x.drawImage(r, bx, by);
    const gx = bx + 25,
      gy = by + 24 + u;
    glow(x, gx, gy + 5, 15, '255,190,90', 0.5);
    R(x, gx, gy, 1, 2, '#0a0b24');
    R(x, gx - 3, gy + 2, 7, 8, '#0a0b24');
    R(x, gx - 2, gy + 3, 5, 6, '#ffc14f');
    R(x, gx - 1, gy + 4 + ((k >> 1) & 1), 2, 3, '#fff6c9');
    x.restore();
    drift(HY + 10, -0.5, 0.8);
    for (let i = 0; i < w / 22; i++) {
      const p = Math.sin(k / 9 + i * 1.7);
      if (p > 0) {
        const fx = (i * 22 + 9 + Math.sin(k / 14 + i) * 9) | 0,
          fy = (HY + 14 + Math.sin(k / 11 + i * 3) * 16) | 0;
        if (p > 0.55) glow(x, fx, fy, 4, '210,255,140', 0.55);
        R(x, fx, fy, 1, 1, p > 0.5 ? '#fbffd0' : '#a8e07a');
      }
    }
  }

  /* Tek mezar */
  const GY = 94,
    FL = [
      ['#ff5f86', '#ffa3ba'],
      ['#ffc93c', '#ffeb9a'],
      ['#6cc6ff', '#c4eaff'],
      ['#dfe6ff', '#ffffff'],
      ['#b36bff', '#dcb8ff'],
      ['#ff7a3c', '#ffb48a'],
    ];
  function grave(o, k, now) {
    const { c, g, img, sd } = o,
      b = (o.b ??= cv(GW, GH)),
      x = b.getContext('2d'),
      rise = born.has(g.id) ? Math.min(1, (now - born.get(g.id)) / 1100) : 1,
      bow = Math.min(1, (now - (paid.get(g.id) ?? -1e9)) / 1500),
      j = k + (sd & 63);
    x.clearRect(0, 0, GW, GH);
    if (rise >= 1) {
      const jump = bow < 1 ? Math.abs(Math.sin(bow * Math.PI * 3)) * 6 : 0,
        gx = 34 + Math.round(Math.sin(j / 11) * 10),
        gy = Math.max(0, 6 + Math.round(Math.sin(j / 6) * 2 - jump));
      glow(x, gx + 7, gy + 6, 11, '150,180,255', 0.3);
      x.globalAlpha = 0.94;
      x.drawImage(ghost(g.type, (j >> 2) & 1, g.cause === 'Ters polarite'), gx, gy);
      x.globalAlpha = 1;
    }
    for (let i = -36; i <= 36; i++) {
      const h = Math.round(Math.sqrt(1 - (i / 37) ** 2) * 5);
      R(x, 40 + i, GY - 1, 1, h, 'rgba(5,10,22,.4)');
    }
    x.save();
    x.beginPath();
    x.rect(0, 0, GW, GY);
    x.clip();
    x.drawImage(img, 4 + (rise < 1 ? k & 1 : 0), Math.round(GY - 72 + (1 - rise) * 74));
    x.restore();
    for (let i = 0; i < 66; i++) {
      const h = Math.round(Math.sin((i / 65) * Math.PI) ** 0.7 * 6 + nz(i / 3, sd & 31) * 2);
      for (let q = 0; q < h + 3; q++)
        R(
          x,
          8 + i,
          GY + 3 - h + q,
          1,
          1,
          q === 0
            ? '#a87450'
            : dz(['#7d5138', '#67412d', '#4f3125', '#3a241f'], q / 2.6 + nz2(i / 3, q / 2, 3) - 0.2, i, q),
        );
      if (rnd(i, sd) > 0.93) {
        R(x, 8 + i, GY + 2 - (h >> 1), 2, 2, '#8a8296');
        R(x, 9 + i, GY + 2 - (h >> 1), 1, 1, '#c3bccd');
      }
    }
    for (let i = 0; i < 70; i++)
      if (rnd(i, 6) > 0.55) {
        const e = Math.abs(i - 35) / 35,
          h = (1 + rnd(i, 8) * 3 + e * 2) | 0;
        R(x, 6 + i, GY + 7 - h, 1, h, '#358a58');
        R(x, 6 + i, GY + 7 - h, 1, 1, '#7fd68a');
      }
    if (g.cause === 'Düştü, kırıldı' && rise >= 1) {
      const [ln, , sh, ba, li] = MAT[g.tier];
      for (const [X, y, s] of [
        [66, GY - 5, 7],
        [73, GY - 1, 4],
      ]) {
        R(x, X, y, s, s, ln);
        R(x, X + 1, y + 1, s - 2, s - 2, ba);
        R(x, X + s - 2, y + 1, 1, s - 2, li);
        R(x, X + 1, y + s - 2, s - 2, 1, sh);
      }
    }
    const n = Math.min(7, +g.f || 0);
    for (let i = 0; i < n; i++) {
      const fx = [13, 66, 21, 58, 7, 72, 29][i],
        fy = GY + 3 - ((i * 3) % 4),
        [a, l] = FL[((i + sd) >>> 0) % 6],
        sw = Math.round(Math.sin(j / 8 + i));
      R(x, fx, fy - 7, 1, 8, '#2f7d55');
      R(x, fx + 1, fy - 3, 2, 1, '#62b873');
      R(x, fx - 2, fy - 5, 2, 1, '#62b873');
      const X = fx + (sw > 0 ? 1 : 0),
        y = fy - 9;
      R(x, X - 2, y, 5, 1, a);
      R(x, X - 1, y - 1, 3, 3, a);
      R(x, X, y - 2, 1, 5, a);
      R(x, X + 1, y - 1, 1, 1, l);
      R(x, X, y - 2, 1, 1, l);
      R(x, X, y, 1, 1, '#7a3b12');
    }
    if (g.f >= 10) {
      const y = GY + 1,
        fl = (j >> 1) & 1;
      glow(x, 41, y - 9, 13, '255,180,80', 0.6);
      R(x, 39, y - 7, 5, 8, '#f4eedf');
      R(x, 39, y - 7, 1, 8, '#bdb39c');
      R(x, 40, y - 6, 1, 3, '#ffffff');
      R(x, 41, y - 8, 1, 1, '#2b160e');
      R(x, 40, y - 11 - fl, 3, 3, '#ff9a2e');
      R(x, 41, y - 12 - fl, 1, 4, '#fff0a0');
    }
    if (rise < 1)
      for (let i = 0; i < 18; i++)
        R(x, (6 + rnd(i, k) * 68) | 0, (GY + 2 - rnd(k, i) * 15) | 0, 2, 2, i % 2 ? '#a87450' : '#67412d');
    else if (g.cause === 'Aşırı ısı')
      for (let i = 0; i < 5; i++) {
        const p = (j + i * 8) % 40,
          r = 1 + ((p / 13) | 0);
        x.globalAlpha = 0.75 - p / 60;
        R(x, 58 + Math.round(Math.sin(p / 5 + i) * 4), 38 - p, r, r, p > 20 ? '#8a8cc0' : '#c9cbe8');
        x.globalAlpha = 1;
      }
    else if (/voltaj|devre|Statik/.test(g.cause) && j % 24 < 5) {
      let px = (14 + rnd((j / 24) | 0, sd) * 52) | 0,
        py = 20;
      for (let i = 0; i < 18; i++) {
        R(x, px - 1, py, 3, 1, 'rgba(255,216,77,.35)');
        R(x, px, py, 1, 1, '#fff6b0');
        py++;
        px += [1, 1, -1, -2, 1, -1][i % 6];
      }
    } else if (g.cause === 'Gizemli ölüm' && j % 44 > 6)
      for (const X of [1, 6]) {
        R(x, X, GY - 3, 3, 3, '#d08bff');
        R(x, X + 1, GY - 2, 1, 1, '#1e0d3a');
      }
    if (bow < 1) {
      const y = (28 - bow * 24) | 0;
      text7(x, 'F', 13, y + 1, '#5a2a18');
      text7(x, 'F', 12, y, '#ffd84d');
    }
    blit(c, b);
  }

  let list = [],
    tick = 0,
    first = true,
    stones = null,
    sc = null,
    laid = 0;
  const seen = new Map(),
    born = new Map(),
    paid = new Map();
  /* Duvar deseni hücreden hücreye kesintisiz sürsün diye her hücre desenin kendi yerine denk gelen parçasını gösterir. */
  function lay() {
    for (const { c } of list) {
      const e = c.closest('.gr');
      if (!e) continue;
      e.style.setProperty('--x', -e.offsetLeft + 'px');
      e.style.setProperty('--x2', -(e.offsetLeft + e.offsetWidth) + 'px');
    }
  }
  function frame(force) {
    if (!sc?.offsetParent || document.hidden) return;
    if (!still.matches) tick++;
    const w = Math.ceil(sc.parentElement.clientWidth / S),
      now = performance.now(),
      hi = innerHeight;
    let fresh = force;
    if (sb?.width !== w) {
      sb = cv(w, SH);
      sc.style.width = w * S + 'px';
      fresh = true;
    }
    if (fresh || laid !== w) {
      laid = w;
      lay();
    }
    if (still.matches && !fresh) return;
    const see = e => {
      const r = e.getBoundingClientRect();
      return r.bottom > 0 && r.top < hi;
    };
    if (see(sc) || fresh) {
      scene(tick);
      blit(sc, sb);
    }
    for (const o of list) if (fresh || see(o.c)) grave(o, tick, still.matches ? 1e9 : now);
  }
  setInterval(frame, 110);
  addEventListener('hashchange', () => setTimeout(() => frame(true)));
  /* gs: [{id,name,n,cause,type,tier,f,at}], canvas'lar kapta data-stone ile durur */
  function show(box, canvas, gs, sum) {
    sc = canvas;
    info = sum;
    if (!stones) {
      stones = tile();
    }
    box.style.setProperty('--tile', `url(${stones})`);
    const now = performance.now();
    for (const g of gs) {
      const old = seen.get(g.id);
      if (!first && old === undefined && Date.now() - g.at < 15000) born.set(g.id, now);
      if (old !== undefined && g.f > old) paid.set(g.id, now);
      seen.set(g.id, +g.f || 0);
    }
    first = false;
    const prev = new Map(list.map(o => [o.g.id, o])),
      key = g => [g.name, g.n, g.cause, g.tier].join('|');
    list = [...box.querySelectorAll('[data-stone]')].map(c => {
      const g = gs.find(x => x.id === c.dataset.stone),
        p = prev.get(g.id);
      return { c, g, sd: seedOf(g.id), img: p && key(p.g) === key(g) ? p.img : stone(g) };
    });
    frame(true);
  }
  function face(c) {
    const b = cv(24, 20);
    b.getContext('2d').drawImage(keeper(1, 0), -2, 0);
    blit(c, b);
  }
  return { px: { R, cv, text, width, big, wrap, sprite, rnd }, show, face, cut: s => carve(s).cut };
})();
