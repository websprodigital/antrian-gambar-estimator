package com.websprodigital.antrianestimator;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;

/**
 * Helper Notifikasi Android untuk Push Notification (Remote), Local Notification (Offline),
 * Heads-Up Notification (Pop-up melayang di atas layar saat HP digunakan),
 * dan Lockscreen Notification (tampil di halaman depan saat layar terkunci, seperti WhatsApp).
 */
public class NotificationHelper {

    public static final String CHANNEL_HEADS_UP_ID = "estimator_headsup_alerts_v2";
    public static final String CHANNEL_LOCAL_ID = "estimator_local_reminders_v2";
    public static final String CHANNEL_DOWNLOAD_ID = "estimator_downloads_v1";
    private static final String GROUP_KEY_ACTIVITIES = "com.websprodigital.antrianestimator.ACTIVITIES";
    private static final int SUMMARY_NOTIF_ID = 8800;

    public static boolean hasNotificationPermission(Context context) {
        if (Build.VERSION.SDK_INT < 33) return true;
        return ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
            == PackageManager.PERMISSION_GRANTED;
    }

    public static void ensureChannels(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        Uri soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        AudioAttributes audioAttr = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_NOTIFICATION)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build();

        // 1. Channel Push / Aktivitas Real-Time (IMPORTANCE_HIGH = Heads-Up Pop-Up + Lockscreen Public)
        NotificationChannel headsUpChannel = new NotificationChannel(
            CHANNEL_HEADS_UP_ID,
            "Notifikasi Aktivitas & Chat (Heads-Up)",
            NotificationManager.IMPORTANCE_HIGH
        );
        headsUpChannel.setDescription("Menampilkan pop-up melayang (Heads-Up) & notifikasi layar terkunci untuk Sales, Estimator, Admin Kontrak, dan Chat.");
        headsUpChannel.enableLights(true);
        headsUpChannel.enableVibration(true);
        headsUpChannel.setVibrationPattern(new long[] { 0, 250, 100, 250 });
        headsUpChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        headsUpChannel.setSound(soundUri, audioAttr);
        headsUpChannel.setShowBadge(true);
        nm.createNotificationChannel(headsUpChannel);

        // 2. Channel Local Notification (Pengingat Harian / Deadline Offline)
        NotificationChannel localChannel = new NotificationChannel(
            CHANNEL_LOCAL_ID,
            "Pengingat Lokal (Offline & Lockscreen)",
            NotificationManager.IMPORTANCE_HIGH
        );
        localChannel.setDescription("Notifikasi lokal terjadwal tanpa internet yang muncul di layar terkunci & Heads-Up.");
        localChannel.enableLights(true);
        localChannel.enableVibration(true);
        localChannel.setVibrationPattern(new long[] { 0, 300, 120, 300 });
        localChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        localChannel.setSound(soundUri, audioAttr);
        nm.createNotificationChannel(localChannel);

        // 3. Channel Download
        NotificationChannel dlChannel = new NotificationChannel(
            CHANNEL_DOWNLOAD_ID,
            "Unduhan Dokumen",
            NotificationManager.IMPORTANCE_DEFAULT
        );
        nm.createNotificationChannel(dlChannel);
    }

    public static void showNotification(
        Context context,
        String id,
        String title,
        String message,
        String eventType,
        boolean muted,
        String queueCode
    ) {
        if (context == null || !hasNotificationPermission(context)) return;
        ensureChannels(context);

        boolean isLocal = "local_reminder".equalsIgnoreCase(eventType);
        String channelId = isLocal ? CHANNEL_LOCAL_ID : CHANNEL_HEADS_UP_ID;

        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        openIntent.putExtra("notif_id", id != null ? id : ("NTF-" + System.currentTimeMillis()));
        openIntent.putExtra("notif_event_type", eventType != null ? eventType : "sales_form_new");
        openIntent.putExtra("notif_queue_code", queueCode != null ? queueCode : "");
        openIntent.putExtra("notif_title", title != null ? title : "Antrian Gambar Estimator");
        openIntent.putExtra("notif_message", message != null ? message : "");

        int notifId = (id != null && !id.isEmpty()) ? Math.abs(id.hashCode()) : (int) (System.currentTimeMillis() & 0xFFFFFF);
        if (notifId == SUMMARY_NOTIF_ID) notifId += 1;

        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent contentIntent = PendingIntent.getActivity(context, notifId, openIntent, piFlags);

        String safeTitle = (title != null && !title.trim().isEmpty()) ? title.trim() : "Antrian Gambar Estimator";
        String safeMsg = (message != null && !message.trim().isEmpty()) ? message.trim() : "Ada pembaruan aktivitas baru.";

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setLargeIcon(BitmapFactory.decodeResource(context.getResources(), R.mipmap.ic_launcher))
            .setContentTitle(safeTitle)
            .setContentText(safeMsg)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(safeMsg))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(isLocal ? NotificationCompat.CATEGORY_REMINDER : NotificationCompat.CATEGORY_MESSAGE)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setAutoCancel(true)
            .setOnlyAlertOnce(false)
            .setWhen(System.currentTimeMillis())
            .setShowWhen(true)
            .setGroup(GROUP_KEY_ACTIVITIES)
            .setContentIntent(contentIntent);

        if (muted) {
            builder.setSilent(true);
        } else {
            builder.setDefaults(NotificationCompat.DEFAULT_ALL);
            builder.setVibrate(new long[] { 0, 250, 100, 250 });
        }

        // Summary Notification bergaya WhatsApp agar beberapa aktivitas tertumpuk rapi di layar terkunci
        NotificationCompat.Builder summaryBuilder = new NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle("Antrian Gambar Estimator")
            .setContentText(safeTitle + " — " + safeMsg)
            .setStyle(new NotificationCompat.InboxStyle()
                .addLine(safeTitle + ": " + safeMsg)
                .setBigContentTitle("Aktivitas Antrian Gambar Estimator"))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setGroup(GROUP_KEY_ACTIVITIES)
            .setGroupSummary(true)
            .setAutoCancel(true)
            .setContentIntent(contentIntent);

        try {
            NotificationManagerCompat nmc = NotificationManagerCompat.from(context);
            nmc.notify(notifId, builder.build());
            nmc.notify(SUMMARY_NOTIF_ID, summaryBuilder.build());
        } catch (SecurityException ignored) {}
    }

    public static void showDownloadCompleteNotification(Context context, String fileName, Uri uri, String mimeType) {
        if (context == null || !hasNotificationPermission(context)) return;
        ensureChannels(context);

        Intent viewIntent = new Intent(Intent.ACTION_VIEW);
        viewIntent.setDataAndType(uri, mimeType != null ? mimeType : "*/*");
        viewIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);

        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent pi = PendingIntent.getActivity(context, 9105, viewIntent, piFlags);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_DOWNLOAD_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle("Unduhan Selesai")
            .setContentText(fileName)
            .setAutoCancel(true)
            .setContentIntent(pi);

        try {
            NotificationManagerCompat.from(context).notify((int) (System.currentTimeMillis() & 0xFFFF), builder.build());
        } catch (SecurityException ignored) {}
    }
}
