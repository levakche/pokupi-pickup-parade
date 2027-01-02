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

- Google Maps address lookups run only in authenticated server functions via the connector gateway; use debounced, bounded autocomplete with per-interaction session tokens and Query caching; resolve selected addresses only on explicit Continue/Confirm actions before saving details to limit billable calls.
- Customer display preferences use an authenticated profile-backed Query provider and a separate neutral-surface theme class, so preferences persist without changing the brand green or the existing admin dark theme.

- Address-book saves and selection update the profile’s active address atomically through security-invoker database functions; all address reads and writes stay owner-scoped.

- Demo checkout always uses sandbox Stripe on the server and requires a test publishable token on the client; never accept caller-supplied environment or amounts, and never fulfill demo payments as real orders.

- Saved cards use provider-hosted card fields with SetupIntents; the server derives the payment environment from the build token and checks ownership via userId metadata, so card data never touches app code and callers cannot pick environment or another user's card.

- The cart is a tab-session context that stores only restaurant, dish and add-on ids; amounts are always recomputed from the menu, so stored browser data can never set a price.

- Customer orders are written only by an authenticated server function with menu-derived amounts (customers have read-only access to their own rows); demo orders are flagged and never feed restaurant or commission data.

- Public forms (e.g. /partnership) submit to their own server function that validates with a shared zod schema, stores the row with server credentials (no anon table access; admins read via RLS) and then emails the project owner; guest-only pages redirect signed-in visitors client-side.

- Merchant settings extend `restaurants`; central `merchant_catalog_options` and `restaurant_catalog_selections` use stable IDs. Owner-only profile writes are atomic through a checked database function, while public projections exclude business/private fields, preserving existing restaurant identities and bundled sandbox menus.
- Restaurant branding is private Storage; public image links are signed only for saved branding on a completed, unfrozen profile, so arbitrary private files cannot be published.

- Auth emails use the scaffolded `/lovable/email/auth/*` routes and `createAuthEmailHandler`; keep all six actions and SDK verification intact so account emails remain deliverable.
- Home-screen installation uses manifest-only PWA metadata and local public icons; do not add app-shell caching or a service worker unless offline use is explicitly requested.
