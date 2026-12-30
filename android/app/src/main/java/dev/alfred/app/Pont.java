package dev.alfred.app;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.hardware.biometrics.BiometricPrompt;
import android.os.CancellationSignal;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyPermanentlyInvalidatedException;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;

import org.json.JSONObject;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** Ce que la page peut demander au téléphone. Le code d’Alfred n’est jamais gardé en clair. */
class Pont {
    private static final String CLE = "alfred-code";
    private final App app;

    Pont(App a) {
        app = a;
    }

    @JavascriptInterface
    public void cacher() {
        app.getMainExecutor().execute(() -> {
            if (app.fenetre != null) app.fenetre.cacher();
        });
    }

    @JavascriptInterface
    public String mode() {
        Hote h = app.fenetre;
        return h == null ? "plein" : h.mode();
    }

    @JavascriptInterface
    public boolean bulle() {
        return Bulle.active();
    }

    @JavascriptInterface
    public void regler() {
        app.startActivity(new Intent(app, Accueil.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }

    @JavascriptInterface
    public boolean fichier(String quoi, String nom, String type, String b64, String titre, String texte) {
        try {
            Partage.faire(app, quoi, nom, type, b64, titre, texte);
            return true;
        } catch (Exception e) {
            Log.w("Alfred", "fichier : " + e.getClass().getSimpleName());
            return false;
        }
    }

    /** Nom de la radio écoutée ; vide : arrêtée. */
    @JavascriptInterface
    public void radio(String nom) {
        app.getMainExecutor().execute(() -> Radio.regler(app, nom));
    }

    @JavascriptInterface
    public String copieEtat() {
        return Copie.etat(app);
    }

    @JavascriptInterface
    public void copieArreter() {
        Copie.arreter(app);
    }

    @JavascriptInterface
    public void copieChoisir(int n) {
        app.getMainExecutor().execute(() -> {
            if (app.fenetre == null) {
                rendre(n, null, "AbortError");
                return;
            }
            app.fenetre.choisirCopie(u -> {
                try {
                    if (u != null) Copie.choisi(app, u);
                    rendre(n, u == null ? null : "ok", u == null ? "AbortError" : null);
                } catch (SecurityException e) {
                    rendre(n, null, "SecurityError"); /* cette application ne donne pas un accès durable */
                }
            });
        });
    }

    /** La copie arrive par morceaux : avec les documents, elle peut être lourde. */
    @JavascriptInterface
    public boolean copieDebut() {
        try {
            Copie.debut(app);
            return true;
        } catch (IOException e) {
            return false;
        }
    }

    @JavascriptInterface
    public boolean copieMorceau(String t) {
        try {
            Copie.morceau(t);
            return true;
        } catch (IOException e) {
            return false;
        }
    }

    @JavascriptInterface
    public void copieFin(int n, int combien) {
        new Thread(() -> {
            String err = Copie.fin(app, combien);
            app.getMainExecutor().execute(() -> rendre(n, err == null ? "ok" : null, err));
        }).start();
    }

    /** Le téléphone a un lecteur, et une empreinte forte y est enregistrée (sinon la clé ne peut pas être créée). */
    @JavascriptInterface
    public boolean bioPrete() {
        if (!app.getPackageManager().hasSystemFeature(PackageManager.FEATURE_FINGERPRINT) && !app.getPackageManager().hasSystemFeature(PackageManager.FEATURE_FACE)) return false;
        try {
            creerCle();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @JavascriptInterface
    public void chiffrer(int n, String code) {
        demander(n, c -> Base64.encodeToString(c.getIV(), Base64.NO_WRAP) + "." + Base64.encodeToString(c.doFinal(code.getBytes(StandardCharsets.UTF_8)), Base64.NO_WRAP), null);
    }

    @JavascriptInterface
    public void dechiffrer(int n, String v) {
        String[] p = v.split("\\.");
        if (p.length != 2) {
            rendre(n, null, "DataError");
            return;
        }
        byte[] ct = Base64.decode(p[1], Base64.NO_WRAP);
        demander(n, c -> new String(c.doFinal(ct), StandardCharsets.UTF_8), Base64.decode(p[0], Base64.NO_WRAP));
    }

    private interface Suite {
        String faire(Cipher c) throws Exception;
    }

    private SecretKey creerCle() throws Exception {
        KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        SecretKey k = (SecretKey) ks.getKey(CLE, null);
        if (k != null) return k;
        g.init(new KeyGenParameterSpec.Builder(CLE, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256).setUserAuthenticationRequired(true).setInvalidatedByBiometricEnrollment(true).build());
        return g.generateKey();
    }

    /** iv null = chiffrer. */
    private void demander(int n, Suite s, byte[] iv) {
        app.getMainExecutor().execute(() -> {
            if (app.fenetre == null) {
                rendre(n, null, "NotAllowedError");
                return;
            }
            Cipher c;
            try {
                c = Cipher.getInstance("AES/GCM/NoPadding");
                try {
                    preparer(c, iv);
                } catch (KeyPermanentlyInvalidatedException e) {
                    /* une empreinte a été ajoutée au téléphone : l’ancienne clé est morte */
                    KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
                    ks.load(null);
                    ks.deleteEntry(CLE);
                    if (iv != null) throw e;
                    preparer(c, null);
                }
            } catch (Exception e) {
                Log.w("Alfred", "empreinte : " + e.getClass().getSimpleName());
                rendre(n, null, "InvalidStateError");
                return;
            }
            new BiometricPrompt.Builder(app.fenetre).setTitle("Alfred").setSubtitle("حل بالبصمة")
                    .setNegativeButton("استعمل الكود", app.getMainExecutor(), (d, w) -> rendre(n, null, "NotAllowedError")).build()
                    .authenticate(new BiometricPrompt.CryptoObject(c), new CancellationSignal(), app.getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                        @Override
                        public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) {
                            try {
                                rendre(n, s.faire(r.getCryptoObject().getCipher()), null);
                            } catch (Exception e) {
                                rendre(n, null, "InvalidStateError");
                            }
                        }

                        @Override
                        public void onAuthenticationError(int code, CharSequence t) {
                            rendre(n, null, "NotAllowedError");
                        }
                    });
        });
    }

    private void preparer(Cipher c, byte[] iv) throws Exception {
        if (iv == null) c.init(Cipher.ENCRYPT_MODE, creerCle());
        else c.init(Cipher.DECRYPT_MODE, creerCle(), new GCMParameterSpec(128, iv));
    }

    private void rendre(int n, String v, String err) {
        app.js("appRep(" + n + "," + (v == null ? "null" : JSONObject.quote(v)) + "," + (err == null ? "null" : JSONObject.quote(err)) + ")", null);
    }
}
