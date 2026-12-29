package io.github.historychess;

import android.content.Context;
import androidx.annotation.NonNull;
import androidx.work.Data;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.util.Calendar;

/** Напоминание, час которого настал. */
public class ShowWorker extends Worker {

    public ShowWorker(@NonNull Context c, @NonNull WorkerParameters p) {
        super(c, p);
    }

    /** Ночью приложение молчит: с десяти вечера до восьми утра. */
    static boolean night() {
        int h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
        return h >= 22 || h < 8;
    }

    @NonNull
    @Override
    public Result doWork() {
        Data d = getInputData();
        // телефон спал и проснулся среди ночи: такое напоминание уже не нужно
        if (!night() || d.getBoolean("test", false)) Show.post(
            getApplicationContext(),
            d.getInt("id", 1),
            String.valueOf(d.getString("ch")),
            d.getString("title"),
            d.getString("body"),
            d.getString("go"),
            d.getString("pic")
        );
        return Result.success();
    }
}
