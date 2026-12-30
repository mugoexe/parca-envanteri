<div align="center">

<img src="paket/simge-1024.png" width="108" alt="Parça Envanteri">

# Parça Envanteri

**Elektronik parçaların hangi kutuda olduğunu unutanlar için piksel ruhlu, %100 yerel envanter uygulaması.**

Parçalarını kutulara diz, saniyeler içinde bul, RPG çantanda koleksiyonla, yanan parçalarını mezarlığa göm.<br>
Bilgisayar ve telefon aynı Wi-Fi ağında doğrudan eşitlenir — **hesap, bulut ya da sunucu gerekmez; internet yalnız güncelleme için kullanılır.**

[![Derleme Durumu](https://github.com/mugoexe/parca-envanteri/actions/workflows/derle.yml/badge.svg)](https://github.com/mugoexe/parca-envanteri/actions/workflows/derle.yml)
[![Sürüm](https://img.shields.io/badge/s%C3%BCr%C3%BCm-v1.15-ff5500)](https://github.com/mugoexe/parca-envanteri/releases)
[![Platformlar](https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Android-2ea44f)](#kurulum)
[![Gizlilik](https://img.shields.io/badge/veri-%25100%20Yerel%20%26%20%C3%87evrimd%C4%B1%C5%9F%C4%B1-6f42c1)](#telefonu-bilgisayara-bağlama)
[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-blue.svg)](LICENSE)

[**İndir (Releases)**](https://github.com/mugoexe/parca-envanteri/releases) · [**Özellikler**](#neler-yapar) · [**Kurulum**](#kurulum) · [**Wi-Fi Eşitleme**](#telefonu-bilgisayara-bağlama) · [**Güncelleme**](#güncelleme) · [**Kaputun Altında**](#kaputun-altında) · [**Geliştirme**](#geliştirme)

</div>

---

## Ekran Görüntüleri

<div align="center">
  <img src="belgeler/kutular.png" width="100%" alt="Kutular ve hızlı arama ekranı">
</div>

| 🎒 RPG Tarzı Koleksiyon Çantası | 🪦 Parça Mezarlığı & Mezarcı Robot |
| :---: | :---: |
| ![Koleksiyon](belgeler/koleksiyon.png) | ![Mezarlık](belgeler/mezarlik.png) |
| *Parçaların nadirlik seviyelerine göre piksel kartlara dönüşür; 154 parçalık yerleşik kütüphaneden eksiklerini keşfedersin.* | *Ters polarite veya kısa devreden yanan parçalarını gömersin; fenerli Mezarcı Robot bir dahakine ne yapman gerektiğini söyler.* |

---

## Neler Yapar?

- 📦 **Kutular ve Hata Toleranslı Arama:** Parçaları, adetlerini ve fiziksel konumlarını (*Masa altı, Dolap, Çekmece 2...*) tutar. Yazım hatası yapsan bile aradığın parçayı saniyeler içinde bulur.
- 🎒 **Piksel Koleksiyon Çantası:** Sıkıcı tablolar yerine parçaların *Sıradan, Kullanışlı, Nadir, Destansı* ve *Efsanevi* seviyelerinde parlayan koleksiyon kartlarına dönüşür. **154 parçalık yerleşik elektronik kütüphanesinde** henüz sahip olmadıkların eski bir kroki gibi görünür; havya, multimetre, pense gibi atölye aletlerini de tanır.
- 📸 **Fotoğraftan Otomatik Piksel Sanata:** Kendi parçanın fotoğrafını çektiğinde görüntü hiçbir sunucuya gönderilmeden, doğrudan cihaz içinde arka planı temizlenip piksel çizime dönüştürülür.
- 🪦 **Parça Mezarlığı (`F` ile Saygı Duruşu):** *Ters polarite, fazla voltaj, kısa devre, aşırı ısı, statik elektrik, kırılma* ya da *gizemli ölüm*... Yanan parçalarını ölüm sebebiyle göm! Parçanın değerine göre ahşaptan altına değişen mezar taşları, duman/şimşek efektleri, parçanın süzülen hayaleti, toplam maddi kayıp tabelası ve devriye gezen **Mezarcı Robot** atölyenin kayıplarını ölümsüzleştirir.
- 🛠️ **Proje Ayırma & Alışveriş Listesi:** Bir projede kullandığın parçaları ayırır, kutularda boşta kaç adet kaldığını net gösterir. Azalan parçaları alışveriş listesinde hatırlatır.
- 🏷️ **Basılabilir QR Kutu Etiketleri:** Tek bir kutu veya tüm kutular için QR etiket yazdırıp kutunun üstüne yapıştır; telefon kamerasıyla okuttuğun an doğrudan o kutunun içi açılır.
- 🔄 **Bulutsuz, Şifreli Wi-Fi Eşitleme:** Bilgisayar ve telefon aynı yerel ağda doğrudan konuşur. Çevrimdışıyken iki cihazda ayrı ayrı değişiklik yapsan bile bağlandıklarında veriler çakışmadan birleşir.
- ⬆️ **Uygulama İçinden Güncelleme:** Uygulama çevrimdışı çalışır; internet varsa yeni sürümü kendisi bulur ve **Güncelle** düğmesini gösterir.

---

## Kurulum

Hazır kurulum paketlerini [**Releases**](https://github.com/mugoexe/parca-envanteri/releases) sayfasından indirebilirsin:

| Sistem | Paket | Kurulum |
| :--- | :--- | :--- |
| **Android** (8.0+, telefon ve tablet) | `-android.apk` | Dosyayı aç, bilinmeyen kaynağa izin ver |
| **Fedora** | `-linux.rpm` | `sudo dnf install ./parca-envanteri-*-linux.rpm` |
| **Ubuntu 24.04+ / Debian 13+** | `-linux.deb` | `sudo apt install ./parca-envanteri-*-linux.deb` |
| **Diğer Linux Dağıtımları** | `-linux.tar.gz` | Arşivi aç, `./masaustu/kur.sh` çalıştır *(Python 3, PyGObject, GTK 3, WebKitGTK 4.1 ve OpenSSL gerekir)* |
| **macOS** (Apple Silicon — M serisi) | `-macos-apple-silicon.dmg` | Uygulamayı `Applications` klasörüne sürükle |
| **macOS** (Intel) | `-macos-intel.dmg` | Uygulamayı `Applications` klasörüne sürükle |

> [!NOTE]
> **macOS İlk Açılış:** Uygulama Apple'a kayıtlı ücretli bir geliştirici imzası taşımaz. İlk açılışta engellenirse **Sistem Ayarları > Gizlilik ve Güvenlik** sayfasının altındaki **Yine de Aç** düğmesine basman yeterlidir.

### Telefonu Bilgisayara Bağlama

1. Bilgisayarda sağ üstteki **eşitleme** düğmesine basıp **Telefon bağlantısını aç** de.
2. Ekranda beliren QR kodu telefondaki uygulamadan kamerayla okut *(veya eşleşme kodunu yapıştır)*.
3. Hepsi bu kadar! Bundan sonra aynı Wi-Fi ağında oldukları sürece kendiliğinden eşitlenirler.

- Bağlantı varsayılan olarak **kapalı** gelir ve açıldığında uçtan uca **TLS (sertifika sabitlemeli HTTPS)** ile şifrelenir.
- Bilgisayarın yerel IP adresi değişse bile telefon ağda UDP yayını yaparak bilgisayarı kendiliğinden bulur.
- Güvenlik duvarı (firewall) kullanıyorsan **`47812`** numaralı **TCP** ve **UDP** kapılarına yerel ağda izin ver.

### Güncelleme

İnternet varsa uygulama açılışta GitHub'a yalnız son sürümü sorar, envanterinden hiçbir şey göndermez. İnen dosya, GitHub'ın bildirdiği `SHA-256` özetiyle doğrulanmadan kurulmaz. Kayıtların güncellemede silinmez. Otomatik denetim ayarlardan kapatılabilir.

| Kurulum | **Güncelle** düğmesi ne yapar |
| :--- | :--- |
| **Android** | İndirir, Android'in kurulum ekranını açar |
| **`.rpm` / `.deb`** | İndirir, yönetici parolanı sorup kurar *(`dnf` ya da `apt` ve `pkexec` gerekir)* |
| **macOS** | `.dmg` dosyasını indirip açar, uygulamayı `Applications` klasörüne sen sürüklersin |
| **`.tar.gz` / kaynak kod** | İndirme sayfasını açar |

> [!NOTE]
> Bu özellik 1.14 ile geldi. Daha eski bir sürüm kuruluysa 1.14'ü bir kez elle kurman gerekir.

### Kayıtlar ve Yedekler Nerede?

Masaüstü uygulaması açıkken **günde bir kez otomatik JSON yedeği** alır (fotoğraflar dahil tek dosyada) ve son 5 yedeği saklar. İstenirse ayarlardan tek tıkla elle yedek alınabilir veya geri yüklenebilir.

| Sistem | Veri Klasörü |
| :--- | :--- |
| **Linux** | `~/.local/share/parca-envanteri` |
| **macOS** | `~/Library/Application Support/parca-envanteri` |
| **Android** | Uygulamanın kendi korumalı alanı *(Uygulamayı kaldırmadan önce ayarlardan JSON yedeği almayı unutma)* |

---

## Kaputun Altında

Bu proje gereksiz bağımlılıklardan kaçınarak küçük, hızlı ve yıllarca bozulmadan çalışacak şekilde tasarlandı:

- **Sıfır Web Çerçevesi, Sıfır Electron:** React, Vue, Electron, npm ya da yüzlerce megabaytlık `node_modules` yok. Aynı yalın `web/` arayüzü Linux'ta **GTK 3 + WebKitGTK**, macOS'ta **PyObjC + WKWebView**, Android'de ise yerleşik **WebView** üzerinde doğrudan çalışır.
- **Gradle'sız Android Derlemesi:** `android/derle.sh` betiği Gradle kullanmadan doğrudan `aapt2`, `javac`, `d8`, `zipalign` ve `apksigner` araçlarıyla birkaç saniye içinde imzalı APK üretir.
- **Kodla Çizilen Piksel Motoru:** Mezarlık sahnesi, ay ışığı, hareketli sis, mezarcı robot, Türkçe karakter destekli `3×5` ve `5×7` piksel yazı tipleri ile 150'ye yakın parça çizimi harici görsel dosyası olmadan doğrudan HTML5 Canvas üzerinde piksel piksel kodla çizilir.
- **Cihaz İçi Piksel Sanat Dönüştürücü (`piksel.js`):** Çekilen fotoğraflar `OKLab` renk uzayında otomatik eşiklemeli arka plan ayrıştırma ve ağırlıklı *k-ortalama* (*k-means*) renk kümelemesiyle anında piksel çizime çevrilir.
- **Alan Bazlı Çakışmasız Birleştirme & Sertifika Sabitleme:** Her kaydın her alanı kendi zaman damgasını taşır; telefonda bir parçanın adedini, bilgisayarda kutusunu çevrimdışı değiştirsen bile eşitlemede iki bilgi de korunur. Eşleşme QR kodu sunucunun `ECDSA P-256` sertifikasının `SHA-256` parmak izini içerir (*Certificate Pinning*).

### Klasör Yapısı

```text
parca-envanteri/
├── web/          # Ortak arayüz, piksel çizim motoru, fotoğraf dönüştürücü ve yerel veri katmanı
├── masaustu/     # Linux (GTK/WebKit) ve macOS (WKWebView) pencereleri, SQLite + TLS eşitleme sunucusu
├── android/      # Saf Java Android istemcisi ve Gradle'sız hızlı APK derleme betiği
├── paket/        # Linux (.deb, .rpm, .tar.gz) ve macOS (.dmg) paketleme, sürüm yayımlama betikleri
├── testler/      # Yerel sunucu, TLS, UDP keşif, eşitleme ve güncelleme testleri
├── belgeler/     # Ekran görüntüleri ve açık lisanslı görsel kaynakçası
└── SURUM         # Tek merkezli sürüm numarası (tüm paketleyiciler buradan okur)
```

---

## Geliştirme

Linux'ta kurulum yapmadan doğrudan kaynak koddan çalıştır:

```bash
python3 masaustu/parca-envanteri.py
```

Sunucu ve arayüz doğrulama denemelerini çalıştır:

```bash
python3 testler/sunucu.py
python3 testler/guncelle.py
python3 masaustu/parca-envanteri.py --dene
```

Web kodunu ortak biçime getir *(ayarları `.prettierrc.json` dosyasında, Node.js gerekir)*:

```bash
npx prettier --write web
```

Dağıtım paketlerini üret *(çıktılar `dagitim/` klasörüne yazılır)*:

```bash
# Linux (.deb, .rpm, .tar.gz)
python3 paket/linux.py

# macOS (.dmg — yalnız macOS üzerinde çalışır)
./paket/macos.sh

# Android (.apk — JDK 17+, platforms;android-35 ve build-tools;35.0.0 gerekir)
JAVA_HOME=... ANDROID_HOME=... ./android/derle.sh
```

<details>
<summary><b>Yeni sürüm çıkarma adımları</b></summary>

1. `SURUM` dosyasındaki numarayı yükselt, değişikliklerini commit edip gönder (`git push`).
2. Yayımla:
   ```bash
   ./paket/yayinla.sh
   ```

Betik APK'yı bilgisayarında imzalı üretir, Linux ve macOS paketlerini GitHub Actions'a derletir ve hepsini **Releases** sayfasına koyar. Cihazlardaki uygulamalar yeni sürümü oradan bulur; yalnız `git push` yapmak güncelleme çıkarmaz.

*(Android imza anahtarı `~/.local/share/parca-envanteri-imza` klasöründedir ve depoya girmez. Kaybolursa yeni sürümler eskisinin üstüne kurulamaz; yedeğini güvenli bir yerde sakla.)*

</details>

---

## Lisans

Kaynak kodu [MIT](LICENSE) lisanslıdır. Tüm piksel çizimler bu proje için kodla üretilmiştir; örnek parça fotoğrafları ve `jsQR` kütüphanesi kendi açık lisanslarıyla dağıtılır: [belgeler/GORSEL-KAYNAKLARI.md](belgeler/GORSEL-KAYNAKLARI.md).

---

<div align="center">

**Çekmecelerde kaybolan dirençlerin veya ters polariteye kurban giden bir ESP32'n varsa projeye bir ⭐ bırakmayı unutma!**

</div>
