package io.github.historychess;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.BitmapFactory;
import android.net.Uri;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.util.Iterator;
import org.json.JSONObject;

/** Одно уведомление: значок, сова, текст и страница, которая откроется по нажатию. */
final class Show {

    private Show() {}

    static void channels(Context c, JSONObject names) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        for (Iterator<String> i = names.keys(); i.hasNext(); ) {
            String k = i.next();
            m.createNotificationChannel(
                new NotificationChannel(
                    k,
                    names.optString(k, k),
                    "turn".equals(k) ? NotificationManager.IMPORTANCE_HIGH : NotificationManager.IMPORTANCE_DEFAULT
                )
            );
        }
    }

    static void post(Context c, int id, String ch, String title, String body, String go, String pic) {
        // приложение на экране: говорить с игроком через шторку незачем
        if (MainActivity.front) return;
        NotificationManagerCompat m = NotificationManagerCompat.from(c);
        if (!m.areNotificationsEnabled()) return;
        Intent i = new Intent(c, MainActivity.class)
            .setAction(Intent.ACTION_VIEW)
            .setData(Uri.parse("https://history-chess.github.io/#" + (go == null ? "" : go)))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent p = PendingIntent.getActivity(
            c,
            id,
            i,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, ch)
            .setSmallIcon(R.drawable.ic_notify)
            .setColor(0xFF8C6C35)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setPriority("turn".equals(ch) ? NotificationCompat.PRIORITY_HIGH : NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)
            .setContentIntent(p);
        int r = "joy".equals(pic) ? R.drawable.owl_joy : "sad".equals(pic) ? R.drawable.owl_sad : R.drawable.owl;
        b.setLargeIcon(BitmapFactory.decodeResource(c.getResources(), r));
        try {
            m.notify(id, b.build());
        } catch (SecurityException e) {
            // разрешение отозвали между проверкой и показом
        }
    }
}
