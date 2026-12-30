// Uygulamaya özgü ekranlar: eşitleme, yedek, QR etiketi, kamera.
{
  const $ = i => document.getElementById(i),
    { DESK, NATIVE } = Store,
    say = m => App.toast(m);
  const canScan = !!NATIVE && ('BarcodeDetector' in window || typeof jsQR === 'function');

  /* Eşitleme */
  let pair = '';
  Store.watch(s => {
    $('dot').className = !s.paired || s.ok === null ? '' : s.ok ? 'ok' : 'bad';
    if (DESK) return;
    $('phoneInfo').textContent = !s.paired
      ? 'Bu telefon tek başına çalışıyor. Bilgisayardaki uygulamada eşitleme ekranını açıp telefon bağlantısını aç, sonra oradaki kodu okut.'
      : s.ok
        ? `Bilgisayarla eşitlendi, ${new Date(s.at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}.`
        : s.error === 'token'
          ? 'Bilgisayar bu telefonu artık tanımıyor. Eşleşmeyi kaldırıp kodu yeniden okut.'
          : s.error
            ? 'Bilgisayara ulaşılamadı. İkisi aynı Wi‑Fi ağında ve bilgisayardaki uygulama açık olmalı. Değişikliklerin telefonda duruyor, bağlanınca gider.'
            : 'Bilgisayar aranıyor…';
    $('pairForm').hidden = s.paired;
    $('pairOn').hidden = !s.paired;
  });
  if (DESK)
    $('bakInfo').textContent +=
      ' Uygulama açıkken günde bir kez kendiliğinden yedek alınır, son beşi saklanır.';
  $('setDesk').hidden = !DESK;
  $('setPhone').hidden = !!DESK;
  $('pairScan').hidden = $('scan').hidden = !canScan;
  function showLan(r) {
    pair = r.pair ?? '';
    $('lanBtn').textContent = r.on ? 'Telefon bağlantısını kapat' : 'Telefon bağlantısını aç';
    $('lanBtn').dataset.on = r.on ? 1 : '';
    $('unpairAll').hidden = !r.on;
    $('pairBox').hidden = !pair;
    $('pairQr').innerHTML = pair ? qrSvg(pair) : '';
    if (r.error) say('Bağlantı açılamadı: ' + r.error);
    else if (r.on && !pair) say('Bilgisayar bir ağa bağlı değil.');
  }
  const desk = async (p, b) => {
    try {
      showLan(await Store.json(b ? 'POST' : 'GET', '/desk/' + p, b));
    } catch {
      say('İşlem yapılamadı.');
    }
  };
  $('set').onclick = () => {
    $('resGo').hidden = true;
    $('dSet').showModal();
    if (DESK) desk('status');
  };
  $('lanBtn').onclick = () => desk('lan', { on: !$('lanBtn').dataset.on });
  $('unpairAll').onclick = async () => {
    await desk('unpair', {});
    say('Bağlı telefonlar çıkarıldı. Yeniden bağlanmak için yeni kodu okut.');
  };
  $('pairCopy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(pair);
      say('Kod kopyalandı.');
    } catch {
      say('Kopyalanamadı.');
    }
  };
  function doPair(url) {
    if (!NATIVE?.pair(url)) {
      say('Bu geçerli bir eşleşme kodu değil.');
      return;
    }
    $('pairText').value = '';
    Store.setPaired(true);
    Store.sync().then(
      () => say('Bilgisayarla eşitlendi.'),
      () => say('Bilgisayara ulaşılamadı.'),
    );
  }
  $('pairGo').onclick = () => doPair($('pairText').value.trim());
  $('syncNow').onclick = () =>
    Store.sync().then(
      () => say('Eşitlendi.'),
      () => say('Bilgisayara ulaşılamadı.'),
    );
  $('unpair').onclick = () => {
    NATIVE.unpair();
    Store.setPaired(false);
  };

  /* Yedek */
  let restoreText = '';
  $('bak').onclick = async () => {
    if (DESK)
      try {
        const r = await Store.json('POST', '/desk/backup', {});
        $('bakInfo').textContent = 'Yedek kaydedildi: ' + r.path;
      } catch {
        say('Yedek alınamadı.');
      }
    else {
      const d = new Date(),
        p = n => String(n).padStart(2, '0');
      NATIVE.save(
        `envanter-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`,
        Store.backup(),
      );
    }
  };
  $('resFile').onchange = async e => {
    const f = e.target.files[0];
    if (!f) return;
    restoreText = await f.text();
    e.target.value = '';
    try {
      const d = JSON.parse(restoreText);
      if (d.tur !== 'parca-envanteri') throw 0;
      const n = Object.keys(d.belgeler).filter(k => k.startsWith('parts/')).length;
      $('bakInfo').textContent =
        `Yedekte ${n} çeşit parça var. Şimdiki kayıtların yerine geçer, eşleşen cihazlarda da değişir.`;
      $('resGo').textContent = 'Yerine koy';
      $('resGo').hidden = false;
    } catch {
      say('Bu dosya bir envanter yedeği değil.');
    }
  };
  $('resGo').onclick = async () => {
    $('resGo').hidden = true;
    try {
      await Store.restore(restoreText);
      $('bakInfo').textContent = 'Yedek geri yüklendi.';
    } catch (e) {
      console.error(e);
      say('Yedek yüklenemedi.');
    }
  };

  /* QR etiketi */
  const boxUrl = id => 'parca://kutu/' + id,
    label = b => {
      const d = document.createElement('div');
      d.innerHTML = qrSvg(boxUrl(b.id));
      d.append(b.name);
      const s = document.createElement('small');
      s.textContent = b.place ?? '';
      d.append(s);
      return d;
    };
  let qrFor = null;
  $('bQr').onclick = () => {
    const b = App.boxes.find(x => x.id === App.boxId);
    if (!b) return;
    qrFor = b;
    $('tQr').textContent = b.name;
    $('qrPlace').textContent = b.place ?? '';
    $('qrBox').innerHTML = qrSvg(boxUrl(b.id));
    $('dQr').showModal();
  };
  const print = l => {
    $('print').replaceChildren(...l.map(label));
    window.print();
  };
  $('qrOne').onclick = () => print([qrFor]);
  $('qrAll').onclick = () => print(App.boxes);
  $('qrOne').hidden = $('qrAll').hidden = !DESK;
  function openLink(u) {
    const m = /^parca:\/\/kutu\/([\w-]{1,64})$/.exec(u);
    if (m) {
      if (!App.showBox(m[1])) say('Bu kutu listede yok. Bilgisayarla eşitlemeyi dene.');
      return true;
    }
    if (u.startsWith('parca://pair?') && NATIVE) {
      doPair(u);
      return true;
    }
    return false;
  }
  window.openLink = openLink;

  /* Kamera (telefon) */
  let stream = null,
    mode = '';
  async function camera(m) {
    mode = m;
    $('camShot').hidden = m === 'qr';
    $('camInfo').textContent = m === 'qr' ? 'QR kodu kareye getir.' : '';
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
    } catch {
      say('Kamera açılamadı. Telefon ayarlarından kamera iznini kontrol et.');
      return;
    }
    $('dCam').showModal();
    $('cam').srcObject = stream;
    await $('cam').play();
    if (m === 'qr') look();
  }
  const grab = max => {
    const v = $('cam'),
      k = Math.min(1, max / Math.max(v.videoWidth, v.videoHeight)),
      c = document.createElement('canvas');
    c.width = v.videoWidth * k;
    c.height = v.videoHeight * k;
    c.getContext('2d', { willReadFrequently: true }).drawImage(v, 0, 0, c.width, c.height);
    return c;
  };
  async function look() {
    const det = 'BarcodeDetector' in window ? new BarcodeDetector({ formats: ['qr_code'] }) : null;
    while (stream && mode === 'qr') {
      if ($('cam').videoWidth) {
        const c = grab(800);
        let t = '';
        try {
          t = det ? ((await det.detect(c))[0]?.rawValue ?? '') : '';
        } catch {}
        if (!t && typeof jsQR === 'function')
          t =
            jsQR(c.getContext('2d').getImageData(0, 0, c.width, c.height).data, c.width, c.height, {
              inversionAttempts: 'dontInvert',
            })?.data ?? '';
        if (t) {
          if (/^parca:\/\//.test(t)) {
            $('dCam').close();
            openLink(t);
            return;
          }
          $('camInfo').textContent = 'Bu kod envantere ait değil.';
        }
      }
      await new Promise(r => setTimeout(r, 180));
    }
  }
  $('dCam').addEventListener('close', () => {
    stream?.getTracks().forEach(t => t.stop());
    stream = null;
    $('cam').srcObject = null;
  });
  $('camShot').onclick = () =>
    grab(1280).toBlob(
      b => {
        $('dCam').close();
        if (b) App.addPhoto(b);
      },
      'image/jpeg',
      0.9,
    );
  $('phCam').hidden = !NATIVE;
  $('phCam').onclick = () => camera('photo');
  $('scan').onclick = $('pairScan').onclick = () => camera('qr');

  /* Güncelleme */
  const update = async op =>
    DESK ? Store.json('POST', '/desk/update', { op }) : JSON.parse(NATIVE.update(op));
  let later = false,
    asked = false,
    upPage = '',
    upTimer = 0;
  const BUSY = ['checking', 'downloading', 'installing'];
  function showUpdate(s) {
    const has = ['available', 'downloading', 'installing', 'waiting', 'done'].includes(s.state),
      busy = BUSY.includes(s.state);
    const text =
      s.state === 'downloading'
        ? `${s.version} sürümü indiriliyor, %${s.pct}`
        : s.state === 'installing'
          ? `${s.version} sürümü kuruluyor…`
          : s.msg && has
            ? s.msg
            : s.state === 'available'
              ? `Yeni sürüm var: ${s.version}. Sende ${s.now} kurulu.`
              : '';
    upPage = s.self ? '' : s.page;
    $('upAuto').checked = s.auto;
    $('upText').textContent = text;
    $('upBar').hidden = !has || (later && !asked);
    $('upInfo').textContent =
      text ||
      (s.state === 'checking'
        ? 'Denetleniyor…'
        : s.state === 'none'
          ? `En yeni sürüm sende: ${s.now}.`
          : s.state === 'offline' && asked
            ? s.msg
            : `Kurulu sürüm: ${s.now}.`);
    for (const b of [$('upGo'), $('upGo2')]) {
      b.hidden = !has || busy || s.state === 'done';
      b.textContent = upPage ? 'İndirme sayfasını aç' : 'Güncelle';
    }
    $('upLater').hidden = busy;
    $('upLater').textContent = s.state === 'done' ? 'Tamam' : 'Sonra';
    $('upCheck').disabled = busy;
    clearTimeout(upTimer);
    if (busy || s.state === 'waiting') upTimer = setTimeout(() => runUpdate('status'), 700);
  }
  const runUpdate = op =>
    update(op).then(showUpdate, e => {
      console.error(e);
      if (asked) $('upInfo').textContent = 'Güncelleme denetlenemedi.';
    });
  $('upCheck').onclick = () => {
    asked = true;
    later = false;
    runUpdate('check');
  };
  $('upGo').onclick = $('upGo2').onclick = () => {
    if (upPage) {
      const a = document.createElement('a');
      a.href = upPage;
      a.click();
    } else {
      asked = true;
      runUpdate('install');
    }
  };
  $('upLater').onclick = () => {
    later = true;
    asked = false;
    $('upBar').hidden = true;
  };
  $('upAuto').onchange = () => runUpdate($('upAuto').checked ? 'auto-on' : 'auto-off');
  const autoUpdate = () =>
    update('status').then(s => {
      showUpdate(s);
      if (s.auto && !BUSY.includes(s.state) && !['done', 'waiting'].includes(s.state)) runUpdate('check');
    }, console.error);
  setTimeout(autoUpdate, 1500);
  setInterval(autoUpdate, 6 * 3600e3);
  Kayit.use('db').then(() => NATIVE?.ready?.());
}
