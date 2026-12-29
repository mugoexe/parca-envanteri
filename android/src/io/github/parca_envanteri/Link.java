package io.github.parca_envanteri;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.ConnectivityManager;
import android.net.LinkAddress;
import android.net.LinkProperties;
import android.net.Network;
import android.net.Uri;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.URL;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.security.cert.CertificateException;
import java.security.cert.X509Certificate;
import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;

/**
 * Eşleşmiş bilgisayarla konuşur. Sertifika otoritesi yerine, eşleşme kodundaki parmak izi kullanılır:
 * karşı tarafın sertifikası birebir o değilse anahtar gönderilmeden bağlantı kesilir.
 */
class Link {
    static final int LIMIT = 48 * 1024 * 1024;
    final Context app;
    final SharedPreferences prefs;
    long searched;

    static class Reply {
        int status;
        byte[] body = new byte[0];
    }

    Link(Context c, SharedPreferences p) {
        app = c.getApplicationContext();
        prefs = p;
    }

    boolean paired() {
        return prefs.contains("t");
    }

    boolean pair(String text) {
        Uri u = Uri.parse(text);
        if (!"parca".equals(u.getScheme()) || !"pair".equals(u.getHost())) return false;
        String h = u.getQueryParameter("h"), p = u.getQueryParameter("p"), f = u.getQueryParameter("f"), t = u.getQueryParameter("t");
        if (h == null || !h.matches("\\d{1,3}(\\.\\d{1,3}){3}") || p == null || !p.matches("\\d{2,5}") || f == null
                || !f.matches("[\\w-]{43}") || t == null || !t.matches("[\\w-]{20,64}")) return false;
        prefs.edit().putString("h", h).putInt("p", Integer.parseInt(p)).putString("f", f).putString("t", t).apply();
        return true;
    }

    void unpair() {
        prefs.edit().clear().apply();
    }

    Reply send(String method, String path, byte[] body) {
        Reply r = new Reply();
        if (!paired()) return r;
        try {
            return once(method, path, body, prefs.getString("h", ""), 3000);
        } catch (IOException | GeneralSecurityException e) {
            // Bilgisayarın adresi değişmiş olabilir; en çok yarım dakikada bir ağda aranır.
            long now = System.currentTimeMillis();
            if (now - searched < 30000) return r;
            searched = now;
            String found = search();
            if (found == null) return r;
            try {
                r = once(method, path, body, found, 3000);
                prefs.edit().putString("h", found).apply();
            } catch (IOException | GeneralSecurityException x) {
                r = new Reply();
            }
            return r;
        }
    }

    Reply once(String method, String path, byte[] body, String host, int wait) throws IOException, GeneralSecurityException {
        byte[] want = Base64.decode(prefs.getString("f", ""), Base64.URL_SAFE | Base64.NO_PADDING | Base64.NO_WRAP);
        SSLContext tls = SSLContext.getInstance("TLS");
        tls.init(null, new TrustManager[] {new Pin(want)}, new SecureRandom());
        HttpsURLConnection c = (HttpsURLConnection) new URL("https", host, prefs.getInt("p", 0), path).openConnection();
        c.setSSLSocketFactory(tls.getSocketFactory());
        // Ad denetimi gereksiz: sertifikanın kendisi parmak iziyle birebir doğrulanıyor.
        c.setHostnameVerifier((h, s) -> true);
        c.setInstanceFollowRedirects(false);
        c.setConnectTimeout(wait);
        c.setReadTimeout(15000);
        c.setRequestMethod(method);
        c.setRequestProperty("Authorization", "Bearer " + prefs.getString("t", ""));
        try {
            if (!"GET".equals(method)) {
                c.setDoOutput(true);
                c.setFixedLengthStreamingMode(body.length);
                try (OutputStream o = c.getOutputStream()) {
                    o.write(body);
                }
            }
            Reply r = new Reply();
            r.status = c.getResponseCode();
            if (r.status == 200) {
                ByteArrayOutputStream all = new ByteArrayOutputStream();
                try (InputStream in = c.getInputStream()) {
                    byte[] b = new byte[65536];
                    for (int n; (n = in.read(b)) > 0;) {
                        all.write(b, 0, n);
                        if (all.size() > LIMIT) throw new IOException("yanıt çok büyük");
                    }
                }
                r.body = all.toByteArray();
            }
            return r;
        } finally {
            c.disconnect();
        }
    }

    String search() {
        ConnectivityManager cm = app.getSystemService(ConnectivityManager.class);
        Network n = cm.getActiveNetwork();
        LinkProperties lp = n == null ? null : cm.getLinkProperties(n);
        if (lp == null) return null;
        byte[] ask = {'P', 'A', 'R', 'C', 'A', '?'};
        try (DatagramSocket s = new DatagramSocket()) {
            s.setBroadcast(true);
            s.setSoTimeout(1500);
            for (LinkAddress a : lp.getLinkAddresses()) {
                byte[] ip = a.getAddress().getAddress();
                if (ip.length != 4) continue;
                for (int bit = a.getPrefixLength(); bit < 32; bit++) ip[bit / 8] |= (byte) (0x80 >> (bit % 8));
                s.send(new DatagramPacket(ask, ask.length, new InetSocketAddress(InetAddress.getByAddress(ip), prefs.getInt("p", 0))));
            }
            DatagramPacket got = new DatagramPacket(new byte[16], 16);
            s.receive(got);
            return new String(got.getData(), 0, got.getLength(), "US-ASCII").equals("PARCA!") ? got.getAddress().getHostAddress() : null;
        } catch (IOException | SecurityException e) {
            return null;
        }
    }

    static class Pin implements X509TrustManager {
        final byte[] want;

        Pin(byte[] w) {
            want = w;
        }

        @Override
        public void checkServerTrusted(X509Certificate[] chain, String type) throws CertificateException {
            try {
                if (want.length == 32 && chain.length > 0
                        && MessageDigest.isEqual(want, MessageDigest.getInstance("SHA-256").digest(chain[0].getEncoded()))) return;
            } catch (GeneralSecurityException e) {
                throw new CertificateException(e);
            }
            throw new CertificateException("Bu, eşleşilen bilgisayar değil");
        }

        @Override
        public void checkClientTrusted(X509Certificate[] chain, String type) throws CertificateException {
            throw new CertificateException();
        }

        @Override
        public X509Certificate[] getAcceptedIssuers() {
            return new X509Certificate[0];
        }
    }
}
