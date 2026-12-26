package dev.alfred.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Outline;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewOutlineProvider;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.widget.FrameLayout;

/** Petite fenêtre de discussion, posée sur l’application en cours. */
public class Fenetre extends Activity {
    private App app;
    private FrameLayout carte;
    private ValueCallback<Uri[]> fichier;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        app = (App) getApplication();
        float d = getResources().getDisplayMetrics().density;
        FrameLayout fond = new FrameLayout(this);
        fond.setOnClickListener(v -> cacher());
        fond.setContentDescription("سد");
        carte = new FrameLayout(this);
        carte.setBackgroundColor(Color.rgb(13, 23, 20));
        carte.setClickable(true);
        carte.setOutlineProvider(new ViewOutlineProvider() {
            @Override
            public void getOutline(View v, Outline o) {
                /* coins ronds en haut seulement */
                o.setRoundRect(0, 0, v.getWidth(), v.getHeight() + (int) (24 * d), 24 * d);
            }
        });
        carte.setClipToOutline(true);
        FrameLayout.LayoutParams p = new FrameLayout.LayoutParams(-1, -1, Gravity.BOTTOM);
        p.topMargin = (int) (getResources().getDisplayMetrics().heightPixels * .16f);
        fond.addView(carte, p);
        setContentView(fond);
    }

    @Override
    protected void onStart() {
        super.onStart();
        app.fenetre = this;
        WebView w = app.web();
        if (w.getParent() != carte) {
            if (w.getParent() != null) ((ViewGroup) w.getParent()).removeView(w);
            app.base(this);
            carte.addView(w, new FrameLayout.LayoutParams(-1, -1));
        }
        w.requestFocus();
        Bulle.montrer(false);
        app.js("window.appOuvert&&appOuvert()", null);
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (app.fenetre == this) app.fenetre = null;
        Bulle.montrer(true);
    }

    @Override
    protected void onDestroy() {
        if (fichier != null) fichier.onReceiveValue(null);
        carte.removeAllViews();
        if (app.fenetre == null) app.base(app);
        super.onDestroy();
    }

    void cacher() {
        moveTaskToBack(true);
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        app.js("window.appRetour?appRetour():false", r -> {
            if (!"true".equals(r)) cacher();
        });
    }

    boolean choisir(ValueCallback<Uri[]> r, WebChromeClient.FileChooserParams p) {
        if (fichier != null) fichier.onReceiveValue(null);
        fichier = r;
        try {
            startActivityForResult(p.createIntent(), 1);
            return true;
        } catch (ActivityNotFoundException e) {
            fichier = null;
            return false;
        }
    }

    @Override
    protected void onActivityResult(int q, int c, Intent i) {
        if (q != 1 || fichier == null) return;
        fichier.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(c, i));
        fichier = null;
    }
}
