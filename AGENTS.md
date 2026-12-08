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
- **Database: self-managed PostgreSQL via Drizzle ORM in server/db (owner decision, Dec 2026).
  Lovable must not manage the schema.** The schema is `server/db/schema.ts`, migrations are
  generated with `npm run db:generate` into `server/db/migrations/`, and the seed is
  `server/db/seed.ts`. This overrides the "Database" line in the Lovable block above. Do not
  enable Lovable Cloud / Supabase for this project.
- The server lives in `server/` (auth, mail, Stripe, storage, rules) and is reached only through
  TanStack Start server functions in `src/server-fns/` and server routes in `src/routes/api/`.
  Every admin server function checks the caller's role on the server (`server/rbac.ts`).
- The public site has one route per page; brand tokens are in src/styles.css. All content comes from
  one store (src/lib/store.tsx) backed by the database through `src/lib/api.ts`, so edits in /admin
  show on the site.
- Unknown facts stay visible as `[PLACEHOLDER]` or `[TO CONFIRM]`. Never invent dates, numbers or contacts.
