// QR üretici: bayt kipi, M düzeyi hata düzeltme, sürüm 1-10. qrSvg(metin) bir SVG döndürür.
(() => {
  const EC = [
    [10, [16]],
    [16, [28]],
    [26, [44]],
    [18, [32, 32]],
    [24, [43, 43]],
    [16, [27, 27, 27, 27]],
    [18, [31, 31, 31, 31]],
    [22, [38, 38, 39, 39]],
    [22, [36, 36, 36, 37, 37]],
    [26, [43, 43, 43, 43, 44]],
  ];
  const AL = [
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
  ];
  const E = [],
    L = [];
  for (let i = 0, x = 1; i < 255; i++) {
    E[i] = x;
    L[x] = i;
    x = (x << 1) ^ (x > 127 ? 0x11d : 0);
  }
  const mul = (a, b) => (a && b ? E[(L[a] + L[b]) % 255] : 0);
  function rs(data, n) {
    let g = [1];
    for (let i = 0; i < n; i++) {
      const h = Array(g.length + 1).fill(0);
      g.forEach((c, j) => {
        h[j] ^= c;
        h[j + 1] ^= mul(c, E[i]);
      });
      g = h;
    }
    const r = [...data, ...Array(n).fill(0)];
    for (let i = 0; i < data.length; i++) {
      const f = r[i];
      if (f) g.forEach((c, j) => (r[i + j] ^= mul(c, f)));
    }
    return r.slice(data.length);
  }
  const bch = (v, poly, n) => {
    let r = v << n;
    const d = 31 - Math.clz32(poly);
    while (r && 31 - Math.clz32(r) >= d) r ^= poly << (31 - Math.clz32(r) - d);
    return (v << n) | r;
  };
  const MASK = [
    (r, c) => (r + c) % 2,
    r => r % 2,
    (r, c) => c % 3,
    (r, c) => (r + c) % 3,
    (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2,
    (r, c) => ((r * c) % 2) + ((r * c) % 3),
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2,
  ];
  function matrix(text) {
    const b = [...new TextEncoder().encode(text)],
      v =
        EC.findIndex(([, d], i) => d.reduce((a, x) => a + x, 0) * 8 >= 4 + (i > 8 ? 16 : 8) + b.length * 8) +
        1;
    if (!v) throw new Error('QR için metin uzun');
    const [ec, sizes] = EC[v - 1],
      cap = sizes.reduce((a, x) => a + x, 0),
      bits = [],
      push = (x, n) => {
        for (let i = n - 1; i >= 0; i--) bits.push((x >> i) & 1);
      };
    push(4, 4);
    push(b.length, v > 9 ? 16 : 8);
    b.forEach(x => push(x, 8));
    push(0, Math.min(4, cap * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const cw = [];
    for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let p = 0xec; cw.length < cap; p ^= 0xec ^ 0x11) cw.push(p);
    let o = 0;
    const D = sizes.map(s => cw.slice(o, (o += s))),
      C = D.map(d => rs(d, ec)),
      out = [];
    for (let i = 0; i < Math.max(...sizes); i++) D.forEach(d => i < d.length && out.push(d[i]));
    for (let i = 0; i < ec; i++) C.forEach(c => out.push(c[i]));
    const n = 17 + 4 * v,
      M = Array.from({ length: n }, () => Array(n).fill(null)),
      set = (r, c, x) => {
        if (r >= 0 && c >= 0 && r < n && c < n) M[r][c] = x ? 1 : 0;
      };
    for (const [R, K] of [
      [0, 0],
      [0, n - 7],
      [n - 7, 0],
    ])
      for (let r = -1; r < 8; r++)
        for (let c = -1; c < 8; c++) {
          const q = Math.max(Math.abs(r - 3), Math.abs(c - 3));
          set(R + r, K + c, q !== 2 && q < 4);
        }
    for (const r of AL[v - 1])
      for (const c of AL[v - 1])
        if (M[r][c] === null)
          for (let i = -2; i < 3; i++)
            for (let j = -2; j < 3; j++) set(r + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
    for (let i = 8; i < n - 8; i++) {
      if (M[6][i] === null) set(6, i, i % 2 === 0);
      if (M[i][6] === null) set(i, 6, i % 2 === 0);
    }
    const fmt = (T, m) => {
      const f = bch(m, 0x537, 10) ^ 0x5412,
        g = i => (f >> i) & 1; // M düzeyi = 00
      for (let i = 0; i < 6; i++) T[i][8] = g(i);
      T[7][8] = g(6);
      T[8][8] = g(7);
      T[8][7] = g(8);
      for (let i = 9; i < 15; i++) T[8][14 - i] = g(i);
      for (let i = 0; i < 8; i++) T[8][n - 1 - i] = g(i);
      for (let i = 8; i < 15; i++) T[n - 15 + i][8] = g(i);
      T[n - 8][8] = 1;
    };
    fmt(M, 0);
    if (v > 6) {
      const x = bch(v, 0x1f25, 12);
      for (let i = 0; i < 18; i++) {
        const q = (x >> i) & 1,
          r = Math.floor(i / 3),
          c = (i % 3) + n - 11;
        M[r][c] = q;
        M[c][r] = q;
      }
    }
    const F = M.map(r => r.map(x => x !== null));
    let k = 0;
    for (let c = n - 1, up = true; c > 0; c -= 2, up = !up) {
      if (c === 6) c--;
      for (let i = 0; i < n; i++) {
        const r = up ? n - 1 - i : i;
        for (const q of [c, c - 1])
          if (!F[r][q]) {
            M[r][q] = ((out[k >> 3] ?? 0) >> (7 - (k & 7))) & 1;
            k++;
          }
      }
    }
    let best = null,
      low = Infinity;
    MASK.forEach((f, m) => {
      const T = M.map((r, i) => r.map((x, j) => (F[i][j] ? x : x ^ (f(i, j) === 0 ? 1 : 0))));
      fmt(T, m);
      let p = 0;
      for (const A of [T, T[0].map((_, j) => T.map(r => r[j]))])
        for (const r of A) {
          const s = r.join('');
          for (const x of s.match(/0{5,}|1{5,}/g) ?? []) p += x.length - 2;
          p += 40 * ((s.match(/(?=10111010000)/g) ?? []).length + (s.match(/(?=00001011101)/g) ?? []).length);
        }
      for (let i = 1; i < n; i++)
        for (let j = 1; j < n; j++)
          if (T[i][j] === T[i - 1][j] && T[i][j] === T[i][j - 1] && T[i][j] === T[i - 1][j - 1]) p += 3;
      p += 10 * Math.floor(Math.abs((T.flat().reduce((a, x) => a + x, 0) / n / n) * 100 - 50) / 5);
      if (p < low) {
        low = p;
        best = T;
      }
    });
    return best;
  }
  window.qrMatrix = matrix;
  window.qrSvg = t => {
    const m = matrix(t),
      n = m.length + 8;
    return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR kodu"><path fill="#fff" stroke="none" d="M0 0h${n}v${n}H0z"/><path fill="#000" stroke="none" d="${m.map((r, i) => r.map((x, j) => (x ? `M${j + 4} ${i + 4}h1v1h-1z` : '')).join('')).join('')}"/></svg>`;
  };
})();
