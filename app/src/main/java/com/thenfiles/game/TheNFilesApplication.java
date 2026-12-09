package com.thenfiles.game;

import android.app.Application;
import android.content.Context;
import android.content.SharedPreferences;
import android.webkit.WebView;
import android.content.pm.ApplicationInfo;

public class TheNFilesApplication extends Application {

    private static TheNFilesApplication instance;
    private SharedPreferences prefs;
    private GameSaveManager saveManager;

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
        prefs = getSharedPreferences("TheNFiles_Save", Context.MODE_PRIVATE);
        saveManager = new GameSaveManager(prefs);
        
        // Enable WebView debugging in debug builds
        if (0 != (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE)) {
            WebView.setWebContentsDebuggingEnabled(true);
        }
    }

    public static TheNFilesApplication getInstance() {
        return instance;
    }

    public GameSaveManager getSaveManager() {
        return saveManager;
    }

    public SharedPreferences getPrefs() {
        return prefs;
    }
}
