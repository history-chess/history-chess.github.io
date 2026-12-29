package io.github.historychess;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.NotificationManagerCompat;
import androidx.work.Constraints;
import androidx.work.Data;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;

/**
 * Уведомления. Что и когда сказать, решает src/notify.js; здесь только расписание и показ.
 * Напоминания ждут своего часа в WorkManager и переживают перезагрузку телефона.
 */
@CapacitorPlugin(
    name = "Notify",
    permissions = @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "show")
)
public class NotifyPlugin extends Plugin {

    static final String PREFS = "notify";

    private JSObject now() {
        return new JSObject().put("on", NotificationManagerCompat.from(getContext()).areNotificationsEnabled());
    }

    @PluginMethod
    public void state(PluginCall call) {
        call.resolve(now());
    }

    @PluginMethod
    public void ask(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("show") != PermissionState.GRANTED) requestPermissionForAlias(
            "show",
            call,
            "asked"
        );
        else call.resolve(now());
    }

    @PermissionCallback
    private void asked(PluginCall call) {
        call.resolve(now());
    }

    /** Настройки уведомлений приложения в самом телефоне. */
    @PluginMethod
    public void settings(PluginCall call) {
        Context c = getContext();
        Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
            .putExtra(Settings.EXTRA_APP_PACKAGE, c.getPackageName())
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            c.startActivity(i);
        } catch (Exception e) {
            c.startActivity(
                new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + c.getPackageName())).addFlags(
                    Intent.FLAG_ACTIVITY_NEW_TASK
                )
            );
        }
        call.resolve();
    }

    /** list: [{id, at, ch, title, body, go, pic}], прежнее расписание заменяется целиком. */
    @PluginMethod
    public void plan(PluginCall call) {
        WorkManager w = WorkManager.getInstance(getContext());
        w.cancelAllWorkByTag("plan");
        names(call);
        try {
            JSArray list = call.getArray("list", new JSArray());
            for (int i = 0; i < list.length(); i++) {
                JSONObject o = list.getJSONObject(i);
                long wait = Math.max(0, o.getLong("at") - System.currentTimeMillis());
                Data d = new Data.Builder()
                    .putInt("id", o.getInt("id"))
                    .putString("ch", o.getString("ch"))
                    .putString("title", o.getString("title"))
                    .putString("body", o.getString("body"))
                    .putString("go", o.optString("go"))
                    .putString("pic", o.optString("pic", "owl"))
                    .putBoolean("test", o.optBoolean("test"))
                    .build();
                w.enqueue(
                    new OneTimeWorkRequest.Builder(ShowWorker.class)
                        .setInitialDelay(wait, TimeUnit.MILLISECONDS)
                        .setInputData(d)
                        .addTag("plan")
                        .build()
                );
            }
        } catch (Exception e) {
            call.reject(e.toString());
            return;
        }
        call.resolve();
    }

    /** games: партии без часов, за которыми следить; text: готовые фразы; soon: первая проверка через столько секунд. */
    @PluginMethod
    public void watch(PluginCall call) {
        Context c = getContext();
        WorkManager w = WorkManager.getInstance(c);
        names(call);
        JSArray games = call.getArray("games", new JSArray());
        c
            .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString("games", games.toString())
            .putString("text", String.valueOf(call.getObject("text", new JSObject())))
            .putString("host", call.getString("host", ""))
            .putBoolean("test", Boolean.TRUE.equals(call.getBoolean("test", false)))
            .apply();
        if (games.length() == 0) {
            w.cancelUniqueWork("turns");
            w.cancelUniqueWork("turn1");
        } else {
            Constraints net = new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
            w.enqueueUniquePeriodicWork(
                "turns",
                ExistingPeriodicWorkPolicy.KEEP,
                new PeriodicWorkRequest.Builder(TurnsWorker.class, 15, TimeUnit.MINUTES).setConstraints(net).build()
            );
            Integer soon = call.getInt("soon");
            if (soon != null) w.enqueueUniqueWork(
                "turn1",
                ExistingWorkPolicy.REPLACE,
                new OneTimeWorkRequest.Builder(TurnsWorker.class)
                    .setInitialDelay(soon, TimeUnit.SECONDS)
                    .setConstraints(net)
                    .build()
            );
        }
        call.resolve();
    }

    @PluginMethod
    public void clear(PluginCall call) {
        NotificationManagerCompat.from(getContext()).cancelAll();
        call.resolve();
    }

    // названия видов уведомлений на языке посетителя: их показывают настройки телефона
    private void names(PluginCall call) {
        JSObject n = call.getObject("names");
        if (n != null) Show.channels(getContext(), n);
    }
}
