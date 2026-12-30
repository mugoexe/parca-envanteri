// Piksel koleksiyon: yuvalı çanta ve seçilen parçanın kartı. Fotoğraflar da burada piksele çevrilir.
window.Canta = (() => {
  const { R, cv, text, width, big, wrap, rnd } = Mezar.px,
    still = matchMedia('(prefers-reduced-motion:reduce)');
  const TIER = [
    ['#8d95a8', '#c4cad8', '#434960'],
    ['#3fa66b', '#8fe0a5', '#1b5438'],
    ['#3f86e8', '#9cc9ff', '#1d3a80'],
    ['#9350dc', '#d3a4ff', '#47217e'],
    ['#f0a524', '#ffe48a', '#7f460d'],
  ];
  const disc = (c, x, y, r, f) => {
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) R(c, x + i, y + j, 1, 1, f);
  };
  const ring = (c, x, y, r, f) => {
    for (let a = 0; a < 64; a++)
      R(
        c,
        Math.round(x + Math.cos((a / 32) * Math.PI) * r),
        Math.round(y + Math.sin((a / 32) * Math.PI) * r),
        1,
        1,
        f,
      );
  };
  const ln = (c, x0, y0, x1, y1, f, w = 1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++)
      R(c, Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), w, w, f);
  };
  const S = '#c3cbd9',
    W = '#eef6ff',
    D = '#8d97ab',
    K = '#1c2036',
    N = '#2c3354',
    Y = '#ffd84d',
    O = '#e0a526';

  /* Çizimler, 24x24 */
  const LEDS = [
    [/yesil/, '#35c26f', '#1f8a4c', '#8bf0b0'],
    [/mavi/, '#3f86ff', '#2459c4', '#a9ccff'],
    [/sari/, '#ffcf3a', '#d19a14', '#fff1b0'],
    [/beyaz/, '#e9eef7', '#b3bccd', '#ffffff'],
    [/mor|uv/, '#a45cff', '#7030c4', '#dcbcff'],
    [/turuncu/, '#ff8a3c', '#cc5c17', '#ffd0a8'],
    [/(?:)/, '#e8324a', '#b51f3d', '#ffb0b8'],
  ];
  const DRAW = {
    led(c, name) {
      const [, a, b, h] = LEDS.find(x => x[0].test(name));
      R(c, 9, 16, 1, 8, S);
      R(c, 14, 16, 1, 6, S);
      disc(c, 12, 8, 7, a);
      R(c, 5, 8, 15, 7, a);
      R(c, 16, 5, 3, 10, b);
      R(c, 4, 14, 17, 2, a);
      R(c, 4, 14, 17, 1, h);
      R(c, 4, 16, 17, 1, b);
      R(c, 8, 3, 2, 5, h);
      R(c, 10, 3, 1, 2, h);
    },
    esp(c) {
      R(c, 4, 1, 16, 21, N);
      R(c, 4, 1, 16, 1, '#454f7d');
      for (let i = 3; i < 21; i += 2) {
        R(c, 4, i, 1, 1, Y);
        R(c, 19, i, 1, 1, Y);
      }
      R(c, 6, 4, 12, 9, S);
      R(c, 6, 4, 12, 1, W);
      R(c, 6, 12, 12, 1, D);
      R(c, 7, 2, 10, 1, O);
      R(c, 9, 15, 6, 3, '#12142a');
      R(c, 7, 19, 2, 2, W);
      R(c, 15, 19, 2, 2, W);
      R(c, 16, 16, 1, 1, '#ff4d5e');
      R(c, 10, 20, 4, 4, S);
      R(c, 11, 22, 2, 2, '#6c7690');
    },
    sonar(c) {
      R(c, 0, 4, 24, 13, '#2f6ee0');
      R(c, 0, 4, 24, 1, '#7fb0ff');
      R(c, 0, 16, 24, 1, '#1c4299');
      for (const x of [6, 17]) {
        disc(c, x, 10, 5, '#dfe5ef');
        disc(c, x, 10, 4, D);
        disc(c, x, 10, 3, '#2a2f45');
        for (let i = -2; i < 3; i++)
          for (let j = -2; j < 3; j++) if ((i + j) & 1) R(c, x + i, 10 + j, 1, 1, '#4d5570');
      }
      for (let i = 0; i < 4; i++) R(c, 8 + i * 2, 17, 1, 5, Y);
    },
    servo(c) {
      R(c, 4, 9, 16, 14, '#2f6ee0');
      R(c, 4, 9, 16, 1, '#7fb0ff');
      R(c, 18, 10, 2, 13, '#1c4299');
      R(c, 1, 12, 22, 2, '#5c95ff');
      R(c, 2, 13, 1, 1, K);
      R(c, 21, 13, 1, 1, K);
      R(c, 8, 6, 7, 3, '#5c95ff');
      R(c, 10, 4, 3, 2, W);
      R(c, 3, 2, 17, 2, W);
      for (const i of [4, 7, 15, 18]) R(c, i, 3, 1, 1, D);
      R(c, 6, 19, 10, 3, W);
      R(c, 20, 20, 3, 1, '#ff8a3c');
      R(c, 20, 21, 4, 1, '#e8324a');
    },
    motor(c) {
      R(c, 5, 6, 15, 13, S);
      R(c, 5, 6, 15, 2, W);
      R(c, 5, 16, 15, 3, D);
      R(c, 3, 8, 2, 9, D);
      R(c, 20, 10, 4, 4, W);
      R(c, 20, 13, 4, 1, D);
      R(c, 8, 9, 9, 6, '#ff8a3c');
      R(c, 0, 9, 3, 1, '#e8324a');
      R(c, 0, 14, 3, 1, K);
    },
    pi(c) {
      R(c, 0, 4, 23, 17, '#1f9156');
      R(c, 0, 4, 23, 1, '#5fd38c');
      R(c, 0, 20, 23, 1, '#12593a');
      for (let i = 2; i < 16; i += 2) {
        R(c, i, 5, 1, 1, Y);
        R(c, i, 7, 1, 1, Y);
      }
      R(c, 5, 10, 6, 6, S);
      R(c, 6, 11, 4, 4, D);
      R(c, 13, 11, 4, 5, '#12142a');
      for (const y of [6, 11, 16]) {
        R(c, 18, y, 6, 4, '#dfe5ef');
        R(c, 22, y + 1, 2, 2, '#4d5570');
      }
      R(c, 3, 17, 3, 3, S);
      R(c, 9, 18, 4, 3, '#dfe5ef');
      R(c, 2, 10, 2, 2, '#ff4d7a');
    },
    uno(c) {
      R(c, 1, 3, 21, 18, '#17879a');
      R(c, 1, 3, 21, 1, '#54c3d3');
      R(c, 1, 20, 21, 1, '#0d5564');
      R(c, 0, 5, 6, 5, S);
      R(c, 0, 5, 6, 1, W);
      R(c, 0, 14, 5, 4, K);
      R(c, 8, 5, 12, 2, N);
      R(c, 10, 17, 10, 2, N);
      for (let i = 9; i < 20; i += 2) R(c, i, 5, 1, 1, Y);
      for (let i = 11; i < 20; i += 2) R(c, i, 18, 1, 1, Y);
      R(c, 10, 12, 10, 3, K);
      for (let i = 10; i < 20; i += 2) {
        R(c, i, 11, 1, 1, S);
        R(c, i, 15, 1, 1, S);
      }
      disc(c, 9, 9, 1, W);
      R(c, 14, 9, 2, 1, '#8fe0a5');
    },
    res(c) {
      R(c, 0, 12, 24, 1, S);
      R(c, 5, 9, 14, 7, '#e8c48f');
      R(c, 4, 8, 3, 9, '#e8c48f');
      R(c, 17, 8, 3, 9, '#e8c48f');
      R(c, 4, 8, 3, 1, '#fff0cf');
      R(c, 7, 9, 10, 1, '#fff0cf');
      R(c, 5, 15, 14, 1, '#b8905c');
      for (const [x, f] of [
        [7, '#e8324a'],
        [10, '#e8324a'],
        [13, '#7a4a2b'],
        [17, '#f0a524'],
      ])
        R(c, x, 9, 2, 7, f);
    },
    cap(c) {
      R(c, 9, 17, 1, 7, S);
      R(c, 14, 17, 1, 5, S);
      R(c, 6, 2, 12, 15, '#34408c');
      R(c, 6, 1, 12, 2, S);
      R(c, 7, 0, 10, 1, W);
      R(c, 7, 3, 2, 14, '#5868c4');
      R(c, 14, 3, 3, 14, W);
      for (const y of [5, 9, 13]) R(c, 15, y, 1, 2, '#34408c');
      R(c, 6, 16, 12, 1, '#222b63');
    },
    kablo(c) {
      const f = ['#e8324a', '#ff8a3c', Y, '#35b27a', '#3f86ff'];
      f.forEach((x, i) => {
        const a = 3 + i * 4;
        R(c, a, 0, 3, 5, K);
        ln(c, a + 1, 5, a + 1, 9, x, 2);
        ln(c, a + 1, 9, 19 - i * 4, 14, x, 2);
        ln(c, 19 - i * 4, 14, 19 - i * 4, 18, x, 2);
      });
      f.forEach((x, i) => R(c, 3 + i * 4, 18, 3, 4, K));
      f.forEach((x, i) => R(c, 4 + i * 4, 22, 1, 2, S));
    },
    bread(c) {
      R(c, 0, 4, 24, 16, '#eceff5');
      R(c, 0, 19, 24, 1, '#b7bfce');
      R(c, 1, 5, 22, 1, '#e8324a');
      R(c, 1, 18, 22, 1, '#3f86ff');
      R(c, 0, 11, 24, 2, '#cdd4e0');
      for (let i = 2; i < 22; i += 2) for (const y of [7, 9, 14, 16]) R(c, i, y, 1, 1, '#5d6680');
    },
    pil(c) {
      R(c, 9, 1, 6, 3, '#dfe5ef');
      R(c, 5, 4, 14, 6, '#f0a524');
      R(c, 5, 10, 14, 13, '#2a2f45');
      R(c, 6, 4, 2, 19, '#ffffff');
      R(c, 6, 10, 2, 13, '#4d5570');
      R(c, 11, 13, 2, 6, W);
      R(c, 9, 15, 6, 2, W);
    },
    lcd(c) {
      R(c, 0, 4, 24, 16, '#1f9156');
      R(c, 0, 4, 24, 1, '#5fd38c');
      R(c, 2, 7, 20, 10, '#12142a');
      R(c, 3, 8, 18, 8, '#8fdc5a');
      for (let i = 4; i < 20; i += 2) {
        R(c, i, 10, 1, 2, '#2c5a1e');
        if (i < 14) R(c, i, 13, 1, 2, '#2c5a1e');
      }
    },
    dht(c) {
      for (const x of [7, 10, 13, 16]) R(c, x, 17, 1, 6, S);
      R(c, 5, 1, 14, 17, '#49a7e8');
      R(c, 5, 1, 14, 1, '#a7dbff');
      R(c, 17, 2, 2, 16, '#2b78b8');
      for (let y = 4; y < 16; y += 3) for (let x = 7; x < 17; x += 3) R(c, x, y, 2, 1, '#1d4f80');
    },
    cip(c) {
      for (let y = 3; y < 22; y += 3) {
        R(c, 2, y, 3, 1, S);
        R(c, 19, y, 3, 1, S);
      }
      R(c, 5, 1, 14, 22, '#2a2f45');
      R(c, 5, 1, 14, 1, '#4d5570');
      R(c, 10, 1, 4, 2, '#12142a');
      R(c, 8, 9, 8, 1, D);
      R(c, 8, 11, 6, 1, D);
      R(c, 7, 19, 2, 2, W);
    },
    // Elektronik olmayanlar
    sandalye(c) {
      const a = '#b5713a',
        b = '#8a5128',
        h = '#dd9a5c';
      R(c, 5, 0, 2, 13, a);
      R(c, 16, 0, 2, 13, b);
      R(c, 7, 1, 9, 3, h);
      R(c, 7, 6, 9, 2, a);
      R(c, 3, 12, 18, 3, h);
      R(c, 3, 14, 18, 1, b);
      R(c, 4, 15, 2, 9, a);
      R(c, 18, 15, 2, 9, b);
      R(c, 8, 15, 1, 6, b);
      R(c, 15, 15, 1, 6, b);
    },
    masa(c) {
      R(c, 0, 6, 24, 4, '#dd9a5c');
      R(c, 0, 9, 24, 1, '#8a5128');
      R(c, 2, 10, 3, 13, '#b5713a');
      R(c, 19, 10, 3, 13, '#8a5128');
      R(c, 8, 10, 8, 4, '#b5713a');
      R(c, 11, 11, 2, 1, Y);
    },
    lamba(c) {
      R(c, 5, 21, 13, 2, '#3b4370');
      R(c, 11, 11, 2, 10, D);
      for (let y = 0; y < 9; y++)
        R(c, 8 - (y >> 1), 2 + y, 8 + (y >> 1) * 2, 1, y < 2 ? '#ffe48a' : '#f0a524');
      R(c, 9, 11, 6, 2, '#fff6cf');
    },
    tornavida(c) {
      ln(c, 13, 13, 4, 22, S, 2);
      R(c, 2, 21, 3, 2, D);
      ln(c, 14, 8, 19, 3, '#e8324a', 4);
      ln(c, 15, 7, 19, 3, '#ff7f8b', 1);
      ln(c, 17, 11, 22, 6, '#a61d36', 1);
      R(c, 12, 10, 4, 4, Y);
    },
    cekic(c) {
      ln(c, 11, 8, 4, 21, '#b5713a', 3);
      ln(c, 11, 8, 4, 21, '#dd9a5c', 1);
      R(c, 7, 2, 12, 6, D);
      R(c, 7, 2, 12, 2, S);
      R(c, 19, 1, 3, 8, '#5d6680');
      R(c, 4, 4, 3, 2, D);
    },
    makas(c) {
      ln(c, 5, 1, 14, 15, S, 2);
      ln(c, 18, 1, 9, 15, D, 2);
      R(c, 11, 10, 2, 2, K);
      for (const x of [6, 17]) {
        disc(c, x, 19, 4, '#e8324a');
        disc(c, x, 19, 2, '#00000000');
        c.clearRect(x - 1, 18, 3, 3);
      }
    },
    kulaklik(c) {
      for (let i = 0; i < 2; i++)
        for (let a = 0; a <= 40; a++)
          R(
            c,
            Math.round(11.5 + Math.cos(Math.PI + (a / 40) * Math.PI) * (10 - i)),
            Math.round(12 + Math.sin(Math.PI + (a / 40) * Math.PI) * (10 - i)),
            1,
            1,
            i ? '#4d5570' : '#2a2f45',
          );
      R(c, 0, 12, 6, 9, '#2a2f45');
      R(c, 18, 12, 6, 9, '#2a2f45');
      R(c, 5, 13, 2, 7, '#ff5f77');
      R(c, 17, 13, 2, 7, '#ff5f77');
      R(c, 1, 13, 1, 6, D);
    },
    havya(c) {
      ln(c, 11, 12, 3, 20, S, 2);
      R(c, 2, 21, 2, 2, '#ff8a3c');
      ln(c, 12, 9, 18, 3, '#2f6ee0', 4);
      ln(c, 12, 9, 18, 3, '#7fb0ff', 1);
      R(c, 10, 10, 4, 4, Y);
      ln(c, 21, 3, 23, 0, K);
    },
    bisiklet(c) {
      for (const x of [5, 18]) {
        ring(c, x, 16, 5, K);
        ring(c, x, 16, 4, '#5d6680');
        R(c, x, 16, 1, 1, W);
      }
      const f = '#e8324a';
      ln(c, 5, 16, 9, 8, f);
      ln(c, 9, 8, 16, 8, f);
      ln(c, 16, 8, 11, 16, f);
      ln(c, 5, 16, 11, 16, f);
      ln(c, 9, 7, 11, 16, f);
      ln(c, 16, 5, 18, 16, f);
      R(c, 7, 5, 5, 2, K);
      R(c, 15, 4, 5, 1, K);
    },
    kitap(c) {
      R(c, 4, 1, 16, 21, '#7e3fc4');
      R(c, 4, 1, 3, 21, '#542688');
      R(c, 7, 19, 13, 3, '#fff3d0');
      R(c, 7, 20, 13, 1, '#d8c4a0');
      R(c, 9, 5, 8, 6, Y);
      R(c, 10, 7, 6, 1, '#7e3fc4');
      R(c, 10, 9, 4, 1, '#7e3fc4');
    },
    fare(c) {
      disc(c, 12, 11, 6, W);
      R(c, 6, 10, 13, 8, W);
      disc(c, 12, 17, 6, W);
      R(c, 12, 5, 1, 7, D);
      R(c, 6, 12, 13, 1, D);
      R(c, 11, 7, 3, 3, '#ff5f77');
      R(c, 17, 12, 2, 8, S);
      ln(c, 12, 4, 15, 0, K);
    },
    klavye(c) {
      R(c, 0, 6, 24, 13, '#4d5570');
      R(c, 0, 6, 24, 1, D);
      R(c, 0, 18, 24, 1, K);
      for (const y of [8, 11])
        for (let i = 1; i < 23; i += 3)
          R(c, i + (y > 8 ? 0 : 0), y, 2, 2, y === 8 && i === 1 ? '#ff5f77' : W);
      R(c, 1, 14, 3, 2, W);
      R(c, 5, 14, 12, 2, W);
      R(c, 18, 14, 5, 2, W);
    },
    tv(c) {
      R(c, 0, 2, 24, 16, K);
      R(c, 2, 4, 20, 12, '#3f86e8');
      R(c, 2, 4, 20, 4, '#74b4ff');
      ln(c, 4, 13, 9, 8, W);
      ln(c, 6, 13, 11, 8, W);
      R(c, 10, 18, 4, 3, '#4d5570');
      R(c, 6, 21, 12, 2, '#4d5570');
    },
    telefon(c) {
      R(c, 6, 0, 13, 24, K);
      R(c, 7, 2, 11, 19, '#8fdcff');
      R(c, 7, 2, 11, 8, '#b9ecff');
      R(c, 9, 12, 3, 3, '#ff5f77');
      R(c, 13, 12, 3, 3, Y);
      R(c, 9, 16, 3, 3, '#35b27a');
      R(c, 13, 16, 3, 3, '#7e3fc4');
      R(c, 11, 22, 3, 1, D);
    },
    bardak(c) {
      R(c, 3, 6, 14, 16, W);
      R(c, 14, 7, 3, 15, S);
      R(c, 3, 21, 14, 1, D);
      R(c, 17, 9, 4, 2, S);
      R(c, 20, 10, 2, 6, S);
      R(c, 17, 16, 4, 2, S);
      R(c, 4, 6, 12, 2, '#7a4a2b');
      R(c, 6, 12, 5, 4, '#ff5f77');
      R(c, 7, 1, 1, 3, S);
      R(c, 11, 0, 1, 4, S);
    },
    metre(c) {
      R(c, 4, 0, 16, 24, Y);
      R(c, 18, 1, 2, 23, '#d19a14');
      R(c, 6, 2, 11, 6, '#b9d8a4');
      R(c, 8, 4, 2, 3, K);
      R(c, 12, 4, 2, 3, K);
      disc(c, 11, 14, 4, '#2a2f45');
      ln(c, 11, 14, 13, 11, W);
      R(c, 7, 20, 2, 2, K);
      R(c, 13, 20, 2, 2, '#e8324a');
    },
    pense(c) {
      ln(c, 9, 10, 4, 22, '#e8324a', 3);
      ln(c, 13, 10, 18, 22, '#a61d36', 3);
      R(c, 8, 1, 3, 8, S);
      R(c, 13, 1, 3, 8, D);
      R(c, 7, 8, 10, 4, '#5d6680');
      R(c, 11, 9, 2, 2, W);
    },
    sandik(c, name, ch) {
      R(c, 1, 5, 22, 17, '#a86c3d');
      R(c, 1, 5, 22, 1, '#dba069');
      R(c, 1, 10, 22, 1, '#5a3620');
      R(c, 1, 21, 22, 1, '#5a3620');
      for (const x of [3, 19]) {
        R(c, x, 5, 2, 17, '#e0a526');
        R(c, x, 5, 1, 17, '#ffe48a');
      }
      R(c, 3, 2, 18, 3, '#c98f56');
      R(c, 8, 8, 8, 11, '#fff3d0');
      R(c, 8, 18, 8, 1, '#d8c4a0');
      text(c, ch, Math.round(12 - width(ch) / 2), 11, '#5a3620');
    },
  };
  const TYPE = ['sonar', 'res', 'cap', 'led', 'servo', 'kablo', 'bread', 'pil', 'lcd', 'dht', 'uno', 'cip'];
  const SPECIAL = [
    [/raspberry/, 'pi'],
    [/\besp|nodemcu/, 'esp'],
    [/dc motor|sari motor|vibrasyon/, 'motor'],
    [/surucu|driver/, 'cip'],
  ];
  // [ad kalıbı, çizim, kaba tahmin TL]. Sıra önemli: masa lambası, masadan önce gelir.
  const HOUSE = [
    [/sandalye|koltuk|tabure/, 'sandalye', 1500],
    [/\blamba/, 'lamba', 500],
    [/\bmasa/, 'masa', 2500],
    [/tornavida/, 'tornavida', 100],
    [/cekic/, 'cekic', 250],
    [/makas/, 'makas', 80],
    [/kulaklik/, 'kulaklik', 700],
    [/\bhavya/, 'havya', 500],
    [/bisiklet/, 'bisiklet', 8000],
    [/kitap(?!lik)|defter/, 'kitap', 200],
    [/\bmouse\b|\bfare\b/, 'fare', 400],
    [/klavye/, 'klavye', 700],
    [/televizyon|\btv\b|monitor/, 'tv', 8000],
    [/telefon|tablet/, 'telefon', 8000],
    [/bardak|kupa\b/, 'bardak', 100],
    [/multimetre|avometre|olcu aleti/, 'metre', 500],
    [/\bpense|kargaburun|yan ?keski/, 'pense', 200],
  ];
  const ELEC =
    /surucu|driver|modul|\brole\b|relay|buton|button|potansiyometre|\bpot\b|buzzer|transistor|mosfet|diyot|diode|regulator|kristal|hoparlor|mikrofon|rfid|\bgps\b|bluetooth|anahtar|switch|trafo|lehim|soket|konnektor|header|klemens|fotodirenc|joystick|elektron/;
  // "Telefon kılıfı" telefon değildir: bu sözcükler geçiyorsa eşyanın resmi ve fiyatı verilmez.
  const EXTRA = Kutup.EXTRA;
  const house = name => (EXTRA.test(name) ? undefined : HOUSE.find(x => x[0].test(name)));

  /* Resim deposu */
  const memo = new Map(),
    photos = new Map();
  let onReady = () => {};
  function outline(a, dark) {
    const w = a.width,
      h = a.height,
      d = a.getContext('2d').getImageData(0, 0, w, h).data,
      on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 40,
      o = cv(w + 2, h + 2),
      x = o.getContext('2d');
    for (let j = -1; j <= h; j++)
      for (let i = -1; i <= w; i++)
        if (on(i, j) ? dark : on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))
          R(x, i + 1, j + 1, 1, 1, dark || '#12142a');
    if (!dark) x.drawImage(a, 1, 1);
    return o;
  }
  function drawn(id, name = '', ch = '', dark = '') {
    const k = [id, id === 'led' ? LEDS.findIndex(x => x[0].test(name)) : '', ch, dark].join('|');
    if (!memo.has(k)) {
      const a = cv(24, 24);
      DRAW[id](a.getContext('2d'), name, ch);
      memo.set(k, outline(a, dark));
    }
    return memo.get(k);
  }
  // Kütüphane çizimi. "@led" gibi olanlar yukarıdaki çizimi, ötekiler kutuphane.js içindekini kullanır.
  function lib(e, name = '') {
    const [f, arg] = e.art.split(':');
    if (f[0] === '@') return drawn(f.slice(1), name);
    const k = 'L|' + e.art;
    if (!memo.has(k)) {
      const a = cv(24, 24);
      Kutup.F[f](a.getContext('2d'), arg);
      memo.set(k, outline(a));
    }
    return memo.get(k);
  }
  // Bulunmayan parçalar çantada eski bir kroki gibi, tek renk kahverengi durur: ne olduğu seçilir ama sende olmadığı bellidir.
  function sketch(e) {
    const k = 'K|' + e.art;
    if (memo.has(k)) return memo.get(k);
    const s = lib(e),
      a = cv(s.width, s.height),
      x = a.getContext('2d');
    x.drawImage(s, 0, 0);
    const m = x.getImageData(0, 0, a.width, a.height),
      d = m.data;
    for (let i = 0; i < d.length; i += 4)
      if (d[i + 3]) {
        const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
        d[i] = 36 + l * 138;
        d[i + 1] = 24 + l * 104;
        d[i + 2] = 17 + l * 78;
      }
    x.putImageData(m, 0, 0);
    memo.set(k, a);
    return a;
  }
  /* Fotoğraflar sırayla, her seferinde bir tane çevrilir ki ekran donmasın. Sonuç cihazda saklanır. */
  const queue = [];
  let busy = false;
  try {
    Object.keys(localStorage)
      .filter(x => x.startsWith('pk1|'))
      .forEach(x => localStorage.removeItem(x));
  } catch {}
  function work() {
    const j = queue.shift();
    if (!j) {
      busy = false;
      return;
    }
    busy = true;
    let a = null;
    try {
      a = Piksel.make(j.im, j.N, j.px);
      if (a) keep(j.k, a);
    } catch (e) {
      console.error(e);
    }
    memo.set(j.k, a && outline(a));
    onReady();
    setTimeout(work, 25);
  }
  function keep(k, a) {
    const v = a.toDataURL();
    try {
      localStorage.setItem('pk2|' + k, v);
    } catch {
      try {
        Object.keys(localStorage)
          .filter(x => x.startsWith('pk2|'))
          .forEach(x => localStorage.removeItem(x));
      } catch {}
    }
  }
  function photo(it, N) {
    const px = it.own ? it.px : null,
      k = [it.key ?? it.src, N, JSON.stringify(px ?? 0)].join('|');
    if (memo.has(k)) return memo.get(k);
    let old = null;
    try {
      old = localStorage.getItem('pk2|' + k);
    } catch {}
    const id = old ? 'k' + k : it.src;
    let im = photos.get(id);
    if (!im) {
      im = new Image();
      photos.set(id, im);
      im.onload = () => {
        im.ok = true;
        onReady();
      };
      im.onerror = () => {
        im.bad = true;
        if (old)
          try {
            localStorage.removeItem('pk2|' + k);
          } catch {}
        onReady();
      };
      im.src = old ?? it.src;
    }
    if (im.bad || !im.ok) return null;
    if (old) {
      const c = cv(N, N);
      c.getContext('2d').drawImage(im, 0, 0);
      const a = outline(c);
      memo.set(k, a);
      photos.delete(id);
      return a;
    }
    if (!queue.some(j => j.k === k)) {
      queue.push({ k, im, N, px });
      if (!busy) {
        busy = true;
        setTimeout(work);
      }
    }
    return null;
  }
  /* it: {name, norm, type, src, own}; büyük: kart için. Dönen resim, yoksa sandık. */
  function art(it, large) {
    // Tuvaller 3 kat büyük: çerçeveyle 78, 52 ve 26 olan resimler kartta tam 2, 3 ve 6 noktaya oturur, bozulmaz.
    const N = large ? ({ 1: 24, 2: 50 }[it.own && it.px?.big] ?? 76) : it.own && it.px?.big ? 24 : 37,
      h = house(it.norm),
      sp = SPECIAL.find(x => x[0].test(it.norm))?.[1];
    if (it.own) {
      const a = photo(it, N);
      if (a) return a;
    }
    if (it.lib) return lib(it.lib, it.norm);
    if (h) return drawn(h[1]);
    if (sp) return drawn(sp);
    if (it.src && !it.own && (it.type < 0 || /\bldr\b|step|28byj/.test(it.norm))) {
      const a = photo(it, N);
      if (a) return a;
    }
    return it.type >= 0
      ? drawn(TYPE[it.type], it.norm)
      : drawn('sandik', '', [...big(it.name.trim() || '?')][0]);
  }
  const put = (c, a, x, y, z, f) => {
    c.imageSmoothingEnabled = false;
    c.drawImage(a, 0, 0, a.width, a.height, Math.round(x + (z - f) / 2), Math.round(y + (z - f) / 2), f, f);
  };

  /* Yuva, 28x28 */
  const spark = (c, x, y) => {
    R(c, x - 1, y, 3, 1, '#fff');
    R(c, x, y - 1, 1, 3, '#fff');
  };
  function slot(e, it, k, on) {
    const c = e.getContext('2d');
    c.setTransform(Z, 0, 0, Z, 0, 0);
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, 28, 28);
    if (it.miss) {
      R(c, 0, 0, 28, 28, '#33221b');
      R(c, 1, 1, 26, 26, '#3b281f');
      c.drawImage(sketch(it.lib), 1, 1);
      return;
    }
    const [m, h, d] = TIER[it.t];
    R(c, 0, 0, 28, 28, m);
    R(c, 0, 0, 28, 1, h);
    R(c, 0, 0, 1, 28, h);
    R(c, 1, 1, 26, 26, d);
    R(c, 2, 2, 24, 24, '#1c1a2e');
    if (it.t > 1)
      for (let j = 2; j < 26; j++)
        for (let i = 2; i < 26; i++)
          if ((i + j) & 1 && Math.hypot(i - 14, j - 14) < 11 + (it.t > 2 ? Math.sin(k / 4) * 1.5 : 0))
            R(c, i, j, 1, 1, d);
    put(c, art(it), 1, 1 - (on && (k >> 2) & 1), 26, 26);
    const s = String(it.n),
      w = width(s);
    if (it.n !== 1) {
      R(c, 25 - w, 20, w + 2, 7, '#12101c');
      text(c, s, 26 - w, 21, it.n ? '#fff' : '#ff8f9c');
    }
    if (it.t > 3 && k % 14 < 5) spark(c, 5 + ((((k / 14) | 0) * 11) % 19), 5 + ((((k / 14) | 0) * 7) % 13));
  }

  /* Kart, 76x108 */
  const CW = 76,
    CH = 108,
    Z = 3;
  function back(c, bare) {
    R(c, 1, 0, CW - 2, CH, '#12142a');
    R(c, 0, 1, CW, CH - 2, '#12142a');
    R(c, 1, 1, CW - 2, CH - 2, '#5b6ac4');
    R(c, 4, 4, CW - 8, CH - 8, '#232d5c');
    for (let j = 0; j < CH - 8; j++)
      for (let i = 0; i < CW - 8; i++)
        if ((i + j) % 10 === 0 || (i - j + 200) % 10 === 0) R(c, 4 + i, 4 + j, 1, 1, '#3a4788');
    if (bare) return;
    R(c, 24, 40, 28, 28, '#12142a');
    R(c, 25, 41, 26, 26, '#f0a524');
    R(c, 27, 43, 22, 22, '#232d5c');
    c.save();
    c.translate(34, 47);
    c.scale(3, 3);
    text(c, '?', 0, 0, '#ffe48a');
    c.restore();
  }
  // Henüz sende olmayan parça: resmi ve adı görünür ki tanıyabilesin, kart ise solgun durur.
  function ghost(c, it) {
    back(c, true);
    R(c, 10, 14, 56, 56, '#12142a');
    R(c, 11, 15, 54, 54, '#3a4788');
    for (let j = 0; j < 54; j++)
      for (let i = 0; i < 54; i++)
        if ((i + j) & 1 && Math.hypot(i - 27, j - 27) < 26) R(c, 11 + i, 15 + j, 1, 1, '#4c5aa3');
    put(c, lib(it.lib), 12, 16, 52, 52);
    R(c, 5, 74, 66, 29, '#12142a');
    const { out } = wrap(it.name, 62, 2),
      y = out.length > 1 ? 79 : 84;
    out.forEach((s, i) => text(c, s, Math.round(38 - width(s) / 2), y + i * 10, '#dfe5ff'));
  }
  function front(c, it, k) {
    const [m, h, d] = TIER[it.t ?? 0];
    R(c, 1, 0, CW - 2, CH, '#12142a');
    R(c, 0, 1, CW, CH - 2, '#12142a');
    R(c, 1, 1, CW - 2, CH - 2, m);
    R(c, 1, 1, CW - 2, 1, h);
    R(c, 1, 1, 1, CH - 2, h);
    R(c, CW - 2, 2, 1, CH - 3, d);
    R(c, 2, CH - 2, CW - 3, 1, d);
    for (let i = 0; i <= it.t; i++) {
      R(c, 6 + i * 6, 5, 3, 3, h);
      R(c, 7 + i * 6, 4, 1, 5, h);
    }
    const q = '×' + it.n;
    text(c, q, 70 - width(q), 5, '#fff');
    R(c, 5, 12, 66, 57, '#12142a');
    for (let j = 0; j < 55; j++)
      for (let i = 0; i < 64; i++) {
        const a = (Math.atan2(j - 27, i - 32) * 16) / Math.PI + (it.t > 1 ? k / 7 : 0);
        R(c, 6 + i, 13 + j, 1, 1, ((a + 64) | 0) % 4 < 2 ? d : m);
      }
    const a = art(it, true);
    put(c, a, 12, 14 + Math.round(Math.sin(k / 5)), 52, 52);
    R(c, 5, 72, 66, 31, '#fff8e6');
    R(c, 5, 102, 66, 1, '#d8c4a0');
    const { out } = wrap(it.name, 64, 2),
      y = out.length > 1 ? 76 : 80;
    out.forEach((s, i) => text(c, s, Math.round(38 - width(s) / 2), y + i * 9, '#2b2030'));
    const pr = big(it.price.replace(/\s*₺/, ' TL'));
    text(c, pr, Math.round(38 - width(pr) / 2), 95, d);
    if (it.t > 2) {
      const s = ((k * 4) % 190) - 20;
      for (let j = 0; j < CH - 4; j++)
        for (let i = 0; i < 6; i++) {
          const u = s - (j >> 1) + i;
          if (u > 0 && u < CW - 4 && (i + j) & 1) R(c, 2 + u, 2 + j, 1, 1, '#fff');
        }
      if (k % 9 < 5) spark(c, 11 + ((((k / 9) | 0) * 23) % 54), 17 + ((((k / 9) | 0) * 17) % 45));
    }
  }
  const tmp = cv(CW * Z, CH * Z);
  function card(o, k) {
    // o.at: dönmenin başladığı an
    const c = o.e.getContext('2d'),
      t = still.matches ? 9 : k - o.at,
      x = tmp.getContext('2d');
    c.setTransform(Z, 0, 0, Z, 0, 0);
    x.setTransform(Z, 0, 0, Z, 0, 0);
    c.clearRect(0, 0, CW, CH);
    x.clearRect(0, 0, CW, CH);
    c.imageSmoothingEnabled = false;
    if (o.it.miss) {
      ghost(x, o.it);
      c.drawImage(tmp, 0, 0, CW, CH);
      return;
    }
    if (t < 2) back(x);
    else front(x, o.it, k);
    const w = Math.max(4, Math.round(CW * (t < 0 ? 1 : t < 4 ? [0.55, 0.12, 0.4, 0.8][t] : 1)));
    c.imageSmoothingEnabled = false;
    c.drawImage(tmp, (CW - w) >> 1, 0, w, CH);
    if (t >= 2 && t < 8 && o.burst)
      for (let i = 0; i < 16; i++) {
        const a = (i / 8) * Math.PI,
          r = 14 + t * 7;
        R(c, (38 + Math.cos(a) * r) | 0, (54 + Math.sin(a) * r) | 0, 2, 2, i & 1 ? '#fff' : TIER[o.it.t][1]);
      }
  }

  let slots = [],
    main = null,
    fresh = [],
    k = 0;
  const see = e => {
    if (!e.offsetParent && !e.closest('dialog[open]')) return false;
    const r = e.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };
  function frame(all) {
    if (document.hidden) return;
    if (!still.matches) k++;
    else if (!all) return;
    for (const s of slots) if ((all || s.it.t > 2 || s.on) && see(s.e)) slot(s.e, s.it, k, s.on);
    if (main && see(main.e)) card(main, k);
    fresh = fresh.filter(o => o.e.isConnected);
    for (const o of fresh) if (see(o.e)) card(o, k);
  }
  setInterval(frame, 110);
  onReady = () => frame(true);
  addEventListener('hashchange', () => setTimeout(() => frame(true)));
  addEventListener(
    'scroll',
    () => {
      clearTimeout(frame.t);
      frame.t = setTimeout(() => frame(true), 60);
    },
    { passive: true },
  );
  return {
    show(box, e, items, sel) {
      // box içindeki data-slot tuvalleri, e: kart tuvali
      slots = [...box.querySelectorAll('[data-slot]')].map(x => {
        x.width = x.height = 28 * Z;
        const it = items.find(i => i.id === x.dataset.slot);
        return { e: x, it, on: it.id === sel };
      });
      const it = items.find(i => i.id === sel);
      e.width = CW * Z;
      e.height = CH * Z;
      main = it ? { e, it, at: main?.it.id === sel || !main ? (main?.at ?? -9) : k } : null;
      frame(true);
    },
    reveal(box, items) {
      fresh = [...box.querySelectorAll('canvas')].map((e, i) => {
        e.width = CW * Z;
        e.height = CH * Z;
        return { e, it: items[i], at: k + 5 + i * 3, burst: true };
      });
      frame(true);
    },
    outline,
    house,
    elec: (name, type) => type >= 0 || ELEC.test(name),
  };
})();
