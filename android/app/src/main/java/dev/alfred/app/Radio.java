package dev.alfred.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.media.AudioManager;
import android.os.IBinder;
import android.os.PowerManager;
import android.util.Log;

/** Pendant l’écoute seulement : sans ce service, Android coupe le son peu après la sortie d’Alfred. Le son lui-même est joué par la page (js/90). */
public class Radio extends Service {
    private static String nom = "";
    private PowerManager.WakeLock eveil;
    /* écouteurs débranchés : le son ne doit pas sortir du haut-parleur */
    private final BroadcastReceiver debranche = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            page("rdStop(1)");
        }
    };

    static void regler(Context c, String n) {
        nom = n == null ? "" : n;
        Intent i = new Intent(c, Radio.class);
        if (nom.isEmpty()) {
            c.stopService(i);
            return;
        }
        try {
            c.startForegroundService(i);
        } catch (RuntimeException e) {
            /* lancée pendant qu’Alfred n’est pas à l’écran : Android refuse, le son continue tant qu’il le permet */
            Log.w("Alfred", "radio : " + e.getClass().getSimpleName());
        }
    }

    private void page(String code) {
        ((App) getApplication()).js(code, null);
    }

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        eveil = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "alfred:radio");
        eveil.acquire(12 * 3600 * 1000L);
        registerReceiver(debranche, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY));
    }

    @Override
    public int onStartCommand(Intent i, int f, int n) {
        NotificationManager m = getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel("radio", "الراديو", NotificationManager.IMPORTANCE_LOW));
        startForeground(2, new Notification.Builder(this, "radio").setSmallIcon(R.drawable.ic_notif).setContentTitle(nom).setContentText("الراديو خدام")
                .setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, Principal.class), PendingIntent.FLAG_IMMUTABLE)).build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        return START_NOT_STICKY;
    }

    /** Alfred balayé de la liste des applications : la radio s’arrête aussi. */
    @Override
    public void onTaskRemoved(Intent i) {
        page("rdStop()");
        stopSelf();
    }

    @Override
    public void onDestroy() {
        unregisterReceiver(debranche);
        if (eveil.isHeld()) eveil.release();
        super.onDestroy();
    }
}
