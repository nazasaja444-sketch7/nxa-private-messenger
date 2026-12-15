export type NxaSupabaseConfig = {
  url: string;
  anonKey: string;
};

export function validateNxaSupabaseConfig(
  urlInput: string,
  keyInput: string
): NxaSupabaseConfig {
  let url: URL;

  try {
    url = new URL(urlInput.trim());
  } catch {
    throw new Error("Enter a valid Supabase project URL.");
  }

  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  ) {
    throw new Error("Use only your Supabase HTTPS project URL.");
  }

  const anonKey = keyInput.trim();

  if (
    !anonKey.startsWith("sb_publishable_") &&
    !(
      anonKey.split(".").length === 3 &&
      (() => {
        try {
          const payload = JSON.parse(
            atob(
              anonKey.split(".")[1]
                .replace(/-/g, "+")
                .replace(/_/g, "/")
                .padEnd(
                  Math.ceil(anonKey.split(".")[1].length / 4) * 4,
                  "="
                )
            )
          );
          return payload.role === "anon";
        } catch {
          return false;
        }
      })()
    )
  ) {
    throw new Error("Use a public Supabase anon or publishable key.");
  }

  return {
    url: url.origin,
    anonKey,
  };
}
