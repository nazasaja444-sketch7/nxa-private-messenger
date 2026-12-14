# Connecting NXA to your existing Supabase project

The app currently runs on a local demo data layer (`src/lib/nxa-store.tsx`, saved in the browser).
Every action there maps to one Supabase call below, so the screens don't change.

## Safe connection checklist

The connection is not active yet. No remote queries, migrations or data writes have been performed.
The Supabase SDK is installed; `src/lib/nxa-supabase.ts` provides a lazy client factory that rejects non-anon keys.
The app stays in demo mode until your configuration and NXA schema are verified. Demo users and messages must not be copied into your real project automatically.

1. **Identify the existing project**: provide its HTTPS project URL and public **anon** JWT key. Never provide a service-role key, `sb_secret_` key or database password. The anon key is public by design; row-level security (RLS) protects the data.
2. **Inspect before changing anything**: in your existing Supabase SQL editor, run only the read-only checks in `docs/supabase-preflight.sql`. Review existing NXA objects, policies, grants, storage configuration and Realtime registration. Take a backup before any later schema work.
3. **Do not blindly run the schema draft**: `docs/supabase-schema.sql` is a reference, not a safe repeatable migration. It contains `CREATE OR REPLACE FUNCTION`, non-repeatable policy creation, RLS changes and publication changes. `IF NOT EXISTS` does not verify matching columns or prevent those other changes. If NXA objects exist, inspect and reuse them; never replace them. If they do not exist, prepare a reviewed, transactional, collision-checked additive setup for you to run. Do not modify unrelated tables, policies, buckets, functions or Auth settings.
4. **Verify access before activation**: inspect RLS and grants with the real schema, then test as two ordinary NXA users. A third non-member must not read their conversation, photos or receipts. The current draft needs a security review of profile visibility, membership creation, invite redemption and receipt writes before live use. Do not relax security just to make a query succeed.

## App wiring after verification

1. **Schema**: use only the verified `nxa_*` tables and functions in your existing project. Schema setup is performed by you after review, never automatically by this app.
2. **Public config only**: set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (anon key). Never put the service-role key in the app.
3. Initialize `createNxaSupabaseClient(url, anonKey)` from `src/lib/nxa-supabase.ts` inside the store's browser initialization. It uses a dedicated NXA session storage key, never an existing application's session key. Do not instantiate the browser client during SSR.
4. Replace store actions:
   | Action | Supabase |
   | --- | --- |
   | register | `auth.signUp({ email, password })`, then `rpc('nxa_redeem_invite', { _code, _username, _name })` |
   | login / logout | `auth.signInWithPassword` / `auth.signOut` |
   | sendMessage | upload image to `nxa-chat-images/<conversationId>/<uuid>.jpg`, then insert into `nxa_messages` |
   | markRead | upsert `nxa_message_receipts` with `read_at = now()` |
   | startDirect / createGroup | insert `nxa_conversations` + `nxa_conversation_members` |
   | updateProfile | update `nxa_profiles` (avatar into storage) |
   | createInvite / revokeInvite | insert / update `nxa_invite_codes` (owner only, enforced by RLS) |
   | removeUser | delete `nxa_profiles` row (owner only) |
5. **Live updates**: subscribe to `postgres_changes` on `nxa_messages` and `nxa_message_receipts`; online status via a Realtime Presence channel.
6. Remove the simulated receipts and auto-replies in `sendMessage`.

The current username-only demo login is not real authentication. Live login needs email/password and asynchronous error handling; invitation redemption must happen with a verified authenticated session, including after email confirmation when required by your existing Auth settings. Preserve those settings. Do not use local demo owner flags to grant real privileges: query `nxa_user_roles` with the signed-in user's session and enforce owner actions through RLS.
