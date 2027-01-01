package com.reggieraccoon.game;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.zip.GZIPInputStream;

/** Keeps one good copy of the game on the phone. Asks the web whether there is a newer one, and only swaps it in once every byte of it has arrived. */
final class Fetch {
  static final int SAME = 0, NEW = 1, OFFLINE = 2;
  interface Progress { void at(long got, long all); }

  final File page, tag, part;
  Fetch(File dir) { page = new File(dir, "game.html"); tag = new File(dir, "game.tag"); part = new File(dir, "game.part"); }

  boolean have() { return whole(page); }

  int update(String address, Progress p) {
    HttpURLConnection c = null;
    try {
      c = (HttpURLConnection) new URL(address).openConnection();
      c.setConnectTimeout(6000); c.setReadTimeout(15000); c.setUseCaches(false);
      c.setRequestProperty("Accept-Encoding", "gzip"); c.setRequestProperty("Cache-Control", "no-cache");
      String old = have() ? read(tag) : "";
      if (old.length() > 0) c.setRequestProperty("If-None-Match", old);
      int code = c.getResponseCode();
      if (code == 304) return SAME;
      if (code != 200) return OFFLINE;
      final long all = c.getContentLength();
      final long[] got = { 0 };
      InputStream in = new Count(new BufferedInputStream(c.getInputStream(), 65536), got);
      if ("gzip".equalsIgnoreCase(c.getContentEncoding())) in = new GZIPInputStream(in, 65536);
      OutputStream out = new FileOutputStream(part);
      try { byte[] b = new byte[65536]; for (int n; (n = in.read(b)) > 0; ) { out.write(b, 0, n); p.at(got[0], all); } } finally { out.close(); in.close(); }
      if ((all > 0 && got[0] < all) || !whole(part)) { part.delete(); return OFFLINE; }
      tag.delete();
      if (!part.renameTo(page)) { part.delete(); return OFFLINE; }
      String now = c.getHeaderField("ETag");
      if (now != null) { OutputStream t = new FileOutputStream(tag); try { t.write(now.getBytes("UTF-8")); } finally { t.close(); } }
      return NEW;
    } catch (IOException e) { part.delete(); return OFFLINE; } finally { if (c != null) c.disconnect(); }
  }

  /** Starts like a page and ends like one: not half a download, and not a hotel's sign-in screen either. */
  static boolean whole(File f) {
    if (!f.exists() || f.length() < 1000000) return false;
    try {
      RandomAccessFile r = new RandomAccessFile(f, "r");
      try { byte[] a = new byte[300], z = new byte[200]; r.readFully(a); r.seek(f.length() - z.length); r.readFully(z); return new String(a, "UTF-8").contains("Reggie Raccoon") && new String(z, "UTF-8").trim().endsWith("</html>"); } finally { r.close(); }
    } catch (IOException e) { return false; }
  }
  static String read(File f) { if (!f.exists()) return ""; try { FileInputStream i = new FileInputStream(f); try { byte[] b = new byte[500]; int n = i.read(b); return n > 0 ? new String(b, 0, n, "UTF-8") : ""; } finally { i.close(); } } catch (IOException e) { return ""; } }

  private static final class Count extends java.io.FilterInputStream { // bytes as they come off the wire, before they are unpacked
    final long[] n; Count(InputStream i, long[] n) { super(i); this.n = n; }
    @Override public int read() throws IOException { int b = super.read(); if (b >= 0) n[0]++; return b; }
    @Override public int read(byte[] b, int o, int l) throws IOException { int k = super.read(b, o, l); if (k > 0) n[0] += k; return k; }
  }
}
