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

import java.io.ByteArrayInputStream;
import java.io.IOException;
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
    Fenetre fenetre;

    WebView web() {
        if (web == null) web = creer();
        return web;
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
        /* version d’essai : aucune écriture dans les données d’Alfred du cloud, même si la page le demande */
        if (h.endsWith(".supabase.co") && !"GET".equals(m) && !"HEAD".equals(m) && !"OPTIONS".equals(m)
                && !p.startsWith("/auth/v1/token") && !p.equals("/functions/v1/ia") && !p.startsWith("/storage/v1/object/list/")) {
            Map<String, String> e = new HashMap<>();
            e.put("Access-Control-Allow-Origin", "*");
            e.put("Access-Control-Expose-Headers", "x-alfred");
            e.put("x-alfred", "lecture");
            return new WebResourceResponse("application/json", "utf-8", 403, "Lecture seule", e, new ByteArrayInputStream("{}".getBytes()));
        }
        /* HEAD part sur le réseau : Alfred s’en sert pour l’heure exacte et pour dire où la connexion coupe */
        if (!"GET".equals(m) || !HOTE.equals(h) || !p.startsWith(CHEMIN)) return null;
        String f = p.substring(CHEMIN.length());
        if (f.isEmpty()) f = "index.html";
        String t = TYPES.get(f.substring(f.lastIndexOf('.') + 1));
        try {
            boolean texte = t != null && (t.startsWith("text/") || t.endsWith("json"));
            return new WebResourceResponse(t == null ? "application/octet-stream" : t, texte ? "utf-8" : null, getAssets().open("alfred/" + f));
        } catch (IOException e) {
            return null; /* pas dans l’application : lu sur le site */
        }
    }
}
