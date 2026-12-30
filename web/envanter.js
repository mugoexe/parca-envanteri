{
  const $ = i => document.getElementById(i);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const norm = s =>
    String(s ?? '')
      .toLocaleLowerCase('tr')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ı/g, 'i')
      .replace(/[-_]/g, '');
  const ICONS = [
    [
      /hc ?sr|mesafe|ultrason/,
      '<rect x="2" y="6" width="20" height="12" rx="1.5"/><circle cx="7.5" cy="12" r="3.2"/><circle cx="16.5" cy="12" r="3.2"/>',
    ],
    [
      /direnc|resistor|\bohm\b/,
      '<path d="M1.5 12h4M18.5 12h4"/><rect x="5.5" y="8.5" width="13" height="7" rx="2.5"/><path d="M9 8.5v7M12 8.5v7M15 8.5v7"/>',
    ],
    [/kondansator|kapasitor/, '<path d="M2 12h7.5M14.5 12H22M9.5 5v14M14.5 5v14"/>'],
    [/\bleds?\b/, '<path d="M7 14V9a5 5 0 0 1 10 0v5zM5.5 14h13M10 14v7M14 14v5"/>'],
    [
      /servo|motor/,
      '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M1.5 13H4M20 13h2.5M8 9V6.5h6V9M11 6.5V4M5.5 4h11"/>',
    ],
    [
      /kablo|jumper|\busb\b/,
      '<path d="M5 3v5M3 8h4v4H3zM5 12v3a4 4 0 0 0 7 2.6V8a3.5 3.5 0 0 1 7 0v4M17 12h4v4h-4zM19 16v5"/>',
    ],
    [
      /breadboard|delikli/,
      '<rect x="2" y="5" width="20" height="14" rx="1.5"/><path d="M2 12h20M6 8.5h.01M10 8.5h.01M14 8.5h.01M18 8.5h.01M6 15.5h.01M10 15.5h.01M14 15.5h.01M18 15.5h.01"/>',
    ],
    [
      /pil|batarya|lipo|18650/,
      '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10.5v3M6 10v4M10 10v4"/>',
    ],
    [
      /ekran|lcd|oled|tft/,
      '<rect x="2" y="4" width="20" height="16" rx="1.5"/><path d="M5 7h14v8H5zM8 17.7h.01M12 17.7h.01M16 17.7h.01"/>',
    ],
    [
      /sensor|dht|pir|\bldr\b/,
      '<rect x="6" y="3" width="12" height="13" rx="1.5"/><path d="M9 6.5h6M9 9.5h6M9 12.5h6M8 16v5M12 16v5M16 16v5"/>',
    ],
    [
      /arduino|raspberry|\buno\b|nano|mega/,
      '<path d="M3 5h16l2 2v12H3zM1.5 8H7v4H1.5zM11 14h7v2.5h-7zM11 8h.01M14 8h.01M17 8h.01"/>',
    ],
    [
      /esp|stm32|entegre|islemci|\bkart/,
      '<rect x="6" y="6" width="12" height="12" rx="1.5"/><path d="M9 6V3M12 6V3M15 6V3M9 21v-3M12 21v-3M15 21v-3M6 9H3M6 12H3M6 15H3M21 9h-3M21 12h-3M21 15h-3"/>',
    ],
  ];
  const TYPES = [
    'Mesafe sensörü',
    'Direnç',
    'Kondansatör',
    'LED',
    'Motor',
    'Kablo',
    'Breadboard',
    'Pil',
    'Ekran',
    'Sensör',
    'Geliştirme kartı',
    'Çip ve modül',
  ];
  const typeOf = p => {
    if (Canta.house(norm(p.name))) return -1;
    const f = t => ICONS.findIndex(([x]) => x.test(norm(t))),
      i = f(p.name);
    return i < 0 ? f(p.note) : i;
  };
  const svg = i =>
    `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[i]?.[1] ?? '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>'}</svg>`;
  const icon = p => svg(typeOf(p));
  // Fiyat girilmemişse kullanılan kaba tahminler (TL, tanesi)
  const EST = [60, 1, 3, 2, 150, 3, 80, 150, 250, 80, 500, 250],
    TIERS = [
      ['Sıradan', 0],
      ['Kullanışlı', 25],
      ['Nadir', 100],
      ['Destansı', 300],
      ['Efsanevi', 1000],
    ];
  // Parçanın kütüphanedeki karşılığı. Ev eşyaları önce gelir: klavye bir tuş takımı değildir.
  const libOf = p => {
    const n = norm(p.name),
      e = Kutup.of(n);
    return e && (e.g === 9 || !Canta.house(n)) ? e : undefined;
  };
  const known = p => typeof p.price === 'number' && p.price >= 0;
  const worth = p =>
    known(p)
      ? p.price
      : (libOf(p)?.price ??
        (/raspberry/.test(norm(p.name))
          ? 2500
          : /kalem pil|\baaa? pil/.test(norm(p.name))
            ? 15
            : (EST[typeOf(p)] ?? Canta.house(norm(p.name))?.[2] ?? 30)));
  const tier = p => TIERS.findLastIndex(t => worth(p) >= t[1]);
  const tl = n => n.toLocaleString('tr-TR', { maximumFractionDigits: n < 10 ? 2 : 0 }) + ' ₺';
  // Örnek görseller: Wikimedia Commons, küçültülüp kırpıldı. [ad kalıbı, dosya, eser, yapan, lisans, lisans adresi, sayfa]
  const PHOTOS = [
    [
      /keypad|tus takimi/,
      'img/tus.jpg',
      'Keypad arduino',
      'Goga504',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:Keypad_arduino.jpg',
    ],
    [
      /\bir alici|kizilotesi.*alici|ky022|vs1838|hx1838|tsop/,
      'img/iralici.jpg',
      'Ir mod HX1838',
      'Goga504',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:Ir_mod_HX1838.jpg',
    ],
    [
      /kumanda/,
      'img/kumanda.jpg',
      'Ir mod HX1838',
      'Goga504',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:Ir_mod_HX1838.jpg',
    ],
    [
      /\bir led|kizilotesi (led|verici)/,
      'img/irled.jpg',
      'IR led',
      'Mr.checker',
      'CC BY-SA 3.0',
      'https://creativecommons.org/licenses/by-sa/3.0',
      'https://commons.wikimedia.org/wiki/File:IR_led.jpg',
    ],
    [
      /dot ?matri|led ?matri|8x8|max7219/,
      'img/matris.jpg',
      'MFrey 8x8 LED Matrix',
      'MichaelFrey',
      'CC BY-SA 2.0 de',
      'https://creativecommons.org/licenses/by-sa/2.0/de/deed.en',
      'https://commons.wikimedia.org/wiki/File:MFrey_8x8_LED_Matrix.JPG',
    ],
    [
      /trafik/,
      'img/trafik.jpg',
      'ESP32-C3 with Traffic Light Module',
      'DavesCodeMusings',
      'CC0',
      'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
      'https://commons.wikimedia.org/wiki/File:ESP32-C3_with_Traffic_Light_Module.jpg',
    ],
    [
      /tm1637|(4|dort) ?haneli/,
      'img/segment4.jpg',
      'LED-7-Segment-Display',
      'RetroEditor',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:LED-7-Segment-Display.jpg',
    ],
    [
      /(7|yedi) ?segment/,
      'img/segment.jpg',
      'LED 7 Segment Display',
      'RetroEditor',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:LED_7_Segment_Display.jpg',
    ],
    [
      /\brgb led|ky016/,
      'img/rgb.jpg',
      'RGB LED 5mm',
      'Mister rf',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:RGB_LED_5mm.jpg',
    ],
    [
      /breadboard.*\bguc|guc.*breadboard/,
      'img/guc.jpg',
      'Flame detector (arduino)',
      'Georg Pik',
      'CC0',
      'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
      'https://commons.wikimedia.org/wiki/File:Flame_detector_(arduino).jpg',
    ],
    [
      /alev sensor|ates (algilayici|sensor)|flame/,
      'img/alev.jpg',
      'Flame detector (arduino)',
      'Georg Pik',
      'CC0',
      'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
      'https://commons.wikimedia.org/wiki/File:Flame_detector_(arduino).jpg',
    ],
    [
      /proto ?shield/,
      'img/proto.jpg',
      'Arduino Protoboard Shield',
      'Marlon J. Manrique',
      'CC BY-SA 2.0',
      'https://creativecommons.org/licenses/by-sa/2.0',
      'https://commons.wikimedia.org/wiki/File:Arduino_Protoboard_Shield.jpg',
    ],
    [
      /esp ?32 ?c3/,
      'img/esp32c3.jpg',
      'ESP32-C3 with Traffic Light Module from Above',
      'DavesCodeMusings',
      'CC0',
      'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
      'https://commons.wikimedia.org/wiki/File:ESP32-C3_with_Traffic_Light_Module_from_Above.jpg',
    ],
    [
      /pil (klips|baslig)/,
      'img/klips.jpg',
      '9 volt PP3 Battery Snap 1480343 4 5 HDR Enhancer',
      'Nevit Dilmen',
      'CC BY-SA 3.0',
      'https://creativecommons.org/licenses/by-sa/3.0',
      'https://commons.wikimedia.org/wiki/File:9_volt_PP3_Battery_Snap_1480343_4_5_HDR_Enhancer.jpg',
    ],
    [
      /\bdc motor(?!.*(surucu|reduktor))/,
      'img/motor.jpg',
      'Двигатели Mabuchi FA-130',
      'Monoklon',
      'CC BY-SA 3.0',
      'https://creativecommons.org/licenses/by-sa/3.0',
      'https://commons.wikimedia.org/wiki/File:%D0%94%D0%B2%D0%B8%D0%B3%D0%B0%D1%82%D0%B5%D0%BB%D0%B8_Mabuchi_FA-130.jpg',
    ],
    [
      /ds1302/,
      'img/saat.jpg',
      'DS1302',
      'Антон Пищулин',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:DS1302.jpg',
    ],
    [
      /hcsr ?501|\bpir\b|hareket sensor/,
      'img/pir.jpg',
      'Датчик руху верх',
      'Goga504',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:%D0%94%D0%B0%D1%82%D1%87%D0%B8%D0%BA_%D1%80%D1%83%D1%85%D1%83_%D0%B2%D0%B5%D1%80%D1%85.jpg',
    ],
    [
      /ky03[78]|ses sensor/,
      'img/ses.jpg',
      'SparkFun Sound Detector-2857',
      'Raimond Spekking',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:SparkFun_Sound_Detector-2857.jpg',
    ],
    [
      /hc ?sr ?04|ultrason|mesafe/,
      'img/hcsr04.jpg',
      'SparkFun HC-SR04 Ultrasonic-Sensor 13959-01a',
      'SparkFun',
      'CC BY 2.0',
      'https://creativecommons.org/licenses/by/2.0',
      'https://commons.wikimedia.org/wiki/File:SparkFun_HC-SR04_Ultrasonic-Sensor_13959-01a.jpg',
    ],
    [
      /\bservo/,
      'img/servo.jpg',
      'Tower Pro SG90 micro servo motor',
      'Suyash Dwivedi',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:Tower_Pro_SG90_micro_servo_motor.jpg',
    ],
    [
      /raspberry/,
      'img/raspberry.jpg',
      'Raspberry Pi 4 Model B - Side',
      'Laserlicht',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:Raspberry_Pi_4_Model_B_-_Side.jpg',
    ],
    [
      /esp ?8266|nodemcu/,
      'img/esp8266.jpg',
      'NodeMCU DevKit 1.0',
      'ArtyomSvn',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:NodeMCU_DevKit_1.0.jpg',
    ],
    [
      /\brole\b|\brelay/,
      'img/role.jpg',
      'SRD-05VDC-SL-C 5V one-channel relay module',
      'Suyash Dwivedi',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:SRD-05VDC-SL-C_5V_one-channel_relay_module.jpg',
    ],
    [
      /buton|\bbutton/,
      'img/buton.jpg',
      'Tactile switch micro button',
      'Mattia Luigi Nappi',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:Tactile_switch_micro_button.png',
    ],
    [
      /potansiyometre|\bpot\b/,
      'img/pot.jpg',
      'Potentiometer',
      'Iainf',
      'CC BY 2.5',
      'https://creativecommons.org/licenses/by/2.5',
      'https://commons.wikimedia.org/wiki/File:Potentiometer.jpg',
    ],
    [
      /\blcd\b|1602/,
      'img/lcd.jpg',
      'MELT 16x2 LCD alphanumeric display 04(DXO)',
      'Retired electrician',
      'CC0',
      'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
      'https://commons.wikimedia.org/wiki/File:MELT_16x2_LCD_alphanumeric_display_04(DXO).jpg',
    ],
    [
      /buzzer/,
      'img/buzzer.jpg',
      'Cjam-piezo-buzzer',
      'Andy Oakley',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:Cjam-piezo-buzzer.png',
    ],
    [
      /breadboard/,
      'img/breadboard.jpg',
      '400 points breadboard',
      'oomlout',
      'CC BY-SA 2.0',
      'https://creativecommons.org/licenses/by-sa/2.0',
      'https://commons.wikimedia.org/wiki/File:400_points_breadboard.jpg',
    ],
    [
      /jumper|dupont/,
      'img/jumper.jpg',
      'FF Jumper Wires',
      'oomlout',
      'CC BY-SA 2.0',
      'https://creativecommons.org/licenses/by-sa/2.0',
      'https://commons.wikimedia.org/wiki/File:FF_Jumper_Wires.jpg',
    ],
    [
      /18650/,
      'img/pil.jpg',
      'LiIon-18650-match',
      'Lead holder',
      'CC BY-SA 3.0',
      'https://creativecommons.org/licenses/by-sa/3.0',
      'https://commons.wikimedia.org/wiki/File:LiIon-18650-match.jpg',
    ],
    [
      /\bleds?\b/,
      'img/led.jpg',
      'LED Rainbow Pack - 5mm PTH 12903-01',
      'SparkFun Electronics',
      'CC BY 2.0',
      'https://creativecommons.org/licenses/by/2.0',
      'https://commons.wikimedia.org/wiki/File:LED_Rainbow_Pack_-_5mm_PTH_12903-01.jpg',
    ],
    [
      /kondansator|kapasitor/,
      'img/kondansator.jpg',
      'Electrolytic capacitors-P1090328',
      'Elcap',
      'CC0',
      'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
      'https://commons.wikimedia.org/wiki/File:Electrolytic_capacitors-P1090328.JPG',
    ],
    [
      /\besp ?32\b(?!.*(cam|c3|s2|s3))/,
      'img/esp32.jpg',
      'ESP32 Espressif ESP-WROOM-32 Dev Board',
      'Ubahnverleih',
      'CC0',
      'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
      'https://commons.wikimedia.org/wiki/File:ESP32_Espressif_ESP-WROOM-32_Dev_Board.jpg',
    ],
    [
      /dht ?11/,
      'img/dht11.jpg',
      'DHT11',
      'Georgeinza',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:DHT11.png',
    ],
    [
      /dht ?22|am2302/,
      'img/dht22.jpg',
      'DHT22-Temperatur-Sensor',
      'Ubahnverleih',
      'CC0',
      'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
      'https://commons.wikimedia.org/wiki/File:DHT22-Temperatur-Sensor.jpg',
    ],
    [
      /\bldr\b|fotodirenc/,
      'img/ldr.jpg',
      'Photoresistor 2',
      'oomlout',
      'CC BY-SA 2.0',
      'https://creativecommons.org/licenses/by-sa/2.0',
      'https://commons.wikimedia.org/wiki/File:Photoresistor_2.jpg',
    ],
    [
      /direnc|\bohm\b/,
      'img/direnc.jpg',
      'Resistors-various-01',
      'No machine-readable author provided. Movzx~commonswiki assumed (based on copyrig',
      'Public domain',
      '',
      'https://commons.wikimedia.org/wiki/File:Resistors-various-01.jpeg',
    ],
    [
      /transistor|bc547/,
      'img/transistor.jpg',
      'BC547 Transistor - 01',
      'Suyash Dwivedi',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:BC547_Transistor_-_01.jpg',
    ],
    [
      /\bnano\b/,
      'img/nano.jpg',
      'Arduino Nano',
      'David Mellis',
      'CC BY 2.0',
      'https://creativecommons.org/licenses/by/2.0',
      'https://commons.wikimedia.org/wiki/File:Arduino_Nano.jpg',
    ],
    [
      /28byj|step motor/,
      'img/step.jpg',
      '28BYJ-48 unipolar stepper motor with ULN2003 driver',
      'Kushagra Keshari',
      'CC BY-SA 4.0',
      'https://creativecommons.org/licenses/by-sa/4.0',
      'https://commons.wikimedia.org/wiki/File:28BYJ-48_unipolar_stepper_motor_with_ULN2003_driver.jpg',
    ],
    [
      /arduino uno|\buno\b/,
      'img/uno.jpg',
      'Arduino Uno - R3',
      'SparkFun Electronics from Boulder, USA',
      'CC BY 2.0',
      'https://creativecommons.org/licenses/by/2.0',
      'https://commons.wikimedia.org/wiki/File:Arduino_Uno_-_R3.jpg',
    ],
  ];
  const refOf = p =>
    PHOTOS.find(x => x[0].test(norm(p.name))) ??
    (typeOf({ name: p.name }) < 0 ? PHOTOS.find(x => x[0].test(norm(p.note))) : undefined);
  const pic = p => {
    const src = p.photo ? window.blobURL(p.photo) : refOf(p)?.[1];
    return src ? `<img class="pic" src="${esc(src)}" alt="" data-t="${typeOf(p)}">` : icon(p);
  };
  document.addEventListener(
    'error',
    e => {
      const t = e.target;
      if (t.matches?.('img.pic')) t.outerHTML = svg(+t.dataset.t);
    },
    true,
  );
  $('cred').innerHTML = PHOTOS.map(
    x =>
      `<li><a href="${esc(x[6])}">${esc(x[2])}</a>, ${esc(x[3])}, ${x[5] ? `<a href="${esc(x[5])}">${esc(x[4])}</a>` : esc(x[4])}</li>`,
  ).join('');
  const item = p => {
    const photo = p.photo ? window.blobURL(p.photo) : '',
      own = photo && photo !== 'data:,';
    return {
      id: p.id,
      name: p.name,
      norm: norm(p.name),
      type: typeOf(p),
      lib: libOf(p),
      t: tier(p),
      n: qty(p),
      price: (known(p) ? '' : '~') + tl(worth(p)),
      own,
      key: own ? p.photo : undefined,
      px: p.px,
      src: own ? photo : refOf(p)?.[1],
    };
  };
  let db = null,
    boxes = [],
    parts = [],
    projects = [],
    graves = [],
    gotB = false,
    gotP = false,
    gotJ = false,
    gotG = false,
    useId = null,
    buryId = null,
    sel = null,
    editId = null,
    boxId = null,
    timer = 0;
  const pend = {},
    busy = {};
  const boxOf = p => boxes.find(b => b.id === p.box);
  const qty = p => pend[p.id] ?? (Number(p.qty) || 0);
  let view = 'list',
    tf = null,
    heldId = null,
    shown = null;
  const loaded = () => gotB && gotP && gotJ && gotG;
  const usesOf = p => projects.map(j => [j, Number(j.items?.[p.id]) || 0]).filter(([, n]) => n > 0);
  const used = p => usesOf(p).reduce((a, [, n]) => a + n, 0);
  const free = p => Math.max(0, qty(p) - used(p));
  const where = p =>
    usesOf(p)
      .map(([j, n]) => `${n} tanesi ${j.name} projesinde`)
      .join(', ');
  const words = () => norm($('q').value).split(/\s+/).filter(Boolean);
  const textOf = p => {
    const b = boxOf(p);
    return [p.name, p.note, b?.name, b?.place, ...usesOf(p).map(([j]) => j.name)].join(' ');
  };
  // Aynı parça mı? Boşluk, tire, büyük harf farkı önemsiz; iki rakam arasındaki boşluk önemli (3 5 ile 35 aynı değil).
  const key = s =>
    norm(s)
      .trim()
      .replace(/\s+/g, (m, i, t) => (/\d/.test(t[i - 1]) && /\d/.test(t[i + m.length]) ? ' ' : ''));
  // w sözcüğü, t sözcüğünün başına kaç harf hatası uzakta? (eksik, fazla, yanlış ya da yer değiştirmiş harf)
  function typo(w, t) {
    let a = null,
      b = Array.from({ length: t.length + 1 }, (_, j) => j);
    for (let i = 1; i <= w.length; i++) {
      const c = [i];
      for (let j = 1; j <= t.length; j++) {
        c[j] = Math.min(b[j] + 1, c[j - 1] + 1, b[j - 1] + (w[i - 1] !== t[j - 1]));
        if (i > 1 && j > 1 && w[i - 1] === t[j - 2] && w[i - 2] === t[j - 1])
          c[j] = Math.min(c[j], a[j - 2] + 1);
      }
      a = b;
      b = c;
    }
    return Math.min(...b);
  }
  const nums = s => s.replace(/\D+/g, ' ').trim();
  // Önce birebir arar. Hiç sonuç yoksa yazım hatasını hoş görür ve en yakınları verir; rakamlar hep birebir tutmalı.
  function find(list, text, w) {
    if (!w.length) return { hits: list, near: false };
    const rows = list.map(o => [o, norm(text(o))]),
      has = (t, x) => t.includes(x) || (/[a-z]\d|\d[a-z]/.test(x) && t.replace(/\s+/g, '').includes(x)),
      hits = rows.filter(([, t]) => w.every(x => has(t, x))).map(r => r[0]);
    if (hits.length) return { hits, near: false };
    const sc = rows.map(([o, t]) => {
        const ts = t.split(/[^a-z0-9]+/).filter(Boolean);
        let sum = 0;
        for (const x of w) {
          if (has(t, x)) continue;
          const max = x.length < 4 ? 0 : x.length < 7 ? 1 : 2;
          let d = 9;
          if (max) for (const y of ts) if (nums(x) === nums(y)) d = Math.min(d, typo(x, y));
          if (d > max) return [o, 99];
          sum += d;
        }
        return [o, sum];
      }),
      best = Math.min(99, ...sc.map(s => s[1]));
    return { hits: best < 99 ? sc.filter(s => s[1] === best).map(s => s[0]) : [], near: best < 99 };
  }

  function toast(msg, undo) {
    const t = $('toast'),
      b = t.lastElementChild;
    t.firstElementChild.textContent = msg;
    b.hidden = !undo;
    b.onclick = () => {
      t.hidden = true;
      undo?.();
    };
    t.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => (t.hidden = true), undo ? 8000 : 4000);
  }
  async function save(fn) {
    if (!db) {
      toast('Kayıt bağlantısı yok, değişiklik kaydedilmedi.');
      return false;
    }
    try {
      await fn();
      return true;
    } catch (e) {
      console.error(e);
      toast('Kaydedilemedi. Tekrar dene.');
      return false;
    }
  }
  const data = o => {
    const { id, ...d } = o;
    return d;
  };

  $('libSel').innerHTML = [
    ['', 'Hepsi'],
    ...Object.entries(Kutup.SET),
    ...Kutup.GRUP.map((g, i) => ['g' + i, g]),
  ]
    .map(([v, n]) => `<option value="${v}" data-n="${esc(n)}">${esc(n)}</option>`)
    .join('');
  $('libSel').onchange = () => render();
  const isElec = p => !!libOf(p) || !!refOf(p) || Canta.elec(norm([p.name, p.note].join(' ')), typeOf(p));
  function renderCol(hits) {
    const own = parts.filter(p => qty(p) > 0),
      sum = own.reduce((a, p) => a + worth(p) * qty(p), 0),
      est = own.some(p => !known(p)),
      have = new Set(parts.map(libOf).filter(Boolean));
    $('sVal').textContent = (est ? '~' : '') + tl(Math.round(sum));
    $('sValT').textContent = est ? 'tahmini' : 'toplam';
    $('sKind').textContent = parts.length;
    $('sType').textContent = `${have.size}/${Kutup.L.length}`;
    $('tiers').innerHTML = TIERS.map(
      ([n, m], i) =>
        `<button class="t${i}" data-k="t-${i}" data-tier="${i}" aria-pressed="${tf === i}" title="Tanesi ${m} ₺ ve üstü">${n}<small>${parts.filter(p => tier(p) === i).length}</small></button>`,
    )
      .reverse()
      .join('');
    const vis = hits
        .filter(p => tf === null || tier(p) === tf)
        .sort((a, b) => worth(b) - worth(a) || a.name.localeCompare(b.name, 'tr')),
      w = words(),
      ids = {
        ...Object.fromEntries(Object.keys(Kutup.SET).map(k => [k, e => e.sets.includes(k)])),
        ...Object.fromEntries(Kutup.GRUP.map((_, i) => ['g' + i, e => e.g === i])),
      },
      pick = w.length ? null : ids[$('libSel').value];
    const miss =
        tf === null
          ? Kutup.L.filter(
              e =>
                !have.has(e) && (!pick || pick(e)) && w.every(x => norm(e.name + ' ' + e.info).includes(x)),
            )
              .sort((a, b) => a.g - b.g)
              .map(e => ({ id: 'yok-' + e.i, miss: true, lib: e, name: e.name }))
          : [],
      el = vis.filter(isElec),
      ev = vis.filter(p => !isElec(p)),
      items = [...el.map(item), ...ev.map(item), ...miss];
    shown = items.some(x => x.id === heldId) ? heldId : (items[0]?.id ?? null);
    const cell = x =>
        `<button data-hold="${esc(x.id)}" data-k="h-${esc(x.id)}" aria-pressed="${x.id === shown}" title="${esc(x.miss ? x.name + ' (henüz yok)' : x.name)}" aria-label="${esc(x.miss ? x.name + ', henüz yok' : `${x.name}, ${x.n} adet, ${TIERS[x.t][0]}`)}"><canvas data-slot="${esc(x.id)}"></canvas></button>`,
      part = (t, l) => (l.length ? `<h3>${t}</h3><div class="slots">${l.map(cell).join('')}</div>` : '');
    $('slots').innerHTML =
      part('Elektronik', items.slice(0, el.length)) +
        part('Diğer eşyalar', items.slice(el.length, el.length + ev.length)) ||
      (tf === null && !w.length
        ? ''
        : `<p class="hint">${w.length ? 'Çantanda böyle bir parça yok.' : 'Burada bir şey yok.'}</p>`);
    $('lib').hidden = tf !== null || (w.length > 0 && !miss.length);
    $('libPick').hidden = w.length > 0;
    for (const o of $('libSel').options) {
      const f = ids[o.value] ?? (() => true),
        l = Kutup.L.filter(f);
      o.textContent = `${o.dataset.n} (${l.filter(e => have.has(e)).length}/${l.length})`;
    }
    $('libSlots').innerHTML =
      Kutup.GRUP.map((g, i) =>
        part(
          g,
          miss.filter(x => x.lib.g === i),
        ),
      ).join('') || '<p class="hint">Hepsini buldun. Tebrikler!</p>';
    const h = items.find(x => x.id === shown),
      p = parts.find(x => x.id === shown);
    $('held').hidden = !h;
    if (h) {
      $('heldCard').setAttribute('aria-label', h.name + ' kartı');
      $('heldInfo').textContent = h.miss
        ? [
            h.name,
            h.lib.info,
            `Fiyatı kabaca ${tl(h.lib.price)}`,
            h.lib.sets ? 'Şu setlerden çıkar: ' + [...h.lib.sets].map(k => Kutup.SET[k]).join(', ') : '',
          ]
            .filter(Boolean)
            .join('\n')
        : [
            TIERS[h.t][0],
            h.lib?.info ?? '',
            `Yeri: ${boxOf(p)?.name ?? 'kutusuz'}${boxOf(p)?.place ? ', ' + boxOf(p).place : ''}`,
            used(p) ? where(p) : '',
            p.note ?? '',
          ]
            .filter(Boolean)
            .join('\n');
      $('heldBox').hidden = h.miss || !boxOf(p);
      $('heldEdit').hidden = !!h.miss;
      $('heldWant').hidden = $('heldHave').hidden = !h.miss;
    }
    Canta.show($('col'), $('heldCard'), items, shown);
  }
  const slim = matchMedia('(max-width:760px)'),
    dock = () => {
      if (slim.matches) $('cardIn').append($('heldIn'));
      else {
        $('held').append($('heldIn'));
        if ($('dCard').open) $('dCard').close();
      }
    };
  slim.addEventListener('change', dock);
  function hold(id) {
    heldId = id;
    render();
    if (slim.matches) {
      $('dCard').showModal();
      dispatchEvent(new Event('scroll'));
    }
  }
  const VIEWS = {
    kutular: ['vList', 'inv'],
    koleksiyon: ['vCol', 'col'],
    projeler: ['vProj', 'proj'],
    alisveris: ['vShop', 'shop'],
    mezarlik: ['vGrave', 'grave'],
  };
  function route() {
    const v = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'kutular';
    for (const [k, [t, x]] of Object.entries(VIEWS)) {
      $(x).hidden = k !== v;
      $(t).setAttribute('aria-pressed', k === v);
    }
    render();
  }
  // [ad, hazır mezar yazısı, bir dahakine öğüt]
  const CAUSES = [
    [
      'Ters polarite',
      'Artıyı eksi sandılar.',
      'Kabloyu takmadan önce artı ve eksi uçlarına bir kez daha bak.',
    ],
    [
      'Fazla voltaj',
      'Dayanır dediler.',
      'Bağlamadan önce parçanın çalışma voltajına bak. 3,3 voltluk parçaya 5 volt verme.',
    ],
    [
      'Kısa devre',
      'Bir anlık temas, sonsuz sessizlik.',
      'Enerji vermeden önce multimetreyle kısa devre kontrolü yap.',
    ],
    ['Aşırı ısı', 'Havyanın altında biraz fazla kaldı.', 'Havyayı bacakta birkaç saniyeden uzun tutma.'],
    ['Statik elektrik', 'Halıdan geldi, kimse görmedi.', 'Parçaya dokunmadan önce topraklı bir metale değ.'],
    ['Düştü, kırıldı', 'Masanın kenarını çok severdi.', 'Çalışırken parçaları kenarlı bir tepside tut.'],
    ['Gizemli ölüm', 'Dün çalışıyordu.', 'Son çalıştığından beri neyi değiştirdiğini not et.'],
  ];
  function renderProj(w) {
    const list = find(
      projects,
      j => [j.name, ...parts.filter(p => j.items?.[p.id]).map(p => p.name)].join(' '),
      w,
    ).hits;
    $('jHead').textContent = projects.length ? `${projects.length} proje` : 'Projeler';
    $('projs').innerHTML =
      list
        .map(j => {
          const j1 = esc(j.id),
            its = parts.filter(p => j.items?.[p.id] > 0);
          return `<article class="proj"><header><h3>${esc(j.name)}</h3><button class="text" data-act="undo" data-j="${j1}">Projeyi sök</button></header><ul>${its.map(p => `<li><button class="ic" data-edit="${esc(p.id)}" aria-label="${esc(p.name)} bilgileri">${pic(p)}</button><div><div class="nm">${esc(p.name)}</div><div class="nt">${j.items[p.id]} adet, yeri ${esc(boxOf(p)?.name ?? 'kutusuz')}</div></div><button class="text" data-act="back" data-j="${j1}" data-p="${esc(p.id)}">Kutuya koy</button></li>`).join('') || '<li style="display:block" class="nt">Bu projede parça yok.</li>'}</ul><button data-act="addto" data-j="${j1}">Parça ekle</button></article>`;
        })
        .join('') ||
      `<p class="hint">${projects.length ? 'Aramayla eşleşen proje yok.' : 'Bir projede kullandığın parçaları buraya ayır. Böylece listede kaç tanesinin gerçekten boşta olduğunu görürsün.'}</p>`;
  }
  let botLines = [''],
    botAt = 0;
  const sayBot = () => {
    const t = botLines[botAt % botLines.length];
    if ($('botSay').textContent !== t) $('botSay').textContent = t;
  };
  $('botNext').onclick = () => {
    botAt = (botAt + 1) % botLines.length;
    sayBot();
  };
  Mezar.face($('botFace'));
  function renderGrave(w) {
    const list = find(graves, g => [g.name, g.cause, g.epitaph].join(' '), w).hits;
    const n = graves.reduce((a, g) => a + (+g.n || 1), 0),
      loss = graves.reduce((a, g) => a + worth(g) * (+g.n || 1), 0),
      c = {};
    graves.forEach(g => (c[g.cause] = (c[g.cause] ?? 0) + (+g.n || 1)));
    const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0],
      tip = CAUSES.find(x => x[0] === top?.[0])?.[2];
    const loves = [...graves].sort((a, b) => (b.f || 0) - (a.f || 0))[0],
      g0 = graves[0],
      money = (graves.every(known) ? '' : '~') + tl(Math.round(loss));
    botLines = n
      ? [
          `En çok can alan: ${top[0]} (${top[1]}). ${tip ?? ''}`,
          `Son gelen ${g0.name}. Ölüm sebebi: ${g0.cause}.`,
          ...(loves.f > 0
            ? [`En çok ziyaret edilen ${loves.name}. ${loves.f} kez saygı duruldu.`]
            : ['Kimse F basmamış. Çiçekler F basınca açıyor.']),
          `Toprağa giden: ${money}. Küreğim bile daha ucuzdu.`,
        ]
      : [
          'Mezarcı benim. Burada henüz işim yok, ne güzel.',
          'Bir parça yanarsa parçayı açıp "Yandı, gömelim" de. Gerisi bende.',
        ];
    sayBot();
    $('scene').setAttribute('aria-label', `Piksel gece mezarlığı. Tabelada ${n} kayıp, ${money} yazıyor.`);
    $('stones').className = list.length ? 'stones' : '';
    $('stones').innerHTML = list.length
      ? list
          .map(g => {
            const i = esc(g.id),
              full = g.n > 1 ? `${g.name} ×${g.n}` : g.name;
            return `<div class="gr"><canvas data-stone="${i}" role="img" aria-label="${esc(full)} mezarı"></canvas><div class="tomb">${Mezar.cut(full) ? `<b>${esc(full)}</b>` : ''}<span>${esc(g.date)}</span><span>${esc(g.cause)}</span>${g.epitaph ? `<q>${esc(g.epitaph)}</q>` : ''}</div><div class="gact"><button class="f" data-act="f" data-g="${i}" data-k="f-${i}" aria-label="Saygı duruşu, ${esc(g.f || 0)}">F bas ${esc(g.f || '')}</button><button data-act="revive" data-g="${i}">Dirilt</button><button data-act="raze" data-g="${i}">Kaldır</button></div></div>`;
          })
          .join('')
      : `<p class="peace">${n ? 'Aramayla eşleşen mezar yok.' : 'Bütün parçalar hayatta.'}</p>`;
    Mezar.show(
      $('stones'),
      $('scene'),
      list.map(g => ({
        id: g.id,
        name: g.name,
        n: +g.n || 1,
        cause: g.cause,
        type: typeOf(g),
        tier: tier(g),
        f: +g.f || 0,
        at: g.at || 0,
      })),
      { n, loss: money },
    );
  }
  function render() {
    if (!loaded()) return;
    const w = words(),
      { hits, near } = find(parts, textOf, w),
      act = document.activeElement?.dataset?.k;
    // Yalnız açık olan bölüm çizilir; route() bölüm değişince yeniden çizer.
    if (!$('col').hidden) renderCol(hits);
    if (!$('proj').hidden) renderProj(w);
    const need = toBuy();
    $('shopN').textContent = need.length;
    $('shopN').hidden = !need.length;
    if (!$('shop').hidden) renderShop(need, w);
    if (!$('grave').hidden) renderGrave(w);
    if ($('inv').hidden) {
      focusBack(act);
      return;
    }
    $('boxes').innerHTML = boxes
      .map(b => {
        const mine = parts.filter(p => p.box === b.id),
          h = w.length ? mine.filter(p => hits.includes(p)) : [];
        const show = [...h, ...mine.filter(p => !h.includes(p))],
          over = show.length > 8,
          vis = show.slice(0, over ? 7 : 8);
        const cells = vis.map(
          p => `<i class="${h.includes(p) ? 'hit' : ''}" title="${esc(p.name)}">${pic(p)}</i>`,
        );
        if (over) cells.push(`<i>+${show.length - 7}</i>`);
        while (cells.length < 8) cells.push('<i></i>');
        return `<div class="box ${(w.length && !h.length) || (sel && sel !== b.id) ? 'dim' : ''} ${sel === b.id ? 'sel' : ''}">
<button class="lid" data-k="lid-${esc(b.id)}" data-sel="${esc(b.id)}" aria-pressed="${sel === b.id}" aria-label="${esc(b.name)}, ${mine.length} çeşit"><div class="tray">${cells.join('')}</div><div class="cap"><span>${esc(b.name)}</span><small>${mine.length ? mine.length + ' çeşit' : 'Boş'}</small></div></button>
<button class="text place" data-k="place-${esc(b.id)}" data-box="${esc(b.id)}">${b.place ? esc(b.place) : 'Evdeki yerini yaz'}</button></div>`;
      })
      .join('');
    const rows = hits.filter(p => !sel || p.box === sel);
    $('head').textContent = w.length
      ? rows.length
        ? near
          ? `Tam eşleşme yok, benzer ${rows.length} sonuç`
          : `${rows.length} sonuç`
        : 'Bulunamadı'
      : sel
        ? `${boxes.find(b => b.id === sel)?.name ?? ''} içinde ${rows.length} çeşit`
        : `Toplam ${rows.length} çeşit parça`;
    $('all').hidden = !w.length && !sel;
    $('sample').hidden = !parts.some(p => p.sample);
    $('list').innerHTML =
      rows
        .map(p => {
          const b = boxOf(p),
            q = qty(p),
            i = esc(p.id);
          return `<li class="${q ? '' : 'zero'} ${w.length ? 'found' : ''}"><button class="ic" data-edit="${i}" data-k="i-${i}" aria-label="${esc(p.name)} fotoğrafı ve bilgileri">${pic(p)}</button><div><div class="nm">${esc(p.name)}</div>${p.note ? `<div class="nt">${esc(p.note)}</div>` : ''}${used(p) ? `<div class="nt used">${free(p) ? free(p) + ' boşta' : 'Boşta yok'}, ${esc(where(p))}</div>` : ''}</div>
<span class="loc">${esc(b?.name ?? 'Kutusuz')}</span>
<div class="qty"><button data-k="m-${i}" data-step="-1" data-id="${i}" aria-label="${esc(p.name)} azalt" ${q > used(p) ? '' : 'disabled'}>−</button><span>${q || 'Bitti'}</span><button data-k="p-${i}" data-step="1" data-id="${i}" aria-label="${esc(p.name)} artır">+</button></div>
<button class="text edit" data-k="e-${i}" data-edit="${i}">Düzenle</button></li>`;
        })
        .join('') ||
      `<li class="empty">${w.length ? 'Bu aramayla eşleşen parça yok. Adının bir kısmını yazmayı dene.' : 'Henüz parça yok. Bir kutuyu aç, içindekileri "Parça ekle" ile alt alta yaz.'}</li>`;
    focusBack(act);
  }
  const focusBack = k => {
    if (k && document.activeElement?.dataset?.k !== k)
      [...document.querySelectorAll('[data-k]')].find(e => e.dataset.k === k)?.focus({ preventScroll: true });
  };

  /* Alışveriş. Azalan parçalar kendiliğinden listededir; kayıt (shop/...) yalnız adet elle değişince ya da elle eklenince açılır. */
  let shop = [],
    buyFor = null;
  const pb = {},
    pbT = {};
  const low = p => (typeof p.min === 'number' ? free(p) < p.min : qty(p) === 0);
  const want = p => Math.max(1, (typeof p.min === 'number' ? p.min : 1) - free(p));
  function toBuy() {
    const m = new Map();
    for (const s of shop) {
      const p = parts.find(x => x.id === s.part) ?? twin(s.name ?? ''),
        k = p ? 'p-' + p.id : 'n-' + key(s.name),
        r = m.get(k);
      if (r) {
        r.n += +s.n || 1;
        r.docs.push(s);
      } else m.set(k, { k, p, name: p?.name ?? s.name ?? '', n: +s.n || 1, docs: [s], at: s.at || 0 });
    }
    for (const p of parts)
      if (low(p) && !m.has('p-' + p.id))
        m.set('p-' + p.id, { k: 'p-' + p.id, p, name: p.name, n: want(p), docs: [], at: 0 });
    const l = [...m.values()];
    for (const r of l) if (pb[r.k] !== undefined) r.n = pb[r.k];
    return l.sort((a, b) => !!b.p - !!a.p || a.name.localeCompare(b.name, 'tr'));
  }
  const cost = r => worth(r.p ?? { name: r.name }) * r.n;
  function renderShop(all, w) {
    const l = find(all, r => r.name + ' ' + (r.p?.note ?? ''), w).hits;
    $('sHead').textContent = all.length ? `${all.length} çeşit alınacak` : 'Alışveriş listesi';
    $('shopCopy').hidden = !all.length;
    $('shopL').innerHTML =
      l
        .map(r => {
          const k = esc(r.k),
            p = r.p,
            lo = p && low(p);
          return `<li><${p ? `button class="ic" data-edit="${esc(p.id)}" aria-label="${esc(r.name)} bilgileri"` : 'span class="ic"'}>${pic(p ?? { name: r.name })}</${p ? 'button' : 'span'}><div><div class="nm">${esc(r.name)}</div><div class="nt ${lo ? 'low' : ''}">${!p ? 'Envanterde yok' : !qty(p) ? 'Bitti' : `${free(p)} boşta${typeof p.min === 'number' && lo ? `, sınır ${p.min}` : ''}`}</div></div>
<div class="qty"><button data-act="want" data-r="${k}" data-n="-1" data-k="sm-${k}" aria-label="${esc(r.name)} alınacak adedi azalt" ${r.n > 1 ? '' : 'disabled'}>−</button><span>${r.n}</span><button data-act="want" data-r="${k}" data-n="1" data-k="sp-${k}" aria-label="${esc(r.name)} alınacak adedi artır">+</button></div>
<button class="got" data-act="got" data-r="${k}">Aldım</button><button class="text off" data-act="drop" data-r="${k}" ${lo ? 'title="Yeniden istersen parçayı düzenleyip sınır yaz"' : ''}>${lo ? 'Hatırlatma' : 'Çıkar'}</button></li>`;
        })
        .join('') ||
      `<li class="empty">${all.length ? 'Aramayla eşleşen bir şey yok.' : 'Alınacak bir şey yok. Biten parçalar buraya kendiliğinden gelir. Bitmeden haber almak için parçayı düzenleyip bir sınır yaz.'}</li>`;
    const guess = all.some(r => !known(r.p ?? {}));
    $('shopSum').textContent = all.length
      ? `${guess ? 'Tahmini' : 'Toplam'} tutar: ${guess ? '~' : ''}${tl(Math.round(all.reduce((a, r) => a + cost(r), 0)))}`
      : '';
  }
  // r satırının adedini n yapar; aynı şeye ait birden çok kayıt varsa tekine indirir.
  const wantOps = (r, n) => [
    [
      'shop/' + (r.docs[0]?.id ?? (r.p ? 'p-' + r.p.id : crypto.randomUUID())),
      {
        ...(r.docs[0] ? data(r.docs[0]) : { at: Date.now() }),
        name: r.name,
        ...(r.p ? { part: r.p.id } : {}),
        n,
      },
    ],
    ...r.docs.slice(1).map(s => ['shop/' + s.id, null]),
  ];
  const back4 = r => r.docs.map(s => ['shop/' + s.id, data(s)]);
  function step(r, d) {
    const k = r.k,
      v = (pb[k] = Math.max(1, Math.min(99999, r.n + d)));
    render();
    clearTimeout(pbT[k]);
    pbT[k] = setTimeout(async () => {
      const c = toBuy().find(x => x.k === k);
      if (c) await save(() => db.many(wantOps(c, v)));
      if (pb[k] === v) delete pb[k];
      render();
    }, 350);
  }
  async function shopAct(d) {
    const r = toBuy().find(x => x.k === d.r);
    if (!r) return;
    if (d.act === 'want') return step(r, +d.n);
    clearTimeout(pbT[r.k]);
    delete pb[r.k];
    const p = r.p,
      gone = r.docs.map(s => ['shop/' + s.id, null]);
    if (d.act === 'got') {
      if (!p) {
        buyFor = r;
        openAdd(`${r.name} x${r.n}`);
        return;
      }
      while (busy[p.id]) await sleep(80);
      const c = parts.find(x => x.id === p.id);
      if (!c) return;
      const to = qty(c) + r.n;
      if (await save(() => db.many([['parts/' + c.id, { ...data(c), qty: to }], ...gone])))
        toast(`${c.name}: ${to} adet oldu. Yeri: ${boxOf(c)?.name ?? 'kutusuz'}.`, () => {
          const q = parts.find(x => x.id === c.id);
          return (
            q &&
            save(() =>
              db.many([['parts/' + q.id, { ...data(q), qty: Math.max(used(q), qty(q) - r.n) }], ...back4(r)]),
            )
          );
        });
    } else if (d.act === 'drop') {
      const lo = p && low(p),
        was = p?.min;
      if (lo) while (busy[p.id]) await sleep(80);
      const set = v => {
        const q = parts.find(x => x.id === p.id);
        if (!q) return [];
        const n = data(q);
        if (v === undefined) delete n.min;
        else n.min = v;
        return [['parts/' + q.id, n]];
      };
      if (await save(() => db.many([...(lo ? set(0) : []), ...gone])))
        toast(lo ? `${r.name} azalınca artık hatırlatılmayacak.` : `${r.name} listeden çıktı.`, () =>
          save(() => db.many([...(lo ? set(was) : []), ...back4(r)])),
        );
    }
  }
  async function addShop(name, n) {
    const p = twin(name),
      k = p ? 'p-' + p.id : 'n-' + key(name),
      r = toBuy().find(x => x.k === k),
      had = r?.docs.length;
    if (await save(() => db.many(wantOps(r ?? { p, name: p?.name ?? name, docs: [] }, had ? r.n + n : n)))) {
      toast(`${p?.name ?? name} alışveriş listesinde: ${had ? r.n + n : n} adet.`);
      return true;
    }
  }

  async function flush(id) {
    if (busy[id]) return;
    busy[id] = true;
    while (pend[id] !== undefined) {
      const v = pend[id];
      await new Promise(r => setTimeout(r, 350));
      if (pend[id] !== v) continue;
      const old = parts.find(x => x.id === id),
        wasLow = old && low({ ...old, id: old.id + '?', qty: (Number(old.qty) || 0) - used(old) });
      const ok = await save(() => db.doc('parts/' + id).update({ qty: v }));
      if (ok) {
        const p = parts.find(x => x.id === id);
        if (p) {
          p.qty = v;
          if (!wasLow && low(p) && pend[id] === v)
            toast(`${p.name} ${v ? `azaldı, ${free(p)} boşta kaldı` : 'bitti'}. Alışveriş listesine girdi.`);
        }
      }
      if (!ok || pend[id] === v) delete pend[id];
    }
    busy[id] = false;
    render();
  }
  function parse(t) {
    return t
      .split('\n')
      .map(s => s.trim().replace(/^[-*•]\s+/, ''))
      .filter(Boolean)
      .map(s => {
        const o = {},
          f = s.match(/^(.+?)[\s,]+(\d{1,7}(?:[.,]\d{1,2})?)\s*(?:tl|₺|lira)$/i);
        if (f) {
          s = f[1];
          o.price = +f[2].replace(',', '.');
        }
        let m = s.match(/^(\d{1,5})\s*(?:x|adet|tane)\s+(.+)$/i);
        if (m) return { ...o, name: m[2].slice(0, 120), qty: +m[1] };
        m = s.match(/^(.+?)\s+(?:x\s*(\d{1,5})|(\d{1,5})\s*(?:x|adet|tane))$/i);
        if (m) return { ...o, name: m[1].slice(0, 120), qty: +(m[2] ?? m[3]) };
        return { ...o, name: s.slice(0, 120), qty: 1 };
      });
  }
  // Yazılanları ayırır: add yeni kayıt olacaklar, more var olan kaydın adedine eklenecekler.
  const twin = (name, box) =>
    parts
      .filter(p => key(p.name) === key(name))
      .sort((a, b) => (b.box === box) - (a.box === box) || qty(b) - qty(a))[0];
  function plan(r, box, sum) {
    if (!sum) return { add: r, more: [] };
    const m = new Map();
    for (const x of r) {
      const k = key(x.name),
        o = m.get(k);
      if (o) {
        o.qty += x.qty;
        if (x.price !== undefined) o.price = x.price;
      } else m.set(k, { ...x });
    }
    const add = [],
      more = [];
    for (const x of m.values()) {
      const p = twin(x.name, box);
      p ? more.push({ p, n: x.qty, price: x.price }) : add.push(x);
    }
    return { add, more };
  }
  function info() {
    const r = parse($('aText').value),
      box = $('aBox').value,
      all = plan(r, box, true),
      same = r.length > all.add.length;
    $('aSumL').hidden = !same;
    const { add, more } = same && $('aSum').checked ? all : { add: r, more: [] },
      n = add.reduce((a, x) => a + x.qty, 0);
    $('aInfo').textContent = !r.length
      ? 'Sonuna adet ve tane fiyatı ekleyebilirsin: ESP32 x2 250tl. İkisi de isteğe bağlı.'
      : [
          add.length ? `${add.length} çeşit, ${n} adet eklenecek.` : '',
          more.length
            ? `Zaten var: ${more.map(({ p, n }) => `${p.name} (${boxOf(p)?.name ?? 'kutusuz'}), ${qty(p)} iken ${qty(p) + n} olacak`).join('; ')}.`
            : all.more.length
              ? `Zaten var: ${all.more.map(({ p }) => `${p.name} (${boxOf(p)?.name ?? 'kutusuz'})`).join(', ')}. İkinci kez kaydedilecek.`
              : '',
        ]
          .filter(Boolean)
          .join(' ');
  }
  // Aynı addaki kayıtları p içinde toplar; projelerdeki ve mezarlıktaki bağları da taşır.
  const twinsOf = p => parts.filter(x => x.id !== p.id && key(x.name) === key(p.name));
  async function mergeTwins(id) {
    while (parts.some(x => busy[x.id])) await sleep(80);
    const p = parts.find(x => x.id === id),
      tw = p ? twinsOf(p) : [];
    if (!tw.length) return;
    const ids = new Set(tw.map(x => x.id)),
      all = [p, ...tw],
      n = data(p),
      ph = all.find(x => x.photo),
      pr = all.find(known);
    n.qty = all.reduce((a, x) => a + qty(x), 0);
    n.note = [...new Set(all.map(x => (x.note ?? '').trim()).filter(Boolean))].join(' / ');
    if (ph) {
      n.photo = ph.photo;
      n.px = ph.px ?? null;
    }
    if (pr) n.price = pr.price;
    delete n.sample;
    const list = [['parts/' + p.id, n]],
      old = all.map(x => ['parts/' + x.id, data(x)]);
    for (const j of projects)
      if (tw.some(x => j.items?.[x.id])) {
        const it = { ...j.items };
        for (const x of tw)
          if (it[x.id]) {
            it[p.id] = (Number(it[p.id]) || 0) + Number(it[x.id]);
            delete it[x.id];
          }
        list.push(['projects/' + j.id, { ...data(j), items: it }]);
        old.push(['projects/' + j.id, data(j)]);
      }
    for (const g of graves)
      if (ids.has(g.part)) {
        list.push(['graves/' + g.id, { ...data(g), part: p.id }]);
        old.push(['graves/' + g.id, data(g)]);
      }
    list.push(...tw.map(x => ['parts/' + x.id, null]));
    if (await save(() => db.many(list))) {
      all.forEach(x => dropLater(x.photo));
      toast(`${p.name} tek kayıtta: ${n.qty} adet, yeri ${boxOf(p)?.name ?? 'kutusuz'}.`, () =>
        save(() => db.many(old)),
      );
    }
  }
  const opts = v =>
    boxes
      .map(
        b =>
          `<option value="${esc(b.id)}" ${b.id === v ? 'selected' : ''}>${esc(b.name)}${b.place ? ', ' + esc(b.place) : ''}</option>`,
      )
      .join('');
  function openAdd(t) {
    if (typeof t === 'string') $('aText').value = t;
    else buyFor = null;
    if (!boxes.length) {
      toast('Önce bir kutu ekle.');
      return;
    }
    $('aBox').innerHTML = opts(sel ?? $('aBox').value);
    $('aSum').checked = true;
    info();
    $('dAdd').showModal();
    $('aText').focus();
  }
  function openPart(id) {
    const p = parts.find(x => x.id === id);
    if (!p) return;
    editId = id;
    $('pName').value = p.name;
    $('pBox').innerHTML = opts(p.box);
    $('pQty').value = qty(p);
    $('pNote').value = p.note ?? '';
    $('pMin').value = p.min ?? '';
    $('pPrice').value = known(p) ? p.price : '';
    $('pPrice').placeholder = `Boş kalırsa tahmin: ${tl(worth({ ...p, price: null }))}`;
    showPhoto(p);
    $('pWhere').textContent = used(p) ? `${free(p)} boşta, ${where(p)}.` : '';
    $('pWhere').hidden = !used(p);
    $('pUse').disabled = !free(p);
    $('pBury').disabled = !qty(p);
    const tw = twinsOf(p);
    $('pTwin').hidden = !tw.length;
    $('pTwinT').textContent =
      `Aynı adda ${tw.length} kayıt daha var: ${tw.map(x => `${boxOf(x)?.name ?? 'kutusuz'}, ${qty(x)} adet`).join('; ')}. Birleşince hepsi ${boxOf(p)?.name ?? 'bu kayıt'} içinde görünür.`;
    was = formOf();
    $('dPart').showModal();
  }
  // Düzenleme açıkken başka cihazdan gelen değişiklik ezilmesin: yalnız elle değiştirilen alan yazılır.
  let was = {};
  const formOf = () =>
    Object.fromEntries(['pName', 'pBox', 'pQty', 'pNote', 'pPrice', 'pMin'].map(i => [i, $(i).value]));
  function openBox(id) {
    const b = boxes.find(x => x.id === id);
    boxId = id;
    $('tBox').textContent = b ? 'Kutuyu düzenle' : 'Kutu ekle';
    $('bName').value = b?.name ?? `Kutu ${boxes.length + 1}`;
    $('bPlace').value = b?.place ?? '';
    $('bDel').hidden = !b;
    $('bQr').hidden = !b;
    $('dBox').showModal();
    $(b ? 'bPlace' : 'bName').focus();
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function writeQty(id, v) {
    while (busy[id]) await sleep(80);
    await db.doc('parts/' + id).update({ qty: v });
    const p = parts.find(x => x.id === id);
    if (p) p.qty = v;
  }
  const putProj = (j, items) => db.doc('projects/' + j.id).set({ ...data(j), items });
  const minus = (j, id, n) => {
    const i = { ...j.items },
      k = (i[id] || 0) - n;
    if (k > 0) i[id] = k;
    else delete i[id];
    return i;
  };
  let pick = {};
  function useInfo() {
    const w = norm($('uQ').value).split(/\s+/).filter(Boolean),
      act = document.activeElement?.dataset?.k,
      top = $('uList').scrollTop;
    const av = parts.filter(p => free(p) > 0);
    for (const id in pick) {
      const p = av.find(x => x.id === id),
        n = Math.min(pick[id], p ? free(p) : 0);
      if (n > 0) pick[id] = n;
      else delete pick[id];
    }
    $('uList').innerHTML =
      [...find(av, textOf, w).hits]
        .sort((a, b) => (b.id === useId) - (a.id === useId))
        .map(p => {
          const n = pick[p.id] || 0,
            i = esc(p.id);
          return `<li class="${n ? 'on' : ''}"><button type="button" class="pk" data-act="pick" data-p="${i}" data-n="${n ? -n : 1}" data-k="u-${i}" aria-pressed="${!!n}"><span class="ic">${pic(p)}</span><span><span class="nm">${esc(p.name)}</span><span class="nt" style="display:block">${free(p)} boşta, ${esc(boxOf(p)?.name ?? 'kutusuz')}</span></span></button><div class="qty"><button type="button" data-act="pick" data-p="${i}" data-n="-1" data-k="um-${i}" aria-label="${esc(p.name)} azalt" ${n ? '' : 'disabled'}>−</button><span>${n}</span><button type="button" data-act="pick" data-p="${i}" data-n="1" data-k="up-${i}" aria-label="${esc(p.name)} artır" ${n < free(p) ? '' : 'disabled'}>+</button></div></li>`;
        })
        .join('') ||
      `<li class="nt" style="display:block">${av.length ? 'Eşleşen boşta parça yok.' : 'Boşta parça yok.'}</li>`;
    $('uList').scrollTop = top;
    if (act)
      [...$('uList').querySelectorAll('[data-k]')]
        .find(e => e.dataset.k === act)
        ?.focus({ preventScroll: true });
    const v = Object.values(pick);
    $('uInfo').textContent = v.length
      ? `${v.length} çeşit, ${v.reduce((x, y) => x + y, 0)} adet seçildi.`
      : 'Projede kullandığın parçalara dokun, adedini ayarla.';
    const nw = $('uProj').value === '';
    $('uNewL').hidden = !nw;
    $('uNew').required = nw;
    $('uGo').textContent = nw ? 'Projeyi oluştur' : 'Projeye ekle';
    $('uGo').disabled = !nw && !v.length;
  }
  function openUse(pid, jid) {
    useId = pid ?? null;
    pick = pid ? { [pid]: 1 } : {};
    $('uProj').innerHTML =
      projects
        .map(j => `<option value="${esc(j.id)}" ${j.id === jid ? 'selected' : ''}>${esc(j.name)}</option>`)
        .join('') + `<option value="" ${jid === '' ? 'selected' : ''}>Yeni proje…</option>`;
    $('uNew').value = '';
    $('uQ').value = '';
    useInfo();
    $('dUse').showModal();
    $('uList').scrollTop = 0;
    if (jid === '') $('uNew').focus();
  }
  function buryInfo() {
    const p = parts.find(x => x.id === buryId);
    if (!p) return;
    const j = projects.find(x => x.id === $('gFrom').value),
      m = j ? j.items[p.id] : free(p);
    $('gN').max = m;
    if (+$('gN').value > m) $('gN').value = m;
  }
  function openBury(id) {
    const p = parts.find(x => x.id === id);
    if (!p || !qty(p)) return;
    buryId = id;
    $('tBury').textContent = `${p.name}, huzur içinde yat`;
    $('gFrom').innerHTML =
      (free(p) ? `<option value="">${esc(boxOf(p)?.name ?? 'Kutusuz')} (${free(p)} boşta)</option>` : '') +
      usesOf(p)
        .map(([j, n]) => `<option value="${esc(j.id)}">${esc(j.name)} projesi (${n})</option>`)
        .join('');
    $('gCause').innerHTML = CAUSES.map(c => `<option>${c[0]}</option>`).join('');
    $('gEpi').value = CAUSES[0][1];
    $('gN').value = 1;
    buryInfo();
    $('dBury').showModal();
  }
  async function act(d) {
    const j = projects.find(x => x.id === d.j),
      g = graves.find(x => x.id === d.g);
    if (d.r) return shopAct(d);
    if (d.act === 'pick') {
      pick[d.p] = (pick[d.p] || 0) + +d.n;
      useInfo();
    } else if (d.act === 'addto') openUse(null, d.j);
    else if (d.act === 'back' && j) {
      const p = parts.find(x => x.id === d.p);
      if (await save(() => putProj(j, minus(j, d.p, Infinity))))
        toast(`${p?.name ?? 'Parça'} artık boşta. Yeri: ${boxOf(p ?? {})?.name ?? 'kutusuz'}.`, () =>
          save(() => putProj(j, j.items)),
        );
    } else if (d.act === 'undo' && j) {
      if (await save(() => db.doc('projects/' + j.id).delete()))
        toast(`${j.name} söküldü, parçalar boşta.`, () => save(() => putProj(j, j.items)));
    } else if (d.act === 'f' && g) {
      if (busy['g' + g.id]) return;
      busy['g' + g.id] = true;
      await save(() => db.doc('graves/' + g.id).update({ f: (+g.f || 0) + 1 }));
      busy['g' + g.id] = false;
    } else if (d.act === 'raze' && g) {
      if (await save(() => db.doc('graves/' + g.id).delete())) {
        dropLater(g.photo);
        toast('Mezar kaldırıldı.', () => save(() => db.doc('graves/' + g.id).set(data(g))));
      }
    } else if (d.act === 'revive' && g && !busy['g' + g.id]) {
      busy['g' + g.id] = true;
      const p = parts.find(x => x.id === g.part),
        n = +g.n || 1;
      const ok = await save(async () => {
        if (p) await writeQty(p.id, qty(p) + n);
        else {
          const q = {
            name: g.name,
            note: g.note ?? '',
            qty: n,
            box: boxes.some(b => b.id === g.box) ? g.box : (boxes[0]?.id ?? ''),
          };
          if (g.photo) q.photo = g.photo;
          if (g.px) q.px = g.px;
          if (known(g)) q.price = g.price;
          await db.doc('parts/' + (g.part || crypto.randomUUID())).set(q);
        }
        await db.doc('graves/' + g.id).delete();
      });
      busy['g' + g.id] = false;
      if (ok) toast(`${g.name} hayata döndü!`);
    }
  }
  let assets = null,
    upl = false;
  function showPhoto(p) {
    const f = p.photo ? null : refOf(p);
    $('phBig').innerHTML = pic(p);
    $('phInfo').textContent = p.photo
      ? 'Senin fotoğrafın.'
      : f
        ? 'Örnek görsel, sendeki farklı görünebilir.'
        : 'Bu parça için örnek görsel yok.';
    $('phRow').hidden = !assets;
    $('phTxt').textContent = upl ? 'Yükleniyor…' : p.photo ? 'Fotoğrafı değiştir' : 'Kendi fotoğrafını ekle';
    $('phLab').classList.toggle('off', upl);
    $('phDel').hidden = $('phPix').hidden = !p.photo || upl;
  }
  const refresh = id => {
    const p = parts.find(x => x.id === id);
    if (p && editId === id && $('dPart').open) showPhoto(p);
  };
  // Geri alma süresi geçince, artık hiçbir parçanın kullanmadığı fotoğrafı sil
  const dropLater = id =>
    id &&
    setTimeout(() => {
      if (![...parts, ...graves].some(p => p.photo === id)) assets?.delete(id).catch(console.error);
    }, 15000);
  async function shrink(file) {
    const b = await createImageBitmap(file, { imageOrientation: 'from-image' }),
      k = Math.min(1, 1280 / Math.max(b.width, b.height)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(b.width * k));
    c.height = Math.max(1, Math.round(b.height * k));
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(b, 0, 0, c.width, c.height);
    return new Promise((ok, no) => c.toBlob(v => (v ? ok(v) : no(new Error('toBlob'))), 'image/jpeg', 0.84));
  }
  async function addPhoto(file) {
    const id = editId,
      p = parts.find(x => x.id === id);
    if (!file || !p || !assets || upl) return;
    upl = true;
    refresh(id);
    let blob;
    try {
      blob = await shrink(file);
    } catch (e) {
      upl = false;
      refresh(id);
      toast('Bu görsel açılamadı. JPG veya PNG dene.');
      return;
    }
    try {
      const u = await assets.upload(blob, { type: 'image/jpeg' }),
        old = parts.find(x => x.id === id)?.photo;
      if (await save(() => db.doc('parts/' + id).update({ photo: u.id, px: null }))) {
        const q = parts.find(x => x.id === id);
        if (q) {
          q.photo = u.id;
          q.px = null;
        }
        dropLater(old);
        toast('Fotoğraf eklendi.');
        if (editId === id && $('dPart').open) openPix(id);
      } else dropLater(u.id);
    } catch (e) {
      console.error(e);
      toast(e?.code === 'quota_or_state' ? 'Fotoğraf alanı dolu.' : 'Fotoğraf yüklenemedi. Tekrar dene.');
    }
    upl = false;
    render();
    refresh(id);
  }
  // Piksel ayarı: seçenekler parçayla birlikte kaydedilir, fotoğrafın aslı değişmez.
  const PX = [
    [
      'bg',
      'Arka plan',
      [
        ['Otomatik', null],
        ['Kalsın', 0],
        ['Az sil', 1],
        ['Çok sil', 3],
      ],
    ],
    [
      'k',
      'Renk',
      [
        ['Az', 10],
        ['Normal', null],
        ['Çok', 40],
      ],
    ],
    [
      'big',
      'Piksel',
      [
        ['İnce', null],
        ['Orta', 2],
        ['İri', 1],
      ],
    ],
    [
      'light',
      'Işık',
      [
        ['Koyu', -1],
        ['Normal', null],
        ['Açık', 1],
      ],
    ],
  ];
  let pxId = null,
    pxImg = null,
    pxOpt = {};
  $('pxOpts').innerHTML = PX.map(
    ([k, t, o]) =>
      `<fieldset><legend>${t}</legend>${o.map(([n], i) => `<label><input type="radio" name="px-${k}" value="${i}"><span>${n}</span></label>`).join('')}</fieldset>`,
  ).join('');
  const pxClean = () => {
    const o = {};
    for (const [k, v] of Object.entries(pxOpt))
      if (v !== null && v !== undefined && !(Array.isArray(v) && !v.length)) o[k] = v;
    return Object.keys(o).length ? o : null;
  };
  function pxDraw() {
    if (!pxImg?.ok) return;
    const o = pxClean() ?? {};
    Piksel.show(pxImg, $('pxSrc'), o);
    const N = { 1: 24, 2: 50 }[o.big] ?? 76,
      a = Piksel.make(pxImg, N, o),
      c = $('pxOut');
    c.width = c.height = N + 2;
    if (a) c.getContext('2d').drawImage(Canta.outline(a), 0, 0);
    $('pxUndo').hidden = !o.seeds;
    $('pxSave').disabled = !a;
  }
  function openPix(id) {
    const p = parts.find(x => x.id === id),
      url = p?.photo && window.blobURL(p.photo);
    if (!url || url === 'data:,') {
      toast('Fotoğraf henüz bu cihaza gelmedi.');
      return;
    }
    pxId = id;
    pxOpt = JSON.parse(JSON.stringify(p.px ?? {}));
    for (const [k, , o] of PX) {
      const i = Math.max(
        0,
        o.findIndex(x => x[1] === (pxOpt[k] ?? null)),
      );
      document.querySelector(`[name="px-${k}"][value="${i}"]`).checked = true;
    }
    const im = new Image();
    pxImg = im;
    im.onload = () => {
      im.ok = true;
      if (pxImg === im) pxDraw();
    };
    im.onerror = () => toast('Bu fotoğraf açılamadı.');
    im.src = url;
    $('dPix').showModal();
  }
  $('pxOpts').onchange = e => {
    const k = e.target.name.slice(3);
    pxOpt[k] = PX.find(x => x[0] === k)[2][+e.target.value][1];
    pxDraw();
  };
  $('pxSrc').onclick = e => {
    if (!pxImg?.ok) return;
    const c = $('pxSrc'),
      r = c.getBoundingClientRect(),
      s = Math.min(r.width / c.width, r.height / c.height),
      x = (e.clientX - r.left - (r.width - c.width * s) / 2) / s / c.width,
      y = (e.clientY - r.top - (r.height - c.height * s) / 2) / s / c.height;
    if (x < 0 || y < 0 || x >= 1 || y >= 1) return;
    pxOpt.seeds = [...(pxOpt.seeds ?? []), [+x.toFixed(3), +y.toFixed(3)]].slice(-20);
    pxDraw();
  };
  $('pxUndo').onclick = () => {
    pxOpt.seeds = (pxOpt.seeds ?? []).slice(0, -1);
    pxDraw();
  };
  $('pxSave').onclick = async () => {
    const v = pxClean(),
      id = pxId;
    if (await save(() => db.doc('parts/' + id).update({ px: v }))) {
      $('dPix').close();
      toast('Piksel ayarı kaydedildi.');
    }
  };
  $('phPix').onclick = () => openPix(editId);
  $('dPix').addEventListener('close', () => {
    pxImg = null;
  });
  async function setPhoto(id, v) {
    const p = parts.find(x => x.id === id);
    if (!p) return;
    const { photo, ...d } = data(p),
      n = v ? { ...d, photo: v } : d;
    if (await save(() => db.doc('parts/' + id).set(n))) {
      if (v) p.photo = v;
      else delete p.photo;
      render();
      refresh(id);
      return true;
    }
  }
  async function removeParts(ps, msg) {
    const ok = await save(() => db.many(ps.map(p => ['parts/' + p.id, null])));
    if (ok) ps.forEach(p => dropLater(p.photo));
    if (ok) toast(msg, () => save(() => db.many(ps.map(p => ['parts/' + p.id, data(p)]))));
  }

  $('q').addEventListener('input', render);
  const wish = () => Kutup.L.find(e => 'yok-' + e.i === shown)?.name;
  $('heldWant').onclick = () => {
    const n = wish();
    $('dCard').close();
    if (n) addShop(n, 1);
  };
  $('heldHave').onclick = () => {
    const n = wish();
    $('dCard').close();
    if (n) {
      buyFor = null;
      openAdd(n + ' x1');
    }
  };
  dock();
  $('heldEdit').onclick = () => {
    $('dCard').close();
    openPart(shown);
  };
  $('heldBox').onclick = () => {
    const p = parts.find(x => x.id === shown);
    $('dCard').close();
    if (!p) return;
    sel = p.box;
    $('q').value = '';
    location.hash = 'kutular';
    render();
  };
  $('add').onclick = openAdd;
  for (const [k, [t]] of Object.entries(VIEWS))
    $(t).onclick = () => {
      location.hash = k;
    };
  $('toCol').onclick = () => {
    $('dNew').close();
    location.hash = 'koleksiyon';
  };
  addEventListener('hashchange', route);
  $('newbox').onclick = () => openBox(null);
  $('aText').oninput = info;
  $('all').onclick = () => {
    $('q').value = '';
    sel = null;
    render();
    $('q').focus();
  };
  $('clear').onclick = () =>
    removeParts(
      parts.filter(p => p.sample),
      'Örnekler silindi.',
    );
  $('copy').onclick = async () => {
    const t = boxes
      .map(
        b =>
          `${b.name}${b.place ? ` (${b.place})` : ''}\n` +
          parts
            .filter(p => p.box === b.id)
            .map(
              p =>
                `- ${p.name} x${qty(p)}${used(p) ? ` (${free(p)} boşta, ${where(p)})` : ''}${p.note ? `, ${p.note}` : ''}`,
            )
            .join('\n'),
      )
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(t);
      toast('Liste kopyalandı.');
    } catch {
      toast('Kopyalanamadı.');
    }
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    if ('close' in d) t.closest('dialog').close();
    else if (d.act) act(d);
    else if (d.sel) {
      sel = sel === d.sel ? null : d.sel;
      render();
    } else if (d.tier) {
      tf = tf === +d.tier ? null : +d.tier;
      render();
    } else if (d.box) openBox(d.box);
    else if (d.hold) hold(d.hold);
    else if (d.edit) openPart(d.edit);
    else if (d.step) {
      const p = parts.find(x => x.id === d.id);
      if (p) {
        pend[p.id] = Math.max(used(p), qty(p) + +d.step);
        render();
        flush(p.id);
      }
    }
  });
  const submit = (f, fn) =>
    $(f).addEventListener('submit', async e => {
      e.preventDefault();
      const b = e.submitter ?? $(f).querySelector('.main');
      if (b.disabled) return;
      b.disabled = true;
      try {
        await fn();
      } finally {
        b.disabled = false;
      }
    });
  submit('fAdd', async () => {
    const box = $('aBox').value;
    while (parts.some(p => busy[p.id])) await sleep(80);
    const { add, more } = plan(parse($('aText').value), box, $('aSum').checked),
      r = add.map(x => ({ ...x, id: crypto.randomUUID() }));
    if (!r.length && !more.length) return;
    const plus = more.map(({ p, n, price }) => ({
        id: p.id,
        name: p.name,
        n,
        to: qty(p) + n,
        box: boxOf(p)?.name ?? 'kutusuz',
        was: p.price,
        price,
      })),
      ok = await save(() =>
        db.many([
          ...r.map(x => ['parts/' + x.id, { ...data(x), note: '', box }]),
          ...plus.map(x => [
            'parts/' + x.id,
            {
              ...data(parts.find(p => p.id === x.id)),
              qty: x.to,
              ...(x.price === undefined ? {} : { price: x.price }),
            },
          ]),
        ]),
      );
    if (ok) $('aText').value = '';
    info();
    if (!ok) return;
    $('dAdd').close();
    if (buyFor && [...r, ...plus].some(x => key(x.name) === key(buyFor.name)))
      await save(() => db.many(buyFor.docs.map(s => ['shop/' + s.id, null])));
    buyFor = null;
    const said = plus.map(x => `${x.name}: ${x.to - x.n} iken ${x.to} oldu (${x.box})`);
    if (!r.length) {
      toast(said.length > 2 ? `${said.length} parçanın adedi arttı.` : said.join(', '), () =>
        save(() =>
          db.many(
            plus.flatMap(x => {
              const p = parts.find(p => p.id === x.id);
              if (!p) return [];
              const d = data(p);
              d.qty = Math.max(used(p), qty(p) - x.n);
              if (x.price !== undefined) {
                if (x.was === undefined) delete d.price;
                else d.price = x.was;
              }
              return [['parts/' + x.id, d]];
            }),
          ),
        ),
      );
      return;
    }
    const top = r.map(x => ({ ...x, note: '', box })).sort((a, b) => worth(b) - worth(a));
    $('newSum').textContent = said.length ? 'Adedi artanlar\n' + said.join('\n') : '';
    $('tNew').textContent = top.length === 1 ? 'Yeni kart' : `${top.length} yeni kart`;
    $('newCards').innerHTML =
      top
        .slice(0, 12)
        .map(x => `<canvas role="img" aria-label="${esc(x.name)}, ${TIERS[tier(x)][0]}"></canvas>`)
        .join('') + (top.length > 12 ? `<p class="hint">ve ${top.length - 12} kart daha</p>` : '');
    $('dNew').showModal();
    Canta.reveal($('newCards'), top.slice(0, 12).map(item));
  });
  submit('fPart', async () => {
    const p = parts.find(x => x.id === editId);
    if (!p) {
      $('dPart').close();
      return;
    }
    const n = data(p),
      now = formOf(),
      ch = i => now[i] !== was[i];
    if (ch('pName')) n.name = now.pName.trim();
    if (ch('pBox')) n.box = now.pBox;
    if (ch('pQty')) n.qty = Math.max(used(p), Math.floor(+now.pQty || 0));
    if (ch('pNote')) n.note = now.pNote.trim();
    if (ch('pMin')) {
      if (now.pMin === '') delete n.min;
      else n.min = Math.max(0, Math.floor(+now.pMin || 0));
    }
    if (ch('pPrice')) {
      if (now.pPrice === '') delete n.price;
      else n.price = Math.max(0, +now.pPrice || 0);
    }
    delete n.sample;
    if (!n.name) return;
    if (await save(() => db.doc('parts/' + p.id).set(n))) $('dPart').close();
  });
  submit('fBox', async () => {
    const b = boxes.find(x => x.id === boxId),
      name = $('bName').value.trim();
    if (!name) return;
    const n = {
      ...(b ? data(b) : { order: Date.now(), color: boxes.length }),
      name,
      place: $('bPlace').value.trim(),
    };
    if (await save(() => db.doc('boxes/' + (b?.id ?? crypto.randomUUID())).set(n))) $('dBox').close();
  });
  $('phFile').onchange = e => {
    const f = e.target.files[0];
    e.target.value = '';
    addPhoto(f);
  };
  $('dPart').addEventListener('paste', e => {
    const f = [...e.clipboardData.files].find(f => f.type.startsWith('image/'));
    if (f) {
      e.preventDefault();
      addPhoto(f);
    }
  });
  $('phDel').onclick = async () => {
    const id = editId,
      old = parts.find(x => x.id === id)?.photo;
    if (old && (await setPhoto(id, null))) {
      dropLater(old);
      $('dPart').close();
      toast('Fotoğraf kaldırıldı.', () => setPhoto(id, old));
    }
  };
  $('pMerge').onclick = () => {
    $('dPart').close();
    mergeTwins(editId);
  };
  $('aSum').onchange = $('aBox').onchange = info;
  $('pUse').onclick = () => {
    $('dPart').close();
    openUse(editId, projects[0]?.id ?? '');
  };
  $('pBury').onclick = () => {
    $('dPart').close();
    openBury(editId);
  };
  $('pShop').onclick = () => {
    const p = parts.find(x => x.id === editId);
    $('dPart').close();
    if (p) addShop(p.name, want(p));
  };
  $('shopCopy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(
        'Alınacaklar\n' +
          toBuy()
            .map(r => `- ${r.name} x${r.n}`)
            .join('\n'),
      );
      toast('Liste kopyalandı.');
    } catch {
      toast('Kopyalanamadı.');
    }
  };
  submit('fShop', async () => {
    const x = parse($('sText').value)[0];
    if (x && (await addShop(x.name, Math.max(1, x.qty)))) $('sText').value = '';
  });
  $('jNew').onclick = () => openUse(null, '');
  $('uProj').onchange = $('uQ').oninput = useInfo;
  $('gFrom').onchange = buryInfo;
  $('gCause').onchange = () => {
    if (!$('gEpi').value || CAUSES.some(c => c[1] === $('gEpi').value))
      $('gEpi').value = CAUSES.find(c => c[0] === $('gCause').value)[1];
  };
  submit('fUse', async () => {
    useInfo();
    const name = $('uNew').value.trim(),
      j = projects.find(x => x.id === $('uProj').value) ?? {
        id: crypto.randomUUID(),
        name,
        created: Date.now(),
        items: {},
      },
      v = Object.entries(pick);
    if (!j.name || (!v.length && projects.includes(j))) return;
    const items = { ...j.items };
    for (const [id, n] of v) items[id] = (items[id] || 0) + n;
    if (await save(() => putProj(j, items))) {
      $('dUse').close();
      location.hash = 'projeler';
      toast(v.length ? `${v.length} çeşit parça ${j.name} projesine ayrıldı.` : `${j.name} oluşturuldu.`);
    }
  });
  submit('fBury', async () => {
    const p = parts.find(x => x.id === buryId);
    if (!p) return;
    const j = projects.find(x => x.id === $('gFrom').value),
      q = qty(p),
      n = Math.floor(+$('gN').value);
    if (!(n > 0) || n > (j ? j.items[p.id] : free(p))) {
      buryInfo();
      return;
    }
    const id = crypto.randomUUID(),
      t = new Date(),
      g = {
        name: p.name,
        note: p.note ?? '',
        part: p.id,
        box: p.box,
        n,
        cause: $('gCause').value,
        epitaph: $('gEpi').value.trim(),
        date: t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }),
        at: t.getTime(),
        f: 0,
      };
    if (p.photo) g.photo = p.photo;
    if (p.px) g.px = p.px;
    if (known(p)) g.price = p.price;
    const old = j && { ...j.items },
      undo = async () => {
        await db.doc('graves/' + id).delete();
        await writeQty(p.id, q);
        if (j) await putProj(j, old);
      };
    const ok = await save(async () => {
      await db.doc('graves/' + id).set(g);
      try {
        if (j) await putProj(j, minus(j, p.id, n));
        await writeQty(p.id, q - n);
      } catch (e) {
        await undo().catch(console.error);
        throw e;
      }
    });
    if (ok) {
      $('dBury').close();
      location.hash = 'mezarlik';
      toast('Toprağı bol olsun.', () => save(undo));
    }
  });
  $('pDel').onclick = () => {
    const p = parts.find(x => x.id === editId);
    $('dPart').close();
    if (p) removeParts([p], `${p.name} silindi.`);
  };
  $('bDel').onclick = async () => {
    const b = boxes.find(x => x.id === boxId);
    if (!b) return;
    if (parts.some(p => p.box === b.id)) {
      $('dBox').close();
      toast('Kutu dolu. Önce içindekileri başka kutuya taşı.');
      return;
    }
    $('dBox').close();
    if (await save(() => db.doc('boxes/' + b.id).delete())) {
      if (sel === b.id) sel = null;
      toast(`${b.name} silindi.`, () => save(() => db.doc('boxes/' + b.id).set(data(b))));
    }
  };

  async function start() {
    const fail = m => {
      if (!loaded()) $('head').textContent = m;
    };
    const wait = setTimeout(() => fail('Kayıtlar açılamadı. Uygulamayı kapatıp yeniden aç.'), 10000);
    db = (await window.Kayit?.use('db')) ?? null;
    if (!db) {
      clearTimeout(wait);
      fail('Kayıtlar açılamadı. Uygulamayı kapatıp yeniden aç.');
      return;
    }
    Kayit.use('assets')
      .then(a => {
        assets = a;
        refresh(editId);
      })
      .catch(console.error);
    const err = e => {
      console.error(e);
      clearTimeout(wait);
      fail('Kayıtlar okunamadı. Uygulamayı yeniden aç.');
    };
    let due = false;
    const got = () => {
      if (due) return;
      due = true;
      queueMicrotask(() => {
        due = false;
        if (loaded()) clearTimeout(wait);
        render();
      });
    };
    const rows = s => s.docs.map(d => ({ ...d.data(), id: d.id }));
    db.collection('boxes').onSnapshot(s => {
      boxes = rows(s).sort((a, b) => (a.order || 0) - (b.order || 0));
      gotB = true;
      got();
    }, err);
    db.collection('projects').onSnapshot(s => {
      projects = rows(s).sort((a, b) => (b.created || 0) - (a.created || 0));
      gotJ = true;
      got();
    }, err);
    db.collection('shop').onSnapshot(s => {
      shop = rows(s);
      got();
    }, err);
    db.collection('graves').onSnapshot(s => {
      graves = rows(s).sort((a, b) => (b.at || 0) - (a.at || 0));
      gotG = true;
      got();
    }, err);
    db.collection('parts')
      .limit(1000)
      .onSnapshot(s => {
        parts = rows(s).sort((a, b) => String(a.name).localeCompare(String(b.name), 'tr'));
        gotP = true;
        got();
      }, err);
  }
  window.App = {
    toast,
    addPhoto,
    get boxes() {
      return boxes;
    },
    get boxId() {
      return boxId;
    },
    showBox(id) {
      if (!boxes.some(b => b.id === id)) return false;
      document.querySelectorAll('dialog[open]').forEach(d => d.close());
      $('q').value = '';
      sel = id;
      location.hash = 'kutular';
      route();
      $('boxes').scrollIntoView();
      return true;
    },
    back() {
      const d = [...document.querySelectorAll('dialog[open]')].pop();
      if (d) {
        d.close();
        return true;
      }
      if ($('q').value || sel) {
        $('all').click();
        $('q').blur();
        return true;
      }
      if (location.hash && location.hash !== '#kutular') {
        location.hash = 'kutular';
        return true;
      }
      return false;
    },
  };
  route();
  start();
}
