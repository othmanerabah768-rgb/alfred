package dev.alfred.app;

import android.animation.ValueAnimator;
import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Outline;
import android.graphics.PixelFormat;
import android.graphics.Point;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.IBinder;
import android.provider.Settings;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.ViewOutlineProvider;
import android.view.WindowManager;
import android.widget.ImageView;
import android.widget.TextView;

/** La bulle : toucher = discussion, glisser = déplacer, glisser jusqu’au ✕ = arrêter. */
public class Bulle extends Service {
    private static Bulle moi;
    private WindowManager wm;
    private ImageView bulle;
    private TextView fin;
    private WindowManager.LayoutParams p, pf;
    private float d;

    static boolean active() {
        return moi != null;
    }

    static void montrer(boolean oui) {
        if (moi != null && moi.bulle != null) moi.bulle.setVisibility(oui ? View.VISIBLE : View.GONE);
    }

    static void arreter(Context c) {
        c.getSharedPreferences("bulle", MODE_PRIVATE).edit().putBoolean("voulue", false).apply();
        c.stopService(new Intent(c, Bulle.class));
    }

    static void lancer(Context c) {
        c.getSharedPreferences("bulle", MODE_PRIVATE).edit().putBoolean("voulue", true).apply();
        c.startForegroundService(new Intent(c, Bulle.class));
    }

    static void ouvrir(Context c) {
        c.startActivity(new Intent(c, Fenetre.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    @Override
    public int onStartCommand(Intent i, int f, int n) {
        notifier();
        if (!Settings.canDrawOverlays(this)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (bulle == null) poser();
        moi = this;
        if (((App) getApplication()).fenetre != null) montrer(false);
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        moi = null;
        if (bulle != null) {
            wm.removeView(bulle);
            bulle = null;
        }
        if (fin != null) wm.removeView(fin);
        super.onDestroy();
    }

    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        if (bulle != null) bord();
    }

    private void notifier() {
        NotificationManager m = getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel("bulle", "الدائرة", NotificationManager.IMPORTANCE_MIN));
        Notification n = new Notification.Builder(this, "bulle").setSmallIcon(R.drawable.ic_notif).setContentTitle("دائرة Alfred خدامة")
                .setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, Accueil.class), PendingIntent.FLAG_IMMUTABLE)).build();
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        else startForeground(1, n);
    }

    @SuppressWarnings("deprecation")
    private Point ecran() {
        Point q = new Point();
        wm.getDefaultDisplay().getRealSize(q);
        return q;
    }

    private WindowManager.LayoutParams params(int t, int g) {
        WindowManager.LayoutParams l = new WindowManager.LayoutParams(t, t, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN, PixelFormat.TRANSLUCENT);
        l.gravity = g;
        /* positions comptées depuis le vrai coin de l’écran, barre d’état comprise, comme celles du doigt */
        l.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        if (Build.VERSION.SDK_INT >= 30) l.setFitInsetsTypes(0);
        return l;
    }

    @SuppressLint("ClickableViewAccessibility")
    private void poser() {
        wm = getSystemService(WindowManager.class);
        d = getResources().getDisplayMetrics().density;
        SharedPreferences s = getSharedPreferences("bulle", MODE_PRIVATE);
        Point e = ecran();
        p = params((int) (56 * d), Gravity.TOP | Gravity.LEFT);
        p.x = s.getInt("x", e.x - p.width);
        p.y = s.getInt("y", e.y / 3);

        bulle = new ImageView(this);
        bulle.setImageResource(R.drawable.alfred);
        bulle.setContentDescription("Alfred");
        GradientDrawable r = new GradientDrawable();
        r.setShape(GradientDrawable.OVAL);
        r.setStroke((int) (2 * d), Color.rgb(216, 178, 92));
        bulle.setForeground(r);
        bulle.setOutlineProvider(new ViewOutlineProvider() {
            @Override
            public void getOutline(View v, Outline o) {
                o.setOval(0, 0, v.getWidth(), v.getHeight());
            }
        });
        bulle.setClipToOutline(true);
        bulle.setOnClickListener(v -> ouvrir(this));

        fin = new TextView(this);
        fin.setText("✕");
        fin.setTextColor(Color.WHITE);
        fin.setTextSize(24);
        fin.setGravity(Gravity.CENTER);
        GradientDrawable g = new GradientDrawable();
        g.setShape(GradientDrawable.OVAL);
        g.setColor(Color.argb(220, 150, 50, 40));
        fin.setBackground(g);
        fin.setVisibility(View.GONE);
        pf = params((int) (64 * d), Gravity.TOP | Gravity.LEFT);
        pf.flags |= WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE;
        wm.addView(fin, pf);
        wm.addView(bulle, p);
        bord();

        int seuil = ViewConfiguration.get(this).getScaledTouchSlop();
        bulle.setOnTouchListener(new View.OnTouchListener() {
            float x0, y0;
            int px, py;
            boolean bouge;

            @Override
            public boolean onTouch(View v, MotionEvent m) {
                switch (m.getActionMasked()) {
                    case MotionEvent.ACTION_DOWN:
                        x0 = m.getRawX();
                        y0 = m.getRawY();
                        px = p.x;
                        py = p.y;
                        bouge = false;
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        float dx = m.getRawX() - x0, dy = m.getRawY() - y0;
                        if (!bouge && Math.hypot(dx, dy) < seuil) return true;
                        if (!bouge) {
                            bouge = true;
                            Point e = ecran();
                            pf.x = (e.x - pf.width) / 2;
                            pf.y = e.y - pf.height - (int) (72 * d);
                            wm.updateViewLayout(fin, pf);
                            fin.setVisibility(View.VISIBLE);
                        }
                        p.x = px + (int) dx;
                        p.y = py + (int) dy;
                        wm.updateViewLayout(bulle, p);
                        fin.setScaleX(surFin() ? 1f : .8f);
                        fin.setScaleY(surFin() ? 1f : .8f);
                        return true;
                    case MotionEvent.ACTION_UP:
                    case MotionEvent.ACTION_CANCEL:
                        fin.setVisibility(View.GONE);
                        if (!bouge) {
                            if (m.getActionMasked() == MotionEvent.ACTION_UP) v.performClick();
                        } else if (surFin()) arreter(Bulle.this);
                        else bord();
                        return true;
                    default:
                        return false;
                }
            }
        });
    }

    private boolean surFin() {
        return Math.hypot(p.x + p.width / 2f - pf.x - pf.width / 2f, p.y + p.height / 2f - pf.y - pf.height / 2f) < 60 * d;
    }

    /** Colle la bulle au bord le plus proche, et retient sa place. */
    private void bord() {
        Point e = ecran();
        int x = p.x + p.width / 2 < e.x / 2 ? (int) (4 * d) : e.x - p.width - (int) (4 * d), de = p.x;
        p.y = Math.max((int) (40 * d), Math.min(p.y, e.y - p.height - (int) (80 * d)));
        ValueAnimator a = ValueAnimator.ofInt(de, x).setDuration(180);
        a.addUpdateListener(v -> {
            p.x = (int) v.getAnimatedValue();
            if (bulle != null) wm.updateViewLayout(bulle, p);
        });
        a.start();
        getSharedPreferences("bulle", MODE_PRIVATE).edit().putInt("x", x).putInt("y", p.y).apply();
    }
}
