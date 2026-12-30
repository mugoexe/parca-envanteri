// Fotoğrafı piksel resme çevirir. Bütün iş cihazda olur, fotoğraf bir yere gitmez.
// Yöntem: arka planı ayır, ışığı dengele, OKLab uzayında az renkli palet çıkar, her kareye ortalama yerine
// çevresinden ayrılan rengi ver, tek kalan pikselleri temizle.
// Yararlanılan fikirler: K-Centroid (Astropulse), Pixelated Image Abstraction (Gerstner ve ark. 2012), PixelOE,
// Detail-Preserving Image Downscaling (Weber ve ark. 2016).
window.Piksel = (() => {
  const cv = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  const LIN = Float32Array.from({ length: 256 }, (_, i) => {
    const v = i / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  function lab(r, g, b, o, i) {
    r = LIN[r];
    g = LIN[g];
    b = LIN[b];
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
      m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
      s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    o[i] = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    o[i + 1] = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    o[i + 2] = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  }
  function raw([L, a, b]) {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
      m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
      s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
  }
  const rgb = p =>
    raw(p).map(v =>
      Math.round(
        255 *
          Math.max(0, Math.min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055)),
      ),
    );
  const CW = 1.5,
    d2 = (p, i, q, j) =>
      (p[i] - q[j]) ** 2 + ((p[i + 1] - q[j + 1]) * CW) ** 2 + ((p[i + 2] - q[j + 2]) * CW) ** 2;

  /* Ağırlıklı k-ortalama. pts: [L,a,b,ağırlık]... Başlangıç rastgele değil, sonuç hep aynıdır. */
  function cluster(pts, k, rounds) {
    const n = pts.length / 4,
      C = [],
      near = new Float32Array(n).fill(1e9);
    let pick = 0;
    for (let i = 1; i < n; i++) if (pts[i * 4 + 3] > pts[pick * 4 + 3]) pick = i;
    while (C.length < k) {
      const c = [pts[pick * 4], pts[pick * 4 + 1], pts[pick * 4 + 2]];
      C.push(c);
      let best = -1,
        at = -1;
      for (let i = 0; i < n; i++) {
        near[i] = Math.min(near[i], d2(pts, i * 4, c, 0));
        const v = near[i] * pts[i * 4 + 3];
        if (v > best) {
          best = v;
          at = i;
        }
      }
      if (best < 1e-5) break;
      pick = at;
    }
    let W = [];
    for (let r = 0; r < rounds; r++) {
      const S = C.map(() => [0, 0, 0, 0]);
      for (let i = 0; i < n; i++) {
        let b = 0,
          v = 1e9;
        for (let j = 0; j < C.length; j++) {
          const d = d2(pts, i * 4, C[j], 0);
          if (d < v) {
            v = d;
            b = j;
          }
        }
        const w = pts[i * 4 + 3],
          s = S[b];
        s[0] += w * pts[i * 4];
        s[1] += w * pts[i * 4 + 1];
        s[2] += w * pts[i * 4 + 2];
        s[3] += w;
      }
      S.forEach((s, j) => {
        if (s[3]) C[j] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]];
      });
      W = S.map(s => s[3]);
    }
    return C.map((c, i) => ({ c, w: W[i] })).filter(x => x.w);
  }

  /* Fotoğrafı en çok 208 piksele indirir, küçük gürültüyü kenarları bozmadan siler. */
  function read(img) {
    const iw = img.naturalWidth || img.width,
      ih = img.naturalHeight || img.height,
      s = Math.min(1, 208 / Math.max(iw, ih)),
      w = Math.max(8, Math.round(iw * s)),
      h = Math.max(8, Math.round(ih * s));
    let src = img,
      a = iw,
      b = ih;
    while (a > w * 2.2) {
      const c = cv(a >> 1, b >> 1);
      c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
      src = c;
      a >>= 1;
      b >>= 1;
    }
    const x = cv(w, h).getContext('2d', { willReadFrequently: true });
    x.imageSmoothingQuality = 'high';
    x.drawImage(src, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data;
    let P = new Float32Array(w * h * 3);
    for (let i = 0; i < w * h; i++) lab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2], P, i * 3);
    for (let r = 0; r < 2; r++) {
      const O = new Float32Array(P.length);
      for (let y = 0; y < h; y++)
        for (let u = 0; u < w; u++) {
          const i = (y * w + u) * 3;
          let n = 0,
            A = 0,
            B = 0,
            C = 0;
          for (let v = -1; v < 2; v++)
            for (let q = -1; q < 2; q++) {
              const m = u + q,
                z = y + v;
              if (m < 0 || z < 0 || m >= w || z >= h) continue;
              const j = (z * w + m) * 3;
              if (d2(P, i, P, j) < 0.0035) {
                A += P[j];
                B += P[j + 1];
                C += P[j + 2];
                n++;
              }
            }
          O[i] = A / n;
          O[i + 1] = B / n;
          O[i + 2] = C / n;
        }
      P = O;
    }
    return { w, h, P };
  }

  /* Arka plan. 1: silinecek. lv 0-3 elle seçilir; undefined ise sekiz eşik denenir, sınırı en belirgin ve
   komşu eşiklerde en az değişen sonuç alınır. seeds: kullanıcının dokunduğu yerler (0-1) */
  const STEPS = [
    [0.022, 0.95],
    [0.032, 0.95],
    [0.045, 0.9],
    [0.06, 0.85],
    [0.08, 0.75],
    [0.1, 0.65],
    [0.125, 0.55],
    [0.16, 0.45],
  ];
  function mask(im, lv, seeds = []) {
    const { w, h, P } = im,
      N = w * h,
      spread = (out, st, test) => {
        while (st.length) {
          const i = st.pop(),
            x = i % w;
          for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
            if (j >= 0 && j < N && !out[j] && test(j, i)) {
              out[j] = 1;
              st.push(j);
            }
        }
      };
    const sum = o => {
      let n = 0;
      for (let i = 0; i < N; i++) n += o[i];
      return n;
    };
    let out = new Uint8Array(N);
    if (lv !== 0) {
      const edge = [],
        side = [];
      for (let d = 0; d < 2; d++) {
        for (let x = 0; x < w; x++) {
          edge.push(d * w + x, (h - 1 - d) * w + x);
          side.push(0, 1);
        }
        for (let y = 0; y < h; y++) {
          edge.push(y * w + d, y * w + w - 1 - d);
          side.push(2, 3);
        }
      }
      const pts = new Float32Array(edge.length * 4);
      edge.forEach((i, n) => pts.set([P[i * 3], P[i * 3 + 1], P[i * 3 + 2], 1], n * 4));
      const cs = cluster(pts, 4, 8).map(x => x.c),
        own = edge.map(i => cs.reduce((b, c, j) => (d2(P, i * 3, c, 0) < d2(P, i * 3, cs[b], 0) ? j : b), 0)),
        good = cs.filter((_, j) => {
          const S = new Set();
          let n = 0;
          own.forEach((o, q) => {
            if (o === j) {
              n++;
              S.add(side[q]);
            }
          });
          return n > edge.length * 0.12 && S.size > 1;
        });
      const flood = ([T, dark]) => {
        // Gölge arka planın koyusudur, bu yüzden koyulaşma (dark) daha az sayılır.
        const o = new Uint8Array(N),
          G = T * 0.3,
          dist = new Float32Array(N);
        for (let i = 0; i < N; i++) {
          let m = 9;
          for (const c of good) {
            const l = P[i * 3] - c[0];
            m = Math.min(
              m,
              Math.hypot(l * (l < 0 ? dark : 0.9), (P[i * 3 + 1] - c[1]) * 2.4, (P[i * 3 + 2] - c[2]) * 2.4),
            );
          }
          dist[i] = m;
        }
        const st = edge.filter(i => dist[i] < T && !o[i] && (o[i] = 1));
        const hit = edge.filter(i => o[i]).length / edge.length;
        spread(o, st, (j, i) => {
          const d = dist[j];
          if (d < T * 0.45) return true;
          const s = Math.sqrt(d2(P, i * 3, P, j * 3));
          return (d < T && s < G * 2.4) || (d < T * 1.7 && s < G * 0.8);
        });
        return { o, hit, dist, T, gone: sum(o) };
      };
      if (good.length && lv) {
        const f = flood(STEPS[[0, 2, 4, 6][lv]]);
        out = f.o;
        if (lv === 3) {
          const seen = new Uint8Array(N),
            ok = i => !out[i] && !seen[i] && f.dist[i] < f.T * 0.4;
          for (let i = 0; i < N; i++)
            if (ok(i)) {
              const comp = [i],
                q = [i];
              seen[i] = 1;
              while (q.length) {
                const k = q.pop(),
                  x = k % w;
                for (const j of [x ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w])
                  if (j >= 0 && j < N && ok(j)) {
                    seen[j] = 1;
                    q.push(j);
                    comp.push(j);
                  }
              }
              if (comp.length > N * 0.004) comp.forEach(j => (out[j] = 1));
            }
        }
      } else if (good.length) {
        const all = STEPS.map(flood);
        let best = null,
          top = -1e9;
        all.forEach((f, k) => {
          const area = N - f.gone;
          if (f.hit < 0.5 || f.gone < N * 0.05 || area < N * 0.015) return;
          let len = 0,
            con = 0;
          for (let i = 0; i < N; i++)
            if (!f.o[i]) {
              const x = i % w;
              for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
                if (j >= 0 && j < N && f.o[j]) {
                  len++;
                  const q = 2 * i - j;
                  con += Math.min(0.16, Math.sqrt(d2(P, (q >= 0 && q < N ? q : i) * 3, P, j * 3)));
                }
            }
          const a = all[Math.max(0, k - 1)],
            b = all[Math.min(all.length - 1, k + 1)],
            move = (b.gone - a.gone) / area,
            score =
              (len ? con / len / 0.16 : 0) -
              1.1 * Math.min(1, move) -
              0.02 * Math.max(0, len / Math.sqrt(area) - 14) +
              f.hit * 0.5;
          f.score = score;
          if (score > top) {
            top = score;
            best = f;
          }
        });
        if (best) out = best.o;
      }
    }
    const count = () => sum(out);
    for (const [sx, sy] of seeds) {
      const i = Math.min(h - 1, (sy * h) | 0) * w + Math.min(w - 1, (sx * w) | 0),
        c = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]],
        seen = out.slice();
      seen[i] = 1;
      out[i] = 1;
      const st = [i];
      while (st.length) {
        const k = st.pop(),
          x = k % w;
        for (const j of [x ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w])
          if (
            j >= 0 &&
            j < N &&
            !seen[j] &&
            Math.sqrt(d2(P, j * 3, c, 0)) < 0.15 &&
            Math.sqrt(d2(P, j * 3, P, k * 3)) < 0.075
          ) {
            seen[j] = 1;
            out[j] = 1;
            st.push(j);
          }
      }
    }
    if (!count()) return null;
    // Kopuk kırıntıları at, kenardaki arka plan sızıntısını bir piksel tıraşla.
    const id = new Int32Array(N),
      size = [0],
      ext = [0];
    for (let i = 0; i < N; i++)
      if (!out[i] && !id[i]) {
        const n = size.length,
          q = [i];
        id[i] = n;
        let c = 0,
          xa = w,
          xb = 0,
          ya = h,
          yb = 0;
        while (q.length) {
          const k = q.pop(),
            x = k % w,
            y = (k / w) | 0;
          c++;
          if (x < xa) xa = x;
          if (x > xb) xb = x;
          if (y < ya) ya = y;
          if (y > yb) yb = y;
          for (const j of [x ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w])
            if (j >= 0 && j < N && !out[j] && !id[j]) {
              id[j] = n;
              q.push(j);
            }
        }
        size.push(c);
        ext.push(Math.max(xb - xa, yb - ya));
      }
    const top = Math.max(...size);
    if (top < N * 0.004) return null;
    for (let i = 0; i < N; i++)
      if (
        !out[i] &&
        size[id[i]] < top * 0.05 &&
        !(ext[id[i]] > Math.min(w, h) * 0.22 && size[id[i]] > 40 && !seeds.length && top < N * 0.12)
      )
        out[i] = 1;
    const o = out.slice();
    for (let i = 0; i < N; i++)
      if (!out[i]) {
        const x = i % w;
        if (
          (x && out[i - 1]) ||
          (x < w - 1 && out[i + 1]) ||
          (i >= w && out[i - w]) ||
          (i < N - w && out[i + w])
        ) {
          const n =
            (x > 1 && !out[i - 2]) +
            (x < w - 2 && !out[i + 2]) +
            (i >= 2 * w && !out[i - 2 * w]) +
            (i < N - 2 * w && !out[i + 2 * w]);
          if (n > 1) o[i] = 1;
        }
      }
    return o.every(v => v) ? out : o;
  }

  /* opt: {bg: 0-3 | yok, k: renk sayısı, light: -1..1, seeds} → N×N tuval */
  let last = null;
  function stage(img, opt) {
    const key = JSON.stringify([opt.bg, opt.seeds]);
    if (last?.img !== img) last = { img, im: read(img) };
    if (last.key !== key) {
      last.key = key;
      last.out = mask(last.im, opt.bg ?? undefined, opt.seeds);
    }
    return last;
  }
  // Parçanın olduğu kareyi fotoğrafın aslından yeniden okur: maske küçük resimde, ayrıntı büyük resimde aranır.
  function crop(img, im, x0, y0, z, R) {
    const f = (img.naturalWidth || img.width) / im.w;
    let S = R;
    while (S * 2 <= z * f) S *= 2;
    let c = cv(S, S),
      x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, (-x0 * S) / z, (-y0 * S) / z, (im.w * S) / z, (im.h * S) / z);
    while (S > R) {
      S /= 2;
      const q = cv(S, S);
      q.getContext('2d').drawImage(c, 0, 0, S, S);
      c = q;
    }
    const d = c.getContext('2d').getImageData(0, 0, R, R).data,
      P = new Float32Array(R * R * 3),
      on = new Uint8Array(R * R);
    for (let i = 0; i < R * R; i++) {
      lab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2], P, i * 3);
      on[i] = d[i * 4 + 3] > 127 ? 1 : 0;
    }
    return { P, on };
  }
  /* Maskenin kenarını büyük resimde keskinleştirir: sınırdaki her nokta yakındaki parçaya mı zemine mi benziyor? */
  function refine({ w, h, P }, out, big, x0, y0, z, R) {
    const M = w * h,
      kind = new Uint8Array(M); // 0 sınır, 1 parça, 2 zemin
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let a = 0,
          b = 0;
        for (let v = -2; v < 3; v++)
          for (let u = -2; u < 3; u++) {
            const m = x + u,
              n = y + v;
            if (m < 0 || n < 0 || m >= w || n >= h) continue;
            out[n * w + m] ? b++ : a++;
          }
        kind[y * w + x] = !b ? 1 : !a ? 2 : 0;
      }
    const ref = new Map(),
      near = i => {
        if (ref.has(i)) return ref.get(i);
        const x = i % w,
          y = (i / w) | 0,
          s = [
            [0, 0, 0, 0],
            [0, 0, 0, 0],
          ];
        for (let v = -5; v < 6; v++)
          for (let u = -5; u < 6; u++) {
            const m = x + u,
              n = y + v;
            if (m < 0 || n < 0 || m >= w || n >= h) continue;
            const j = n * w + m,
              t = s[out[j]],
              q = kind[j] ? 3 : 1;
            t[0] += P[j * 3] * q;
            t[1] += P[j * 3 + 1] * q;
            t[2] += P[j * 3 + 2] * q;
            t[3] += q;
          }
        const r = s.map(t => (t[3] ? [t[0] / t[3], t[1] / t[3], t[2] / t[3]] : null));
        ref.set(i, r);
        return r;
      };
    for (let j = 0; j < R; j++)
      for (let i = 0; i < R; i++) {
        const q = j * R + i;
        if (!big.on[q]) continue;
        const fx = x0 + ((i + 0.5) * z) / R,
          fy = y0 + ((j + 0.5) * z) / R,
          x = Math.min(w - 1, Math.max(0, fx | 0)),
          y = Math.min(h - 1, Math.max(0, fy | 0)),
          l = y * w + x;
        if (kind[l]) {
          big.on[q] = kind[l] === 1 ? 1 : 0;
          continue;
        }
        const gx = Math.min(w - 1.001, Math.max(0, fx - 0.5)),
          gy = Math.min(h - 1.001, Math.max(0, fy - 0.5)),
          a = gx | 0,
          b = gy | 0,
          u = gx - a,
          v = gy - b,
          o = (m, n) => out[Math.min(h - 1, n) * w + Math.min(w - 1, m)],
          soft =
            (o(a, b) * (1 - u) + o(a + 1, b) * u) * (1 - v) +
            (o(a, b + 1) * (1 - u) + o(a + 1, b + 1) * u) * v;
        const [f, g] = near(l);
        let e = 0.5 - soft;
        if (f && g) {
          const df = Math.sqrt(d2(big.P, q * 3, f, 0)),
            dg = Math.sqrt(d2(big.P, q * 3, g, 0));
          e = e * 0.9 + ((dg - df) / (dg + df + 0.03)) * 0.55 + (dg > 0.1 ? 0.12 : 0);
        }
        big.on[q] = e > 0 ? 1 : 0;
      }
  }
  function make(img, N, opt) {
    opt ??= {};
    const { im, out } = stage(img, opt),
      { w, h } = im;
    let x0, y0, z;
    if (out) {
      let a = w,
        b = h,
        c = 0,
        d = 0;
      for (let i = 0; i < w * h; i++)
        if (!out[i]) {
          const x = i % w,
            y = (i / w) | 0;
          if (x < a) a = x;
          if (x > c) c = x;
          if (y < b) b = y;
          if (y > d) d = y;
        }
      z = Math.max(c - a, d - b) + 3;
      x0 = (a + c + 1 - z) / 2;
      y0 = (b + d + 1 - z) / 2;
    } else {
      z = Math.min(w, h);
      x0 = (w - z) / 2;
      y0 = (h - z) / 2;
    }
    const t = Math.max(4, Math.round(300 / N)),
      R = N * t,
      big = crop(img, im, x0, y0, z, R),
      { P, on } = big;
    if (out) refine(im, out, big, x0, y0, z, R);
    // Küçültme: karenin çevresinden ayrılan noktalar daha çok sayılır (DPID). Tırtık, delik, yazı ortalamada erimez.
    const n = N * N,
      S = new Float32Array(n * 3),
      cov = new Float32Array(n),
      C = new Float32Array(n * 3),
      solid = new Uint8Array(n);
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const c = j * N + i;
        let m = 0;
        for (let v = 0; v < t; v++)
          for (let u = 0; u < t; u++) {
            const q = (j * t + v) * R + i * t + u;
            if (!on[q]) continue;
            m++;
            for (let k = 0; k < 3; k++) S[c * 3 + k] += P[q * 3 + k];
          }
        cov[c] = m;
        if (m >= t * t * 0.4) solid[c] = 1;
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const c = j * N + i;
        if (!solid[c]) continue;
        const g = [0, 0, 0];
        let s = 0;
        for (let v = -1; v < 2; v++)
          for (let u = -1; u < 2; u++) {
            const a = i + u,
              b = j + v;
            if (a < 0 || b < 0 || a >= N || b >= N) continue;
            const e = b * N + a,
              f = (u ? 1 : 2) * (v ? 1 : 2);
            s += cov[e] * f;
            for (let k = 0; k < 3; k++) g[k] += S[e * 3 + k] * f;
          }
        for (let k = 0; k < 3; k++) g[k] /= s;
        let W = 0;
        for (let v = 0; v < t; v++)
          for (let u = 0; u < t; u++) {
            const q = (j * t + v) * R + i * t + u;
            if (!on[q]) continue;
            const f = 0.012 + Math.sqrt(d2(P, q * 3, g, 0));
            W += f;
            for (let k = 0; k < 3; k++) C[c * 3 + k] += P[q * 3 + k] * f;
          }
        for (let k = 0; k < 3; k++) C[c * 3 + k] /= W;
      }
    // Işık: parça kart zemininde okunsun ama kendi rengini kaybetmesin.
    const Ls = [];
    for (let i = 0; i < n; i++) if (solid[i]) Ls.push(C[i * 3]);
    if (Ls.length < 9) return null;
    Ls.sort((a, b) => a - b);
    const at = f => Ls[Math.min(Ls.length - 1, (Ls.length * f) | 0)],
      lo = at(0.03),
      hi = at(0.97),
      mid = at(0.5),
      gain = Math.max(1, Math.min(1.7, 0.66 / Math.max(0.05, hi - lo))),
      base = mid + (0.6 - mid) * (mid < 0.45 ? 0.45 : 0.15) + (opt.light ?? 0) * 0.1;
    const B = new Float32Array(n),
      r = Math.max(1, Math.round(N / 26));
    for (let i = 0; i < n; i++)
      if (solid[i]) {
        const x = i % N,
          y = (i / N) | 0;
        let a = 0,
          m = 0;
        for (let v = -r; v <= r; v++)
          for (let u = -r; u <= r; u++) {
            const q = x + u,
              e = y + v;
            if (q < 0 || e < 0 || q >= N || e >= N || !solid[e * N + q]) continue;
            a += C[(e * N + q) * 3];
            m++;
          }
        B[i] = a / m;
      }
    for (let i = 0; i < n; i++)
      if (solid[i]) {
        const c = i * 3,
          ch = Math.hypot(C[c + 1], C[c + 2]),
          g = 1 + (gain - 1) * Math.max(0.25, 1 - ch * 5),
          f = ch < 0.012 ? 1 : 1.18,
          edge = Math.max(-0.13, Math.min(0.13, (C[c] - B[i]) * 0.75));
        C[c] = Math.max(0.13, Math.min(0.985, base + (C[c] - mid) * g + edge));
        C[c + 1] *= f;
        C[c + 2] *= f;
      }
    // Palet
    const bin = new Map();
    for (let i = 0; i < n; i++)
      if (solid[i]) {
        const c = i * 3,
          k = [Math.round(C[c] * 30), Math.round(C[c + 1] * 45), Math.round(C[c + 2] * 45)].join(),
          b = bin.get(k);
        if (b) {
          b[0] += C[c];
          b[1] += C[c + 1];
          b[2] += C[c + 2];
          b[3]++;
        } else bin.set(k, [C[c], C[c + 1], C[c + 2], 1]);
      }
    const bs = [...bin.values()],
      pts = new Float32Array(bs.length * 4);
    bs.forEach((b, i) => pts.set([b[0] / b[3], b[1] / b[3], b[2] / b[3], Math.sqrt(b[3])], i * 4));
    let pal = cluster(pts, opt.k ?? (N > 30 ? 24 : 16), 12).sort((a, b) => b.w - a.w);
    pal = pal.filter((p, i) => !pal.slice(0, i).some(q => d2(p.c, 0, q.c, 0) < 0.0008)).map(p => p.c);
    const K = pal.length,
      D = pal.map(a => pal.map(b => Math.sqrt(d2(a, 0, b, 0))));
    const A = new Int16Array(n).fill(-1);
    for (let i = 0; i < n; i++)
      if (solid[i]) {
        let b = 0,
          v = 9;
        for (let k = 0; k < K; k++) {
          const d = d2(C, i * 3, pal[k], 0);
          if (d < v) {
            v = d;
            b = k;
          }
        }
        A[i] = b;
      }
    // Yalnız kalan ve komşusuna çok yakın renkler gürültüdür; belirgin farklı olanlar ayrıntıdır, kalır.
    for (let q = 0; q < 2; q++)
      for (let i = 0; i < n; i++)
        if (solid[i]) {
          const x = i % N,
            near = [x ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N].filter(
              j => j >= 0 && j < n && solid[j],
            );
          if (!near.length) {
            solid[i] = 0;
            continue;
          }
          if (near.some(j => A[j] === A[i])) continue;
          const j = near.reduce((a, b) => (D[A[i]][A[b]] < D[A[i]][A[a]] ? b : a));
          if (D[A[i]][A[j]] < 0.075) A[i] = A[j];
        }
    const o = cv(N, N),
      c = o.getContext('2d'),
      F = c.createImageData(N, N),
      col = pal.map(p => {
        let q = p;
        for (let i = 0; i < 12; i++) {
          const v = raw(q);
          if (v.every(x => x > -0.004 && x < 1.004)) break;
          q = [q[0], q[1] * 0.93, q[2] * 0.93];
        }
        return rgb(q);
      });
    for (let i = 0; i < n; i++) if (solid[i]) F.data.set([...col[A[i]], 255], i * 4);
    c.putImageData(F, 0, 0);
    return o;
  }
  // Fotoğrafın üstüne silinen yerleri karartarak çizer.
  function show(img, e, opt) {
    const {
        im: { w, h },
        out,
      } = stage(img, opt ?? {}),
      f = Math.max(1, Math.min(3, Math.floor((img.naturalWidth || img.width) / w))),
      W = w * f,
      H = h * f;
    e.width = W;
    e.height = H;
    const c = e.getContext('2d');
    c.drawImage(img, 0, 0, W, H);
    if (!out) return;
    const d = c.getImageData(0, 0, W, H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (out[((y / f) | 0) * w + ((x / f) | 0)]) {
          const i = (y * W + x) * 4,
            v = (((x / f) >> 2) + ((y / f) >> 2)) & 1 ? 38 : 28;
          d.data[i] = v;
          d.data[i + 1] = v - 2;
          d.data[i + 2] = v + 24;
        }
    c.putImageData(d, 0, 0);
  }
  return { make, show };
})();
