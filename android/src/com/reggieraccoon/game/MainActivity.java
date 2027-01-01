package com.reggieraccoon.game;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.Gravity;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.TextView;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

/** The whole app is a frame for the game: the newest copy from the web, full screen from the first moment. */
public final class MainActivity extends Activity {
  static final String HOME = "https://jonstrong2.github.io/reggie-raccoon/";
  static final int NIGHT = 0xff100c18;
  FrameLayout root, cover; TextView note; View bar; WebView web; Fetch fetch; boolean started, failed;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b); getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
    root = new FrameLayout(this); root.setBackgroundColor(NIGHT); setContentView(root); showCover(); hideBars(); fetch = new Fetch(getNoBackupFilesDir()); look();
  }

  // ---- the picture while it checks for a new version
  void showCover() {
    cover = new FrameLayout(this); cover.setBackgroundColor(NIGHT); ImageView v = new ImageView(this); v.setImageResource(R.drawable.splash); v.setScaleType(ImageView.ScaleType.CENTER_CROP); cover.addView(v, -1, -1);
    float d = getResources().getDisplayMetrics().density; note = new TextView(this); note.setTextColor(Color.WHITE); note.setTextSize(16); note.setTypeface(Typeface.DEFAULT_BOLD); note.setShadowLayer(4 * d, 0, d, Color.BLACK); note.setGravity(Gravity.CENTER);
    FrameLayout.LayoutParams p = new FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM); p.bottomMargin = (int) (20 * d); cover.addView(note, p);
    bar = new View(this); bar.setBackground(new ColorDrawable(0xffffb020)); cover.addView(bar, new FrameLayout.LayoutParams(0, (int) (6 * d), Gravity.BOTTOM | Gravity.START));
    cover.setFocusable(true); cover.setFocusableInTouchMode(true); cover.setOnClickListener(new View.OnClickListener() { public void onClick(View w) { press(); } }); root.addView(cover, -1, -1); cover.requestFocus();
  }
  void press() { if (started) return; if (failed) look(); else if (fetch.have()) play(); }      // he does not have to wait for a download if there is a copy to play already

  void look() {
    failed = false; final boolean had = fetch.have(); note.setText(had ? "" : "Getting the game...");
    new Thread(new Runnable() { public void run() {
      fetch.update(HOME, new Fetch.Progress() { long next; public void at(final long got, final long all) { long now = System.currentTimeMillis(); if (now < next) return; next = now + 120; runOnUiThread(new Runnable() { public void run() { progress(got, all, had); } }); } });
      runOnUiThread(new Runnable() { public void run() { if (started) return; if (fetch.have()) play(); else { failed = true; note.setText("No internet. The game has to be fetched once before it can be played.\nTap to try again."); } } });
    } }).start();
  }
  void progress(long got, long all, boolean had) {
    if (started) return; float k = all > 0 ? Math.min(1f, got / (float) all) : 0; bar.getLayoutParams().width = (int) (root.getWidth() * k); bar.requestLayout();
    note.setText((had ? "New version  " : "Getting the game  ") + (all > 0 ? Math.round(k * 100) + "%" : got / 1000000 + " MB") + (had ? "\nTap to play the one you have" : ""));
  }

  // ---- the game
  void play() {
    if (started || isFinishing()) return; started = true; note.setText(""); web = new WebView(this); web.setBackgroundColor(NIGHT); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false); web.setHapticFeedbackEnabled(false);
    web.setOnLongClickListener(new View.OnLongClickListener() { public boolean onLongClick(View v) { return true; } });
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setTextZoom(100); s.setUseWideViewPort(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSupportZoom(false);
    web.addJavascriptInterface(new Bridge(), "ReggieApp"); web.setWebViewClient(new Client()); web.setFocusable(true); web.setFocusableInTouchMode(true); root.addView(web, 0, new FrameLayout.LayoutParams(-1, -1)); web.loadUrl(HOME); web.requestFocus();
  }
  static boolean ours(Uri u) { return u.toString().startsWith(HOME); }
  final class Client extends WebViewClient {
    // the address is the real one, so saves and everything else work as on the web, but the page comes from the copy on the phone
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      String u = r.getUrl().toString().split("[?#]")[0]; if (!r.isForMainFrame() || !(u.equals(HOME) || u.equals(HOME + "index.html"))) return null;
      try { return new WebResourceResponse("text/html", "utf-8", new FileInputStream(fetch.page)); } catch (IOException e) { return null; }
    }
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { if (ours(r.getUrl())) return false; if ("https".equals(r.getUrl().getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (RuntimeException e) { } return true; }
    @Override public void onPageFinished(WebView v, String u) { if (cover.getParent() != null) cover.animate().alpha(0).setDuration(300).withEndAction(new Runnable() { public void run() { root.removeView(cover); } }); v.requestFocus(); }
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { root.removeView(v); v.destroy(); web = null; recreate(); return true; }
  }

  /** What the page can ask of the app: to close it, and to keep a video. */
  final class Bridge {
    OutputStream out; Uri uri;
    @JavascriptInterface public void quit() { runOnUiThread(new Runnable() { public void run() { finishAndRemoveTask(); } }); }
    @JavascriptInterface public synchronized boolean begin(String name, String type) {
      name = name.replaceAll("[^A-Za-z0-9._-]", "_"); uri = null; out = null;
      try {
        if (Build.VERSION.SDK_INT >= 29) { ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.DISPLAY_NAME, name); v.put(MediaStore.MediaColumns.MIME_TYPE, type); v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/Reggie Raccoon"); v.put(MediaStore.MediaColumns.IS_PENDING, 1); uri = getContentResolver().insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, v); if (uri != null) out = getContentResolver().openOutputStream(uri); }
        else out = new FileOutputStream(new File(getExternalFilesDir(Environment.DIRECTORY_MOVIES), name));
      } catch (Exception e) { out = null; } return out != null;
    }
    @JavascriptInterface public synchronized boolean chunk(String base64) { try { out.write(Base64.decode(base64, Base64.DEFAULT)); return true; } catch (Exception e) { return false; } }
    @JavascriptInterface public synchronized boolean end(boolean good) {
      try { if (out != null) out.close(); } catch (IOException e) { good = false; } out = null;
      if (uri != null) try { if (good) { ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.IS_PENDING, 0); getContentResolver().update(uri, v, null, null); } else getContentResolver().delete(uri, null, null); } catch (Exception e) { good = false; } uri = null; return good;
    }
  }

  // ---- full screen, always
  @SuppressWarnings("deprecation") void hideBars() {
    Window w = getWindow();
    if (Build.VERSION.SDK_INT >= 30) { w.setDecorFitsSystemWindows(false); WindowInsetsController c = w.getDecorView().getWindowInsetsController(); if (c != null) { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); } }
    else w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has) { hideBars(); if (web != null) web.requestFocus(); } }

  // ---- buttons. B on a controller turns into "back" when nothing else takes it: that must never close the game
  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    boolean pad = (e.getSource() & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD || (e.getSource() & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK || (e.getFlags() & KeyEvent.FLAG_FALLBACK) != 0;
    if (!started && e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0 && (KeyEvent.isGamepadButton(e.getKeyCode()) || e.getKeyCode() == KeyEvent.KEYCODE_DPAD_CENTER || e.getKeyCode() == KeyEvent.KEYCODE_ENTER)) { press(); return true; }
    if (e.getKeyCode() == KeyEvent.KEYCODE_BACK && started && web != null) { if (!pad && e.getAction() == KeyEvent.ACTION_UP && !e.isCanceled()) web.evaluateJavascript("window.ReggieBack ? ReggieBack() : ReggieApp.quit()", null); return true; }
    return super.dispatchKeyEvent(e);
  }
  @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
  @Override protected void onResume() { super.onResume(); hideBars(); if (web != null) { web.onResume(); web.requestFocus(); } }
  @Override protected void onDestroy() { if (web != null) { root.removeView(web); web.destroy(); web = null; } super.onDestroy(); }
}
