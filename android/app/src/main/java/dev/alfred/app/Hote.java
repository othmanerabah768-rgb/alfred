package dev.alfred.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.widget.FrameLayout;

/** Fenêtre qui montre la page Alfred. */
abstract class Hote extends Activity {
    protected App app;
    protected FrameLayout carte;
    private ValueCallback<Uri[]> fichier;

    /** « plein » ou « bulle » (android/pont.js). */
    abstract String mode();

    @Override
    protected void onStart() {
        super.onStart();
        app.poser(this, carte);
        Bulle.montrer(false);
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (app.fenetre != this) return; /* l’autre fenêtre a déjà pris la page */
        app.fenetre = null;
        Bulle.montrer(true);
    }

    @Override
    protected void onDestroy() {
        if (fichier != null) fichier.onReceiveValue(null);
        boolean ici = carte.getChildCount() > 0;
        carte.removeAllViews();
        if (ici) app.base(app);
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
