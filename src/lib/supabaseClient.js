// src/lib/supabaseClient.js
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;

// HMR-safe singleton (prevents multiple GoTrue clients fighting for the lock)
const getSingleton = () => {
  if (!globalThis.__supabase) {
    globalThis.__supabase = createClient(url, anon, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: window.localStorage,
      },
    });
  }
  return globalThis.__supabase;
};

export const supabase = getSingleton();
