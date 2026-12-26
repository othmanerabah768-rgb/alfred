package dev.alfred.app;

import android.annotation.SuppressLint;
import android.app.Application;
import android.content.Context;
import android.content.Intent;
import android.content.MutableContextWrapper;
import android.graphics.Color;
import android.net.Uri;
import android.util.Log;
import android.view.ViewGroup;
import android.webkit.ConsoleMessage;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.IOException;
import java.io.InputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HashMap;
import java.util.Map;

/** Garde une seule page Alfred vivante : fermer la petite fenêtre ne coupe ni la discussion ni une réponse en route. */
public class App extends Application {
    /** Même adresse que le site : le code d’Alfred marche sans changement, mais ses fichiers viennent de l’application. */
    static final String HOTE = "othmanerabah768-rgb.github.io", CHEMIN = "/alfred/", PAGE = "https://" + HOTE + CHEMIN;
    private static final Map<String, String> TYPES = new HashMap<>();

    static {
        String[][] t = {{"html", "text/html"}, {"js", "text/javascript"}, {"mjs", "text/javascript"}, {"css", "text/css"}, {"png", "image/png"},
                {"webp", "image/webp"}, {"woff2", "font/woff2"}, {"webmanifest", "application/manifest+json"}, {"json", "application/json"}, {"txt", "text/plain"}};
        for (String[] x : t) TYPES.put(x[0], x[1]);
    }

    private WebView web;
    /** Fenêtre affichée, ou null. */
    Hote fenetre;
    /** Fenêtre au premier plan : la bulle est alors cachée. */
    Hote devant;

    @Override
    public void onCreate() {
        super.onCreate();
        /* copies en clair faites pour un partage : jamais gardées d’une fois à l’autre */
        Partage.vider(this);
    }

    WebView web() {
        if (web == null) web = creer();
        return web;
    }

    /** La page passe d’une fenêtre à l’autre (Alfred entier, ou la bulle). */
    void poser(Hote h, ViewGroup ici) {
        fenetre = h;
        WebView w = web();
        if (w.getParent() != ici) {
            if (w.getParent() != null) ((ViewGroup) w.getParent()).removeView(w);
            base(h);
            ici.addView(w, new ViewGroup.LayoutParams(-1, -1));
        }
        w.requestFocus();
        js("window.appMode&&appMode('" + h.mode() + "')", null);
    }

    void base(Context c) {
        if (web != null) ((MutableContextWrapper) web.getContext()).setBaseContext(c);
    }

    void js(String code, ValueCallback<String> r) {
        if (web != null) web.evaluateJavascript(code, r);
    }

    @SuppressLint("SetJavaScriptEnabled")
    private WebView creer() {
        WebView w = new WebView(new MutableContextWrapper(this));
        w.setBackgroundColor(Color.rgb(13, 23, 20));
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        w.addJavascriptInterface(new Pont(this), "AlfredAndroid");
        w.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
                return repondre(q.getUrl(), q.getMethod());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
                Uri u = q.getUrl();
                if ("https".equals(u.getScheme()) && HOTE.equals(u.getHost()) && String.valueOf(u.getPath()).startsWith(CHEMIN)) return false;
                String p = u.getScheme();
                if ("https".equals(p) || "http".equals(p) || "mailto".equals(p) || "tel".equals(p)) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, u).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                    } catch (RuntimeException e) {
                        Log.w("Alfred", "aucune application pour ce lien");
                    }
                }
                return true;
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                /* Android a repris la mémoire de la page : on la refait, le coffre est déjà enregistré */
                if (v.getParent() != null) ((ViewGroup) v.getParent()).removeView(v);
                v.destroy();
                if (web == v) web = null;
                if (fenetre != null) fenetre.finish();
                return true;
            }
        });
        w.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> r, FileChooserParams p) {
                return fenetre != null && fenetre.choisir(r, p);
            }

            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                /* seuls les messages des essais sortent dans le journal du téléphone */
                if (m.message().startsWith("ESSAI ")) Log.i("Alfred", m.message());
                return true;
            }
        });
        w.loadUrl(PAGE);
        return w;
    }

    private WebResourceResponse repondre(Uri u, String m) {
        String h = String.valueOf(u.getHost()), p = String.valueOf(u.getPath());
        /* HEAD part sur le réseau : Alfred s’en sert pour l’heure exacte et pour dire où la connexion coupe */
        if (!"GET".equals(m) || !HOTE.equals(h) || !p.startsWith(CHEMIN)) return null;
        String f = p.substring(CHEMIN.length()), q = u.getQuery();
        if (f.isEmpty()) f = "index.html";
        /* « fichier?empreinte » : la page (peut-être plus récente que l’application) veut une version précise */
        if (q != null && !bonne("alfred/" + f, q)) return null;
        String t = TYPES.get(f.substring(f.lastIndexOf('.') + 1));
        try {
            boolean texte = t != null && (t.startsWith("text/") || t.endsWith("json"));
            return new WebResourceResponse(t == null ? "application/octet-stream" : t, texte ? "utf-8" : null, getAssets().open("alfred/" + f));
        } catch (IOException e) {
            return null; /* pas dans l’application : lu sur le site */
        }
    }

    private boolean bonne(String f, String q) {
        if (!q.matches("[0-9a-f]{12}")) return false;
        try (InputStream i = getAssets().open(f)) {
            MessageDigest d = MessageDigest.getInstance("SHA-256");
            byte[] b = new byte[65536];
            for (int n; (n = i.read(b)) > 0; ) d.update(b, 0, n);
            StringBuilder s = new StringBuilder();
            for (byte x : d.digest()) s.append(String.format("%02x", x));
            return s.toString().startsWith(q);
        } catch (IOException | NoSuchAlgorithmException e) {
            return false;
        }
    }
}
