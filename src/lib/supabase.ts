import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";
import { Platform } from "react-native";

const extra = (Constants.expoConfig?.extra ?? {}) as {
  supabaseUrl: string;
  supabaseAnonKey: string;
};

// SecureStore can't hold values >2KB; chunk long sessions.
const CHUNK_SIZE = 1800;

const secureStorage = {
  getItem: async (key: string) => {
    if (Platform.OS === "web") return null;
    const head = await SecureStore.getItemAsync(key);
    if (!head) return null;
    if (!head.startsWith("__chunked:")) return head;
    const count = Number(head.slice("__chunked:".length));
    let out = "";
    for (let i = 0; i < count; i++) {
      const part = await SecureStore.getItemAsync(`${key}.${i}`);
      if (part) out += part;
    }
    return out;
  },
  setItem: async (key: string, value: string) => {
    if (Platform.OS === "web") return;
    if (value.length <= CHUNK_SIZE) {
      await SecureStore.setItemAsync(key, value);
      return;
    }
    const chunks: string[] = [];
    for (let i = 0; i < value.length; i += CHUNK_SIZE) {
      chunks.push(value.slice(i, i + CHUNK_SIZE));
    }
    await SecureStore.setItemAsync(key, `__chunked:${chunks.length}`);
    await Promise.all(
      chunks.map((c, i) => SecureStore.setItemAsync(`${key}.${i}`, c)),
    );
  },
  removeItem: async (key: string) => {
    if (Platform.OS === "web") return;
    await SecureStore.deleteItemAsync(key);
  },
};

export const supabase = createClient(extra.supabaseUrl, extra.supabaseAnonKey, {
  auth: {
    storage: secureStorage as any,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
