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

## Project architecture
- Keep tool prompts and input schemas in `src/lib/tool-contracts.ts`; both generation endpoints share `ai.server.ts` so validation and recovery stay consistent.
- The app interface initiates same-origin AI requests through `/api/generate` and `/api/chat`; model selection and all Gateway calls remain server-only.
- Consume native Responses events server-side and adapt them into NDJSON text/status/done/error frames; never automatically replay generation or attach a deadline.
- Chat uses one browser-saved UIMessage conversation; restore only after hydration and write after streaming completes to avoid overwriting saved history.
- Shared app navigation lives in AppShell around the root Outlet; semantic color tokens and layout styles live in styles.css for consistent tool screens.
- URL research accepts only public HTTPS pages, validates DNS and redirects, and bounds downloaded source size; unreadable sources ask for pasted text instead.
