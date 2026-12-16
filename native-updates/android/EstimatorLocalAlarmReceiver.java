package com.websprodigital.antrianestimator;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/**
 * Receiver untuk Local Notification (Pengingat Harian / Deadline Offline)
 * yang berjalan langsung di dalam HP tanpa butuh internet atau server,
 * serta tetap muncul di layar terkunci & sebagai Heads-Up Banner.
 */
public class EstimatorLocalAlarmReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null) return;
        String id = intent.getStringExtra("local_id");
        String title = intent.getStringExtra("local_title");
        String message = intent.getStringExtra("local_message");
        boolean repeatDaily = intent.getBooleanExtra("local_repeat_daily", false);

        NotificationHelper.showNotification(
            context.getApplicationContext(),
            (id != null && !id.isEmpty()) ? (id + "_" + System.currentTimeMillis()) : ("LOCAL_" + System.currentTimeMillis()),
            (title != null && !title.isEmpty()) ? title : "Pengingat Antrian Gambar Estimator",
            (message != null && !message.isEmpty()) ? message : "Cek antrian gambar Sales, Estimator, Admin Kontrak & chat hari ini.",
            "local_reminder",
            false,
            "LOCAL"
        );

        // Jadwalkan ulang otomatis untuk besok jika repeatDaily aktif
        if (repeatDaily) {
            long nextDayMs = System.currentTimeMillis() + 24L * 60L * 60L * 1000L;
            scheduleLocalAlarm(context.getApplicationContext(), id, title, message, nextDayMs, true);
        }
    }

    public static void scheduleLocalAlarm(
        Context context,
        String id,
        String title,
        String message,
        long triggerAtMs,
        boolean repeatDaily
    ) {
        if (context == null) return;
        String safeId = (id != null && !id.trim().isEmpty()) ? id.trim() : "DAILY_ESTIMATOR_REMINDER";
        Intent intent = new Intent(context, EstimatorLocalAlarmReceiver.class);
        intent.putExtra("local_id", safeId);
        intent.putExtra("local_title", title);
        intent.putExtra("local_message", message);
        intent.putExtra("local_repeat_daily", repeatDaily);

        int reqCode = Math.abs(safeId.hashCode());
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent pi = PendingIntent.getBroadcast(context, reqCode, intent, flags);

        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
            } else {
                am.set(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
            }
        } catch (Exception ignored) {}
    }

    public static void cancelLocalAlarm(Context context, String id) {
        if (context == null) return;
        String safeId = (id != null && !id.trim().isEmpty()) ? id.trim() : "DAILY_ESTIMATOR_REMINDER";
        Intent intent = new Intent(context, EstimatorLocalAlarmReceiver.class);
        int reqCode = Math.abs(safeId.hashCode());
        int flags = PendingIntent.FLAG_NO_CREATE | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent pi = PendingIntent.getBroadcast(context, reqCode, intent, flags);
        if (pi != null) {
            AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (am != null) am.cancel(pi);
            pi.cancel();
        }
    }
}
