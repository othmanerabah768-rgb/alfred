package dev.alfred.app;

import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.util.Log;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;

/**
 * Copie de sauvegarde dans un seul fichier choisi par Othman (dans Drive), réécrit chaque semaine par android/pont.js.
 * Le contenu arrive déjà chiffré par le code d’Alfred. Le fichier de Drive n’est touché qu’une fois la copie entière prête ici.
 */
class Copie {
    private static final String DRIVE = "com.google.android.apps.docs.storage";
    private static final int DROITS = Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
    private static FileOutputStream sortie;

    private static SharedPreferences p(Context c) {
        return c.getSharedPreferences("copie", Context.MODE_PRIVATE);
    }

    private static File brouillon(Context c) {
        return new File(c.getCacheDir(), "copie.json");
    }

    static Intent demande() {
        return new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json")
                .putExtra(Intent.EXTRA_TITLE, "alfred-copie.json").addFlags(DROITS | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
    }

    static void choisi(Context c, Uri u) {
        c.getContentResolver().takePersistableUriPermission(u, DROITS);
        String avant = p(c).getString("uri", null);
        p(c).edit().clear().putString("uri", u.toString()).apply();
        if (avant != null && !avant.equals(u.toString())) lacher(c, avant);
    }

    static void arreter(Context c) {
        String u = p(c).getString("uri", null);
        p(c).edit().clear().apply();
        if (u != null) lacher(c, u);
    }

    private static void lacher(Context c, String u) {
        try {
            c.getContentResolver().releasePersistableUriPermission(Uri.parse(u), DROITS);
        } catch (SecurityException e) {
            /* droit déjà perdu */
        }
    }

    /** {} si aucun fichier n’est choisi ; at : dernière copie réussie ; n : ce qu’elle contenait ; err : pourquoi la dernière a échoué. */
    static String etat(Context c) {
        SharedPreferences s = p(c);
        String u = s.getString("uri", null);
        if (u == null) return "{}";
        try {
            return new JSONObject().put("drive", DRIVE.equals(Uri.parse(u).getAuthority())).put("at", s.getLong("at", 0)).put("n", s.getInt("n", 0))
                    .put("taille", s.getLong("taille", 0)).put("relu", s.getBoolean("relu", false)).put("err", s.getString("err", "")).toString();
        } catch (JSONException e) {
            return "{}";
        }
    }

    static synchronized void debut(Context c) throws IOException {
        if (sortie != null) sortie.close();
        sortie = new FileOutputStream(brouillon(c));
    }

    static synchronized void morceau(String t) throws IOException {
        if (sortie == null) throw new IOException("copie");
        sortie.write(t.getBytes(StandardCharsets.UTF_8));
    }

    /** Lent (Drive) : jamais sur le fil de l’écran. Rend null, ou la raison de l’échec. */
    static synchronized String fin(Context c, int n) {
        String err = null;
        File f = brouillon(c);
        try {
            if (sortie == null) throw new IOException("copie");
            sortie.close();
            sortie = null;
            String s = p(c).getString("uri", null);
            if (s == null) throw new FileNotFoundException();
            Uri u = Uri.parse(s);
            ContentResolver r = c.getContentResolver();
            byte[] ici;
            try (InputStream i = new FileInputStream(f); OutputStream o = r.openOutputStream(u, "wt")) {
                if (o == null) throw new FileNotFoundException();
                ici = copier(i, o);
            }
            boolean relu = false;
            try (InputStream i = r.openInputStream(u)) {
                relu = i != null && Arrays.equals(ici, copier(i, null));
            } catch (IOException | RuntimeException e) {
                Log.w("Alfred", "copie, relecture : " + e.getClass().getSimpleName());
            }
            p(c).edit().putLong("at", System.currentTimeMillis()).putInt("n", n).putLong("taille", f.length()).putBoolean("relu", relu).remove("err").apply();
        } catch (FileNotFoundException | SecurityException e) {
            err = "perdu"; /* fichier supprimé de Drive, ou droit retiré : il faut le choisir de nouveau */
        } catch (IOException | RuntimeException | NoSuchAlgorithmException e) {
            Log.w("Alfred", "copie : " + e.getClass().getSimpleName());
            err = "rate";
        }
        f.delete();
        if (err != null) p(c).edit().putString("err", err).apply();
        return err;
    }

    private static byte[] copier(InputStream i, OutputStream o) throws IOException, NoSuchAlgorithmException {
        MessageDigest d = MessageDigest.getInstance("SHA-256");
        byte[] b = new byte[65536];
        for (int n; (n = i.read(b)) > 0; ) {
            d.update(b, 0, n);
            if (o != null) o.write(b, 0, n);
        }
        return d.digest();
    }
}
