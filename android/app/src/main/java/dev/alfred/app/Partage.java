package dev.alfred.app;

import android.content.ContentProvider;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.UUID;

/** Donne à une autre application un fichier choisi par Othman (PDF, photo, CV, sauvegarde), et seulement celui-là. */
public class Partage extends ContentProvider {
    private static final String AUTORITE = "dev.alfred.app.partage";

    private static File dossier(Context c) {
        return new File(c.getCacheDir(), "partage");
    }

    static void vider(Context c) {
        File[] l = dossier(c).listFiles();
        if (l != null) for (File d : l) {
            File[] f = d.listFiles();
            if (f != null) for (File x : f) x.delete();
            d.delete();
        }
    }

    /** quoi : voir, partager ou garder (Téléchargements). */
    static void faire(Context c, String quoi, String nom, String type, String b64, String titre, String texte) throws IOException {
        String n = nom.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_");
        if (n.isEmpty() || n.startsWith(".")) n = "fichier" + n;
        byte[] o = Base64.decode(b64, Base64.DEFAULT);
        if (quoi.equals("garder") && Build.VERSION.SDK_INT >= 29) {
            ContentResolver r = c.getContentResolver();
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, n);
            v.put(MediaStore.MediaColumns.MIME_TYPE, type);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
            Uri u = r.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            if (u == null) throw new IOException("Téléchargements");
            try (OutputStream s = r.openOutputStream(u)) {
                s.write(o);
            }
            return;
        }
        Intent i = new Intent(quoi.equals("voir") ? Intent.ACTION_VIEW : Intent.ACTION_SEND);
        if (o.length > 0) {
            if (quoi.equals("voir") && !n.contains(".") && type.equals("application/pdf")) n += ".pdf";
            File d = new File(dossier(c), UUID.randomUUID().toString()), f = new File(d, n);
            if (!d.mkdirs()) throw new IOException("dossier");
            try (FileOutputStream s = new FileOutputStream(f)) {
                s.write(o);
            }
            Uri u = new Uri.Builder().scheme("content").authority(AUTORITE).appendPath(d.getName()).appendPath(n).build();
            if (quoi.equals("voir")) i.setDataAndType(u, type);
            else i.setType(type).putExtra(Intent.EXTRA_STREAM, u);
            i.setClipData(android.content.ClipData.newRawUri(n, u));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        } else i.setType("text/plain");
        if (!titre.isEmpty()) i.putExtra(Intent.EXTRA_SUBJECT, titre).putExtra(Intent.EXTRA_TITLE, titre);
        if (!texte.isEmpty()) i.putExtra(Intent.EXTRA_TEXT, texte);
        c.startActivity(quoi.equals("voir") ? i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) : Intent.createChooser(i, null).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }

    private File fichier(Uri u) throws FileNotFoundException {
        try {
            File d = dossier(getContext()).getCanonicalFile(), f = new File(d, String.valueOf(u.getPath())).getCanonicalFile();
            if (f.getPath().startsWith(d.getPath() + File.separator) && f.isFile()) return f;
        } catch (IOException e) {
            /* refusé ci-dessous */
        }
        throw new FileNotFoundException();
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri u, String m) throws FileNotFoundException {
        if (!"r".equals(m)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(fichier(u), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri u, String[] p, String s, String[] a, String t) {
        String[] k = {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(k);
        try {
            File f = fichier(u);
            c.addRow(new Object[]{f.getName(), f.length()});
        } catch (FileNotFoundException e) {
            /* curseur vide */
        }
        return c;
    }

    @Override
    public String getType(Uri u) {
        String n = String.valueOf(u.getLastPathSegment());
        String t = android.webkit.MimeTypeMap.getSingleton().getMimeTypeFromExtension(n.substring(n.lastIndexOf('.') + 1).toLowerCase(java.util.Locale.ROOT));
        return t == null ? "application/octet-stream" : t;
    }

    @Override
    public Uri insert(Uri u, ContentValues v) {
        throw new UnsupportedOperationException();
    }

    @Override
    public int delete(Uri u, String s, String[] a) {
        throw new UnsupportedOperationException();
    }

    @Override
    public int update(Uri u, ContentValues v, String s, String[] a) {
        throw new UnsupportedOperationException();
    }
}
