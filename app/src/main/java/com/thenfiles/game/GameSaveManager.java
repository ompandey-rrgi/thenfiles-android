package com.thenfiles.game;

import android.content.SharedPreferences;
import android.util.Log;
import org.json.JSONObject;
import org.json.JSONArray;
import org.json.JSONException;

public class GameSaveManager {
    private static final String TAG = "GameSaveManager";
    private SharedPreferences prefs;
    
    private static final String KEY_SAVE_DATA = "save_data";
    private static final String KEY_PLAYER_POS = "player_pos";
    private static final String KEY_WORLD_TIME = "world_time";
    private static final String KEY_PAISA = "paisa";
    private static final String KEY_FINE_PAID = "fine_paid";
    private static final String KEY_NITISH_RELEASED = "nitish_released";
    private static final String KEY_HEIST_PREPARED = "heist_prepared";
    private static final String KEY_ACTIVE_CHARACTER = "active_character";
    private static final String KEY_COMPLETED_MISSIONS = "completed_missions";
    private static final String KEY_OWNED_ITEMS = "owned_items";
    private static final String KEY_FLAGS = "flags";

    public GameSaveManager(SharedPreferences prefs) {
        this.prefs = prefs;
    }

    public void saveGame(GameState state) {
        SharedPreferences.Editor editor = prefs.edit();
        
        editor.putString(KEY_PLAYER_POS, state.playerPos.toJson());
        editor.putString(KEY_WORLD_TIME, state.worldTime.toJson());
        editor.putInt(KEY_PAISA, state.paisa);
        editor.putBoolean(KEY_FINE_PAID, state.finePaid);
        editor.putBoolean(KEY_NITISH_RELEASED, state.nitishReleased);
        editor.putBoolean(KEY_HEIST_PREPARED, state.heistPrepared);
        editor.putString(KEY_ACTIVE_CHARACTER, state.activeCharacter);
        
        try {
            JSONArray missionsArray = new JSONArray();
            for (String m : state.completedMissions) missionsArray.put(m);
            editor.putString(KEY_COMPLETED_MISSIONS, missionsArray.toString());
            
            JSONArray itemsArray = new JSONArray();
            for (String i : state.ownedItems) itemsArray.put(i);
            editor.putString(KEY_OWNED_ITEMS, itemsArray.toString());
            
            JSONObject flagsObj = new JSONObject(state.flags);
            editor.putString(KEY_FLAGS, flagsObj.toString());
        } catch (JSONException e) {
            Log.e(TAG, "Error saving game", e);
        }
        
        editor.apply();
    }

    public GameState loadGame() {
        GameState state = new GameState();
        
        try {
            String posJson = prefs.getString(KEY_PLAYER_POS, null);
            if (posJson != null) state.playerPos = Vector3.fromJson(posJson);
            
            String timeJson = prefs.getString(KEY_WORLD_TIME, null);
            if (timeJson != null) state.worldTime = WorldTime.fromJson(timeJson);
            
            state.paisa = prefs.getInt(KEY_PAISA, 100);
            state.finePaid = prefs.getBoolean(KEY_FINE_PAID, false);
            state.nitishReleased = prefs.getBoolean(KEY_NITISH_RELEASED, false);
            state.heistPrepared = prefs.getBoolean(KEY_HEIST_PREPARED, false);
            state.activeCharacter = prefs.getString(KEY_ACTIVE_CHARACTER, "Naitik");
            
            String missionsJson = prefs.getString(KEY_COMPLETED_MISSIONS, "[]");
            JSONArray missionsArray = new JSONArray(missionsJson);
            for (int i = 0; i < missionsArray.length(); i++) {
                state.completedMissions.add(missionsArray.getString(i));
            }
            
            String itemsJson = prefs.getString(KEY_OWNED_ITEMS, "[]");
            JSONArray itemsArray = new JSONArray(itemsJson);
            for (int i = 0; i < itemsArray.length(); i++) {
                state.ownedItems.add(itemsArray.getString(i));
            }
            
            String flagsJson = prefs.getString(KEY_FLAGS, "{}");
            JSONObject flagsObj = new JSONObject(flagsJson);
            java.util.Iterator<String> keys = flagsObj.keys(); while (keys.hasNext()) { String key = keys.next();
                state.flags.put(key, flagsObj.getBoolean(key));
            }
        } catch (JSONException e) {
            Log.e(TAG, "Error loading game", e);
        }
        
        return state;
    }

    public void clearSave() {
        prefs.edit().clear().apply();
    }

    public boolean hasSave() {
        return prefs.contains(KEY_PLAYER_POS);
    }

    // Data classes
    public static class GameState {
        public Vector3 playerPos = new Vector3(0, 1, 0);
        public WorldTime worldTime = new WorldTime();
        public int paisa = 100;
        public boolean finePaid = false;
        public boolean nitishReleased = false;
        public boolean heistPrepared = false;
        public String activeCharacter = "Naitik";
        public java.util.List<String> completedMissions = new java.util.ArrayList<>();
        public java.util.List<String> ownedItems = new java.util.ArrayList<>();
        public java.util.Map<String, Boolean> flags = new java.util.HashMap<>();
    }

    public static class WorldTime {
        public int hour = 6;
        public int minute = 0;
        public int day = 1;
        
        public String toJson() {
            JSONObject obj = new JSONObject();
            try {
                obj.put("hour", hour);
                obj.put("minute", minute);
                obj.put("day", day);
            } catch (JSONException e) {}
            return obj.toString();
        }
        
        public static WorldTime fromJson(String json) {
            WorldTime wt = new WorldTime();
            try {
                JSONObject obj = new JSONObject(json);
                wt.hour = obj.optInt("hour", 6);
                wt.minute = obj.optInt("minute", 0);
                wt.day = obj.optInt("day", 1);
            } catch (JSONException e) {}
            return wt;
        }
        
        public boolean isSaturday() {
            String[] days = {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"};
            return days[(day - 1) % 7].equals("Saturday");
        }
    }

    public static class Vector3 {
        public float x, y, z;
        
        public Vector3() {}
        public Vector3(float x, float y, float z) { this.x = x; this.y = y; this.z = z; }
        
        public String toJson() {
            JSONObject obj = new JSONObject();
            try {
                obj.put("x", x);
                obj.put("y", y);
                obj.put("z", z);
            } catch (JSONException e) {}
            return obj.toString();
        }
        
        public static Vector3 fromJson(String json) {
            Vector3 v = new Vector3();
            try {
                JSONObject obj = new JSONObject(json);
                v.x = (float) obj.optDouble("x", 0);
                v.y = (float) obj.optDouble("y", 1);
                v.z = (float) obj.optDouble("z", 0);
            } catch (JSONException e) {}
            return v;
        }
    }
}
