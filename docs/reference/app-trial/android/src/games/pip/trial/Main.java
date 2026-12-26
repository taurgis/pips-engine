package games.pip.trial;

import android.app.Activity;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.util.Log;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebStorage;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import org.json.JSONObject;

/** The games from the app itself, under https://pip.invalid/. The app has no permission to use the network. */
public class Main extends Activity {
  static final String HOST = "pip.invalid";
  static final Map<String, String> TYPES = new HashMap<>();
  static {
    TYPES.put("html", "text/html"); TYPES.put("js", "text/javascript"); TYPES.put("css", "text/css");
    TYPES.put("svg", "image/svg+xml"); TYPES.put("png", "image/png"); TYPES.put("woff2", "font/woff2"); TYPES.put("txt", "text/plain");
  }
  WebView web;
  SharedPreferences saves;
  TextToSpeech voice;
  String probe;

  class Bridge {
    @JavascriptInterface public void report(String text) { Log.i("PIP", text); }
    @JavascriptInterface public void keep(String key, String value) { saves.edit().putString(key, value).apply(); }
    @JavascriptInterface public String kept() { return new JSONObject(saves.getAll()).toString(); }
  }

  String read(String path) throws IOException {
    return new String(bytes(path), "UTF-8");
  }

  byte[] bytes(String path) throws IOException {
    try (InputStream in = getAssets().open(path)) {
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      byte[] part = new byte[65536];
      for (int n; (n = in.read(part)) > 0;) out.write(part, 0, n);
      return out.toByteArray();
    }
  }

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    saves = getSharedPreferences("saves", MODE_PRIVATE);
    voice = new TextToSpeech(this, status -> Log.i("PIP", "native voice " + (status == TextToSpeech.SUCCESS
        ? "ready, Dutch " + voice.isLanguageAvailable(new Locale("nl", "BE")) : "missing")));
    try { probe = read("mirror.js") + read("probe.js"); } catch (IOException e) { throw new RuntimeException(e); }
    if (getIntent().getBooleanExtra("wipe", false)) { WebStorage.getInstance().deleteAllData(); Log.i("PIP", "wiped"); }
    web = new WebView(this);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.getSettings().setMediaPlaybackRequiresUserGesture(false);
    web.addJavascriptInterface(new Bridge(), "pipBridge");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest request) {
        Uri url = request.getUrl();
        String path = url.getPath();
        String type = TYPES.get(path.substring(path.lastIndexOf('.') + 1));
        try {
          if (!HOST.equals(url.getHost())) throw new IOException("outside");
          byte[] body = bytes("www" + path);
          // The mirror and the probe go first in the page.
          if ("text/html".equals(type)) body = new String(body, "UTF-8").replaceFirst("<head>|<meta", "<script>" + java.util.regex.Matcher.quoteReplacement(probe) + "</script>$0").getBytes("UTF-8");
          return new WebResourceResponse(type == null ? "application/octet-stream" : type, "UTF-8", new ByteArrayInputStream(body));
        } catch (IOException e) {
          Log.i("PIP", "missing " + url);
          return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
        }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
        return !HOST.equals(request.getUrl().getHost());
      }
    });
    setContentView(web);
    web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
    String page = getIntent().getStringExtra("page");
    web.loadUrl("https://" + HOST + "/" + (page == null ? "index.html" : page));
  }

  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onDestroy() { voice.shutdown(); web.destroy(); super.onDestroy(); }
}
