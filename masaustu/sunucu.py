"""Yerel kayıt ve eşitleme sunucusu.

İki dinleyici vardır:
- 127.0.0.1 üzerinde HTTP: yalnız bu bilgisayardaki pencere kullanır.
- Kullanıcı telefon bağlantısını açarsa ağ üzerinde HTTPS: yalnız /sync ve /blob, eşleşme anahtarıyla.
"""
import base64, datetime, hashlib, hmac, json, os, pathlib, re, secrets, socket, socketserver, sqlite3, ssl, subprocess, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LAN_PORT = 47812
KEY = re.compile(r"(parts|boxes|projects|graves|shop|_gone)/[\w-]{1,64}", re.A)
BLOB = re.compile(r"[\w-]{8,64}", re.A)
STAMP = re.compile(r"\d{15}-[a-z0-9]{6}")
MAX_BODY = 32 * 1024 * 1024
TYPES = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".jpg": "image/jpeg", ".svg": "image/svg+xml"}


def flat(v):
    o = {}
    for k, x in (v or {}).items():
        if k == "items" and isinstance(x, dict):
            o["items"] = {}
            o.update({"items/" + i: n for i, n in x.items()})
        else:
            o[k] = x
    return o


def stamps(d):
    return {**dict.fromkeys(flat(d["v"]), d["s"]), **(d.get("f") or {})}


def merge(a, b):
    """İki sürümü alan alan birleştirir. platform.js içindeki merge ile birebir aynı kural."""
    if not a:
        return {**b, "f": stamps(b) if b["v"] is not None else None}
    if a["v"] is None or b["v"] is None:
        w = b if b["s"] > a["s"] else a
        return {**w, "f": stamps(w) if w["v"] is not None else None}
    fa, fb, va, vb, f, vals = stamps(a), stamps(b), flat(a["v"]), flat(b["v"]), {}, {}
    for k in {**fa, **fb}:
        second = fb.get(k, "") > fa.get(k, "")
        f[k] = fb[k] if second else fa[k]
        src = vb if second else va
        if k in src:
            vals[k] = src[k]
    v = {k: {} if k == "items" and isinstance(x, dict) else x for k, x in vals.items() if not k.startswith("items/")}
    for k, x in vals.items():
        if k.startswith("items/") and isinstance(v.get("items"), dict):
            v["items"][k[6:]] = x
    return {"k": a["k"], "v": v, "s": max(a["s"], b["s"]), "f": f}


class Store:
    def __init__(self, folder):
        self.dir = pathlib.Path(folder)
        self.dir.mkdir(parents=True, exist_ok=True)
        os.chmod(self.dir, 0o700)
        self.lock = threading.RLock()
        self.db = sqlite3.connect(self.dir / "envanter.db", check_same_thread=False)
        self.db.executescript(
            "PRAGMA journal_mode=WAL;"
            "CREATE TABLE IF NOT EXISTS docs(k TEXT PRIMARY KEY, v TEXT, s TEXT NOT NULL, seq INTEGER NOT NULL, f TEXT);"
            "CREATE INDEX IF NOT EXISTS docs_seq ON docs(seq);"
            "CREATE TABLE IF NOT EXISTS blobs(id TEXT PRIMARY KEY, data BLOB NOT NULL);"
            "CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT NOT NULL);")
        if "f" not in [c[1] for c in self.db.execute("PRAGMA table_info(docs)")]:
            self.db.execute("ALTER TABLE docs ADD COLUMN f TEXT")
        for k, v in (("hub", secrets.token_hex(8)), ("token", secrets.token_urlsafe(24)), ("lan", "0"), ("guncelle", "1")):
            self.db.execute("INSERT OR IGNORE INTO meta VALUES(?,?)", (k, v))
        self.db.commit()

    def get(self, k):
        with self.lock:
            return self.db.execute("SELECT v FROM meta WHERE k=?", (k,)).fetchone()[0]

    def put(self, k, v):
        with self.lock, self.db:
            self.db.execute("UPDATE meta SET v=? WHERE k=?", (v, k))

    def sync(self, req):
        since, docs = int(req.get("since", 0)), req.get("docs", [])
        hub = self.get("hub")
        if req.get("hub") and req["hub"] != hub:
            return {"reset": True, "hub": hub}
        for d in docs:
            if not (KEY.fullmatch(d["k"]) and STAMP.fullmatch(d["s"]) and (d["v"] is None or isinstance(d["v"], dict))):
                raise ValueError("geçersiz belge")
            f = d.get("f")
            if f is not None and not (isinstance(f, dict) and all(isinstance(x, str) and STAMP.fullmatch(x) and x <= d["s"] for x in f.values())):
                raise ValueError("geçersiz alan damgası")
        with self.lock, self.db:
            seq = self.db.execute("SELECT COALESCE(MAX(seq),0) FROM docs").fetchone()[0]
            for d in docs:
                row = self.db.execute("SELECT k,v,s,f FROM docs WHERE k=?", (d["k"],)).fetchone()
                cur = row and self.doc(row)
                new = merge(cur, d)
                if cur and new["s"] == cur["s"] and (new["v"] is None) == (cur["v"] is None) and (new["v"] is None or new["f"] == stamps(cur)):
                    continue
                seq += 1
                self.db.execute("INSERT OR REPLACE INTO docs(k,v,s,seq,f) VALUES(?,?,?,?,?)",
                                (d["k"], None if new["v"] is None else json.dumps(new["v"], ensure_ascii=False), new["s"], seq,
                                 json.dumps(new["f"]) if new["f"] else None))
                if d["k"].startswith("_gone/"):
                    self.db.execute("DELETE FROM blobs WHERE id=?", (d["k"][6:],))
            rows = self.db.execute("SELECT k,v,s,f FROM docs WHERE seq>? ORDER BY seq", (since,)).fetchall()
        return {"hub": hub, "seq": seq, "docs": [self.doc(r) for r in rows]}

    @staticmethod
    def doc(r):
        return {"k": r[0], "v": r[1] and json.loads(r[1]), "s": r[2], "f": r[3] and json.loads(r[3])}

    def blob(self, i):
        with self.lock:
            r = self.db.execute("SELECT data FROM blobs WHERE id=?", (i,)).fetchone()
        return r and r[0]

    def put_blob(self, i, data):
        with self.lock, self.db:
            if not self.db.execute("SELECT 1 FROM docs WHERE k=?", ("_gone/" + i,)).fetchone():
                self.db.execute("INSERT OR IGNORE INTO blobs VALUES(?,?)", (i, data))

    def backup(self, folder, name):
        """Yedeği görselleri tek tek okuyarak yazar; boyut sınırı yoktur, yarım kalan dosya yedek sayılmaz."""
        folder.mkdir(parents=True, exist_ok=True)
        with self.lock:
            docs = {k: json.loads(v) for k, v in self.db.execute("SELECT k,v FROM docs WHERE v IS NOT NULL AND k NOT LIKE '\\_%' ESCAPE '\\' ORDER BY k")}
        part = folder / (name + ".yarim")
        try:
            with open(part, "w", encoding="utf-8") as o:
                head = {"tur": "parca-envanteri", "surum": 1, "tarih": datetime.datetime.now(datetime.timezone.utc).isoformat(), "belgeler": docs}
                o.write(json.dumps(head, ensure_ascii=False)[:-1] + ', "gorseller": {')
                sep = ""
                for i in sorted({v["photo"] for v in docs.values() if isinstance(v.get("photo"), str)}):
                    data = self.blob(i)
                    if data:
                        o.write(f'{sep}{json.dumps(i)}: "{base64.b64encode(data).decode()}"')
                        sep = ", "
                o.write("}}")
                o.flush()
                os.fsync(o.fileno())
            os.replace(part, folder / name)
        finally:
            part.unlink(missing_ok=True)
        return folder / name

    def auto_backup(self, folder, keep=5):
        """Günde en çok bir kez, yalnız kayıtlar değiştiyse. Son birkaç otomatik yedek kalır."""
        with self.lock:
            seq = self.db.execute("SELECT COALESCE(MAX(seq),0) FROM docs").fetchone()[0]
            some = self.db.execute("SELECT 1 FROM docs WHERE v IS NOT NULL AND k GLOB 'parts/*' LIMIT 1").fetchone()
            last = self.db.execute("SELECT v FROM meta WHERE k='auto'").fetchone()
        old = json.loads(last[0]) if last else {"seq": -1, "at": 0}
        if not some or old["seq"] == seq or 0 <= time.time() - old["at"] < 86400:
            return None
        f = self.backup(folder, f"otomatik-{datetime.datetime.now():%Y-%m-%d-%H%M%S}.json")
        with self.lock, self.db:
            self.db.execute("INSERT OR REPLACE INTO meta VALUES('auto',?)", (json.dumps({"seq": seq, "at": time.time()}),))
        for x in sorted(p for p in folder.glob("otomatik-*.json") if re.fullmatch(r"otomatik-[\d-]{17}\.json", p.name))[:-keep]:
            x.unlink()
        return f

    def cert(self):
        crt, key = self.dir / "sertifika.pem", self.dir / "anahtar.pem"
        if not (crt.exists() and key.exists()):
            old = os.umask(0o077)
            try:
                subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes",
                                "-days", "7300", "-subj", "/CN=parca-envanteri", "-keyout", str(key), "-out", str(crt)],
                               check=True, capture_output=True, stdin=subprocess.DEVNULL)
            finally:
                os.umask(old)
        fp = hashlib.sha256(ssl.PEM_cert_to_DER_cert(crt.read_text())).digest()
        return crt, key, base64.urlsafe_b64encode(fp).decode().rstrip("=")


def lan_ip():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("192.0.2.1", 9))  # paket gönderilmez, yalnız çıkış arayüzü bulunur
            return s.getsockname()[0]
        except OSError:
            return ""


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 30
    hub = None
    lan = False

    def log_message(self, *a):
        pass

    def reply(self, code, body=b"", kind="application/json"):
        if not isinstance(body, bytes):
            body = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def deny(self, code, n):
        """Gövdeyi atıp öyle yanıtlar; okunmadan kapatılırsa istemci yanıtı göremez."""
        while n > 0 and (part := self.rfile.read(min(n, 65536))):
            n -= len(part)
        self.close_connection = True
        self.reply(code)

    def allowed(self):
        want = self.hub.store.get("token") if self.lan else self.hub.local_token
        return hmac.compare_digest(self.headers.get("Authorization", "").encode(), ("Bearer " + want).encode())

    def handle_any(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n < 0 or n > MAX_BODY:
            self.close_connection = True
            return self.reply(413)
        path = self.path.split("?")[0]
        if not self.lan:
            if self.headers.get("Host") != f"127.0.0.1:{self.hub.port}":
                return self.deny(403, n)
            if self.command == "GET" and not path.startswith(("/blob/", "/desk/")):
                return self.static(path)
        if not self.allowed():
            return self.deny(403, n)
        body, st = self.rfile.read(n), self.hub.store
        if self.command == "POST" and path == "/sync":
            return self.reply(200, st.sync(json.loads(body)))
        if path.startswith("/blob/") and BLOB.fullmatch(path[6:]):
            if self.command == "PUT":
                if not body.startswith(b"\xff\xd8\xff"):
                    return self.reply(415)
                st.put_blob(path[6:], body)
                return self.reply(200, {})
            data = st.blob(path[6:])
            return self.reply(200, data, "image/jpeg") if data else self.reply(404)
        if not self.lan and path.startswith("/desk/"):
            return self.reply(200, self.hub.desk(self.command, path[6:], body))
        self.reply(404)

    def static(self, path):
        root = self.hub.web.resolve()
        f = (root / (path.lstrip("/") or "index.html")).resolve()
        if root not in f.parents or not f.is_file() or f.suffix not in TYPES:
            return self.reply(404)
        self.reply(200, f.read_bytes(), TYPES[f.suffix])

    def run(self):
        try:
            self.handle_any()
        except (BrokenPipeError, ConnectionError, TimeoutError):
            self.close_connection = True
        except (ValueError, KeyError, TypeError):
            self.close_connection = True
            self.reply(400)

    do_GET = do_POST = do_PUT = run


class Server(ThreadingHTTPServer):
    daemon_threads = True

    def server_bind(self):
        """HTTPServer burada bilgisayarın adını DNS'e sorar; macOS'ta yanıt gelene kadar uygulama donar. Ad kullanılmıyor."""
        socketserver.TCPServer.server_bind(self)
        self.server_name, self.server_port = self.server_address[:2]


class TlsServer(Server):
    """El sıkışmayı bağlantının kendi iş parçacığında yapar; takılan bir istemci diğerlerini bekletmez."""

    def __init__(self, addr, handler, ctx):
        self.ctx = ctx
        super().__init__(addr, handler)

    def finish_request(self, request, client_address):
        request.settimeout(15)
        try:
            with self.ctx.wrap_socket(request, server_side=True) as s:
                self.RequestHandlerClass(s, client_address, self)
        except (ssl.SSLError, OSError):
            pass


class Hub:
    def __init__(self, folder, web, backups, port=0, lan_port=LAN_PORT, updater=None):
        self.store, self.web, self.backups, self.lan_port = Store(folder), pathlib.Path(web), pathlib.Path(backups), lan_port
        self.local_token, self.tls, self.udp, self.asker, self.error = secrets.token_urlsafe(24), None, None, None, ""
        self.updater = updater
        self.local = Server(("127.0.0.1", port), type("Local", (Handler,), {"hub": self}))
        self.port = self.local.server_address[1]
        threading.Thread(target=self.local.serve_forever, daemon=True).start()
        if self.store.get("lan") == "1":
            self.lan_on()
        threading.Thread(target=self.auto_loop, daemon=True).start()

    def auto_loop(self):
        while True:
            time.sleep(60)
            try:
                self.store.auto_backup(self.backups)
            except (OSError, sqlite3.Error, ValueError) as e:
                print("Otomatik yedek alınamadı:", e)
            time.sleep(3600)

    def lan_on(self):
        if self.tls:
            return
        try:
            crt, key, _ = self.store.cert()
            ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
            ctx.minimum_version = ssl.TLSVersion.TLSv1_2
            ctx.load_cert_chain(crt, key)
            self.tls = TlsServer(("0.0.0.0", self.lan_port), type("Lan", (Handler,), {"hub": self, "lan": True}), ctx)
            threading.Thread(target=self.tls.serve_forever, daemon=True).start()
            self.udp = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            self.udp.bind(("0.0.0.0", self.lan_port))
            self.udp.settimeout(1)
            self.asker = threading.Thread(target=self.answer, args=(self.udp,), daemon=True)
            self.asker.start()
            self.error = ""
        except (OSError, subprocess.CalledProcessError) as e:
            self.lan_off()
            self.error = str(e)

    def answer(self, sock):
        """Bilgisayarın adresi değişirse telefon yayınla sorar. Kimlik yine sertifikayla doğrulanır."""
        while self.udp is sock:
            try:
                msg, who = sock.recvfrom(64)
                if msg == b"PARCA?":
                    sock.sendto(b"PARCA!", who)
            except TimeoutError:
                continue
            except OSError:
                return

    def lan_off(self):
        if self.tls:
            self.tls.shutdown()
            self.tls.server_close()
        udp, self.tls, self.udp = self.udp, None, None
        if udp:
            try:
                udp.shutdown(socket.SHUT_RDWR)  # Linux'ta bekleyen okumayı hemen bitirir, macOS'ta süre dolunca biter
            except OSError:
                pass
            if self.asker:
                self.asker.join(3)
            udp.close()

    def desk(self, method, what, body):
        if method == "POST" and what == "update" and self.updater:
            op = json.loads(body)["op"]
            if op in ("auto-on", "auto-off"):
                self.store.put("guncelle", "1" if op == "auto-on" else "0")
            elif op not in ("status", "check", "install"):
                raise ValueError("bilinmeyen istek")
            return {**self.updater.start(op), "auto": self.store.get("guncelle") == "1"}
        if method == "POST" and what == "lan":
            on = json.loads(body)["on"] is True
            self.store.put("lan", "1" if on else "0")
            self.lan_on() if on else self.lan_off()
        elif method == "POST" and what == "unpair":
            self.store.put("token", secrets.token_urlsafe(24))
        elif method == "POST" and what == "backup":
            f = self.store.backup(self.backups, f"envanter-{datetime.datetime.now():%Y-%m-%d-%H%M%S}.json")
            return {"path": str(f)}
        elif what != "status":
            raise ValueError("bilinmeyen istek")
        ip = lan_ip()
        out = {"on": bool(self.tls), "ip": ip, "error": self.error}
        if self.tls and ip:
            out["pair"] = f"parca://pair?h={ip}&p={self.lan_port}&f={self.store.cert()[2]}&t={self.store.get('token')}"
        return out
