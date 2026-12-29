"""GitHub'daki yeni sürümü bulur, indirir ve kurulumu başlatır.

GitHub'a yalnız "son sürüm hangisi" diye sorulur, envanterden hiçbir şey gönderilmez.
İnen dosyanın SHA-256 özeti GitHub'ın bildirdiğiyle aynı değilse kurulmaz.
"""
import hashlib, json, pathlib, platform, re, shutil, ssl, subprocess, sys, tempfile, threading, urllib.error, urllib.request

REPO = "mugoexe/parca-envanteri"
LIMIT = 400 * 1024 * 1024
BUSY = ("checking", "downloading", "installing")


def number(v):
    """v1.14 -> (1, 14). Tanınmayan sürüm yazısı için None."""
    m = re.fullmatch(r"v?(\d+)\.(\d+)", v or "")
    return m and (int(m[1]), int(m[2]))


def kind(root):
    """(paket soneki, kurulum yolu). Sonek yoksa kullanıcı indirme sayfasına yönlendirilir."""
    if sys.platform == "darwin":
        return f"-macos-{'apple-silicon' if platform.machine() == 'arm64' else 'intel'}.dmg", "dmg"
    if pathlib.Path(root) == pathlib.Path("/usr/share/parca-envanteri") and shutil.which("pkexec"):
        if pathlib.Path("/var/lib/dpkg/info/parca-envanteri.list").exists():
            return "-linux.deb", "apt-get"
        if shutil.which("dnf"):
            return "-linux.rpm", "dnf"
    return None, None


def tls():
    try:
        import certifi  # macOS paketinde Python sistemin sertifikalarını bulamaz
        return ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        return ssl.create_default_context()


class SameScheme(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, new):
        if req.full_url.startswith("https://") and not new.startswith("https://"):
            raise urllib.error.URLError("güvensiz yönlendirme")
        return super().redirect_request(req, fp, code, msg, headers, new)


class Updater:
    def __init__(self, root, api="https://api.github.com", site="https://github.com", how=None, run=subprocess.run):
        self.now = (pathlib.Path(root) / "SURUM").read_text().strip()
        self.api, self.run = api, run
        self.files, self.page = f"{site}/{REPO}/releases/download/", f"{site}/{REPO}/releases/latest"
        self.suffix, self.how = how or kind(root)
        self.lock, self.asset, self.thread = threading.Lock(), None, None
        self.s = {"state": "idle", "version": "", "pct": 0, "msg": ""}

    def status(self):
        return {**self.s, "now": self.now, "page": self.page, "self": bool(self.suffix)}

    def set(self, state, msg="", **k):
        self.s = {**self.s, "state": state, "msg": msg, **k}

    def start(self, op):
        with self.lock:
            if self.s["state"] not in BUSY and (op == "check" or op == "install" and self.asset):
                self.set("checking" if op == "check" else "downloading", pct=0)
                self.thread = threading.Thread(target=self.check if op == "check" else self.install, daemon=True)
                self.thread.start()
        return self.status()

    def open(self, url):
        op = urllib.request.build_opener(SameScheme, urllib.request.HTTPSHandler(context=tls()))
        return op.open(urllib.request.Request(url, headers={"User-Agent": "parca-envanteri", "Accept": "application/vnd.github+json, */*"}), timeout=20)

    def check(self):
        self.asset = None
        try:
            with self.open(f"{self.api}/repos/{REPO}/releases/latest") as r:
                d = json.loads(r.read(4 << 20))
            new = number(d["tag_name"])
            if not new or new <= number(self.now):
                return self.set("none", version="")
            version = "%d.%d" % new
            if self.suffix:
                a = next((a for a in d["assets"] if a["name"] == f"parca-envanteri-{version}{self.suffix}"), None)
                if not a or not a["browser_download_url"].startswith(self.files) or not re.fullmatch(r"sha256:[0-9a-f]{64}", a.get("digest") or ""):
                    return self.set("none", version="")  # paket henüz yüklenmemiş
                self.asset = a
            self.set("available", version=version)
        except urllib.error.HTTPError as e:
            self.set(*(("none",) if e.code == 404 else ("offline", "GitHub şu an yanıt vermiyor. Biraz sonra yeniden dene.")))
        except (OSError, ValueError, KeyError, TypeError):
            self.set("offline", "GitHub'a ulaşılamadı. İnternet bağlantını kontrol et.")

    def install(self):
        a, tmp = self.asset, pathlib.Path(tempfile.mkdtemp(prefix="parca-guncelleme-"))
        keep = False
        try:
            f, h, n, size = tmp / a["name"], hashlib.sha256(), 0, int(a["size"])
            with self.open(a["browser_download_url"]) as r, open(f, "wb") as o:
                while part := r.read(1 << 16):
                    n += len(part)
                    if n > min(size, LIMIT):
                        raise ValueError
                    h.update(part)
                    o.write(part)
                    self.s = {**self.s, "pct": n * 100 // size}
            if "sha256:" + h.hexdigest() != a["digest"]:
                raise ValueError
            self.set("installing")
            if self.how == "dmg":
                self.run(["open", str(f)], check=True)
                keep = True
                return self.set("done", "Açılan pencerede uygulamayı Applications klasörüne sürükle ve eskisinin yerine koy. Sonra uygulamayı kapatıp yeniden aç.")
            r = self.run(["pkexec", self.how, "install", "-y", str(f)], capture_output=True, text=True, stdin=subprocess.DEVNULL)
            if r.returncode in (126, 127):
                return self.set("available", "Yönetici izni verilmedi, güncelleme kurulmadı.")
            if r.returncode:
                print("Güncelleme kurulamadı:", r.stdout, r.stderr)
                return self.set("available", "Güncelleme kurulamadı. İndirme sayfasından elle kurabilirsin.")
            self.set("done", "Güncelleme kuruldu. Uygulamayı kapatıp yeniden aç.")
        except ValueError:
            self.set("available", "İnen dosya doğrulanamadı, kurulmadı. Yeniden dene.")
        except (OSError, subprocess.SubprocessError):
            self.set("available", "Güncelleme indirilemedi. İnternet bağlantını kontrol edip yeniden dene.")
        finally:
            if not keep:
                shutil.rmtree(tmp, ignore_errors=True)
