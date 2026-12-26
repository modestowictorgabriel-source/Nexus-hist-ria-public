import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

// These are public client credentials. Never place a service_role/secret key here.
const SUPABASE_URL = "https://gwnhqbwlprnzkakmymjf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_IwZWNn8rLvKebu0hdJAyEg_1nUJW66S";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
