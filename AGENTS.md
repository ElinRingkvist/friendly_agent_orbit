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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture

- Store migrated entities in typed, validated JSON records with server-controlled ownership; source fields and original IDs remain representable without unsafe source SDK execution.
- Keep app data mutations and AI execution in authenticated TanStack server functions; browser controls never determine permissions.
- Use public workspace shells with inline sign-in; every private read and mutation is authenticated server-side or protected by owner-scoped RLS.
- Keep external sync destinations server-allowlisted; never fetch arbitrary user-supplied URLs.
- Parse routine timing with cron-parser in UTC and use one hourly managed callback; disabling routines on AI gateway failures prevents repeated automatic spending.
- Keep meal photo drafts and connector preferences in account-scoped browser storage; a user-supplied GitHub PAT may live only in account-scoped localStorage and is sent only to api.github.com (user request). Auth is built-in email/password + Google only; no Clerk.

- GitHub memory sync uses one explicit browser action to save and push; paginate owner-scoped memory reads and never overwrite a repository file with an empty ledger. This prevents partial or accidental empty exports.
- Repository choices are fetched directly from GitHub using the user's browser-held token, with pagination and stale-request cancellation; manual entry remains available when listing fails.
