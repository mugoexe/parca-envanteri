#!/usr/bin/python3
"""Parça envanteri, Linux uygulaması. macOS karşılığı: parca-envanteri-mac.py

--dene: arayüz gerçekten açılıyor mu diye bakar, sonucu yazıp kapanır. Kayıtlara dokunmaz.
"""
import json, os, pathlib, sys, tempfile
import gi
gi.require_version("Gtk", "3.0")
gi.require_version("WebKit2", "4.1")
from gi.repository import Gio, GLib, Gtk, WebKit2

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "masaustu"))
sys.dont_write_bytecode = True
from guncelle import Updater
from sunucu import Hub

TRY = "--dene" in sys.argv
READY = ("document.querySelector('#add')&&window.Kutup&&Kutup.L.length>100&&Store.DESK&&document.querySelector('#dot').className==='ok'"
         "?'tamam':document.readyState+' '+document.querySelector('#dot')?.className")


class App(Gtk.Application):
    def __init__(self):
        super().__init__(application_id="io.github.parca_envanteri" + (".dene" if TRY else ""))
        self.win = None

    def do_activate(self):
        if self.win:
            return self.win.present()
        docs = GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_DOCUMENTS) or str(pathlib.Path.home())
        data = pathlib.Path(GLib.get_user_data_dir()) / "parca-envanteri"
        if TRY:
            docs = tempfile.mkdtemp()
            data = pathlib.Path(docs) / "kayit"
        hub = Hub(data, ROOT / "web", pathlib.Path(docs) / "Parça envanteri yedekleri", updater=Updater(ROOT))
        origin = f"http://127.0.0.1:{hub.port}"
        ucm = WebKit2.UserContentManager()
        ucm.add_script(WebKit2.UserScript.new(f"window.__DESK={json.dumps({'token': hub.local_token})}", WebKit2.UserContentInjectedFrames.TOP_FRAME,
                                              WebKit2.UserScriptInjectionTime.START, ["http://127.0.0.1/*"], None))
        view = WebKit2.WebView(web_context=WebKit2.WebContext.new_ephemeral(), user_content_manager=ucm)
        view.get_settings().set_javascript_can_access_clipboard(True)
        view.connect("decide-policy", self.policy, origin)
        self.win = Gtk.ApplicationWindow(application=self, title="Parça envanteri", default_width=1120, default_height=860)
        icon = ROOT / "masaustu" / "simge.svg"
        if icon.exists():
            self.win.set_icon_from_file(str(icon))
        self.win.add(view)
        view.load_uri(origin + "/")
        self.win.show_all()
        if TRY:
            self.tries = 0
            GLib.timeout_add(1000, self.try_page, view)

    def try_page(self, view):
        def done(v, res):
            try:
                value = v.evaluate_javascript_finish(res).to_string()
            except GLib.Error as e:
                value = e.message
            if value == "tamam":
                print("Arayüz açıldı, kayıt bağlantısı çalışıyor.", flush=True)
                os._exit(0)
            if self.tries > 40:
                print("Arayüz açılamadı:", value, flush=True)
                os._exit(1)
        self.tries += 1
        view.evaluate_javascript(READY, -1, None, None, None, done)
        return True

    def policy(self, view, decision, kind, origin):
        if kind == WebKit2.PolicyDecisionType.RESPONSE:
            return False
        uri = decision.get_navigation_action().get_request().get_uri()
        if uri.startswith(origin + "/"):
            return False
        decision.ignore()
        if uri.startswith("https://"):
            Gio.AppInfo.launch_default_for_uri(uri, None)
        return True


if __name__ == "__main__":
    GLib.set_prgname("io.github.parca_envanteri")  # Wayland pencere simgesini bu adla kısayol dosyasından bulur
    sys.exit(App().run(sys.argv[:1]))
