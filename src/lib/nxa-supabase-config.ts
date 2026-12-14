export type NxaSupabaseConfig = { url: string; anonKey: string };

// Configuration hygiene only. Supabase verifies signatures and enforces RLS;
// decoded key claims must never be used to authorize an app user.
export function validateNxaSupabaseConfig(urlInput: string, keyInput: string): NxaSupabaseConfig {
  let url: URL;
  try {
    url = new URL(urlInput.trim());
  } catch {
    throw new Error("Enter your existing Supabase HTTPS project URL.");
  }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.pathname !== "/") {
    throw new Error("Use only your Supabase HTTPS project origin, without credentials or a path.");
  }

  const anonKey = keyInput.trim();
  const parts = anonKey.split(".");
  let payload: unknown;
  try {
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) throw new Error();
    const encoded = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    payload = JSON.parse(atob(encoded.padEnd(Math.ceil(encoded.length / 4) * 4, "=")));
  } catch {
    throw new Error("Use the public anon JWT key, never a secret or service-role key.");
  }
  if (!payload || typeof payload !== "object" || !("role" in payload) || payload.role !== "anon") {
    throw new Error("Only a public anon key is allowed. Secret and service-role keys are rejected.");
  }
  return { url: url.origin, anonKey };
}