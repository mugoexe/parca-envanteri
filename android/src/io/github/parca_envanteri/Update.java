package io.github.parca_envanteri;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * GitHub'daki yeni APK'yı bulur ve Android'in kurulum ekranını açar. masaustu/guncelle.py ile aynı kurallar.
 * Envanterden hiçbir şey gönderilmez. Başka anahtarla imzalanmış APK'yı Android zaten kurmaz.
 */
class Update {
    static final String REPO = "mugoexe/parca-envanteri", SITE = "https://github.com/" + REPO + "/releases/";
    static final String DONE = "io.github.parca_envanteri.KURULUM";
    final Context app;
    final SharedPreferences prefs;
    final ExecutorService io = Executors.newSingleThreadExecutor();
    final BroadcastReceiver result = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            installed(i);
        }
    };
    String state = "idle", version = "", msg = "", url = "", sha = "";
    long size;
    int pct;

    Update(Context c) {
        app = c.getApplicationContext();
        prefs = app.getSharedPreferences("guncelleme", Context.MODE_PRIVATE);
        IntentFilter f = new IntentFilter(DONE);
        if (Build.VERSION.SDK_INT >= 33) app.registerReceiver(result, f, Context.RECEIVER_NOT_EXPORTED);
        else app.registerReceiver(result, f);
    }

    void close() {
        app.unregisterReceiver(result);
        io.shutdownNow();
    }

    String now() {
        try {
            return app.getPackageManager().getPackageInfo(app.getPackageName(), 0).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            return "";
        }
    }

    /** v1.14 -> 1014. Tanınmayan sürüm yazısı için -1. */
    static long number(String v) {
        Matcher m = Pattern.compile("v?(\\d{1,4})\\.(\\d{1,4})").matcher(v);
        return m.matches() ? Long.parseLong(m.group(1)) * 10000 + Long.parseLong(m.group(2)) : -1;
    }

    synchronized void set(String s, String m) {
        state = s;
        msg = m;
    }

    synchronized String op(String op) {
        boolean busy = state.equals("checking") || state.equals("downloading") || state.equals("installing");
        if (op.equals("auto-on") || op.equals("auto-off")) {
            prefs.edit().putBoolean("auto", op.equals("auto-on")).apply();
        } else if (op.equals("check") && !busy) {
            set("checking", "");
            io.execute(this::check);
        } else if (op.equals("install") && !busy && !url.isEmpty()) {
            if (!app.getPackageManager().canRequestPackageInstalls()) {
                set("available", "Açılan ekranda bu uygulamaya kurulum izni ver, sonra geri dönüp yeniden Güncelle'ye bas.");
                app.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + app.getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            } else {
                pct = 0;
                set("downloading", "");
                io.execute(this::install);
            }
        }
        try {
            return new JSONObject().put("state", state).put("version", version).put("msg", msg).put("pct", pct).put("now", now())
                    .put("page", SITE + "latest").put("self", true).put("auto", prefs.getBoolean("auto", true)).toString();
        } catch (JSONException e) {
            return "{}";
        }
    }

    HttpsURLConnection open(String u) throws IOException {
        // Java https'ten http'ye yönlendirmeyi izlemez.
        HttpsURLConnection c = (HttpsURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(20000);
        c.setRequestProperty("User-Agent", "parca-envanteri");
        return c;
    }

    void check() {
        try {
            HttpsURLConnection c = open("https://api.github.com/repos/" + REPO + "/releases/latest");
            try {
                int code = c.getResponseCode();
                if (code == 404) {
                    found("", "", "", 0);
                    return;
                }
                if (code != 200) {
                    set("offline", "GitHub şu an yanıt vermiyor. Biraz sonra yeniden dene.");
                    return;
                }
                ByteArrayOutputStream all = new ByteArrayOutputStream();
                try (InputStream in = c.getInputStream()) {
                    byte[] b = new byte[16384];
                    for (int n; (n = in.read(b)) > 0 && all.size() < 4 << 20;) all.write(b, 0, n);
                }
                JSONObject d = new JSONObject(all.toString("UTF-8"));
                String v = d.getString("tag_name").replaceFirst("^v", "");
                if (number(v) > number(now())) {
                    JSONArray l = d.getJSONArray("assets");
                    for (int i = 0; i < l.length(); i++) {
                        JSONObject a = l.getJSONObject(i);
                        String u = a.getString("browser_download_url"), h = a.optString("digest");
                        if (a.getString("name").equals("parca-envanteri-" + v + "-android.apk") && u.startsWith(SITE + "download/") && h.matches("sha256:[0-9a-f]{64}")) {
                            found(v, u, h.substring(7), a.getLong("size"));
                            return;
                        }
                    }
                }
                found("", "", "", 0);
            } finally {
                c.disconnect();
            }
        } catch (IOException | JSONException | RuntimeException e) {
            set("offline", "GitHub'a ulaşılamadı. İnternet bağlantını kontrol et.");
        }
    }

    synchronized void found(String v, String u, String h, long n) {
        version = v;
        url = u;
        sha = h;
        size = n;
        set(v.isEmpty() ? "none" : "available", "");
    }

    void install() {
        PackageInstaller pi = app.getPackageManager().getPackageInstaller();
        int id = -1;
        try {
            PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            p.setAppPackageName(app.getPackageName());
            p.setSize(size);
            id = pi.createSession(p);
            try (PackageInstaller.Session s = pi.openSession(id)) {
                MessageDigest md = MessageDigest.getInstance("SHA-256");
                HttpsURLConnection c = open(url);
                try (InputStream in = c.getInputStream(); OutputStream o = s.openWrite("apk", 0, size)) {
                    byte[] b = new byte[65536];
                    long all = 0;
                    for (int n; (n = in.read(b)) > 0;) {
                        all += n;
                        if (all > size) throw new GeneralSecurityException();
                        md.update(b, 0, n);
                        o.write(b, 0, n);
                        pct = (int) (all * 100 / size);
                    }
                    s.fsync(o);
                } finally {
                    c.disconnect();
                }
                StringBuilder hex = new StringBuilder();
                for (byte x : md.digest()) hex.append(String.format("%02x", x));
                if (!hex.toString().equals(sha)) throw new GeneralSecurityException();
                set("waiting", "Android'in açtığı ekranda kurulumu onayla. Kayıtların silinmez.");
                int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                s.commit(PendingIntent.getBroadcast(app, id, new Intent(DONE).setPackage(app.getPackageName()), flags).getIntentSender());
            }
        } catch (GeneralSecurityException e) {
            fail(pi, id, "İnen dosya doğrulanamadı, kurulmadı. Yeniden dene.");
        } catch (IOException | RuntimeException e) {
            fail(pi, id, "Güncelleme indirilemedi. İnternet bağlantını kontrol edip yeniden dene.");
        }
    }

    void fail(PackageInstaller pi, int id, String m) {
        try {
            if (id >= 0) pi.abandonSession(id);
        } catch (RuntimeException e) {
            // oturum zaten kapanmış
        }
        set("available", m);
    }

    @SuppressWarnings("deprecation")
    void installed(Intent i) {
        int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (ask != null) app.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        } else if (s == PackageInstaller.STATUS_SUCCESS) {
            set("done", "Güncelleme kuruldu. Uygulamayı kapatıp yeniden aç.");
        } else {
            set("available", s == PackageInstaller.STATUS_FAILURE_ABORTED ? "Kurulum iptal edildi."
                    : s == PackageInstaller.STATUS_FAILURE_CONFLICT || s == PackageInstaller.STATUS_FAILURE_INCOMPATIBLE
                    ? "Bu paket şimdiki uygulamanın üstüne kurulamıyor. Kayıtlarını silmemek için uygulamayı kaldırma, önce yedek al."
                    : "Güncelleme kurulamadı. Yeniden dene.");
        }
    }
}
