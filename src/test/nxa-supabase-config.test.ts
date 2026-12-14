import { describe, expect, it } from "vitest";
import { validateNxaSupabaseConfig } from "@/lib/nxa-supabase-config";

// Synthetic fixtures, not credentials. Signature validity belongs to Supabase.
const key = (payload: unknown) => `e30.${btoa(JSON.stringify(payload)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_")}.test-signature`;
const url = "https://nxa-test.supabase.co";

describe("existing Supabase public configuration", () => {
  it("accepts only the supplied HTTPS origin and public anon key", () => {
    const anon = key({ role: "anon" });
    expect(validateNxaSupabaseConfig(` ${url}/ `, ` ${anon} `)).toEqual({ url, anonKey: anon });
  });
  it("rejects service-role keys", () => {
    expect(() => validateNxaSupabaseConfig(url, key({ role: "service_role" }))).toThrow("Only a public anon key");
  });
  it("rejects secret keys", () => {
    expect(() => validateNxaSupabaseConfig(url, "sb_secret_test-fixture")).toThrow("public anon JWT");
  });
  it("rejects user access tokens and keys without an anon role", () => {
    for (const payload of [{ role: "authenticated" }, {}, null]) {
      expect(() => validateNxaSupabaseConfig(url, key(payload))).toThrow("Only a public anon key");
    }
  });
  it("rejects malformed and missing keys", () => {
    for (const value of ["", "invalid", "a.invalid.c", "a.e30."]) {
      expect(() => validateNxaSupabaseConfig(url, value)).toThrow("public anon JWT");
    }
  });
  it("rejects insecure URLs, embedded credentials and URL paths", () => {
    for (const value of ["http://nxa-test.supabase.co", "https://user:password@nxa-test.supabase.co", `${url}/rest/v1`, `${url}?key=x`, `${url}#fragment`, "not-a-url"]) {
      expect(() => validateNxaSupabaseConfig(value, key({ role: "anon" }))).toThrow("Supabase HTTPS");
    }
  });
});