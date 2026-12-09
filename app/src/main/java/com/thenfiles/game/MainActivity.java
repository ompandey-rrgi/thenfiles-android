package com.thenfiles.game;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {

    private WebView webView;
    private GameSaveManager saveManager;
    private Handler mainHandler = new Handler();
    private boolean isGameLoaded = false;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        saveManager = TheNFilesApplication.getInstance().getSaveManager();
        webView = findViewById(R.id.gameWebView);

        setupWebView();
        loadGame();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void setupWebView() {
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setDatabaseEnabled(true);
        settings.setAppCacheEnabled(true);
        settings.setAppCachePath(getCacheDir().getAbsolutePath());

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                super.onProgressChanged(view, newProgress);
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                isGameLoaded = true;
                injectSaveData();
            }
        });

        // Add JavaScript interface for native <-> web communication
        webView.addJavascriptInterface(new GameBridge(), "Android");
    }

    private void loadGame() {
        // Load the game HTML from assets
        webView.loadUrl("file:///android_asset/www/index.html");
    }

    private void injectSaveData() {
        if (!isGameLoaded) return;
        
        GameSaveManager.GameState state = saveManager.loadGame();
        String json = stateToJson(state);
        
        webView.post(() -> {
            webView.evaluateJavascript("javascript:window.loadGameState(" + json + ");", null);
        });
    }

    private String stateToJson(GameSaveManager.GameState state) {
        StringBuilder sb = new StringBuilder();
        sb.append("{");
        sb.append("\"playerPos\":").append(vectorToJson(state.playerPos)).append(",");
        sb.append("\"worldTime\":").append(worldTimeToJson(state.worldTime)).append(",");
        sb.append("\"paisa\":").append(state.paisa).append(",");
        sb.append("\"finePaid\":").append(state.finePaid).append(",");
        sb.append("\"nitishReleased\":").append(state.nitishReleased).append(",");
        sb.append("\"heistPrepared\":").append(state.heistPrepared).append(",");
        sb.append("\"activeCharacter\":\"").append(state.activeCharacter).append("\",");
        sb.append("\"completedMissions\":").append(listToJson(state.completedMissions)).append(",");
        sb.append("\"ownedItems\":").append(listToJson(state.ownedItems)).append(",");
        sb.append("\"flags\":").append(mapToJson(state.flags));
        sb.append("}");
        return sb.toString();
    }

    private String vectorToJson(GameSaveManager.Vector3 v) {
        return "{\"x\":" + v.x + ",\"y\":" + v.y + ",\"z\":" + v.z + "}";
    }

    private String worldTimeToJson(GameSaveManager.WorldTime wt) {
        return "{\"hour\":" + wt.hour + ",\"minute\":" + wt.minute + ",\"day\":" + wt.day + "}";
    }

    private String listToJson(java.util.List<String> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append("\"").append(list.get(i)).append("\"");
        }
        sb.append("]");
        return sb.toString();
    }

    private String mapToJson(java.util.Map<String, Boolean> map) {
        StringBuilder sb = new StringBuilder("{");
        boolean first = true;
        for (java.util.Map.Entry<String, Boolean> entry : map.entrySet()) {
            if (!first) sb.append(",");
            sb.append("\"").append(entry.getKey()).append("\":").append(entry.getValue());
            first = false;
        }
        sb.append("}");
        return sb.toString();
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        webView.onPause();
        saveCurrentState();
    }

    @Override
    protected void onResume() {
        super.onResume();
        webView.onResume();
    }

    @Override
    protected void onDestroy() {
        saveCurrentState();
        webView.destroy();
        super.onDestroy();
    }

    private void saveCurrentState() {
        if (!isGameLoaded) return;
        webView.evaluateJavascript("javascript:window.getGameState();", value -> {
            mainHandler.post(() -> {
                try {
                    org.json.JSONObject json = new org.json.JSONObject(value);
                    parseAndSaveState(json);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
        });
    }

    private void parseAndSaveState(org.json.JSONObject json) {
        GameSaveManager.GameState state = new GameSaveManager.GameState();
        
        try {
            if (json.has("playerPos")) {
                org.json.JSONObject pos = json.getJSONObject("playerPos");
                state.playerPos = new GameSaveManager.Vector3(
                    (float) pos.getDouble("x"),
                    (float) pos.getDouble("y"),
                    (float) pos.getDouble("z")
                );
            }
            if (json.has("worldTime")) {
                org.json.JSONObject wt = json.getJSONObject("worldTime");
                state.worldTime = new GameSaveManager.WorldTime();
                state.worldTime.hour = wt.getInt("hour");
                state.worldTime.minute = wt.getInt("minute");
                state.worldTime.day = wt.getInt("day");
            }
            state.paisa = json.getInt("paisa");
            state.finePaid = json.getBoolean("finePaid");
            state.nitishReleased = json.getBoolean("nitishReleased");
            state.heistPrepared = json.getBoolean("heistPrepared");
            state.activeCharacter = json.getString("activeCharacter");
            
            if (json.has("completedMissions")) {
                org.json.JSONArray arr = json.getJSONArray("completedMissions");
                for (int i = 0; i < arr.length(); i++) {
                    state.completedMissions.add(arr.getString(i));
                }
            }
            if (json.has("ownedItems")) {
                org.json.JSONArray arr = json.getJSONArray("ownedItems");
                for (int i = 0; i < arr.length(); i++) {
                    state.ownedItems.add(arr.getString(i));
                }
            }
            if (json.has("flags")) {
                org.json.JSONObject flags = json.getJSONObject("flags");
                for (String key : java.util.Collections.list(flags.keys())) {
                    state.flags.put(key, flags.getBoolean(key));
                }
            }
            
            saveManager.saveGame(state);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public class GameBridge {
        @JavascriptInterface
        public void showToast(String message) {
            mainHandler.post(() -> android.widget.Toast.makeText(MainActivity.this, message, android.widget.Toast.LENGTH_SHORT).show());
        }

        @JavascriptInterface
        public void vibrate(long milliseconds) {
            android.os.Vibrator vibrator = (android.os.Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (vibrator != null) vibrator.vibrate(milliseconds);
        }

        @JavascriptInterface
        public void playSound(String soundName) {
            // Sound handled in WebView
        }

        @JavascriptInterface
        public void saveGame() {
            saveCurrentState();
        }

        @JavascriptInterface
        public String getDeviceInfo() {
            return "Android Native Wrapper v1.0";
        }

        @JavascriptInterface
        public void exitGame() {
            mainHandler.post(() -> finishAffinity());
        }
    }
}
