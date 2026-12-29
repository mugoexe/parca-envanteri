package io.github.parca_envanteri;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/** Arayüzü APK içindeki dosyalardan açar. Ağ erişimi yalnız eşleşmiş bilgisayara (bkz. Link) ve güncelleme için GitHub'adır (bkz. Update). */
public class MainActivity extends Activity {
    static final String HOST = "parca.invalid";
    static final int PICK = 1, SAVE = 2, CAMERA = 3;
    WebView web;
    Link link;
    Update update;
    ValueCallback<Uri[]> picking;
    PermissionRequest asking;
    String saving, opening;
    boolean ready;
    final ExecutorService io = Executors.newSingleThreadExecutor();

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        SharedPreferences prefs = getSharedPreferences("esleme", MODE_PRIVATE);
        link = new Link(this, prefs);
        update = new Update(this);
        opening = linkOf(getIntent());
        web = new WebView(this);
        web.setBackgroundColor(0xff121315);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new Chrome());
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xff121315);
        root.addView(web);
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            root.setOnApplyWindowInsetsListener((View v, WindowInsets in) -> {
                android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        web.loadUrl("https://" + HOST + "/index.html");
    }

    static String linkOf(Intent i) {
        // Dışarıdan yalnız kutu bağlantısı kabul edilir. Eşleşme kodu yalnız uygulamanın içinden okutulur,
        // yoksa başka bir uygulama telefonu sessizce kendi adresine bağlayabilirdi.
        String s = i != null && Intent.ACTION_VIEW.equals(i.getAction()) ? i.getDataString() : null;
        return s != null && s.startsWith("parca://kutu/") ? s : null;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        opening = linkOf(i);
        openPending();
    }

    void openPending() {
        if (ready && opening != null) {
            js("openLink(" + JSONObject.quote(opening) + ")");
            opening = null;
        }
    }

    void js(String code) {
        runOnUiThread(() -> web.evaluateJavascript(code, null));
    }

    void say(String m) {
        runOnUiThread(() -> Toast.makeText(this, m, Toast.LENGTH_LONG).show());
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("window.App?App.back():false", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        io.shutdown();
        update.close();
        web.destroy();
        super.onDestroy();
    }

    /** Sayfanın çağırabildiği işler. Sayfa yalnız APK'daki dosyalardan gelir. */
    class Bridge {
        @JavascriptInterface
        public boolean paired() {
            return link.paired();
        }

        @JavascriptInterface
        public boolean pair(String url) {
            return link.pair(url);
        }

        @JavascriptInterface
        public void unpair() {
            link.unpair();
        }

        @JavascriptInterface
        public String update(String op) {
            return update.op(op);
        }

        @JavascriptInterface
        public void ready() {
            runOnUiThread(() -> {
                ready = true;
                openPending();
            });
        }

        @JavascriptInterface
        public void http(int id, String method, String path, String body) {
            io.execute(() -> {
                Link.Reply r;
                try {
                    r = link.send(method, path, Base64.decode(body, Base64.DEFAULT));
                } catch (RuntimeException e) {
                    // Ağ katmanındaki beklenmedik bir hata uygulamayı kapatmasın; sayfa "ulaşılamadı" görür.
                    android.util.Log.w("parca", e);
                    r = new Link.Reply();
                }
                js("__reply(" + id + "," + r.status + ",\"" + Base64.encodeToString(r.body, Base64.NO_WRAP) + "\")");
            });
        }

        @JavascriptInterface
        public void save(String name, String text) {
            runOnUiThread(() -> {
                saving = text;
                startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE, name), SAVE);
            });
        }
    }

    class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            if ("blob".equals(u.getScheme()) || "data".equals(u.getScheme())) return null;
            String p = u.getPath() == null ? "" : u.getPath().replaceFirst("^/", "");
            if (HOST.equals(u.getHost()) && !p.contains("..")) {
                try {
                    String type = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : "image/jpeg";
                    return new WebResourceResponse(type, type.startsWith("text") ? "utf-8" : null, getAssets().open("web/" + p));
                } catch (IOException e) {
                    // aşağıdaki 404'e düşer
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            if (HOST.equals(u.getHost())) return false;
            if ("https".equals(u.getScheme())) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (android.content.ActivityNotFoundException e) {
                    say("Bağlantıyı açacak tarayıcı bulunamadı.");
                }
            }
            return true;
        }
    }

    class Chrome extends WebChromeClient {
        @Override
        public void onPermissionRequest(PermissionRequest r) {
            boolean ours = HOST.equals(r.getOrigin().getHost()) && r.getResources().length == 1
                    && PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r.getResources()[0]);
            if (!ours) {
                r.deny();
            } else if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                r.grant(r.getResources());
            } else {
                asking = r;
                requestPermissions(new String[] {Manifest.permission.CAMERA}, CAMERA);
            }
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (picking != null) picking.onReceiveValue(null);
            picking = cb;
            boolean image = p.getAcceptTypes().length > 0 && p.getAcceptTypes()[0].startsWith("image");
            // Bazı dosya yöneticileri .json türünü tanımaz; dosyanın kendisini sayfa denetler.
            startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(image ? "image/*" : "*/*"), PICK);
            return true;
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] got) {
        if (code != CAMERA || asking == null) return;
        if (got.length > 0 && got[0] == PackageManager.PERMISSION_GRANTED) asking.grant(asking.getResources());
        else asking.deny();
        asking = null;
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == PICK && picking != null) {
            picking.onReceiveValue(u == null ? null : new Uri[] {u});
            picking = null;
        } else if (code == SAVE && saving != null) {
            String text = saving;
            saving = null;
            if (u == null) return;
            io.execute(() -> {
                try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) {
                    o.write(text.getBytes(StandardCharsets.UTF_8));
                    say("Yedek kaydedildi.");
                } catch (IOException | NullPointerException e) {
                    say("Yedek kaydedilemedi.");
                }
            });
        }
    }
}
