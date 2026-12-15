package com.websprodigital.antrianestimator;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import java.util.concurrent.TimeUnit;

/**
 * BroadcastReceiver untuk otomatis menyalakan layanan notifikasi latar belakang
 * saat HP selesai restart (BOOT_COMPLETED) atau setelah update aplikasi.
 */
public class EstimatorBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null) return;
        String action = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(action)
            || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
            || "android.intent.action.QUICKBOOT_POWERON".equals(action)) {
            EstimatorNotifForegroundService.startServiceSafe(context);
            try {
                Constraints constraints = new Constraints.Builder()
                    .setRequiredNetworkType(NetworkType.CONNECTED)
                    .build();
                PeriodicWorkRequest req = new PeriodicWorkRequest.Builder(
                    NotificationPollWorker.class,
                    15,
                    TimeUnit.MINUTES
                ).setConstraints(constraints).build();
                WorkManager.getInstance(context.getApplicationContext()).enqueueUniquePeriodicWork(
                    "estimator_bg_notif_poll",
                    ExistingPeriodicWorkPolicy.KEEP,
                    req
                );
            } catch (Exception ignored) {}
        }
    }
}
