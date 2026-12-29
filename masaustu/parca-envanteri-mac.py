"""Parça envanteri, macOS uygulaması. Linux'taki pencerenin karşılığı: aynı arayüz, aynı yerel sunucu.

--dene: arayüz gerçekten açılıyor mu diye bakar, sonucu yazıp kapanır (otomatik derleme kullanır).
"""
import json, os, pathlib, sys, tempfile
from AppKit import (NSApp, NSApplication, NSApplicationActivationPolicyRegular, NSBackingStoreBuffered, NSMakeRect, NSMenu, NSMenuItem,
                    NSModalResponseOK, NSOpenPanel, NSPrintInfo, NSWindow, NSWindowStyleMaskClosable, NSWindowStyleMaskMiniaturizable,
                    NSWindowStyleMaskResizable, NSWindowStyleMaskTitled, NSWorkspace)
from Foundation import NSURL, NSObject, NSTimer, NSURLRequest
from WebKit import (WKNavigationActionPolicyAllow, WKNavigationActionPolicyCancel, WKUserScript, WKUserScriptInjectionTimeAtDocumentStart,
                    WKWebsiteDataStore, WKWebView, WKWebViewConfiguration)

ROOT = pathlib.Path(getattr(sys, "_MEIPASS", pathlib.Path(__file__).resolve().parent.parent))
sys.path.insert(0, str(ROOT / "masaustu"))
sys.dont_write_bytecode = True
from guncelle import Updater
from sunucu import Hub

TRY = "--dene" in sys.argv
NAME = "Parça envanteri"
# WKWebView window.print() çağrısını yok sayar; etiket basmak için çağrı uygulamaya iletilir.
PRINT = "window.print=()=>webkit.messageHandlers.yazdir.postMessage('');"


class Delegate(NSObject):
    def applicationDidFinishLaunching_(self, note):
        home = pathlib.Path(tempfile.mkdtemp()) if TRY else pathlib.Path.home()
        self.hub = Hub(home / "Library" / "Application Support" / "parca-envanteri", ROOT / "web", home / "Documents" / "Parça envanteri yedekleri", updater=Updater(ROOT))
        self.origin = f"http://127.0.0.1:{self.hub.port}"
        conf = WKWebViewConfiguration.alloc().init()
        conf.setWebsiteDataStore_(WKWebsiteDataStore.nonPersistentDataStore())
        ucm = conf.userContentController()
        js = f"window.__DESK={json.dumps({'token': self.hub.local_token})};{PRINT}"
        ucm.addUserScript_(WKUserScript.alloc().initWithSource_injectionTime_forMainFrameOnly_(js, WKUserScriptInjectionTimeAtDocumentStart, True))
        ucm.addScriptMessageHandler_name_(self, "yazdir")
        frame = NSMakeRect(0, 0, 1120, 860)
        self.view = WKWebView.alloc().initWithFrame_configuration_(frame, conf)
        self.view.setNavigationDelegate_(self)
        self.view.setUIDelegate_(self)
        style = NSWindowStyleMaskTitled | NSWindowStyleMaskClosable | NSWindowStyleMaskMiniaturizable | NSWindowStyleMaskResizable
        self.win = NSWindow.alloc().initWithContentRect_styleMask_backing_defer_(frame, style, NSBackingStoreBuffered, False)
        self.win.setReleasedWhenClosed_(False)
        self.win.setTitle_(NAME)
        self.win.setContentView_(self.view)
        self.win.center()
        self.win.setFrameAutosaveName_("ana")
        self.win.makeKeyAndOrderFront_(None)
        NSApp.activateIgnoringOtherApps_(True)
        self.view.loadRequest_(NSURLRequest.requestWithURL_(NSURL.URLWithString_(self.origin + "/")))
        if TRY:
            self.tries = 0
            NSTimer.scheduledTimerWithTimeInterval_target_selector_userInfo_repeats_(1.0, self, "tryPage:", None, True)

    def applicationShouldTerminateAfterLastWindowClosed_(self, app):
        return True

    # Yalnız kendi sayfamız pencerede açılır; dış bağlantılar tarayıcıya gider.
    def webView_decidePolicyForNavigationAction_decisionHandler_(self, view, action, handler):
        url = action.request().URL()
        uri = url.absoluteString() if url else ""
        if uri.startswith(self.origin + "/"):
            return handler(WKNavigationActionPolicyAllow)
        handler(WKNavigationActionPolicyCancel)
        if uri.startswith("https://"):
            NSWorkspace.sharedWorkspace().openURL_(url)

    def webView_createWebViewWithConfiguration_forNavigationAction_windowFeatures_(self, view, conf, action, features):
        url = action.request().URL()
        if url and url.absoluteString().startswith("https://"):
            NSWorkspace.sharedWorkspace().openURL_(url)
        return None

    # Fotoğraf ekleme ve yedek seçme
    def webView_runOpenPanelWithParameters_initiatedByFrame_completionHandler_(self, view, params, frame, handler):
        panel = NSOpenPanel.openPanel()
        panel.setAllowsMultipleSelection_(params.allowsMultipleSelection())
        panel.beginSheetModalForWindow_completionHandler_(self.win, lambda r: handler(panel.URLs() if r == NSModalResponseOK else None))

    def userContentController_didReceiveScriptMessage_(self, ucm, message):
        op = self.view.printOperationWithPrintInfo_(NSPrintInfo.sharedPrintInfo())
        op.view().setFrame_(self.view.bounds())
        op.runOperationModalForWindow_delegate_didRunSelector_contextInfo_(self.win, None, None, None)

    def tryPage_(self, timer):
        self.tries += 1

        def done(value, error):
            if value == "tamam":
                # Paketin içindeki Python güvenli bağlantı kurabiliyor mu? Sürüm sorusuna ne yanıt geldiği önemsiz.
                up = self.hub.updater
                up.check()
                if "ulaşılamadı" in up.s["msg"]:
                    print("GitHub'a güvenli bağlantı kurulamadı.", flush=True)
                    os._exit(1)
                print("Arayüz açıldı, kayıt bağlantısı çalışıyor.", flush=True)
                os._exit(0)
            if self.tries > 40:
                print("Arayüz açılamadı:", value, error, flush=True)
                os._exit(1)
        self.view.evaluateJavaScript_completionHandler_(
            "document.querySelector('#add')&&window.Kutup&&Kutup.L.length>100&&Store.DESK&&document.querySelector('#dot').className==='ok'?'tamam':document.readyState+' '+document.querySelector('#dot')?.className", done)


def menu():
    """Menü olmazsa Cmd+C, Cmd+V ve Cmd+Q çalışmaz."""
    bar = NSMenu.alloc().init()
    groups = [(NAME, [("Gizle", "hide:", "h"), (f"{NAME} uygulamasından çık", "terminate:", "q")]),
              ("Düzen", [("Geri al", "undo:", "z"), ("Yinele", "redo:", "Z"), ("Kes", "cut:", "x"), ("Kopyala", "copy:", "c"),
                         ("Yapıştır", "paste:", "v"), ("Tümünü seç", "selectAll:", "a")]),
              ("Pencere", [("Küçült", "performMiniaturize:", "m"), ("Kapat", "performClose:", "w")])]
    for title, items in groups:
        top, sub = NSMenuItem.alloc().init(), NSMenu.alloc().initWithTitle_(title)
        for text, action, key in items:
            sub.addItemWithTitle_action_keyEquivalent_(text, action, key)
        top.setSubmenu_(sub)
        bar.addItem_(top)
    return bar


if __name__ == "__main__":
    app = NSApplication.sharedApplication()
    app.setActivationPolicy_(NSApplicationActivationPolicyRegular)
    app.setMainMenu_(menu())
    delegate = Delegate.alloc().init()
    app.setDelegate_(delegate)
    app.run()
