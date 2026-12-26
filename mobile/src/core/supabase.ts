import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { createClient } from "@supabase/supabase-js";

// These are public client credentials. Never place a service_role/secret key here.
const SUPABASE_URL = "https://gwnhqbwlprnzkakmymjf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_IwZWNn8rLvKebu0hdJAyEg_1nUJW66S";

// Expo Router can render the web app on the server. Do not touch window or
// localStorage until an actual browser call is made.
const webAuthStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Storage may be unavailable in private/restricted browser contexts.
    }
  },
  removeItem: async (key: string): Promise<void> => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Sign-out must not crash server rendering if browser storage is blocked.
    }
  },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: Platform.OS === "web" ? webAuthStorage : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
