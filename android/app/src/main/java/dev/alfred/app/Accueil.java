package dev.alfred.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** Écran de l’icône : autoriser la bulle, la lancer, l’arrêter. */
public class Accueil extends Activity {
    private LinearLayout l;
    private float d;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        d = getResources().getDisplayMetrics().density;
        l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        int m = (int) (24 * d);
        l.setPadding(m, m, m, m);
        ScrollView s = new ScrollView(this);
        s.addView(l);
        setContentView(s);
    }

    @Override
    protected void onResume() {
        super.onResume();
        dessiner();
    }

    private void dessiner() {
        l.removeAllViews();
        ImageView i = new ImageView(this);
        i.setImageResource(R.drawable.alfred);
        l.addView(i, new LinearLayout.LayoutParams(-1, (int) (120 * d)));
        texte("Alfred تجريبي", 26, Color.rgb(240, 207, 133)).setGravity(Gravity.CENTER);
        boolean ok = Settings.canDrawOverlays(this);
        if (!ok) {
            texte("باش الدائرة تبان فوق التطبيقات، خاصها الإذن ديالك مرة وحدة.", 17, Color.WHITE);
            bouton("1. عطي الإذن", true, () -> aller(Settings.ACTION_MANAGE_OVERLAY_PERMISSION));
            texte("إلا لقيتي الزر مطفي ولا قال ليك « Paramètre restreint »: حل معلومات التطبيق، ورك على ⋮ الفوق، واختار « Autoriser les paramètres restreints »، ومن بعد رجع لهنا.", 14, Color.rgb(163, 181, 172));
            bouton("معلومات التطبيق", false, () -> aller(Settings.ACTION_APPLICATION_DETAILS_SETTINGS));
            return;
        }
        boolean on = Bulle.active();
        texte(on ? "الدائرة خدامة. خرج لأي تطبيق وورك عليها." : "كلشي واجد. خدم الدائرة.", 17, Color.WHITE);
        if (on) {
            bouton("حل الشات", true, () -> Bulle.ouvrir(this));
            bouton("حبس الدائرة", false, () -> {
                stopService(new Intent(this, Bulle.class));
                l.postDelayed(this::dessiner, 300);
            });
        } else bouton("خدم الدائرة", true, () -> {
            startForegroundService(new Intent(this, Bulle.class));
            l.postDelayed(this::dessiner, 300);
        });
        texte("جر الدائرة باش تبدل بلاصتها، ولا جرها حتى لـ ✕ لتحت باش تحبس. إلا طفيتي التيليفون، رجع لهنا وخدمها.", 14, Color.rgb(163, 181, 172));
        if (Build.MANUFACTURER.matches("(?i)xiaomi|redmi|poco"))
            texte("تيليفون Xiaomi: إلا وركتي على الدائرة وما تحل والو، حل معلومات التطبيق › « Autres autorisations »، وسمح بفتح النوافذ ملي يكون التطبيق فالخلفية (« arrière-plan »).", 14, Color.rgb(163, 181, 172));
        if (Build.MANUFACTURER.matches("(?i)xiaomi|redmi|poco")) bouton("معلومات التطبيق", false, () -> aller(Settings.ACTION_APPLICATION_DETAILS_SETTINGS));
    }

    private void aller(String a) {
        startActivity(new Intent(a, Uri.parse("package:" + getPackageName())));
    }

    private TextView texte(String t, int taille, int c) {
        TextView v = new TextView(this);
        v.setText(t);
        v.setTextSize(taille);
        v.setTextColor(c);
        v.setTextDirection(View.TEXT_DIRECTION_RTL);
        v.setLineSpacing(0, 1.25f);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2);
        p.topMargin = (int) (16 * d);
        l.addView(v, p);
        return v;
    }

    private void bouton(String t, boolean plein, Runnable r) {
        Button b = new Button(this);
        b.setText(t);
        b.setTextSize(17);
        b.setAllCaps(false);
        GradientDrawable g = new GradientDrawable();
        g.setCornerRadius(16 * d);
        g.setColor(plein ? Color.rgb(216, 178, 92) : Color.rgb(28, 58, 47));
        b.setBackground(g);
        b.setTextColor(plein ? Color.rgb(13, 23, 20) : Color.WHITE);
        b.setOnClickListener(v -> r.run());
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, (int) (54 * d));
        p.topMargin = (int) (16 * d);
        l.addView(b, p);
    }
}
