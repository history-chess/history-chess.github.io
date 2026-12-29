package io.github.historychess;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Base64;
import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.io.BufferedInputStream;
import java.io.EOFException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import javax.net.ssl.SSLParameters;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Раз в четверть часа смотрит на партии без часов: не сходил ли соперник.
 * Заходит как зритель, без ключа игрока, поэтому сопернику не кажется, что вы сели за доску.
 */
public class TurnsWorker extends Worker {

    private static final long DAY = 26 * 3600_000L;

    public TurnsWorker(@NonNull Context c, @NonNull WorkerParameters p) {
        super(c, p);
    }

    @NonNull
    @Override
    public Result doWork() {
        Context c = getApplicationContext();
        SharedPreferences s = c.getSharedPreferences(NotifyPlugin.PREFS, Context.MODE_PRIVATE);
        if (MainActivity.front) return Result.success();
        try {
            boolean test = s.getBoolean("test", false);
            if (ShowWorker.night() && !test) return Result.success();
            JSONArray games = new JSONArray(s.getString("games", "[]"));
            JSONObject text = new JSONObject(s.getString("text", "{}")),
                seen = new JSONObject(s.getString("seen", "{}")),
                next = new JSONObject();
            String host = s.getString("host", "");
            for (int i = 0; i < games.length(); i++) {
                JSONObject g = games.getJSONObject(i),
                    was = seen.optJSONObject(g.getString("id"));
                JSONObject now = was;
                try {
                    now = look(c, host, g, was, text);
                } catch (IOException e) {
                    // нет связи или партию уже стёрли: спросим в следующий раз
                }
                if (now != null) next.put(g.getString("id"), now);
            }
            s.edit().putString("seen", next.toString()).apply();
        } catch (Exception e) {
            android.util.Log.w("HistoryChess", "turns: " + e);
        }
        return Result.success();
    }

    private JSONObject look(Context c, String host, JSONObject g, JSONObject was, JSONObject text) throws Exception {
        String id = g.getString("id"),
            before = g.optString("st");
        // свой цвет в партии, которую ещё не начали, знает только сервер, и только по ключу
        JSONObject r = peek(host, id, "wait".equals(before) ? g.optString("k") : "");
        if (r == null || !"st".equals(r.optString("t"))) return was;
        String st = r.optString("st"),
            m = r.optString("m"),
            me = g.optString("me");
        if (me.isEmpty()) me = r.optString("me");
        int n = m.isEmpty() ? 0 : m.split(" ").length,
            no = r.optInt("g", 1);
        String mark = st + no + ":" + n;
        long now = System.currentTimeMillis();
        JSONObject o = new JSONObject().put("m", mark).put("t", now);
        boolean mine = st.equals("play") && me.equals(n % 2 == 0 ? "w" : "b");
        JSONObject foe = r.optJSONObject("w".equals(me) ? "b" : "w");
        String who = foe == null ? "" : foe.optString("n");
        if (who.isEmpty()) who = g.optString("who");
        int nid = 1000 + (id.hashCode() & 0xFFFF);
        if (was != null && mark.equals(was.optString("m"))) {
            // ход за вами больше суток: напомнить, но один раз
            if (mine && now - was.optLong("t") > DAY && !was.optBoolean("r")) {
                say(c, nid, text, "wait", who, id, "owl");
                return o.put("r", true);
            }
            return was;
        }
        String kind = null,
            pic = "owl";
        if (st.equals("play")) {
            if (before.equals("wait")) kind = "come";
            else if (mine && (no > g.optInt("g", 1) || n > g.optInt("n"))) kind = "turn";
        } else if (st.equals("over") && !before.equals("over")) {
            JSONObject e = r.optJSONObject("r");
            String w = e == null ? "" : e.optString("w");
            if (e != null && "void".equals(e.optString("k"))) return o;
            kind = w.isEmpty() ? "draw" : w.equals(me) ? "won" : "lost";
            pic = w.isEmpty() ? "owl" : w.equals(me) ? "joy" : "sad";
        }
        if (kind != null) say(c, nid, text, kind, who, id, pic);
        return o;
    }

    private void say(Context c, int nid, JSONObject text, String kind, String who, String id, String pic) {
        JSONArray t = text.optJSONArray(kind);
        if (t == null) return;
        Show.post(
            c,
            nid,
            "turn",
            t.optString(0).replace("{n}", who),
            t.optString(1).replace("{n}", who),
            "g=" + id,
            pic
        );
    }

    /** Одно короткое соединение с сервером партий: поздороваться, прочитать положение и уйти. */
    private static JSONObject peek(String host, String id, String key) throws Exception {
        if (!id.matches("[a-z2-9]{10}") || !host.matches("[a-z0-9.-]+")) return null;
        Socket plain = new Socket();
        plain.connect(new InetSocketAddress(host, 443), 10_000);
        plain.setSoTimeout(10_000);
        try (
            SSLSocket s = (SSLSocket) ((SSLSocketFactory) SSLSocketFactory.getDefault()).createSocket(plain, host, 443, true)
        ) {
            SSLParameters p = s.getSSLParameters();
            p.setEndpointIdentificationAlgorithm("HTTPS");
            s.setSSLParameters(p);
            s.startHandshake();
            SecureRandom rnd = new SecureRandom();
            byte[] k = new byte[16];
            rnd.nextBytes(k);
            OutputStream out = s.getOutputStream();
            out.write(
                ("GET /g/" +
                    id +
                    " HTTP/1.1\r\nHost: " +
                    host +
                    "\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: " +
                    Base64.encodeToString(k, Base64.NO_WRAP) +
                    "\r\nOrigin: https://history-chess.github.io\r\n\r\n").getBytes(StandardCharsets.US_ASCII)
            );
            out.flush();
            InputStream in = new BufferedInputStream(s.getInputStream());
            StringBuilder head = new StringBuilder();
            while (head.length() < 8192 && head.indexOf("\r\n\r\n") < 0) head.append((char) one(in));
            if (!head.toString().startsWith("HTTP/1.1 101")) throw new IOException(head.substring(0, Math.min(40, head.length())));
            JSONObject hi = new JSONObject().put("t", "hi");
            if (!key.isEmpty()) hi.put("k", key);
            byte[] b = hi.toString().getBytes(StandardCharsets.UTF_8),
                mask = new byte[4];
            rnd.nextBytes(mask);
            byte[] f = new byte[6 + b.length];
            f[0] = (byte) 0x81;
            f[1] = (byte) (0x80 | b.length); // приветствие всегда короче 126 байт
            System.arraycopy(mask, 0, f, 2, 4);
            for (int i = 0; i < b.length; i++) f[6 + i] = (byte) (b[i] ^ mask[i & 3]);
            out.write(f);
            out.flush();
            for (int n = 0; n < 8; n++) {
                int op = one(in) & 15,
                    len = one(in) & 127;
                if (len == 126) len = (one(in) << 8) | one(in);
                else if (len == 127) throw new IOException("size");
                byte[] d = new byte[len];
                for (int at = 0; at < len; ) {
                    int q = in.read(d, at, len - at);
                    if (q < 0) throw new EOFException();
                    at += q;
                }
                if (op == 1) return new JSONObject(new String(d, StandardCharsets.UTF_8));
                if (op == 8) return null;
            }
            return null;
        }
    }

    private static int one(InputStream in) throws IOException {
        int b = in.read();
        if (b < 0) throw new EOFException();
        return b;
    }
}
