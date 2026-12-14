# Connecting NXA to your existing Supabase project

The app currently runs on a local demo data layer (`src/lib/nxa-store.tsx`, saved in the browser).
Every action there maps to one Supabase call below, so the screens don't change.

1. **Run the schema**: review and run `docs/supabase-schema.sql` in your SQL editor. It only adds `nxa_*` objects.
2. **Public config only**: set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (anon key). Never put the service-role key in the app.
3. `bun add @supabase/supabase-js` and create `src/lib/supabase.ts` with `createClient(url, anonKey)`.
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
