<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## NXA architecture
- All app data goes through `src/lib/nxa-store.tsx` actions; UI never touches storage directly. Why: the local demo layer is swapped for the user's own Supabase without UI changes.
- Never enable Lovable Cloud or create a Supabase project; the user integrates their existing Supabase. Schema lives in `docs/supabase-schema.sql`, additive `nxa_*` objects only, never run by the agent.
- Pure rules (receipts, invites, unread) live in `src/lib/nxa-logic.ts` with tests in `src/test/`. Why: testable without UI.
- Tabs are the `tab` search param on `/`. Why: shareable, back-button friendly.
- Initialize the existing-project client through `src/lib/nxa-supabase.ts` in browser store initialization only, after schema verification; reject non-anon configuration. Why: avoid privileged browser credentials and accidental activation.
- Treat `docs/supabase-schema.sql` as a reference, not a repeatable migration; inventory existing objects first using the read-only preflight. Why: function replacement and policy/publication changes can affect existing resources.
