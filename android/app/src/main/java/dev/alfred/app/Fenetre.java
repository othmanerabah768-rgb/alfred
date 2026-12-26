package dev.alfred.app;

import android.graphics.Color;
import android.graphics.Outline;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewOutlineProvider;
import android.widget.FrameLayout;

/** Petite fenêtre de discussion, posée sur l’application en cours. */
public class Fenetre extends Hote {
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
    String mode() {
        return "bulle";
    }
}
