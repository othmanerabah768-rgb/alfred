package dev.alfred.app;

import android.content.Intent;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.FrameLayout;

/** L’icône : Alfred entier. */
public class Principal extends Hote {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        app = (App) getApplication();
        carte = new FrameLayout(this);
        setContentView(carte);
        /* la bulle revient toute seule après un redémarrage, sauf si elle a été arrêtée exprès */
        if (!Bulle.active() && Settings.canDrawOverlays(this) && getSharedPreferences("bulle", MODE_PRIVATE).getBoolean("voulue", true))
            startForegroundService(new Intent(this, Bulle.class));
    }

    @Override
    String mode() {
        return "plein";
    }
}
