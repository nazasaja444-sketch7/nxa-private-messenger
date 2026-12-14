import { createClient } from "@supabase/supabase-js";
import { validateNxaSupabaseConfig } from "./nxa-supabase-config";

// Call from the store's browser initialization only after the schema is reviewed.
// Importing this file does not connect, authenticate, migrate or write data.
export function createNxaSupabaseClient(url: string, anonKey: string) {
  const config = validateNxaSupabaseConfig(url, anonKey);
  return createClient(config.url, config.anonKey, {
    auth: {
      storageKey: "nxa-supabase-auth",
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
}