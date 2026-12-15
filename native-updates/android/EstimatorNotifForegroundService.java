package com.websprodigital.antrianestimator;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.SystemClock;
import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Foreground Service latar belakang agar notifikasi aktivitas Antrian Gambar Estimator
 * tetap muncul di layar utama / lockscreen HP meskipun aplikasi tidak dibuka atau ditutup.
 */
public class EstimatorNotifForegroundService extends Service {

    private static final String CHANNEL_ID = "estimator_bg_monitor_channel";
    private static final int FOREGROUND_NOTIF_ID = 9091;
    private static final long POLL_INTERVAL_SEC = 15L;
    private static final String DEFAULT_GAS_API_URL =
        "https://script.google.com/macros/s/AKfycbz04rjocmX1JWktaN-AztkJWFF3Id3kf2l59NrLHCdHOZVYQSVnmSEVI6a0pwAemu-e2A/exec";

    private ScheduledExecutorService scheduler;

    public static void startServiceSafe(Context context) {
        if (context == null) return;
        try {
            Intent intent = new Intent(context.getApplicationContext(), EstimatorNotifForegroundService.class);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                ContextCompat.startForegroundService(context.getApplicationContext(), intent);
            } else {
                context.getApplicationContext().startService(intent);
            }
        } catch (Exception ignored) {}
    }

    @Override
    public void onCreate() {
        super.onCreate();
        createSilentMonitorChannel();
        Notification fgNotif = buildForegroundNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(FOREGROUND_NOTIF_ID, fgNotif, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        } else {
            startForeground(FOREGROUND_NOTIF_ID, fgNotif);
        }
        startPollingLoop();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (scheduler == null || scheduler.isShutdown()) {
            startPollingLoop();
        }
        return START_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        // Jadwalkan restart otomatis 5 detik setelah aplikasi di-swipe dari Recents
        try {
            Intent restartIntent = new Intent(getApplicationContext(), EstimatorNotifForegroundService.class);
            int flags = PendingIntent.FLAG_ONE_SHOT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
            PendingIntent pi = PendingIntent.getService(getApplicationContext(), 9092, restartIntent, flags);
            AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (am != null) {
                am.set(AlarmManager.ELAPSED_REALTIME, SystemClock.elapsedRealtime() + 5000L, pi);
            }
        } catch (Exception ignored) {}
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        if (scheduler != null && !scheduler.isShutdown()) {
            scheduler.shutdownNow();
        }
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void createSilentMonitorChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(
                CHANNEL_ID,
                "Pemantauan Notifikasi Latar Belakang",
                NotificationManager.IMPORTANCE_MIN
            );
            ch.setDescription("Menjaga notifikasi aktivitas Antrian Gambar Estimator tetap aktif saat aplikasi ditutup.");
            ch.setShowBadge(false);
            ch.setSound(null, null);
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) {
                nm.createNotificationChannel(ch);
            }
        }
    }

    private Notification buildForegroundNotification() {
        Intent openIntent = new Intent(this, MainActivity.class);
        openIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent contentIntent = PendingIntent.getActivity(this, 9093, openIntent, flags);

        return new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle("Antrian Gambar Estimator")
            .setContentText("Notifikasi real-time aktif di latar belakang")
            .setOngoing(true)
            .setSilent(true)
            .setPriority(NotificationCompat.PRIORITY_MIN)
            .setContentIntent(contentIntent)
            .build();
    }

    private void startPollingLoop() {
        if (scheduler != null && !scheduler.isShutdown()) {
            scheduler.shutdownNow();
        }
        scheduler = Executors.newSingleThreadScheduledExecutor();
        scheduler.scheduleWithFixedDelay(this::pollOnceSafe, 3L, POLL_INTERVAL_SEC, TimeUnit.SECONDS);
    }

    private void pollOnceSafe() {
        HttpURLConnection conn = null;
        try {
            SharedPreferences prefs = getSharedPreferences(NotificationPollWorker.PREFS_NAME, Context.MODE_PRIVATE);
            String apiUrl = prefs.getString("apiUrl", DEFAULT_GAS_API_URL);
            if (apiUrl == null || !apiUrl.trim().startsWith("http")) {
                apiUrl = DEFAULT_GAS_API_URL;
            } else {
                apiUrl = apiUrl.trim();
            }

            long baselineMs = prefs.getLong("baselineMs", System.currentTimeMillis() - 120000L);
            boolean soundMuted = prefs.getBoolean("soundMuted", false);
            String seenJsonStr = prefs.getString("seenIds", "[]");

            Set<String> seenSet = new HashSet<>();
            try {
                JSONArray arr = new JSONArray(seenJsonStr);
                for (int i = 0; i < arr.length(); i++) {
                    String s = arr.optString(i, "");
                    if (!s.isEmpty()) seenSet.add(s);
                }
            } catch (Exception ignored) {}

            String sep = apiUrl.contains("?") ? "&" : "?";
            URL url = new URL(apiUrl + sep + "action=get_notifications&t=" + System.currentTimeMillis());
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(10000);
            conn.setReadTimeout(12000);
            conn.setInstanceFollowRedirects(true);
            conn.setUseCaches(false);

            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) return;

            StringBuilder sb = new StringBuilder();
            try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream()))) {
                String line;
                while ((line = br.readLine()) != null) {
                    sb.append(line);
                }
            }

            JSONObject resp = new JSONObject(sb.toString());
            if (!"success".equalsIgnoreCase(resp.optString("status", ""))) return;
            JSONArray notifs = resp.optJSONArray("notifications");
            if (notifs == null || notifs.length() == 0) return;

            long maxCreatedMs = baselineMs;
            boolean changed = false;

            for (int i = notifs.length() - 1; i >= 0; i--) {
                JSONObject nt = notifs.optJSONObject(i);
                if (nt == null) continue;
                String id = nt.optString("id", "").trim();
                if (id.isEmpty() || seenSet.contains(id)) continue;

                long createdAtMs = nt.optLong("createdAtMs", 0L);
                if (createdAtMs > maxCreatedMs) maxCreatedMs = createdAtMs;
                if (createdAtMs < baselineMs) continue;

                seenSet.add(id);
                changed = true;

                String title = nt.optString("title", "Notifikasi Antrian Gambar Estimator");
                String msg = nt.optString("message", "Ada pembaruan aktivitas baru.");
                String eventType = nt.optString("eventType", "sales_form_new");
                String queueCode = nt.optString("queueCode", "");

                NotificationHelper.showNotification(
                    getApplicationContext(),
                    id,
                    title,
                    msg,
                    eventType,
                    soundMuted,
                    queueCode
                );
            }

            if (changed) {
                JSONArray nextSeen = new JSONArray();
                int count = 0;
                for (String sid : seenSet) {
                    if (count++ >= 350) break;
                    nextSeen.put(sid);
                }
                prefs.edit()
                    .putLong("baselineMs", maxCreatedMs)
                    .putString("seenIds", nextSeen.toString())
                    .apply();
            }
        } catch (Exception ignored) {
        } finally {
            if (conn != null) {
                try { conn.disconnect(); } catch (Exception ignored) {}
            }
        }
    }
}
