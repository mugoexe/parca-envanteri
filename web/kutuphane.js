// Parça kütüphanesi: çantada keşfedilecek parçalar. Resimler dosya değil, 24x24 çizim kodu; bu yüzden neredeyse hiç yer tutmaz.
window.Kutup = (() => {
  const { R, text, width } = Mezar.px;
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
  const box = (c, x, y, w, h, [m, hi, lo]) => {
    R(c, x, y, w, h, m);
    R(c, x, y + h - 1, w, 1, lo);
    R(c, x + w - 1, y, 1, h, lo);
    R(c, x, y, w, 1, hi);
  };
  const S = '#c3cbd9',
    W = '#eef6ff',
    D = '#8d97ab',
    K = '#1c2036',
    N = '#2c3354',
    Y = '#ffd84d',
    O = '#e0a526',
    RD = '#e8324a';
  const P = {
    b: ['#2f6ee0', '#7fb0ff', '#1c4299'],
    g: ['#1f9156', '#5fd38c', '#12593a'],
    r: ['#c9304a', '#ff7f8b', '#861a30'],
    k: ['#2a2f45', '#5d6680', '#14172a'],
    p: ['#7e3fc4', '#b98aec', '#542688'],
    t: ['#17879a', '#54c3d3', '#0d5564'],
    w: ['#dfe5ef', '#ffffff', '#a3adc0'],
    s: [S, W, D],
    o: [O, '#ffe08a', '#a8700f'],
    y: ['#f3c62f', '#fff0a0', '#b98a10'],
    h: ['#b5713a', '#dd9a5c', '#7a4722'],
  };
  const pins = (c, n, y = 18, h = 5, f = Y) => {
    const w = n * 3 - 2,
      x = 12 - (w >> 1);
    for (let i = 0; i < n; i++) R(c, x + i * 3, y, 1, h, f);
  };
  const legs = (c, xs, y) => xs.forEach((x, i) => R(c, x, y, 1, 24 - y - (i & 1), S));
  const mod = (c, p, n = 3, y = 3) => {
    pins(c, n);
    box(c, 2, y, 20, 19 - y, P[p]);
    R(c, 3, y + 1, 1, 1, W);
    R(c, 20, y + 1, 1, 1, W);
  };
  const say = (c, s, y, f, x = 12) => text(c, s, Math.round(x - width(s) / 2), y, f);
  const smd = (c, x, y, w = 6, h = 6) => {
    for (let i = 0; i < h; i += 2) {
      R(c, x - 1, y + i, 1, 1, S);
      R(c, x + w, y + i, 1, 1, S);
    }
    R(c, x, y, w, h, '#12142a');
    R(c, x + 1, y + 1, 1, 1, D);
  };
  const F = {
    dip(c, s) {
      for (let x = 3; x < 22; x += 3) {
        R(c, x, 4, 1, 4, S);
        R(c, x, 17, 1, 4, S);
      }
      box(c, 1, 7, 22, 11, P.k);
      R(c, 1, 11, 2, 3, '#12142a');
      say(c, s, 10, W, 13);
    },
    buyukdip(c, s) {
      for (let x = 2; x < 23; x += 2) {
        R(c, x, 3, 1, 4, S);
        R(c, x, 18, 1, 4, S);
      }
      box(c, 0, 6, 24, 13, P.k);
      R(c, 0, 11, 2, 3, '#12142a');
      say(c, s, 10, W, 13);
    },
    to92(c, s) {
      legs(c, [8, 12, 16], 14);
      disc(c, 12, 8, 7, '#2a2f45');
      R(c, 5, 8, 15, 7, '#2a2f45');
      R(c, 5, 5, 15, 1, '#5d6680');
      R(c, 5, 14, 15, 1, '#14172a');
      R(c, 5, 5, 1, 9, '#5d6680');
      say(c, s, 8, W, 13);
    },
    to220(c, s) {
      legs(c, [7, 12, 17], 17);
      box(c, 4, 0, 16, 8, P.s);
      disc(c, 12, 4, 1, '#12142a');
      box(c, 4, 7, 16, 11, P.k);
      say(c, s, 10, W, 12);
    },
    diyot(c, a) {
      const [m, h, l, b] = {
        n: ['#2a2f45', '#5d6680', '#14172a', S],
        z: ['#e07b39', '#ffc08a', '#9c4a18', K],
        s: ['#2f6ee0', '#7fb0ff', '#1c4299', W],
      }[a];
      R(c, 0, 12, 24, 1, S);
      box(c, 5, 8, 14, 9, [m, h, l]);
      R(c, 15, 8, 2, 9, b);
    },
    kopru(c) {
      legs(c, [4, 9, 14, 19], 16);
      box(c, 2, 5, 20, 12, P.k);
      say(c, '+ ~ ~ -', 9, W);
    },
    seramik(c) {
      legs(c, [8, 16], 13);
      disc(c, 12, 8, 7, '#e58a2e');
      disc(c, 11, 7, 5, '#f7a94e');
      say(c, '104', 6, '#5a2a0c');
    },
    mercimek(c) {
      legs(c, [8, 16], 13);
      disc(c, 12, 8, 7, '#2f8f6b');
      disc(c, 11, 7, 5, '#4fc495');
      say(c, '10K', 6, '#0d3f2c');
    },
    bobin(c) {
      legs(c, [6, 18], 15);
      disc(c, 12, 10, 9, '#c96a2b');
      for (let a = 0; a < 14; a++) {
        const x = Math.cos((a / 7) * Math.PI),
          y = Math.sin((a / 7) * Math.PI);
        ln(
          c,
          Math.round(12 + x * 4),
          Math.round(10 + y * 4),
          Math.round(12 + x * 9),
          Math.round(10 + y * 9),
          a & 1 ? '#f0a35e' : '#8f4315',
        );
      }
      disc(c, 12, 10, 3, '#12142a');
    },
    kristal(c) {
      legs(c, [7, 16], 14);
      box(c, 3, 3, 18, 12, P.s);
      R(c, 4, 4, 1, 10, W);
      R(c, 3, 13, 18, 2, D);
      say(c, '16.0', 6, K);
    },
    sigorta(c) {
      R(c, 3, 9, 18, 7, '#cdeaf7');
      R(c, 3, 9, 18, 1, W);
      ln(c, 6, 12, 18, 12, D);
      R(c, 11, 11, 3, 3, O);
      box(c, 0, 8, 6, 9, P.s);
      box(c, 18, 8, 6, 9, P.s);
    },
    trimpot(c) {
      legs(c, [7, 12, 17], 18);
      box(c, 3, 3, 18, 16, P.b);
      disc(c, 12, 11, 5, W);
      disc(c, 12, 11, 4, S);
      R(c, 8, 10, 9, 2, K);
    },
    pot(c) {
      legs(c, [6, 12, 18], 17);
      box(c, 3, 8, 18, 10, P.s);
      disc(c, 12, 9, 7, '#2a2f45');
      disc(c, 12, 8, 6, '#3b4370');
      R(c, 12, 2, 1, 6, W);
    },
    buton(c, f = RD) {
      for (const x of [3, 19]) {
        R(c, x, 2, 2, 20, S);
      }
      box(c, 2, 4, 20, 16, P.k);
      R(c, 3, 5, 18, 2, S);
      disc(c, 12, 12, 5, f);
      disc(c, 11, 11, 3, '#ff8b98');
    },
    anahtar(c) {
      legs(c, [6, 12, 18], 17);
      box(c, 2, 9, 20, 9, P.s);
      R(c, 6, 11, 12, 4, K);
      box(c, 7, 3, 6, 10, P.k);
    },
    egim(c) {
      ln(c, 9, 18, 7, 23, S);
      ln(c, 14, 18, 16, 23, S);
      box(c, 7, 3, 10, 14, P.o);
      R(c, 8, 4, 2, 12, '#fff0b8');
      R(c, 6, 16, 12, 3, K);
    },
    ldr(c) {
      legs(c, [8, 16], 14);
      disc(c, 12, 8, 7, '#e8c48f');
      disc(c, 12, 8, 6, '#f7dfb6');
      for (let y = 4; y < 14; y += 2) R(c, 8, y, 9, 1, '#c0482e');
      for (let y = 4; y < 12; y += 4) {
        R(c, 16, y, 1, 3, '#c0482e');
        R(c, 8, y + 2, 1, 3, '#c0482e');
      }
    },
    buzzer(c) {
      legs(c, [8, 16], 19);
      disc(c, 12, 11, 9, '#2a2f45');
      ring(c, 12, 11, 8, '#5d6680');
      disc(c, 12, 11, 2, '#07080f');
      say(c, '+', 3, W, 18);
    },
    hoparlor(c) {
      disc(c, 12, 12, 10, S);
      ring(c, 12, 12, 10, D);
      disc(c, 12, 12, 8, '#2a2f45');
      disc(c, 12, 12, 5, '#454f7d');
      disc(c, 12, 12, 2, S);
    },
    irled(c, a) {
      const [m, h, l] = a === 'k' ? P.k : ['#a9c8f0', '#eaf4ff', '#6d8fc0'];
      legs(c, [9, 14], 16);
      disc(c, 12, 8, 6, m);
      R(c, 6, 8, 13, 7, m);
      R(c, 16, 6, 2, 9, l);
      R(c, 8, 4, 2, 5, h);
      R(c, 5, 14, 15, 2, h);
    },
    irrx(c) {
      legs(c, [7, 12, 17], 17);
      box(c, 4, 3, 16, 14, P.k);
      disc(c, 12, 10, 5, '#454f7d');
      disc(c, 11, 9, 2, D);
    },
    rgb(c) {
      for (const x of [6, 10, 14, 18]) R(c, x, 16, 1, 7, S);
      disc(c, 12, 8, 7, W);
      R(c, 5, 8, 15, 8, W);
      R(c, 7, 6, 4, 8, '#ff5f77');
      R(c, 11, 6, 3, 8, '#5fd38c');
      R(c, 14, 6, 4, 8, '#5c95ff');
      R(c, 4, 14, 17, 2, S);
    },
    serit(c) {
      for (const y of [3, 10, 17]) {
        R(c, 0, y, 24, 6, y === 10 ? '#dfe5ef' : W);
        [RD, '#35b27a', '#3f86ff'].forEach((f, i) => {
          R(c, 2 + i * 8, y + 1, 4, 4, '#fff');
          R(c, 3 + i * 8, y + 2, 2, 2, f);
        });
      }
    },
    halka(c) {
      disc(c, 12, 12, 11, K);
      disc(c, 12, 12, 6, '#00000000');
      c.clearRect(7, 7, 11, 11);
      [RD, O, Y, '#35b27a', '#54c3d3', '#3f86ff', '#7e3fc4', '#ff5fb0'].forEach((f, i) => {
        const a = (i / 4) * Math.PI;
        R(c, Math.round(11 + Math.cos(a) * 9), Math.round(11 + Math.sin(a) * 9), 3, 3, f);
      });
    },
    seg(c, n) {
      n = +n;
      pins(c, 6, 2, 21, S);
      box(c, 1, 4, 22, 16, P.k);
      const d = (x, w) => {
        R(c, x + 1, 6, w - 2, 1, RD);
        R(c, x, 7, 1, 4, RD);
        R(c, x + w - 1, 7, 1, 4, RD);
        R(c, x + 1, 11, w - 2, 1, RD);
        R(c, x, 12, 1, 4, RD);
        R(c, x + w - 1, 12, 1, 4, RD);
        R(c, x + 1, 16, w - 2, 1, RD);
      };
      if (n === 1) d(8, 8);
      else for (let i = 0; i < 4; i++) d(3 + i * 5, 4);
    },
    matris(c) {
      box(c, 1, 1, 22, 22, P.k);
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 7; i++)
          R(
            c,
            2 + i * 3,
            2 + j * 3,
            2,
            2,
            ['.x...x.', 'xxx.xxx', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'][j][i] === 'x'
              ? '#ff5f77'
              : '#4a2036',
          );
    },
    oled(c) {
      pins(c, 4, 1, 4);
      box(c, 1, 4, 22, 18, P.b);
      R(c, 2, 7, 20, 12, '#07080f');
      say(c, '21.5', 9, '#8fdcff');
      R(c, 4, 16, 12, 1, '#3f86ff');
    },
    tft(c) {
      box(c, 1, 1, 22, 22, P.r);
      R(c, 3, 3, 18, 15, '#74b4ff');
      disc(c, 16, 7, 2, Y);
      for (let i = 0; i < 18; i++) {
        const h = 3 + Math.round(Math.sin(i / 3) * 2 + 2);
        R(c, 3 + i, 18 - h, 1, h, '#1f9156');
      }
      pins(c, 6, 20, 2);
    },
    tus(c) {
      box(c, 2, 0, 20, 20, P.k);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          R(c, 4 + i * 4, 2 + j * 4, 3, 3, i === 3 ? RD : '#3f86ff');
          R(c, 4 + i * 4, 2 + j * 4, 3, 1, i === 3 ? '#ff8b98' : '#a9ccff');
        }
      R(c, 9, 20, 6, 4, D);
    },
    kumanda(c) {
      box(c, 6, 0, 12, 24, P.k);
      R(c, 8, 2, 2, 2, RD);
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 3; i++) R(c, 8 + i * 3, 6 + j * 3, 2, 2, j === 1 ? Y : W);
    },
    joystick(c) {
      mod(c, 'k', 5);
      disc(c, 12, 10, 7, '#3b4370');
      disc(c, 12, 9, 5, '#12142a');
      disc(c, 11, 8, 2, '#5d6680');
    },
    encoder(c) {
      mod(c, 'k', 5);
      box(c, 6, 5, 12, 11, P.s);
      disc(c, 12, 10, 4, D);
      disc(c, 12, 10, 3, W);
      R(c, 12, 7, 1, 3, K);
    },
    ses(c) {
      mod(c, 'r', 4);
      disc(c, 8, 10, 4, S);
      disc(c, 8, 10, 3, '#12142a');
      R(c, 15, 6, 5, 5, '#2f6ee0');
      R(c, 16, 7, 3, 3, W);
      R(c, 16, 13, 2, 2, '#8bf0b0');
    },
    lazer(c) {
      mod(c, 'k');
      box(c, 8, 2, 8, 11, P.o);
      disc(c, 12, 5, 2, '#ff4d5e');
      R(c, 12, 0, 1, 4, '#ff9aa5');
    },
    alev(c) {
      mod(c, 'r', 4);
      disc(c, 7, 6, 3, '#12142a');
      disc(c, 7, 5, 1, D);
      disc(c, 15, 11, 4, '#ff8a3c');
      R(c, 15, 5, 1, 4, '#ff8a3c');
      disc(c, 15, 12, 2, Y);
    },
    engel(c) {
      mod(c, 'b');
      disc(c, 7, 5, 3, W);
      disc(c, 16, 5, 3, '#12142a');
      smd(c, 9, 11, 6, 4);
    },
    cizgi(c, a) {
      mod(c, a === '5' ? 'k' : 'b', 5);
      for (let i = 0; i < 5; i++) {
        R(c, 3 + i * 4, 5, 3, 4, '#12142a');
        R(c, 3 + i * 4, 5, 1, 1, '#5c95ff');
      }
      R(c, 2, 13, 20, 2, W);
    },
    nabiz(c) {
      mod(c, 'k');
      const h = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
      h.forEach((r, j) =>
        [...r].forEach((q, i) => q === 'x' && R(c, 9 + i, 5 + j, 1, 1, i < 3 && j < 2 ? '#ff9aa5' : RD)),
      );
      ln(c, 3, 14, 7, 14, '#8bf0b0');
      ln(c, 7, 14, 9, 12, '#8bf0b0');
      ln(c, 9, 12, 11, 16, '#8bf0b0');
      ln(c, 11, 16, 13, 14, '#8bf0b0');
      ln(c, 13, 14, 20, 14, '#8bf0b0');
    },
    dokun(c) {
      mod(c, 'b');
      ring(c, 12, 10, 5, W);
      ring(c, 12, 10, 3, W);
      disc(c, 12, 10, 1, W);
    },
    hall(c) {
      mod(c, 'k');
      R(c, 5, 5, 6, 6, RD);
      R(c, 13, 5, 6, 6, '#3f86ff');
      R(c, 7, 9, 2, 3, '#2a2f45');
      R(c, 15, 9, 2, 3, '#2a2f45');
      R(c, 5, 11, 14, 3, S);
    },
    reed(c) {
      R(c, 0, 12, 24, 1, S);
      R(c, 4, 9, 16, 7, '#bfe3f0');
      R(c, 4, 9, 16, 1, W);
      R(c, 5, 12, 8, 1, D);
      R(c, 11, 11, 8, 1, D);
    },
    pir(c) {
      pins(c, 3, 19, 4);
      box(c, 2, 11, 20, 9, P.g);
      disc(c, 12, 9, 8, W);
      R(c, 4, 12, 17, 4, W);
      for (let i = 6; i < 20; i += 4) ln(c, i, (4 + Math.abs(i - 12) / 3) | 0, i, 14, '#c5cede');
      R(c, 4, 8, 17, 1, '#c5cede');
      R(c, 4, 15, 17, 1, S);
    },
    toprak(c, a) {
      box(c, 6, 0, 12, 9, a === 's' ? P.r : P.k);
      for (const x of [6, 14]) R(c, x, 8, 4, 15, a === 's' ? '#c9304a' : '#2a2f45');
      for (const x of [7, 15]) R(c, x, 9, 2, 13, O);
      if (a === 's') {
        R(c, 11, 10, 2, 11, '#5c95ff');
      } else R(c, 10, 21, 4, 2, '#7a4a2b');
      R(c, 8, 2, 8, 2, W);
    },
    gaz(c, s) {
      mod(c, 'b', 4);
      disc(c, 12, 10, 7, S);
      disc(c, 12, 10, 6, D);
      for (let j = -5; j < 6; j++)
        for (let i = -5; i < 6; i++) if ((i + j) & 1 && i * i + j * j < 30) R(c, 12 + i, 10 + j, 1, 1, W);
      R(c, 6, 8, 13, 5, '#2a2f45');
      say(c, s, 8, W);
    },
    jiro(c) {
      mod(c, 'b', 6);
      smd(c, 9, 6, 6, 6);
      ln(c, 3, 15, 8, 15, RD);
      ln(c, 3, 15, 3, 9, '#8bf0b0');
      R(c, 18, 6, 2, 2, Y);
      say(c, 'XYZ', 13, W, 15);
    },
    basinc(c) {
      mod(c, 'p', 4);
      box(c, 8, 6, 8, 7, P.s);
      R(c, 14, 7, 1, 1, K);
      R(c, 4, 12, 2, 2, Y);
      R(c, 18, 12, 2, 2, Y);
    },
    renk(c) {
      mod(c, 'k', 5);
      smd(c, 10, 8, 4, 4);
      for (const [x, y] of [
        [4, 4],
        [17, 4],
        [4, 13],
        [17, 13],
      ]) {
        R(c, x, y, 3, 3, W);
      }
      R(c, 7, 8, 2, 4, RD);
      R(c, 15, 8, 2, 4, '#3f86ff');
    },
    tof(c) {
      mod(c, 'p', 6);
      R(c, 8, 8, 8, 4, '#12142a');
      R(c, 9, 9, 2, 2, '#ff4d5e');
      R(c, 13, 9, 2, 2, D);
    },
    agirlik(c) {
      box(c, 0, 9, 24, 7, P.s);
      disc(c, 4, 12, 1, K);
      disc(c, 20, 12, 1, K);
      R(c, 9, 8, 6, 9, W);
      R(c, 10, 11, 4, 3, D);
      ln(c, 12, 17, 18, 23, RD);
      ln(c, 11, 17, 14, 23, '#35b27a');
      ln(c, 10, 17, 10, 23, K);
    },
    parmak(c) {
      box(c, 2, 2, 20, 20, P.k);
      R(c, 5, 4, 14, 16, '#12142a');
      for (let r = 2; r < 7; r += 2) ring(c, 12, 12, r, '#54c3d3');
      R(c, 12, 12, 1, 6, '#54c3d3');
    },
    kamera(c) {
      box(c, 3, 2, 18, 20, P.k);
      R(c, 5, 13, 14, 7, S);
      box(c, 7, 3, 10, 9, P.w);
      disc(c, 12, 7, 3, '#12142a');
      R(c, 11, 6, 1, 1, '#8fdcff');
      R(c, 19, 3, 1, 2, Y);
    },
    akim(c) {
      mod(c, 'b');
      box(c, 4, 1, 16, 7, P.g);
      disc(c, 8, 4, 1, S);
      disc(c, 16, 4, 1, S);
      smd(c, 9, 10, 6, 5);
    },
    rfid(c) {
      box(c, 1, 2, 17, 18, P.b);
      for (let r = 0; r < 3; r++) {
        R(c, 3 + r * 2, 4 + r * 2, 13 - r * 4, 1, W);
        R(c, 3 + r * 2, 14 - r * 2, 13 - r * 4, 1, W);
        R(c, 3 + r * 2, 4 + r * 2, 1, 11 - r * 4, W);
        R(c, 15 - r * 2, 4 + r * 2, 1, 11 - r * 4, W);
      }
      pins(c, 5, 18, 5);
      disc(c, 19, 16, 4, '#5c95ff');
      disc(c, 19, 14, 1, W);
    },
    anten(c, a) {
      mod(c, a === 'k' ? 'k' : a === 'g' ? 'g' : 'b', 5);
      for (let i = 0; i < 4; i++) {
        R(c, 4 + i * 4, 5, 3, 1, Y);
        R(c, 6 + i * 4, 5, 1, 3, Y);
        R(c, 4 + i * 4, 7, 1, 1, Y);
      }
      smd(c, 9, 10, 6, 6);
    },
    bobinanten(c) {
      mod(c, 'g', 4);
      ln(c, 19, 3, 22, 0, O);
      for (let i = 0; i < 4; i++) ring(c, 6 + i * 3, 7, 2, O);
      box(c, 5, 11, 6, 5, P.s);
      smd(c, 14, 11, 5, 5);
    },
    gps(c) {
      box(c, 1, 5, 22, 18, P.b);
      box(c, 4, 1, 16, 15, P.h);
      R(c, 6, 3, 12, 11, '#e8c48f');
      disc(c, 12, 8, 1, S);
      pins(c, 4, 20, 4);
    },
    gsm(c) {
      box(c, 1, 2, 22, 20, P.r);
      box(c, 4, 5, 12, 10, P.s);
      say(c, 'SIM', 7, K, 10);
      R(c, 18, 1, 2, 10, O);
      pins(c, 6, 19, 5);
    },
    saat(c) {
      mod(c, 'b', 5);
      disc(c, 12, 10, 6, S);
      disc(c, 12, 10, 5, W);
      R(c, 12, 6, 1, 5, K);
      R(c, 12, 10, 3, 1, RD);
    },
    sd(c) {
      mod(c, 'b', 6);
      box(c, 5, 4, 14, 10, P.s);
      R(c, 7, 2, 10, 8, '#2a2f45');
      R(c, 8, 3, 8, 2, O);
    },
    mp3(c) {
      mod(c, 'k', 6);
      box(c, 7, 4, 10, 6, P.s);
      R(c, 9, 12, 1, 4, Y);
      R(c, 13, 11, 1, 4, Y);
      R(c, 9, 11, 5, 1, Y);
      R(c, 7, 15, 2, 2, Y);
      R(c, 11, 14, 2, 2, Y);
    },
    role(c) {
      mod(c, 'b', 3);
      box(c, 6, 4, 12, 9, ['#3f86ff', '#a9ccff', '#2459c4']);
      say(c, '5V', 6, W);
      box(c, 5, 14, 14, 4, P.g);
    },
    ssr(c) {
      box(c, 3, 1, 18, 22, P.w);
      for (const [x, y] of [
        [5, 2],
        [15, 2],
        [5, 18],
        [15, 18],
      ]) {
        box(c, x, y, 4, 4, P.o);
      }
      R(c, 5, 8, 14, 8, K);
      say(c, 'SSR', 10, W);
    },
    surucu(c) {
      box(c, 1, 6, 22, 17, P.r);
      R(c, 4, 0, 16, 10, '#14172a');
      for (let i = 5; i < 20; i += 3) R(c, i, 0, 1, 9, '#5d6680');
      box(c, 2, 17, 7, 6, P.b);
      box(c, 15, 17, 7, 6, P.b);
      R(c, 10, 12, 4, 4, S);
    },
    kucuksurucu(c, s) {
      for (let y = 2; y < 23; y += 3) {
        R(c, 3, y, 2, 1, Y);
        R(c, 19, y, 2, 1, Y);
      }
      box(c, 5, 0, 14, 24, P[s ?? 'r']);
      box(c, 8, 5, 8, 8, P.s);
      for (let i = 9; i < 15; i += 2) R(c, i, 5, 1, 8, D);
      disc(c, 12, 18, 2, W);
      R(c, 10, 18, 5, 1, K);
    },
    uln(c) {
      mod(c, 'g', 4);
      R(c, 4, 6, 10, 5, '#12142a');
      for (let i = 0; i < 4; i++) R(c, 16, 5 + i * 3, 2, 2, RD);
      box(c, 4, 13, 9, 4, P.w);
    },
    dcmotor(c) {
      box(c, 5, 6, 15, 13, P.s);
      R(c, 5, 16, 15, 3, D);
      R(c, 3, 8, 2, 9, D);
      R(c, 20, 11, 4, 2, W);
      R(c, 8, 9, 9, 6, '#ff8a3c');
      R(c, 0, 9, 3, 1, RD);
      R(c, 0, 14, 3, 1, K);
    },
    reduktor(c) {
      box(c, 0, 6, 16, 12, P.y);
      box(c, 15, 7, 8, 10, P.s);
      disc(c, 6, 12, 3, W);
      R(c, 5, 11, 3, 3, D);
      R(c, 22, 9, 2, 1, RD);
      R(c, 22, 14, 2, 1, K);
    },
    step(c) {
      disc(c, 12, 9, 9, S);
      ring(c, 12, 9, 9, D);
      disc(c, 12, 7, 3, D);
      disc(c, 12, 7, 1, W);
      R(c, 1, 8, 3, 3, D);
      R(c, 21, 8, 3, 3, D);
      box(c, 8, 15, 9, 4, P.b);
      [RD, '#ff8a3c', Y, '#ff9ac0', '#3f86ff'].forEach((f, i) => R(c, 8 + i * 2, 19, 1, 5, f));
    },
    nema(c) {
      box(c, 2, 5, 20, 18, P.k);
      R(c, 2, 9, 20, 9, S);
      R(c, 2, 9, 20, 1, W);
      disc(c, 12, 13, 5, D);
      disc(c, 12, 13, 2, W);
      R(c, 11, 0, 3, 6, S);
      for (const [x, y] of [
        [3, 6],
        [20, 6],
        [3, 21],
        [20, 21],
      ])
        R(c, x, y, 1, 1, W);
    },
    pompa(c) {
      box(c, 6, 7, 12, 15, P.w);
      disc(c, 12, 14, 4, '#5c95ff');
      disc(c, 11, 13, 1, W);
      R(c, 9, 1, 3, 7, S);
      R(c, 17, 16, 5, 3, S);
      R(c, 9, 0, 3, 1, '#5c95ff');
      ln(c, 6, 20, 1, 23, RD);
    },
    solenoid(c) {
      box(c, 4, 6, 13, 13, P.s);
      R(c, 6, 8, 9, 9, '#c96a2b');
      for (let y = 8; y < 17; y += 2) R(c, 6, y, 9, 1, '#f0a35e');
      R(c, 17, 11, 6, 3, W);
      R(c, 0, 11, 4, 3, D);
    },
    tekerlek(c) {
      disc(c, 12, 12, 11, '#1c2036');
      disc(c, 12, 12, 7, '#f3c62f');
      for (let a = 0; a < 5; a++)
        ln(
          c,
          12,
          12,
          Math.round(12 + Math.cos((a / 2.5) * Math.PI) * 6),
          Math.round(12 + Math.sin((a / 2.5) * Math.PI) * 6),
          '#b98a10',
          2,
        );
      disc(c, 12, 12, 2, W);
    },
    fan(c) {
      box(c, 1, 1, 22, 22, P.k);
      disc(c, 12, 12, 9, '#12142a');
      for (let a = 0; a < 5; a++) {
        const q = (a / 2.5) * Math.PI;
        for (let r = 3; r < 9; r++)
          R(
            c,
            Math.round(11 + Math.cos(q + r / 9) * r),
            Math.round(11 + Math.sin(q + r / 9) * r),
            3,
            3,
            '#5d6680',
          );
      }
      disc(c, 12, 12, 2, W);
    },
    titresim(c) {
      disc(c, 12, 10, 8, S);
      ring(c, 12, 10, 8, D);
      disc(c, 12, 10, 4, W);
      ln(c, 15, 17, 18, 23, RD);
      ln(c, 12, 18, 13, 23, '#3f86ff');
      R(c, 0, 7, 1, 7, Y);
      R(c, 23, 7, 1, 7, Y);
    },
    ince(c, a) {
      const [p, s] = a.split(',');
      for (let y = 2; y < 23; y += 2) {
        R(c, 5, y, 1, 1, Y);
        R(c, 18, y, 1, 1, Y);
      }
      box(c, 6, 1, 12, 22, P[p]);
      R(c, 9, 0, 6, 4, S);
      box(c, 8, 7, 8, 7, P.k);
      say(c, s, 16, W);
      for (let y = 2; y < 23; y += 2) {
        R(c, 6, y, 1, 1, Y);
        R(c, 17, y, 1, 1, Y);
      }
    },
    mega(c) {
      box(c, 0, 5, 24, 14, P.b);
      R(c, 0, 7, 4, 4, S);
      R(c, 0, 14, 3, 3, K);
      box(c, 9, 9, 6, 6, P.k);
      for (let i = 5; i < 19; i += 2) {
        R(c, i, 6, 1, 1, Y);
        R(c, i, 17, 1, 1, Y);
      }
      for (let y = 6; y < 18; y += 2) {
        R(c, 20, y, 1, 1, Y);
        R(c, 22, y, 1, 1, Y);
      }
    },
    mikrobit(c) {
      box(c, 1, 3, 22, 17, P.k);
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 5; i++)
          R(
            c,
            7 + i * 2,
            6 + j * 2,
            1,
            1,
            ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'][j][i] === 'x' ? '#ff5f77' : '#454f7d',
          );
      R(c, 3, 9, 3, 3, W);
      R(c, 18, 9, 3, 3, W);
      for (let i = 2; i < 22; i += 4) R(c, i, 18, 3, 3, O);
    },
    shield(c) {
      box(c, 1, 3, 22, 18, P.b);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) R(c, 4 + i * 3, 7 + j * 3, 1, 1, '#dfe5ef');
      for (let i = 3; i < 22; i += 2) {
        R(c, i, 4, 1, 2, K);
        R(c, i, 18, 1, 2, K);
      }
    },
    yuva(c, n) {
      box(c, 1, 3, 22, 18, P.k);
      n = +n;
      for (let i = 0; i < n; i++) {
        const y = 5 + i * ((15 / n) | 0),
          h = ((15 / n) | 0) - 1;
        R(c, 4, y, 15, h, i & 1 ? '#35b27a' : '#3f86ff');
        R(c, 4, y, 15, 1, W);
        R(c, 19, y + 1, 1, Math.max(1, h - 2), S);
      }
      ln(c, 22, 3, 23, 0, RD);
      ln(c, 20, 3, 20, 0, K);
    },
    dugme(c) {
      disc(c, 12, 12, 10, S);
      ring(c, 12, 12, 10, D);
      disc(c, 12, 12, 8, W);
      ring(c, 12, 12, 7, S);
      say(c, '+', 5, K);
      say(c, '3V', 11, K);
    },
    dokuz(c) {
      box(c, 5, 5, 14, 19, P.k);
      R(c, 5, 5, 14, 5, O);
      say(c, '9V', 14, W);
      R(c, 7, 2, 4, 3, S);
      box(c, 13, 1, 5, 4, P.s);
    },
    kalem(c) {
      R(c, 10, 0, 4, 2, S);
      box(c, 7, 2, 10, 22, P.k);
      R(c, 7, 2, 10, 6, '#c96a2b');
      R(c, 8, 3, 2, 20, '#5d6680');
      say(c, '+', 11, W);
      say(c, 'AA', 17, W);
    },
    lipo(c) {
      ln(c, 9, 6, 7, 0, RD, 2);
      ln(c, 14, 6, 15, 0, K, 2);
      box(c, 3, 6, 18, 17, P.s);
      R(c, 3, 6, 18, 3, O);
      say(c, '3.7V', 12, K);
    },
    gunes(c) {
      box(c, 1, 3, 22, 18, ['#1d2f7a', '#7fb0ff', '#101a4a']);
      for (let i = 1; i < 23; i += 5) R(c, i, 4, 1, 16, S);
      for (let y = 8; y < 20; y += 4) R(c, 2, y, 20, 1, '#3f5fc4');
    },
    adaptor(c) {
      box(c, 2, 5, 13, 14, P.k);
      R(c, 0, 8, 2, 2, S);
      R(c, 0, 14, 2, 2, S);
      say(c, '9V', 9, W, 9);
      ln(c, 15, 12, 20, 12, D, 2);
      ln(c, 20, 12, 20, 19, D, 2);
      R(c, 18, 19, 5, 4, K);
      R(c, 19, 23, 3, 1, S);
    },
    sarj(c, p) {
      mod(c, p, 4);
      box(c, 8, 1, 8, 5, P.s);
      smd(c, 9, 9, 6, 5);
      R(c, 4, 9, 2, 2, RD);
      R(c, 18, 9, 2, 2, '#5c95ff');
    },
    voltaj(c) {
      box(c, 1, 4, 22, 16, P.b);
      box(c, 3, 7, 5, 8, P.k);
      box(c, 9, 6, 7, 7, P.k);
      disc(c, 12, 9, 2, '#c96a2b');
      R(c, 17, 7, 5, 6, '#3f86ff');
      R(c, 18, 8, 2, 2, O);
      disc(c, 19, 16, 2, S);
      disc(c, 4, 17, 1, Y);
    },
    header(c) {
      for (let i = 1; i < 24; i += 4) {
        R(c, i, 3, 1, 18, O);
        R(c, i, 3, 1, 3, '#ffe08a');
      }
      for (let i = 0; i < 24; i += 4) box(c, i, 9, 3, 6, P.k);
      R(c, 0, 11, 23, 2, '#2a2f45');
    },
    klemens(c) {
      legs(c, [6, 17], 18);
      box(c, 1, 5, 22, 14, P.g);
      for (const x of [6, 17]) {
        disc(c, x, 9, 3, S);
        R(c, x - 2, 9, 5, 1, K);
        R(c, x - 3, 14, 7, 4, '#0d3f2c');
      }
      R(c, 11, 5, 1, 14, '#12593a');
    },
    soket(c) {
      for (let x = 3; x < 22; x += 3) {
        R(c, x, 19, 1, 4, S);
      }
      box(c, 1, 5, 22, 14, P.k);
      R(c, 5, 10, 14, 4, '#12142a');
      for (let x = 3; x < 22; x += 3) {
        R(c, x, 7, 1, 1, O);
        R(c, x, 16, 1, 1, O);
      }
    },
    timsah(c) {
      ln(c, 2, 3, 10, 9, S, 2);
      ln(c, 2, 9, 10, 10, D, 2);
      for (let i = 3; i < 9; i += 2) R(c, i, 6 + (i >> 2), 1, 2, W);
      ln(c, 10, 8, 17, 14, RD, 5);
      ln(c, 10, 8, 16, 13, '#ff8b98', 1);
      ln(c, 19, 17, 22, 23, RD);
    },
    delikli(c) {
      box(c, 1, 2, 22, 20, P.h);
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 7; i++) {
          R(c, 3 + i * 3, 4 + j * 3, 2, 2, O);
          R(c, 3 + i * 3, 4 + j * 3, 1, 1, K);
        }
    },
    makaron(c) {
      [
        [RD, 1],
        ['#3f86ff', 7],
        ['#1c2036', 13],
        ['#f3c62f', 19],
      ].forEach(([f, y], i) => {
        R(c, 1 + i, y, 19, 4, f);
        R(c, 1 + i, y, 19, 1, '#ffffff66');
        disc(c, 20 + (i >> 1), y + 2, 1, '#12142a');
      });
    },
    usb(c) {
      box(c, 0, 8, 9, 8, P.s);
      R(c, 2, 10, 2, 2, K);
      R(c, 2, 13, 2, 1, K);
      box(c, 8, 7, 7, 10, P.k);
      ln(c, 15, 12, 19, 12, '#5d6680', 2);
      ln(c, 19, 12, 22, 4, '#5d6680', 2);
      R(c, 20, 1, 4, 4, S);
    },
    tel(c) {
      for (const [y, f] of [
        [3, RD],
        [10, '#1c2036'],
        [17, '#35b27a'],
      ]) {
        R(c, 3, y, 18, 5, f);
        for (let x = 4; x < 20; x += 2) R(c, x, y, 1, 5, '#ffffff33');
        R(c, 1, y - 1, 2, 7, W);
        R(c, 21, y - 1, 2, 7, S);
      }
    },
    miknatis(c) {
      ring(c, 12, 9, 8, RD);
      for (let i = 0; i < 4; i++) ring(c, 12, 10, 8 - i, RD);
      c.clearRect(8, 12, 9, 12);
      R(c, 3, 10, 5, 8, RD);
      R(c, 17, 10, 5, 8, '#a61d36');
      R(c, 3, 17, 5, 5, W);
      R(c, 17, 17, 5, 5, S);
      R(c, 4, 4, 2, 6, '#ff8b98');
    },
    lehim(c) {
      box(c, 3, 2, 18, 3, P.b);
      box(c, 3, 19, 18, 3, P.b);
      R(c, 5, 5, 14, 14, S);
      for (let y = 5; y < 19; y += 2) R(c, 5, y, 14, 1, y & 2 ? W : D);
      ln(c, 19, 14, 23, 22, S);
    },
    emici(c) {
      ln(c, 3, 21, 7, 17, W, 2);
      ln(c, 7, 13, 16, 4, '#3f86ff', 5);
      ln(c, 7, 13, 16, 4, '#a9ccff', 1);
      ln(c, 19, 4, 22, 1, S, 2);
      R(c, 13, 5, 3, 3, Y);
    },
    osilo(c) {
      box(c, 0, 3, 24, 18, P.w);
      R(c, 2, 5, 14, 12, '#0c2a22');
      for (let i = 0; i < 14; i++) R(c, 2 + i, 11 - Math.round(Math.sin(i / 2.2) * 4), 1, 2, '#8bf0b0');
      for (const y of [6, 11]) {
        disc(c, 20, y, 2, '#2a2f45');
        R(c, 20, y - 1, 1, 1, W);
      }
      R(c, 18, 16, 2, 2, RD);
      R(c, 21, 16, 2, 2, Y);
    },
    analiz(c) {
      box(c, 3, 4, 18, 14, P.k);
      say(c, '8CH', 6, W);
      for (let i = 0; i < 4; i++) {
        R(c, 5 + i * 4, 13, 2, 1, '#8bf0b0');
        ln(c, 5 + i * 4, 18, 4 + i * 5, 23, [RD, Y, '#35b27a', '#3f86ff'][i]);
      }
    },
    guckaynak(c) {
      box(c, 0, 4, 24, 17, P.w);
      R(c, 2, 6, 13, 6, K);
      say(c, '12.0', 7, '#ff5f77', 9);
      disc(c, 19, 9, 2, '#2a2f45');
      R(c, 19, 7, 1, 2, W);
      disc(c, 5, 16, 2, K);
      disc(c, 12, 16, 2, RD);
      disc(c, 19, 16, 2, '#35b27a');
    },
    lens(c) {
      ring(c, 9, 9, 8, S);
      ring(c, 9, 9, 7, D);
      disc(c, 9, 9, 6, '#bfe3f0');
      R(c, 6, 5, 3, 2, W);
      ln(c, 15, 15, 21, 21, '#b5713a', 3);
    },
  };
  const GRUP = [
    'Kartlar',
    'Temel parçalar',
    'Çip ve yarı iletken',
    'Sensörler',
    'Ekran ve ışık',
    'Motor ve hareket',
    'Haberleşme',
    'Güç',
    'Kumanda ve bağlantı',
    'Aletler',
  ];
  // Set içerikleri 29.12.2026'da satıcı sayfalarından okundu: Mouser (resmi set), direnc.net (süper set), PiShop (37'li sensör seti).
  const SET = {
    a: 'Resmi Arduino başlangıç seti',
    s: 'Arduino süper başlangıç seti',
    k: "37'li sensör seti",
  };
  /* [grup, ad, kaba fiyat TL, setler, ad kalıbı, çizim, ne işe yarar]
   Sıra önemli: bir parça ilk uyan satıra girer, bu yüzden özel adlar genel adlardan önce gelir. */
  // prettier-ignore
  const L = [
[0, 'ESP32-CAM', 450, '', /esp ?32 ?cam/, 'kamera', 'Kameralı, kablosuz ağa bağlanan küçük kart.'],
[0, 'ESP32', 400, '', /esp ?32/, '@esp', 'Wi-Fi ve Bluetooth içeren güçlü kart.'],
[0, 'ESP8266 NodeMCU', 200, '', /esp ?8266|nodemcu|wemos|esp ?01\b|esp ?12/, 'ince:k,ESP', 'Ucuz Wi-Fi kartı. Ev otomasyonunun klasiği.'],
[0, 'Raspberry Pi Pico', 350, '', /\bpico\b|rp2040/, 'ince:g,PI', 'Python ile de programlanabilen minik kart.'],
[0, 'Raspberry Pi', 2500, '', /raspberry/, '@pi', 'Avuç içi bilgisayar. Linux çalıştırır.'],
[0, 'Arduino Mega', 700, '', /\bmega ?(2560)?\b/, 'mega', 'Bol bacaklı Arduino. Büyük projeler için.'],
[0, 'Arduino Nano', 200, '', /\bnano\b/, 'ince:b,328', 'Breadboard üstüne oturan küçük Arduino.'],
[0, 'Arduino Pro Mini', 150, '', /pro ?mini/, 'ince:b,PRO', 'USB girişi olmayan en ince Arduino.'],
[0, 'Arduino Leonardo / Pro Micro', 300, '', /leonardo|pro ?micro|32u4/, 'ince:r,32U', 'Bilgisayara klavye ve fare gibi bağlanabilir.'],
[0, 'Digispark ATtiny85', 120, '', /digispark|attiny/, 'ince:b,T85', 'Doğrudan USB\'ye takılan minik kart.'],
[0, 'micro:bit', 1200, '', /micro ?: ?bit|microbit/, 'mikrobit', 'Okullar için LED ekranlı eğitim kartı.'],
[0, 'STM32 Blue Pill', 200, '', /stm ?32|blue ?pill/, 'ince:b,STM', 'Hızlı ve ucuz 32 bit kart.'],
[0, 'Sensör shield', 120, '', /^(?!.*breadboard).*shield/, 'shield', 'Arduino üstüne takılır, bağlantıyı kolaylaştırır.'],
[0, 'Arduino Uno', 250, 'as', /\buno\b|\barduino$|klon arduino/, '@uno', 'Herkesin başladığı kart.'],

[6, 'Bluetooth HC-05', 200, '', /hc ?0?[56]\b|bluetooth|\bble\b/, 'anten:b', 'Telefonla kablosuz haberleşir.'],
[6, 'nRF24L01', 80, '', /nrf ?24/, 'anten:k', 'İki kart arasında ucuz telsiz bağlantı.'],
[6, 'LoRa modülü', 350, '', /\blora\b|sx127|ra ?02\b/, 'anten:g', 'Kilometrelerce uzağa az veri yollar.'],
[6, '433 MHz verici alıcı', 80, '', /433|rf modul/, 'bobinanten', 'Garaj kumandası gibi basit telsiz.'],
[6, 'RC522 RFID okuyucu', 60, 's', /rc ?522|rfid|\bnfc\b|pn532/, 'rfid', 'Kart ve anahtarlık okur.'],
[6, 'GPS modülü', 350, '', /\bgps\b|neo ?6m/, 'gps', 'Uydudan konum ve saat alır.'],
[6, 'GSM modülü SIM800L', 400, '', /\bgsm\b|sim ?[89]00/, 'gsm', 'SIM kartla SMS atar, arama yapar.'],
[6, 'Kızılötesi kumanda', 40, 's', /(ir|kizilotesi|arduino) kumanda|kumanda ki/, 'kumanda', 'Kızılötesi alıcıya komut yollar.'],
[6, 'Kızılötesi alıcı VS1838B', 15, 'sk', /1838|(ir|kizilotesi) (alici|receiver)|ky ?022/, 'irrx', 'Televizyon kumandalarının sinyalini okur.'],
[6, 'SD kart modülü', 40, '', /\bsd ?(kart|card)/, 'sd', 'Ölçümleri hafıza kartına yazar.'],
[6, 'MP3 modülü DFPlayer', 120, '', /dfplayer|\bmp3/, 'mp3', 'Hafıza kartından ses çalar.'],
[6, 'USB seri dönüştürücü', 80, '', /ftdi|^(?!.*(arduino|uno|nano)).*ch340|cp2102|usb.*(ttl|seri)/, 'sarj:r', 'Kartları bilgisayara bağlar.'],

[5, 'L298N motor sürücü', 100, '', /l298/, 'surucu', 'İki DC motoru iki yöne sürer.'],
[5, 'L293D motor sürücü', 50, 'a', /l293/, 'dip:L293', 'Küçük motorlar için sürücü entegresi.'],
[5, 'ULN2003 sürücü', 40, 's', /uln ?2003/, 'uln', 'Küçük step motoru sürer.'],
[5, 'A4988 step sürücü', 60, '', /a4988|drv ?8825|tmc ?22|step.*surucu/, 'kucuksurucu:r', 'Yazıcılardaki step motorları sürer.'],
[5, 'PCA9685 servo sürücü', 200, '', /pca ?9685|servo surucu/, 'shield', 'On altı servoyu birden sürer.'],
[5, 'Servo motor SG90', 100, 'as', /servo|\bsg ?90|\bmg ?9/, '@servo', 'Verdiğin açıya döner ve orada durur.'],
[5, 'NEMA 17 step motor', 500, '', /nema/, 'nema', 'Yazıcı ve CNC\'lerin güçlü motoru.'],
[5, 'Step motor 28BYJ-48', 80, 's', /28byj|step ?(motor|per)/, 'step', 'Adım adım, ölçülü döner.'],
[5, 'Redüktörlü motor', 60, '', /reduktor|sari motor|\btt motor/, 'reduktor', 'Robot arabaların sarı motoru.'],
[5, 'Titreşim motoru', 25, '', /titresim motor|vibrasyon motor/, 'titresim', 'Telefonlardaki titreşimi yapar.'],
[5, 'Su pompası', 80, '', /^(?!.*lehim).*pompa/, 'pompa', 'Küçük sulama projeleri için.'],
[5, 'Solenoid', 120, '', /solenoid/, 'solenoid', 'Elektrik verince mili iter ya da çeker.'],
[5, 'Fan', 80, '', /\bfan\b/, 'fan', 'Isınan parçaları serinletir.'],
[5, 'Robot tekerleği', 30, '', /tekerle|\bteker\b/, 'tekerlek', 'Redüktörlü motorun miline takılır.'],
[5, 'DC motor', 40, 'a', /\bmotor/, 'dcmotor', 'Elektrik verince döner. En basit motor.'],

[4, 'I2C LCD ekran', 150, 's', /i2c.*(lcd|ekran)|(lcd|ekran).*i2c|2004/, '@lcd', 'Dört kabloyla bağlanan yazı ekranı.'],
[4, 'LCD ekran 16x2', 110, 'as', /\blcd\b|1602|16x2/, '@lcd', 'İki satır yazı gösterir.'],
[4, 'OLED ekran', 190, '', /oled|ssd ?1306|sh1106/, 'oled', 'Küçük, keskin ve parlak ekran.'],
[4, 'TFT renkli ekran', 300, '', /\btft\b|ili9341|st77/, 'tft', 'Renkli resim ve menü gösterir.'],
[4, 'Dört haneli gösterge', 60, 's', /5641|tm ?1637|(4|dort) ?(haneli|digit)/, 'seg:4', 'Saat ve sayaç yapmak için.'],
[4, 'Yedi parçalı gösterge', 15, 's', /7 ?segment|yedi (segment|parca)|5611|\bsegment/, 'seg:1', 'Tek rakam gösterir.'],
[4, 'LED matris 8x8', 60, 's', /matri[sx]|max ?7219|8x8/, 'matris', 'Altmış dört LED ile şekil ve yazı.'],
[4, 'NeoPixel halka', 150, '', /neopixel|(led|ws2812).*(halka|ring)/, 'halka', 'Her LED\'i ayrı renkte yanabilir.'],
[4, 'Adreslenebilir şerit LED', 200, '', /ws ?281|(serit|strip) ?led|led ?(serit|strip)/, 'serit', 'Metreyle alınan renkli ışık.'],
[4, 'RGB LED', 5, 'ask', /\brgb\b|ky ?0(09|16)\b/, 'rgb', 'Üç rengi karıştırıp her rengi yapar.'],
[4, 'Lazer modülü', 20, 'k', /la[sz]er(?!.*(mesafe|yazici|kesim))|ky ?008/, 'lazer', 'Kırmızı nokta ışık. Göze tutma.'],
[4, 'Kızılötesi LED', 3, 'k', /(ir|kizilotesi) led|ky ?005/, 'irled', 'Gözün görmediği ışığı yollar.'],

[3, 'Çizgi takip sensörü', 40, 'k', /cizgi (takip|izle|sensor)|tcrt ?5000|qtr|ky ?033/, 'cizgi', 'Robotun siyah çizgiyi izlemesini sağlar.'],
[3, 'Engel sensörü', 30, 'k', /engel (sensor|algila)|ky ?032/, 'engel', 'Yakındaki cismi kızılötesiyle fark eder.'],
[3, 'Lazer mesafe VL53L0X', 150, '', /vl53|\btof\b/, 'tof', 'Milimetre ölçen lazerli mesafe sensörü.'],
[3, 'HC-SR04 mesafe sensörü', 60, '', /hc ?sr ?04|ultrason|mesafe/, '@sonar', 'Ses yollayıp yankısından uzaklığı ölçer.'],
[3, 'PIR hareket sensörü', 60, '', /\bpir\b|hc ?sr ?50|hareket (sensor|algila)/, 'pir', 'İnsan geçince haber verir.'],
[3, 'DHT22 sıcaklık ve nem', 200, '', /dht ?22|am2302/, '@dht', 'DHT11\'in daha hassas kardeşi.'],
[3, 'DHT11 sıcaklık ve nem', 60, 'sk', /dht ?11|\bdht\b|ky ?015/, '@dht', 'Havanın sıcaklığını ve nemini ölçer.'],
[3, 'DS18B20 sıcaklık sensörü', 50, 'k', /ds ?18b20|ky ?001/, 'to92:18B', 'Su geçirmez türü sıvıya da girer.'],
[3, 'LM35 sıcaklık sensörü', 50, 's', /lm ?35\b/, 'to92:35', 'Her derece için 10 milivolt verir.'],
[3, 'TMP36 sıcaklık sensörü', 60, 'a', /tmp ?36/, 'to92:36', 'Resmi Arduino setinin termometresi.'],
[3, 'Termistör', 5, 'k', /termistor|\bntc\b|ky ?013|ky ?028/, 'mercimek', 'Isındıkça direnci değişir.'],
[3, 'Basınç sensörü BMP280', 60, '', /bm[pe] ?[1-3]80|basinc (sensor|modul)/, 'basinc', 'Hava basıncından yüksekliği de bulur.'],
[3, 'İvme ve jiroskop MPU6050', 80, '', /mpu ?\d|jiro|gyro|ivme|adxl/, 'jiro', 'Eğim ve dönüşü ölçer.'],
[3, 'LDR ışık sensörü', 3, 'ask', /\bldr\b|fotodirenc|isik sensor|ky ?018/, 'ldr', 'Işık arttıkça direnci düşer.'],
[3, 'Fototransistör', 8, 's', /fototransistor|fotodiyot|ltr ?323|fotode/, 'irled:k', 'Işığı LDR\'den çok daha hızlı fark eder.'],
[3, 'Alev sensörü', 30, 'k', /alev (sensor|algila)|flame|ky ?026/, 'alev', 'Ateşin kızılötesi ışığını görür.'],
[3, 'Gaz sensörü MQ-2', 80, '', /\bmq ?\d|\bgaz\b|duman/, 'gaz:MQ', 'Duman ve yanıcı gaz algılar.'],
[3, 'Toprak nem sensörü', 30, '', /toprak.*(nem|sensor)|nem.*toprak/, 'toprak', 'Saksının suya ihtiyacı var mı söyler.'],
[3, 'Su seviye sensörü', 25, 's', /su seviye|hw ?038|yagmur/, 'toprak:s', 'Suyun ne kadar yükseldiğini ölçer.'],
[3, 'Ses sensörü', 30, 'sk', /ses (algila|sensor)|mikrofon|max ?4466|ky ?03[78]/, 'ses', 'Alkış ve gürültüyü duyar.'],
[3, 'Dokunma sensörü', 20, 'k', /dokunma|ttp ?223|touch|ky ?036/, 'dokun', 'Parmak değince çalışır.'],
[3, 'Nabız sensörü', 100, 'k', /nabiz|pulse sensor|max ?3010|ky ?039/, 'nabiz', 'Parmaktan kalp atışını okur.'],
[3, 'Hall manyetik sensör', 15, 'k', /\bhall\b|ky ?0(03|24|35)\b|a3144/, 'hall', 'Mıknatıs yaklaşınca haber verir.'],
[3, 'Reed kontak', 10, 'k', /\breed\b|ky ?02[15]\b/, 'reed', 'Mıknatısla kapanan cam anahtar.'],
[3, 'Eğim sensörü', 10, 'ask', /egim|\btilt|sw ?520|civali|ky ?0(17|20|27)\b/, 'egim', 'İçindeki bilye yatınca devreyi açar.'],
[3, 'Titreşim ve darbe sensörü', 20, 'k', /(titresim|darbe|vurma)( ve darbe)? ?(sensor|modul)|sw ?420|ky ?0(02|31)\b/, 'ses', 'Vurulunca ya da sallanınca haber verir.'],
[3, 'Optik kesici sensör', 20, 'k', /optik kes|foto ?kesici|ky ?010/, 'engel', 'Arasından geçen cismi sayar.'],
[3, 'Renk sensörü', 120, '', /renk (sensor|algila)|tcs ?\d/, 'renk', 'Cismin rengini okur.'],
[3, 'Ağırlık sensörü ve HX711', 120, '', /agirlik (sensor|olc)|load ?cell|hx ?711/, 'agirlik', 'Mutfak terazisinin içindeki parça.'],
[3, 'Akım sensörü ACS712', 70, '', /acs ?712|akim sensor|ina ?219/, 'akim', 'Devrenin ne kadar akım çektiğini ölçer.'],
[3, 'Parmak izi sensörü', 500, '', /parmak ?izi/, 'parmak', 'Parmak izini tanır, kapı kilidine uyar.'],
[3, 'Kamera modülü', 200, '', /kamera modul|ov ?[27]6/, 'kamera', 'Mikrodenetleyiciye görüntü verir.'],

[7, 'Breadboard güç modülü', 50, 's', /breadboard.*(guc|power|shield)|mb ?102/, 'voltaj', 'Breadboard\'a 5 ve 3,3 volt verir.'],
[7, 'Li-ion şarj modülü TP4056', 20, '', /tp ?4056|sarj (modul|devre)/, 'sarj:b', 'Lityum pili güvenle doldurur.'],
[7, 'Voltaj düşürücü LM2596', 50, '', /lm ?2596|\bbuck\b|(voltaj|gerilim) dusur|mp1584/, 'voltaj', 'Yüksek voltajı ayarlı olarak indirir.'],
[7, 'Voltaj yükseltici MT3608', 40, '', /mt ?3608|\bboost\b|(voltaj|gerilim) yukselt/, 'voltaj', 'Pil voltajını 5 volt ve üstüne çıkarır.'],
[7, 'Pil yuvası', 30, 's', /(pil|batarya) ?(yuva|yatag|kutu)/, 'yuva:4', 'Pilleri bir arada tutar.'],
[7, 'Pil başlığı', 8, 'a', /pil baslig|9v baslik|battery snap/, 'dokuz', '9 volt pili karta bağlar.'],
[7, 'Düğme pil CR2032', 20, '', /cr ?20\d\d|dugme pil|saat pili/, 'dugme', 'Saat ve kumandaların yassı pili.'],
[7, '9V pil', 60, '', /\b9 ?v(olt)? pil|6f22/, 'dokuz', 'Kolay ama çabuk biten pil.'],
[7, '18650 pil', 150, '', /18650|li ?ion/, '@pil', 'Şarj edilebilen güçlü pil.'],
[7, 'LiPo pil', 250, '', /\blipo\b|li ?po/, 'lipo', 'Drone\'ların hafif ve güçlü pili.'],
[7, 'Güneş paneli', 100, '', /gunes (panel|pil|hucre)|solar/, 'gunes', 'Işıktan elektrik üretir.'],
[7, 'Adaptör', 150, '', /adaptor/, 'adaptor', 'Prizdeki elektriği devreye uygun hale getirir.'],
[7, 'Kalem pil', 15, '', /\bpil\b|\bpiller|batarya/, 'kalem', 'Her evde bulunan 1,5 volt pil.'],

[8, 'Joystick modülü', 40, 'sk', /joystick|ky ?023/, 'joystick', 'Oyun kolu çubuğu, iki yönü okur.'],
[8, 'Döner encoder', 40, 'k', /encoder|enkoder|ky ?040/, 'encoder', 'Sonsuz dönen, tıklanan düğme.'],
[8, 'Tuş takımı 4x4', 50, 's', /tus takimi|keypad|4x[34]/, 'tus', 'Şifreli kilit yapmak için.'],
[8, 'Katı hal rölesi', 200, '', /kati hal|\bssr\b|solid state/, 'ssr', 'Sessiz çalışan elektronik röle.'],
[8, 'Röle modülü', 40, 'sk', /\brole|relay|ky ?019/, 'role', 'Küçük sinyalle büyük yükü açıp kapatır.'],
[8, 'Saat modülü DS3231', 80, 's', /ds ?3231|ds ?130[27]|\brtc\b|saat modul/, 'saat', 'Elektrik kesilse de saati unutmaz.'],
[8, 'Buton', 3, 'ask', /buton|push ?button|tact|ky ?004/, 'buton', 'Bas ve bırak. En basit giriş.'],
[8, 'Sürgülü anahtar', 8, '', /(surgulu|toggle|mikro|slide|on ?off) ?(anahtar|switch)/, 'anahtar', 'Açık ya da kapalı konumda kalır.'],
[8, 'Pin header', 10, 'a', /header|pin (serit|sira)|erkek pin|disi pin/, 'header', 'Kartlara bacak eklemek için, lehimlenir.'],
[8, 'Klemens', 8, '', /klemens|terminal blok/, 'klemens', 'Kabloyu vidayla sabitler.'],
[8, 'Entegre soketi', 5, '', /soket/, 'soket', 'Entegreyi lehimlemeden takıp çıkarırsın.'],
[8, 'Timsah kablo', 10, '', /timsah|krokodil/, 'timsah', 'Kıskaçlı kablo, geçici bağlantı için.'],
[8, 'USB kablo', 50, 'a', /usb.*kablo|kablo.*usb/, 'usb', 'Kartı bilgisayara bağlar.'],
[8, 'Jumper kablo', 2, 'as', /jumper|dupont/, '@kablo', 'Breadboard üstünde lehimsiz bağlantı.'],
[8, 'Delikli plaket', 25, '', /delikli|perfboard|pertinaks|plaket/, 'delikli', 'Devreyi lehimleyip kalıcı yapmak için.'],
[8, 'Breadboard', 60, 'as', /breadboard/, '@bread', 'Lehimsiz devre kurma tahtası.'],
[8, 'Isıyla daralan makaron', 5, '', /makaron|heat ?shrink/, 'makaron', 'Isıtınca büzülür, ek yerini korur.'],
[8, 'Mıknatıs', 10, '', /miknatis|neodyum/, 'miknatis', 'Hall sensörü ve reed kontağın eşi.'],

[2, 'MOSFET', 30, 'a', /mosfet|\birf|\birl|2n7000/, 'to220:FET', 'Büyük akımı az sinyalle açıp kapatır.'],
[2, 'Güç transistörü TIP120', 20, '', /\btip ?\d/, 'to220:TIP', 'Motor ve röle sürmek için.'],
[2, 'Transistör BC547', 2, '', /transistor|\bbc ?[35]\d\d|2n ?(2222|390)|s8050/, 'to92:NPN', 'Küçük bir akımla daha büyüğünü yönetir.'],
[2, 'Ayarlı regülatör LM317', 20, '', /lm ?317/, 'to220:317', 'İki dirençle istediğin voltajı ayarlarsın.'],
[2, 'Voltaj regülatörü 7805', 15, '', /78\d\d\b|79\d\d\b|regulator|ams ?1117/, 'to220:78', 'Çıkışta hep sabit voltaj verir.'],
[2, 'Zener diyot', 2, '', /zener/, 'diyot:z', 'Voltajı belli bir değerde tutar.'],
[2, 'Schottky diyot', 3, '', /schottky|1n ?58/, 'diyot:s', 'Hızlı ve az kayıplı diyot.'],
[2, 'Köprü diyot', 10, '', /kopru (diyot|dogrult)|\bkbp|db10\d/, 'kopru', 'Alternatif akımı doğruya çevirir.'],
[2, 'Diyot 1N4007', 1, 'a', /diyot|diode|1n ?4/, 'diyot:n', 'Akımı tek yöne geçirir.'],
[2, '555 zamanlayıcı', 8, '', /\bn?e? ?555\b/, 'dip:555', 'Yanıp sönme ve ses devrelerinin kalbi.'],
[2, 'Op-amp LM358', 8, '', /lm ?(358|324|741)|ua ?741|op ?amp/, 'dip:358', 'Zayıf sinyali büyütür ve karşılaştırır.'],
[2, 'Ses yükseltici LM386', 15, '', /lm ?386|pam ?8403|amfi/, 'dip:386', 'Hoparlörü duyulur seste çaldırır.'],
[2, '74HC595 kaydırmalı yazmaç', 10, 's', /74 ?h?c? ?595|kaydirmali/, 'dip:595', 'Üç bacakla sekiz LED yakarsın.'],
[2, 'Mantık kapısı entegresi', 12, '', /\b74\w{0,3} ?\d\d\b|\bcd ?40|mantik kapi/, 'dip:7400', 'Ve, veya, değil işlemlerini yapar.'],
[2, 'Optokuplör', 8, 'a', /opto|4n ?35|pc ?817/, 'dip:4N35', 'İki devreyi ışıkla konuşturup korur.'],
[2, 'ATmega328P', 250, '', /atmega/, 'buyukdip:328P', 'Arduino Uno\'nun beyni.'],
[2, 'EEPROM', 15, '', /eeprom|24 ?c \d|24c\d/, 'dip:24C', 'Elektrik kesilince unutmayan küçük hafıza.'],

[1, 'Trimpot', 5, '', /trimpot|trimmer/, 'trimpot', 'Tornavidayla ayarlanan küçük direnç.'],
[1, 'Potansiyometre', 15, 'as', /potansiyometre|\bpot\b/, 'pot', 'Döndürerek ayarlanan direnç.'],
[1, 'Direnç', .5, 'as', /direnc|resistor|\bohm\b/, '@res', 'Akımı sınırlar. LED\'i yanmaktan korur.'],
[1, 'Seramik kondansatör', 1, '', /(seramik|mercimek) kon|\d ?[np]f\b/, 'seramik', 'Küçük değerli, yönü olmayan kondansatör.'],
[1, 'Elektrolitik kondansatör', 3, 'a', /kondansator|kapasitor|\d ?uf\b/, '@cap', 'Elektriği depolar. Artı ucuna dikkat.'],
[1, 'Bobin', 8, '', /bobin|induktor|endukt/, 'bobin', 'Akımın değişmesine direnir.'],
[1, 'Kristal 16 MHz', 5, '', /^kristal( osilator)?$|kristal \d|\d ?mhz/, 'kristal', 'İşlemcinin kalp atışını verir.'],
[1, 'Sigorta', 3, '', /sigorta/, 'sigorta', 'Fazla akımda yanar, devreyi kurtarır.'],
[1, 'Buzzer', 10, 'ask', /buzzer|\bpiezo|ky ?0(06|12)\b/, 'buzzer', 'Bip sesi ve basit melodiler.'],
[1, 'Hoparlör', 30, '', /hoparlor|speaker/, 'hoparlor', 'Buzzer\'dan çok daha düzgün ses.'],
[4, 'LED', 1, 'ask', /\bleds?\b/, '@led', 'Işık veren diyot. Uzun bacak artı.'],
[8, 'Montaj kablosu', 5, 'a', /montaj kablo|zil teli|damarli|^kablo$/, 'tel', 'Lehim ve kalıcı bağlantı için tel.'],

[9, 'Multimetre', 380, '', /multimetre|avometre|olcu aleti/, '@metre', 'Voltaj, direnç ve kısa devre ölçer.'],
[9, 'Lehim teli', 100, '', /lehim ?tel|\blehim\b(?!.*pompa)/, 'lehim', 'Eriyip parçaları birbirine bağlar.'],
[9, 'Lehim pompası', 60, '', /lehim ?(pompa|emici|sokucu)/, 'emici', 'Yanlış lehimi çekip söker.'],
[9, 'Havya', 500, '', /havya/, '@havya', 'Lehimi eriten sıcak kalem.'],
[9, 'Yan keski', 150, '', /yan ?keski|kargaburun|\bpense/, '@pense', 'Fazla bacakları keser.'],
[9, 'Üçüncü el', 200, '', /ucuncu el|buyutec/, 'lens', 'Lehim yaparken parçayı tutar, büyütür.'],
[9, 'Ayarlı güç kaynağı', 2000, '', /guc kaynagi|power supply/, 'guckaynak', 'İstediğin voltajı ve akım sınırını verir.'],
[9, 'Lojik analizör', 250, '', /lojik analiz|logic analy/, 'analiz', 'Kabloda ne konuşulduğunu gösterir.'],
[9, 'Osiloskop', 4000, '', /osiloskop|oscilloscope/, 'osilo', 'Sinyalin şeklini ekrana çizer.']
].map(([g, name, price, sets, re, art, info], i) => ({ i, g, name, price, sets, re, art, info }));
  // "Telefon kılıfı" telefon, "Arduino kutusu" Arduino değildir: bu sözcükler geçiyorsa kart ve alet sayılmaz.
  const EXTRA =
    /kumanda|\bsarj|kilif|kablo|altlig|altlik|tutucu|tutacag|\bstand|\baski|adaptor|aparat|\bcanta|\bkutusu|\bkapag|\bpad\b|\bped\b|koruyucu|\bortusu|\banten|\bucu\b|\buclari\b|\bsungeri|\bpil(?!l\b)|\bbatarya|yedek parca|\bvidasi/;
  return {
    L,
    GRUP,
    SET,
    F,
    EXTRA,
    of: n => L.find(e => e.re.test(n) && !((e.g === 0 || e.g === 9) && EXTRA.test(n))),
  };
})();
