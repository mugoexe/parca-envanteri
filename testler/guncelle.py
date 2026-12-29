#!/usr/bin/env python3
"""Güncelleyicinin denemesi. Sahte bir GitHub kullanır, hiçbir şey kurmaz: python3 testler/guncelle.py"""
import hashlib, json, pathlib, subprocess, sys, tempfile, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "masaustu"))
sys.dont_write_bytecode = True
from guncelle import REPO, Updater, number

DATA = b"paket" * 50000


class Fake(BaseHTTPRequestHandler):
    release, body = None, DATA

    def log_message(self, *a):
        pass

    def do_GET(self):
        out = self.body if "/download/" in self.path else json.dumps(self.release).encode()
        self.send_response(200 if self.release else 404)
        self.send_header("Content-Length", str(len(out)))
        self.end_headers()
        self.wfile.write(out)


srv = ThreadingHTTPServer(("127.0.0.1", 0), Fake)
threading.Thread(target=srv.serve_forever, daemon=True).start()
SITE = f"http://127.0.0.1:{srv.server_address[1]}"


def release(v, suffix="-linux.rpm", digest=None, url=None):
    name = f"parca-envanteri-{v}{suffix}"
    return {"tag_name": "v" + v, "assets": [{"name": name, "size": len(DATA), "digest": digest or "sha256:" + hashlib.sha256(DATA).hexdigest(),
                                             "browser_download_url": url or f"{SITE}/{REPO}/releases/download/v{v}/{name}"}]}


with tempfile.TemporaryDirectory() as t:
    pathlib.Path(t, "SURUM").write_text("1.9\n")
    calls = []

    def run(cmd, code=0, **k):
        f = pathlib.Path(cmd[-1])
        calls.append((cmd[:-1], f.read_bytes() == DATA, f))
        return subprocess.CompletedProcess(cmd, code, "", "")

    def go(rel, code=0, how=("-linux.rpm", "dnf"), api=SITE, body=DATA, install=True):
        Fake.release, Fake.body = rel, body
        calls.clear()
        u = Updater(t, api, SITE, how, lambda c, **k: run(c, code, **k))
        for op in ("check", "install")[:1 + install]:
            u.start(op)
            u.thread.join(10)
        return u.status()

    assert number("v1.10") > number("1.9") and number("1.9-beta") is None
    s = go(release("1.10"), install=False)
    assert (s["state"], s["version"], s["now"], s["self"]) == ("available", "1.10", "1.9", True), s
    s = go(release("1.10"))
    assert s["state"] == "done" and calls[0][:2] == (["pkexec", "dnf", "install", "-y"], True), (s, calls)
    assert not calls[0][2].exists(), "inen dosya geride kaldı"
    for rel in (None, release("1.9"), release("1.8"), release("1.10", "-linux.deb"), release("1.10", url="http://baska.invalid/x"), release("1.10", digest="yok")):
        assert go(rel)["state"] == "none" and not calls, rel
    assert go(release("1.10", digest="sha256:" + "0" * 64))["state"] == "available" and not calls, "bozuk dosya kuruldu"
    assert go(release("1.10"), body=DATA + b"x")["state"] == "available" and not calls, "fazla uzun dosya kuruldu"
    assert "izni verilmedi" in go(release("1.10"), code=126)["msg"]
    assert "elle" in go(release("1.10"), code=1)["msg"]
    assert go(release("1.10"), api="http://127.0.0.1:9")["state"] == "offline"
    s = go(release("1.10"), how=(None, None))
    assert s["state"] == "available" and not s["self"] and not calls, s
print("Güncelleme denemesi geçti.")
